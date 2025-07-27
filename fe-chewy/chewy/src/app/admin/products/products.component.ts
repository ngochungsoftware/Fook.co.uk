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
  
  searchQuery = '';
  selectedCategory = '';
  categories: string[] = [];

  newProduct: Product = {
    id: 0,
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
    this.isAdding = true;
    this.isEditing = false;
    this.selectedProduct = null;
    this.resetNewProduct();
  }

  editProduct(product: Product): void {
    this.selectedProduct = { ...product };
    this.isEditing = true;
    this.isAdding = false;
  }

  saveProduct(): void {
    if (this.isAdding) {
      // Add new product
      const newId = Math.max(...this.products.map(p => p.id)) + 1;
      this.newProduct.id = newId;
      this.products.push({ ...this.newProduct });
      this.productService.addProduct(this.newProduct);
    } else if (this.isEditing && this.selectedProduct) {
      // Update existing product
      const index = this.products.findIndex(p => p.id === this.selectedProduct!.id);
      if (index !== -1) {
        this.products[index] = { ...this.selectedProduct };
        this.productService.updateProduct(this.selectedProduct);
      }
    }
    
    this.cancelEdit();
    this.loadProducts();
  }

  deleteProduct(product: Product): void {
    if (confirm(`Are you sure you want to delete "${product.name}"?`)) {
      this.products = this.products.filter(p => p.id !== product.id);
      this.productService.deleteProduct(product.id);
      this.searchProducts();
    }
  }

  cancelEdit(): void {
    this.isAdding = false;
    this.isEditing = false;
    this.selectedProduct = null;
    this.resetNewProduct();
  }

  resetNewProduct(): void {
    this.newProduct = {
      id: 0,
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