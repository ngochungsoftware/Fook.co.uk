import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ImageService, ImageMapping } from '../../services/image.service';

@Component({
  selector: 'app-image-manager',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './image-manager.component.html',
  styleUrl: './image-manager.component.css'
})
export class ImageManagerComponent implements OnInit {
  productImages: ImageMapping = {};
  newsImages: ImageMapping = {};
  selectedImageType: 'product' | 'news' = 'product';
  newImageName: string = '';
  newImagePath: string = '';

  constructor(private imageService: ImageService) {}

  ngOnInit(): void {
    this.loadImages();
  }

  loadImages(): void {
    this.productImages = this.imageService.getAllProductImages();
    this.newsImages = this.imageService.getAllNewsImages();
  }

  addNewImage(): void {
    if (this.newImageName && this.newImagePath) {
      if (this.selectedImageType === 'product') {
        this.imageService.addProductImage(this.newImageName, this.newImagePath);
      } else {
        this.imageService.addNewsImage(this.newImageName, this.newImagePath);
      }
      this.loadImages();
      this.newImageName = '';
      this.newImagePath = '';
    }
  }

  removeImage(name: string): void {
    if (this.selectedImageType === 'product') {
      this.imageService.removeProductImage(name);
    } else {
      this.imageService.removeNewsImage(name);
    }
    this.loadImages();
  }

  copyImagePath(path: string): void {
    navigator.clipboard.writeText(path).then(() => {
      alert('Đã copy đường dẫn ảnh!');
    });
  }

  getImagePreview(path: string): string {
    return path.startsWith('assets/') ? path : `assets/images/${path}`;
  }
} 