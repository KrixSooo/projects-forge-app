import { TestBed } from '@angular/core/testing';
import { Router, UrlTree } from '@angular/router';
import { PLATFORM_ID } from '@angular/core';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { authGuard, noAuthGuard, adminGuard } from './auth.guard';
import { AuthStore } from '../store/auth.store';
import { User } from '../models/user.model';

describe('Auth Guards', () => {
  let authStore: AuthStore;
  let router: Router;

  const mockUser: User = {
    id: '1',
    email: 'test@example.com',
    name: 'Test User',
    avatar: 'https://example.com/avatar.jpg',
    role: 'user',
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  };

  const mockAdminUser: User = {
    ...mockUser,
    role: 'admin',
  };

  beforeEach(() => {
    vi.clearAllMocks();
    (localStorage.getItem as ReturnType<typeof vi.fn>).mockReturnValue(null);

    TestBed.configureTestingModule({
      providers: [
        AuthStore,
        { provide: PLATFORM_ID, useValue: 'browser' },
        {
          provide: Router,
          useValue: {
            url: '/some-page',
            createUrlTree: vi.fn((path: string[], options?: any) => {
              return { path, queryParams: options?.queryParams } as unknown as UrlTree;
            }),
          },
        },
      ],
    });

    authStore = TestBed.inject(AuthStore);
    router = TestBed.inject(Router);
  });

  describe('authGuard', () => {
    it('should allow access when user is authenticated', () => {
      authStore.loginSuccess(mockUser);

      const result = TestBed.runInInjectionContext(() => authGuard({} as any, {} as any));

      expect(result).toBe(true);
    });

    it('should redirect to login when user is not authenticated', () => {
      const result = TestBed.runInInjectionContext(() => authGuard({} as any, {} as any)) as any;

      expect(result.path).toEqual(['/auth/login']);
      expect(result.queryParams.returnUrl).toBeDefined();
    });
  });

  describe('noAuthGuard', () => {
    it('should allow access when user is not authenticated', () => {
      const result = TestBed.runInInjectionContext(() => noAuthGuard({} as any, {} as any));

      expect(result).toBe(true);
    });

    it('should redirect to dashboard when user is authenticated', () => {
      authStore.loginSuccess(mockUser);

      const result = TestBed.runInInjectionContext(() => noAuthGuard({} as any, {} as any)) as any;

      expect(result.path).toEqual(['/dashboard']);
    });
  });

  describe('adminGuard', () => {
    it('should allow access when user is admin', () => {
      authStore.loginSuccess(mockAdminUser);

      const result = TestBed.runInInjectionContext(() => adminGuard({} as any, {} as any));

      expect(result).toBe(true);
    });

    it('should redirect to login when user is not authenticated', () => {
      const result = TestBed.runInInjectionContext(() => adminGuard({} as any, {} as any)) as any;

      expect(result.path).toEqual(['/auth/login']);
    });

    it('should redirect to dashboard when user is authenticated but not admin', () => {
      authStore.loginSuccess(mockUser);

      const result = TestBed.runInInjectionContext(() => adminGuard({} as any, {} as any)) as any;

      expect(result.path).toEqual(['/dashboard']);
    });
  });
});
