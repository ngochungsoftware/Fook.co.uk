package com.ibatulanand.orderservice.dto;

import lombok.Data;

@Data
public class CheckoutRequest {
    private String sessionId;
    private String customerPhone;
}