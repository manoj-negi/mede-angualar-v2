import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, of, throwError } from 'rxjs';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { catchError, map } from 'rxjs/operators';
import { environment } from 'environments/environment';
import { HttpHeaders, HttpParams } from '@angular/common/http';
import { Course, CourseResponse, KnowledgeArea, KnowledgeAreaResponse } from './learn.model';
import { LoginService } from '@core/service/login.service';

@Injectable({
  providedIn: 'root',
})
export class LearnService {
  constructor(
    private httpClient: HttpClient,
    private loginService: LoginService
  ) {}

  getAllCourses(): Observable<Course[]> {
    const headers = new HttpHeaders(this.loginService.getAuthorizationHeader());
    return this.httpClient
      .get<CourseResponse>(
        `${environment.apiUrl}/allLearningCoursesListing`,
        { headers }
      )
      .pipe(
        map((res: CourseResponse) => {
          if (res.status_code === 200 && res.data) {
            return res.data;
          }
          throw new Error(res.message || 'Failed to fetch courses');
        }),
        catchError(this.handleError)
      );
  }

  getLearningCourses(): Observable<any> {
    const headers = new HttpHeaders(this.loginService.getAuthorizationHeader());
    return this.httpClient
      .get<any>(
        `${environment.apiUrl}/learningcourses`,
        { headers }
      )
      .pipe(
        map((res: any) => {
          if (res.status_code === 200 && res.data) {
            return res.data;
          }
          throw new Error(res.message || 'Failed to fetch learning courses');
        }),
        catchError(this.handleError)
      );
  }

  getModulesForCourse(courseId: number): Observable<any> {
    const headers = new HttpHeaders(this.loginService.getAuthorizationHeader());
    return this.httpClient
      .get<any>(
        `${environment.apiUrl}/learningmodules?course_id=${courseId}`,
        { headers }
      )
      .pipe(
        map((res: any) => {
          console.log('Service response for modules:', res);
          if (res.status_code === 200 && res.data) {
            return res; // Return the full response, not just res.data
          }
          throw new Error(res.message || 'Failed to fetch modules');
        }),
        catchError(this.handleError)
      );
  }

  getAllLearningData(): Observable<any> {
    const headers = new HttpHeaders(this.loginService.getAuthorizationHeader());
    return this.httpClient
      .get<any>(
        `${environment.apiUrl}/all/learningdata`,
        { headers }
      )
      .pipe(
        map((res: any) => {
          console.log('All learning data response:', res);
          if (res.status_code === 200 && res.data) {
            return res.data;
          }
          throw new Error(res.message || 'Failed to fetch learning data');
        }),
        catchError(this.handleError)
      );
  }

  getPolls(): Observable<any> {
    const headers = new HttpHeaders(this.loginService.getAuthorizationHeader());
    return this.httpClient
      .get<any>(
        `${environment.apiUrl}/polls`,
        { headers }
      )
      .pipe(
        map((res: any) => {
          if (res.status_code === 200 && res.data) {
            return res.data;
          }
          throw new Error(res.message || 'Failed to fetch polls');
        }),
        catchError(this.handleError)
      );
  }

  getAllKnowledgeAreas(): Observable<KnowledgeArea[]> {
    const headers = new HttpHeaders(this.loginService.getAuthorizationHeader());
    return this.httpClient
      .get<KnowledgeAreaResponse>(
        `${environment.apiUrl}/knowledgeareas`,
        { headers }
      )
      .pipe(
        map((res: KnowledgeAreaResponse) => {
          if (res.status_code === 200 && res.data) {
            return res.data;
          }
          throw new Error(res.message || 'Failed to fetch knowledge areas');
        }),
        catchError(this.handleError)
      );
  }

  getDepartments(): Observable<any> {
    const headers = new HttpHeaders(this.loginService.getAuthorizationHeader());
    return this.httpClient
      .get<any>(`${environment.apiUrl}/businessdepartments`, { headers })
      .pipe(
        catchError(this.handleError)
      );
  }

  getRoles(): Observable<any> {
    const headers = new HttpHeaders(this.loginService.getAuthorizationHeader());
    return this.httpClient
      .get<any>(`${environment.apiUrl}/users/roles`, { headers })
      .pipe(
        catchError(this.handleError)
      );
  }

