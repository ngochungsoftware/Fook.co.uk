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
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.reactive.function.client.WebClient;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class ProductService {

    private final ProductRepository productRepository;
    private final SkuCodeGenerator skuCodeGenerator;
    private final WebClient.Builder webClientBuilder;

    //  CREATE PRODUCT + INVENTORY
    @Transactional
    public String createProduct(ProductRequest productRequest) {
        // Validation
        if (productRequest.getQuantity() == null || productRequest.getQuantity() < 0) {
            throw new IllegalArgumentException("Quantity must be non-negative");
        }

        // Check duplicate name
        if (productRepository.findByName(productRequest.getName()).isPresent()) {
            throw new IllegalArgumentException("Product already exists: " + productRequest.getName());
        }
        
        // Generate SKU
        String skuCode = skuCodeGenerator.generateSkuCode(productRequest.getName());
        
        // Save product
        Product product = Product.builder()
                .name(productRequest.getName())
                .description(productRequest.getDescription())
                .price(productRequest.getPrice())
                .imageUrls(productRequest.getImageUrls())
                .skuCode(skuCode)
                .build();

        productRepository.save(product);
        
        // Create inventory
        createInventoryEntry(skuCode, productRequest.getQuantity());
        
        log.info(" Created product: {} with SKU: {}", product.getName(), skuCode);
        return skuCode;
    }

    //  UPDATE PRODUCT + QUANTITY
    @Transactional
    public void updateProduct(String id, ProductRequest request) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Product not found with id: " + id));
        
        // Check duplicate name (if changed)
        if (!product.getName().equals(request.getName()) && 
            productRepository.findByName(request.getName()).isPresent()) {
            throw new IllegalArgumentException("Product with name '" + request.getName() + "' already exists");
        }
        
        // Update product info (keep same SKU)
        product.setName(request.getName());
        product.setDescription(request.getDescription());
        product.setPrice(request.getPrice());
        
        // Update images if provided
        if (request.getImageUrls() != null && !request.getImageUrls().isEmpty()) {
            product.setImageUrls(request.getImageUrls());
        }
        
        productRepository.save(product);
        
        // ALSO UPDATE QUANTITY if provided
        if (request.getQuantity() != null) {
            updateInventoryQuantity(product.getSkuCode(), request.getQuantity());
        }
        
        log.info("Updated product: {} with SKU: {}", product.getName(), product.getSkuCode());
    }

    //  GET ALL PRODUCTS (no pagination)
    @Transactional(readOnly = true)
    public List<ProductResponse> getAllProducts() {
        return productRepository.findAll()
                .stream()
                .map(this::mapToProductResponse)
                .collect(Collectors.toList());
    }

    //  GET ALL PRODUCTS WITH PAGINATION
    @Transactional(readOnly = true)
    public Page<ProductResponse> getAllProducts(int page, int size) {
        // Create pageable with sorting by name
        Pageable pageable = PageRequest.of(page, size, Sort.by("name").ascending());
        
        Page<Product> productPage = productRepository.findAll(pageable);
        
        return productPage.map(this::mapToProductResponse);
    }

    //  GET PRODUCT BY ID
    @Transactional(readOnly = true)
    public ProductResponse getProductById(String id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Product not found"));
        return mapToProductResponse(product);
    }

    //  GET PRODUCT BY NAME
    @Transactional(readOnly = true)
    public ProductResponse getProductByName(String name) {
        Product product = productRepository.findByName(name)
                .orElseThrow(() -> new IllegalArgumentException("Product not found"));
        return mapToProductResponse(product);
    }

    // ✅ GET PRODUCT BY SKU CODE
    @Transactional(readOnly = true)
    public ProductResponse getProductBySkuCode(String skuCode) {
        Product product = productRepository.findBySkuCode(skuCode)
                .orElseThrow(() -> new IllegalArgumentException("Product not found with SKU: " + skuCode));
        return mapToProductResponse(product);
    }

    //  DELETE PRODUCT + INVENTORY
    @Transactional
    public String deleteProduct(String id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Product not found"));
        
        String skuCode = product.getSkuCode();
        productRepository.deleteById(id);
        deleteInventoryEntry(skuCode);
        
        log.info(" Deleted product: {} with SKU: {}", product.getName(), skuCode);
        return skuCode;
    }

    //  CREATE INVENTORY
    private void createInventoryEntry(String skuCode, Integer quantity) {
        try {
            Map<String, Object> request = new HashMap<>();
            request.put("skuCode", skuCode);
            request.put("quantity", quantity);

            webClientBuilder.build()
                    .post()
                    .uri("http://localhost:8080/api/inventory/add")
                    .header("Content-Type", "application/json")
                    .bodyValue(request)
                    .retrieve()
                    .bodyToMono(String.class)
                    .block();

            log.info("Created inventory for SKU: {}", skuCode);
        } catch (Exception e) {
            log.error("Failed to create inventory for SKU: {}", skuCode);
            productRepository.findBySkuCode(skuCode).ifPresent(productRepository::delete);
            throw new RuntimeException("Failed to create inventory");
        }
    }

    //  DELETE INVENTORY
    private void deleteInventoryEntry(String skuCode) {
        try {
            webClientBuilder.build()
                    .delete()
                    .uri("http://localhost:8080/api/inventory/" + skuCode)
                    .retrieve()
                    .bodyToMono(String.class)
                    .block();

            log.info(" Deleted inventory for SKU: {}", skuCode);
        } catch (Exception e) {
            log.error("Failed to delete inventory for SKU: {}", skuCode);
        }
    }

    // UPDATE INVENTORY QUANTITY
    private void updateInventoryQuantity(String skuCode, Integer quantity) {
        try {
            Map<String, Object> request = new HashMap<>();
            request.put("quantity", quantity);

            webClientBuilder.build()
                    .put()
                    .uri("http://localhost:8080/api/inventory/update?skuCode=" + skuCode + "&quantity=" + quantity)
                    .header("Content-Type", "application/json")
                    .bodyValue(request)
                    .retrieve()
                    .bodyToMono(String.class)
                    .block();

            log.info("Updated inventory quantity: {} for SKU: {}", quantity, skuCode);
        } catch (Exception e) {
            log.error("Failed to update inventory quantity for SKU: {}", skuCode);
        }
    }

    //  MAPPER
    private ProductResponse mapToProductResponse(Product product) {
        return ProductResponse.builder()
                .id(product.getId())
                .name(product.getName())
                .description(product.getDescription())
                .price(product.getPrice())
                .imageUrls(product.getImageUrls())
                .skuCode(product.getSkuCode())
                .build();
    }
}