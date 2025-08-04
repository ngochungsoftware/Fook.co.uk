import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { CartService, CartItem } from '../../services/cart.service';
import { ToastService } from '../../services/toast.service';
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
    private toastService: ToastService,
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
          this.toastService.warning('Giỏ hàng trống. Vui lòng thêm sản phẩm trước khi thanh toán.');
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
        if (error) {
          this.toastService.error(error);
        }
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

      console.log('🔍 Form submission started');
      console.log('📝 Form valid:', this.checkoutForm.valid);
      console.log('📝 Form value:', this.checkoutForm.value);

      try {
        // ✅ Validation và format dữ liệu trước khi gửi
        const customerInfo: CustomerInfoDto = this.validateAndFormatCustomerInfo();

        console.log('💳 Processing checkout:', customerInfo);

        // ✅ Sử dụng CartService để checkout
        this.processCheckoutWithCartService(customerInfo);
      } catch (validationError) {
        console.error('❌ Validation error:', validationError);
        const errorMessage = validationError instanceof Error ? validationError.message : 'Invalid form data';
        this.error = errorMessage;
        this.toastService.error(errorMessage);
        this.isProcessing = false;
      }
    } else {
      console.log('❌ Form is invalid or processing');
      console.log('📝 Form valid:', this.checkoutForm.valid);
      console.log('📝 Form errors:', this.checkoutForm.errors);
      console.log('📝 Is processing:', this.isProcessing);
      
      if (!this.checkoutForm.valid) {
        this.toastService.warning('Vui lòng kiểm tra lại thông tin trong form.');
      }
    }
  }

  // ✅ Improved validation and formatting method
  private validateAndFormatCustomerInfo(): CustomerInfoDto {
    console.log('🔍 Starting validation and formatting...');

    const name = this.checkoutForm.get('name')?.value?.trim() || '';
    const phone = this.checkoutForm.get('phone')?.value?.trim() || '';
    const address = this.checkoutForm.get('address')?.value?.trim() || '';
    const city = this.checkoutForm.get('city')?.value?.trim() || '';
    const notes = this.checkoutForm.get('notes')?.value?.trim() || '';

    console.log('📝 Form values:', { name, phone, address, city, notes });

    // ✅ Enhanced validation for Vietnamese names and addresses
    if (!name || name.length < 2) {
      throw new Error('Tên phải có ít nhất 2 ký tự');
    }
    if (!phone || phone.length < 10) {
      throw new Error('Số điện thoại phải có ít nhất 10 chữ số');
    }
    if (!address || address.length < 10) {
      throw new Error('Địa chỉ phải có ít nhất 10 ký tự');
    }
    if (!city || city.length < 2) {
      throw new Error('Tỉnh/Thành phố phải có ít nhất 2 ký tự');
    }

    // ✅ Format customer info according to your provided structure
    const customerInfo: CustomerInfoDto = {
      name: name,
      phone: phone,
      address: address,
      city: city,
      notes: notes
    };

    console.log('✅ Validated customer info:', customerInfo);
    console.log('✅ Customer info type:', typeof customerInfo);
    console.log('✅ Is array:', Array.isArray(customerInfo));
    console.log('✅ JSON stringified:', JSON.stringify(customerInfo, null, 2));

    // ✅ Double check - đảm bảo không phải array
    if (Array.isArray(customerInfo)) {
      console.error('❌ CRITICAL ERROR: Customer info is an array!');
      throw new Error('Customer info cannot be an array');
    }

    return customerInfo;
  }

  // ✅ Process checkout using CartService
  private processCheckoutWithCartService(customerInfo: CustomerInfoDto): void {
    console.log('💳 Processing checkout with CartService...');
    this.toastService.info('Đang xử lý đơn hàng...');

    this.cartService.directCheckout(customerInfo).subscribe({
      next: (response) => {
        console.log('✅ Checkout success:', response);
        this.orderSuccess = true;
        this.orderNumber = response.orderNumber || 'ORDER-' + Date.now();
        this.isProcessing = false;

        this.toastService.success(`Đặt hàng thành công! Mã đơn hàng: ${this.orderNumber}`);

        // Clear cart after successful checkout
        setTimeout(() => {
          this.cartService.clearCart();
          this.toastService.info('Đã xóa giỏ hàng sau khi đặt hàng thành công.');
        }, 2000);
      },
      error: (error) => {
        console.error('❌ Checkout error:', error);
        const errorMessage = this.getErrorMessage(error);
        this.error = errorMessage;
        this.toastService.error(errorMessage);
        this.isProcessing = false;
      }
    });
  }

  // ✅ Improved error message handling
  private getErrorMessage(error: any): string {
    if (typeof error === 'string') {
      return error;
    }
    
    if (error?.message) {
      return error.message;
    }
    
    if (error?.error?.message) {
      return error.error.message;
    }
    
    if (error?.status === 400) {
      return 'Thông tin đơn hàng không hợp lệ. Vui lòng kiểm tra lại.';
    }
    
    if (error?.status === 404) {
      return 'Không tìm thấy giỏ hàng. Vui lòng thử lại.';
    }
    
    if (error?.status === 500) {
      return 'Lỗi server. Vui lòng thử lại sau.';
    }
    
    return 'Thanh toán thất bại. Vui lòng thử lại.';
  }

  // ✅ Test method for the specific customer info format
  testCheckoutWithProvidedData(): void {
    console.log('🧪 Testing checkout with provided customer data...');

    // ✅ Use the exact format provided by the user
    const testCustomerInfo: CustomerInfoDto = {
      name: "Nguyễn Tử Trung",
      phone: "1234567890",
      address: "Hà Nội",
      city: "Cầu Giấy",
      notes: "Giao hàng buổi chiều"
    };

    console.log('📤 Test customer info:', testCustomerInfo);
    console.log('📤 Test customer info type:', typeof testCustomerInfo);
    console.log('📤 Is array:', Array.isArray(testCustomerInfo));
    console.log('📤 JSON stringified:', JSON.stringify(testCustomerInfo, null, 2));

    // ✅ Double check - đảm bảo không phải array
    if (Array.isArray(testCustomerInfo)) {
      console.error('❌ CRITICAL ERROR: Test customer info is an array!');
      this.error = 'Test customer info cannot be an array';
      this.toastService.error('Test customer info cannot be an array');
      return;
    }

    this.isProcessing = true;
    this.error = null;
    this.toastService.info('Đang test với dữ liệu mẫu...');

    // ✅ Test với CartService
    this.cartService.directCheckout(testCustomerInfo).subscribe({
      next: (response) => {
        console.log('✅ Test checkout success:', response);
        this.orderSuccess = true;
        this.orderNumber = response.orderNumber || 'ORDER-' + Date.now();
        this.isProcessing = false;

        this.toastService.success(`Test thành công! Mã đơn hàng: ${this.orderNumber}`);

        // Clear cart after successful checkout
        setTimeout(() => {
          this.cartService.clearCart();
          this.toastService.info('Đã xóa giỏ hàng sau khi test thành công.');
        }, 2000);
      },
      error: (error) => {
        console.error('❌ Test checkout error:', error);
        const errorMessage = this.getErrorMessage(error);
        this.error = errorMessage;
        this.toastService.error(errorMessage);
        this.isProcessing = false;
      }
    });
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
    this.isProcessing = false;
    this.toastService.info('Đang thử lại...');
    this.onSubmit();
  }

  // Form validation helpers
  get name() { return this.checkoutForm.get('name'); }
  get phone() { return this.checkoutForm.get('phone'); }
  get address() { return this.checkoutForm.get('address'); }
  get city() { return this.checkoutForm.get('city'); }
  get notes() { return this.checkoutForm.get('notes'); }
}
