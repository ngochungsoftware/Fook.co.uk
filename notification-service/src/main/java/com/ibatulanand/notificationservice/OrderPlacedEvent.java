package com.ibatulanand.notificationservice;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class OrderPlacedEvent {
    private String orderNumber;
    private CustomerInfo customerInfo;
    private List<OrderLineItem> orderItems;
    
    @Data
    @AllArgsConstructor
    @NoArgsConstructor
    public static class CustomerInfo {
        private String fullName;
        private String phone;
        private String address;
        private String city;
    }
    
    @Data
    @AllArgsConstructor
    @NoArgsConstructor
    public static class OrderLineItem {
        private String skuCode;
        private Integer quantity;
    }
}
