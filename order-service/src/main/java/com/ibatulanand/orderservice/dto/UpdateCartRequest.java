package com.ibatulanand.orderservice.dto;

import lombok.Data;

@Data
public class UpdateCartRequest {
    private String skuCode;
    private Integer quantity;
}