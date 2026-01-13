import { Routes } from '@angular/router';
import { authGuard } from './core/auth.guard';
import { adminGuard } from './core/admin.guard';
import { LayoutComponent } from './layout/layout/layout.component';
import { AdminLayoutComponent } from './layout/admin-layout/admin-layout.component';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./features/login/login.component').then(m => m.LoginComponent)
  },

  {
    path: '',    
    component: LayoutComponent,    
    canActivate: [authGuard],
    children: [
      {
        path: '',
        loadComponent: () => import('./features/home/home.component').then(m => m.HomeComponent)
      },
      {
        path: 'readings',
        loadComponent: () => import('./features/readings/readings.component').then(m => m.ReadingsComponent)
      },   
    ]
  },

  {
    path: 'admin',
    component: AdminLayoutComponent,
    canActivate: [authGuard, adminGuard],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'users' },
      {
        path: 'users',
        loadComponent: () => import('./features/admin/users/users.component').then(m => m.UsersComponent)
      },
      {
        path: 'meters',
        loadComponent: () => import('./features/admin/meters/meters.component').then(m => m.MetersComponent)
      },
      {
        path: 'report-readings',
        loadComponent: () => import('./features/admin/report-readings/report-readings.component').then(m => m.ReportReadingsComponent)
      },       
      { path: '**', redirectTo: 'users' }
    ]
  },  

  //{ path: '**', redirectTo: 'login' }
  { path: '**', redirectTo: '' }
];