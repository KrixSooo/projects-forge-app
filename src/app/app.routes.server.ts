import { RenderMode, ServerRoute } from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  // Dynamic routes - render on server per request
  {
    path: 'projects/:slug',
    renderMode: RenderMode.Server,
  },
  {
    path: 'editor/:id',
    renderMode: RenderMode.Server,
  },
  // Auth routes - client only (no SSR)
  {
    path: 'auth/login',
    renderMode: RenderMode.Client,
  },
  {
    path: 'auth/register',
    renderMode: RenderMode.Client,
  },
  {
    path: 'dashboard',
    renderMode: RenderMode.Client,
  },
  {
    path: 'editor/new',
    renderMode: RenderMode.Client,
  },
  // Static routes - prerender at build time
  {
    path: '**',
    renderMode: RenderMode.Prerender,
  },
];
