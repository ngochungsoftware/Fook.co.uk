package com.ibatulanand.inventoryservice.repository;

import com.ibatulanand.inventoryservice.model.Inventory;

import jakarta.persistence.LockModeType;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface InventoryRepository extends JpaRepository<Inventory, Long> {
    List<Inventory> findBySkuCodeIn(List<String> skuCode);

    // Thêm method tìm single item
    Optional<Inventory> findBySkuCode(String skuCode);

    @Query("SELECT i FROM Inventory i WHERE i.skuCode = :skuCode")
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    Optional<Inventory> findBySkuCodeForUpdate(@Param("skuCode") String skuCode);
}
