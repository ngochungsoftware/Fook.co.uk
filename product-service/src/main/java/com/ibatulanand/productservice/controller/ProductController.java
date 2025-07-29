package com.ibatulanand.productservice.controller;

import com.ibatulanand.productservice.dto.ProductRequest;
import com.ibatulanand.productservice.dto.ProductResponse;
import com.ibatulanand.productservice.service.ProductService;
import com.ibatulanand.productservice.service.FileStorageService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import java.util.stream.Stream;

@RestController
@RequestMapping("/api/product")
@RequiredArgsConstructor
@Slf4j
public class ProductController {

    private final ProductService productService;
    private final FileStorageService fileStorageService;

    // =================== CREATE PRODUCT ===================
    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<Map<String, Object>> createProduct(
            @RequestParam("name") String name,
            @RequestParam("description") String description,
            @RequestParam("price") BigDecimal price,
            @RequestParam("quantity") Integer quantity,
            @RequestParam(value = "images", required = false) MultipartFile[] images) {
        try {
            List<String> imageUrls = uploadImagesToStorage(images, "products");
            ProductRequest request = ProductRequest.builder()
                    .name(name)
                    .description(description)
                    .price(price)
                    .imageUrls(imageUrls)
                    .build();
            String skuCode = productService.createProduct(request);
            // Gọi inventory-service để tạo inventory
            createInventoryForProduct(skuCode, quantity);
            return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Product created successfully",
                "skuCode", skuCode,
                "imagesCount", imageUrls.size()
            ));
        } catch (Exception e) {
            log.error("Failed to create product", e);
            return ResponseEntity.badRequest().body(Map.of(
                "success", false,
                "error", e.getMessage()
            ));
        }
    }

    // =================== UPDATE PRODUCT ===================
    @PutMapping(value = "/{id}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<Map<String, Object>> updateProduct(
            @PathVariable String id,
            @RequestParam("name") String name,
            @RequestParam("description") String description,
            @RequestParam("price") BigDecimal price,
            @RequestParam(value = "quantity", required = false) Integer quantity,
            @RequestParam(value = "images", required = false) MultipartFile[] images) {
        try {
            List<String> imageUrls = uploadImagesToStorage(images, "products");
            ProductRequest request = ProductRequest.builder()
                    .name(name)
                    .description(description)
                    .price(price)
                    .imageUrls(imageUrls)
                    .build();
            productService.updateProduct(id, request);
            // Nếu có quantity thì gọi inventory-service để cập nhật
            if (quantity != null) {
                ProductResponse product = productService.getProductById(id);
                updateInventoryForProduct(product.getSkuCode(), quantity);
            }
            return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Product updated successfully"
            ));
        } catch (Exception e) {
            log.error("Failed to update product: {}", id, e);
            return ResponseEntity.badRequest().body(Map.of(
                "success", false,
                "error", e.getMessage()
            ));
        }
    }

    // =================== GET PRODUCTS (WITH OPTIONAL PAGINATION & SEARCH) ===================
    @GetMapping
    public ResponseEntity<Map<String, Object>> getProducts(
            // Search parameters
            @RequestParam(required = false) String name,
            @RequestParam(required = false) String description,
            @RequestParam(required = false) BigDecimal minPrice,
            @RequestParam(required = false) BigDecimal maxPrice,
            @RequestParam(required = false) Integer minQuantity,
            // Pagination parameters
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "name") String sortBy,
            @RequestParam(defaultValue = "asc") String sortDir) {
        
        try {
            // If no search criteria, get all products
            boolean hasSearchCriteria = name != null || description != null || 
                                      minPrice != null || maxPrice != null || minQuantity != null;
            
            Page<ProductResponse> results;
            if (hasSearchCriteria) {
                results = productService.searchProducts(name, description, minPrice, maxPrice, page, size);
            } else {
                results = productService.getAllProducts(page, size, sortBy, sortDir);
            }
            
            return ResponseEntity.ok(Map.of(
                "success", true,
                "products", results.getContent(),
                "pagination", Map.of(
                    "currentPage", results.getNumber(),
                    "totalPages", results.getTotalPages(),
                    "totalElements", results.getTotalElements(),
                    "pageSize", results.getSize(),
                    "hasNext", results.hasNext(),
                    "hasPrevious", results.hasPrevious()
                ),
                "searchApplied", hasSearchCriteria
            ));
            
        } catch (Exception e) {
            log.error("Failed to get products", e);
            return ResponseEntity.badRequest().body(Map.of(
                "success", false,
                "error", e.getMessage()
            ));
        }
    }

    // =================== GET SINGLE PRODUCT (BY ID, NAME, OR SKU) ===================
    @GetMapping("/find")
    public ResponseEntity<Map<String, Object>> findProduct(
            @RequestParam(required = false) String id,
            @RequestParam(required = false) String name,
            @RequestParam(required = false) String sku) {
        try {
            ProductResponse product = null;
            String searchType = "";
            String skuCode = null;
            if (id != null) {
                product = productService.getProductById(id);
                searchType = "id";
                skuCode = product.getSkuCode();
            } else if (name != null) {
                product = productService.getProductByName(name);
                searchType = "name";
                skuCode = product.getSkuCode();
            } else if (sku != null) {
                product = productService.getProductBySkuCode(sku);
                searchType = "sku";
                skuCode = product.getSkuCode();
            } else {
                return ResponseEntity.badRequest().body(Map.of(
                    "success", false,
                    "error", "Please provide id, name, or sku parameter"
                ));
            }
            // Gọi inventory-service để lấy quantity
            Integer quantity = getInventoryQuantity(skuCode);
            assert quantity != null;
            return ResponseEntity.ok(Map.of(
                "success", true,
                "product", product,
                "quantity", quantity,
                "searchType", searchType
            ));
        } catch (Exception e) {
            log.error("Product not found", e);
            return ResponseEntity.notFound().build();
        }
    }
    // =================== CALL INVENTORY SERVICE ===================
    private final org.springframework.web.reactive.function.client.WebClient.Builder webClientBuilder;

    private void createInventoryForProduct(String skuCode, Integer quantity) {
        try {
            var request = Map.of("skuCode", skuCode, "quantity", quantity);
            webClientBuilder.build()
                    .post()
                    .uri(uriBuilder -> uriBuilder
                            .scheme("http")
                            .host("inventory-service")
                            .port(8080)
                            .path("/api/inventory/add")
                            .build())
                    .bodyValue(request)
                    .retrieve()
                    .bodyToMono(String.class)
                    .block();
        } catch (Exception e) {
            log.error("Failed to create inventory for product {}", skuCode, e);
        }
    }

    private void updateInventoryForProduct(String skuCode, Integer quantity) {
        try {
            webClientBuilder.build()
                    .put()
                    .uri(uriBuilder -> uriBuilder
                            .scheme("http")
                            .host("inventory-service")
                            .port(8080)
                            .path("/api/inventory/update")
                            .queryParam("skuCode", skuCode)
                            .queryParam("quantity", quantity)
                            .build())
                    .retrieve()
                    .bodyToMono(String.class)
                    .block();
        } catch (Exception e) {
            log.error("Failed to update inventory for product {}", skuCode, e);
        }
    }

    private Integer getInventoryQuantity(String skuCode) {
        try {
            var response = webClientBuilder.build()
                    .get()
                    .uri(uriBuilder -> uriBuilder
                            .scheme("http")
                            .host("inventory-service")
                            .port(8080)
                            .path("/api/inventory")
                            .queryParam("skuCode", skuCode)
                            .build())
                    .retrieve()
                    .bodyToMono(com.fasterxml.jackson.databind.JsonNode.class)
                    .block();
            if (response != null && response.isArray() && !response.isEmpty()) {
                return response.get(0).get("quantity").asInt();
            }
        } catch (Exception e) {
            log.error("Failed to get inventory quantity for skuCode {}", skuCode, e);
        }
        return null;
    }

    private void deleteInventoryForProduct(String skuCode) {
        try {
            webClientBuilder.build()
                    .delete()
                    .uri(uriBuilder -> uriBuilder
                            .scheme("http")
                            .host("inventory-service")
                            .port(8080)
                            .path("/api/inventory/delete")
                            .queryParam("skuCode", skuCode)
                            .build())
                    .retrieve()
                    .bodyToMono(String.class)
                    .block();
        } catch (Exception e) {
            log.error("Failed to delete inventory for skuCode {}", skuCode, e);
        }
    }

    // =================== DELETE PRODUCT ===================
    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, Object>> deleteProduct(@PathVariable String id) {
        try {
            // Get product to delete associated images
            ProductResponse product = productService.getProductById(id);
            deleteProductImages(product.getImageUrls());
            
            String skuCode = productService.deleteProduct(id);
            deleteInventoryForProduct(skuCode);
            return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Product deleted successfully",
                "deletedSkuCode", skuCode
            ));
            
        } catch (Exception e) {
            log.error("Failed to delete product: {}", id, e);
            return ResponseEntity.badRequest().body(Map.of(
                "success", false,
                "error", e.getMessage()
            ));
        }
    }

    // =================== PRIVATE HELPER METHODS ===================
    private List<String> uploadImagesToStorage(MultipartFile[] images, String category) {
        if (images == null || images.length == 0) {
            return List.of();
        }
        
        return Stream.of(images)
                .filter(image -> !image.isEmpty())
                .map(image -> {
                    try {
                        String s3Key = fileStorageService.uploadFile(image, category);
                        return fileStorageService.getFileUrl(s3Key);
                    } catch (Exception e) {
                        log.error("Failed to upload image: {}", image.getOriginalFilename(), e);
                        throw new RuntimeException("Failed to upload image: " + e.getMessage(), e);
                    }
                })
                .toList();
    }

    private void deleteProductImages(List<String> imageUrls) {
        if (imageUrls == null || imageUrls.isEmpty()) {
            return;
        }
        
        for (String imageUrl : imageUrls) {
            try {
                String s3Key = extractS3KeyFromUrl(imageUrl);
                if (s3Key != null) {
                    fileStorageService.deleteFile(s3Key);
                }
            } catch (Exception e) {
                log.error("Error deleting image: {}", imageUrl, e);
            }
        }
    }

    private String extractS3KeyFromUrl(String imageUrl) {
        if (imageUrl == null || !imageUrl.contains("/")) {
            return null;
        }
        
        try {
            String[] parts = imageUrl.split("/product-images/");
            return parts.length > 1 ? parts[1] : null;
        } catch (Exception e) {
            log.warn("Failed to extract S3 key from URL: {}", imageUrl, e);
            return null;
        }
    }
}
