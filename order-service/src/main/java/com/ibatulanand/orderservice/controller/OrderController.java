package com.ibatulanand.orderservice.controller;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.ibatulanand.orderservice.dto.CustomerInfoDto;
import com.ibatulanand.orderservice.model.Order;
import com.ibatulanand.orderservice.service.OrderService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import jakarta.servlet.http.Cookie;
import java.math.BigDecimal;
import java.util.Map;

@RestController
@RequestMapping("/api/order")
@RequiredArgsConstructor
public class OrderController {


    private static final Logger log = LoggerFactory.getLogger(OrderController.class);

    private final OrderService orderService;

    // Helper method to get sesse dơnionId from cookie
    private String getOrCreateSessionId(HttpServletRequest request, HttpServletResponse response) {
        if (request.getCookies() != null) {
            for (Cookie cookie : request.getCookies()) {
                if ("SESSIONID".equals(cookie.getName())) {
                    return cookie.getValue();
                }
            }
        }

        // Nếu không có SESSIONID thì tạo mới
        String newSessionId = java.util.UUID.randomUUID().toString();
        Cookie cookie = new Cookie("SESSIONID", newSessionId);
        cookie.setPath("/"); // cần thiết để tất cả các route đều đọc được cookie
        cookie.setHttpOnly(true);
        cookie.setMaxAge(60 * 60 * 24); // 1 ngày
        response.addCookie(cookie);

        return newSessionId;
    }

    // =================== CART MANAGEMENT ===================

    @PostMapping("/cart/add")
    public ResponseEntity<String> addToCart(HttpServletRequest request,
                                            HttpServletResponse response,
                                            @RequestParam String skuCode,
                                            @RequestParam Integer quantity) {
        try {
            String sessionId = getOrCreateSessionId(request, response);
            if (sessionId == null) {
                return ResponseEntity.badRequest().body("Session ID not found in cookies.");
            }
            String result = orderService.addToCart(sessionId, skuCode, quantity);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @GetMapping("/cart")
    public ResponseEntity<Map<String, OrderService.CartItemData>> getCart(HttpServletRequest request, HttpServletResponse response) {
        String sessionId = getOrCreateSessionId(request, response);
        if (sessionId == null) {
            return ResponseEntity.badRequest().build();
        }
        Map<String, OrderService.CartItemData> cart = orderService.getCart(sessionId);
        return ResponseEntity.ok(cart);
    }

    @PutMapping("/cart/update")
    public ResponseEntity<String> updateCartItem(HttpServletRequest request,
                                                HttpServletResponse response,
                                                 @RequestParam String skuCode,
                                                 @RequestParam Integer quantity) {
        try {
            String sessionId = getOrCreateSessionId(request, response);
            if (sessionId == null) {
                return ResponseEntity.badRequest().body("Session ID not found in cookies.");
            }
            String result = orderService.updateCartItem(sessionId, skuCode, quantity);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @DeleteMapping("/cart/remove")
    public ResponseEntity<String> removeFromCart(HttpServletRequest request,
                                                 HttpServletResponse response,
                                                 @RequestParam String skuCode) {
        try {
            String sessionId = getOrCreateSessionId(request, response);
            if (sessionId == null) {
                return ResponseEntity.badRequest().body("Session ID not found in cookies.");
            }
            String result = orderService.removeFromCart(sessionId, skuCode);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @DeleteMapping("/cart/clear")
    public ResponseEntity<String> clearCart(HttpServletRequest request, HttpServletResponse response) {
        String sessionId = getOrCreateSessionId(request, response);
        if (sessionId == null) {
            return ResponseEntity.badRequest().body("Session ID not found in cookies.");
        }
        String result = orderService.clearCart(sessionId);
        return ResponseEntity.ok(result);
    }

    @GetMapping("/cart/total")
    public ResponseEntity<BigDecimal> getCartTotal(HttpServletRequest request, HttpServletResponse response) {
        String sessionId = getOrCreateSessionId(request, response);
        if (sessionId == null) {
            return ResponseEntity.badRequest().build();
        }
        BigDecimal total = orderService.getCartTotal(sessionId);
        return ResponseEntity.ok(total);
    }

    @GetMapping("/cart/count")
    public ResponseEntity<Integer> getCartItemCount(HttpServletRequest request, HttpServletResponse response) {
        String sessionId = getOrCreateSessionId(request, response);
        if (sessionId == null) {
            return ResponseEntity.badRequest().build();
        }
        int count = orderService.getCartItemCount(sessionId);
        return ResponseEntity.ok(count);
    }

    // =================== CHECKOUT ===================

   @PostMapping("/checkout")
   public ResponseEntity<String> checkoutCart(HttpServletRequest request,
                                              HttpServletResponse response,
                                              @RequestBody CustomerInfoDto customerInfo) {
       try {
           String sessionId = getOrCreateSessionId(request, response);
           if (sessionId == null) {
               return ResponseEntity.badRequest().body("Session ID not found in cookies.");
           }
           String result = orderService.checkoutCart(sessionId, customerInfo);
           return ResponseEntity.ok(result);
       } catch (Exception e) {
           return ResponseEntity.badRequest().body(e.getMessage());
       }
   }


    // @PostMapping("/checkout")
    // public ResponseEntity<String> checkoutCart(HttpServletRequest request,
    //                                            HttpServletResponse response,
    //                                            @RequestBody String rawJson) { // Nhận raw JSON trước
    //     try {
    //         // Log dữ liệu thực tế
    //         log.info("Raw JSON received: {}", rawJson);

    //         // Parse thủ công
    //         ObjectMapper objectMapper = new ObjectMapper();
    //         CustomerInfoDto customerInfo;

    //         JsonNode node = objectMapper.readTree(rawJson);
    //         if (node.isArray() && node.size() > 0) {
    //             // Nếu là array, lấy phần tử đầu tiên
    //             customerInfo = objectMapper.treeToValue(node.get(0), CustomerInfoDto.class);
    //         } else {
    //             // Nếu là object
    //             customerInfo = objectMapper.treeToValue(node, CustomerInfoDto.class);
    //         }

    //         String sessionId = getOrCreateSessionId(request, response);
    //         if (sessionId == null) {
    //             return ResponseEntity.badRequest().body("Session ID not found in cookies.");
    //         }

    //         String result = orderService.checkoutCart(sessionId, customerInfo);
    //         return ResponseEntity.ok(result);
    //     } catch (Exception e) {
    //         log.error("Checkout error: ", e);
    //         return ResponseEntity.badRequest().body(e.getMessage());
    //     }
    // }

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
