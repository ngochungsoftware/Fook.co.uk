package com.ibatulanand.inventoryservice;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class OrderPlacedEvent {
    private String orderNumber;
    private List<OrderLineItem> orderItems;
    
    @Data
    @AllArgsConstructor
    @NoArgsConstructor
    public static class OrderLineItem {
        private String skuCode;
        private Integer quantity;
    }
}