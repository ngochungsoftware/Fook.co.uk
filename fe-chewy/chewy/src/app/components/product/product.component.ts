import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Product } from '../../services/product.service';

@Component({
  selector: 'app-product',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './product.component.html',
  styleUrl: './product.component.css'
})
export class ProductComponent {
  @Input() product!: Product;
  @Output() addToWishlist = new EventEmitter<Product>();
  @Output() addToCart = new EventEmitter<{ skuCode: string; quantity: number; product: Product }>();

  quantity: number = 1;

  // ✅ Không inject CartService nữa - chỉ emit event
  constructor() {}

  onAddToCart(): void {
    console.log('🎯 ProductComponent onAddToCart:', this.product.skuCode);
    
    // ✅ Chỉ emit event - không gọi service
    this.addToCart.emit({ 
      skuCode: this.product.skuCode,
      quantity: this.quantity,
      product: this.product 
    });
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
}