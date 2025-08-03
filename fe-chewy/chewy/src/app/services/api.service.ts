import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, retry } from 'rxjs/operators';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private readonly baseUrl = environment.apiBaseUrl;

  constructor(private http: HttpClient) { }

  // Generic GET request
  get<T>(endpoint: string, params?: HttpParams): Observable<T> {
    return this.http.get<T>(`${this.baseUrl}${endpoint}`, { params, withCredentials: true })
      .pipe(
        retry(1),
        catchError(this.handleError)
      );
  }

  // Generic POST request
  post<T>(endpoint: string, data: any): Observable<T> {
    console.log('🌐 API POST Request:', `${this.baseUrl}${endpoint}`);
    console.log('📤 Request data:', JSON.stringify(data, null, 2));
    console.log('📤 Request data type:', typeof data);
    console.log('📤 Is array:', Array.isArray(data));
    console.log('📤 Data keys:', Object.keys(data || {}));
    
    // ✅ Đảm bảo data là object, không phải array
    if (Array.isArray(data)) {
      console.error('❌ ERROR: Data is an array, converting to object');
      data = { items: data };
    }
    
    // ✅ Đảm bảo Content-Type header đúng
    const headers = new HttpHeaders({
      'Content-Type': 'application/json'
    });
    
    return this.http.post<T>(`${this.baseUrl}${endpoint}`, data, { 
      withCredentials: true,
      headers: headers
    })
      .pipe(
        retry(1),
        catchError(this.handleError)
      );
  }

  // POST request that returns text (for cart operations)
  postText(endpoint: string, data: any): Observable<string> {
    return this.http.post(`${this.baseUrl}${endpoint}`, data, { 
      withCredentials: true,
      responseType: 'text'
    })
      .pipe(
        retry(1),
        catchError(this.handleError)
      );
  }

  // Generic PUT request
  put<T>(endpoint: string, data: any): Observable<T> {
    return this.http.put<T>(`${this.baseUrl}${endpoint}`, data, { 
      withCredentials: true
    })
      .pipe(
        retry(1),
        catchError(this.handleError)
      );
  }

  // PUT request that returns text (for cart operations)
  putText(endpoint: string, data: any): Observable<string> {
    return this.http.put(`${this.baseUrl}${endpoint}`, data, { 
      withCredentials: true,
      responseType: 'text'
    })
      .pipe(
        retry(1),
        catchError(this.handleError)
      );
  }

  // Generic DELETE request
  delete<T>(endpoint: string): Observable<T> {
    return this.http.delete<T>(`${this.baseUrl}${endpoint}`, { 
      withCredentials: true
    })
      .pipe(
        retry(1),
        catchError(this.handleError)
      );
  }

  // DELETE request that returns text (for cart operations)
  deleteText(endpoint: string): Observable<string> {
    return this.http.delete(`${this.baseUrl}${endpoint}`, { 
      withCredentials: true,
      responseType: 'text'
    })
      .pipe(
        retry(1),
        catchError(this.handleError)
      );
  }

  // POST request with FormData (for file uploads)
  postFormData<T>(endpoint: string, formData: FormData): Observable<T> {
    return this.http.post<T>(`${this.baseUrl}${endpoint}`, formData, { withCredentials: true })
      .pipe(
        retry(1),
        catchError(this.handleError)
      );
  }

  // PUT request with FormData (for file uploads)
  putFormData<T>(endpoint: string, formData: FormData): Observable<T> {
    return this.http.put<T>(`${this.baseUrl}${endpoint}`, formData, { withCredentials: true })
      .pipe(
        retry(1),
        catchError(this.handleError)
      );
  }

  // Error handling
  private handleError(error: any) {
    let errorMessage = '';
    
    console.error('❌ API Error:', error);
    console.error('❌ Error status:', error.status);
    console.error('❌ Error message:', error.message);
    console.error('❌ Error error:', error.error);
    
    if (error.error instanceof ErrorEvent) {
      // Client-side error
      errorMessage = `Error: ${error.error.message}`;
    } else {
      // Server-side error
      if (error.status === 0) {
        errorMessage = 'Network error: Unable to connect to server';
      } else if (error.status === 400) {
        errorMessage = error.error || 'Bad request';
      } else if (error.status === 500) {
        errorMessage = 'Server error: Please try again later';
      } else {
        errorMessage = `Error Code: ${error.status}\nMessage: ${error.message}`;
      }
    }
    
    console.error('❌ Final error message:', errorMessage);
    return throwError(() => new Error(errorMessage));
  }
}