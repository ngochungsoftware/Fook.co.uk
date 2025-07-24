package com.ibatulanand.orderservice.dto;

import lombok.Data;

@Data
public class UpdateCartRequest {
    private String sessionId;
    private String skuCode;
    private Integer quantity;
}