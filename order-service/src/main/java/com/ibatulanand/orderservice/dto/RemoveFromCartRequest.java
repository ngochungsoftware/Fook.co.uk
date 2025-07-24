package com.ibatulanand.orderservice.dto;

import lombok.Data;

@Data
public class RemoveFromCartRequest {
    private String sessionId;
    private String skuCode;
}