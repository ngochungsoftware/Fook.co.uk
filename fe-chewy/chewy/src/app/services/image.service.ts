import { Injectable } from '@angular/core';

export interface ImageMapping {
  [key: string]: string;
}

@Injectable({
  providedIn: 'root'
})
export class ImageService {
  
  // Mapping tên ảnh với đường dẫn thực tế
  private productImages: ImageMapping = {
    'banh-kem-dau-tay': 'assets/images/pexels-janetrangdoan-936611.jpg',
    'banh-kem-chocolate': 'assets/images/pexels-rajesh-tp-749235-1603901.jpg',
    'banh-kem-vanilla': 'assets/images/pexels-ella-olsson-572949-1640775.jpg',
    'banh-kem-trai-cay': 'assets/images/pexels-owpictures-106343.jpg',
    'banh-tra-xanh': 'assets/images/pexels-lum3n-44775-604969.jpg',
    'banh-kem-socola-den': 'assets/images/pexels-willpicturethis-2641886.jpg',
    'banh-kem-hoa-qua': 'assets/images/pexels-janetrangdoan-1092730.jpg',
    'banh-kem-cao-cap': 'assets/images/pexels-julieaagaard-2097090.jpg',
    'banh-kem-tiramisu': 'assets/images/pexels-valeriya-1199957.jpg',
    'banh-vanilla': 'assets/images/pexels-vanmalidate-769289.jpg',
    'banh-chocolate': 'assets/images/pexels-janetrangdoan-1128678.jpg',
    'banh-sua-chua': 'assets/images/pexels-xmtnguyen-699953.jpg'
  };

  private newsImages: ImageMapping = {
    'tin-tuc-1': 'assets/images/pexels-rajesh-tp-749235-1633525.jpg',
    'tin-tuc-2': 'assets/images/pexels-janetrangdoan-1099680.jpg',
    'tin-tuc-3': 'assets/images/pexels-robinstickel-70497.jpg',
    'tin-tuc-4': 'assets/images/pexels-ash-craig-122861-376464.jpg'
  };

  // Lấy ảnh sản phẩm theo tên
  getProductImage(imageName: string): string {
    return this.productImages[imageName] || 'assets/images/default-product.jpg';
  }

  // Lấy ảnh tin tức theo tên
  getNewsImage(imageName: string): string {
    return this.newsImages[imageName] || 'assets/images/default-news.jpg';
  }

  // Lấy tất cả ảnh sản phẩm
  getAllProductImages(): ImageMapping {
    return { ...this.productImages };
  }

  // Lấy tất cả ảnh tin tức
  getAllNewsImages(): ImageMapping {
    return { ...this.newsImages };
  }

  // Thêm ảnh mới
  addProductImage(name: string, path: string): void {
    this.productImages[name] = path;
  }

  addNewsImage(name: string, path: string): void {
    this.newsImages[name] = path;
  }

  // Xóa ảnh
  removeProductImage(name: string): void {
    delete this.productImages[name];
  }

  removeNewsImage(name: string): void {
    delete this.newsImages[name];
  }
} 