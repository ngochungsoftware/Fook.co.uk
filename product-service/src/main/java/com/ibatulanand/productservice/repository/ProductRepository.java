package com.ibatulanand.productservice.repository;

import com.ibatulanand.productservice.model.Product;
import org.jetbrains.annotations.NotNull;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.data.mongodb.repository.Query;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@Repository
public interface ProductRepository extends MongoRepository<Product, String> {
    // Find by ID
    @NotNull Optional<Product> findById(@NotNull String id);
    // Find by name
    Optional<Product> findByName(String name);
    boolean existsByName(String name);
    // Find by SKU
    Optional<Product> findBySkuCode(String skuCode);
    boolean existsBySkuCode(String skuCode);
    // Find by price range
    List<Product> findByPriceBetween(BigDecimal minPrice, BigDecimal maxPrice);
    // Custom queries
    @Query("{'name': {$regex: ?0, $options: 'i'}}")
    List<Product> findByNameContainingIgnoreCase(String name);
    @Query("{'description': {$regex: ?0, $options: 'i'}}")
    List<Product> findByDescriptionContainingIgnoreCase(String description);
    // Count queries
    long count();
}