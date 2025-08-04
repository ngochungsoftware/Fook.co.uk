package com.ibatulanand.orderservice.controller;

import com.ibatulanand.orderservice.dto.CustomerInfoDto;
import com.ibatulanand.orderservice.model.Order;
import com.ibatulanand.orderservice.service.OrderService;
import jakarta.servlet.http.HttpSession;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.Map;

@RestController
@RequestMapping("/api/order")
@RequiredArgsConstructor
public class OrderController {

    private final OrderService orderService;

    // =================== CART MANAGEMENT ===================

    @PostMapping("/cart/add")
    public ResponseEntity<String> addToCart(HttpSession session,
                                            @RequestParam String skuCode,
                                            @RequestParam Integer quantity) {
        try {
            String result = orderService.addToCart(session.getId(), skuCode, quantity);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @GetMapping("/cart")
    public ResponseEntity<Map<String, OrderService.CartItemData>> getCart(HttpSession session) {
        Map<String, OrderService.CartItemData> cart = orderService.getCart(session.getId());
        return ResponseEntity.ok(cart);
    }

    @PutMapping("/cart/update")
    public ResponseEntity<String> updateCartItem(HttpSession session,
                                                 @RequestParam String skuCode,
                                                 @RequestParam Integer quantity) {
        try {
            String result = orderService.updateCartItem(session.getId(), skuCode, quantity);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @DeleteMapping("/cart/remove")
    public ResponseEntity<String> removeFromCart(HttpSession session,
                                                 @RequestParam String skuCode) {
        try {
            String result = orderService.removeFromCart(session.getId(), skuCode);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @DeleteMapping("/cart/clear")
    public ResponseEntity<String> clearCart(HttpSession session) {
        String result = orderService.clearCart(session.getId());
        return ResponseEntity.ok(result);
    }

    @GetMapping("/cart/total")
    public ResponseEntity<BigDecimal> getCartTotal(HttpSession session) {
        BigDecimal total = orderService.getCartTotal(session.getId());
        return ResponseEntity.ok(total);
    }

    @GetMapping("/cart/count")
    public ResponseEntity<Integer> getCartItemCount(HttpSession session) {
        int count = orderService.getCartItemCount(session.getId());
        return ResponseEntity.ok(count);
    }

    // =================== CHECKOUT ===================

    @PostMapping("/checkout")
    public ResponseEntity<String> checkoutCart(HttpSession session,
                                               @RequestBody CustomerInfoDto customerInfo) {
        try {
            String result = orderService.checkoutCart(session.getId(), customerInfo);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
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