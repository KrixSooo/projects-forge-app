import { describe, it, expect, beforeEach, vi } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { HttpClient } from '@angular/common/http';
import { PLATFORM_ID } from '@angular/core';
import { of, firstValueFrom } from 'rxjs';
import { AuthService } from './auth.service';
import { AuthStore } from '../store/auth.store';
import { User, LoginCredentials, RegisterData } from '../models/user.model';

describe('AuthService', () => {
  let service: AuthService;
  let authStore: AuthStore;
  let mockLocalStorage: { [key: string]: string };

  const mockUser: User = {
    id: '1',
    email: 'test@example.com',
    name: 'Test User',
    avatar: 'https://example.com/avatar.png',
    role: 'user',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  beforeEach(() => {
    mockLocalStorage = {};

    // Mock localStorage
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

    TestBed.configureTestingModule({
      providers: [
        AuthService,
        AuthStore,
        { provide: HttpClient, useValue: {} },
        { provide: PLATFORM_ID, useValue: 'browser' },
      ],
    });

    service = TestBed.inject(AuthService);
    authStore = TestBed.inject(AuthStore);
  });

  describe('logout', () => {
    it('should call authStore.logout and return void observable', async () => {
      const logoutSpy = vi.spyOn(authStore, 'logout');

      const result = await firstValueFrom(service.logout());

      expect(result).toBeUndefined();
      expect(logoutSpy).toHaveBeenCalled();
    });
  });

  describe('getCurrentUser', () => {
    it('should return user from store if already logged in', async () => {
      authStore.loginSuccess(mockUser);

      const result = await firstValueFrom(service.getCurrentUser());

      expect(result).toEqual(mockUser);
    });

    it('should return null when not authenticated and no tokens', async () => {
      const result = await firstValueFrom(service.getCurrentUser());

      expect(result).toBeNull();
    });
  });

  describe('getAccessToken', () => {
    it('should return null when no tokens stored', () => {
      const token = service.getAccessToken();
      expect(token).toBeNull();
    });

    it('should return access token when tokens are stored', () => {
      mockLocalStorage['projectforge_tokens'] = JSON.stringify({
        accessToken: 'test_token',
        refreshToken: 'refresh_token',
        expiresIn: 3600,
      });

      const token = service.getAccessToken();
      expect(token).toBe('test_token');
    });

    it('should return null when stored tokens are invalid JSON', () => {
      mockLocalStorage['projectforge_tokens'] = 'invalid json';

      const token = service.getAccessToken();
      expect(token).toBeNull();
    });
  });

  describe('login', () => {
    it('should set loading state when login is called', () => {
      const credentials: LoginCredentials = {
        email: 'demo@projectforge.io',
        password: 'password',
      };

      const setLoadingSpy = vi.spyOn(authStore, 'setLoading');

      // Start the login process (don't wait for it to complete)
      service.login(credentials).subscribe();

      expect(setLoadingSpy).toHaveBeenCalledWith(true);
    });
  });

  describe('register', () => {
    it('should set loading state when register is called', () => {
      const data: RegisterData = {
        email: 'new@example.com',
        password: 'password123',
        name: 'New User',
      };

      const setLoadingSpy = vi.spyOn(authStore, 'setLoading');

      // Start the register process (don't wait for it to complete)
      service.register(data).subscribe();

      expect(setLoadingSpy).toHaveBeenCalledWith(true);
    });
  });

  describe('updateProfile', () => {
    it('should set loading state when updateProfile is called', () => {
      authStore.loginSuccess(mockUser);

      const setLoadingSpy = vi.spyOn(authStore, 'setLoading');

      service.updateProfile({ name: 'Updated Name' }).subscribe();

      expect(setLoadingSpy).toHaveBeenCalledWith(true);
    });
  });

  describe('changePassword', () => {
    it('should set loading state when changePassword is called', () => {
      const setLoadingSpy = vi.spyOn(authStore, 'setLoading');

      service.changePassword('oldPass', 'newPass').subscribe();

      expect(setLoadingSpy).toHaveBeenCalledWith(true);
    });
  });

  describe('requestPasswordReset', () => {
    it('should set loading state when requestPasswordReset is called', () => {
      const setLoadingSpy = vi.spyOn(authStore, 'setLoading');

      service.requestPasswordReset('test@example.com').subscribe();

      expect(setLoadingSpy).toHaveBeenCalledWith(true);
    });
  });

  describe('resetPassword', () => {
    it('should set loading state when resetPassword is called', () => {
      const setLoadingSpy = vi.spyOn(authStore, 'setLoading');

      service.resetPassword('token123', 'newPassword').subscribe();

      expect(setLoadingSpy).toHaveBeenCalledWith(true);
    });
  });

  describe('refreshToken', () => {
    it('should be defined', () => {
      expect(service.refreshToken).toBeDefined();
    });
  });
});
