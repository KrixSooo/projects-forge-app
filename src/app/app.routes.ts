import { Routes } from '@angular/router';
import { authGuard, noAuthGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  // Public routes
  {
    path: '',
    loadComponent: () => import('./features/home/home.component').then((m) => m.HomeComponent),
    title: 'ProjectForge — Créez et Gérez vos Projets Techniques',
  },
  {
    path: 'projects',
    loadComponent: () =>
      import('./features/projects/projects.component').then((m) => m.ProjectsComponent),
    title: 'Projets — ProjectForge',
  },
  {
    path: 'projects/:slug',
    loadComponent: () =>
      import('./features/project-detail/project-detail.component').then(
        (m) => m.ProjectDetailComponent
      ),
  },
  {
    path: 'contact',
    loadComponent: () =>
      import('./features/contact/contact.component').then((m) => m.ContactComponent),
    title: 'Contact — ProjectForge',
  },
  {
    path: 'legal',
    loadComponent: () => import('./features/legal/legal.component').then((m) => m.LegalComponent),
    title: 'Mentions Légales — ProjectForge',
  },
  {
    path: 'privacy',
    loadComponent: () =>
      import('./features/privacy/privacy.component').then((m) => m.PrivacyComponent),
    title: 'Politique de Confidentialité — ProjectForge',
  },

  // Auth routes (no auth required - redirect if logged in)
  {
    path: 'auth/login',
    loadComponent: () =>
      import('./features/auth/login/login.component').then((m) => m.LoginComponent),
    title: 'Connexion — ProjectForge',
    canActivate: [noAuthGuard],
  },
  {
    path: 'auth/register',
    loadComponent: () =>
      import('./features/auth/register/register.component').then((m) => m.RegisterComponent),
    title: 'Inscription — ProjectForge',
    canActivate: [noAuthGuard],
  },

  // Protected routes (auth required)
  {
    path: 'dashboard',
    loadComponent: () =>
      import('./features/dashboard/dashboard.component').then((m) => m.DashboardComponent),
    title: 'Dashboard — ProjectForge',
    canActivate: [authGuard],
  },
  {
    path: 'editor/new',
    loadComponent: () =>
      import('./features/editor/editor.component').then((m) => m.EditorComponent),
    title: 'Nouveau Projet — ProjectForge',
    canActivate: [authGuard],
  },
  {
    path: 'editor/:id',
    loadComponent: () =>
      import('./features/editor/editor.component').then((m) => m.EditorComponent),
    title: 'Éditer — ProjectForge',
    canActivate: [authGuard],
  },

  // Wildcard - 404
  {
    path: '**',
    redirectTo: '',
  },
];
