import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, of, map, catchError, throwError } from 'rxjs';
import { ApiService } from './api.service';
import { CartItemData, CustomerInfoDto } from '../models/api.interface';

export interface CartItem {
  id: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
  category: string;
}

@Injectable({
  providedIn: 'root'
})
export class CartService {
  private cartItems: CartItem[] = [];
  private cartSubject = new BehaviorSubject<CartItem[]>([]);
  private loadingSubject = new BehaviorSubject<boolean>(false);
  private errorSubject = new BehaviorSubject<string | null>(null);
  private readonly CART_STORAGE_KEY = 'chewy_cart';
  private sessionId: string;
  private isCartLoaded = false; // Flag to track if cart has been loaded

  // ✅ Thêm mechanism chống duplicate requests
  private pendingAddToCartRequests = new Map<string, Observable<string>>();
  private pendingRemoveFromCartRequests = new Map<string, Observable<string>>();

  constructor(private apiService: ApiService) {
    this.sessionId = this.generateSessionId();
    this.loadCartFromStorage();
  }

  // Generate a unique session ID for cart management
  private generateSessionId(): string {
    let sessionId = localStorage.getItem('chewy_session_id');
    if (!sessionId) {
      sessionId = 'session_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
      localStorage.setItem('chewy_session_id', sessionId);
    }
    return sessionId;
  }

  // Convert API CartItemData to frontend CartItem interface
  private mapApiCartItemToCartItem(skuCode: string, apiCartItem: CartItemData): CartItem {
    return {
      id: skuCode, // Using SKU code as ID for now
      name: apiCartItem.name,
      price: apiCartItem.price,
      image: 'assets/images/default-product.jpg', // Default image since API doesn't provide image
      quantity: apiCartItem.quantity,
      category: 'General' // Default category since API doesn't provide category
    };
  }

  // Load cart from localStorage (fallback)
  private loadCartFromStorage(): void {
    const storedCart = localStorage.getItem(this.CART_STORAGE_KEY);
    if (storedCart) {
      this.cartItems = JSON.parse(storedCart);
      this.cartSubject.next(this.cartItems);
      this.isCartLoaded = true;
    }
  }

  // Save cart to localStorage (fallback)
  private saveCartToStorage(): void {
    localStorage.setItem(this.CART_STORAGE_KEY, JSON.stringify(this.cartItems));
  }

  // Sync cart with backend (chỉ gọi khi thực sự cần thiết)
  private syncCartWithBackend(): void {
    console.log('🔄 Syncing cart with backend...');
    this.loadingSubject.next(true);
    this.errorSubject.next(null);

    this.apiService.get<{ [key: string]: CartItemData }>(`/api/order/cart`).pipe(
      map(apiCart => {
        console.log('✅ Cart sync successful:', apiCart);
        const cartItems: CartItem[] = [];
        Object.keys(apiCart).forEach(skuCode => {
          cartItems.push(this.mapApiCartItemToCartItem(skuCode, apiCart[skuCode]));
        });
        this.cartItems = cartItems;
        this.cartSubject.next([...this.cartItems]);
        this.saveCartToStorage();
        this.loadingSubject.next(false);
        this.isCartLoaded = true;
        return cartItems;
      }),
      catchError(error => {
        console.error('❌ Error syncing cart with backend:', error);
        this.errorSubject.next(error.message);
        this.loadingSubject.next(false);
        // Fallback to local storage
        return of(this.cartItems);
      })
    ).subscribe();
  }

  // Get cart items as observable (lazy loading)
  getCartItems(): Observable<CartItem[]> {
    if (!this.isCartLoaded) {
      this.syncCartWithBackend();
    }
    return this.cartSubject.asObservable();
  }

  getCurrentCartItems(): CartItem[] {
    return [...this.cartItems];
  }

  // ✅ Thêm mechanism chống duplicate requests
  addToCart(skuCode: string, quantity: number = 1): void {
    console.log('🛒 CartService: Adding to cart:', { skuCode, quantity });

    // ✅ Kiểm tra nếu đã có request pending cho cùng SKU
    if (this.pendingAddToCartRequests.has(skuCode)) {
      console.log('⚠️ Pending request exists for SKU:', skuCode);
      return;
    }

    this.loadingSubject.next(true);
    this.errorSubject.next(null);

    const params = new URLSearchParams();
    params.set('skuCode', skuCode);
    params.set('quantity', quantity.toString());

    console.log('🌐 API URL:', `/api/order/cart/add?${params.toString()}`);

    // ✅ Sử dụng postText để xử lý text response từ backend
    const request = this.apiService.postText(`/api/order/cart/add?${params.toString()}`, {}).pipe(
      map(response => {
        console.log('✅ Added to cart successfully:', response);
        this.loadingSubject.next(false);
        this.isCartLoaded = false;
        // ✅ Xóa request khỏi Map sau khi hoàn thành
        this.pendingAddToCartRequests.delete(skuCode);
        return response;
      }),
      catchError(error => {
        console.error('❌ Error adding to cart:', error);
        this.errorSubject.next(error.message);
        this.loadingSubject.next(false);
        // ✅ Xóa request khỏi Map sau khi lỗi
        this.pendingAddToCartRequests.delete(skuCode);

        const existingItem = this.cartItems.find(item => item.id === skuCode);
        if (existingItem) {
          existingItem.quantity += quantity;
        } else {
          this.cartItems.push({
            id: skuCode,
            name: `Product ${skuCode}`,
            price: 0,
            image: 'assets/images/default-product.jpg',
            quantity: quantity,
            category: 'General'
          });
        }
        this.updateCart();
        return of('Added to local cart');
      })
    );

    // ✅ Lưu request vào Map
    this.pendingAddToCartRequests.set(skuCode, request);

    request.subscribe({
      next: (response) => {
        console.log('✅ Subscribe success:', response);
      },
      error: (error) => {
        console.error('❌ Subscribe error:', error);
      }
    });
  }

