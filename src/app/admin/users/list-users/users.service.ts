import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Users } from './users.model';
import { LoginService } from '@core/service/login.service';
import { environment } from 'environments/environment';
import { catchError } from 'rxjs/operators';
import { throwError } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class UsersService {
  private readonly users: Users[] = [
    {
      profileImage: '',
      firstName: 'test',
      lastName: 'android',
      email: 'test_android@emplex.app',
      bu: 'Test_Sunday_23June',
      dept: 'Test_Sunday_23June',
      roles: '',
      lastLoginDate: '26/07/2024',
      active: true
    },
    {
      profileImage: '',
      firstName: 'Manoj',
      lastName: 'Negi',
      email: 'ims.msnegi@gmail.com',
      bu: 'Management',
      dept: 'Parkmanagement',
      roles: 'BBQ officer',
      lastLoginDate: '06/02/2023',
      active: true
    },
    {
      profileImage: "data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' width='32' height='32' viewBox='0 0 32 32'%3e%3crect width='32' height='32' fill='%23ddd'/%3e%3ctext x='16' y='20' text-anchor='middle' fill='%23999' font-size='12' font-family='Arial'%3eJT%3c/text%3e%3c/svg%3e",
      firstName: 'Jerzy test',
      lastName: 'Smith@',
      email: 'test_jerzy@emplex.app',
      bu: 'Test_Sunday_23June',
      dept: 'Test_Sunday_23June',
      roles: 'management',
      lastLoginDate: '26/07/2024',
      active: true
    },
    {
      profileImage: "data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' width='32' height='32' viewBox='0 0 32 32'%3e%3crect width='32' height='32' fill='%23ddd'/%3e%3ctext x='16' y='20' text-anchor='middle' fill='%23999' font-size='12' font-family='Arial'%3eMV%3c/text%3e%3c/svg%3e",
      firstName: 'Michel',
      lastName: 'Vanniker',
      email: 'test_michel@emplex.app',
      bu: 'Test_Sunday_23June',
      dept: 'Test_Sunday_23June',
      roles: 'BBQ officer',
      lastLoginDate: '08/08/2025',
      active: true
    }
  ];

  constructor(
    private http: HttpClient,
    private loginService: LoginService
  ) { }

  getUsers(): Observable<Users[]> {
    return of(this.users);
  }

  getUsersFromAPI(status: number = 1, page: number = 0, limit: number = 25): Observable<any> {
    const headers = this.getHeaders();
    return this.http.get<any>(
      `${environment.apiUrl}/users?status=${status}&page=${page}&limit=${limit}`,
      { headers }
    ).pipe(catchError(this.handleError));
  }

  private getHeaders(): HttpHeaders {
    return new HttpHeaders(this.loginService.getAuthorizationHeader());
  }

  createUser(payload: {
    user_email_id: string;
    user_first_name: string;
    user_last_name: string;
    business_unit_id: number;
    department_id: number;
    country_id: number;
    company_id: number;
    is_active: number;
    user_role_id: number;
  }): Observable<any> {
    const headers = this.getHeaders();
    return this.http.post<any>(`${environment.apiUrl}/users`, payload, { headers })
      .pipe(catchError(this.handleError));
  }

  getBusinessUnits(): Observable<any> {
    const headers = this.getHeaders();
    return this.http.get<any>(`${environment.apiUrl}/businessunits`, { headers })
      .pipe(catchError(this.handleError));
  }

  getDepartments(): Observable<any> {
    const headers = this.getHeaders();
    return this.http.get<any>(`${environment.apiUrl}/businessdepartments`, { headers })
      .pipe(catchError(this.handleError));
  }

  getRoles(): Observable<any> {
    const headers = this.getHeaders();
    return this.http.get<any>(`${environment.apiUrl}/users/roles`, { headers })
      .pipe(catchError(this.handleError));
  }

  getCountries(): Observable<any> {
    const headers = this.getHeaders();
    return this.http.get<any>(`${environment.apiUrl}/countries`, { headers })
      .pipe(catchError(this.handleError));
  }

  getUserById(userId: number): Observable<any> {
    const headers = this.getHeaders();
    return this.http.get<any>(`${environment.apiUrl}/user/${userId}`, { headers })
      .pipe(catchError(this.handleError));
  }

  updateUser(userId: number, payload: {
    user_first_name: string;
    user_last_name: string;
    business_unit_id: number;
    department_id: number;
    country_id: number;
    company_id: number;
    is_active: number;
    user_id: number;
    user_role_id: number;
  }): Observable<any> {
    const headers = this.getHeaders();
    return this.http.put<any>(`${environment.apiUrl}/users/${userId}`, payload, { headers })
      .pipe(catchError(this.handleError));
  }

  deleteUser(userId: number): Observable<any> {
    const headers = this.getHeaders();
    return this.http.delete<any>(`${environment.apiUrl}/users/${userId}`, { headers })
      .pipe(catchError(this.handleError));
  }

  private handleError(error: any) {
    console.error('API Error:', error);
    return throwError(() => new Error('Something went wrong. Please try again later.'));
  }
}
