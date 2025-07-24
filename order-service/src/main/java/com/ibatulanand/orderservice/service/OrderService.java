package com.ibatulanand.orderservice.service;

import com.ibatulanand.orderservice.dto.OrderLineItemsDto;
import com.ibatulanand.orderservice.dto.OrderRequest;
import com.ibatulanand.orderservice.event.OrderPlacedEvent;
import com.ibatulanand.orderservice.model.Order;
import com.ibatulanand.orderservice.model.OrderLineItems;
import com.ibatulanand.orderservice.repository.OrderRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.reactive.function.client.WebClient;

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
        // Get REAL price from ProductService
        BigDecimal realPrice = getProductPrice(skuCode);
        
        Map<String, CartItemData> cart = sessionCarts.computeIfAbsent(sessionId, k -> new ConcurrentHashMap<>());
        
        CartItemData existingItem = cart.get(skuCode); 
        if (existingItem != null) {
            // Update quantity but keep REAL price
            existingItem.setQuantity(existingItem.getQuantity() + quantity);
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
        } else {
            item.setQuantity(quantity);
        }
        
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

    public String checkoutCart(String sessionId, String customerPhone) {
        Map<String, CartItemData> cart = sessionCarts.get(sessionId);
        if (cart == null || cart.isEmpty()) {
            throw new IllegalArgumentException("Cart is empty");
        }

        // SECURITY: Refresh all prices before checkout
        for (CartItemData item : cart.values()) {
            BigDecimal currentPrice = getProductPrice(item.getSkuCode());
            item.setPrice(currentPrice); // Update to current price
        }

        // Convert cart to order request
        OrderRequest orderRequest = new OrderRequest();
        orderRequest.setCustomerPhone(customerPhone);
        
        List<OrderLineItemsDto> orderItems = cart.values().stream()
                .map(item -> {
                    OrderLineItemsDto dto = new OrderLineItemsDto();
                    dto.setSkuCode(item.getSkuCode());
                    dto.setQuantity(item.getQuantity());
                    dto.setPrice(item.getPrice()); // Now using REAL current price
                    return dto;
                })
                .collect(Collectors.toList());
        
        orderRequest.setOrderLineItemsDtoList(orderItems);
        
        // Calculate total
        BigDecimal total = getCartTotal(sessionId);
        orderRequest.setTotalAmount(total);

        try {
            // Place order
            String result = placeOrder(orderRequest);
            
            // Clear cart after successful order
            sessionCarts.remove(sessionId);
            
            return result;
        } catch (Exception e) {
            // Cart vẫn còn nếu order fail
            throw e;
        }
    }

    public String placeOrder(OrderRequest orderRequest) {
        log.info("Processing order: {}", orderRequest.getCustomerPhone());
        
        Order order = new Order();
        order.setOrderNumber(UUID.randomUUID().toString());
        order.setCustomerPhone(orderRequest.getCustomerPhone());
        order.setOrderDate(LocalDateTime.now());

        List<OrderLineItems> orderLineItems = orderRequest.getOrderLineItemsDtoList()
                .stream()
                .map(this::mapToDto)
                .toList();
        order.setOrderLineItemsList(orderLineItems);

        BigDecimal calculatedTotal = calculateOrderTotal(orderLineItems);
        order.setTotalAmount(calculatedTotal);
        
        // Validation tổng tiền
        if (orderRequest.getTotalAmount() != null && 
            !calculatedTotal.equals(orderRequest.getTotalAmount())) {
            throw new IllegalArgumentException("Total amount mismatch. Expected: " + calculatedTotal + 
                                             ", but received: " + orderRequest.getTotalAmount());
        }

        // Tạo inventory reduce requests
        List<Map<String, Object>> inventoryRequests = orderLineItems.stream()
                .map(item -> {
                    Map<String, Object> request = new HashMap<>();
                    request.put("skuCode", item.getSkuCode());
                    request.put("quantity", item.getQuantity());
                    return request;
                })
                .collect(Collectors.toList());

        try {
            // ATOMIC OPERATION: Check and reduce inventory trong 1 call
            Boolean inventoryReserved = webClientBuilder.build().post()
                    .uri("http://localhost:8080/api/inventory/reserve")
                    .bodyValue(inventoryRequests)
                    .retrieve()
                    .bodyToMono(Boolean.class)
                    .block();

            if (inventoryReserved == null || !inventoryReserved) {
                throw new IllegalArgumentException("Insufficient inventory or product not found");
            }

            // Lưu order sau khi inventory đã được reserved
            orderRepository.save(order);
            
            // Gửi Kafka notification
            try {
                kafkaTemplate.send("notificationTopic", new OrderPlacedEvent(order.getOrderNumber()));
                System.out.println("Order placed and notification sent: " + order.getOrderNumber());
            } catch (Exception e) {
                System.err.println("Kafka notification failed: " + e.getMessage());
            }
            
            return "Order Placed Successfully! Order Number: " + order.getOrderNumber();
            
        } catch (Exception e) {
            System.err.println("Order processing failed: " + e.getMessage());
            
            // Restore inventory nếu có lỗi
            try {
                webClientBuilder.build().post()
                        .uri("http://localhost:8080/api/inventory/restore")
                        .bodyValue(inventoryRequests)
                        .retrieve()
                        .bodyToMono(Boolean.class)
                        .block();
                System.out.println("Inventory restored due to order failure");
            } catch (Exception restoreError) {
                System.err.println("Failed to restore inventory: " + restoreError.getMessage());
            }
            
            throw new IllegalArgumentException("Order processing failed: " + e.getMessage());
        }
    }

    @Transactional(readOnly = true)
    public List<Order> getOrdersByCustomerPhone(String customerPhone) {
        return orderRepository.findByCustomerPhone(customerPhone);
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

    private BigDecimal getProductPrice(String skuCode) {
        try {
            // Call ProductService to get current price
            Map<String, Object> product = webClientBuilder.build()
                    .get()
                    .uri("http://localhost:8082/api/product/sku/" + skuCode)
                    .retrieve()
                    .bodyToMono(Map.class)
                    .block();
            
            if (product == null) {
                throw new IllegalArgumentException("Product not found: " + skuCode);
            }
            
            // Extract price from response
            Object priceObj = product.get("price");
            if (priceObj instanceof Number) {
                return BigDecimal.valueOf(((Number) priceObj).doubleValue());
            }
            
            throw new IllegalArgumentException("Invalid price format for product: " + skuCode);
            
        } catch (Exception e) {
            log.error("Failed to get product price for SKU: {}", skuCode);
            throw new IllegalArgumentException("Product not found or service unavailable: " + skuCode);
        }
    }

    // Inner class cho cart item data
    public static class CartItemData {
        private String skuCode;
        private Integer quantity;
        private BigDecimal price;

        public CartItemData(String skuCode, Integer quantity, BigDecimal price) {
            this.skuCode = skuCode;
            this.quantity = quantity;
            this.price = price;
        }

        // Getters and setters
        public String getSkuCode() { return skuCode; }
        public void setSkuCode(String skuCode) { this.skuCode = skuCode; }
        
        public Integer getQuantity() { return quantity; }
        public void setQuantity(Integer quantity) { this.quantity = quantity; }
        
        public BigDecimal getPrice() { return price; }
        public void setPrice(BigDecimal price) { this.price = price; }
    }
}
