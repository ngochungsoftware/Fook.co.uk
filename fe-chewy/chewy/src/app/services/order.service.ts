import { Injectable } from '@angular/core';
import { Observable, of, catchError } from 'rxjs';
import { ApiService } from './api.service';
import { Order, OrderRequest, CustomerInfoDto } from '../models/api.interface';

@Injectable({
  providedIn: 'root'
})
export class OrderService {
  constructor(private apiService: ApiService) { }

  // Place a new order
  placeOrder(orderRequest: OrderRequest): Observable<string> {
    return this.apiService.post<string>('/api/order', orderRequest).pipe(
      catchError(error => {
        console.error('Error placing order:', error);
        return of('Error placing order: ' + error.message);
      })
    );
  }

  // Get order by ID
  getOrderById(orderId: number): Observable<Order | null> {
    return this.apiService.get<Order>(`/api/order/${orderId}`).pipe(
      catchError(error => {
        console.error('Error fetching order:', error);
        return of(null);
      })
    );
  }

  // Get orders by customer phone
  getOrdersByCustomerPhone(phone: string): Observable<Order[]> {
    return this.apiService.get<Order[]>(`/api/order/customer/${phone}`).pipe(
      catchError(error => {
        console.error('Error fetching customer orders:', error);
        return of([]);
      })
    );
  }

  // Checkout cart with customer information - Backend uses cookies for session management
  checkoutCart(customerInfo: CustomerInfoDto): Observable<string> {
    return this.apiService.post<string>('/api/order/checkout', customerInfo).pipe(
      catchError(error => {
        console.error('Error during checkout:', error);
        return of('Error during checkout: ' + error.message);
      })
    );
  }
} 