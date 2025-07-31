import { Injectable } from '@angular/core';
import { Observable, of, BehaviorSubject, map, catchError } from 'rxjs';
import { ApiService } from './api.service';
import { ProductResponse, ProductPageResponse } from '../models/api.interface';

export interface Product {
  id: string;
  name: string;
  price: number;
  image: string;
  skuCode: string; // Optional SKU code for product identification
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
  private productsSubject = new BehaviorSubject<Product[]>([]);
  private loadingSubject = new BehaviorSubject<boolean>(false);
  private errorSubject = new BehaviorSubject<string | null>(null);

  constructor(private apiService: ApiService) { }

  private mapApiProductToProduct(apiProduct: ProductResponse): Product {
    return {
      id: apiProduct.id,
      name: apiProduct.name,
      price: apiProduct.price,
      image: apiProduct.imageUrls && apiProduct.imageUrls.length > 0 ? apiProduct.imageUrls[0] : 'assets/images/default-product.jpg',
      description: apiProduct.description,
      category: 'General', // Backend doesn't have category, using default
      stock: apiProduct.quantity,
      skuCode: apiProduct.skuCode, // Map SKU code from API
      rating: 4.5, // Default rating since backend doesn't have this
      reviews: 0 // Default reviews since backend doesn't have this
    };
  }

  private mapProductToApiRequest(product: Product): any {
    return {
      name: product.name,
      description: product.description,
      price: product.price,
      quantity: product.stock
    };
  }

  getAllProducts(): Observable<Product[]> {
    this.loadingSubject.next(true);
    this.errorSubject.next(null);

    return this.apiService.get<any>('/api/product').pipe(
      map(response => {
        const apiProducts = response.products || [];
        const products = apiProducts.map((apiProduct: any) => this.mapApiProductToProduct(apiProduct));
        this.productsSubject.next(products);
        this.loadingSubject.next(false);
        return products;
      }),
      catchError(error => {
        this.errorSubject.next(error.message);
        this.loadingSubject.next(false);
        console.error('Error fetching products:', error);
        // Return empty array on error
        return of([]);
      })
    );
  }

  getProductsPaginated(page: number = 0, size: number = 10): Observable<ProductPageResponse> {
    const params = new URLSearchParams();
    params.set('page', page.toString());
    params.set('size', size.toString());

    return this.apiService.get<ProductPageResponse>(`/api/product/page?${params.toString()}`);
  }

  getProductById(id: number): Observable<Product | undefined> {
    return this.apiService.get<ProductResponse>(`/api/product/${id}`).pipe(
      map(apiProduct => this.mapApiProductToProduct(apiProduct)),
      catchError(error => {
        console.error('Error fetching product by ID:', error);
        return of(undefined);
      })
    );
  }

  getProductBySkuCode(skuCode: string): Observable<Product | undefined> {
    return this.apiService.get<ProductResponse>(`/api/product/sku/${skuCode}`).pipe(
      map(apiProduct => this.mapApiProductToProduct(apiProduct)),
      catchError(error => {
        console.error('Error fetching product by SKU:', error);
        return of(undefined);
      })
    );
  }

  getProductsByCategory(category: string): Observable<Product[]> {
    // Since backend doesn't support category filtering, we'll filter client-side
    return this.getAllProducts().pipe(
      map(products => products.filter(p => p.category === category))
    );
  }

  getCategories(): Observable<string[]> {
    // Since backend doesn't have categories, return default categories
    return of(['Cakes', 'Cupcakes', 'Donuts', 'General']);
  }

  searchProducts(query: string): Observable<Product[]> {
    // Since backend doesn't support search, we'll search client-side
    return this.getAllProducts().pipe(
      map(products => products.filter(p =>
        p.name.toLowerCase().includes(query.toLowerCase()) ||
        p.description.toLowerCase().includes(query.toLowerCase())
      ))
    );
  }

  // Admin CRUD methods
  addProduct(product: Product, images?: File[]): Observable<any> {
    const formData = new FormData();
    formData.append('name', product.name);
    formData.append('description', product.description);
    formData.append('price', product.price.toString());
    formData.append('quantity', product.stock.toString());

    if (images) {
      images.forEach(image => {
        formData.append('images', image);
      });
    }

    return this.apiService.postFormData<any>('/api/product', formData).pipe(
      map(response => {
        // Refresh products list after adding
        this.getAllProducts().subscribe();
        return response;
      })
    );
  }

  updateProduct(id: string, product: Product, images?: File[]): Observable<any> {
    const formData = new FormData();
    formData.append('name', product.name);
    formData.append('description', product.description);
    formData.append('price', product.price.toString());
    formData.append('quantity', product.stock.toString());

    if (images) {
      images.forEach(image => {
        formData.append('images', image);
      });
    }

    return this.apiService.putFormData<any>(`/api/product/${id}`, formData).pipe(
      map(response => {
        // Refresh products list after updating
        this.getAllProducts().subscribe();
        return response;
      })
    );
  }

  deleteProduct(id: string): Observable<any> {
    return this.apiService.delete<any>(`/api/product/${id}`).pipe(
      map(response => {
        // Refresh products list after deleting
        this.getAllProducts().subscribe();
        return response;
      })
    );
  }

  // Observable getters for loading and error states
  getLoadingState(): Observable<boolean> {
    return this.loadingSubject.asObservable();
  }

  getErrorState(): Observable<string | null> {
    return this.errorSubject.asObservable();
  }

  // Get current products from subject
  getCurrentProducts(): Product[] {
    return this.productsSubject.value;
  }
}
