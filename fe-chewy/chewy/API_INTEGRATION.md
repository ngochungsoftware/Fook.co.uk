# API Integration Guide

This document describes the integration of the Angular frontend with the Spring Boot microservices backend.

## Overview

The frontend has been updated to communicate with the backend APIs instead of using mock data. The integration includes:

- **Product Service**: Product management and CRUD operations
- **Order Service**: Cart management and order processing
- **API Gateway**: Centralized API routing at port 8181

## Backend Services

### API Endpoints

#### Product Service (`/api/product`)
- `GET /api/product` - Get all products
- `GET /api/product/page` - Get paginated products
- `GET /api/product/{id}` - Get product by ID
- `GET /api/product/sku/{skuCode}` - Get product by SKU code
- `GET /api/product/name/{name}` - Get product by name
- `POST /api/product` - Create new product (with image upload)
- `PUT /api/product/{id}` - Update product
- `DELETE /api/product/{id}` - Delete product

#### Order Service (`/api/order`)
- `GET /api/order/cart/{sessionId}` - Get cart items
- `POST /api/order/cart/add` - Add item to cart
- `PUT /api/order/cart/update` - Update cart item quantity
- `DELETE /api/order/cart/remove` - Remove item from cart
- `DELETE /api/order/cart/clear/{sessionId}` - Clear cart
- `GET /api/order/cart/{sessionId}/total` - Get cart total
- `GET /api/order/cart/{sessionId}/count` - Get cart item count
- `POST /api/order/checkout` - Checkout cart
- `POST /api/order` - Place order
- `GET /api/order/{orderId}` - Get order by ID
- `GET /api/order/customer/{phone}` - Get orders by customer phone

## Frontend Changes

### New Services

#### 1. ApiService (`src/app/services/api.service.ts`)
Base service for HTTP requests with error handling and retry logic.

#### 2. Updated ProductService (`src/app/services/product.service.ts`)
- Now uses real API endpoints instead of mock data
- Includes loading and error state management
- Supports image upload for product creation
- Maps API responses to frontend interfaces

#### 3. Updated CartService (`src/app/services/cart.service.ts`)
- Integrates with Order Service API for cart management
- Uses session-based cart tracking
- Includes fallback to local storage
- Supports real-time cart synchronization

#### 4. New OrderService (`src/app/services/order.service.ts`)
- Handles order placement and retrieval
- Manages checkout process
- Customer order history

### New Interfaces (`src/app/models/api.interface.ts`)
TypeScript interfaces that match backend DTOs:
- `ProductRequest`, `ProductResponse`
- `OrderRequest`, `Order`, `CartItemData`
- `CustomerInfoDto`
- API response wrappers

### Environment Configuration
- `src/environments/environment.ts` - Development configuration
- `src/environments/environment.prod.ts` - Production configuration

## Setup Instructions

### 1. Start Backend Services
```bash
# From project root
docker compose up -d
```

This will start:
- MySQL databases (ports 3307, 3308)
- MongoDB (port 27017)
- Apache Kafka (port 9092)
- Eureka Discovery Server (port 8761)
- API Gateway (port 8181)
- All microservices

### 2. Install Frontend Dependencies
```bash
cd fe-chewy/chewy
npm install
```

### 3. Start Frontend Development Server
```bash
npm start
```

The frontend will be available at `http://localhost:4200`

## API Integration Features

### Error Handling
- Automatic retry on network failures
- Graceful fallback to local storage for cart
- User-friendly error messages
- Loading states for better UX

### Session Management
- Unique session IDs for cart tracking
- Persistent cart data across browser sessions
- Automatic cart synchronization with backend

### Data Mapping
- API responses mapped to frontend interfaces
- Backward compatibility with existing components
- Default values for missing fields (images, categories, ratings)

## Testing the Integration

### 1. Product Listing
- Navigate to `/products`
- Products should load from the backend API
- Check browser network tab for API calls

### 2. Cart Functionality
- Add products to cart
- Cart data should sync with backend
- Check cart totals and item counts

### 3. Admin Functions
- Navigate to `/admin/products`
- Create, update, delete products
- Image upload functionality

## Troubleshooting

### Common Issues

#### 1. CORS Errors
If you see CORS errors, ensure the API Gateway is running and accessible at `http://localhost:8181`

#### 2. Service Discovery Issues
Check Eureka dashboard at `http://localhost:8761` to ensure all services are registered

#### 3. Database Connection Issues
Verify MySQL and MongoDB containers are running:
```bash
docker ps
```

#### 4. Frontend Not Loading Products
- Check browser console for errors
- Verify API Gateway is responding at `http://localhost:8181/api/product`
- Check network tab for failed requests

### Debug Mode
Enable debug logging in the browser console to see API calls:
```typescript
// In browser console
localStorage.setItem('debug', 'true');
```

## API Response Examples

### Product Response
```json
{
  "id": "1",
  "skuCode": "PROD_001",
  "name": "Chocolate Cake",
  "description": "Delicious chocolate cake",
  "price": 25.99,
  "quantity": 10,
  "imageUrls": ["/api/files/image1.jpg"],
  "createdAt": "2024-01-01T00:00:00Z",
  "updatedAt": "2024-01-01T00:00:00Z"
}
```

### Cart Response
```json
{
  "PROD_001": {
    "skuCode": "PROD_001",
    "name": "Chocolate Cake",
    "price": 25.99,
    "quantity": 2,
    "totalPrice": 51.98
  }
}
```

## Future Enhancements

1. **Authentication Integration**: Add KeyCloak authentication
2. **Real-time Updates**: WebSocket integration for live cart updates
3. **Offline Support**: Service worker for offline functionality
4. **Advanced Search**: Backend-powered search and filtering
5. **Payment Integration**: Stripe or PayPal integration

## Support

For issues or questions about the API integration:
1. Check the browser console for error messages
2. Verify backend services are running
3. Test API endpoints directly using Postman or curl
4. Review the network tab for failed requests 