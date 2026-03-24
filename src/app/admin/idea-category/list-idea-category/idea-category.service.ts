import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { IdeaCategoryApiResponse } from './idea-category.model';
import { LoginService } from '@core/service/login.service';
import { environment } from 'environments/environment';

@Injectable({
  providedIn: 'root'
})
export class IdeaCategoryService {
  private apiUrl = 'https://stage-gastcmsapi.medewerker.app/api/v1/ideasgenerator/ideascategory';

  constructor(private http: HttpClient, private loginService: LoginService) { }

  getIdeaCategories(): Observable<IdeaCategoryApiResponse> {
    const headers = new HttpHeaders(this.loginService.getAuthorizationHeader());

    return this.http.get<IdeaCategoryApiResponse>(this.apiUrl, { headers });
  }

  addIdeaCategory(payload: { idea_category_name: string; idea_category_image: string; is_active: number }): Observable<any> {
    const headers = new HttpHeaders(this.loginService.getAuthorizationHeader());
    return this.http.post<any>(this.apiUrl, payload, { headers });
  }

  updateIdeaCategory(ideaCategoryId: number, payload: { idea_category_name: string; is_active: number }): Observable<any> {
    const headers = new HttpHeaders(this.loginService.getAuthorizationHeader());
    const url = `${environment.apiUrl}/ideasgenerator/ideascategory/${ideaCategoryId}`;
    return this.http.put<any>(url, payload, { headers });
  }

  getIdeaCategoryById(ideaCategoryId: number): Observable<any> {
    const headers = new HttpHeaders(this.loginService.getAuthorizationHeader());
    const url = `${environment.apiUrl}/ideasgenerator/ideascategory/${ideaCategoryId}`;
    return this.http.get<any>(url, { headers });
  }

  deleteIdeaCategory(ideaCategoryId: number): Observable<any> {
    const headers = new HttpHeaders(this.loginService.getAuthorizationHeader());
    const url = `${environment.apiUrl}/ideasgenerator/ideascategory/${ideaCategoryId}`;
    return this.http.delete<any>(url, { headers });
  }
}
