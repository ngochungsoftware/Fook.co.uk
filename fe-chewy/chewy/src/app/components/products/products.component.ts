import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ProductService, Product } from '../../services/product.service';
import { CartService } from '../../services/cart.service';
import { ProductComponent } from '../product/product.component';
import { HeaderComponent } from '../header/header.component';
import { FooterComponent } from '../footer/footer.component';
import { Subject, debounceTime, distinctUntilChanged, takeUntil } from 'rxjs';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-products',
  standalone: true,
  imports: [CommonModule, FormsModule, ProductComponent, HeaderComponent, FooterComponent],
  templateUrl: './products.component.html',
  styleUrl: './products.component.css'
})
export class ProductsComponent implements OnInit, OnDestroy {
  products: Product[] = [];
  filteredProducts: Product[] = [];
  categories: string[] = [];
  selectedCategory: string = '';
  searchQuery: string = '';
  loading: boolean = true;
  error: string | null = null;

  // ✅ Thêm debounce mechanism
  private addToCartSubject = new Subject<{ skuCode: string; quantity: number; product: Product }>();
  private destroy$ = new Subject<void>();

  constructor(
    private productService: ProductService,
    private cartService: CartService,
    private router: Router,
    private toastService: ToastService
  ) {}

  ngOnInit(): void {
    this.loadProducts();
    this.loadCategories();
    this.setupAddToCartDebounce();
    
    // Subscribe to loading and error states
    this.productService.getLoadingState().subscribe(loading => {
      this.loading = loading;
    });

    this.productService.getErrorState().subscribe(error => {
      this.error = error;
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadProducts(): void {
    this.loading = true;
    this.error = null;
    
    this.productService.getAllProducts().subscribe({
      next: (products) => {
        this.products = products;
        this.filteredProducts = products;
        this.loading = false;
      },
      error: (error) => {
        this.error = 'Failed to load products. Please try again later.';
        this.loading = false;
        console.error('Error loading products:', error);
      }
    });
  }

  loadCategories(): void {
    this.productService.getCategories().subscribe(categories => {
      this.categories = categories;
    });
  }

  // ✅ Thêm debounce mechanism
  private setupAddToCartDebounce(): void {
    this.addToCartSubject.pipe(
      debounceTime(300), // Debounce 300ms
      distinctUntilChanged((prev, curr) => 
        prev.skuCode === curr.skuCode && 
        prev.quantity === curr.quantity
      ),
      takeUntil(this.destroy$)
    ).subscribe(event => {
      this.processAddToCart(event);
    });
  }

  // ✅ Tách logic xử lý ra method riêng
  private processAddToCart(event: { skuCode: string; quantity: number; product: Product }): void {
    console.log('🔄 Processing add to cart from products page:', event.skuCode, 'Quantity:', event.quantity);
    this.cartService.addToCart(event.skuCode, event.quantity);
    console.log(`✅ Added ${event.quantity}x ${event.product.name} to cart`);
    this.toastService.success(`Đã thêm ${event.quantity}x ${event.product.name} vào giỏ hàng`);
  }

  onCategoryChange(category: string): void {
    this.selectedCategory = category;
    this.applyFilters();
  }

  onSearchChange(query: string): void {
    this.searchQuery = query;
    this.applyFilters();
  }

  applyFilters(): void {
    let filtered = [...this.products];

    // Apply category filter
    if (this.selectedCategory) {
      filtered = filtered.filter(product => product.category === this.selectedCategory);
    }

    // Apply search filter
    if (this.searchQuery.trim()) {
      const searchTerm = this.searchQuery.toLowerCase();
      filtered = filtered.filter(product =>
        product.name.toLowerCase().includes(searchTerm) ||
        product.description.toLowerCase().includes(searchTerm) ||
        product.category.toLowerCase().includes(searchTerm)
      );
    }

    this.filteredProducts = filtered;
  }

  clearFilters(): void {
    this.selectedCategory = '';
    this.searchQuery = '';
    this.filteredProducts = [...this.products];
  }

  onAddToCart(event: { skuCode: string; quantity: number; product: Product }) {
    console.log('📝 ProductsComponent: Add to cart event received:', event.skuCode, 'Quantity:', event.quantity);
    
    // ✅ Sử dụng debounce mechanism
    this.addToCartSubject.next(event);
  }

  onAddToWishlist(product: Product): void {
    console.log('Product added to wishlist:', product);
  }

  retryLoad(): void {
    this.loadProducts();
    this.toastService.info('Đang tải lại danh sách sản phẩm...');
  }
} 