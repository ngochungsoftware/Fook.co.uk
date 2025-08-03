// Product API Interfaces
export interface ProductRequest {
  name: string;
  description: string;
  price: number;
  quantity: number;
  imageUrls?: string[];
}

export interface ProductResponse {
  id: string;
  skuCode: string;
  name: string;
  description: string;
  price: number;
  quantity: number;
  imageUrls: string[];
  createdAt: string;
  updatedAt: string;
}

export interface ProductPageResponse {
  products: ProductResponse[];
  currentPage: number;
  totalPages: number;
  totalElements: number;
  hasNext: boolean;
  hasPrevious: boolean;
}

// Order API Interfaces
export interface OrderLineItemDto {
  skuCode: string;
  price: number;
  quantity: number;
}

export interface OrderRequest {
  orderLineItemsDtoList: OrderLineItemDto[];
}

export interface CustomerInfoDto {
  name: string;
  phone: string;          // Số điện thoại
  address: string;        // Địa chỉ
  city: string;           // Tỉnh/Thành phố
  notes?: string;         // Ghi chú đơn hàng (tùy chọn)
}

export interface CartItemData {
  skuCode: string;
  name: string;
  price: number;
  quantity: number;
  totalPrice: number;
}

export interface Order {
  id: number;
  orderNumber: string;
  orderLineItemsList: OrderLineItem[];
  totalAmount: number;
  orderStatus: string;
  createdAt: string;
  updatedAt: string;
}

export interface OrderLineItem {
  id: number;
  skuCode: string;
  price: number;
  quantity: number;
}

// Cart API Interfaces
export interface CartItem {
  skuCode: string;
  quantity: number;
}

// API Response Interfaces
export interface ApiResponse<T> {
  data?: T;
  message?: string;
  error?: string;
}

export interface PaginatedResponse<T> {
  content: T[];
  currentPage: number;
  totalPages: number;
  totalElements: number;
  hasNext: boolean;
  hasPrevious: boolean;
} 