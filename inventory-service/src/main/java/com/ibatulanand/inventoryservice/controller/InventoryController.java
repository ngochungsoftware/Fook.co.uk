package com.ibatulanand.inventoryservice.controller;

import com.ibatulanand.inventoryservice.dto.InventoryReduceRequest;
import com.ibatulanand.inventoryservice.dto.InventoryResponse;
import com.ibatulanand.inventoryservice.dto.InventoryAddRequest;
import com.ibatulanand.inventoryservice.model.Inventory;
import com.ibatulanand.inventoryservice.service.InventoryService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/inventory")
@CrossOrigin(origins = "*", allowedHeaders = "*")
@RequiredArgsConstructor
public class InventoryController {

    private final InventoryService inventoryService;

    // API CHỈ ĐỂ CHECK - không dùng cho đặt hàng
    @GetMapping
    @ResponseStatus(HttpStatus.OK)
    public List<InventoryResponse> isInStock(@RequestParam List<String> skuCode) {
        return inventoryService.isInStock(skuCode);
    }

    // =================== INVENTORY MANAGEMENT ===================
    
    // API THÊM SẢN PHẨM MỚI
    @PostMapping("/add")
    public ResponseEntity<String> addInventory(@RequestBody InventoryAddRequest request) {
        try {
            String result = inventoryService.addInventory(request);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Error adding inventory: " + e.getMessage());
        }
    }

    // API THÊM SỐ LƯỢNG VÀO KHO CÓ SẴN (update = add more stock)
    @PutMapping("/update")
    public ResponseEntity<String> updateInventory(@RequestParam String skuCode, @RequestParam Integer quantity) {
        try {
            String result = inventoryService.updateInventory(skuCode, quantity);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Error updating inventory: " + e.getMessage());
        }
    }

    // API XÓA SẢN PHẨM
    @DeleteMapping("/delete")
    public ResponseEntity<String> deleteInventory(@RequestParam String skuCode) {
        try {
            String result = inventoryService.deleteInventory(skuCode);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Error deleting inventory: " + e.getMessage());
        }
    }

    // API LẤY TẤT CẢ SẢN PHẨM
    @GetMapping("/all")
    public ResponseEntity<List<Inventory>> getAllInventory() {
        List<Inventory> inventories = inventoryService.getAllInventory();
        return ResponseEntity.ok(inventories);
    }
}
