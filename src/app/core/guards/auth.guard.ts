import { inject } from '@angular/core';
import { Router, CanActivateFn, UrlTree } from '@angular/router';
import { AuthStore } from '../store/auth.store';

/**
 * Guard to protect routes that require authentication
 */
export const authGuard: CanActivateFn = (): boolean | UrlTree => {
  const authStore = inject(AuthStore);
  const router = inject(Router);

  if (authStore.isAuthenticated()) {
    return true;
  }

  // Redirect to login with return URL
  return router.createUrlTree(['/auth/login'], {
    queryParams: { returnUrl: router.url },
  });
};

/**
 * Guard to prevent authenticated users from accessing auth pages
 */
export const noAuthGuard: CanActivateFn = (): boolean | UrlTree => {
  const authStore = inject(AuthStore);
  const router = inject(Router);

  if (!authStore.isAuthenticated()) {
    return true;
  }

  // Redirect to dashboard
  return router.createUrlTree(['/dashboard']);
};

/**
 * Guard for admin-only routes
 */
export const adminGuard: CanActivateFn = (): boolean | UrlTree => {
  const authStore = inject(AuthStore);
  const router = inject(Router);

  if (authStore.isAuthenticated() && authStore.user()?.role === 'admin') {
    return true;
  }

  if (!authStore.isAuthenticated()) {
    return router.createUrlTree(['/auth/login']);
  }

  // Not an admin, redirect to dashboard
  return router.createUrlTree(['/dashboard']);
};
