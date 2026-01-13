import { inject, Injectable, } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { CreateReadingDto, Reading, ReadingsMeter } from './readings.model';
import { ALL_METERS } from '../../shared/date.util';

@Injectable({ providedIn: 'root' })
export class ReadingsApi {
  #http = inject(HttpClient);

  getReadings(params: {
    meterId: string;
    fromMonth: string;
    toMonth: string;
  }) {
    const httpParams: Record<string, string> = {
      fromMonth: params.fromMonth,
      toMonth: params.toMonth
    };

    if (params.meterId !== ALL_METERS) {
      httpParams['meterId'] = params.meterId;
    }

    return this.#http.get<Reading[]>(
      `${environment.apiUrl}/readings`,
      { params: httpParams }
    );
  }

  addReading(dto: CreateReadingDto) {
    return this.#http.post<void>(
      `${environment.apiUrl}/readings`,
      dto);
  } 

  getLastReading(meterId: string) {
    return this.#http.get<Reading | null>(
      `${environment.apiUrl}/readings/last`,
      { params: { meterId } }
    );
  }

  getReadingsMeters() {
    return this.#http.get<ReadingsMeter[]>(
      `${environment.apiUrl}/readings/meters`
    );
  }  
}