import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, of, throwError } from 'rxjs';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { catchError, map } from 'rxjs/operators';
import { environment } from 'environments/environment';
import { HttpHeaders } from '@angular/common/http';
import { News, NewsResponse } from './news.model';
import { LoginService } from '@core/service/login.service';

@Injectable({
  providedIn: 'root',
})
export class NewsService {
  dataChange: BehaviorSubject<News[]> = new BehaviorSubject<News[]>([]);

  dialogData!: News;

  constructor(
    private httpClient: HttpClient,
    private loginService: LoginService
  ) { }

  get data(): News[] {
    return this.dataChange.value;
  }

  getDialogData(): News {
    return this.dialogData;
  }

  getNews(page: number = 0, limit: number = 25): Observable<NewsResponse> {
    const headers = new HttpHeaders(this.loginService.getAuthorizationHeader());
    return this.httpClient
      .get<NewsResponse>(
        `${environment.apiUrl}/newsandideas/read?content_type=1&page=${page}&limit=${limit}`,
        { headers }
      )
      .pipe(
        map((res: NewsResponse) => {
          if (res.status_code === 200) {
            return res;
          }
          throw new Error(res.message || 'Failed to fetch news');
        }),
        catchError(this.handleError)
      );
  }

  getNewsById(id: string): Observable<any> {
    const headers = new HttpHeaders(this.loginService.getAuthorizationHeader());
    return this.httpClient
      .get<any>(`${environment.apiUrl}/news/${id}`, { headers })
      .pipe(catchError(this.handleError));
  }


  addNews(news: any): Observable<any> {
    const headers = new HttpHeaders(this.loginService.getAuthorizationHeader());
    return this.httpClient
      .post<any>(`${environment.apiUrl}/news`, news, { headers })
      .pipe(catchError(this.handleError));
  }

  updateNews(id: string, news: any): Observable<any> {
    const headers = new HttpHeaders(this.loginService.getAuthorizationHeader());
    return this.httpClient
      .put<any>(`${environment.apiUrl}/news/${id}`, news, { headers })
      .pipe(catchError(this.handleError));
  }

  deleteNews(id: string): Observable<News> {
    const headers = new HttpHeaders(this.loginService.getAuthorizationHeader());
    return this.httpClient
      .delete<News>(`${environment.apiUrl}/news/${id}`, { headers })
      .pipe(catchError(this.handleError));
  }

  getRoles(): Observable<any> {
    const headers = new HttpHeaders(this.loginService.getAuthorizationHeader());
    return this.httpClient
      .get<any>(`${environment.apiUrl}/users/roles`, { headers })
      .pipe(catchError(this.handleError));
  }

  getDepartments(): Observable<any> {
    const headers = new HttpHeaders(this.loginService.getAuthorizationHeader());
    return this.httpClient
      .get<any>(`${environment.apiUrl}/businessdepartments`, { headers })
      .pipe(catchError(this.handleError));
  }

  uploadImage(formData: FormData): Observable<any> {
    const headers = new HttpHeaders(this.loginService.getAuthorizationHeader());
    return this.httpClient
      .post<any>(`${environment.apiUrl}/filesupload/news`, formData, { headers })
      .pipe(catchError(this.handleError));
  }

  uploadFile(formData: FormData): Observable<any> {
    const headers = new HttpHeaders(this.loginService.getAuthorizationHeader());
    return this.httpClient
      .post<any>(`${environment.apiUrl}/filesupload/news`, formData, { headers })
      .pipe(catchError(this.handleError));
  }

  private handleError(error: HttpErrorResponse) {
    console.error('An error occurred:', error.message);
    return throwError(
      () => new Error('Something went wrong; please try again later.')
    );
  }

}
