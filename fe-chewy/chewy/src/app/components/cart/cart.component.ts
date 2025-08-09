import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ToastService } from '../../services/toast.service';
import { Subscription, combineLatest } from 'rxjs';
import { CartService, CartItem } from '../../services/cart.service';
import { HeaderComponent } from '../header/header.component';
import { FooterComponent } from '../footer/footer.component';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, FormsModule, HeaderComponent, FooterComponent],
  templateUrl: './cart.component.html',
  styleUrl: './cart.component.css'
})
export class CartComponent implements OnInit, OnDestroy {
  cartItems: CartItem[] = [];
  cartTotal: number = 0;
  cartItemCount: number = 0;
  loading: boolean = false;
  error: string | null = null;
  private subscriptions: Subscription[] = [];

  constructor(
    private cartService: CartService,
    private router: Router,
    private toastService: ToastService
  ) { }

  ngOnInit(): void {
    // Subscribe to cart items
    this.subscriptions.push(
      this.cartService.getCartItems().subscribe(items => {
        this.cartItems = items;
      })
    );

    // Gọi API lấy thông tin sản phẩm cho từng item
    this.cartItems.forEach(item => {
      fetch(`http://localhost/api/product/find?sku=${item.id}`) // id ở đây chính là skuCode
        .then(res => res.json())
        .then(data => {
          if (data.success && data.product) {
            item.name = data.product.name;
            item.price = data.product.price;
            item.image = data.product.imageUrls?.[0] || '';
            item.category = data.product.description; // nếu muốn hiển thị mô tả làm category
          }
        })
        .catch(err => {
          console.error('Lỗi lấy thông tin sản phẩm:', err);
        });
    });



    // Subscribe to cart total
    this.subscriptions.push(
      this.cartService.getCartTotal().subscribe(total => {
        this.cartTotal = total;
      })
    );

    // Subscribe to cart item count
    this.subscriptions.push(
      this.cartService.getCartItemCount().subscribe(count => {
        this.cartItemCount = count;
      })
    );

    // Subscribe to loading state
    this.subscriptions.push(
      this.cartService.getLoadingState().subscribe(loading => {
        this.loading = loading;
      })
    );

    // Subscribe to error state
    this.subscriptions.push(
      this.cartService.getErrorState().subscribe(error => {
        this.error = error;
        if (error) {
          this.toastService.error(error);
        }
      })
    );
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach(sub => sub.unsubscribe());
  }

  changeQuantity(item: CartItem, amount: number) {
    const newQty = item.quantity + amount;
    if (newQty >= 1) {
      item.quantity = newQty;
      this.updateQuantity(item.id, newQty);
    }
  }

  onQuantityInput(item: CartItem, value: number) {
    const newQty = Number(value);
    if (newQty >= 1) {
      item.quantity = newQty;
      this.updateQuantity(item.id, newQty);
    } else {
      item.quantity = 1;
      this.updateQuantity(item.id, 1);
    }
  }


  updateQuantity(skuCode: string, quantity: number): void {
    this.cartService.updateQuantity(skuCode, quantity);
    this.toastService.info('Đã cập nhật số lượng');
  }

  removeFromCart(skuCode: string): void {
    this.cartService.removeFromCart(skuCode);
    this.toastService.info('Đã xóa sản phẩm khỏi giỏ hàng');
  }

  clearCart(): void {
    this.cartService.clearCart();
    this.toastService.info('Đã xóa giỏ hàng');
  }

  continueShopping(): void {
    this.router.navigate(['/products']);
  }

  proceedToCheckout(): void {
    if (this.cartItems.length > 0) {
      this.router.navigate(['/checkout']);
      this.toastService.info('Chuyển tới trang thanh toán');
    } else {
      this.toastService.warning('Giỏ hàng trống');
    }
  }

  getItemTotal(item: CartItem): number {
    return item.price * item.quantity;
  }

  retryLoad(): void {
    // Refresh cart data
    this.cartService.getCartItems().subscribe();
    this.toastService.info('Đang tải lại giỏ hàng...');
  }
} 