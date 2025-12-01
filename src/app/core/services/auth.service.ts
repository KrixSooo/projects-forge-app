import { Injectable, inject, PLATFORM_ID } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { isPlatformBrowser } from '@angular/common';
import { Observable, of, throwError, timer } from 'rxjs';
import { catchError, map, tap, switchMap } from 'rxjs/operators';
import { AuthStore } from '../store/auth.store';
import { User, LoginCredentials, RegisterData, AuthTokens } from '../models/user.model';
import { ApiResponse } from '../models/api.model';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private authStore = inject(AuthStore);
  private platformId = inject(PLATFORM_ID);

  private readonly API_URL = '/api/auth';

  /**
   * Login with email and password
   */
  login(credentials: LoginCredentials): Observable<User> {
    this.authStore.setLoading(true);

    // Mock implementation - replace with real API call
    return this.mockLogin(credentials).pipe(
      tap((user) => this.authStore.loginSuccess(user)),
      catchError((error) => this.handleError(error))
    );
  }

  /**
   * Register a new user
   */
  register(data: RegisterData): Observable<User> {
    this.authStore.setLoading(true);

    // Mock implementation - replace with real API call
    return this.mockRegister(data).pipe(
      tap((user) => this.authStore.loginSuccess(user)),
      catchError((error) => this.handleError(error))
    );
  }

  /**
   * Logout current user
   */
  logout(): Observable<void> {
    this.authStore.logout();
    return of(void 0);
  }

  /**
   * Refresh access token using refresh token
   */
  refreshToken(): Observable<AuthTokens> {
    // Mock implementation - replace with real API call
    return this.mockRefreshToken().pipe(
      tap((tokens) => this.saveTokens(tokens)),
      catchError((error) => {
        this.authStore.logout();
        return throwError(() => error);
      })
    );
  }

  /**
   * Get current user profile
   */
  getCurrentUser(): Observable<User | null> {
    const user = this.authStore.user();
    if (user) {
      return of(user);
    }

    // Try to fetch from API if tokens exist
    if (this.hasTokens()) {
      return this.mockGetCurrentUser().pipe(
        tap((user) => {
          if (user) this.authStore.loginSuccess(user);
        }),
        catchError(() => of(null))
      );
    }

    return of(null);
  }

  /**
   * Update user profile
   */
  updateProfile(updates: Partial<User>): Observable<User> {
    this.authStore.setLoading(true);

    // Mock implementation
    return timer(500).pipe(
      map(() => {
        const currentUser = this.authStore.user();
        if (!currentUser) throw new Error('Not authenticated');
        return { ...currentUser, ...updates };
      }),
      tap((user) => {
        this.authStore.updateUser(updates);
        this.authStore.setLoading(false);
      }),
      catchError((error) => this.handleError(error))
    );
  }

  /**
   * Change password
   */
  changePassword(currentPassword: string, newPassword: string): Observable<void> {
    this.authStore.setLoading(true);

    // Mock implementation
    return timer(500).pipe(
      map(() => void 0),
      tap(() => this.authStore.setLoading(false)),
      catchError((error) => this.handleError(error))
    );
  }

  /**
   * Request password reset
   */
  requestPasswordReset(email: string): Observable<void> {
    this.authStore.setLoading(true);

    // Mock implementation
    return timer(500).pipe(
      map(() => void 0),
      tap(() => this.authStore.setLoading(false)),
      catchError((error) => this.handleError(error))
    );
  }

  /**
   * Reset password with token
   */
  resetPassword(token: string, newPassword: string): Observable<void> {
    this.authStore.setLoading(true);

    // Mock implementation
    return timer(500).pipe(
      map(() => void 0),
      tap(() => this.authStore.setLoading(false)),
      catchError((error) => this.handleError(error))
    );
  }

  // Token management
  private hasTokens(): boolean {
    if (!isPlatformBrowser(this.platformId)) return false;
    return !!localStorage.getItem('projectforge_tokens');
  }

  private saveTokens(tokens: AuthTokens): void {
    if (!isPlatformBrowser(this.platformId)) return;
    localStorage.setItem('projectforge_tokens', JSON.stringify(tokens));
  }

  getAccessToken(): string | null {
    if (!isPlatformBrowser(this.platformId)) return null;
    try {
      const tokens = localStorage.getItem('projectforge_tokens');
      return tokens ? JSON.parse(tokens).accessToken : null;
    } catch {
      return null;
    }
  }

  // Error handling
  private handleError(error: HttpErrorResponse | Error): Observable<never> {
    let message = "Une erreur inattendue s'est produite";

    if (error instanceof HttpErrorResponse) {
      switch (error.status) {
        case 400:
          message = 'Données invalides';
          break;
        case 401:
          message = 'Email ou mot de passe incorrect';
          break;
        case 403:
          message = 'Accès refusé';
          break;
        case 404:
          message = 'Ressource non trouvée';
          break;
        case 409:
          message = 'Cet email est déjà utilisé';
          break;
        case 429:
          message = 'Trop de tentatives, réessayez plus tard';
          break;
        case 500:
          message = 'Erreur serveur, réessayez plus tard';
          break;
        default:
          message = error.error?.message || message;
      }
    } else {
      message = error.message || message;
    }

    this.authStore.setError(message);
    return throwError(() => new Error(message));
  }

  // Mock implementations (replace with real API calls)
  private mockLogin(credentials: LoginCredentials): Observable<User> {
    return timer(800).pipe(
      map(() => {
        // Simulate validation
        if (credentials.email !== 'demo@projectforge.io' && credentials.password !== 'password') {
          throw { status: 401, message: 'Invalid credentials' } as HttpErrorResponse;
        }

        const user: User = {
          id: '1',
          email: credentials.email,
          name: 'Demo User',
          avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=demo',
          role: 'user',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };

        // Mock tokens
        this.saveTokens({
          accessToken: 'mock_access_token_' + Date.now(),
          refreshToken: 'mock_refresh_token_' + Date.now(),
          expiresIn: 3600,
        });

        return user;
      })
    );
  }

  private mockRegister(data: RegisterData): Observable<User> {
    return timer(1000).pipe(
      map(() => {
        const user: User = {
          id: Date.now().toString(),
          email: data.email,
          name: data.name,
          avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${data.email}`,
          role: 'user',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };

        // Mock tokens
        this.saveTokens({
          accessToken: 'mock_access_token_' + Date.now(),
          refreshToken: 'mock_refresh_token_' + Date.now(),
          expiresIn: 3600,
        });

        return user;
      })
    );
  }

  private mockRefreshToken(): Observable<AuthTokens> {
    return timer(300).pipe(
      map(() => ({
        accessToken: 'mock_access_token_' + Date.now(),
        refreshToken: 'mock_refresh_token_' + Date.now(),
        expiresIn: 3600,
      }))
    );
  }

  private mockGetCurrentUser(): Observable<User | null> {
    return timer(300).pipe(
      map(() => {
        if (!this.hasTokens()) return null;

        return {
          id: '1',
          email: 'demo@projectforge.io',
          name: 'Demo User',
          avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=demo',
          role: 'user' as const,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
      })
    );
  }
}
