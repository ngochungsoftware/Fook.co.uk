import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';

interface HeroSlide {
  image?: string;
  title: string;
  subtitle: string;
  buttonText: string;
  buttonLink: string;
}

@Component({
  selector: 'app-hero',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './hero.component.html',
  styleUrl: './hero.component.css'
})
export class HeroComponent implements OnInit, OnDestroy {
  slides: HeroSlide[] = [
    {
      image: '',
      title: 'Chào mừng đến với Chewy Junior',
      subtitle: 'Những món bánh ngọt ngào nhất cho mọi dịp',
      buttonText: 'Khám phá ngay',
      buttonLink: '#products'
    },
    {
      image: 'assets/images/pexels-janetrangdoan-1099680.jpg',
      title: 'Bánh kem tươi ngon mỗi ngày',
      subtitle: 'Đặt bánh sinh nhật, sự kiện, tiệc tùng dễ dàng',
      buttonText: 'Đặt bánh ngay',
      buttonLink: '#products'
    },
    {
      image: 'assets/images/pexels-janetrangdoan-1128678.jpg',
      title: 'Ưu đãi đặc biệt mỗi tuần',
      subtitle: 'Khuyến mãi hấp dẫn, giao hàng tận nơi',
      buttonText: 'Xem ưu đãi',
      buttonLink: '#news'
    },
    {
      image: 'assets/images/pexels-vanmalidate-769289.jpg',
      title: 'Bánh ngọt handmade',
      subtitle: 'Chất lượng cao, nguyên liệu tươi ngon',
      buttonText: 'Xem sản phẩm',
      buttonLink: '#products'
    },
    {
      image: 'assets/images/pexels-robinstickel-70497.jpg',
      title: 'Dịch vụ giao hàng nhanh',
      subtitle: 'Giao hàng trong 2 giờ, đảm bảo tươi ngon',
      buttonText: 'Đặt ngay',
      buttonLink: '#products'
    }
  ];
  currentSlide = 0;
  intervalId: any;
  intervalMs = 5000;

  ngOnInit(): void {
    this.startAutoSlide();
    this.preloadImages();
  }

  ngOnDestroy(): void {
    this.stopAutoSlide();
  }

  preloadImages(): void {
    this.slides.forEach(slide => {
      if (slide.image) {
        const img = new Image();
        img.src = slide.image;
        img.onload = () => {
          console.log('Preloaded image:', slide.image);
        };
        img.onerror = () => {
          console.error('Failed to preload image:', slide.image);
        };
      }
    });
  }

  startAutoSlide() {
    this.intervalId = setInterval(() => {
      this.nextSlide();
    }, this.intervalMs);
  }

  stopAutoSlide() {
    if (this.intervalId) clearInterval(this.intervalId);
  }

  goToSlide(idx: number) {
    this.currentSlide = idx;
    this.stopAutoSlide();
    this.startAutoSlide();
  }

  nextSlide() {
    this.currentSlide = (this.currentSlide + 1) % this.slides.length;
  }

  prevSlide(): void {
    this.currentSlide = this.currentSlide > 0 ? this.currentSlide - 1 : this.slides.length - 1;
  }

  onImageError(event: any): void {
    console.log('Image failed to load:', event);
  }

  onImageLoad(event: any): void {
    console.log('Image loaded successfully:', event);
  }
} 