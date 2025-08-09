package com.ibatulanand.orderservice.service;

import com.ibatulanand.orderservice.OrderPlacedEvent;
import com.ibatulanand.orderservice.dto.CustomerInfoDto;  //FIXED: Direct import
import com.ibatulanand.orderservice.dto.OrderLineItemsDto;
import com.ibatulanand.orderservice.dto.OrderRequest;
import com.ibatulanand.orderservice.model.Order;
import com.ibatulanand.orderservice.model.OrderLineItems;
import com.ibatulanand.orderservice.repository.OrderRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.core.ParameterizedTypeReference;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
@Slf4j
public class OrderService {

    private final OrderRepository orderRepository;
    private final WebClient.Builder webClientBuilder;
    private final KafkaTemplate<String, OrderPlacedEvent> kafkaTemplate;
    
    private final Map<String, Map<String, CartItemData>> sessionCarts = new ConcurrentHashMap<>();

    // =================== CART METHODS ===================
    
    public String addToCart(String sessionId, String skuCode, Integer quantity) {
        // Validate quantity
        if (quantity <= 0) {
            throw new IllegalArgumentException("Quantity must be greater than 0");
        }
        
        // Get REAL price from ProductService
        BigDecimal realPrice = getProductPrice(skuCode);
        
        // Check available inventory
        int availableStock = getAvailableInventory(skuCode);
        
        Map<String, CartItemData> cart = sessionCarts.computeIfAbsent(sessionId, k -> new ConcurrentHashMap<>());
        
        CartItemData existingItem = cart.get(skuCode); 
        int newQuantity = (existingItem != null) ? existingItem.getQuantity() + quantity : quantity;
        
        // Validate against available stock
        if (newQuantity > availableStock) {
            throw new IllegalArgumentException("Cannot add more than available stock. Available: " + availableStock + ", Requested: " + newQuantity);
        }
        
        if (existingItem != null) {
            // Update quantity but keep REAL price
            existingItem.setQuantity(newQuantity);
            existingItem.setPrice(realPrice); // Always use current price
        } else {
            cart.put(skuCode, new CartItemData(skuCode, quantity, realPrice)); 
        }
        return "Added to cart successfully";
    }

    public Map<String, CartItemData> getCart(String sessionId) {
        return sessionCarts.getOrDefault(sessionId, new HashMap<>());
    }

    public String updateCartItem(String sessionId, String skuCode, Integer quantity) {
        Map<String, CartItemData> cart = sessionCarts.get(sessionId);
        if (cart == null || cart.isEmpty()) {
            throw new IllegalArgumentException("Cart not found");
        }
        
        CartItemData item = cart.get(skuCode);
        if (item == null) {
            throw new IllegalArgumentException("Item not found in cart");
        }
        
        if (quantity <= 0) {
            cart.remove(skuCode);
            return "Item removed from cart";
        } 
        
        // Check available inventory before updating quantity
        int availableStock = getAvailableInventory(skuCode);
        if (quantity > availableStock) {
            throw new IllegalArgumentException("Cannot add more than available stock. Available: " + availableStock);
        }
        
        // Update quantity if stock is available
        item.setQuantity(quantity);
        
        return "Cart updated successfully";
    }

    public String removeFromCart(String sessionId, String skuCode) {
        Map<String, CartItemData> cart = sessionCarts.get(sessionId);
        if (cart == null) {
            throw new IllegalArgumentException("Cart not found");
        }
        
        cart.remove(skuCode);
        return "Item removed from cart";
    }

    public String clearCart(String sessionId) {
        sessionCarts.remove(sessionId);
        return "Cart cleared successfully";
    }

