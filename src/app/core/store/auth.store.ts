import { Injectable, computed, signal, inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { User, AuthTokens } from '../models/user.model';

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

const initialState: AuthState = {
  user: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,
};

@Injectable({ providedIn: 'root' })
export class AuthStore {
  private platformId = inject(PLATFORM_ID);

  // Private state
  private readonly state = signal<AuthState>(initialState);

  // Public selectors (computed)
  readonly user = computed(() => this.state().user);
  readonly isAuthenticated = computed(() => this.state().isAuthenticated);
  readonly isLoading = computed(() => this.state().isLoading);
  readonly error = computed(() => this.state().error);
  readonly userEmail = computed(() => this.state().user?.email ?? null);
  readonly userName = computed(() => this.state().user?.name ?? null);
  readonly userAvatar = computed(() => this.state().user?.avatar ?? null);

  constructor() {
    // Restore session from storage on init (browser only)
    if (isPlatformBrowser(this.platformId)) {
      this.restoreSession();
    }
  }

  // Actions
  setLoading(isLoading: boolean): void {
    this.state.update((state) => ({ ...state, isLoading, error: null }));
  }

  setError(error: string): void {
    this.state.update((state) => ({ ...state, error, isLoading: false }));
  }

  clearError(): void {
    this.state.update((state) => ({ ...state, error: null }));
  }

  loginSuccess(user: User): void {
    this.state.update(() => ({
      user,
      isAuthenticated: true,
      isLoading: false,
      error: null,
    }));

    // Persist user to storage (browser only)
    if (isPlatformBrowser(this.platformId)) {
      this.saveSession(user);
    }
  }

  logout(): void {
    this.state.set(initialState);

    // Clear storage (browser only)
    if (isPlatformBrowser(this.platformId)) {
      this.clearSession();
    }
  }

  updateUser(updates: Partial<User>): void {
    this.state.update((state) => {
      if (!state.user) return state;
      const updatedUser = { ...state.user, ...updates };

      // Persist updated user (browser only)
      if (isPlatformBrowser(this.platformId)) {
        this.saveSession(updatedUser);
      }

      return { ...state, user: updatedUser };
    });
  }

  // Session persistence (localStorage)
  private saveSession(user: User): void {
    try {
      localStorage.setItem('projectforge_user', JSON.stringify(user));
    } catch (e) {
      console.warn('Failed to save session:', e);
    }
  }

  private restoreSession(): void {
    try {
      const stored = localStorage.getItem('projectforge_user');
      if (stored) {
        const user = JSON.parse(stored) as User;
        this.state.update((state) => ({
          ...state,
          user,
          isAuthenticated: true,
        }));
      }
    } catch (e) {
      console.warn('Failed to restore session:', e);
      this.clearSession();
    }
  }

  private clearSession(): void {
    try {
      localStorage.removeItem('projectforge_user');
      localStorage.removeItem('projectforge_tokens');
    } catch (e) {
      console.warn('Failed to clear session:', e);
    }
  }
}
