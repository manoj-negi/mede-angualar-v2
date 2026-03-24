import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { User } from '@core/models/interface';
import { of } from 'rxjs';
import { LocalStorageService } from '@shared/services';
import { map } from 'rxjs/operators';
import { Observable } from 'rxjs';
import { environment } from 'environments/environment';
import { JWT } from './JWT';
const jwt = new JWT();

@Injectable({
  providedIn: 'root',
})
export class LoginService {
  constructor(protected http: HttpClient, private store: LocalStorageService) {}
  
    login(email: string, password: string, access_code: string): Observable<any> {
  const payload = {
    email_id: email,
    password: password,
    access_code: access_code,
  };

  return this.http.post<any>(`${environment.apiUrl}/client/login`, payload).pipe(
    map((res: any) => {
      if (res.status_code === 200 && res.data?.access_token) {
        // Save token + user info in local storage
        this.store.set('access_token', res.data.access_token);

        // Create a user object with role = ADMIN
        const userWithRole = {
          ...res.data,
         roles: [
        {
          name: 'ADMIN',
          priority: 1,
        },
      ],
      permissions: ['canAdd', 'canDelete', 'canEdit', 'canRead'],
      avatar: 'admin.jpg',
        };

        // Save user in local storage
        this.store.set('currentUser', userWithRole);

        console.log("Login successful, token:", res.data.access_token);
        return {
          token: res.data.access_token,
          user: userWithRole,
        };
      }
      throw new Error(res.message || 'Login failed');
    })
  );
}
  getAccessToken(): string | null {
    return this.store.get('access_token') || null;
  }

  getAuthorizationHeader(): { [header: string]: string } {
  const token = this.getAccessToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

  refresh() {
    const user = Object.assign({}, this.store.get('currentUser'));

    const result = user
      ? { status: 200, body: jwt.generate(user) }
      : { status: 401, body: {} };

    return of(result);
  }

  logout() {
    this.store.clear();
    return of({ success: false });
  }

  user() {
    return this.http.get<User>('/user');
  }
}
