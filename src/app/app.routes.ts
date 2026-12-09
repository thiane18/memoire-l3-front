import { Routes } from '@angular/router';
import { roleGuard } from './guards/role.guard';
import { LoginComponent } from './login/login.component';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'login' },
  { path: 'login', component: LoginComponent },
  {
    path: 'etudiant',
    canActivate: [roleGuard(['etudiant'])],
    loadComponent: () =>
      import('./etudiant/etudiant-dashboard/etudiant-dashboard.component').then(
        (m) => m.EtudiantDashboardComponent,
      ),
  },
  {
    path: 'responsable',
    canActivate: [roleGuard(['responsable_service'])],
    loadComponent: () =>
      import('./responsable/responsable-dashboard/responsable-dashboard.component').then(
        (m) => m.ResponsableDashboardComponent,
      ),
  },
  {
    path: 'admin',
    canActivate: [roleGuard(['administrateur'])],
    loadComponent: () =>
      import('./admin/admin-dashboard/admin-dashboard.component').then(
        (m) => m.AdminDashboardComponent,
      ),
  },
  {
    path: 'recteur',
    canActivate: [roleGuard(['recteur'])],
    loadComponent: () =>
      import('./recteur/recteur-dashboard/recteur-dashboard.component').then(
        (m) => m.RecteurDashboardComponent,
      ),
  },
  {
    path: 'ministere',
    canActivate: [roleGuard(['ministere'])],
    loadComponent: () =>
      import('./ministere/ministere-dashboard/ministere-dashboard.component').then(
        (m) => m.MinistereDashboardComponent,
      ),
  },

  { path: '**', redirectTo: 'login' },
];
