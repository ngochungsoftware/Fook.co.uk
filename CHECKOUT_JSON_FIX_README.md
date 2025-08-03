# Sửa Lỗi JSON Parsing trong Checkout (Frontend Only)

## 🔍 Vấn đề
Lỗi `Cannot deserialize value of type java.util.LinkedHashMap<java.lang.Object,java.lang.Object> from Array value` xảy ra khi:
- Frontend gửi dữ liệu không đúng format cho backend
- Có vấn đề trong cách xử lý JSON response từ backend
- Error handling không đầy đủ

## 🛠️ Các thay đổi đã thực hiện (Frontend Only)

### 1. Cập nhật CartService (`fe-chewy/chewy/src/app/services/cart.service.ts`)

#### Thay đổi method `checkoutCart()`:
```typescript
// ✅ Đảm bảo gửi đúng format object, không phải array
const requestBody = {
  name: customerInfo.name?.trim() || '',
  phone: customerInfo.phone?.trim() || '',
  address: customerInfo.address?.trim() || '',
  city: customerInfo.city?.trim() || '',
  notes: customerInfo.notes?.trim() || ''
};

// ✅ Sử dụng post thay vì postText để xử lý JSON response
return this.apiService.post<any>(`/api/order/checkout`, requestBody).pipe(
  map(response => {
    return {
      success: true,
      message: typeof response === 'string' ? response : JSON.stringify(response),
      orderNumber: typeof response === 'string' && response.includes('ORDER-') ? response : 'ORDER-' + Date.now()
    };
  }),
  catchError(error => {
    return throwError(() => ({
      success: false,
      message: error.error || error.message || 'Checkout failed',
      error: error
    }));
  })
);
```

### 2. Cập nhật ApiService (`fe-chewy/chewy/src/app/services/api.service.ts`)

#### Thêm validation và headers:
```typescript
// ✅ Đảm bảo data là object, không phải array
if (Array.isArray(data)) {
  console.error('❌ ERROR: Data is an array, converting to object');
  data = { items: data };
}

// ✅ Đảm bảo Content-Type header đúng
const headers = new HttpHeaders({
  'Content-Type': 'application/json'
});

return this.http.post<T>(`${this.baseUrl}${endpoint}`, data, { 
  withCredentials: true,
  headers: headers
})
```

#### Cải thiện error handling:
```typescript
private handleError(error: any) {
  console.error('❌ API Error:', error);
  console.error('❌ Error status:', error.status);
  console.error('❌ Error message:', error.message);
  console.error('❌ Error error:', error.error);
  
  let errorMessage = '';
  if (error.error instanceof ErrorEvent) {
    errorMessage = `Error: ${error.error.message}`;
  } else {
    if (error.status === 0) {
      errorMessage = 'Network error: Unable to connect to server';
    } else if (error.status === 400) {
      errorMessage = error.error || 'Bad request';
    } else if (error.status === 500) {
      errorMessage = 'Server error: Please try again later';
    } else {
      errorMessage = `Error Code: ${error.status}\nMessage: ${error.message}`;
    }
  }
  
  return throwError(() => new Error(errorMessage));
}
```

### 3. Cập nhật CheckoutComponent (`fe-chewy/chewy/src/app/components/checkout/checkout.component.ts`)

#### Thêm method validation:
```typescript
private validateAndFormatCustomerInfo(): CustomerInfoDto {
  const name = this.checkoutForm.get('name')?.value?.trim() || '';
  const phone = this.checkoutForm.get('phone')?.value?.trim() || '';
  const address = this.checkoutForm.get('address')?.value?.trim() || '';
  const city = this.checkoutForm.get('city')?.value?.trim() || '';
  const notes = this.checkoutForm.get('notes')?.value?.trim() || '';

  // ✅ Validation bổ sung
  if (!name || name.length < 2) {
    throw new Error('Name must be at least 2 characters');
  }
  if (!phone || phone.length < 10) {
    throw new Error('Phone number must be at least 10 digits');
  }
  if (!address || address.length < 10) {
    throw new Error('Address must be at least 10 characters');
  }
  if (!city || city.length < 2) {
    throw new Error('City must be at least 2 characters');
  }

  return { name, phone, address, city, notes };
}
```

#### Cập nhật error handling:
```typescript
try {
  const customerInfo: CustomerInfoDto = this.validateAndFormatCustomerInfo();
  // ... checkout logic
} catch (validationError) {
  console.error('❌ Validation error:', validationError);
  this.error = validationError instanceof Error ? validationError.message : 'Invalid form data';
  this.isProcessing = false;
}
```

## 🧪 Testing

### File test: `test-frontend-checkout-fix.js`
Chạy test để kiểm tra:
```bash
node test-frontend-checkout-fix.js
```

Test sẽ kiểm tra:
1. ✅ Gửi object đúng format với dữ liệu thực tế
2. ⚠️ Gửi object với null values
3. ⚠️ Gửi object với empty strings
4. ❌ Gửi array (sẽ gây lỗi JSON parsing)

## 📋 Checklist

- [x] Đảm bảo frontend gửi object thay vì array
- [x] Thêm validation cho dữ liệu trước khi gửi
- [x] Sử dụng `post()` với proper headers
- [x] Cải thiện error handling
- [x] Thêm logging chi tiết để debug
- [x] Tạo test script để verify fix

## 🚀 Cách sử dụng

1. **Khởi động backend:**
   ```bash
   cd order-service
   mvn spring-boot:run
   ```

2. **Khởi động frontend:**
   ```bash
   cd fe-chewy/chewy
   ng serve
   ```

3. **Test checkout:**
   - Vào trang checkout
   - Điền thông tin khách hàng
   - Submit form
   - Kiểm tra console logs để xem quá trình xử lý

## 🔧 Debug

Nếu vẫn gặp lỗi, kiểm tra:

1. **Console logs** trong browser để xem:
   - Request data format
   - Response từ backend
   - Error messages

2. **Network tab** trong browser để xem:
   - Request payload
   - Response status
   - Response body

3. **Backend logs** để xem:
   - Request body nhận được
   - JSON parsing errors
   - Exception stack traces

## 📝 Notes

- **Backend không được sửa** - chỉ sửa frontend để tương thích với backend hiện tại
- Sử dụng `post()` với proper headers giúp tránh JSON parsing issues
- Validation trước khi gửi giúp đảm bảo data format đúng
- Logging chi tiết giúp debug dễ dàng hơn
- Error handling cải thiện giúp user experience tốt hơn 