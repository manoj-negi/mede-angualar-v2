import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, throwError } from 'rxjs';
import { HttpClient, HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { catchError, map } from 'rxjs/operators';
import { environment } from 'environments/environment';
import { Tag, TagResponse } from './tags.model';
import { LoginService } from '@core/service/login.service';

@Injectable({
  providedIn: 'root',
})
export class TagsService {
  dataChange: BehaviorSubject<Tag[]> = new BehaviorSubject<Tag[]>([]);
  dialogData!: Tag;

  constructor(
    private httpClient: HttpClient,
    private loginService: LoginService
  ) {}

  get data(): Tag[] {
    return this.dataChange.value;
  }

  getDialogData(): Tag {
    return this.dialogData;
  }

  getTags(): Observable<TagResponse> {
    const headers = new HttpHeaders(this.loginService.getAuthorizationHeader());
    return this.httpClient
      .get<TagResponse>(`${environment.apiUrl}/documents/tags`, { headers })
      .pipe(
        map((res: TagResponse) => {
          if (res.status_code === 200) {
            return res;
          }
          throw new Error(res.message || 'Failed to fetch tags');
        }),
        catchError(this.handleError)
      );
  }

  getTagById(id: string): Observable<any> {
    const headers = new HttpHeaders(this.loginService.getAuthorizationHeader());
    return this.httpClient
      .get<any>(`${environment.apiUrl}/documents/tags/${id}`, { headers })
      .pipe(catchError(this.handleError));
  }

  addTag(tag: Tag): Observable<any> {
    const headers = new HttpHeaders(this.loginService.getAuthorizationHeader());
    return this.httpClient
      .post<any>(`${environment.apiUrl}/documents/tags`, tag, { headers })
      .pipe(catchError(this.handleError));
  }

  updateTag(id: string, tag: any): Observable<any> {
    const headers = new HttpHeaders(this.loginService.getAuthorizationHeader());
    return this.httpClient
      .put<any>(`${environment.apiUrl}/documents/tags/${id}`, tag, { headers })
      .pipe(catchError(this.handleError));
  }

  deleteTag(id: string): Observable<any> {
    const headers = new HttpHeaders(this.loginService.getAuthorizationHeader());
    return this.httpClient
      .delete<any>(`${environment.apiUrl}/documents/tags/${id}`, { headers })
      .pipe(catchError(this.handleError));
  }

  uploadImage(formData: FormData): Observable<any> {
    const headers = new HttpHeaders(this.loginService.getAuthorizationHeader());
    return this.httpClient
      .post<any>(`${environment.apiUrl}/filesupload/document_tags`, formData, { headers })
      .pipe(catchError(this.handleError));
  }

  private handleError(error: HttpErrorResponse) {
    console.error('An error occurred:', error.message);
    return throwError(
      () => new Error('Something went wrong; please try again later.')
    );
  }
}
