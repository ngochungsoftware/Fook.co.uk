package com.ibatulanand.inventoryservice.service;

import com.ibatulanand.inventoryservice.dto.InventoryRequest;
import com.ibatulanand.inventoryservice.dto.InventoryResponse;
import com.ibatulanand.inventoryservice.model.Inventory;
import com.ibatulanand.inventoryservice.repository.InventoryRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class InventoryService {

    private final InventoryRepository inventoryRepository;

    @Transactional(readOnly = true)
    public List<InventoryResponse> isInStock(List<String> skuCode) {
        log.info("Checking stock for skuCodes: {}", skuCode);
        if (skuCode == null || skuCode.isEmpty()) {
            throw new IllegalArgumentException("SKU codes cannot be empty");
        }

        return inventoryRepository.findBySkuCodeIn(skuCode).stream()
                .map(inventory ->
                        InventoryResponse.builder()
                                .skuCode(inventory.getSkuCode())
                                .isInStock(inventory.getQuantity() > 0)
                                .quantity(inventory.getQuantity())
                                .build()
                ).toList();
    }

    @Transactional
    public InventoryResponse addInventory(InventoryRequest request) {
        log.info("Adding inventory for SKU: {}", request.getSkuCode());
        
        // Validate request
        if (request.getSkuCode() == null || request.getSkuCode().trim().isEmpty()) {
            throw new IllegalArgumentException("SKU code cannot be empty");
        }
        if (request.getQuantity() == null || request.getQuantity() < 0) {
            throw new IllegalArgumentException("Quantity must be greater than or equal to 0");
        }

        // Check if SKU already exists - Fix the method call
        inventoryRepository.findBySkuCode(request.getSkuCode())
                .ifPresent(existing -> {
                    throw new IllegalStateException("SKU code already exists: " + request.getSkuCode());
                });

        try {
            Inventory inventory = Inventory.builder()
                    .skuCode(request.getSkuCode().trim())
                    .quantity(request.getQuantity())
                    .build();
            
            Inventory savedInventory = inventoryRepository.save(inventory);
            log.info("Successfully added inventory for SKU: {}", savedInventory.getSkuCode());
            
            return InventoryResponse.builder()
                    .skuCode(savedInventory.getSkuCode())
                    .isInStock(savedInventory.getQuantity() > 0)
                    .quantity(savedInventory.getQuantity())
                    .build();
        } catch (Exception e) {
            log.error("Error adding inventory for SKU: {}", request.getSkuCode(), e);
            throw new RuntimeException("Failed to add inventory", e);
        }
    }
}
