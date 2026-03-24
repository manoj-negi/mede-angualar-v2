import { Injectable } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { catchError, map } from 'rxjs/operators';
import { HttpHeaders } from '@angular/common/http';
import { OrderResponse, ProductResponse, Product } from './shop.model';
import { LoginService } from '@core/service/login.service';
import { environment } from 'environments/environment';

@Injectable({
  providedIn: 'root',
})
export class ShopService {
  constructor(
    private httpClient: HttpClient,
    private loginService: LoginService
  ) {}

  getOrders(): Observable<OrderResponse> {
    const headers = new HttpHeaders(this.loginService.getAuthorizationHeader());
    const url = 'https://stage-gastcmsapi.medewerker.app/api/v1/orders';
    return this.httpClient.get<OrderResponse>(url, { headers }).pipe(
      map((res: OrderResponse) => {
        if (res.status_code === 200) {
          return res;
        }
        throw new Error(res.message || 'Failed to fetch orders');
      }),
      catchError(this.handleError)
    );
  }

  getProducts(): Observable<ProductResponse> {
    const headers = new HttpHeaders(this.loginService.getAuthorizationHeader());
    const url = 'https://stage-gastcmsapi.medewerker.app/api/v1/products';
    return this.httpClient.get<ProductResponse>(url, { headers }).pipe(
      map((res: ProductResponse) => {
        if (res.status_code === 200) {
          return res;
        }
        throw new Error(res.message || 'Failed to fetch products');
      }),
      catchError(this.handleError)
    );
  }

  addProduct(product: Product): Observable<any> {
    const headers = new HttpHeaders(this.loginService.getAuthorizationHeader());
    const url = 'https://stage-gastcmsapi.medewerker.app/api/v1/products';
    return this.httpClient.post(url, product, { headers }).pipe(
      catchError(this.handleError)
    );
  }

  updateProductStatus(productId: number, isActive: number): Observable<any> {
    const headers = new HttpHeaders(this.loginService.getAuthorizationHeader());
    const url = `https://stage-gastcmsapi.medewerker.app/api/v1/products/${productId}`;
    return this.httpClient.patch(
      url,
      { is_active: isActive },
      { headers }
    ).pipe(
      catchError(this.handleError)
    );
  }

  updateProduct(productId: number, product: any): Observable<any> {
    const headers = new HttpHeaders(this.loginService.getAuthorizationHeader());
    const url = `https://stage-gastcmsapi.medewerker.app/api/v1/products/${productId}`;
    return this.httpClient.put(url, product, { headers }).pipe(
      catchError(this.handleError)
    );
  }

  deleteProduct(productId: number): Observable<any> {
    const headers = new HttpHeaders(this.loginService.getAuthorizationHeader());
    const url = `https://stage-gastcmsapi.medewerker.app/api/v1/products/${productId}`;
    return this.httpClient.delete(url, { headers }).pipe(
      catchError(this.handleError)
    );
  }

  deleteOrder(orderId: number): Observable<any> {
    const headers = new HttpHeaders(this.loginService.getAuthorizationHeader());
    const url = `https://stage-gastcmsapi.medewerker.app/api/v1/orders/${orderId}`;
    return this.httpClient.delete(url, { headers }).pipe(
      catchError(this.handleError)
    );
  }

  uploadImage(formData: FormData): Observable<any> {
    const authHeaders = this.loginService.getAuthorizationHeader();
    let headers = new HttpHeaders();
    if (authHeaders['Authorization']) {
      headers = headers.set('Authorization', authHeaders['Authorization']);
    }
    return this.httpClient.post<any>(`${environment.apiUrl}/filesupload/products`, formData, { headers }).pipe(
      catchError(this.handleError)
    );
  }

  private handleError(error: HttpErrorResponse) {
    console.error('An error occurred:', error.message);
    return throwError(
      () => new Error('Something went wrong; please try again later.')
    );
  }
}
