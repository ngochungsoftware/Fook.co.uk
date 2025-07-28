package com.ibatulanand.productservice.repository;

import com.ibatulanand.productservice.model.Product;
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

    // Find by active status
    List<Product> findByActiveTrue();
    Page<Product> findByActiveTrue(Pageable pageable);
    
    // Find by ID and active
    Optional<Product> findByIdAndActiveTrue(String id);
    
    // Find by name
    Optional<Product> findByNameAndActiveTrue(String name);
    boolean existsByName(String name);
    
    // Find by SKU
    Optional<Product> findBySkuCodeAndActiveTrue(String skuCode);
    boolean existsBySkuCode(String skuCode);
    
    // Find low stock products
    List<Product> findByActiveTrueAndQuantityLessThan(Integer threshold);
    
    // Find by price range
    List<Product> findByActiveTrueAndPriceBetween(BigDecimal minPrice, BigDecimal maxPrice);
    
    // Custom queries
    @Query("{'name': {$regex: ?0, $options: 'i'}, 'active': true}")
    List<Product> findByNameContainingIgnoreCaseAndActiveTrue(String name);
    
    @Query("{'description': {$regex: ?0, $options: 'i'}, 'active': true}")
    List<Product> findByDescriptionContainingIgnoreCaseAndActiveTrue(String description);
    
    // Count queries
    long countByActiveTrue();
    long countByActiveTrueAndQuantityLessThan(Integer threshold);
}