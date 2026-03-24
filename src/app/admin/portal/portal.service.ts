import { Injectable } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { catchError, map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { Portal, PortalResponse } from './portal.model';
import { LoginService } from '@core/service/login.service';

@Injectable({
  providedIn: 'root',
})
export class PortalService {
  constructor(
    private httpClient: HttpClient,
    private loginService: LoginService
  ) {}

  getAllPortals(): Observable<Portal[]> {
    const headers = new HttpHeaders(this.loginService.getAuthorizationHeader());
    return this.httpClient
      .get<PortalResponse>(`${environment.apiUrl}/portals`, { headers })
      .pipe(
        map((res: PortalResponse) => {
          if (res.status_code === 200 && res.data) {
            return res.data;
          }
          throw new Error(res.message || 'Failed to fetch portal data');
        }),
        catchError(this.handleError)
      );
  }

  getPortalById(id: number): Observable<Portal> {
    const headers = new HttpHeaders(this.loginService.getAuthorizationHeader());
    return this.httpClient
      .get<Portal>(`${environment.apiUrl}/portals/${id}`, { headers })
      .pipe(
        catchError(this.handleError)
      );
  }

  createPortal(portal: any): Observable<any> {
    const headers = new HttpHeaders(this.loginService.getAuthorizationHeader());
    return this.httpClient
      .post<any>(`${environment.apiUrl}/portals`, portal, { headers })
      .pipe(
        catchError(this.handleError)
      );
  }

  updatePortal(id: number, portal: any): Observable<any> {
    const headers = new HttpHeaders(this.loginService.getAuthorizationHeader());
    return this.httpClient
      .put<any>(`${environment.apiUrl}/portals/${id}`, portal, { headers })
      .pipe(
        catchError(this.handleError)
      );
  }

  deletePortal(id: number): Observable<any> {
    const headers = new HttpHeaders(this.loginService.getAuthorizationHeader());
    return this.httpClient
      .delete<any>(`${environment.apiUrl}/portals/${id}`, { headers })
      .pipe(
        catchError(this.handleError)
      );
  }

  getDepartments(): Observable<any> {
    const headers = new HttpHeaders(this.loginService.getAuthorizationHeader());
    return this.httpClient
      .get<any>(`${environment.apiUrl}/businessdepartments`, { headers })
      .pipe(catchError(this.handleError));
  }

  getRoles(): Observable<any> {
    const headers = new HttpHeaders(this.loginService.getAuthorizationHeader());
    return this.httpClient
      .get<any>(`${environment.apiUrl}/users/roles`, { headers })
      .pipe(catchError(this.handleError));
  }

  updatePortalStatus(id: number, status: number): Observable<any> {
    const headers = new HttpHeaders(this.loginService.getAuthorizationHeader());
    return this.httpClient
      .put<any>(`${environment.apiUrl}/update/status/${id}`, { 
        ids: [id],
        status: status 
      }, { headers })
      .pipe(
        catchError(this.handleError)
      );
  }

  private handleError(error: any) {
    console.error('An error occurred:', error.message);
    return throwError(
      () => new Error('Something went wrong; please try again later.')
    );
  }
}
