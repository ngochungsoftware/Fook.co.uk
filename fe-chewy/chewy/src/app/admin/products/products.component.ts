import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductService } from '../../services/product.service';
import { Product } from '../../services/product.service';

@Component({
  selector: 'app-admin-products',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './products.component.html',
  styleUrls: ['./products.component.css']
})
export class AdminProductsComponent implements OnInit {
  products: Product[] = [];
  filteredProducts: Product[] = [];
  selectedProduct: Product | null = null;
  isEditing = false;
  isAdding = false;
  isSubmitting = false;

  searchQuery = '';
  selectedCategory = '';
  categories: string[] = [];
  selectedFiles: File[] = [];

  newProduct: Product = {
    id: '',
    skuCode: '', // Add this line
    name: '',
    price: 0,
    image: '',
    description: '',
    category: '',
    stock: 0,
    rating: 0,
    reviews: 0
  };

  constructor(private productService: ProductService) { }

  ngOnInit(): void {
    this.loadProducts();
    this.loadCategories();
  }

  loadProducts(): void {
    this.productService.getAllProducts().subscribe(products => {
      this.products = products;
      this.filteredProducts = products;
    });
  }

  loadCategories(): void {
    this.productService.getCategories().subscribe(categories => {
      this.categories = categories;
    });
  }

  searchProducts(): void {
    this.filteredProducts = this.products.filter(product => {
      const matchesSearch = product.name.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
                           product.description.toLowerCase().includes(this.searchQuery.toLowerCase());
      const matchesCategory = !this.selectedCategory || product.category === this.selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }

  onCategoryChange(): void {
    this.searchProducts();
  }

  addProduct(): void {
    console.log("call api add")
    this.isAdding = true;
    this.isEditing = false;
    this.selectedProduct = null;
    this.resetNewProduct();
    this.selectedFiles = [];
  }

  editProduct(product: Product): void {
    this.selectedProduct = { ...product, skuCode: product.skuCode ?? '' };
    this.isEditing = true;
    this.isAdding = false;
    this.selectedFiles = [];
  }

  onFileSelected(event: any): void {
    const files = event.target.files;
    if (files) {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        if (this.validateFile(file)) {
          this.selectedFiles.push(file);
        }
      }
    }
  }

  validateFile(file: File): boolean {
    // Check file type
    if (!file.type.startsWith('image/')) {
      alert('Please select only image files.');
      return false;
    }

    // Check file size (5MB limit)
    if (file.size > 5 * 1024 * 1024) {
      alert('File size must be less than 5MB.');
      return false;
    }

    return true;
  }

  getImagePreview(file: File): string {
    return URL.createObjectURL(file);
  }

  removeImage(index: number): void {
    this.selectedFiles.splice(index, 1);
  }

  saveProduct(): void {
    if (this.isAdding) {
      this.addNewProduct();
    } else if (this.isEditing && this.selectedProduct) {
      this.updateExistingProduct();
    }
  }

  private addNewProduct(): void {
    this.isSubmitting = true;

    // Validate required fields
    if (!this.newProduct.name || !this.newProduct.description ||
        this.newProduct.price <= 0 || this.newProduct.stock < 0) {
      alert('Please fill in all required fields correctly.');
      this.isSubmitting = false;
      return;
    }

    // Validate images
    if (this.selectedFiles.length === 0) {
      alert('Please select at least one product image.');
      this.isSubmitting = false;
      return;
    }

    this.productService.addProduct(this.newProduct, this.selectedFiles).subscribe({
      next: (response) => {
        console.log('Product added successfully:', response);
        alert('Product added successfully!');
        this.cancelEdit();
        this.loadProducts();
        this.isSubmitting = false;
      },
      error: (error) => {
        console.error('Error adding product:', error);
        alert('Error adding product. Please try again.');
        this.isSubmitting = false;
      }
    });
  }

  private updateExistingProduct(): void {
    this.isSubmitting = true;

    if (!this.selectedProduct) {
      this.isSubmitting = false;
      return;
    }

    // Validate required fields
    if (!this.selectedProduct.name || !this.selectedProduct.description ||
        this.selectedProduct.price <= 0 || this.selectedProduct.stock < 0) {
      alert('Please fill in all required fields correctly.');
      this.isSubmitting = false;
      return;
    }

    const productId = this.selectedProduct.id.toString();
    this.productService.updateProduct(productId, this.selectedProduct, this.selectedFiles).subscribe({
      next: (response) => {
        console.log('Product updated successfully:', response);
        alert('Product updated successfully!');
        this.cancelEdit();
        this.loadProducts();
        this.isSubmitting = false;
      },
      error: (error) => {
        console.error('Error updating product:', error);
        alert('Error updating product. Please try again.');
        this.isSubmitting = false;
      }
    });
  }

  deleteProduct(product: Product): void {
    if (confirm(`Are you sure you want to delete "${product.name}"?`)) {
      const productId = product.id.toString();
      this.productService.deleteProduct(productId).subscribe({
        next: (response) => {
          console.log('Product deleted successfully:', response);
          alert('Product deleted successfully!');
          this.products = this.products.filter(p => p.id !== product.id);
          this.searchProducts();
        },
        error: (error) => {
          console.error('Error deleting product:', error);
          alert('Error deleting product. Please try again.');
        }
      });
    }
  }

  cancelEdit(): void {
    this.isAdding = false;
    this.isEditing = false;
    this.selectedProduct = null;
    this.resetNewProduct();
    this.selectedFiles = [];
    this.isSubmitting = false;
  }

  resetNewProduct(): void {
    this.newProduct = {
      id: '',
      skuCode: '', // Add this line
      name: '',
      price: 0,
      image: '',
      description: '',
      category: '',
      stock: 0,
      rating: 0,
      reviews: 0
    };
  }

  getStatusClass(stock: number): string {
    if (stock === 0) return 'badge-danger';
    if (stock < 10) return 'badge-warning';
    return 'badge-success';
  }

  getStatusText(stock: number): string {
    if (stock === 0) return 'Out of Stock';
    if (stock < 10) return 'Low Stock';
    return 'In Stock';
  }
}
