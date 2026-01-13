import { inject } from '@angular/core';
import { signalStore, withState, withMethods, patchState } from '@ngrx/signals';
import { firstValueFrom } from 'rxjs';
import { Meter, MeterServiceType } from './meters.model';
import { MetersApi } from './meters.api';
import { ToastrService } from 'ngx-toastr';

export interface MetersState {
  meters: Meter[];
  serviceTypes: MeterServiceType[];
  loading: boolean;
  error: string | null;
}

const initialState: MetersState = {
  meters: [],
  serviceTypes: [],
  loading: false,
  error: null
};

export const MetersStore = signalStore(
  { providedIn: 'root' },
  withState(initialState),

  withMethods((store) => {
    const api = inject(MetersApi);
    const toastr = inject(ToastrService);

    async function loadMeters() {
      patchState(store, { loading: true, error: null });

      try {
        const meters = await firstValueFrom(api.getMeters());
        patchState(store, { meters, loading: false });
      } catch {
        patchState(store, {
          loading: false,
          error: 'Ошибка загрузки счётчиков'
        });
      }
    }

    async function loadServiceTypes() {
      try {
        const serviceTypes = await firstValueFrom(api.getServiceTypes());
        patchState(store, { serviceTypes });
      } catch {
        // справочник, можно без error
      }
    }

    async function createMeter(dto: {
      userId: string;
      serviceTypeId: string;
      serialNumber: string;
      installationDate: string;
      nextVerificationDate?: string;
    }) {
      await firstValueFrom(api.createMeter(dto));
      await loadMeters();
    }    

    async function updateMeter(
      id: string,
      dto: {
        serialNumber?: string;
        installationDate?: string;
        nextVerificationDate?: string;
        active?: boolean;
      }
    ) {
      try {
        await firstValueFrom(api.updateMeter(id, dto));
        await loadMeters();
      } catch (err: any) {
                
        if (dto.active === true && err?.status === 409) {
          toastr.warning(
            'Активный счётчик по этой услуге уже существует'
          );
          return;
        }

        // остальные ошибки
        toastr.error('Ошибка при сохранении счётчика');
      }
    }    

    return {
      loadMeters,
      loadServiceTypes,
      createMeter,
      updateMeter
    };
  })
);
