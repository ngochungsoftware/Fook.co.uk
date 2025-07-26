import { Injectable } from '@angular/core';
import { Observable, of, BehaviorSubject } from 'rxjs';

export interface Product {
  id: number;
  name: string;
  price: number;
  image: string;
  description: string;
  category: string;
  stock: number;
  rating: number;
  reviews: number;
}

@Injectable({
  providedIn: 'root'
})
export class ProductService {
  private products: Product[] = [
    {
      id: 1,
      name: 'Chocolate Cake',
      price: 25.99,
      image: 'assets/images/pexels-janetrangdoan-1099680.jpg',
      description: 'Delicious chocolate cake with rich frosting',
      category: 'Cakes',
      stock: 15,
      rating: 4.5,
      reviews: 128
    },
    {
      id: 2,
      name: 'Birthday Cake',
      price: 35.99,
      image: 'assets/images/pexels-janetrangdoan-1128678.jpg',
      description: 'Colorful birthday cake perfect for celebrations',
      category: 'Cakes',
      stock: 8,
      rating: 4.8,
      reviews: 95
    },
    {
      id: 3,
      name: 'Wedding Cake',
      price: 120.00,
      image: 'assets/images/pexels-vanmalidate-769289.jpg',
      description: 'Elegant wedding cake with beautiful decorations',
      category: 'Cakes',
      stock: 3,
      rating: 5.0,
      reviews: 42
    },
    {
      id: 4,
      name: 'Cupcake Set',
      price: 18.99,
      image: 'assets/images/pexels-robinstickel-70497.jpg',
      description: 'Set of 6 delicious cupcakes with various flavors',
      category: 'Cupcakes',
      stock: 25,
      rating: 4.3,
      reviews: 67
    },
    {
      id: 5,
      name: 'Cheesecake',
      price: 28.99,
      image: 'assets/images/pexels-janetrangdoan-1092730.jpg',
      description: 'Creamy cheesecake with berry topping',
      category: 'Cakes',
      stock: 12,
      rating: 4.6,
      reviews: 89
    },
    {
      id: 6,
      name: 'Donut Box',
      price: 15.99,
      image: 'assets/images/pexels-rajesh-tp-749235-1603901.jpg',
      description: 'Box of 12 fresh donuts with various glazes',
      category: 'Donuts',
      stock: 30,
      rating: 4.2,
      reviews: 156
    }
  ];

  private productsSubject = new BehaviorSubject<Product[]>(this.products);

  constructor() { }

  getAllProducts(): Observable<Product[]> {
    return this.productsSubject.asObservable();
  }

  getProductById(id: number): Observable<Product | undefined> {
    const product = this.products.find(p => p.id === id);
    return of(product);
  }

  getProductsByCategory(category: string): Observable<Product[]> {
    const filteredProducts = this.products.filter(p => p.category === category);
    return of(filteredProducts);
  }

  getCategories(): Observable<string[]> {
    const categories = [...new Set(this.products.map(p => p.category))];
    return of(categories);
  }

  searchProducts(query: string): Observable<Product[]> {
    const filteredProducts = this.products.filter(p => 
      p.name.toLowerCase().includes(query.toLowerCase()) ||
      p.description.toLowerCase().includes(query.toLowerCase())
    );
    return of(filteredProducts);
  }

  // Admin CRUD methods
  addProduct(product: Product): void {
    this.products.push(product);
    this.productsSubject.next([...this.products]);
  }

  updateProduct(updatedProduct: Product): void {
    const index = this.products.findIndex(p => p.id === updatedProduct.id);
    if (index !== -1) {
      this.products[index] = updatedProduct;
      this.productsSubject.next([...this.products]);
    }
  }

  deleteProduct(id: number): void {
    this.products = this.products.filter(p => p.id !== id);
    this.productsSubject.next([...this.products]);
  }
} 