package com.ibatulanand.inventoryservice.service;

import com.ibatulanand.inventoryservice.dto.InventoryAddRequest;
import com.ibatulanand.inventoryservice.dto.InventoryReduceRequest;
import com.ibatulanand.inventoryservice.dto.InventoryResponse;
import com.ibatulanand.inventoryservice.model.Inventory;
import com.ibatulanand.inventoryservice.repository.InventoryRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
@Slf4j
public class InventoryService {

    private final InventoryRepository inventoryRepository;

    public List<InventoryResponse> isInStock(List<String> skuCode) {
        return inventoryRepository.findBySkuCodeIn(skuCode).stream()
                .map(inventory ->
                    InventoryResponse.builder()
                            .skuCode(inventory.getSkuCode())
                            .isInStock(inventory.getQuantity() > 0)
                            .quantity(inventory.getQuantity()) // Thêm field này
                            .build()
                ).toList();
    }

    @Transactional
    public boolean checkAndReduceInventory(List<InventoryReduceRequest> requests) {
        try {
            // Validation đầu vào
            if (requests == null || requests.isEmpty()) {
                log.warn("Empty inventory reduce requests");
                return false;
            }
            
            // Check invalid requests
            for (InventoryReduceRequest request : requests) {
                if (request.getSkuCode() == null || request.getQuantity() <= 0) {
                    log.error("Invalid request: skuCode={}, quantity={}", 
                             request.getSkuCode(), request.getQuantity());
                    return false;
                }
            }
            
            // 1. CHECK VÀ LOCK tất cả items trước
            List<Inventory> lockedInventories = new ArrayList<>();
            
            for (InventoryReduceRequest request : requests) {
                var inventory = inventoryRepository.findBySkuCode(request.getSkuCode())
                        .orElse(null);
                
                if (inventory == null) {
                    log.error("Product not found: {}", request.getSkuCode());
                    return false;
                }
                
                if (inventory.getQuantity() < request.getQuantity()) {
                    log.error("Insufficient inventory for {}. Available: {}, Requested: {}", 
                             request.getSkuCode(), inventory.getQuantity(), request.getQuantity());
                    return false;
                }
                
                lockedInventories.add(inventory);
            }
            
            // 2. REDUCE sử dụng objects đã lock (không query lại)
            for (int i = 0; i < requests.size(); i++) {
                InventoryReduceRequest request = requests.get(i);
                Inventory inventory = lockedInventories.get(i);
                
                inventory.setQuantity(inventory.getQuantity() - request.getQuantity());

                log.info("Reserved {} units of {}. Remaining: {}", 
                        request.getQuantity(), request.getSkuCode(), inventory.getQuantity());
            }
            
            // Có thể thêm batch save để tăng performance
            inventoryRepository.saveAll(lockedInventories);
            
            return true;
            
        } catch (Exception e) {
            log.error("Atomic inventory operation failed", e);
            return false;
        }
    }

    @Transactional
    public boolean restoreInventory(List<InventoryReduceRequest> requests) {
        try {
            for (InventoryReduceRequest request : requests) {
                // Validation
                if (request.getSkuCode() == null || request.getQuantity() <= 0) {
                    log.warn("Invalid restore request: {}", request);
                    continue;
                }
                
                var inventory = inventoryRepository.findBySkuCode(request.getSkuCode())
                        .orElse(null);
                        
                if (inventory != null) {
                    inventory.setQuantity(inventory.getQuantity() + request.getQuantity());
                    inventoryRepository.save(inventory);
                    log.info("Restored {} units of {}. New quantity: {}", 
                            request.getQuantity(), request.getSkuCode(), inventory.getQuantity());
                } else {
                    log.warn("Cannot restore inventory - product not found: {}", request.getSkuCode());
                }
            }
            return true;
        } catch (Exception e) {
            log.error("Restore inventory failed", e);
            return false;
        }
    }

    // Thêm method này để Controller không cần gọi repository trực tiếp
    public Optional<Inventory> findBySkuCode(String skuCode) {
        return inventoryRepository.findBySkuCode(skuCode);
    }

