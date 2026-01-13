import { inject } from '@angular/core';
import { signalStore, withState, withMethods, patchState } from '@ngrx/signals';
import { AuthApi } from './auth.api';
import { Router } from '@angular/router';
import { User } from '../features/admin/users/users.model';

interface AuthState {
  token: string | null;  
  user: User | null;
  loading: boolean;
  error: string | null;  
}

const initialState: AuthState = {
  token: localStorage.getItem('token'),
  user: null,
  loading: false,
  error: null  
};

export const AuthStore = signalStore(
  { providedIn: 'root' },
  withState(initialState),

  withMethods((store) => {
    const api = inject(AuthApi);
    const router = inject(Router);

    return {
      login(accountNumber: string, password: string) {
        patchState(store, { loading: true, error: null });

        api.login({ accountNumber, password }).subscribe({
          next: ({ token, ...user }) => {
            localStorage.setItem('token', token);

            patchState(store, {
              token,
              user,
              loading: false              
            });

            router.navigate(['/']);
          },

          error: () => {
            patchState(store, {
              loading: false,
              error: 'Неверный логин или пароль',
              user: null
            });
          }
        });
      },

      restoreSession() {
        if (!store.token()) return;

        // пользователь уже загружен — повтор не нужен
        if (store.user()) return;

        api.me().subscribe({
          next: (user) => {
            patchState(store, { user });
          },
          error: () => {
            // токен невалиден
            localStorage.removeItem('token');

            patchState(store, {
              token: null,
              user: null
            });            
          }
        });
      },


      logout() {
        localStorage.removeItem('token');

        patchState(store, {
          token: null,
          user: null,
          loading: false,
          error: null          
        });

        router.navigate(['/login']);
      }
    };
  })
);