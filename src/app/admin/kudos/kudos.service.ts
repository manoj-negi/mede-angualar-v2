import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, throwError } from 'rxjs';
import { HttpClient, HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { catchError, map } from 'rxjs/operators';
import { environment } from 'environments/environment';
import { Kudo, KudoResponse } from './kudos.model';
import { LoginService } from '@core/service/login.service';

@Injectable({
  providedIn: 'root',
})
export class KudosService {
  dataChange: BehaviorSubject<Kudo[]> = new BehaviorSubject<Kudo[]>([]);
  dialogData!: Kudo;

  constructor(
    private httpClient: HttpClient,
    private loginService: LoginService
  ) {}

  get data(): Kudo[] {
    return this.dataChange.value;
  }

  getDialogData(): Kudo {
    return this.dialogData;
  }

  getKudos(): Observable<KudoResponse> {
    const headers = new HttpHeaders(this.loginService.getAuthorizationHeader());
    return this.httpClient
      .get<KudoResponse>(`${environment.apiUrl}/kudos`, { headers })
      .pipe(
        map((res: KudoResponse) => {
          if (res.status_code === 200) {
            return res;
          }
          throw new Error(res.message || 'Failed to fetch kudos');
        }),
        catchError(this.handleError)
      );
  }

  getKudoById(id: string): Observable<any> {
    const headers = new HttpHeaders(this.loginService.getAuthorizationHeader());
    return this.httpClient
      .get<any>(`${environment.apiUrl}/kudos/${id}`, { headers })
      .pipe(catchError(this.handleError));
  }

  addKudo(kudo: Kudo): Observable<any> {
    const headers = new HttpHeaders(this.loginService.getAuthorizationHeader());
    return this.httpClient
      .post<any>(`${environment.apiUrl}/kudos`, kudo, { headers })
      .pipe(catchError(this.handleError));
  }

  updateKudo(id: string, kudo: any): Observable<any> {
    const headers = new HttpHeaders(this.loginService.getAuthorizationHeader());
    return this.httpClient
      .put<any>(`${environment.apiUrl}/kudos/${id}`, kudo, { headers })
      .pipe(catchError(this.handleError));
  }

  deleteKudo(id: string): Observable<any> {
    const headers = new HttpHeaders(this.loginService.getAuthorizationHeader());
    return this.httpClient
      .delete<any>(`${environment.apiUrl}/kudos/${id}`, { headers })
      .pipe(catchError(this.handleError));
  }

  uploadImage(formData: FormData): Observable<any> {
    const authHeaders = this.loginService.getAuthorizationHeader();
    let headers = new HttpHeaders();
    if (authHeaders['Authorization']) {
      headers = headers.set('Authorization', authHeaders['Authorization']);
    }
    return this.httpClient.post<any>(`${environment.apiUrl}/filesupload/kudos`, formData, { headers });
  }

  private handleError(error: HttpErrorResponse) {
    console.error('An error occurred:', error.message);
    return throwError(
      () => new Error('Something went wrong; please try again later.')
    );
  }
}
