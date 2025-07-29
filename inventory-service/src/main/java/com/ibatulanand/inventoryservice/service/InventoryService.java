package com.ibatulanand.inventoryservice.service;

import com.ibatulanand.inventoryservice.dto.InventoryAddRequest;
import com.ibatulanand.inventoryservice.dto.InventoryResponse;
import com.ibatulanand.inventoryservice.model.Inventory;
import com.ibatulanand.inventoryservice.repository.InventoryRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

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
                            .quantity(inventory.getQuantity()) // Thêm field này
                            .build()
                ).toList();
    }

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
    public String updateInventory(String skuCode, Integer quantity) {
        // Validation
        if (skuCode == null || skuCode.trim().isEmpty()) {
            throw new IllegalArgumentException("SKU Code is required");
        }
        if (quantity == null || quantity <= 0) {
            throw new IllegalArgumentException("Additional quantity must be positive");
        }
        
        // Find existing inventory
        Inventory inventory = inventoryRepository.findBySkuCode(skuCode)
                .orElseThrow(() -> new IllegalArgumentException("Product not found: " + skuCode));

        Integer oldQuantity = inventory.getQuantity();
        inventory.setQuantity(quantity);  // ← ADDITIVE logic
        
        inventoryRepository.save(inventory);
        
        log.info(" Updated inventory: {} from {} to {}",
                skuCode, oldQuantity, inventory.getQuantity());
        return String.format("Updated %s: %d → %d (+%d)", 
                skuCode, oldQuantity, inventory.getQuantity());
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
