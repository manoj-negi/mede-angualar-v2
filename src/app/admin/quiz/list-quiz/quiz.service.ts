import { Injectable } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { catchError, map } from 'rxjs/operators';
import { environment } from '../../../../environments/environment';
import { Quiz, QuizResponse } from './quiz.model';
import { LoginService } from '@core/service/login.service';
import { LanguageService } from '@core/service/language.service';

@Injectable({
  providedIn: 'root',
})
export class QuizService {
  constructor(
    private httpClient: HttpClient,
    private loginService: LoginService,
    private languageService: LanguageService
  ) {}

  private buildHeaders(): HttpHeaders {
    const auth = this.loginService.getAuthorizationHeader();
    const lang = localStorage.getItem('lang') || this.languageService.translate.currentLang || 'en';
    return new HttpHeaders({ ...auth, 'Accept-Language': lang });
  }

  getAllQuizzes(): Observable<Quiz[]> {
    const headers = this.buildHeaders();
    return this.httpClient
      .get<QuizResponse>(`${environment.apiUrl}/questions`, { headers })
      .pipe(
        map((res: QuizResponse) => {
          if (res.status_code === 200 && res.data) {
            return res.data.map((quiz: any) => ({
              ...quiz,
              // Normalize id for UI actions (delete/edit)
              id: quiz.id ?? quiz.question_id ?? quiz.quiz_id,
              question_type_display: this.getQuestionTypeDisplay(quiz.question_type)
            }));
          }
          throw new Error(res.message || 'Failed to fetch quiz data');
        }),
        catchError(this.handleError)
      );
  }

  getQuizById(id: number): Observable<Quiz> {
    const headers = this.buildHeaders();
    return this.httpClient
      .get<Quiz>(`${environment.apiUrl}/questions/${id}`, { headers })
      .pipe(
        catchError(this.handleError)
      );
  }

  createQuiz(quiz: any): Observable<any> {
    const headers = this.buildHeaders();
    const lang = headers.get('Accept-Language') || 'en';
    const body = { ...quiz, language: lang };
    return this.httpClient
      .post<any>(`${environment.apiUrl}/questions`, body, { headers })
      .pipe(
        catchError(this.handleError)
      );
  }

  updateQuiz(id: number, quiz: any): Observable<any> {
    const headers = this.buildHeaders();
    const lang = headers.get('Accept-Language') || 'en';
    const body = { ...quiz, language: lang };
    return this.httpClient
      .put<any>(`${environment.apiUrl}/questions/${id}`, body, { headers })
      .pipe(
        catchError(this.handleError)
      );
  }

  deleteQuestion(id: number): Observable<any> {
    const headers = this.buildHeaders();
    return this.httpClient
      .delete<any>(`${environment.apiUrl}/questions/${id}`, { headers })
      .pipe(
        catchError(this.handleError)
      );
  }

  updateQuestionStatus(id: number, status: number): Observable<any> {
    const headers = this.buildHeaders();
    const body = { question_id: [id], is_active: status } as any;
    return this.httpClient
      .put<any>(`${environment.apiUrl}/questions/status/update`, body, { headers })
      .pipe(
        catchError(this.handleError)
      );
  }

  private getQuestionTypeDisplay(questionType: string): string {
    switch (questionType) {
      case 'single_choice':
        return 'Single Choice';
      case 'multiple_choice':
        return 'Multiple Choice';
      case 'true_false':
        return 'True/False';
      case 'fill_blank':
        return 'Fill in the Blank';
      default:
        return questionType || 'N/A';
    }
  }

  // uploadImage

  uploadImage(formData: FormData): Observable<any> {
    const headers = new HttpHeaders(this.loginService.getAuthorizationHeader());
    return this.httpClient
      .post<any>(`${environment.apiUrl}/filesupload/quiz_questions`, formData, { headers })
      .pipe(catchError(this.handleError));
  }

  getKnowledgeAreas(): Observable<any> {
    const headers = new HttpHeaders(this.loginService.getAuthorizationHeader());
    return this.httpClient
      .get<any>(`${environment.apiUrl}/knowledgeareas`, { headers })
      .pipe(catchError(this.handleError));
  }

  private handleError(error: any) {
    console.error('An error occurred:', error.message);
    return throwError(
      () => new Error('Something went wrong; please try again later.')
    );
  }
}
