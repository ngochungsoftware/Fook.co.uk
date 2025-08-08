import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { CartService } from '../../services/cart.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './header.component.html',
  styleUrl: './header.component.css'
})
export class HeaderComponent implements OnInit, OnDestroy {
  cartCount: number = 0;
  cartTotal: number = 0;
  private cartSubscription: Subscription | undefined;
  private cartCountSubscription: Subscription | undefined;
  private cartTotalSubscription: Subscription | undefined;

  constructor(
    private cartService: CartService,
    private router: Router
  ) {}

  ngOnInit(): void {
    // Subscribe to cart items
    this.cartSubscription = this.cartService.getCartItems().subscribe(items => {
      // Cart items updated
    });

    // Subscribe to cart count
    this.cartCountSubscription = this.cartService.getCartItemCount().subscribe(count => {
      this.cartCount = count;
    });

    // Subscribe to cart total
    this.cartTotalSubscription = this.cartService.getCartTotal().subscribe(total => {
      this.cartTotal = total;
    });
  }

  ngOnDestroy(): void {
    if (this.cartSubscription) {
      this.cartSubscription.unsubscribe();
    }
    if (this.cartCountSubscription) {
      this.cartCountSubscription.unsubscribe();
    }
    if (this.cartTotalSubscription) {
      this.cartTotalSubscription.unsubscribe();
    }
  }

  goToCart(): void {
    this.router.navigate(['/cart']);
  }

  goToProducts(): void {
    this.router.navigate(['/products']);
  }

  goToHome(): void {
    this.router.navigate(['/home']);
  }

  goToRecruitment(): void {
    this.router.navigate(['/recruitment']);
  }
}
