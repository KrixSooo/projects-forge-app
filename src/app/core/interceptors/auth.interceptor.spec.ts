import { describe, it, expect, beforeEach, vi } from 'vitest';
import { authInterceptor } from './auth.interceptor';
import {
  HttpRequest,
  HttpHandlerFn,
  HttpHeaders,
  HttpEvent,
  HttpResponse,
} from '@angular/common/http';
import { of, Observable } from 'rxjs';
import { TestBed } from '@angular/core/testing';
import { PLATFORM_ID } from '@angular/core';
import { AuthService } from '../services/auth.service';
import { AuthStore } from '../store/auth.store';
import { HttpClient } from '@angular/common/http';

describe('authInterceptor', () => {
  let mockAuthService: {
    getAccessToken: ReturnType<typeof vi.fn>;
    refreshToken: ReturnType<typeof vi.fn>;
    logout: ReturnType<typeof vi.fn>;
  };

  let mockLocalStorage: { [key: string]: string };

  beforeEach(() => {
    mockLocalStorage = {};

    vi.stubGlobal('localStorage', {
      getItem: vi.fn((key: string) => mockLocalStorage[key] || null),
      setItem: vi.fn((key: string, value: string) => {
        mockLocalStorage[key] = value;
      }),
      removeItem: vi.fn((key: string) => {
        delete mockLocalStorage[key];
      }),
      clear: vi.fn(() => {
        mockLocalStorage = {};
      }),
    });

    mockAuthService = {
      getAccessToken: vi.fn(),
      refreshToken: vi.fn(),
      logout: vi.fn(),
    };

    TestBed.configureTestingModule({
      providers: [
        { provide: PLATFORM_ID, useValue: 'browser' },
        { provide: AuthService, useValue: mockAuthService },
        { provide: HttpClient, useValue: {} },
        AuthStore,
      ],
    });
  });

  describe('Token addition', () => {
    it('should add Authorization header when token exists', () => {
      mockAuthService.getAccessToken.mockReturnValue('test_token');

      const request = new HttpRequest('GET', '/api/projects');
      let modifiedRequest: HttpRequest<unknown> | null = null;

      const mockHandler: HttpHandlerFn = (req) => {
        modifiedRequest = req;
        return of(new HttpResponse({ status: 200 }));
      };

      TestBed.runInInjectionContext(() => {
        authInterceptor(request, mockHandler).subscribe();
      });

      expect(modifiedRequest).not.toBeNull();
      expect(modifiedRequest!.headers.get('Authorization')).toBe('Bearer test_token');
    });

    it('should not add Authorization header when no token exists', () => {
      mockAuthService.getAccessToken.mockReturnValue(null);

      const request = new HttpRequest('GET', '/api/projects');
      let modifiedRequest: HttpRequest<unknown> | null = null;

      const mockHandler: HttpHandlerFn = (req) => {
        modifiedRequest = req;
        return of(new HttpResponse({ status: 200 }));
      };

      TestBed.runInInjectionContext(() => {
        authInterceptor(request, mockHandler).subscribe();
      });

      expect(modifiedRequest).not.toBeNull();
      expect(modifiedRequest!.headers.has('Authorization')).toBe(false);
    });
  });

  describe('Auth endpoints', () => {
    it('should skip token for login endpoint', () => {
      mockAuthService.getAccessToken.mockReturnValue('test_token');

      const request = new HttpRequest('POST', '/api/auth/login', {});
      let modifiedRequest: HttpRequest<unknown> | null = null;

      const mockHandler: HttpHandlerFn = (req) => {
        modifiedRequest = req;
        return of(new HttpResponse({ status: 200 }));
      };

      TestBed.runInInjectionContext(() => {
        authInterceptor(request, mockHandler).subscribe();
      });

      expect(modifiedRequest).not.toBeNull();
      expect(modifiedRequest!.headers.has('Authorization')).toBe(false);
    });

    it('should skip token for register endpoint', () => {
      mockAuthService.getAccessToken.mockReturnValue('test_token');

      const request = new HttpRequest('POST', '/api/auth/register', {});
      let modifiedRequest: HttpRequest<unknown> | null = null;

      const mockHandler: HttpHandlerFn = (req) => {
        modifiedRequest = req;
        return of(new HttpResponse({ status: 200 }));
      };

      TestBed.runInInjectionContext(() => {
        authInterceptor(request, mockHandler).subscribe();
      });

      expect(modifiedRequest).not.toBeNull();
      expect(modifiedRequest!.headers.has('Authorization')).toBe(false);
    });

    it('should skip token for refresh endpoint', () => {
      mockAuthService.getAccessToken.mockReturnValue('test_token');

      const request = new HttpRequest('POST', '/api/auth/refresh', {});
      let modifiedRequest: HttpRequest<unknown> | null = null;

      const mockHandler: HttpHandlerFn = (req) => {
        modifiedRequest = req;
        return of(new HttpResponse({ status: 200 }));
      };

      TestBed.runInInjectionContext(() => {
        authInterceptor(request, mockHandler).subscribe();
      });

      expect(modifiedRequest).not.toBeNull();
      expect(modifiedRequest!.headers.has('Authorization')).toBe(false);
    });
  });

  describe('SSR handling', () => {
    it('should not add token when running on server', () => {
      TestBed.resetTestingModule();
      TestBed.configureTestingModule({
        providers: [
          { provide: PLATFORM_ID, useValue: 'server' },
          { provide: AuthService, useValue: mockAuthService },
          { provide: HttpClient, useValue: {} },
          AuthStore,
        ],
      });

      mockAuthService.getAccessToken.mockReturnValue('test_token');

      const request = new HttpRequest('GET', '/api/projects');
      let modifiedRequest: HttpRequest<unknown> | null = null;

      const mockHandler: HttpHandlerFn = (req) => {
        modifiedRequest = req;
        return of(new HttpResponse({ status: 200 }));
      };

      TestBed.runInInjectionContext(() => {
        authInterceptor(request, mockHandler).subscribe();
      });

      expect(modifiedRequest).not.toBeNull();
      expect(modifiedRequest!.headers.has('Authorization')).toBe(false);
    });
  });
});