  updateQuantity(skuCode: string, quantity: number): void {
    console.log('📝 Updating quantity:', skuCode, 'to:', quantity);
    this.loadingSubject.next(true);
    this.errorSubject.next(null);

    const params = new URLSearchParams();
    params.set('skuCode', skuCode);
    params.set('quantity', quantity.toString());

    // ✅ Sử dụng putText để xử lý text response từ backend
    this.apiService.putText(`/api/order/cart/update?${params.toString()}`, {}).pipe(
      catchError(error => {
        console.error('❌ Error updating cart item:', error);
        this.errorSubject.next(error.message);
        this.loadingSubject.next(false);

        const item = this.cartItems.find(item => item.id === skuCode);
        if (item) {
          if (quantity <= 0) {
            this.removeFromCart(skuCode);
          } else {
            item.quantity = quantity;
            this.updateCart();
          }
        }
        return of('Updated local cart');
      })
    ).subscribe(response => {
      console.log('✅ Updated quantity successfully:', response);
      this.loadingSubject.next(false);
      this.isCartLoaded = false;
    });
  }

  removeFromCart(skuCode: string): void {
    console.log('🗑️ Removing from cart:', skuCode);
    this.loadingSubject.next(true);
    this.errorSubject.next(null);

    const params = new URLSearchParams();
    params.set('skuCode', skuCode);

    // ✅ Kiểm tra nếu đã có request pending cho cùng SKU
    if (this.pendingRemoveFromCartRequests.has(skuCode)) {
      console.log('⚠️ Pending request exists for SKU:', skuCode);
      return;
    }

    // ✅ Sử dụng deleteText để xử lý text response từ backend
    const request = this.apiService.deleteText(`/api/order/cart/remove?${params.toString()}`).pipe(
      map(response => {
        console.log('✅ Removed from cart successfully:', response);
        // ✅ Xóa item khỏi local cart khi thành công
        this.cartItems = this.cartItems.filter(item => item.id !== skuCode);
        this.updateCart();
        this.loadingSubject.next(false);
        this.isCartLoaded = false;
        // ✅ Xóa request khỏi Map sau khi hoàn thành
        this.pendingRemoveFromCartRequests.delete(skuCode);
        return response;
      }),
      catchError(error => {
        console.error('❌ Error removing from cart:', error);
        this.errorSubject.next(error.message);
        this.loadingSubject.next(false);
        // ✅ Xóa request khỏi Map sau khi lỗi
        this.pendingRemoveFromCartRequests.delete(skuCode);

        // ✅ Fallback: Xóa item khỏi local cart khi có lỗi
        this.cartItems = this.cartItems.filter(item => item.id !== skuCode);
        this.updateCart();
        return of('Removed from local cart');
      })
    );

    // ✅ Lưu request vào Map
    this.pendingRemoveFromCartRequests.set(skuCode, request);

    request.subscribe({
      next: (response) => {
        console.log('✅ Subscribe success:', response);
      },
      error: (error) => {
        console.error('❌ Subscribe error:', error);
      }
    });
  }

  clearCart(): void {
    console.log('🧹 Clearing cart...');
    this.loadingSubject.next(true);
    this.errorSubject.next(null);

    // ✅ Sử dụng deleteText để xử lý text response từ backend
    this.apiService.deleteText(`/api/order/cart/clear`).pipe(
      map(response => {
        console.log('✅ Cart cleared successfully:', response);
        this.cartItems = [];
        this.cartSubject.next([...this.cartItems]);
        this.saveCartToStorage();
        this.loadingSubject.next(false);
        this.isCartLoaded = true;
        return response;
      }),
      catchError(error => {
        console.error('❌ Error clearing cart:', error);
        this.errorSubject.next(error.message);
        this.loadingSubject.next(false);

        this.cartItems = [];
        this.updateCart();
        return of('Cleared local cart');
      })
    ).subscribe();
  }

  getCartTotal(): Observable<number> {
    return this.apiService.get<number>(`/api/order/cart/total`).pipe(
      catchError(error => {
        console.error('❌ Error getting cart total:', error);
        const localTotal = this.cartItems.reduce((total, item) => total + (item.price * item.quantity), 0);
        return of(localTotal);
      })
    );
  }

