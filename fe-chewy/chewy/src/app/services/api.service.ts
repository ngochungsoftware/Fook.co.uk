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

    // ✅ Kiểm tra nếu data là array và endpoint là checkout
    if (Array.isArray(data) && endpoint.includes('/checkout')) {
      console.error('❌ ERROR: Cannot send array to checkout endpoint');
      return throwError(() => new Error('Checkout endpoint expects an object, not an array'));
    }

    // ✅ Đảm bảo Content-Type header đúng
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    });

    console.log('📤 Final request data:', JSON.stringify(data, null, 2));
    console.log('📤 Headers:', headers);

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

  // ✅ POST request với JSON object đảm bảo format
  postJson<T>(endpoint: string, data: any): Observable<T> {
    console.log('🌐 API POST JSON Request:', `${this.baseUrl}${endpoint}`);
    console.log('📤 Request data:', JSON.stringify(data, null, 2));
    console.log('📤 Request data type:', typeof data);
    console.log('📤 Is array:', Array.isArray(data));

    // ✅ Kiểm tra nếu data là array và endpoint là checkout
    if (Array.isArray(data) && endpoint.includes('/checkout')) {
      console.error('❌ ERROR: Cannot send array to checkout endpoint');
      return throwError(() => new Error('Checkout endpoint expects an object, not an array'));
    }

    // ✅ Đảm bảo Content-Type header đúng cho JSON
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    });

    console.log('📤 Final request data:', JSON.stringify(data, null, 2));
    console.log('📤 Headers:', headers);

    // ✅ Sử dụng JSON.stringify để đảm bảo format đúng
    const jsonData = JSON.stringify(data);
    console.log('📤 JSON stringified data:', jsonData);

    return this.http.post<T>(`${this.baseUrl}${endpoint}`, jsonData, {
      withCredentials: true,
      headers: headers
    })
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

  // ✅ POST request với URLSearchParams
  postUrlEncoded<T>(endpoint: string, data: any): Observable<T> {
    console.log('🌐 API POST URL Encoded Request:', `${this.baseUrl}${endpoint}`);
    console.log('📤 Request data:', JSON.stringify(data, null, 2));

    // ✅ Convert object to URLSearchParams
    const params = new URLSearchParams();
    Object.keys(data).forEach(key => {
      params.append(key, data[key] || '');
    });

    console.log('📤 URLSearchParams:', params.toString());

    const headers = new HttpHeaders({
      'Content-Type': 'application/x-www-form-urlencoded'
    });

    return this.http.post<T>(`${this.baseUrl}${endpoint}`, params.toString(), {
      withCredentials: true,
      headers: headers
    })
      .pipe(
        retry(1),
        catchError(this.handleError)
      );
  }

  // ✅ GET request với query parameters
  getWithParams<T>(endpoint: string, data: any): Observable<T> {
    console.log('🌐 API GET with params Request:', `${this.baseUrl}${endpoint}`);
    console.log('📤 Request data:', JSON.stringify(data, null, 2));

    // ✅ Convert object to URLSearchParams
    const params = new URLSearchParams();
    Object.keys(data).forEach(key => {
      params.append(key, data[key] || '');
    });

    console.log('📤 Query params:', params.toString());

    return this.http.get<T>(`${this.baseUrl}${endpoint}?${params.toString()}`, {
      withCredentials: true
    })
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
