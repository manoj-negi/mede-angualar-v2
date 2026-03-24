import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { 
  Expertise, 
  ExpertiseResponse, 
  Qualification, 
  QualificationResponse, 
  Certification, 
  CertificationResponse 
} from './profile.model';
import { LoginService } from '@core/service/login.service';

@Injectable({
  providedIn: 'root'
})
export class ProfileService {
  private apiUrl = 'https://stage-gastcmsapi.medewerker.app/api/v1';

  constructor(
    private http: HttpClient, 
    private loginService: LoginService
  ) {}

  private getHeaders(): HttpHeaders {
    return new HttpHeaders(this.loginService.getAuthorizationHeader());
  }

  getExpertise(): Observable<ExpertiseResponse> {
    const headers = this.getHeaders();
    return this.http.get<ExpertiseResponse>(`${this.apiUrl}/expertise`, { headers });
  }

  getQualifications(): Observable<QualificationResponse> {
    const headers = this.getHeaders();
    return this.http.get<QualificationResponse>(`${this.apiUrl}/qualifications`, { headers });
  }

  getCertifications(): Observable<CertificationResponse> {
    const headers = this.getHeaders();
    return this.http.get<CertificationResponse>(`${this.apiUrl}/certifications`, { headers });
  }

  addExpertise(payload: {
    expertise_name: string;
    expertise_description: string;
    is_active: number;
  }): Observable<any> {
    const headers = this.getHeaders();
    return this.http.post<any>(`${this.apiUrl}/expertise`, payload, { headers });
  }

  addQualification(payload: {
    qualification_name: string;
    qualification_description: string;
    is_active: number;
  }): Observable<any> {
    const headers = this.getHeaders();
    return this.http.post<any>(`${this.apiUrl}/qualifications`, payload, { headers });
  }

  addCertification(payload: {
    certificate_name: string;
    certificate_description: string;
    is_active: number;
  }): Observable<any> {
    const headers = this.getHeaders();
    return this.http.post<any>(`${this.apiUrl}/certifications`, payload, { headers });
  }

  updateExpertise(expertiseId: number, payload: {
    expertise_name: string;
    expertise_description: string;
    is_active: number;
  }): Observable<any> {
    const headers = this.getHeaders();
    return this.http.put<any>(`${this.apiUrl}/expertise/${expertiseId}`, payload, { headers });
  }

  getExpertiseById(expertiseId: number): Observable<any> {
    const headers = this.getHeaders();
    return this.http.get<any>(`${this.apiUrl}/expertise/${expertiseId}`, { headers });
  }

  updateQualification(qualificationId: number, payload: {
    qualification_name: string;
    qualification_description: string;
    is_active: number;
  }): Observable<any> {
    const headers = this.getHeaders();
    return this.http.put<any>(`${this.apiUrl}/qualifications/${qualificationId}`, payload, { headers });
  }

  getQualificationById(qualificationId: number): Observable<any> {
    const headers = this.getHeaders();
    return this.http.get<any>(`${this.apiUrl}/qualifications/${qualificationId}`, { headers });
  }

  updateCertification(certificationId: number, payload: {
    certificate_name: string;
    certificate_description: string;
    is_active: number;
  }): Observable<any> {
    const headers = this.getHeaders();
    return this.http.put<any>(`${this.apiUrl}/certifications/${certificationId}`, payload, { headers });
  }

  getCertificationById(certificationId: number): Observable<any> {
    const headers = this.getHeaders();
    return this.http.get<any>(`${this.apiUrl}/certifications/${certificationId}`, { headers });
  }

  deleteExpertise(expertiseId: number): Observable<any> {
    const headers = this.getHeaders();
    return this.http.delete<any>(`${this.apiUrl}/expertise/${expertiseId}`, { headers });
  }

  deleteQualification(qualificationId: number): Observable<any> {
    const headers = this.getHeaders();
    return this.http.delete<any>(`${this.apiUrl}/qualifications/${qualificationId}`, { headers });
  }

  deleteCertification(certificationId: number): Observable<any> {
    const headers = this.getHeaders();
    return this.http.delete<any>(`${this.apiUrl}/certifications/${certificationId}`, { headers });
  }
}

