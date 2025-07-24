package com.ibatulanand.productservice.service;

import org.springframework.stereotype.Service;

@Service
public class SkuCodeGenerator {
    
    public String generateSkuCode(String productName) {
        return String.valueOf(System.currentTimeMillis());
    }
}