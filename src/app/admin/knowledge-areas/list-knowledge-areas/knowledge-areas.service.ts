import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { KnowledgeAreaApiResponse } from './knowledge-areas.model';
import { LoginService } from '@core/service/login.service';
import { environment } from 'environments/environment';

@Injectable({
  providedIn: 'root'
})
export class KnowledgeAreasService {
  private apiUrl = 'https://stage-gastcmsapi.medewerker.app/api/v1/knowledgeareas';

  constructor(private http: HttpClient, private loginService: LoginService) { }

  getKnowledgeAreas(): Observable<KnowledgeAreaApiResponse> {
    const headers = new HttpHeaders(this.loginService.getAuthorizationHeader());

    return this.http.get<KnowledgeAreaApiResponse>(this.apiUrl, { headers });
  }

  uploadImage(formData: FormData): Observable<any> {
    const headers = new HttpHeaders(this.loginService.getAuthorizationHeader());
    return this.http.post<any>(`${environment.apiUrl}/filesupload/knowledge_area_n_categories`, formData, { headers });
  }

  addKnowledgeArea(payload: {
    knowledge_area_name: string;
    knowledge_area_description: string;
    knowledge_area_banner_icon: string;
    knowledge_area_icon: string;
    is_active: number;
    is_locked: number;
  }): Observable<any> {
    const headers = new HttpHeaders(this.loginService.getAuthorizationHeader());
    return this.http.post<any>(this.apiUrl, payload, { headers });
  }

  updateKnowledgeArea(knowledgeAreaId: number, payload: {
    knowledge_area_name: string;
    knowledge_area_description: string;
    knowledge_area_banner_icon: string;
    is_active: number;
    is_locked: number;
    sort_order: number;
  }): Observable<any> {
    const headers = new HttpHeaders(this.loginService.getAuthorizationHeader());
    const url = `${environment.apiUrl}/knowledgeareas/${knowledgeAreaId}`;
    return this.http.put<any>(url, payload, { headers });
  }

  getKnowledgeAreaById(knowledgeAreaId: number): Observable<any> {
    const headers = new HttpHeaders(this.loginService.getAuthorizationHeader());
    const url = `${environment.apiUrl}/knowledgeareas/${knowledgeAreaId}`;
    return this.http.get<any>(url, { headers });
  }

  deleteKnowledgeArea(knowledgeAreaId: number): Observable<any> {
    const headers = new HttpHeaders(this.loginService.getAuthorizationHeader());
    const url = `${environment.apiUrl}/knowledgeareas/${knowledgeAreaId}`;
    return this.http.delete<any>(url, { headers });
  }
}
