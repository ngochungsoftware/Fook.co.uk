# Admin Panel Guide - Product Management

## Tổng quan

Admin panel đã được tích hợp hoàn toàn với backend API để quản lý sản phẩm. Hệ thống hỗ trợ:
- ✅ Thêm sản phẩm mới với upload ảnh
- ✅ Cập nhật sản phẩm hiện có
- ✅ Xóa sản phẩm
- ✅ Tìm kiếm và lọc sản phẩm
- ✅ Preview ảnh trước khi upload

## Mapping với Backend API

### Backend DTO Structure
```java
public class ProductRequest {
    private String name;           // Tên sản phẩm
    private String description;    // Mô tả sản phẩm
    private BigDecimal price;      // Giá sản phẩm
    private List<String> imageUrls; // URLs của ảnh (tự động tạo)
    private Integer quantity;      // Số lượng tồn kho
}
```

### Frontend Form Mapping
| Frontend Field | Backend Field | Type | Required |
|----------------|---------------|------|----------|
| Product Name | name | String | ✅ |
| Description | description | String | ✅ |
| Price ($) | price | BigDecimal | ✅ |
| Stock Quantity | quantity | Integer | ✅ |
| Product Images | images | File[] | ✅ |
| Category | - | String | ❌ (Display only) |
| Rating | - | Number | ❌ (Display only) |
| Reviews Count | - | Number | ❌ (Display only) |
| Image URL | - | String | ❌ (Display only) |

## Cách sử dụng Admin Panel

### 1. Truy cập Admin Panel
```
URL: http://localhost:4200/admin/products
```

### 2. Thêm sản phẩm mới

#### Bước 1: Mở form thêm sản phẩm
- Click nút "Add Product" ở góc trên bên phải

#### Bước 2: Điền thông tin bắt buộc
- **Product Name**: Tên sản phẩm (bắt buộc)
- **Description**: Mô tả chi tiết sản phẩm (bắt buộc)
- **Price ($)**: Giá sản phẩm (bắt buộc, > 0)
- **Stock Quantity**: Số lượng tồn kho (bắt buộc, ≥ 0)

#### Bước 3: Upload ảnh sản phẩm
- Click vào vùng "Click to select images or drag and drop"
- Chọn một hoặc nhiều file ảnh (JPG, PNG, GIF)
- Kích thước tối đa: 5MB mỗi file
- Preview ảnh sẽ hiển thị ngay lập tức
- Có thể xóa ảnh bằng cách click nút "×" trên preview

#### Bước 4: Điền thông tin hiển thị (tùy chọn)
- **Category**: Danh mục sản phẩm (chỉ để hiển thị)
- **Rating**: Đánh giá (0-5, chỉ để hiển thị)
- **Reviews Count**: Số lượng đánh giá (chỉ để hiển thị)
- **Image URL**: URL ảnh (chỉ để hiển thị)

#### Bước 5: Lưu sản phẩm
- Click nút "Add Product"
- Hệ thống sẽ hiển thị loading spinner
- Thông báo thành công/thất bại sẽ xuất hiện

### 3. Cập nhật sản phẩm

#### Bước 1: Mở form chỉnh sửa
- Click nút "Edit" (biểu tượng bút chì) trên sản phẩm cần sửa

#### Bước 2: Chỉnh sửa thông tin
- Thay đổi các trường cần thiết
- Có thể thêm/xóa ảnh mới
- Các trường hiển thị có thể được cập nhật

#### Bước 3: Lưu thay đổi
- Click nút "Update Product"
- Hệ thống sẽ gửi FormData lên backend

### 4. Xóa sản phẩm

#### Bước 1: Xác nhận xóa
- Click nút "Delete" (biểu tượng thùng rác) trên sản phẩm
- Xác nhận trong hộp thoại hiện ra

#### Bước 2: Xóa sản phẩm
- Hệ thống sẽ gọi API DELETE
- Sản phẩm sẽ bị xóa khỏi database

