package com.ibatulanand.inventoryservice.service;

import com.ibatulanand.inventoryservice.OrderPlacedEvent;
import com.ibatulanand.inventoryservice.model.Inventory;
import com.ibatulanand.inventoryservice.repository.InventoryRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Slf4j
public class InventoryEventHandler {
    
    private final InventoryRepository inventoryRepository;
    
    @KafkaListener(topics = "notificationTopic")
    @Transactional
    public void handleOrderPlaced(OrderPlacedEvent orderPlacedEvent) {
        log.info("Processing inventory reduction for order: {}", orderPlacedEvent.getOrderNumber());
        
        try {
            for (OrderPlacedEvent.OrderLineItem item : orderPlacedEvent.getOrderItems()) {
                reduceInventory(item.getSkuCode(), item.getQuantity());
            }
            log.info("Inventory successfully reduced for order: {}", orderPlacedEvent.getOrderNumber());
            
        } catch (Exception e) {
            log.error("Failed to reduce inventory for order: {} - Error: {}", 
                     orderPlacedEvent.getOrderNumber(), e.getMessage());
            // You could send compensation event here if needed
        }
    }
    
    private void reduceInventory(String skuCode, Integer quantity) {
        Inventory inventory = inventoryRepository.findBySkuCode(skuCode)
                .orElseThrow(() -> new IllegalArgumentException("Product not found: " + skuCode));
        
        if (inventory.getQuantity() < quantity) {
            throw new IllegalArgumentException("Insufficient stock for " + skuCode + 
                                             ". Available: " + inventory.getQuantity() + 
                                             ", Required: " + quantity);
        }
        
        inventory.setQuantity(inventory.getQuantity() - quantity);
        inventoryRepository.save(inventory);
        
        log.info("Reduced inventory for {}: {} → {} (-{})", 
                skuCode, 
                inventory.getQuantity() + quantity, 
                inventory.getQuantity(), 
                quantity);
    }
}