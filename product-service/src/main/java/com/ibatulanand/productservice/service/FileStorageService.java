package com.ibatulanand.productservice.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.apache.tika.Tika;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import software.amazon.awssdk.core.ResponseInputStream;
import software.amazon.awssdk.core.sync.RequestBody;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.*;

import jakarta.annotation.PostConstruct;
import java.io.IOException;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;

@Service
@RequiredArgsConstructor
@Slf4j
public class FileStorageService {

    private final S3Client s3Client;
    private final Tika tika = new Tika();

    @Value("${aws.s3.bucket-name:product-images}")
    private String bucketName;

    @Value("${file.max-size:10485760}") // 10MB default
    private long maxFileSize;

    private static final Set<String> ALLOWED_CONTENT_TYPES = Set.of(
            "image/jpeg", "image/png", "image/gif", "image/webp",
            "application/pdf", "text/plain"
    );

    @PostConstruct
    public void initializeBucket() {
        try {
            // Check if bucket exists
            HeadBucketRequest headBucketRequest = HeadBucketRequest.builder()
                    .bucket(bucketName)
                    .build();
            
            s3Client.headBucket(headBucketRequest);
            log.info("Bucket '{}' already exists", bucketName);
            
        } catch (NoSuchBucketException e) {
            // Create bucket if not exists
            CreateBucketRequest createBucketRequest = CreateBucketRequest.builder()
                    .bucket(bucketName)
                    .build();
            
            s3Client.createBucket(createBucketRequest);
            log.info("Created bucket '{}'", bucketName);
            
            // Set bucket policy for public read access to images
            setBucketPolicy();
        }
    }

    private void setBucketPolicy() {
        String policy = """
            {
                "Version": "2012-10-17",
                "Statement": [
                    {
                        "Effect": "Allow",
                        "Principal": "*",
                        "Action": "s3:GetObject",
                        "Resource": "arn:aws:s3:::%s/images/*"
                    }
                ]
            }
            """.formatted(bucketName);

        PutBucketPolicyRequest policyRequest = PutBucketPolicyRequest.builder()
                .bucket(bucketName)
                .policy(policy)
                .build();

        try {
            s3Client.putBucketPolicy(policyRequest);
            log.info("Set public read policy for bucket '{}'", bucketName);
        } catch (Exception e) {
            log.warn("Could not set bucket policy: {}", e.getMessage());
        }
    }

    public String uploadFile(MultipartFile file, String category) throws IOException {
        // Validate file
        validateFile(file);

        // Generate unique filename
        String originalFilename = file.getOriginalFilename();
        String extension = getFileExtension(originalFilename);
        String timestamp = LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMdd_HHmmss"));
        String uniqueFilename = String.format("%s_%s_%s%s", 
                category, timestamp, UUID.randomUUID().toString().substring(0, 8), extension);

        // Determine content type
        String contentType = tika.detect(file.getInputStream(), originalFilename);
        if (contentType == null || contentType.equals("application/octet-stream")) {
            contentType = file.getContentType();
        }

        // Create S3 key with category prefix
        String s3Key = String.format("%s/%s", category, uniqueFilename);

        try {
            // Upload to S3/MinIO
            PutObjectRequest putObjectRequest = PutObjectRequest.builder()
                    .bucket(bucketName)
                    .key(s3Key)
                    .contentType(contentType)
                    .contentLength(file.getSize())
                    .metadata(Map.of(
                            "original-filename", originalFilename,
                            "upload-timestamp", timestamp,
                            "category", category
                    ))
                    .build();

            s3Client.putObject(putObjectRequest, RequestBody.fromInputStream(file.getInputStream(), file.getSize()));

            log.info("Successfully uploaded file: {} to S3 key: {}", originalFilename, s3Key);
            return s3Key;

        } catch (Exception e) {
            log.error("Failed to upload file: {}", originalFilename, e);
            throw new IOException("Failed to upload file to storage", e);
        }
    }

    public FileData getFile(String s3Key) throws IOException {
        try {
            GetObjectRequest getObjectRequest = GetObjectRequest.builder()
                    .bucket(bucketName)
                    .key(s3Key)
                    .build();

            ResponseInputStream<GetObjectResponse> s3Object = s3Client.getObject(getObjectRequest);
            GetObjectResponse response = s3Object.response();

            return FileData.builder()
                    .content(s3Object.readAllBytes())
                    .contentType(response.contentType())
                    .contentLength(response.contentLength())
                    .lastModified(response.lastModified())
                    .filename(response.metadata().getOrDefault("original-filename", s3Key))
                    .build();

        } catch (NoSuchKeyException e) {
            throw new IOException("File not found: " + s3Key);
        } catch (Exception e) {
            log.error("Failed to retrieve file: {}", s3Key, e);
            throw new IOException("Failed to retrieve file from storage", e);
        }
    }

    public String getFileUrl(String s3Key) {
        try {
            GetUrlRequest getUrlRequest = GetUrlRequest.builder()
                    .bucket(bucketName)
                    .key(s3Key)
                    .build();

            return s3Client.utilities().getUrl(getUrlRequest).toString();
        } catch (Exception e) {
            log.error("Failed to generate URL for file: {}", s3Key, e);
            return null;
        }
    }

    public boolean deleteFile(String s3Key) {
        try {
            DeleteObjectRequest deleteObjectRequest = DeleteObjectRequest.builder()
                    .bucket(bucketName)
                    .key(s3Key)
                    .build();

            s3Client.deleteObject(deleteObjectRequest);
            log.info("Successfully deleted file: {}", s3Key);
            return true;

        } catch (Exception e) {
            log.error("Failed to delete file: {}", s3Key, e);
            return false;
        }
    }

    public List<String> listFiles(String prefix) {
        try {
            ListObjectsV2Request listRequest = ListObjectsV2Request.builder()
                    .bucket(bucketName)
                    .prefix(prefix)
                    .build();

            ListObjectsV2Response listResponse = s3Client.listObjectsV2(listRequest);
            
            return listResponse.contents().stream()
                    .map(S3Object::key)
                    .toList();

        } catch (Exception e) {
            log.error("Failed to list files with prefix: {}", prefix, e);
            return Collections.emptyList();
        }
    }

    private void validateFile(MultipartFile file) throws IOException {
        if (file.isEmpty()) {
            throw new IOException("File is empty");
        }

        if (file.getSize() > maxFileSize) {
            throw new IOException("File size exceeds maximum limit of " + maxFileSize + " bytes");
        }

        String contentType = tika.detect(file.getInputStream(), file.getOriginalFilename());
        if (!ALLOWED_CONTENT_TYPES.contains(contentType)) {
            throw new IOException("File type not allowed: " + contentType);
        }
    }

    private String getFileExtension(String filename) {
        if (filename == null || !filename.contains(".")) {
            return "";
        }
        return filename.substring(filename.lastIndexOf("."));
    }

    // Inner class for file data
    @lombok.Data
    @lombok.Builder
    public static class FileData {
        private byte[] content;
        private String contentType;
        private Long contentLength;
        private java.time.Instant lastModified;
        private String filename;
    }
}