## API Endpoints được sử dụng

### 1. Tạo sản phẩm mới
```
POST /api/product
Content-Type: multipart/form-data

FormData:
- name: string
- description: string
- price: number
- quantity: number
- images: File[]
```

### 2. Cập nhật sản phẩm
```
PUT /api/product/{id}
Content-Type: multipart/form-data

FormData:
- name: string
- description: string
- price: number
- quantity: number
- images: File[] (optional)
```

### 3. Xóa sản phẩm
```
DELETE /api/product/{id}
```

### 4. Lấy danh sách sản phẩm
```
GET /api/product
```

## Validation Rules

### Frontend Validation
- **Product Name**: Bắt buộc, không được để trống
- **Description**: Bắt buộc, không được để trống
- **Price**: Bắt buộc, phải > 0
- **Stock**: Bắt buộc, phải ≥ 0
- **Images**: Bắt buộc, ít nhất 1 ảnh
- **File Type**: Chỉ chấp nhận JPG, PNG, GIF
- **File Size**: Tối đa 5MB mỗi file

### Backend Validation
- Tất cả validation từ frontend
- Thêm validation cho SKU code generation
- Image upload validation
- Database constraints

## Error Handling

### Frontend Error Messages
- **Validation Errors**: Hiển thị alert với thông báo cụ thể
- **Network Errors**: Hiển thị thông báo lỗi kết nối
- **API Errors**: Hiển thị thông báo lỗi từ backend

### Common Error Scenarios
1. **Không có ảnh**: "Please select at least one product image."
2. **File quá lớn**: "File size must be less than 5MB."
3. **Sai định dạng**: "Please select only image files."
4. **Lỗi kết nối**: "Error adding product. Please try again."

## Testing

### 1. Test API trực tiếp
```bash
npm install
npm run test-admin
```

### 2. Test qua Admin Panel
1. Khởi động backend: `docker compose up -d`
2. Khởi động frontend: `cd fe-chewy/chewy && npm start`
3. Truy cập: `http://localhost:4200/admin/products`
4. Thử thêm/sửa/xóa sản phẩm

### 3. Kiểm tra Database
- MongoDB: `http://localhost:27017` (product-service)
- Eureka Dashboard: `http://localhost:8761`
- API Gateway: `http://localhost:8181`

## Troubleshooting

### Lỗi thường gặp

#### 1. "Error adding product"
- Kiểm tra backend services có đang chạy không
- Kiểm tra MongoDB connection
- Xem logs của product-service

#### 2. "File upload failed"
- Kiểm tra kích thước file (≤ 5MB)
- Kiểm tra định dạng file (JPG, PNG, GIF)
- Kiểm tra quyền ghi file trong uploads directory

#### 3. "Network error"
- Kiểm tra API Gateway có chạy không
- Kiểm tra CORS configuration
- Kiểm tra network connectivity

### Debug Mode
```javascript
// Trong browser console
localStorage.setItem('debug', 'true');
```

## Performance Tips

1. **Image Optimization**: Nén ảnh trước khi upload
2. **Batch Operations**: Xử lý nhiều sản phẩm cùng lúc
3. **Caching**: Sử dụng browser cache cho ảnh
4. **Lazy Loading**: Load ảnh khi cần thiết

## Security Considerations

### Current Implementation
- ✅ File type validation
- ✅ File size limits
- ✅ Input sanitization
- ✅ CSRF protection (Angular built-in)

### Future Enhancements
- 🔒 Authentication & Authorization
- 🔒 File virus scanning
- 🔒 Image watermarking
- 🔒 Rate limiting

## Monitoring

### Logs to Monitor
- Product Service logs
- API Gateway logs
- MongoDB logs
- Frontend console errors

### Metrics to Track
- Product creation success rate
- Image upload success rate
- API response times
- Error rates by operation type 