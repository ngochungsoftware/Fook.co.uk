import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { CartService, CartItem } from '../../services/cart.service';
import { CustomerInfoDto } from '../../models/api.interface';
import { HeaderComponent } from '../header/header.component';
import { FooterComponent } from '../footer/footer.component';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, HeaderComponent, FooterComponent],
  templateUrl: './checkout.component.html',
  styleUrl: './checkout.component.css'
})
export class CheckoutComponent implements OnInit, OnDestroy {
  cartItems: CartItem[] = [];
  cartTotal: number = 0;
  loading: boolean = false;
  error: string | null = null;
  isProcessing: boolean = false;
  orderSuccess: boolean = false;
  orderNumber: string = '';
  
  checkoutForm: FormGroup;
  private subscriptions: Subscription[] = [];

  constructor(
    private cartService: CartService,
    private router: Router,
    private fb: FormBuilder
  ) {
    this.checkoutForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2)]],
      phone: ['', [Validators.required, Validators.pattern(/^[0-9]{10,11}$/)]],
      address: ['', [Validators.required, Validators.minLength(10)]],
      city: ['', [Validators.required]],
      notes: ['']
    });
  }

  ngOnInit(): void {
    // Subscribe to cart items
    this.subscriptions.push(
      this.cartService.getCartItems().subscribe(items => {
        this.cartItems = items;
        if (items.length === 0) {
          this.router.navigate(['/cart']);
        }
      })
    );

    // Subscribe to cart total
    this.subscriptions.push(
      this.cartService.getCartTotal().subscribe(total => {
        this.cartTotal = total;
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
      })
    );
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach(sub => sub.unsubscribe());
  }

  onSubmit(): void {
    if (this.checkoutForm.valid && !this.isProcessing) {
      this.isProcessing = true;
      this.error = null;

      try {
        // ✅ Validation và format dữ liệu trước khi gửi
        const customerInfo: CustomerInfoDto = this.validateAndFormatCustomerInfo();

        console.log('💳 Processing checkout:', customerInfo);
        console.log('💳 JSON stringified:', JSON.stringify(customerInfo));

        this.cartService.checkoutCart(customerInfo).subscribe({
          next: (response) => {
            console.log('✅ Checkout successful:', response);
            
            // ✅ Xử lý response mới từ CartService
            if (response && response.success) {
              this.orderSuccess = true;
              this.orderNumber = response.orderNumber || response.message || 'ORDER-' + Date.now();
            } else {
              // Fallback cho response cũ
              this.orderSuccess = true;
              if (typeof response === 'string') {
                this.orderNumber = response;
              } else if (response && typeof response === 'object') {
                this.orderNumber = response.orderNumber || response.message || 'ORDER-' + Date.now();
              } else {
                this.orderNumber = 'ORDER-' + Date.now();
              }
            }
            
            this.isProcessing = false;
            
            // Clear cart after successful checkout
            setTimeout(() => {
              this.cartService.clearCart();
            }, 2000);
          },
          error: (error) => {
            console.error('❌ Checkout failed:', error);
            
            // ✅ Xử lý error object mới từ CartService
            let errorMessage = 'Checkout failed. Please try again.';
            if (error && error.success === false) {
              errorMessage = error.message;
            } else if (error.error) {
              errorMessage = error.error;
            } else if (error.message) {
              errorMessage = error.message;
            } else if (typeof error === 'string') {
              errorMessage = error;
            }
            
            this.error = errorMessage;
            this.isProcessing = false;
          }
        });
      } catch (validationError) {
        console.error('❌ Validation error:', validationError);
        this.error = validationError instanceof Error ? validationError.message : 'Invalid form data';
        this.isProcessing = false;
      }
    }
  }

  // ✅ Method mới để validation và format dữ liệu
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

    const customerInfo: CustomerInfoDto = {
      name: name,
      phone: phone,
      address: address,
      city: city,
      notes: notes
    };

    console.log('✅ Validated customer info:', customerInfo);
    return customerInfo;
  }

  getItemTotal(item: CartItem): number {
    return item.price * item.quantity;
  }

  backToCart(): void {
    this.router.navigate(['/cart']);
  }

  continueShopping(): void {
    this.router.navigate(['/products']);
  }

  retryCheckout(): void {
    this.error = null;
    this.onSubmit();
  }

  // Form validation helpers
  get name() { return this.checkoutForm.get('name'); }
  get phone() { return this.checkoutForm.get('phone'); }
  get address() { return this.checkoutForm.get('address'); }
  get city() { return this.checkoutForm.get('city'); }
  get notes() { return this.checkoutForm.get('notes'); }
} 