  getCartItemCount(): Observable<number> {
    return this.apiService.get<number>(`/api/order/cart/count`).pipe(
      catchError(error => {
        console.error('❌ Error getting cart count:', error);
        const localCount = this.cartItems.reduce((count, item) => count + item.quantity, 0);
        return of(localCount);
      })
    );
  }

  getLocalCartItemCount(): number {
    return this.cartItems.reduce((count, item) => count + item.quantity, 0);
  }

  getLocalCartTotal(): number {
    return this.cartItems.reduce((total, item) => total + (item.price * item.quantity), 0);
  }

  // ✅ Improved checkout method with better error handling
  checkoutCart(customerInfo: CustomerInfoDto): Observable<any> {
    console.log('💳 Checking out cart...');
    console.log('📤 Customer info:', customerInfo);

    // ✅ Validate and format customer info
    const requestBody = {
      name: customerInfo.name?.trim() || '',
      phone: customerInfo.phone?.trim() || '',
      address: customerInfo.address?.trim() || '',
      city: customerInfo.city?.trim() || '',
      notes: customerInfo.notes?.trim() || ''
    };

    // ✅ Validate required fields
    if (!requestBody.name || !requestBody.phone || !requestBody.address || !requestBody.city) {
      return throwError(() => new Error('Missing required customer information'));
    }

    console.log('📤 Request body:', JSON.stringify(requestBody, null, 2));
    console.log('📤 Request body type:', typeof requestBody);
    console.log('📤 Is array:', Array.isArray(requestBody));

    // ✅ Đảm bảo gửi đúng format object, không phải array
    if (Array.isArray(requestBody)) {
      console.error('❌ CRITICAL ERROR: Request body is an array!');
      return throwError(() => new Error('Request body cannot be an array'));
    }

    // ✅ Sử dụng XMLHttpRequest để đảm bảo format đúng
    return new Observable(observer => {
      const xhr = new XMLHttpRequest();
      xhr.open('POST', `${this.apiService['baseUrl']}/api/order/checkout`, true);
      xhr.setRequestHeader('Content-Type', 'application/json');
      xhr.setRequestHeader('Accept', 'application/json');
      xhr.withCredentials = true;

      xhr.onload = function() {
        if (xhr.status === 200) {
          console.log('✅ XMLHttpRequest success:', xhr.responseText);
          observer.next({
            success: true,
            message: xhr.responseText,
            orderNumber: xhr.responseText.includes('ORDER-') ? xhr.responseText : 'ORDER-' + Date.now()
          });
          observer.complete();
        } else {
          console.error('❌ XMLHttpRequest error:', xhr.status, xhr.responseText);
          observer.error({
            success: false,
            message: xhr.responseText || 'Checkout failed',
            error: { status: xhr.status, response: xhr.responseText }
          });
        }
      };

      xhr.onerror = function() {
        console.error('❌ XMLHttpRequest network error');
        observer.error({
          success: false,
          message: 'Network error',
          error: 'Network error'
        });
      };

      const jsonData = JSON.stringify(requestBody);
      console.log('📤 XMLHttpRequest sending:', jsonData);
      xhr.send(jsonData);
    });
  }

  refreshCart(): void {
    console.log('🔄 Manual cart refresh requested');
    this.isCartLoaded = false;
    this.syncCartWithBackend();
  }

  // ✅ Direct checkout method bypassing ApiService
  directCheckout(customerInfo: CustomerInfoDto): Observable<any> {
    console.log('💳 Direct checkout with customer info:', customerInfo);

    return new Observable(observer => {
      const xhr = new XMLHttpRequest();
      xhr.open('POST', `${this.apiService['baseUrl']}/api/order/checkout`, true);
      xhr.setRequestHeader('Content-Type', 'application/json');
      xhr.setRequestHeader('Accept', 'application/json');
      xhr.withCredentials = true;

      xhr.onload = function() {
        if (xhr.status === 200) {
          console.log('✅ Direct checkout success:', xhr.responseText);
          observer.next({
            success: true,
            message: xhr.responseText,
            orderNumber: xhr.responseText.includes('ORDER-') ? xhr.responseText : 'ORDER-' + Date.now()
          });
          observer.complete();
        } else {
          console.error('❌ Direct checkout error:', xhr.status, xhr.responseText);
          observer.error({
            success: false,
            message: xhr.responseText || 'Checkout failed',
            error: { status: xhr.status, response: xhr.responseText }
          });
        }
      };

      xhr.onerror = function() {
        console.error('❌ Direct checkout network error');
        observer.error({
          success: false,
          message: 'Network error',
          error: 'Network error'
        });
      };

      const jsonData = JSON.stringify(customerInfo);
      console.log('📤 Direct checkout sending:', jsonData);
      xhr.send(jsonData);
    });
  }

  private updateCart(): void {
    this.saveCartToStorage();
    this.cartSubject.next([...this.cartItems]);
  }

  getLoadingState(): Observable<boolean> {
    return this.loadingSubject.asObservable();
  }

  getErrorState(): Observable<string | null> {
    return this.errorSubject.asObservable();
  }

  clearError(): void {
    this.errorSubject.next(null);
  }
}
