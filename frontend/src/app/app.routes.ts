import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  { path: 'login', loadComponent: () => import('./pages/login/login.component').then(m => m.LoginComponent) },
  { path: 'dashboard', loadComponent: () => import('./pages/dashboard/dashboard.component').then(m => m.DashboardComponent), canActivate: [authGuard] },
  { path: 'agenda', loadComponent: () => import('./pages/agenda/agenda.component').then(m => m.AgendaComponent), canActivate: [authGuard] },
  { path: 'catalogo', loadComponent: () => import('./pages/catalogo/catalogo.component').then(m => m.CatalogoComponent), canActivate: [authGuard] },
  { path: 'estoque', loadComponent: () => import('./pages/estoque/estoque.component').then(m => m.EstoqueComponent), canActivate: [authGuard] },
  { path: 'estoque/historico', loadComponent: () => import('./pages/historico-estoque/historico-estoque.component').then(m => m.HistoricoEstoqueComponent), canActivate: [authGuard] },
  { path: 'agenda/historico', loadComponent: () => import('./pages/historico-agenda/historico-agenda.component').then(m => m.HistoricoAgendaComponent), canActivate: [authGuard] },
  { path: '', redirectTo: '/dashboard', pathMatch: 'full' },
  { path: '**', redirectTo: '/dashboard' }
];
