import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HeaderComponent } from '../header/header.component';
import { HeroComponent } from '../hero/hero.component';
import { Product } from '../../services/product.service';
import { NewsSectionComponent } from '../news-section/news-section.component';
import { NewsItem } from '../news/news.component';
import { FooterComponent } from '../footer/footer.component';
import { ProductService } from '../../services/product.service';
import { CartService } from '../../services/cart.service';
import { ProductComponent } from '../product/product.component';
import { Subject, debounceTime, distinctUntilChanged, takeUntil } from 'rxjs';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    CommonModule,
    HeaderComponent,
    HeroComponent,
    NewsSectionComponent,
    ProductComponent,
    FooterComponent
  ],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css'
})
export class HomeComponent implements OnInit, OnDestroy {
  title = 'Chewy Junior';

  products: Product[] = [];
  featuredProducts: Product[] = [];

  // ✅ Thêm debounce mechanism
  private addToCartSubject = new Subject<{ product: any, quantity: number }>();
  private destroy$ = new Subject<void>();

  newsItems: NewsItem[] = [
    {
      id: 1,
      title: 'CẢNH BÁO GIẢ MẠO THƯƠNG HIỆU CHEWY JUNIOR',
      author: 'Le Hung',
      date: '2 Tháng Sáu, 2023',
      excerpt: 'Cảnh báo về các sản phẩm giả mạo thương hiệu Chewy Junior trên thị trường. Hãy mua hàng chính hãng để đảm bảo chất lượng và an toàn.',
      image: 'assets/images/pexels-rajesh-tp-749235-1633525.jpg'
    },
    {
      id: 2,
      title: '💥💥💥ƯU ĐÃI 10% BÁNH SỰ KIỆN MỪNG NGÀY BÁO CHÍ VIỆT NAM‼️‼️',
      author: 'Le Hung',
      date: '19 Tháng Sáu, 2020',
      excerpt: 'Chương trình ưu đãi đặc biệt nhân dịp kỷ niệm ngày Báo chí Việt Nam. Giảm giá 10% cho tất cả các loại bánh kem.',
      image: 'assets/images/pexels-janetrangdoan-1099680.jpg'
    },
    {
      id: 3,
      title: '💥💥💥𝐇𝐀𝐏𝐏𝐘 𝐖𝐄𝐃𝐍𝐄𝐒𝐃𝐀𝐘‼️',
      author: 'Tu Trung',
      date: '12 Tháng Sáu, 2020',
      excerpt: 'Chúc mừng ngày thứ Tư với những ưu đãi hấp dẫn từ Chewy Junior. Mua 2 tặng 1 cho tất cả bánh mini.',
      image: 'assets/images/pexels-robinstickel-70497.jpg'
    },
    {
      id: 4,
      title: '��TOP 6 SET BEST SELLER BẠN NHẤT ĐỊNH PHẢI THỬ😍😍😍',
      author: 'admin',
      date: '10 Tháng Sáu, 2020',
      excerpt: 'Khám phá 6 bộ sản phẩm bán chạy nhất mà bạn không thể bỏ qua. Đặt hàng ngay để nhận ưu đãi đặc biệt.',
      image: 'assets/images/pexels-ash-craig-122861-376464.jpg'
    }
  ];

  constructor(
    private productService: ProductService,
    private cartService: CartService,
    private toastService: ToastService
  ) {}

  ngOnInit(): void {
    this.loadProducts();
    this.setupAddToCartDebounce();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadProducts(): void {
    this.productService.getAllProducts().subscribe(products => {
      this.products = products;
      // Show first 6 products as featured
      this.featuredProducts = products.slice(0, 6);
    });
  }

  // ✅ Thêm debounce mechanism
  private setupAddToCartDebounce(): void {
    this.addToCartSubject.pipe(
      debounceTime(300), // Debounce 300ms
      distinctUntilChanged((prev, curr) => 
        prev.product.skuCode === curr.product.skuCode && 
        prev.quantity === curr.quantity
      ),
      takeUntil(this.destroy$)
    ).subscribe(event => {
      this.processAddToCart(event);
    });
  }

  // ✅ Tách logic xử lý ra method riêng
  private processAddToCart(event: { product: any, quantity: number }): void {
    console.log('🔄 Processing add to cart:', event.product.skuCode, 'Quantity:', event.quantity);
    this.cartService.addToCart(event.product.skuCode, event.quantity);
    this.toastService.success(`Đã thêm ${event.quantity}x ${event.product.name} vào giỏ hàng`);
  }

  handleAddToCart(event: { product: any, quantity: number }) {
    console.log('📝 HomeComponent: Add to cart event received:', event.product.skuCode, 'Quantity:', event.quantity);
    // ✅ Sử dụng debounce mechanism
    this.addToCartSubject.next(event);
  }

  addToWishlist(product: Product): void {
    console.log('Added to wishlist:', product.name);
  }
} 