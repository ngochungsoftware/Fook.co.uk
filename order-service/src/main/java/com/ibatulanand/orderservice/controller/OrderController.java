package com.ibatulanand.orderservice.controller;

import com.ibatulanand.orderservice.dto.CustomerInfoDto;
import com.ibatulanand.orderservice.dto.OrderRequest;
import com.ibatulanand.orderservice.model.Order;
import com.ibatulanand.orderservice.service.OrderService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/order")
@RequiredArgsConstructor
public class OrderController {

    private final OrderService orderService;

    // =================== CART MANAGEMENT ===================
    
    @PostMapping("/cart/add")
    public ResponseEntity<String> addToCart(@RequestParam String sessionId,
                                          @RequestParam String skuCode,
                                          @RequestParam Integer quantity) {
        try {
            String result = orderService.addToCart(sessionId, skuCode, quantity);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @GetMapping("/cart/{sessionId}")
    public ResponseEntity<Map<String, OrderService.CartItemData>> getCart(@PathVariable String sessionId) {
        Map<String, OrderService.CartItemData> cart = orderService.getCart(sessionId);
        return ResponseEntity.ok(cart);
    }

    @PutMapping("/cart/update")
    public ResponseEntity<String> updateCartItem(@RequestParam String sessionId,
                                               @RequestParam String skuCode,
                                               @RequestParam Integer quantity) {
        try {
            String result = orderService.updateCartItem(sessionId, skuCode, quantity);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @DeleteMapping("/cart/remove")
    public ResponseEntity<String> removeFromCart(@RequestParam String sessionId,
                                               @RequestParam String skuCode) {
        try {
            String result = orderService.removeFromCart(sessionId, skuCode);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @DeleteMapping("/cart/clear/{sessionId}")
    public ResponseEntity<String> clearCart(@PathVariable String sessionId) {
        String result = orderService.clearCart(sessionId);
        return ResponseEntity.ok(result);
    }

    @GetMapping("/cart/{sessionId}/total")
    public ResponseEntity<BigDecimal> getCartTotal(@PathVariable String sessionId) {
        BigDecimal total = orderService.getCartTotal(sessionId);
        return ResponseEntity.ok(total);
    }

    @GetMapping("/cart/{sessionId}/count")
    public ResponseEntity<Integer> getCartItemCount(@PathVariable String sessionId) {
        int count = orderService.getCartItemCount(sessionId);
        return ResponseEntity.ok(count);
    }

    // =================== CHECKOUT ===================

    // ENHANCED CHECKOUT with customer information
    @PostMapping("/checkout")
    public ResponseEntity<String> checkoutCart(@RequestParam String sessionId,
                                             @RequestBody CustomerInfoDto customerInfo) {
        try {
            String result = orderService.checkoutCart(sessionId, customerInfo);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    // =================== ORDER MANAGEMENT ===================

    @PostMapping
    public ResponseEntity<String> placeOrder(@RequestBody OrderRequest orderRequest) {
        try {
            String result = orderService.placeOrder(orderRequest);
            return ResponseEntity.status(HttpStatus.CREATED).body(result);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @GetMapping("/customer/{phone}")
    public ResponseEntity<List<Order>> getOrdersByCustomerPhone(@PathVariable String phone) {
        List<Order> orders = orderService.getOrdersByCustomerPhone(phone);
        return ResponseEntity.ok(orders);
    }

    @GetMapping("/{orderId}")
    public ResponseEntity<Order> getOrderById(@PathVariable Long orderId) {
        try {
            Order order = orderService.getOrderById(orderId);
            return ResponseEntity.ok(order);
        } catch (Exception e) {
            return ResponseEntity.notFound().build();
        }
    }
}
