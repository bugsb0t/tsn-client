import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { ReportReading } from './report-readings.model';
import { environment } from '../../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class ReportReadingsApi {
  #http = inject(HttpClient);

  getReportReadings(params: {
    month: string;      // yyyy-MM
    userId?: string;    // optional
  }) {
    const httpParams: Record<string, string> = {
      month: params.month
    };

    if (params.userId) {
      httpParams['userId'] = params.userId;
    }

    return this.#http.get<ReportReading[]>(
      `${environment.apiUrl}/admin/report-readings`,
      { params: httpParams }
    );
  }
}
