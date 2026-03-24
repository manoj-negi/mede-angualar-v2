import { Injectable } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { catchError, map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { Prikbord, PrikbordResponse, PrikbordComment } from './prikbord.model';
import { LoginService } from '@core/service/login.service';

@Injectable({
  providedIn: 'root',
})
export class PrikbordService {
  constructor(
    private httpClient: HttpClient,
    private loginService: LoginService
  ) {}

  getAllPrikbords(page: number = 0, limit: number = 25): Observable<PrikbordResponse> {
    const headers = new HttpHeaders(this.loginService.getAuthorizationHeader());
    return this.httpClient
      .get<PrikbordResponse>(`${environment.apiUrl}/prikbord/messages/list?page=${page}&limit=${limit}`, { headers })
      .pipe(
        map((res: PrikbordResponse) => {
          if (res.status_code === 200) {
            return res;
          }
          throw new Error(res.message || 'Failed to fetch prikbord data');
        }),
        catchError(this.handleError)
      );
  }

  getPrikbordById(id: number): Observable<Prikbord> {
    const headers = new HttpHeaders(this.loginService.getAuthorizationHeader());
    return this.httpClient
      .get<Prikbord>(`${environment.apiUrl}/prikbord/messages/${id}`, { headers })
      .pipe(
        catchError(this.handleError)
      );
  }

  createPrikbord(prikbord: any): Observable<any> {
    const headers = new HttpHeaders(this.loginService.getAuthorizationHeader());
    return this.httpClient
      .post<any>(`${environment.apiUrl}/prikbord/messages`, prikbord, { headers })
      .pipe(
        catchError(this.handleError)
      );
  }

  updatePrikbord(id: number, prikbord: any): Observable<any> {
    const headers = new HttpHeaders(this.loginService.getAuthorizationHeader());
    return this.httpClient
      .put<any>(`${environment.apiUrl}/prikbord/messages/${id}`, prikbord, { headers })
      .pipe(
        catchError(this.handleError)
      );
  }

  deletePrikbord(id: number): Observable<any> {
    const headers = new HttpHeaders(this.loginService.getAuthorizationHeader());
    return this.httpClient
      .delete<any>(`${environment.apiUrl}/prikbord/delete/${id}`, { headers })
      .pipe(
        catchError(this.handleError)
      );
  }

  updatePrikbordStatus(id: number, status: number): Observable<any> {
    const headers = new HttpHeaders(this.loginService.getAuthorizationHeader());
    return this.httpClient
      .put<any>(`${environment.apiUrl}/prikbord/messages/${id}`, { status }, { headers })
      .pipe(
        catchError(this.handleError)
      );
  }

  updatePrikbordActive(id: number, isActive: number): Observable<any> {
    const headers = new HttpHeaders(this.loginService.getAuthorizationHeader());
    return this.httpClient
      .put<any>(`${environment.apiUrl}/prikbord/closenews/${id}`, { is_active: isActive }, { headers })
      .pipe(
        catchError(this.handleError)
      );
  }

  getPrikbordComments(id: number): Observable<PrikbordComment[]> {
    const headers = new HttpHeaders(this.loginService.getAuthorizationHeader());
    return this.httpClient
      .get<PrikbordComment[]>(`${environment.apiUrl}/prikbord/messages/${id}/comments`, { headers })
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
