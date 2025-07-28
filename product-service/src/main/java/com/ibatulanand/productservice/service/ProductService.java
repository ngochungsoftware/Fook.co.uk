package com.ibatulanand.productservice.service;

import com.ibatulanand.productservice.dto.ProductRequest;
import com.ibatulanand.productservice.dto.ProductResponse;
import com.ibatulanand.productservice.model.Product;
import com.ibatulanand.productservice.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import java.util.regex.Pattern;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class ProductService {

    private final ProductRepository productRepository;
    private final MongoTemplate mongoTemplate;

    // =================== CREATE PRODUCT ===================
    public String createProduct(ProductRequest productRequest) {
        try {
            // Generate unique SKU
            String skuCode = generateSkuCode(productRequest.getName());
            
            // Validate unique name
            if (productRepository.existsByName(productRequest.getName())) {
                throw new RuntimeException("Product with name '" + productRequest.getName() + "' already exists");
            }

            Product product = Product.builder()
                    .name(productRequest.getName())
                    .description(productRequest.getDescription())
                    .price(productRequest.getPrice())
                    .quantity(productRequest.getQuantity())
                    .skuCode(skuCode)
                    .imageUrls(productRequest.getImageUrls() != null ? productRequest.getImageUrls() : List.of())
                    .createdAt(LocalDateTime.now())
                    .updatedAt(LocalDateTime.now())
                    .active(true)
                    .build();

            Product savedProduct = productRepository.save(product);
            log.info("Product created successfully: {} with SKU: {}", savedProduct.getName(), skuCode);

            return skuCode;

        } catch (Exception e) {
            log.error("Failed to create product: {}", productRequest.getName(), e);
            throw new RuntimeException("Failed to create product: " + e.getMessage(), e);
        }
    }

    // =================== UPDATE PRODUCT ===================
    public void updateProduct(String id, ProductRequest productRequest) {
        try {
            Product existingProduct = productRepository.findById(id)
                    .orElseThrow(() -> new RuntimeException("Product not found with id: " + id));

            // Check if name is being changed and if new name already exists
            if (!existingProduct.getName().equals(productRequest.getName()) &&
                productRepository.existsByName(productRequest.getName())) {
                throw new RuntimeException("Product with name '" + productRequest.getName() + "' already exists");
            }

            // Update fields
            existingProduct.setName(productRequest.getName());
            existingProduct.setDescription(productRequest.getDescription());
            existingProduct.setPrice(productRequest.getPrice());
            
            if (productRequest.getQuantity() != null) {
                existingProduct.setQuantity(productRequest.getQuantity());
            }
            
            // Update images if provided
            if (productRequest.getImageUrls() != null && !productRequest.getImageUrls().isEmpty()) {
                existingProduct.setImageUrls(productRequest.getImageUrls());
            }
            
            existingProduct.setUpdatedAt(LocalDateTime.now());

            Product updatedProduct = productRepository.save(existingProduct);
            log.info("Product updated successfully: {}", updatedProduct.getName());

        } catch (Exception e) {
            log.error("Failed to update product with id: {}", id, e);
            throw new RuntimeException("Failed to update product: " + e.getMessage(), e);
        }
    }

    // =================== GET ALL PRODUCTS ===================
    public List<ProductResponse> getAllProducts() {
        try {
            List<Product> products = productRepository.findByActiveTrue();
            log.info("Retrieved {} active products", products.size());
            
            return products.stream()
                    .map(this::mapToProductResponse)
                    .toList();

        } catch (Exception e) {
            log.error("Failed to get all products", e);
            throw new RuntimeException("Failed to retrieve products", e);
        }
    }

    // =================== GET PRODUCTS WITH PAGINATION ===================
    public Page<ProductResponse> getAllProducts(int page, int size, String sortBy, String sortDir) {
        try {
            Sort sort = sortDir.equalsIgnoreCase("desc") 
                ? Sort.by(sortBy).descending() 
                : Sort.by(sortBy).ascending();
                
            Pageable pageable = PageRequest.of(page, size, sort);
            Page<Product> productPage = productRepository.findByActiveTrue(pageable);
            
            log.info("Retrieved {} products from page {} of {}", 
                productPage.getContent().size(), page, productPage.getTotalPages());

            return productPage.map(this::mapToProductResponse);

        } catch (Exception e) {
            log.error("Failed to get paginated products", e);
            throw new RuntimeException("Failed to retrieve paginated products", e);
        }
    }

    // =================== GET PRODUCT BY ID ===================
    public ProductResponse getProductById(String id) {
        try {
            Product product = productRepository.findByIdAndActiveTrue(id)
                    .orElseThrow(() -> new RuntimeException("Product not found with id: " + id));

            log.info("Retrieved product by id: {}", id);
            return mapToProductResponse(product);

        } catch (Exception e) {
            log.error("Failed to get product by id: {}", id, e);
            throw new RuntimeException("Product not found with id: " + id, e);
        }
    }

    // =================== GET PRODUCT BY NAME ===================
    public ProductResponse getProductByName(String name) {
        try {
            Product product = productRepository.findByNameAndActiveTrue(name)
                    .orElseThrow(() -> new RuntimeException("Product not found with name: " + name));

            log.info("Retrieved product by name: {}", name);
            return mapToProductResponse(product);

        } catch (Exception e) {
            log.error("Failed to get product by name: {}", name, e);
            throw new RuntimeException("Product not found with name: " + name, e);
        }
    }

    // =================== GET PRODUCT BY SKU ===================
    public ProductResponse getProductBySkuCode(String skuCode) {
        try {
            Product product = productRepository.findBySkuCodeAndActiveTrue(skuCode)
                    .orElseThrow(() -> new RuntimeException("Product not found with SKU: " + skuCode));

            log.info("Retrieved product by SKU: {}", skuCode);
            return mapToProductResponse(product);

        } catch (Exception e) {
            log.error("Failed to get product by SKU: {}", skuCode, e);
            throw new RuntimeException("Product not found with SKU: " + skuCode, e);
        }
    }

    // =================== SEARCH PRODUCTS ===================
    public Page<ProductResponse> searchProducts(String name, String description, 
            BigDecimal minPrice, BigDecimal maxPrice, int page, int size) {
        try {
            Query query = new Query();
            Criteria criteria = Criteria.where("active").is(true);

            // Add search criteria
            if (name != null && !name.trim().isEmpty()) {
                criteria.and("name").regex(Pattern.compile(name, Pattern.CASE_INSENSITIVE));
            }

            if (description != null && !description.trim().isEmpty()) {
                criteria.and("description").regex(Pattern.compile(description, Pattern.CASE_INSENSITIVE));
            }

            if (minPrice != null && maxPrice != null) {
                criteria.and("price").gte(minPrice).lte(maxPrice);
            } else if (minPrice != null) {
                criteria.and("price").gte(minPrice);
            } else if (maxPrice != null) {
                criteria.and("price").lte(maxPrice);
            }

            query.addCriteria(criteria);

            // Get total count
            long totalElements = mongoTemplate.count(query, Product.class);

            // Add pagination
            Pageable pageable = PageRequest.of(page, size, Sort.by("name").ascending());
            query.with(pageable);

            List<Product> products = mongoTemplate.find(query, Product.class);
            List<ProductResponse> productResponses = products.stream()
                    .map(this::mapToProductResponse)
                    .toList();

            log.info("Search found {} products with criteria: name={}, description={}, minPrice={}, maxPrice={}", 
                totalElements, name, description, minPrice, maxPrice);

            return new org.springframework.data.domain.PageImpl<>(
                productResponses, pageable, totalElements);

        } catch (Exception e) {
            log.error("Failed to search products", e);
            throw new RuntimeException("Failed to search products", e);
        }
    }

    // =================== DELETE PRODUCT ===================
    public String deleteProduct(String id) {
        try {
            Product product = productRepository.findById(id)
                    .orElseThrow(() -> new RuntimeException("Product not found with id: " + id));

            String skuCode = product.getSkuCode();

            // Soft delete - set active to false
            product.setActive(false);
            product.setUpdatedAt(LocalDateTime.now());
            productRepository.save(product);

            log.info("Product soft deleted successfully: {} with SKU: {}", product.getName(), skuCode);

            return skuCode;

        } catch (Exception e) {
            log.error("Failed to delete product with id: {}", id, e);
            throw new RuntimeException("Failed to delete product: " + e.getMessage(), e);
        }
    }

    // =================== UPDATE QUANTITY ===================
    public void updateQuantity(String skuCode, Integer newQuantity) {
        try {
            Product product = productRepository.findBySkuCodeAndActiveTrue(skuCode)
                    .orElseThrow(() -> new RuntimeException("Product not found with SKU: " + skuCode));

            Integer oldQuantity = product.getQuantity();
            product.setQuantity(newQuantity);
            product.setUpdatedAt(LocalDateTime.now());
            
            productRepository.save(product);

            log.info("Product quantity updated: SKU={}, old={}, new={}", skuCode, oldQuantity, newQuantity);


        } catch (Exception e) {
            log.error("Failed to update quantity for SKU: {}", skuCode, e);
            throw new RuntimeException("Failed to update quantity: " + e.getMessage(), e);
        }
    }

    // =================== CHECK STOCK AVAILABILITY ===================
    public boolean isStockAvailable(String skuCode, Integer requestedQuantity) {
        try {
            Product product = productRepository.findBySkuCodeAndActiveTrue(skuCode)
                    .orElseThrow(() -> new RuntimeException("Product not found with SKU: " + skuCode));

            return product.getQuantity() >= requestedQuantity;

        } catch (Exception e) {
            log.error("Failed to check stock for SKU: {}", skuCode, e);
            return false;
        }
    }

    // =================== GET LOW STOCK PRODUCTS ===================
    public List<ProductResponse> getLowStockProducts(Integer threshold) {
        try {
            List<Product> lowStockProducts = productRepository.findByActiveTrueAndQuantityLessThan(threshold);
            
            log.info("Found {} products with stock below {}", lowStockProducts.size(), threshold);
            
            return lowStockProducts.stream()
                    .map(this::mapToProductResponse)
                    .toList();

        } catch (Exception e) {
            log.error("Failed to get low stock products", e);
            throw new RuntimeException("Failed to get low stock products", e);
        }
    }

    // =================== PRIVATE HELPER METHODS ===================
    private String generateSkuCode(String productName) {
        String prefix = productName.replaceAll("[^a-zA-Z0-9]", "")
                .toUpperCase()
                .substring(0, Math.min(3, productName.length()));
        
        long timestamp = System.currentTimeMillis();
        String randomPart = UUID.randomUUID().toString().substring(0, 4).toUpperCase();
        
        return String.format("%s-%d-%s", prefix, timestamp, randomPart);
    }

    private ProductResponse mapToProductResponse(Product product) {
        return ProductResponse.builder()
                .id(product.getId())
                .name(product.getName())
                .description(product.getDescription())
                .price(product.getPrice())
                .quantity(product.getQuantity())
                .skuCode(product.getSkuCode())
                .imageUrls(product.getImageUrls())
                .createdAt(product.getCreatedAt())
                .updatedAt(product.getUpdatedAt())
                .active(product.isActive())
                .build();
    }

    // =================== EVENT CLASSES ===================
    @lombok.Data
    @lombok.Builder
    @lombok.NoArgsConstructor
    @lombok.AllArgsConstructor
    public static class ProductEvent {
        private String eventType;
        private String productId;
        private String skuCode;
        private String name;
        private BigDecimal price;
        private Integer quantity;
        private LocalDateTime timestamp;
    }

    @lombok.Data
    @lombok.Builder
    @lombok.NoArgsConstructor
    @lombok.AllArgsConstructor
    public static class QuantityUpdateEvent {
        private String eventType;
        private String productId;
        private String skuCode;
        private Integer oldQuantity;
        private Integer newQuantity;
        private LocalDateTime timestamp;
    }
}