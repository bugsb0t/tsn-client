import { patchState, signalStore, withMethods, withState } from "@ngrx/signals";
import { AdminUser } from "./users.model";
import { inject } from "@angular/core";
import { UsersApi } from "./users.api";
import { firstValueFrom } from "rxjs";

export interface UsersState {
  users: AdminUser[];
  loading: boolean;
  error: string | null;
}

const initialState: UsersState = {
  users: [],
  loading: false,
  error: null
};

export const UsersStore = signalStore(
  { providedIn: 'root' },

  withState(initialState),

  withMethods((store) => {
    const api = inject(UsersApi);

    async function loadUsers() {
      patchState(store, { loading: true, error: null });

      try {
        const users = await firstValueFrom(api.getUsers());
        patchState(store, { users, loading: false });
      } catch {
        patchState(store, {
          loading: false,
          error: 'Ошибка загрузки пользователей'
        });
      }
    }

    async function createUser(dto: {
      accountNumber: string;
      password: string;
      fullName: string;
      address: string;
      email: string | null;
      phone: string | null;
    }) {
      await firstValueFrom(api.createUser(dto));
      await loadUsers();
    }    

    async function updateUser(
      id: string,
      dto: {
        fullName: string;
        address: string;
        email: string | null;
        phone: string | null;
        isActive: boolean;
      }
    ) {
      await firstValueFrom(api.updateUser(id, dto));

      patchState(store, {
        users: store.users().map(u =>
          u.id === id ? { ...u, ...dto } : u
        )
      });
    }

    return {
      loadUsers,
      createUser,
      updateUser
    };
  })
);