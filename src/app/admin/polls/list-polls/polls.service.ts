import { Injectable } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { catchError, map } from 'rxjs/operators';
import { environment } from '../../../../environments/environment';
import { Polls, PollsResponse } from './polls.model';
import { LoginService } from '@core/service/login.service';
import { LanguageService } from '@core/service/language.service';

@Injectable({
  providedIn: 'root',
})
export class PollsService {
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

  getAllPolls(): Observable<Polls[]> {
    const headers = new HttpHeaders(this.loginService.getAuthorizationHeader());
    return this.httpClient
      .get<PollsResponse>(`${environment.apiUrl}/polls`, { headers })
      .pipe(
        map((res: PollsResponse) => {
          if (res.status_code === 200 && res.data) {
            return res.data.map((poll: any) => ({
              ...poll,
              id: poll.poll_id || poll.id, // Map poll_id to id for consistency
              poll_type_display: this.getPollTypeDisplay(poll.poll_type),
              votes_count: poll.votes_count || 0,
              roles_count: poll.user_roles ? poll.user_roles.length : 0,
              departments_count: poll.departments ? poll.departments.length : 0
            }));
          }
          throw new Error(res.message || 'Failed to fetch polls data');
        }),
        catchError(this.handleError)
      );
  }

  getPollById(id: number): Observable<Polls> {
    const headers = new HttpHeaders(this.loginService.getAuthorizationHeader());
    return this.httpClient
      .get<Polls>(`${environment.apiUrl}/polls/${id}`, { headers })
      .pipe(
        catchError(this.handleError)
      );
  }

  createPoll(poll: any): Observable<any> {
    const headers = new HttpHeaders(this.loginService.getAuthorizationHeader());
    return this.httpClient
      .post<any>(`${environment.apiUrl}/polls`, poll, { headers })
      .pipe(
        catchError(this.handleError)
      );
  }

  updatePoll(id: number, poll: any): Observable<any> {
    const headers = this.buildHeaders();
    const lang = headers.get('Accept-Language') || 'en';
    const body = { ...poll, language: lang };
    return this.httpClient
      .put<any>(`${environment.apiUrl}/polls/${id}`, body, { headers })
      .pipe(
        catchError(this.handleError)
      );
  }

  deletePoll(id: number): Observable<any> {
    const headers = new HttpHeaders(this.loginService.getAuthorizationHeader());
    return this.httpClient
      .delete<any>(`${environment.apiUrl}/polls/${id}`, { headers })
      .pipe(
        catchError(this.handleError)
      );
  }
  
    // --- RENAMED and UPDATED to use the new status-specific endpoint ---
    updatePollStatus(pollId: number, status: number): Observable<any> {
      const headers = new HttpHeaders(this.loginService.getAuthorizationHeader());
      // This now calls the new endpoint: .../polls/status/{id}
      return this.httpClient
        .put<any>(`${environment.apiUrl}/polls/status/${pollId}`, { is_active: status }, { headers })
        .pipe(
          catchError(this.handleError)
        );
    }

  getPollInfo(id: number): Observable<any> {
    const headers = new HttpHeaders(this.loginService.getAuthorizationHeader());
    return this.httpClient
      .get<any>(`${environment.apiUrl}/polls/${id}/info`, { headers })
      .pipe(
        catchError(this.handleError)
      );
  }

  private getPollTypeDisplay(pollType: string): string {
    switch (pollType) {
      case 'single_choice':
        return 'Single Choice';
      case 'multiple_choice':
        return 'Multiple Choice';
      case 'rating':
        return 'Rating';
      default:
        return pollType || 'N/A';
    }
  }
// department 
  getDepartments(): Observable<any> {
    const headers = new HttpHeaders(this.loginService.getAuthorizationHeader());
    return this.httpClient
      .get<any>(`${environment.apiUrl}/businessdepartments`, { headers })
      .pipe(catchError(this.handleError));
  }
  // Roles 
 getRoles(): Observable<any> {
    const headers = new HttpHeaders(this.loginService.getAuthorizationHeader());
    return this.httpClient
      .get<any>(`${environment.apiUrl}/users/roles`, { headers })
      .pipe(catchError(this.handleError));
  }

  private handleError(error: any) {
    console.error('An error occurred:', error.message);
    return throwError(
      () => new Error('Something went wrong; please try again later.')
    );
  }
}