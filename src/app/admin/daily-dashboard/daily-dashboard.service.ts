import { Injectable } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { catchError, map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { DashboardResort, DashboardResortResponse } from './daily-dashboard.model';
import { LoginService } from '@core/service/login.service';

@Injectable({
  providedIn: 'root',
})
export class DailyDashboardService {
  constructor(
    private httpClient: HttpClient,
    private loginService: LoginService
  ) {}

  getAllDashboards(): Observable<DashboardResort[]> {
    const headers = new HttpHeaders(this.loginService.getAuthorizationHeader());
    return this.httpClient
      .get<DashboardResortResponse>(`${environment.apiUrl}/dashboards/resort/guests/`, { headers })
      .pipe(
        map((res: DashboardResortResponse) => {
          if (res.status_code === 200 && res.data) {
            return res.data;
          }
          throw new Error(res.message || 'Failed to fetch dashboard data');
        }),
        catchError(this.handleError)
      );
  }

  getDashboardById(id: number): Observable<DashboardResort> {
    const headers = new HttpHeaders(this.loginService.getAuthorizationHeader());
    return this.httpClient
      .get<DashboardResort>(`${environment.apiUrl}/dashboards/resort/guests/${id}`, { headers })
      .pipe(
        catchError(this.handleError)
      );
  }

  createDashboard(data: any): Observable<any> {
    const headers = new HttpHeaders(this.loginService.getAuthorizationHeader());
    return this.httpClient
      .post<any>(`${environment.apiUrl}/dashboards/resort/guests/`, data, { headers })
      .pipe(
        catchError(this.handleError)
      );
  }

  updateDashboard(id: number, data: any): Observable<any> {
    const headers = new HttpHeaders(this.loginService.getAuthorizationHeader());
    return this.httpClient
      .put<any>(`${environment.apiUrl}/dashboards/resort/guests/${id}`, data, { headers })
      .pipe(
        catchError(this.handleError)
      );
  }

  deleteDashboard(id: number): Observable<any> {
    const headers = new HttpHeaders(this.loginService.getAuthorizationHeader());
    return this.httpClient
      .delete<any>(`${environment.apiUrl}/dashboards/resort/guests/${id}`, { headers })
      .pipe(
        catchError(this.handleError)
      );
  }

  uploadDashboardFile(formData: FormData): Observable<any> {
    const headers = new HttpHeaders(this.loginService.getAuthorizationHeader());
    return this.httpClient
      .post<any>(`${environment.apiUrl}/dashboards/resort/guests/upload`, formData, { headers })
      .pipe(
        catchError(this.handleError)
      );
  }

  getCountries(): Observable<any> {
    const headers = new HttpHeaders(this.loginService.getAuthorizationHeader());
    return this.httpClient
      .get<any>(`${environment.apiUrl}/countries`, { headers })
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
