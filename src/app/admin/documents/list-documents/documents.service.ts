import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, of, throwError } from 'rxjs';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { catchError, map } from 'rxjs/operators';
import { environment } from 'environments/environment';
import { HttpHeaders } from '@angular/common/http';
import { Document, DocumentResponse } from './documents.model';
import { LoginService } from '@core/service/login.service';

@Injectable({
  providedIn: 'root',
})
export class DocumentsService {
  dataChange: BehaviorSubject<Document[]> = new BehaviorSubject<Document[]>([]);

  dialogData!: Document;

  constructor(
    private httpClient: HttpClient,
    private loginService: LoginService
  ) {}

  get data(): Document[] {
    return this.dataChange.value;
  }

  getDialogData(): Document {
    return this.dialogData;
  }

  getDocuments(page: number = 0, limit: number = 25): Observable<DocumentResponse> {
    const headers = new HttpHeaders(this.loginService.getAuthorizationHeader());
    return this.httpClient
      .get<DocumentResponse>(
        `https://stage-gastcmsapi.medewerker.app/api/v1/documents?page=${page}&limit=${limit}`,
        { headers }
      )
      .pipe(
        map((res: DocumentResponse) => {
          if (res.status_code === 200) {
            return res;
          }
          throw new Error(res.message || 'Failed to fetch documents');
        }),
        catchError(this.handleError)
      );
  }

  addDocument(document: any): Observable<any> {
    const headers = new HttpHeaders(this.loginService.getAuthorizationHeader());
    const url = 'https://stage-gastcmsapi.medewerker.app/api/v1/documents';
    return this.httpClient
      .post<any>(url, document, { headers })
      .pipe(catchError(this.handleError));
  }

  uploadFile(formData: FormData): Observable<any> {
    const authHeaders = this.loginService.getAuthorizationHeader();
    let headers = new HttpHeaders();
    if (authHeaders['Authorization']) {
      headers = headers.set('Authorization', authHeaders['Authorization']);
    }
    return this.httpClient.post<any>(`${environment.apiUrl}/filesupload/documents`, formData, { headers }).pipe(
      catchError(this.handleError)
    );
  }

  updateDocument(id: any): Observable<Document> {
    const headers = new HttpHeaders(this.loginService.getAuthorizationHeader());
    return this.httpClient
      .post<Document>(`${environment.apiUrl}/documents`, id, { headers })
      .pipe(catchError(this.handleError));
  }

  deleteDocument(documentId: number): Observable<any> {
    const headers = new HttpHeaders(this.loginService.getAuthorizationHeader());
    const url = `https://stage-gastcmsapi.medewerker.app/api/v1/documents/${documentId}`;
    return this.httpClient
      .delete<any>(url, { headers })
      .pipe(catchError(this.handleError));
  }

  // Get departments
  getDepartments(): Observable<any> {
    const headers = new HttpHeaders(this.loginService.getAuthorizationHeader());
    return this.httpClient
      .get<any>('https://stage-gastcmsapi.medewerker.app/api/v1/businessdepartments', { headers })
      .pipe(
        map((res: any) => {
          if (res.status_code === 200 && res.data) {
            return res.data;
          }
          throw new Error(res.message || 'Failed to fetch departments');
        }),
        catchError(this.handleError)
      );
  }

  // Get roles
  getRoles(): Observable<any> {
    const headers = new HttpHeaders(this.loginService.getAuthorizationHeader());
    return this.httpClient
      .get<any>('https://stage-gastcmsapi.medewerker.app/api/v1/users/roles', { headers })
      .pipe(
        map((res: any) => {
          if (res.status_code === 200 && res.data) {
            return res.data;
          }
          throw new Error(res.message || 'Failed to fetch roles');
        }),
        catchError(this.handleError)
      );
  }

  // Get tags
  getTags(): Observable<any> {
    const headers = new HttpHeaders(this.loginService.getAuthorizationHeader());
    return this.httpClient
      .get<any>('https://stage-gastcmsapi.medewerker.app/api/v1/documents/tags', { headers })
      .pipe(
        map((res: any) => {
          if (res.status_code === 200 && res.data) {
            return res.data;
          }
          throw new Error(res.message || 'Failed to fetch tags');
        }),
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
