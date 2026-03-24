import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { Document } from './documents.model';
import { LoginService } from '@core/service/login.service';

@Injectable({
  providedIn: 'root',
})
export class DocumentsService {
  private apiUrl = 'https://stage-gastcmsapi.medewerker.app/api/v1';

  constructor(private http: HttpClient, private loginService: LoginService) {}

  private getHeaders() {
    return new HttpHeaders(this.loginService.getAuthorizationHeader());
  }

  addDocument(document: Document): Observable<Document> {
    return this.http
      .post<Document>(`${this.apiUrl}/addDocument`, document, {
        headers: this.getHeaders(),
      })
      .pipe(catchError(this.handleError));
  }

  getDepartments(): Observable<any[]> {
    return this.http
      .get<any[]>(`${this.apiUrl}/departments`, {
        headers: this.getHeaders(),
      })
      .pipe(catchError(this.handleError));
  }

  getRoles(): Observable<any[]> {
    return this.http
      .get<any[]>(`${this.apiUrl}/roles`, {
        headers: this.getHeaders(),
      })
      .pipe(catchError(this.handleError));
  }

  private handleError(error: any) {
    console.error('API Error:', error);
    return throwError(() => new Error('Something went wrong. Please try again later.'));
  }
}
