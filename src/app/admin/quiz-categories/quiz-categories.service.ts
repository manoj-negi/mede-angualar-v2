import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, throwError } from 'rxjs';
import { HttpClient, HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { catchError, map } from 'rxjs/operators';
import { environment } from 'environments/environment';
import { QuizCategory, QuizCategoryResponse } from './quiz-categories.model';
import { LoginService } from '@core/service/login.service';
import { KnowledgeAreaApiResponse } from '../knowledge-areas/list-knowledge-areas/knowledge-areas.model';

@Injectable({
  providedIn: 'root',
})
export class QuizCategoriesService {
  dataChange: BehaviorSubject<QuizCategory[]> = new BehaviorSubject<QuizCategory[]>([]);
  dialogData!: QuizCategory;

  constructor(
    private httpClient: HttpClient,
    private loginService: LoginService
  ) {}

  get data(): QuizCategory[] {
    return this.dataChange.value;
  }

  getDialogData(): QuizCategory {
    return this.dialogData;
  }

  getQuizCategories(): Observable<QuizCategoryResponse> {
    const headers = new HttpHeaders(this.loginService.getAuthorizationHeader());
    return this.httpClient
      .get<QuizCategoryResponse>(`${environment.apiUrl}/categories`, { headers })
      .pipe(
        map((res: QuizCategoryResponse) => {
          if (res.status_code === 200) {
            return res;
          }
          throw new Error(res.message || 'Failed to fetch quiz categories');
        }),
        catchError(this.handleError)
      );
  }

  getQuizCategoryById(id: string): Observable<any> {
    const headers = new HttpHeaders(this.loginService.getAuthorizationHeader());
    return this.httpClient
      .get<any>(`${environment.apiUrl}/categories/${id}`, { headers })
      .pipe(catchError(this.handleError));
  }

  addQuizCategory(quizCategory: QuizCategory): Observable<any> {
    const headers = new HttpHeaders(this.loginService.getAuthorizationHeader());
    return this.httpClient
      .post<any>(`${environment.apiUrl}/categories`, quizCategory, { headers })
      .pipe(catchError(this.handleError));
  }

  updateQuizCategory(id: string, quizCategory: any): Observable<any> {
    const headers = new HttpHeaders(this.loginService.getAuthorizationHeader());
    return this.httpClient
      .put<any>(`${environment.apiUrl}/categories/${id}`, quizCategory, { headers })
      .pipe(catchError(this.handleError));
  }

  deleteQuizCategory(id: string): Observable<any> {
    const headers = new HttpHeaders(this.loginService.getAuthorizationHeader());
    return this.httpClient
      .delete<any>(`${environment.apiUrl}/categories/${id}`, { headers })
      .pipe(catchError(this.handleError));
  }

  getKnowledgeAreas(): Observable<KnowledgeAreaApiResponse> {
    const headers = new HttpHeaders(this.loginService.getAuthorizationHeader());
    return this.httpClient
      .get<KnowledgeAreaApiResponse>(`${environment.apiUrl}/knowledgeareas`, { headers })
      .pipe(
        map((res: KnowledgeAreaApiResponse) => {
          if (res.status_code === 200) {
            return res;
          }
          throw new Error(res.message || 'Failed to fetch knowledge areas');
        }),
        catchError(this.handleError)
      );
  }

  uploadImage(formData: FormData): Observable<any> {
    const headers = new HttpHeaders(this.loginService.getAuthorizationHeader());
    return this.httpClient
      .post<any>(`${environment.apiUrl}/filesupload/knowledge_area_n_categories`, formData, { headers })
      .pipe(catchError(this.handleError));
  }

  private handleError(error: HttpErrorResponse) {
    console.error('An error occurred:', error.message);
    return throwError(
      () => new Error('Something went wrong; please try again later.')
    );
  }
}
