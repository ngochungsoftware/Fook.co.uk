package com.ibatulanand.productservice.controller;

import com.ibatulanand.productservice.dto.ProductRequest;
import com.ibatulanand.productservice.dto.ProductResponse;
import com.ibatulanand.productservice.service.ProductService;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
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
import java.util.List;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/product")
@RequiredArgsConstructor
public class ProductController {

    private final ProductService productService;
    
    @Value("${file.upload-dir:uploads}")
    private String uploadDir;

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    public ResponseEntity<Map<String, Object>> createProduct(
            @RequestParam("name") String name,
            @RequestParam("description") String description,
            @RequestParam("price") BigDecimal price,
            @RequestParam(value = "images", required = false) MultipartFile[] images) {

        try {
            List<String> imageUrls = uploadImages(images);
            
            ProductRequest request = ProductRequest.builder()
                    .name(name)
                    .description(description)
                    .price(price)
                    .imageUrls(imageUrls)
                    .build();

            productService.createProduct(request);
            
            Map<String, Object> response = new HashMap<>();
            response.put("message", "Product created successfully");
            response.put("imagesCount", imageUrls.size());
            response.put("imageUrls", imageUrls);
            
            return ResponseEntity.status(HttpStatus.CREATED)
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(response);
                    
        } catch (IllegalArgumentException e) {
            // HANDLE DUPLICATE ERROR
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("error", e.getMessage());
            
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(errorResponse);
        }
    }

    @GetMapping
    @ResponseStatus(HttpStatus.OK)
    public List<ProductResponse> getAllProducts() {
        return productService.getAllProducts();
    }

    // COMPLETE METHOD NÀY
    private List<String> uploadImages(MultipartFile[] images) {
        List<String> imageUrls = new ArrayList<>();
        
        // THÊM LOG DEBUG
        System.out.println("Images received: " + (images != null ? images.length : "null"));
        
        if (images != null && images.length > 0) {
            for (MultipartFile image : images) {
                if (!image.isEmpty()) {  // THÊM CHECK EMPTY
                    try {
                        String imageUrl = uploadAndGetUrl(image);
                        System.out.println("Uploaded image URL: " + imageUrl); // DEBUG
                        if (imageUrl != null) {
                            imageUrls.add(imageUrl);
                        }
                    } catch (IOException e) {
                        System.err.println("Failed to upload image: " + e.getMessage());
                    }
                }
            }
        }
        
        System.out.println("Final imageUrls: " + imageUrls); // DEBUG
        return imageUrls;
    }

    // THÊM METHOD NÀY
    private String uploadAndGetUrl(MultipartFile file) throws IOException {
        // Tạo thư mục nếu chưa tồn tại
        Path uploadPath = Paths.get(uploadDir);
        if (!Files.exists(uploadPath)) {
            Files.createDirectories(uploadPath);
        }

        // Tạo tên file unique
        String fileName = UUID.randomUUID().toString() + "_" + file.getOriginalFilename();
        Path filePath = uploadPath.resolve(fileName);

        // Lưu file
        Files.copy(file.getInputStream(), filePath);

        // Trả về URL
        return "/api/files/" + fileName;
    }
}
