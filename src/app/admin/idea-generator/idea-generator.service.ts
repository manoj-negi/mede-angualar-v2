import { Injectable } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { catchError, map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { IdeaGenerator, IdeaGeneratorResponse, IdeaComment } from './idea-generator.model';
import { LoginService } from '@core/service/login.service';

@Injectable({
  providedIn: 'root',
})
export class IdeaGeneratorService {
  constructor(
    private httpClient: HttpClient,
    private loginService: LoginService
  ) {}

  getIdeaGeneratorData(page: number = 0, limit: number = 25): Observable<IdeaGenerator[]> {
    const headers = new HttpHeaders(this.loginService.getAuthorizationHeader());
    return this.httpClient
      .get<IdeaGeneratorResponse>(
        `${environment.apiUrl}/newsandideas/read?content_type=2&page=${page}&limit=${limit}`,
        { headers }
      )
      .pipe(
        map((res: IdeaGeneratorResponse) => {
          if (res.status_code === 200 && res.data) {
            return res.data;
          }
          throw new Error(res.message || 'Failed to fetch idea data');
        }),
        catchError(this.handleError)
      );
  }

  getIdeaById(id: number): Observable<IdeaGenerator> {
    const headers = new HttpHeaders(this.loginService.getAuthorizationHeader());
    return this.httpClient
      .get<IdeaGenerator>(
        `${environment.apiUrl}/newsandideas/read/${id}?content_type=2`,
        { headers }
      )
      .pipe(
        catchError(this.handleError)
      );
  }

  createIdea(idea: any): Observable<any> {
    const headers = new HttpHeaders(this.loginService.getAuthorizationHeader());
    return this.httpClient
      .post<any>(
        `${environment.apiUrl}/newsandideas/create`,
        { ...idea, content_type: 2 },
        { headers }
      )
      .pipe(
        catchError(this.handleError)
      );
  }

  updateIdea(id: number, idea: any): Observable<any> {
    const headers = new HttpHeaders(this.loginService.getAuthorizationHeader());
    return this.httpClient
      .put<any>(
        `${environment.apiUrl}/newsandideas/update/${id}`,
        { ...idea, content_type: 2 },
        { headers }
      )
      .pipe(
        catchError(this.handleError)
      );
  }

  deleteIdea(id: number): Observable<any> {
    const headers = new HttpHeaders(this.loginService.getAuthorizationHeader());
    return this.httpClient
      .delete<any>(
        `${environment.apiUrl}/ideasgenerator/${id}`,
        { headers }
      )
      .pipe(
        catchError(this.handleError)
      );
  }

  updateIdeaStatus(id: number, status: number): Observable<any> {
    const headers = new HttpHeaders(this.loginService.getAuthorizationHeader());
    return this.httpClient
      .put<any>(
        `${environment.apiUrl}/newsandideas/update/${id}`,
        { status: status, content_type: 2 },
        { headers }
      )
      .pipe(
        catchError(this.handleError)
      );
  }

  updateIdeaActive(id: number, active: number): Observable<any> {
    const headers = new HttpHeaders(this.loginService.getAuthorizationHeader());
    return this.httpClient
      .put<any>(
        `${environment.apiUrl}/ideasgenerator/status/${id}`,
        { 
          is_active: active 
        },
        { headers }
      )
      .pipe(
        catchError(this.handleError)
      );
  }

  getIdeaComments(id: number): Observable<IdeaComment[]> {
    const headers = new HttpHeaders(this.loginService.getAuthorizationHeader());
    return this.httpClient
      .get<IdeaComment[]>(
        `${environment.apiUrl}/newsandideas/comments/${id}?content_type=2`,
        { headers }
      )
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
