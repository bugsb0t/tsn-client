import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { AdminUser } from './users.model';
import { environment } from '../../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class UsersApi {
  #http = inject( HttpClient);

  getUsers() {
    return this.#http.get<AdminUser[]>(
      `${environment.apiUrl}/admin/users`
    );
  }

  createUser(dto: {
    accountNumber: string;
    password: string;
    fullName: string;
    address: string | null;
    email: string | null;
    phone: string | null;
  }) {
    return this.#http.post(
      `${environment.apiUrl}/admin/users`,
      dto
    );
  }  

  updateUser(id: string, dto: {
    fullName: string;
    address: string | null;
    email: string | null;
    phone: string | null;
    isActive: boolean;
  }) {
    return this.#http.patch(
      `${environment.apiUrl}/admin/users/${id}`,
      dto
    );
  }  
}