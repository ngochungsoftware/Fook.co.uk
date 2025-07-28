import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CartService } from '../../services/cart.service';
import { Product } from '../../services/product.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-product',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './product.component.html',
  styleUrl: './product.component.css'
})
export class ProductComponent {
  @Input() product!: Product;
  @Output() addToCart = new EventEmitter<Product>();
  @Output() addToWishlist = new EventEmitter<Product>();

  quantity: number = 1;
  loading: boolean = false;
  private subscriptions: Subscription[] = [];

  constructor(private cartService: CartService) {}

  onAddToCart(): void {
    this.loading = true;
    const sub = this.cartService.getLoadingState().subscribe(loading => {
      this.loading = loading;
    });
    this.subscriptions.push(sub);
    this.cartService.addToCart(this.product, this.quantity);
    this.addToCart.emit(this.product);
    // Lắng nghe lỗi hoặc thành công
    const errSub = this.cartService.getErrorState().subscribe(error => {
      if (error) {
        alert('Thêm vào giỏ hàng thất bại: ' + error);
      } else if (!this.loading) {
        alert('Đã thêm vào giỏ hàng!');
      }
    });
    this.subscriptions.push(errSub);
  }

  onAddToWishlist(): void {
    this.addToWishlist.emit(this.product);
  }

  increaseQuantity(): void {
    if (this.quantity < this.product.stock) {
      this.quantity++;
    }
  }

  decreaseQuantity(): void {
    if (this.quantity > 1) {
      this.quantity--;
    }
  }

  getStars(rating: number): boolean[] {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(i <= rating);
    }
    return stars;
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach(sub => sub.unsubscribe());
  }
} 