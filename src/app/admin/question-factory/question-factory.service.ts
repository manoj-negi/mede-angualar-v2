import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, of, throwError } from 'rxjs';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { catchError, map } from 'rxjs/operators';
import { environment } from 'environments/environment';
import { HttpHeaders } from '@angular/common/http';
import { Question, QuestionResponse } from './question-factory.model';
import { LoginService } from '@core/service/login.service';

@Injectable({
  providedIn: 'root',
})
export class QuestionFactoryService {
  dataChange: BehaviorSubject<Question[]> = new BehaviorSubject<Question[]>([]);

  dialogData!: Question;

  constructor(
    private httpClient: HttpClient,
    private loginService: LoginService
  ) {}

  get data(): Question[] {
    return this.dataChange.value;
  }

  getDialogData(): Question {
    return this.dialogData;
  }

  getQuestions(status: number): Observable<QuestionResponse> {
    const headers = new HttpHeaders(this.loginService.getAuthorizationHeader());
    const url = `https://stage-gastcmsapi.medewerker.app/api/v1/questions?question_mode=2&status=${status}`;
    console.log('Requesting URL:', url);
    return this.httpClient
      .get<QuestionResponse>(
        url,
        { headers }
      )
      .pipe(
        map((res: QuestionResponse) => {
          if (res.status_code === 200) {
            return res;
          }
          throw new Error(res.message || 'Failed to fetch questions');
        }),
        catchError(this.handleError)
      );
  }

  deleteQuestion(id: number): Observable<any> {
    const headers = new HttpHeaders(this.loginService.getAuthorizationHeader());
    return this.httpClient
      .delete<any>(`${environment.apiUrl}/questions/${id}`, { headers })
      .pipe(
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