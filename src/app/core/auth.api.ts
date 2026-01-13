import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { LoginRequest, LoginResponse } from './auth.model';
import { User } from '../features/admin/users/users.model';

@Injectable({ providedIn: 'root' })
export class AuthApi {
  #http = inject(HttpClient);  

  login(
    payload: LoginRequest
  ) {
    return this.#http.post<LoginResponse>(
      `${environment.apiUrl}/auth/login`,
      payload
    );
  }

  me() {
    return this.#http.get<User>(
      `${environment.apiUrl}/me`
    );
  }
}