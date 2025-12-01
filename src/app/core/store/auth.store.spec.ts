import { TestBed } from '@angular/core/testing';
import { PLATFORM_ID } from '@angular/core';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { AuthStore } from './auth.store';
import { User } from '../models/user.model';

describe('AuthStore', () => {
  let store: AuthStore;

  const mockUser: User = {
    id: '1',
    email: 'test@example.com',
    name: 'Test User',
    avatar: 'https://example.com/avatar.jpg',
    role: 'user',
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  };

  beforeEach(() => {
    vi.clearAllMocks();
    (localStorage.getItem as ReturnType<typeof vi.fn>).mockReturnValue(null);

    TestBed.configureTestingModule({
      providers: [AuthStore, { provide: PLATFORM_ID, useValue: 'browser' }],
    });

    store = TestBed.inject(AuthStore);
  });

  describe('Initial State', () => {
    it('should have initial state with no user', () => {
      expect(store.user()).toBeNull();
      expect(store.isAuthenticated()).toBe(false);
      expect(store.isLoading()).toBe(false);
      expect(store.error()).toBeNull();
    });

    it('should have null computed values when no user', () => {
      expect(store.userEmail()).toBeNull();
      expect(store.userName()).toBeNull();
      expect(store.userAvatar()).toBeNull();
    });
  });

  describe('setLoading', () => {
    it('should set loading to true', () => {
      store.setLoading(true);
      expect(store.isLoading()).toBe(true);
    });

    it('should set loading to false', () => {
      store.setLoading(true);
      store.setLoading(false);
      expect(store.isLoading()).toBe(false);
    });

    it('should clear error when setting loading', () => {
      store.setError('Some error');
      store.setLoading(true);
      expect(store.error()).toBeNull();
    });
  });

  describe('setError', () => {
    it('should set error message', () => {
      store.setError('Test error');
      expect(store.error()).toBe('Test error');
    });

    it('should set loading to false when setting error', () => {
      store.setLoading(true);
      store.setError('Test error');
      expect(store.isLoading()).toBe(false);
    });
  });

  describe('clearError', () => {
    it('should clear error', () => {
      store.setError('Test error');
      store.clearError();
      expect(store.error()).toBeNull();
    });
  });

  describe('loginSuccess', () => {
    it('should set user and authenticated state', () => {
      store.loginSuccess(mockUser);

      expect(store.user()).toEqual(mockUser);
      expect(store.isAuthenticated()).toBe(true);
      expect(store.isLoading()).toBe(false);
      expect(store.error()).toBeNull();
    });

    it('should update computed selectors', () => {
      store.loginSuccess(mockUser);

      expect(store.userEmail()).toBe(mockUser.email);
      expect(store.userName()).toBe(mockUser.name);
      expect(store.userAvatar()).toBe(mockUser.avatar);
    });

    it('should save session to localStorage', () => {
      store.loginSuccess(mockUser);

      expect(localStorage.setItem).toHaveBeenCalledWith(
        'projectforge_user',
        JSON.stringify(mockUser)
      );
    });
  });

  describe('logout', () => {
    it('should reset state to initial', () => {
      store.loginSuccess(mockUser);
      store.logout();

      expect(store.user()).toBeNull();
      expect(store.isAuthenticated()).toBe(false);
    });

    it('should clear localStorage', () => {
      store.loginSuccess(mockUser);
      store.logout();

      expect(localStorage.removeItem).toHaveBeenCalledWith('projectforge_user');
      expect(localStorage.removeItem).toHaveBeenCalledWith('projectforge_tokens');
    });
  });

  describe('updateUser', () => {
    it('should update user properties', () => {
      store.loginSuccess(mockUser);
      store.updateUser({ name: 'Updated Name' });

      expect(store.user()?.name).toBe('Updated Name');
      expect(store.userName()).toBe('Updated Name');
    });

    it('should not update if no user is logged in', () => {
      store.updateUser({ name: 'Updated Name' });
      expect(store.user()).toBeNull();
    });

    it('should persist updated user to localStorage', () => {
      store.loginSuccess(mockUser);
      vi.clearAllMocks();

      store.updateUser({ name: 'Updated Name' });

      expect(localStorage.setItem).toHaveBeenCalled();
    });
  });

  describe('Session Restoration', () => {
    it('should restore session from localStorage on init', () => {
      (localStorage.getItem as ReturnType<typeof vi.fn>).mockReturnValue(JSON.stringify(mockUser));

      // Create a new instance to trigger constructor
      TestBed.resetTestingModule();
      TestBed.configureTestingModule({
        providers: [AuthStore, { provide: PLATFORM_ID, useValue: 'browser' }],
      });

      const newStore = TestBed.inject(AuthStore);

      expect(newStore.user()).toEqual(mockUser);
      expect(newStore.isAuthenticated()).toBe(true);
    });

    it('should handle invalid JSON in localStorage', () => {
      (localStorage.getItem as ReturnType<typeof vi.fn>).mockReturnValue('invalid-json');

      TestBed.resetTestingModule();
      TestBed.configureTestingModule({
        providers: [AuthStore, { provide: PLATFORM_ID, useValue: 'browser' }],
      });

      const newStore = TestBed.inject(AuthStore);

      expect(newStore.user()).toBeNull();
      expect(localStorage.removeItem).toHaveBeenCalled();
    });
  });
});