  createCourse(payload: any): Observable<any> {
    const headers = new HttpHeaders(this.loginService.getAuthorizationHeader());
    return this.httpClient
      .post<any>(
        `${environment.apiUrl}/learningcourses`,
        payload,
        { headers }
      )
      .pipe(
        map((res: any) => {
          if (res.status_code === 200) {
            return res;
          }
          throw new Error(res.message || 'Failed to create course');
        }),
        catchError(this.handleError)
      );
  }

  getCourseById(courseId: number): Observable<any> {
    const headers = new HttpHeaders(this.loginService.getAuthorizationHeader());
    return this.httpClient
      .get<any>(
        `${environment.apiUrl}/learningcourses/${courseId}`,
        { headers }
      )
      .pipe(
        map((res: any) => {
          console.log('getCourseById API response:', res);
          // Handle different response structures
          if (res.status_code === 200) {
            // If data exists, return it
            if (res.data) {
              return res.data;
            }
            // If the response itself is the data
            if (res.course_id || res.course_name) {
              return res;
            }
          }
          // If status_code is not 200 but we have data
          if (res.data) {
            return res.data;
          }
          throw new Error(res.message || 'Failed to fetch course');
        }),
        catchError((error) => {
          console.error('getCourseById error:', error);
          // If the endpoint doesn't exist, try getting from the list
          if (error.status === 404) {
            console.log('Single course endpoint not found, trying to get from list...');
            return this.getAllCourses().pipe(
              map((courses: any[]) => {
                const course = courses.find(c => c.course_id === courseId);
                if (course) {
                  return course;
                }
                throw new Error('Course not found in list');
              })
            );
          }
          return this.handleError(error);
        })
      );
  }

  updateCourse(courseId: number, payload: any): Observable<any> {
    const headers = new HttpHeaders(this.loginService.getAuthorizationHeader());
    return this.httpClient
      .put<any>(
        `${environment.apiUrl}/learningcourses/${courseId}`,
        payload,
        { headers }
      )
      .pipe(
        map((res: any) => {
          if (res.status_code === 200) {
            return res;
          }
          throw new Error(res.message || 'Failed to update course');
        }),
        catchError(this.handleError)
      );
  }

  createModule(payload: any): Observable<any> {
    const hasModuleImage = payload.module_image instanceof File;
    const hasBadgeImage = payload.badge_image instanceof File;
    const courseId = payload.course_id;

    if (courseId === undefined || courseId === null || courseId === '') {
      return throwError(() => new Error('Course ID is required to create a module.'));
    }

    const params = new HttpParams().set('course_id', String(courseId));

    if (hasModuleImage || hasBadgeImage) {
      // Use FormData when files are included
      const authHeaders = this.loginService.getAuthorizationHeader();
      let headers = new HttpHeaders();
      if (authHeaders['Authorization']) {
        headers = headers.set('Authorization', authHeaders['Authorization']);
      }

      const formData = new FormData();

      Object.keys(payload).forEach(key => {
        if (key === 'module_image' || key === 'badge_image') {
          return;
        }
        const value = payload[key];
        if (value !== undefined && value !== null) {
          formData.append(key, String(value));
        }
      });

      formData.append('course_id', String(courseId));

      if (hasModuleImage) {
        formData.append('module_image', payload.module_image);
      }
      if (hasBadgeImage) {
        formData.append('badge_image', payload.badge_image);
      }

      return this.httpClient
        .post<any>(
          `${environment.apiUrl}/learningmodules`,
          formData,
          { headers, params }
        )
        .pipe(
          map((res: any) => {
            if (res.status_code === 200) {
              return res;
            }
            throw new Error(res.message || 'Failed to create module');
          }),
          catchError(this.handleError)
        );
    }

    const headers = new HttpHeaders({
      ...this.loginService.getAuthorizationHeader(),
      'Content-Type': 'application/json'
    });

    const body = { ...payload };
    delete body.module_image;
    delete body.badge_image;

    return this.httpClient
      .post<any>(
        `${environment.apiUrl}/learningmodules`,
        body,
        { headers, params }
      )
      .pipe(
        map((res: any) => {
          if (res.status_code === 200) {
            return res;
          }
          throw new Error(res.message || 'Failed to create module');
        }),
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