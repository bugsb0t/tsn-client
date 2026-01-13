import { inject } from '@angular/core';
import { signalStore, withState, withMethods, patchState } from '@ngrx/signals';
import { ReadingsApi } from './readings.api';
import { Reading } from './readings.model';
import { firstValueFrom } from 'rxjs';
import { ALL_METERS, formatMonth } from '../../shared/date.util';

export interface ReadingsState {
  meterId: string;
  fromMonth: string;
  toMonth: string;

  readings: Reading[];
  loading: boolean;
  error: string | null;
  
  lastReadings: Record<string, Reading | null | undefined>;
}

const now = new Date();
const from = new Date(now);
from.setMonth(from.getMonth() - 11);

const initialState: ReadingsState = {
  meterId: ALL_METERS,
  fromMonth: formatMonth(from),
  toMonth: formatMonth(now),

  readings: [],
  loading: false,
  error: null,

  lastReadings: {}
};

export const ReadingsStore = signalStore(
  { providedIn: 'root' },
  withState(initialState),

  withMethods((store) => {
    const api = inject(ReadingsApi);

    async function loadReadings() {
      patchState(store, { loading: true, error: null });

      try {
        const list = await firstValueFrom(
          api.getReadings({
            meterId: store.meterId(),
            fromMonth: store.fromMonth(),
            toMonth: store.toMonth()
          })
        );

        patchState(store, {
          readings: list,
          loading: false
        });
      } catch {
        patchState(store, {
          loading: false,
          error: 'Ошибка загрузки показаний'
        });
      }
    }    

    async function loadLastReading(meterId: string) {      
      if (store.lastReadings()[meterId] !== undefined) return;

      const last = await firstValueFrom(api.getLastReading(meterId));

      patchState(store, {
        lastReadings: {
          ...store.lastReadings(),
          [meterId]: last
        }
      });
    }

    return {
      loadReadings,
      loadLastReading,

      setMeter(meterId: string) {
        patchState(store, { meterId });
        loadReadings();
      },

      setPeriod(from: string, to: string) {
        patchState(store, {
          fromMonth: from,
          toMonth: to
        });
        loadReadings();
      },

      async createReading(dto: {
        meterId: string;
        readingValue: number;
        readingDate: Date;
      }) {
        await firstValueFrom(api.addReading(dto));
        await loadReadings();

        patchState(store, {
          lastReadings: {
            ...store.lastReadings(),
            [dto.meterId]: undefined
          }
        });

        await loadLastReading(dto.meterId);
      }
    };
  })
);