    public BigDecimal getCartTotal(String sessionId) {
        Map<String, CartItemData> cart = sessionCarts.get(sessionId);
        if (cart == null || cart.isEmpty()) {
            return BigDecimal.ZERO;
        }
        
        return cart.values().stream()
                .map(item -> item.getPrice().multiply(BigDecimal.valueOf(item.getQuantity())))
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    public int getCartItemCount(String sessionId) {
        Map<String, CartItemData> cart = sessionCarts.get(sessionId);
        if (cart == null || cart.isEmpty()) {
            return 0;
        }
        
        return cart.values().stream()
                .mapToInt(CartItemData::getQuantity)
                .sum();
    }

    // =================== ORDER METHODS ===================

    //FIXED: Single checkoutCart method with direct CustomerInfoDto
    public String checkoutCart(String sessionId, CustomerInfoDto customerInfo) {
        Map<String, CartItemData> cart = sessionCarts.get(sessionId);
        if (cart == null || cart.isEmpty()) {
            throw new IllegalArgumentException("Cart is empty");
        }

        //Validate customer information
        validateCustomerInfo(customerInfo);

        //SECURITY: Refresh all prices before checkout
        for (CartItemData item : cart.values()) {
            int available = getAvailableInventory(item.getSkuCode());
            if (item.getQuantity() <= 0) {
                throw new IllegalArgumentException("Invalid quantity for SKU: " + item.getSkuCode());
            } else if (item.getQuantity() <= available) {
                BigDecimal currentPrice = getProductPrice(item.getSkuCode());
                item.setPrice(currentPrice);
            } else {
                throw new IllegalArgumentException("Invalid quantity for SKU: " + item.getSkuCode());
            }
        }

        // Create order with full customer info
        Order order = new Order();
        order.setOrderNumber(UUID.randomUUID().toString());
        
        //FIXED: Match với Order entity fields
        order.setCustomerName(customerInfo.getName());
        order.setCustomerPhone(customerInfo.getPhone());
        order.setShippingAddress(customerInfo.getAddress());    // ← Use shippingAddress
        order.setShippingCity(customerInfo.getCity());          // ← Use shippingCity  
        order.setOrderNotes(customerInfo.getNotes());           // ← Use orderNotes
        order.setOrderDate(LocalDateTime.now());
        
        List<OrderLineItemsDto> orderItems = cart.values().stream()
                .map(item -> {
                    OrderLineItemsDto dto = new OrderLineItemsDto();
                    dto.setSkuCode(item.getSkuCode());
                    dto.setQuantity(item.getQuantity());
                    dto.setPrice(item.getPrice());
                    return dto;
                })
                .collect(Collectors.toList());
        
        order.setOrderLineItemsList(orderItems.stream()
                .map(this::mapToDto)
                .collect(Collectors.toList()));
        
        BigDecimal total = getCartTotal(sessionId);
        order.setTotalAmount(total);

        try {
            // Save order to database
            orderRepository.save(order);
            
            //Send enhanced Kafka event
            OrderPlacedEvent event = new OrderPlacedEvent();
            event.setOrderNumber(order.getOrderNumber());
            event.setCustomerInfo(new OrderPlacedEvent.CustomerInfo(
                order.getCustomerName(),        // ← Use combined name
                customerInfo.getPhone(),
                customerInfo.getAddress(),
                customerInfo.getCity()
            ));
            
            List<OrderPlacedEvent.OrderLineItem> eventItems = orderItems.stream()
                    .map(item -> new OrderPlacedEvent.OrderLineItem(item.getSkuCode(), item.getQuantity()))
                    .collect(Collectors.toList());
            event.setOrderItems(eventItems);
            
            // Send to Kafka
            kafkaTemplate.send("notificationTopic", event);
            log.info("Order placed and event sent: {} for customer: {}", 
                    order.getOrderNumber(), order.getCustomerName());
            
            // Clear cart
            sessionCarts.remove(sessionId);
            
            return "Order Placed Successfully! Order Number: " + order.getOrderNumber();
            
        } catch (Exception e) {
            log.error("Order processing failed: {}", e.getMessage());
            throw new IllegalArgumentException("Order processing failed: " + e.getMessage());
        }
    }

    @Transactional(readOnly = true)
    public Order getOrderById(Long orderId) {
        return orderRepository.findById(orderId)
                .orElseThrow(() -> new IllegalArgumentException("Order not found with ID: " + orderId));
    }

    // =================== HELPER METHODS ===================

    private OrderLineItems mapToDto(OrderLineItemsDto orderLineItemsDto) {
        OrderLineItems orderLineItems = new OrderLineItems();
        orderLineItems.setPrice(orderLineItemsDto.getPrice());
        orderLineItems.setQuantity(orderLineItemsDto.getQuantity());
        orderLineItems.setSkuCode(orderLineItemsDto.getSkuCode());
        return orderLineItems;
    }

    private BigDecimal calculateOrderTotal(List<OrderLineItems> orderLineItems) {
        return orderLineItems.stream()
                .map(item -> item.getPrice().multiply(BigDecimal.valueOf(item.getQuantity())))
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    private int getAvailableInventory(String skuCode) {
        try {
            String responseStr = webClientBuilder.build()
                    .get()
                    .uri("http://inventory-service:8080/api/inventory?skuCode=" + skuCode)
                    .retrieve()
                    .bodyToMono(String.class)
                    .block();

            if (responseStr == null || responseStr.trim().isEmpty()) {
                throw new IllegalArgumentException("Inventory service unavailable for SKU: " + skuCode);
            }

            // Parse JSON manually để xử lý array
            ObjectMapper objectMapper = new ObjectMapper();
            JsonNode node = objectMapper.readTree(responseStr);

            // Nếu là array, tìm item với SKU tương ứng
            if (node.isArray()) {
                for (JsonNode item : node) {
                    if (skuCode.equals(item.get("skuCode").asText())) {
                        return item.get("quantity").asInt();
                    }
                }
                throw new IllegalArgumentException("SKU not found in inventory: " + skuCode);
            }

            throw new IllegalArgumentException("Invalid response format from inventory service");

        } catch (Exception e) {
            log.error("Failed to get inventory for SKU: {}, Error: {}", skuCode, e.getMessage());
            throw new IllegalArgumentException("Inventory service unavailable for SKU: " + skuCode);
        }
    }

//    private int getAvailableInventory(String skuCode) {
//        try {
//            String responseStr = webClientBuilder.build()
//                    .get()
//                    .uri("http://inventory-service:8080/api/inventory?skuCode=" + skuCode)
//                    .retrieve()
//                    .bodyToMono(String.class)
//                    .block();
//
//            if (responseStr == null || responseStr.trim().isEmpty()) {
//                throw new IllegalArgumentException("Inventory service unavailable for SKU: " + skuCode);
//            }
//
//            // Parse JSON manually để xử lý cả Array và Object
//            ObjectMapper objectMapper = new ObjectMapper();
//            JsonNode node = objectMapper.readTree(responseStr);
//
//            // Nếu là array, lấy phần tử đầu tiên
//            if (node.isArray() && node.size() > 0) {
//                node = node.get(0);
//            }
//
//            if (!node.has("success") || !node.get("success").asBoolean()) {
//                throw new IllegalArgumentException("Inventory service unavailable for SKU: " + skuCode);
//            }
//
//            if (!node.has("quantity")) {
//                throw new IllegalArgumentException("Missing quantity for SKU: " + skuCode);
//            }
//
//            return node.get("quantity").asInt();
//
//        } catch (Exception e) {
//            log.error("Failed to get inventory for SKU: {}, Error: {}", skuCode, e.getMessage());
//            throw new IllegalArgumentException("Inventory service unavailable for SKU: " + skuCode);
//        }
//    }

    private BigDecimal getProductPrice(String skuCode) {
        try {
            Map<String, Object> response = webClientBuilder.build()
                    .get()
                    .uri("http://product-service:8081/api/product/find?sku=" + skuCode)
                    .retrieve()
                    .bodyToMono(Map.class)
                    .block();

            if (response == null || !Boolean.TRUE.equals(response.get("success"))) {
                throw new IllegalArgumentException("Product not found: " + skuCode);
            }

            Map<String, Object> product = (Map<String, Object>) response.get("product");

            if (product == null || product.get("price") == null) {
                throw new IllegalArgumentException("Missing price for product: " + skuCode);
            }

            Object priceObj = product.get("price");
            if (priceObj instanceof Number) {
                return BigDecimal.valueOf(((Number) priceObj).doubleValue());
            } else {
                throw new IllegalArgumentException("Invalid price format for product: " + skuCode);
            }

        } catch (Exception e) {
            log.error("Failed to get product price for SKU: {}", skuCode);
            throw new IllegalArgumentException("Product not found or service unavailable: " + skuCode);
        }
    }

    // Validation method
    //FIXED: Use direct CustomerInfoDto parameter
    private void validateCustomerInfo(CustomerInfoDto customerInfo) {
        if (customerInfo == null) {
            throw new IllegalArgumentException("Customer information is required");
        }
        if (customerInfo.getName() == null || customerInfo.getName().trim().isEmpty()) {
            throw new IllegalArgumentException("Name is required");
        }
        if (customerInfo.getPhone() == null || customerInfo.getPhone().trim().isEmpty()) {
            throw new IllegalArgumentException("Phone number is required");
        }
        if (customerInfo.getAddress() == null || customerInfo.getAddress().trim().isEmpty()) {
            throw new IllegalArgumentException("Address is required");
        }
        if (customerInfo.getCity() == null || customerInfo.getCity().trim().isEmpty()) {
            throw new IllegalArgumentException("City is required");
        }
        
        //Phone number validation
        if (!customerInfo.getPhone().matches("^[0-9]{10,11}$")) {
            throw new IllegalArgumentException("Invalid phone number format");
        }
    }

    // Inner class for cart item data
    public static class CartItemData {
        private String skuCode;
        private Integer quantity;
        private BigDecimal price;

        public CartItemData(String skuCode, Integer quantity, BigDecimal price) {
            this.skuCode = skuCode;
            this.quantity = quantity;
            this.price = price;
        }

        public CartItemData() {}
        
        // Getters and setters
        public String getSkuCode() { return skuCode; }
        public void setSkuCode(String skuCode) { this.skuCode = skuCode; }
        
        public Integer getQuantity() { return quantity; }
        public void setQuantity(Integer quantity) { this.quantity = quantity; }
        
        public BigDecimal getPrice() { return price; }
        public void setPrice(BigDecimal price) { this.price = price; }
    }
}
