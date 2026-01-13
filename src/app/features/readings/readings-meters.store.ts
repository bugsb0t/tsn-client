import { effect, inject } from '@angular/core';
import { signalStore, withState, withMethods, patchState } from '@ngrx/signals';
import { firstValueFrom } from 'rxjs';
import { AuthStore } from '../../core/auth.store';
import { ReadingsApi } from './readings.api';
import { ReadingsMeter } from './readings.model';

export interface ReadingsMetersState {
  meters: ReadingsMeter[];
  loading: boolean;
  error: string | null;
}

const initialState: ReadingsMetersState = {
  meters: [],
  loading: false,
  error: null
};

export const ReadingsMetersStore = signalStore(
  { providedIn: 'root' },

  withState(initialState),

  withMethods((store) => {
    const api = inject(ReadingsApi);
    const auth = inject(AuthStore);

    async function loadMeters() {
      patchState(store, { loading: true, error: null });

      try {
        const meters = await firstValueFrom(api.getReadingsMeters());
        patchState(store, {
          meters,
          loading: false
        });
      } catch {
        patchState(store, {
          loading: false,
          error: 'Ошибка загрузки счётчиков'
        });
      }
    }

    function reset() {
      patchState(store, {
        meters: [],
        loading: false,
        error: null
      });
    }

    // Реакция на login / logout
    effect(() => {
      const user = auth.user();

      if (!user) {
        reset();
      } else {
        loadMeters();
      }
    });

    return {
      loadMeters,
      reset
    };
  })
);