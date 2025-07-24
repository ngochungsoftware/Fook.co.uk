package com.ibatulanand.orderservice.controller;

import com.ibatulanand.orderservice.dto.OrderRequest;
import com.ibatulanand.orderservice.model.Order;
import com.ibatulanand.orderservice.service.OrderService;
import io.github.resilience4j.circuitbreaker.annotation.CircuitBreaker;
import io.github.resilience4j.retry.annotation.Retry;
import io.github.resilience4j.timelimiter.annotation.TimeLimiter;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import java.util.concurrent.CompletableFuture;

@RestController
@RequestMapping("/api/order")
@RequiredArgsConstructor
public class OrderController {

    private final OrderService orderService;

    // =================== ORDER METHODS ===================
    
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @CircuitBreaker(name = "inventory", fallbackMethod = "fallbackMethod")
    @TimeLimiter(name = "inventory")
    @Retry(name = "inventory")
    public CompletableFuture<String> placeOrder(@RequestBody OrderRequest orderRequest) {
        return CompletableFuture.supplyAsync(() -> orderService.placeOrder(orderRequest));
    }

    @GetMapping("/customer/{customerPhone}")
    public ResponseEntity<List<Order>> getOrdersByCustomer(@PathVariable String customerPhone) {
        try {
            List<Order> orders = orderService.getOrdersByCustomerPhone(customerPhone);
            return ResponseEntity.ok(orders);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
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

    // =================== CART METHODS (SIMPLE) ===================
    
    // ADD TO CART
    @PostMapping("/cart/add")
    public ResponseEntity<String> addToCart(
            @RequestParam String sessionId,
            @RequestParam String skuCode,
            @RequestParam Integer quantity) {
        try {
            String result = orderService.addToCart(sessionId, skuCode, quantity);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    // GET CART - Fixed return type
    @GetMapping("/cart/{sessionId}")
    public ResponseEntity<Map<String, OrderService.CartItemData>> getCart(@PathVariable String sessionId) {
        try {
            Map<String, OrderService.CartItemData> cart = orderService.getCart(sessionId);
            return ResponseEntity.ok(cart);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    // UPDATE CART ITEM
    @PutMapping("/cart/update")
    public ResponseEntity<String> updateCartItem(
            @RequestParam String sessionId,
            @RequestParam String skuCode,
            @RequestParam Integer quantity) {
        try {
            String result = orderService.updateCartItem(sessionId, skuCode, quantity);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    // REMOVE FROM CART
    @DeleteMapping("/cart/remove")
    public ResponseEntity<String> removeFromCart(
            @RequestParam String sessionId,
            @RequestParam String skuCode) {
        try {
            String result = orderService.removeFromCart(sessionId, skuCode);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    // CLEAR CART
    @DeleteMapping("/cart/clear/{sessionId}")
    public ResponseEntity<String> clearCart(@PathVariable String sessionId) {
        try {
            String result = orderService.clearCart(sessionId);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    // GET CART TOTAL
    @GetMapping("/cart/{sessionId}/total")
    public ResponseEntity<BigDecimal> getCartTotal(@PathVariable String sessionId) {
        try {
            BigDecimal total = orderService.getCartTotal(sessionId);
            return ResponseEntity.ok(total);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    // GET CART ITEM COUNT
    @GetMapping("/cart/{sessionId}/count")
    public ResponseEntity<Integer> getCartItemCount(@PathVariable String sessionId) {
        try {
            Integer count = orderService.getCartItemCount(sessionId);
            return ResponseEntity.ok(count);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    // CHECKOUT CARTS
    @PostMapping("/checkout")
    public ResponseEntity<String> checkoutCart(
            @RequestParam String sessionId,
            @RequestParam String customerPhone) {
        try {
            String result = orderService.checkoutCart(sessionId, customerPhone);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    // =================== FALLBACK METHOD ===================
    
    public CompletableFuture<String> fallbackMethod(OrderRequest orderRequest, RuntimeException runtimeException) {
        return CompletableFuture.supplyAsync(() -> "Oops! Something went wrong, please order after some time!");
    }
}
