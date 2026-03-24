import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, forkJoin } from 'rxjs';
import { BusinessUnitApiResponse, BusinessDepartmentApiResponse } from './organisation.model';
import { LoginService } from '@core/service/login.service';
import { environment } from 'environments/environment';

@Injectable({
  providedIn: 'root'
})
export class OrganisationService {
  private businessUnitsApiUrl = 'https://stage-gastcmsapi.medewerker.app/api/v1/businessunits';
  private businessDepartmentsApiUrl = 'https://stage-gastcmsapi.medewerker.app/api/v1/businessdepartments';

  constructor(private http: HttpClient, private loginService: LoginService) { }

  getBusinessUnits(): Observable<BusinessUnitApiResponse> {
    const headers = new HttpHeaders(this.loginService.getAuthorizationHeader());
    return this.http.get<BusinessUnitApiResponse>(this.businessUnitsApiUrl, { headers });
  }

  getBusinessDepartments(): Observable<BusinessDepartmentApiResponse> {
    const headers = new HttpHeaders(this.loginService.getAuthorizationHeader());
    return this.http.get<BusinessDepartmentApiResponse>(this.businessDepartmentsApiUrl, { headers });
  }

  getAllOrganisationData(): Observable<{businessUnits: BusinessUnitApiResponse, departments: BusinessDepartmentApiResponse}> {
    return forkJoin({
      businessUnits: this.getBusinessUnits(),
      departments: this.getBusinessDepartments()
    });
  }

  createBusinessUnit(payload: { business_unit_name: string; is_active: number; business_unit_description?: string }): Observable<any> {
    const headers = new HttpHeaders(this.loginService.getAuthorizationHeader());
    return this.http.post<any>(this.businessUnitsApiUrl, payload, { headers });
  }

  createDepartment(payload: { department_name: string; business_unit_id: number; is_active: number; department_description?: string }): Observable<any> {
    const headers = new HttpHeaders(this.loginService.getAuthorizationHeader());
    return this.http.post<any>(this.businessDepartmentsApiUrl, payload, { headers });
  }

  updateBusinessUnit(businessUnitId: number, payload: { business_unit_name: string; business_unit_description: string; is_active: number }): Observable<any> {
    const headers = new HttpHeaders(this.loginService.getAuthorizationHeader());
    const url = `${environment.apiUrl}/businessunits/${businessUnitId}`;
    return this.http.put<any>(url, payload, { headers });
  }

  getBusinessUnitById(businessUnitId: number): Observable<any> {
    const headers = new HttpHeaders(this.loginService.getAuthorizationHeader());
    const url = `${environment.apiUrl}/businessunits/${businessUnitId}`;
    return this.http.get<any>(url, { headers });
  }

  updateDepartment(departmentId: number, payload: { department_name: string; department_description: string; business_unit_id: number; is_active: number }): Observable<any> {
    const headers = new HttpHeaders(this.loginService.getAuthorizationHeader());
    const url = `${environment.apiUrl}/businessdepartments/${departmentId}`;
    return this.http.put<any>(url, payload, { headers });
  }

  getDepartmentById(departmentId: number): Observable<any> {
    const headers = new HttpHeaders(this.loginService.getAuthorizationHeader());
    const url = `${environment.apiUrl}/businessdepartments/${departmentId}`;
    return this.http.get<any>(url, { headers });
  }

  deleteBusinessUnit(businessUnitId: number): Observable<any> {
    const headers = new HttpHeaders(this.loginService.getAuthorizationHeader());
    const url = `${environment.apiUrl}/businessunits/${businessUnitId}`;
    return this.http.delete<any>(url, { headers });
  }

  deleteDepartment(departmentId: number): Observable<any> {
    const headers = new HttpHeaders(this.loginService.getAuthorizationHeader());
    const url = `${environment.apiUrl}/businessdepartments/${departmentId}`;
    return this.http.delete<any>(url, { headers });
  }
}
