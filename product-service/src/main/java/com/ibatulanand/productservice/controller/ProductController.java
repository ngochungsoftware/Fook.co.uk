package com.ibatulanand.productservice.controller;

import com.ibatulanand.productservice.dto.ProductRequest;
import com.ibatulanand.productservice.dto.ProductResponse;
import com.ibatulanand.productservice.service.ProductService;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.math.BigDecimal;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/product")
@RequiredArgsConstructor
public class ProductController {

    private final ProductService productService;
    
    @Value("${file.upload-dir:uploads}")
    private String uploadDir;

    //  CREATE PRODUCT
    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<Map<String, Object>> createProduct(
            @RequestParam("name") String name,
            @RequestParam("description") String description,
            @RequestParam("price") BigDecimal price,
            @RequestParam("quantity") Integer quantity,
            @RequestParam(value = "images", required = true) MultipartFile[] images) {

        try {
            List<String> imageUrls = uploadImages(images);
            
            ProductRequest request = ProductRequest.builder()
                    .name(name)
                    .description(description)
                    .price(price)
                    .quantity(quantity)
                    .imageUrls(imageUrls)
                    .build();

            String skuCode = productService.createProduct(request);
            
            Map<String, Object> response = new HashMap<>();
            response.put("message", "Product created successfully");
            response.put("skuCode", skuCode);
            response.put("quantity", quantity);
            response.put("imagesCount", imageUrls.size());
            response.put("imageUrls", imageUrls);
            
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    //  UPDATE PRODUCT
    @PutMapping(value = "/{id}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<Map<String, Object>> updateProduct(
            @PathVariable String id,
            @RequestParam("name") String name,
            @RequestParam("description") String description,
            @RequestParam("price") BigDecimal price,
            @RequestParam(value = "quantity", required = false) Integer quantity, // Optional quantity
            @RequestParam(value = "images", required = false) MultipartFile[] images) {

        try {
            List<String> imageUrls = uploadImages(images);
            
            ProductRequest request = ProductRequest.builder()
                    .name(name)
                    .description(description)
                    .price(price)
                    .quantity(quantity) // Include quantity
                    .imageUrls(imageUrls)
                    .build();

            productService.updateProduct(id, request);
            
            Map<String, Object> response = new HashMap<>();
            response.put("message", "Product updated successfully");
            if (quantity != null) {
                response.put("quantityUpdated", quantity);
            }
            response.put("imagesCount", imageUrls.size());
            
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    //  GET ALL PRODUCTS (basic info only)
    @GetMapping
    public List<ProductResponse> getAllProducts() {
        return productService.getAllProducts();
    }

    //  GET ALL PRODUCTS WITH PAGINATION
    @GetMapping("/page")
    public ResponseEntity<Map<String, Object>> getAllProductsPaginated(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        
        try {
            Page<ProductResponse> productPage = productService.getAllProducts(page, size);
            
            Map<String, Object> response = new HashMap<>();
            response.put("products", productPage.getContent());
            response.put("currentPage", productPage.getNumber());
            response.put("totalPages", productPage.getTotalPages());
            response.put("totalElements", productPage.getTotalElements());
            response.put("hasNext", productPage.hasNext());
            response.put("hasPrevious", productPage.hasPrevious());
            
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    //  GET PRODUCT BY ID
    @GetMapping("/{id}")
    public ResponseEntity<ProductResponse> getProductById(@PathVariable String id) {
        try {
            ProductResponse product = productService.getProductById(id);
            return ResponseEntity.ok(product);
        } catch (Exception e) {
            return ResponseEntity.notFound().build();
        }
    }
    
    //  GET PRODUCT BY NAME
    @GetMapping("/name/{name}")
    public ResponseEntity<ProductResponse> getProductByName(@PathVariable String name) {
        try {
            ProductResponse product = productService.getProductByName(name);
            return ResponseEntity.ok(product);
        } catch (Exception e) {
            return ResponseEntity.notFound().build();
        }
    }

    //  DELETE PRODUCT
    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, Object>> deleteProduct(@PathVariable String id) {
        try {
            String skuCode = productService.deleteProduct(id);
            
            Map<String, Object> response = new HashMap<>();
            response.put("message", "Product deleted successfully");
            response.put("deletedSkuCode", skuCode);
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    //  IMAGE UPLOAD
    private List<String> uploadImages(MultipartFile[] images) {
        List<String> imageUrls = new ArrayList<>();
        
        if (images != null) {
            for (MultipartFile image : images) {
                if (!image.isEmpty()) {
                    try {
                        String fileName = UUID.randomUUID().toString() + "_" + image.getOriginalFilename();
                        Path uploadPath = Paths.get(uploadDir);
                        if (!Files.exists(uploadPath)) {
                            Files.createDirectories(uploadPath);
                        }
                        Path filePath = uploadPath.resolve(fileName);
                        Files.copy(image.getInputStream(), filePath);
                        imageUrls.add("/api/files/" + fileName);
                    } catch (IOException e) {
                        throw new RuntimeException("Failed to upload image: " + e.getMessage(), e);
                    }
                }
            }
        }
        
        return imageUrls;
    }

    //  GET PRODUCT BY SKU (for OrderService)
    @GetMapping("/sku/{skuCode}")
    public ResponseEntity<ProductResponse> getProductBySkuCode(@PathVariable String skuCode) {
        try {
            ProductResponse product = productService.getProductBySkuCode(skuCode);
            return ResponseEntity.ok(product);
        } catch (Exception e) {
            return ResponseEntity.notFound().build();
        }
    }
}
