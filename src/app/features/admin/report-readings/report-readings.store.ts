import { inject } from '@angular/core';
import { signalStore, withState, withMethods, patchState } from '@ngrx/signals';
import { firstValueFrom } from 'rxjs';
import { ReportReadingsApi } from './report-readings.api';
import { ReportReading } from './report-readings.model';
import { formatMonth } from '../../../shared/date.util';

export interface ReportReadingsState {
  month: string;
  userId: string | null;

  reportReadings: ReportReading[];
  loading: boolean;
  error: string | null;
}

const initialState: ReportReadingsState = {
  month: formatMonth(new Date()),
  userId: null,

  reportReadings: [],
  loading: false,
  error: null
};

export const ReportReadingsStore = signalStore(
  { providedIn: 'root' },

  withState(initialState),

  withMethods((store) => {
    const api = inject(ReportReadingsApi);

    async function loadReportReadings() {
      patchState(store, { loading: true, error: null });

      try {
        const list = await firstValueFrom(
          api.getReportReadings({
            month: store.month(),
            userId: store.userId() ?? undefined
          })
        );

        patchState(store, {
          reportReadings: list,
          loading: false
        });
      } catch {
        patchState(store, {
          loading: false,
          error: 'Ошибка загрузки отчёта'
        });
      }
    }

    return {
      loadReportReadings,

      setMonth(month: string) {
        patchState(store, { month });
        loadReportReadings();
      },

      setUser(userId: string | null) {
        patchState(store, { userId });
        loadReportReadings();
      }
    };
  })
);