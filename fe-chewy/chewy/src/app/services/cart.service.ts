  // import { Injectable } from '@angular/core';
  // import { BehaviorSubject, Observable, of, map, catchError } from 'rxjs';
  // import { ApiService } from './api.service';
  // import { CartItemData, CustomerInfoDto } from '../models/api.interface';

  // export interface CartItem {
  //   id: string;
  //   name: string;
  //   price: number;
  //   image: string;
  //   quantity: number;
  //   category: string;
  // }

  // @Injectable({
  //   providedIn: 'root'
  // })
  // export class CartService {
  //   private cartItems: CartItem[] = [];
  //   private cartSubject = new BehaviorSubject<CartItem[]>([]);
  //   private loadingSubject = new BehaviorSubject<boolean>(false);
  //   private errorSubject = new BehaviorSubject<string | null>(null);
  //   private readonly CART_STORAGE_KEY = 'chewy_cart';
  //   private sessionId: string;
  //   private isCartLoaded = false; // Flag to track if cart has been loaded

  //   constructor(private apiService: ApiService) {
  //     this.sessionId = this.generateSessionId();
  //     this.loadCartFromStorage();
  //   }

  //   // Generate a unique session ID for cart management
  //   private generateSessionId(): string {
  //     let sessionId = localStorage.getItem('chewy_session_id');
  //     if (!sessionId) {
  //       sessionId = 'session_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
  //       localStorage.setItem('chewy_session_id', sessionId);
  //     }
  //     return sessionId;
  //   }

  //   // Convert API CartItemData to frontend CartItem interface
  //   private mapApiCartItemToCartItem(skuCode: string, apiCartItem: CartItemData): CartItem {
  //     return {
  //       id: skuCode, // Using SKU code as ID for now
  //       name: apiCartItem.name,
  //       price: apiCartItem.price,
  //       image: 'assets/images/default-product.jpg', // Default image since API doesn't provide image
  //       quantity: apiCartItem.quantity,
  //       category: 'General' // Default category since API doesn't provide category
  //     };
  //   }

  //   // Load cart from localStorage (fallback)
  //   private loadCartFromStorage(): void {
  //     const storedCart = localStorage.getItem(this.CART_STORAGE_KEY);
  //     if (storedCart) {
  //       this.cartItems = JSON.parse(storedCart);
  //       this.cartSubject.next(this.cartItems);
  //       this.isCartLoaded = true;
  //     }
  //   }

  //   // Save cart to localStorage (fallback)
  //   private saveCartToStorage(): void {
  //     localStorage.setItem(this.CART_STORAGE_KEY, JSON.stringify(this.cartItems));
  //   }

  //   // Sync cart with backend (chỉ gọi khi thực sự cần thiết)
  //   private syncCartWithBackend(): void {
  //     console.log('🔄 Syncing cart with backend...');
  //     this.loadingSubject.next(true);
  //     this.errorSubject.next(null);

  //     this.apiService.get<{ [key: string]: CartItemData }>(`/api/order/cart`).pipe(
  //       map(apiCart => {
  //         console.log('✅ Cart sync successful:', apiCart);
  //         const cartItems: CartItem[] = [];
  //         Object.keys(apiCart).forEach(skuCode => {
  //           cartItems.push(this.mapApiCartItemToCartItem(skuCode, apiCart[skuCode]));
  //         });
  //         this.cartItems = cartItems;
  //         this.cartSubject.next([...this.cartItems]);
  //         this.saveCartToStorage();
  //         this.loadingSubject.next(false);
  //         this.isCartLoaded = true;
  //         return cartItems;
  //       }),
  //       catchError(error => {
  //         console.error('❌ Error syncing cart with backend:', error);
  //         this.errorSubject.next(error.message);
  //         this.loadingSubject.next(false);
  //         // Fallback to local storage
  //         return of(this.cartItems);
  //       })
  //     ).subscribe();
  //   }

  //   // Get cart items as observable (lazy loading)
  //   getCartItems(): Observable<CartItem[]> {
  //     // Chỉ sync nếu chưa load cart lần nào
  //     if (!this.isCartLoaded) {
  //       this.syncCartWithBackend();
  //     }
  //     return this.cartSubject.asObservable();
  //   }

  //   // Get current cart items
  //   getCurrentCartItems(): CartItem[] {
  //     return this.cartItems;
  //   }

  //   // Add item to cart
  //   addToCart(skuCode: string, quantity: number = 1): void {
  //     console.log('🛒 CartService: Adding to cart:', { skuCode, quantity });
      
  //     this.loadingSubject.next(true);
  //     this.errorSubject.next(null);

  //     const params = new URLSearchParams();
  //     params.set('skuCode', skuCode);
  //     params.set('quantity', quantity.toString());

  //     console.log('🌐 API URL:', `/api/order/cart/add?${params.toString()}`);

  //     this.apiService.post<string>(`/api/order/cart/add?${params.toString()}`, {}).pipe(
  //       // ✅ FIXED: Add map operator to handle success response
  //       map(response => {
  //         console.log('✅ Added to cart successfully:', response);
  //         this.loadingSubject.next(false);
  //         this.isCartLoaded = false; // Force refresh on next get
  //         return response;
  //       }),
  //       catchError(error => {
  //         console.error('❌ Error adding to cart:', error);
  //         this.errorSubject.next(error.message);
  //         this.loadingSubject.next(false);

  //         // Fallback to local storage
  //         const existingItem = this.cartItems.find(item => item.id === skuCode);
  //         if (existingItem) {
  //           existingItem.quantity += quantity;
  //         } else {
  //           this.cartItems.push({
  //             id: skuCode,
  //             name: `Product ${skuCode}`,
  //             price: 0,
  //             image: 'assets/images/default-product.jpg',
  //             quantity: quantity,
  //             category: 'General'
  //           });
  //         }
  //         this.updateCart();
  //         return of('Added to local cart');
  //       })
  //     ).subscribe({
  //       next: (response) => {
  //         console.log('✅ Subscribe success:', response);
  //       },
  //       error: (error) => {
  //         console.error('❌ Subscribe error:', error);
  //       }
  //     });
  //   }

  //   // Update item quantity
  //   updateQuantity(skuCode: string, quantity: number): void {
  //     console.log('📝 Updating quantity:', skuCode, 'to:', quantity);
  //     this.loadingSubject.next(true);
  //     this.errorSubject.next(null);

  //     const params = new URLSearchParams();
  //     params.set('skuCode', skuCode);
  //     params.set('quantity', quantity.toString());

  //     this.apiService.put<string>(`/api/order/cart/update?${params.toString()}`, {}).pipe(
  //       catchError(error => {
  //         console.error('❌ Error updating cart item:', error);
  //         this.errorSubject.next(error.message);
  //         this.loadingSubject.next(false);

  //         // Fallback to local storage
  //         const item = this.cartItems.find(item => item.id === skuCode);
  //         if (item) {
  //           if (quantity <= 0) {
  //             this.removeFromCart(skuCode);
  //           } else {
  //             item.quantity = quantity;
  //             this.updateCart();
  //           }
  //         }
  //         return of('Updated local cart');
  //       })
  //     ).subscribe(response => {
  //       console.log('✅ Updated quantity successfully:', response);
  //       this.loadingSubject.next(false);
  //       // Không gọi syncCartWithBackend() ở đây nữa
  //       // Chỉ invalidate cart để sync lần tiếp theo khi cần
  //       this.isCartLoaded = false;
  //     });
  //   }

  //   // Remove item from cart
  //   removeFromCart(skuCode: string): void {
  //     console.log('🗑️ Removing from cart:', skuCode);
  //     this.loadingSubject.next(true);
  //     this.errorSubject.next(null);

  //     const params = new URLSearchParams();
  //     params.set('skuCode', skuCode);

  //     this.apiService.delete<string>(`/api/order/cart/remove?${params.toString()}`).pipe(
  //       catchError(error => {
  //         console.error('❌ Error removing from cart:', error);
  //         this.errorSubject.next(error.message);
  //         this.loadingSubject.next(false);

  //         // Fallback to local storage
  //         this.cartItems = this.cartItems.filter(item => item.id !== skuCode);
  //         this.updateCart();
  //         return of('Removed from local cart');
  //       })
  //     ).subscribe(response => {
  //       console.log('✅ Removed from cart successfully:', response);
  //       this.loadingSubject.next(false);
  //       // Không gọi syncCartWithBackend() ở đây nữa
  //       // Chỉ invalidate cart để sync lần tiếp theo khi cần
  //       this.isCartLoaded = false;
  //     });
  //   }

  //   // Clear cart
  //   clearCart(): void {
  //     console.log('🧹 Clearing cart...');
  //     this.loadingSubject.next(true);
  //     this.errorSubject.next(null);

  //     this.apiService.delete<string>(`/api/order/cart/clear`).pipe(
  //       map(response => {
  //         console.log('✅ Cart cleared successfully:', response);
  //         this.cartItems = [];
  //         this.cartSubject.next([...this.cartItems]);
  //         this.saveCartToStorage();
  //         this.loadingSubject.next(false);
  //         this.isCartLoaded = true;
  //         return response;
  //       }),
  //       catchError(error => {
  //         console.error('❌ Error clearing cart:', error);
  //         this.errorSubject.next(error.message);
  //         this.loadingSubject.next(false);

  //         // Fallback to local storage
  //         this.cartItems = [];
  //         this.updateCart();
  //         return of('Cleared local cart');
  //       })
  //     ).subscribe();
  //   }

  //     // Get cart total (với local fallback)
  //   getCartTotal(): Observable<number> {
  //     return this.apiService.get<number>(`/api/order/cart`).pipe(
  //       catchError(error => {
  //         console.error('❌ Error getting cart total:', error);
  //         // Fallback to local calculation
  //         const localTotal = this.cartItems.reduce((total, item) => total + (item.price * item.quantity), 0);
  //         return of(localTotal);
  //       })
  //     );
  //   }


  //   // Get cart item count (với local fallback)
  //   getCartItemCount(): Observable<number> {
  //     return this.apiService.get<number>(`/api/order/cart/count`).pipe(
  //       catchError(error => {
  //         console.error('❌ Error getting cart count:', error);
  //         // Fallback to local calculation
  //         const localCount = this.cartItems.reduce((count, item) => count + item.quantity, 0);
  //         return of(localCount);
  //       })
  //     );
  //   }

  //   // Get cart item count (local only - không gọi API)
  //   getLocalCartItemCount(): number {
  //     return this.cartItems.reduce((count, item) => count + item.quantity, 0);
  //   }

  //   // Get cart total (local only - không gọi API)
  //   getLocalCartTotal(): number {
  //     return this.cartItems.reduce((total, item) => total + (item.price * item.quantity), 0);
  //   }

  //   // Checkout cart
  //   checkoutCart(customerInfo: CustomerInfoDto): Observable<string> {
  //     console.log('💳 Checking out cart...');
  //     return this.apiService.post<string>(`/api/order/checkout?sessionId=${this.sessionId}`, customerInfo);
  //   }

  //   // Manual refresh cart (chỉ gọi khi thực sự cần)
  //   refreshCart(): void {
  //     console.log('🔄 Manual cart refresh requested');
  //     this.isCartLoaded = false;
  //     this.syncCartWithBackend();
  //   }

  //   // Update cart and notify subscribers (for local fallback)
  //   private updateCart(): void {
  //     this.saveCartToStorage();
  //     this.cartSubject.next([...this.cartItems]);
  //   }

  //   // Observable getters for loading and error states
  //   getLoadingState(): Observable<boolean> {
  //     return this.loadingSubject.asObservable();
  //   }

  //   getErrorState(): Observable<string | null> {
  //     return this.errorSubject.asObservable();
  //   }

  //   // Reset error state
  //   clearError(): void {
  //     this.errorSubject.next(null);
  //   }
  // }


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
  private isCartLoaded = false;

  constructor(private apiService: ApiService) {
    this.sessionId = this.generateSessionId();
    this.loadCartFromStorage();
  }

  private generateSessionId(): string {
    let sessionId = localStorage.getItem('chewy_session_id');
    if (!sessionId) {
      sessionId = 'session_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
      localStorage.setItem('chewy_session_id', sessionId);
    }
    return sessionId;
  }

  private mapApiCartItemToCartItem(skuCode: string, apiCartItem: CartItemData): CartItem {
    return {
      id: skuCode,
      name: apiCartItem.name,
      price: apiCartItem.price,
      image: 'assets/images/default-product.jpg',
      quantity: apiCartItem.quantity,
      category: 'General'
    };
  }

  private loadCartFromStorage(): void {
    const storedCart = localStorage.getItem(this.CART_STORAGE_KEY);
    if (storedCart) {
      this.cartItems = JSON.parse(storedCart);
      this.cartSubject.next(this.cartItems);
      this.isCartLoaded = true;
    }
  }

  private saveCartToStorage(): void {
    localStorage.setItem(this.CART_STORAGE_KEY, JSON.stringify(this.cartItems));
  }

  private syncCartWithBackend(): void {
    console.log('🔄 Syncing cart with backend...');
    this.loadingSubject.next(true);
    this.errorSubject.next(null);

    this.apiService.get<{ [key: string]: CartItemData }>(`/api/order/cart?sessionId=${this.sessionId}`).pipe(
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
        return of(this.cartItems);
      })
    ).subscribe();
  }

  getCartItems(): Observable<CartItem[]> {
    if (!this.isCartLoaded) {
      this.syncCartWithBackend();
    }
    return this.cartSubject.asObservable();
  }

  getCurrentCartItems(): CartItem[] {
    return this.cartItems;
  }

  addToCart(skuCode: string, quantity: number = 1): void {
    console.log('🛒 CartService: Adding to cart:', { skuCode, quantity });
    this.loadingSubject.next(true);
    this.errorSubject.next(null);

    const params = new URLSearchParams();
    params.set('skuCode', skuCode);
    params.set('quantity', quantity.toString());
    params.set('sessionId', this.sessionId);

    console.log('🌐 API URL:', `/api/order/cart/add?${params.toString()}`);

    this.apiService.post<string>(`/api/order/cart/add?${params.toString()}`, {}).pipe(
      map(response => {
        console.log('✅ Added to cart successfully:', response);
        this.loadingSubject.next(false);
        this.isCartLoaded = false;
        return response;
      }),
      catchError(error => {
        console.error('❌ Error adding to cart:', error);
        this.errorSubject.next(error.message);
        this.loadingSubject.next(false);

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
    ).subscribe({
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
    params.set('sessionId', this.sessionId);

    this.apiService.put<string>(`/api/order/cart/update?${params.toString()}`, {}).pipe(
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
    params.set('sessionId', this.sessionId);

    this.apiService.delete<string>(`/api/order/cart/remove?${params.toString()}`).pipe(
      catchError(error => {
        console.error('❌ Error removing from cart:', error);
        this.errorSubject.next(error.message);
        this.loadingSubject.next(false);

        this.cartItems = this.cartItems.filter(item => item.id !== skuCode);
        this.updateCart();
        return of('Removed from local cart');
      })
    ).subscribe(response => {
      console.log('✅ Removed from cart successfully:', response);
      this.loadingSubject.next(false);
      this.isCartLoaded = false;
    });
  }

  clearCart(): void {
    console.log('🧹 Clearing cart...');
    this.loadingSubject.next(true);
    this.errorSubject.next(null);

    this.apiService.delete<string>(`/api/order/cart/clear?sessionId=${this.sessionId}`).pipe(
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
    return this.apiService.get<number>(`/api/order/cart/total?sessionId=${this.sessionId}`).pipe(
      catchError(error => {
        console.error('❌ Error getting cart total:', error);
        const localTotal = this.cartItems.reduce((total, item) => total + (item.price * item.quantity), 0);
        return of(localTotal);
      })
    );
  }

  getCartItemCount(): Observable<number> {
    return this.apiService.get<number>(`/api/order/cart/count?sessionId=${this.sessionId}`).pipe(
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

  checkoutCart(customerInfo: CustomerInfoDto): Observable<string> {
    console.log('💳 Checking out cart...');
    return this.apiService.post<string>(`/api/order/checkout?sessionId=${this.sessionId}`, customerInfo);
  }

  refreshCart(): void {
    console.log('🔄 Manual cart refresh requested');
    this.isCartLoaded = false;
    this.syncCartWithBackend();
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