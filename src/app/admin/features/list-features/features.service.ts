import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ApiResponse } from './features.model';
import { LoginService } from '@core/service/login.service';
import { environment } from 'environments/environment';

@Injectable({
  providedIn: 'root'
})
export class FeaturesService {
  private apiUrl = 'https://stage-gastcmsapi.medewerker.app/api/v1/companies/appLists?language=en';

  constructor(private http: HttpClient, private loginService: LoginService) { }

  getFeatures(): Observable<ApiResponse> {
    const headers = new HttpHeaders(this.loginService.getAuthorizationHeader());

    return this.http.get<ApiResponse>(this.apiUrl, { headers });
  }

  getFeatureById(appId: number): Observable<any> {
    const headers = new HttpHeaders(this.loginService.getAuthorizationHeader());
    const url = `${environment.apiUrl}/clientapps/${appId}`;
    
    return this.http.get<any>(url, { headers });
  }

  updateFeatures(payload: { app_features: any[], language_id: number }): Observable<any> {
    const headers = new HttpHeaders(this.loginService.getAuthorizationHeader());
    const url = `${environment.apiUrl}/companies/updateFeatures`;
    
    return this.http.put<any>(url, payload, { headers });
  }

  uploadImage(formData: FormData): Observable<any> {
    // For FormData, we only need Authorization header, not Content-Type
    // The browser will set Content-Type with boundary automatically
    const authHeaders = this.loginService.getAuthorizationHeader();
    let headers = new HttpHeaders();
    if (authHeaders['Authorization']) {
      headers = headers.set('Authorization', authHeaders['Authorization']);
    }
    return this.http.post<any>(`${environment.apiUrl}/filesupload/apps`, formData, { headers });
  }
}
