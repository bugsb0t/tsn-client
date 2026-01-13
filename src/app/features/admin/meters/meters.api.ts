import { inject, Injectable, } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../environments/environment';
import { Meter, MeterServiceType } from './meters.model';

@Injectable({ providedIn: 'root' })
export class MetersApi {
  #http = inject(HttpClient);

  getMeters(params?: {
    userId?: string;
    active?: boolean;
  }) {
    return this.#http.get<Meter[]>(
      `${environment.apiUrl}/admin/meters`,
       { params }
    );
  }

  createMeter(dto: {
    userId: string;
    serviceTypeId: string;
    serialNumber: string;
    installationDate: string;
    nextVerificationDate?: string;
  }) {
    return this.#http.post<void>(
      `${environment.apiUrl}/admin/meters`,
       dto
    );
  }

  updateMeter(
    id: string,
    dto: {
      serialNumber?: string;
      installationDate?: string;
      nextVerificationDate?: string;
      active?: boolean;
    }) {
    return this.#http.patch<void>(
      `${environment.apiUrl}/admin/meters/${id}`,
       dto
    );
  }

  getServiceTypes() {
    return this.#http.get<MeterServiceType[]>(
      `${environment.apiUrl}/admin/meters/service-types`      
    );
  }  
}