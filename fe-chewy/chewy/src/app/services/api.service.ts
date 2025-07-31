// import { Injectable } from '@angular/core';
// import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
// import { Observable, throwError } from 'rxjs';
// import { catchError, retry } from 'rxjs/operators';
// import { environment } from '../../environments/environment';

// @Injectable({
//   providedIn: 'root'
// })
// export class ApiService {
//   private readonly baseUrl = environment.apiBaseUrl;

//   constructor(private http: HttpClient) { }

//   // Generic GET request
//   get<T>(endpoint: string, params?: HttpParams): Observable<T> {
//     return this.http.get<T>(`${this.baseUrl}${endpoint}`, { params })
//       .pipe(
//         retry(1),
//         catchError(this.handleError)
//       );
//   }

//   // Generic POST request
//   post<T>(endpoint: string, data: any): Observable<T> {
//     return this.http.post<T>(`${this.baseUrl}${endpoint}`, data)
//       .pipe(
//         retry(1),
//         catchError(this.handleError)
//       );
//   }

//   // Generic PUT request
//   put<T>(endpoint: string, data: any): Observable<T> {
//     return this.http.put<T>(`${this.baseUrl}${endpoint}`, data)
//       .pipe(
//         retry(1),
//         catchError(this.handleError)
//       );
//   }

//   // Generic DELETE request
//   delete<T>(endpoint: string): Observable<T> {
//     return this.http.delete<T>(`${this.baseUrl}${endpoint}`)
//       .pipe(
//         retry(1),
//         catchError(this.handleError)
//       );
//   }

//   // POST request with FormData (for file uploads)
//   postFormData<T>(endpoint: string, formData: FormData): Observable<T> {
//     return this.http.post<T>(`${this.baseUrl}${endpoint}`, formData)
//       .pipe(
//         retry(1),
//         catchError(this.handleError)
//       );
//   }

//   // PUT request with FormData (for file uploads)
//   putFormData<T>(endpoint: string, formData: FormData): Observable<T> {
//     return this.http.put<T>(`${this.baseUrl}${endpoint}`, formData)
//       .pipe(
//         retry(1),
//         catchError(this.handleError)
//       );
//   }

//   // Error handling
//   private handleError(error: any) {
//     let errorMessage = '';
//     if (error.error instanceof ErrorEvent) {
//       // Client-side error
//       errorMessage = `Error: ${error.error.message}`;
//     } else {
//       // Server-side error
//       errorMessage = `Error Code: ${error.status}\nMessage: ${error.message}`;
//     }
//     console.error(errorMessage);
//     return throwError(() => new Error(errorMessage));
//   }
// } 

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
    return this.http.post<T>(`${this.baseUrl}${endpoint}`, data, { withCredentials: true })
      .pipe(
        retry(1),
        catchError(this.handleError)
      );
  }

  // Generic PUT request
  put<T>(endpoint: string, data: any): Observable<T> {
    return this.http.put<T>(`${this.baseUrl}${endpoint}`, data, { withCredentials: true })
      .pipe(
        retry(1),
        catchError(this.handleError)
      );
  }

  // Generic DELETE request
  delete<T>(endpoint: string): Observable<T> {
    return this.http.delete<T>(`${this.baseUrl}${endpoint}`, { withCredentials: true })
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
    if (error.error instanceof ErrorEvent) {
      // Client-side error
      errorMessage = `Error: ${error.error.message}`;
    } else {
      // Server-side error
      errorMessage = `Error Code: ${error.status}\nMessage: ${error.message}`;
    }
    console.error(errorMessage);
    return throwError(() => new Error(errorMessage));
  }
}