    // =================== INVENTORY MANAGEMENT METHODS ===================

    @Transactional
    public String addInventory(InventoryAddRequest request) {
        // Validation
        if (request.getSkuCode() == null || request.getSkuCode().trim().isEmpty()) {
            throw new IllegalArgumentException("SKU Code is required");
        }
        if (request.getQuantity() == null || request.getQuantity() < 0) {
            throw new IllegalArgumentException("Quantity must be non-negative");
        }
        
        // Check if product already exists
        Optional<Inventory> existingInventory = inventoryRepository.findBySkuCode(request.getSkuCode());
        if (existingInventory.isPresent()) {
            throw new IllegalArgumentException("Product already exists. Use update or restock instead.");
        }
        
        // Create new inventory
        Inventory inventory = new Inventory();
        inventory.setSkuCode(request.getSkuCode());
        inventory.setQuantity(request.getQuantity());
        
        inventoryRepository.save(inventory);
        
        log.info(" Added new product: {} with quantity: {}", request.getSkuCode(), request.getQuantity());
        return "Product added successfully: " + request.getSkuCode();
    }

    @Transactional
    public String updateInventory(InventoryAddRequest request) {
        // Validation
        if (request.getSkuCode() == null || request.getSkuCode().trim().isEmpty()) {
            throw new IllegalArgumentException("SKU Code is required");
        }
        if (request.getQuantity() == null || request.getQuantity() < 0) {
            throw new IllegalArgumentException("Quantity must be non-negative");
        }
        
        // Find existing inventory
        Inventory inventory = inventoryRepository.findBySkuCode(request.getSkuCode())
                .orElseThrow(() -> new IllegalArgumentException("Product not found: " + request.getSkuCode()));
        
        Integer oldQuantity = inventory.getQuantity();
        inventory.setQuantity(request.getQuantity());
        
        inventoryRepository.save(inventory);
        
        log.info(" Updated product: {} from {} to {}", request.getSkuCode(), oldQuantity, request.getQuantity());
        return "Product updated successfully: " + request.getSkuCode();
    }

    @Transactional
    public String updateInventory(String skuCode, Integer additionalQuantity) {
        // Validation
        if (skuCode == null || skuCode.trim().isEmpty()) {
            throw new IllegalArgumentException("SKU Code is required");
        }
        if (additionalQuantity == null || additionalQuantity <= 0) {
            throw new IllegalArgumentException("Additional quantity must be positive");
        }
        
        // Find existing inventory
        Inventory inventory = inventoryRepository.findBySkuCode(skuCode)
                .orElseThrow(() -> new IllegalArgumentException("Product not found: " + skuCode));
        
        Integer oldQuantity = inventory.getQuantity();
        inventory.setQuantity(oldQuantity + additionalQuantity);  // ← ADDITIVE logic
        
        inventoryRepository.save(inventory);
        
        log.info(" Updated inventory: {} from {} to {} (+{})", 
                skuCode, oldQuantity, inventory.getQuantity(), additionalQuantity);
        return String.format("Updated %s: %d → %d (+%d)", 
                skuCode, oldQuantity, inventory.getQuantity(), additionalQuantity);
    }

    @Transactional
    public String deleteInventory(String skuCode) {
        // Validation
        if (skuCode == null || skuCode.trim().isEmpty()) {
            throw new IllegalArgumentException("SKU Code is required");
        }
        
        // Find existing inventory
        Inventory inventory = inventoryRepository.findBySkuCode(skuCode)
                .orElseThrow(() -> new IllegalArgumentException("Product not found: " + skuCode));
        
        // Check if product has remaining stock
        if (inventory.getQuantity() > 0) {
            log.warn("Deleting product with remaining stock: {} (quantity: {})", skuCode, inventory.getQuantity());
        }
        
        inventoryRepository.delete(inventory);
        
        log.info(" Deleted product: {}", skuCode);
        return "Product deleted successfully: " + skuCode;
    }

    @Transactional(readOnly = true)
    public List<Inventory> getAllInventory() {
        return inventoryRepository.findAll();
    }
}
