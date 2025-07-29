import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, of, map, catchError } from 'rxjs';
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
    }
  }

  // Save cart to localStorage (fallback)
  private saveCartToStorage(): void {
    localStorage.setItem(this.CART_STORAGE_KEY, JSON.stringify(this.cartItems));
  }

  // Sync cart with backend
  private syncCartWithBackend(): void {
    this.loadingSubject.next(true);
    this.errorSubject.next(null);

    this.apiService.get<{ [key: string]: CartItemData }>(`/api/order/cart`).pipe(
      map(apiCart => {
        const cartItems: CartItem[] = [];
        Object.keys(apiCart).forEach(skuCode => {
          cartItems.push(this.mapApiCartItemToCartItem(skuCode, apiCart[skuCode]));
        });
        this.cartItems = cartItems;
        this.cartSubject.next([...this.cartItems]);
        this.loadingSubject.next(false);
        return cartItems;
      }),
      catchError(error => {
        this.errorSubject.next(error.message);
        this.loadingSubject.next(false);
        console.error('Error syncing cart with backend:', error);
        // Fallback to local storage
        return of(this.cartItems);
      })
    ).subscribe();
  }

  // Get cart items as observable
  getCartItems(): Observable<CartItem[]> {
    // Sync with backend first
    this.syncCartWithBackend();
    return this.cartSubject.asObservable();
  }

  // Get current cart items
  getCurrentCartItems(): CartItem[] {
    return this.cartItems;
  }

  // Add item to cart
  addToCart(product: any, quantity: number = 1): void {
    this.loadingSubject.next(true);
    this.errorSubject.next(null);

    // Use skuCode directly if available
    const skuCode = product.skuCode;
    if (skuCode) {
      const params = new URLSearchParams();
      params.set('skuCode', skuCode);
      params.set('quantity', quantity.toString());

      this.apiService.post<string>(`/api/order/cart/add?${params.toString()}`, {})
        .pipe(
          catchError(error => {
            this.errorSubject.next(error.message);
            this.loadingSubject.next(false);
            console.error('Error adding to cart:', error);
            // Fallback to local storage
            const existingItem = this.cartItems.find(item => item.id === product.id);
            if (existingItem) {
              existingItem.quantity += quantity;
            } else {
              this.cartItems.push({
                id: product.id,
                name: product.name,
                price: product.price,
                image: product.image || 'assets/images/default-product.jpg',
                quantity: quantity,
                category: product.category || 'General'
              });
            }
            this.updateCart();
            return of('Added to local cart');
          })
        )
        .subscribe(response => {
          this.loadingSubject.next(false);
          // Refresh cart from backend
          this.syncCartWithBackend();
        });
      return;
    }

    // Fallback: get skuCode by product name (legacy)
    this.apiService.get<any>(`/api/product/find?name=${encodeURIComponent(product.name)}`).pipe(
      map(productResponse => {
        const skuCode = productResponse.product?.skuCode;
        const params = new URLSearchParams();
        params.set('skuCode', skuCode);
        params.set('quantity', quantity.toString());
        return this.apiService.post<string>(`/api/order/cart/add?${params.toString()}`, {});
      }),
      catchError(error => {
        this.errorSubject.next(error.message);
        this.loadingSubject.next(false);
        console.error('Error adding to cart:', error);
        // Fallback to local storage
        const existingItem = this.cartItems.find(item => item.id === product.id);
        if (existingItem) {
          existingItem.quantity += quantity;
        } else {
          this.cartItems.push({
            id: product.id,
            name: product.name,
            price: product.price,
            image: product.image || 'assets/images/default-product.jpg',
            quantity: quantity,
            category: product.category || 'General'
          });
        }
        this.updateCart();
        return of('Added to local cart');
      })
    ).subscribe(response => {
      this.loadingSubject.next(false);
      // Refresh cart from backend
      this.syncCartWithBackend();
    });
  }

  // Update item quantity
  updateQuantity(productId: string, quantity: number): void {
    this.loadingSubject.next(true);
    this.errorSubject.next(null);

    // Find the product to get its SKU code
    const item = this.cartItems.find(item => item.id === productId);
    if (!item) {
      this.loadingSubject.next(false);
      return;
    }

    // Get SKU code from product name (this is a simplified approach)
    this.apiService.get<any>(`/api/product/find?name=${encodeURIComponent(item.name)}`).pipe(
      map(productResponse => {
        const skuCode = productResponse.product?.skuCode;
        
        const params = new URLSearchParams();
        params.set('skuCode', skuCode);
        params.set('quantity', quantity.toString());

        return this.apiService.put<string>(`/api/order/cart/update?${params.toString()}`, {});
      }),
      catchError(error => {
        this.errorSubject.next(error.message);
        this.loadingSubject.next(false);
        console.error('Error updating cart item:', error);
        
        // Fallback to local storage
        if (quantity <= 0) {
          this.removeFromCart(productId);
        } else {
          const item = this.cartItems.find(item => item.id === productId);
          if (item) {
            item.quantity = quantity;
            this.updateCart();
          }
        }
        return of('Updated local cart');
      })
    ).subscribe(response => {
      this.loadingSubject.next(false);
      // Refresh cart from backend
      this.syncCartWithBackend();
    });
  }

  // Remove item from cart
  removeFromCart(productId: string): void {
    this.loadingSubject.next(true);
    this.errorSubject.next(null);

    // Find the product to get its SKU code
    const item = this.cartItems.find(item => item.id === productId);
    if (!item) {
      this.loadingSubject.next(false);
      return;
    }

    // Get SKU code from product name
    this.apiService.get<any>(`/api/product/find?name=${encodeURIComponent(item.name)}`).pipe(
      map(productResponse => {
        const skuCode = productResponse.product?.skuCode;
        
        const params = new URLSearchParams();
        params.set('skuCode', skuCode);

        return this.apiService.delete<string>(`/api/order/cart/remove?${params.toString()}`);
      }),
      catchError(error => {
        this.errorSubject.next(error.message);
        this.loadingSubject.next(false);
        console.error('Error removing from cart:', error);
        
        // Fallback to local storage
        this.cartItems = this.cartItems.filter(item => item.id !== productId);
        this.updateCart();
        return of('Removed from local cart');
      })
    ).subscribe(response => {
      this.loadingSubject.next(false);
      // Refresh cart from backend
      this.syncCartWithBackend();
    });
  }

  // Clear cart
  clearCart(): void {
    this.loadingSubject.next(true);
    this.errorSubject.next(null);

    this.apiService.delete<string>(`/api/order/cart/clear/${this.sessionId}`).pipe(
      map(response => {
        this.cartItems = [];
        this.cartSubject.next([...this.cartItems]);
        this.loadingSubject.next(false);
        return response;
      }),
      catchError(error => {
        this.errorSubject.next(error.message);
        this.loadingSubject.next(false);
        console.error('Error clearing cart:', error);
        
        // Fallback to local storage
        this.cartItems = [];
        this.updateCart();
        return of('Cleared local cart');
      })
    ).subscribe();
  }

  // Get cart total
  getCartTotal(): Observable<number> {
    return this.apiService.get<number>(`/api/order/cart/${this.sessionId}/total`).pipe(
      catchError(error => {
        console.error('Error getting cart total:', error);
        // Fallback to local calculation
        return of(this.cartItems.reduce((total, item) => total + (item.price * item.quantity), 0));
      })
    );
  }

  // Get cart item count
  getCartItemCount(): Observable<number> {
    return this.apiService.get<number>(`/api/order/cart/${this.sessionId}/count`).pipe(
      catchError(error => {
        console.error('Error getting cart count:', error);
        // Fallback to local calculation
        return of(this.cartItems.reduce((count, item) => count + item.quantity, 0));
      })
    );
  }

  // Checkout cart
  checkoutCart(customerInfo: CustomerInfoDto): Observable<string> {
    return this.apiService.post<string>(`/api/order/checkout?sessionId=${this.sessionId}`, customerInfo);
  }

  // Update cart and notify subscribers (for local fallback)
  private updateCart(): void {
    this.saveCartToStorage();
    this.cartSubject.next([...this.cartItems]);
  }

  // Observable getters for loading and error states
  getLoadingState(): Observable<boolean> {
    return this.loadingSubject.asObservable();
  }

  getErrorState(): Observable<string | null> {
    return this.errorSubject.asObservable();
  }
} 