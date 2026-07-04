import { Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/api-response.model';
import {
  AuthResponse,
  ChangePasswordRequest,
  LoginRequest,
  RegisterBusinessRequest,
  RegisterCustomerRequest,
  UpdateProfileRequest,
  User
} from '../models/user.model';

const ACCESS_TOKEN_KEY = 'th_access_token';
const REFRESH_TOKEN_KEY = 'th_refresh_token';
const USER_KEY = 'th_user';

/**
 * Manages authentication state: login, registration, token storage,
 * and the currently authenticated user.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {

  private readonly baseUrl = `${environment.apiUrl}/auth`;
  private readonly usersUrl = `${environment.apiUrl}/users`;

  /** The currently authenticated user, or null if logged out. */
  readonly currentUser = signal<User | null>(this.readStoredUser());

  /** True if a user is currently authenticated. */
  readonly isLoggedIn = computed(() => this.currentUser() !== null);

  /** Convenience accessor for the current user's role. */
  readonly currentRole = computed(() => this.currentUser()?.role ?? null);

  /** Business and admin accounts can browse the catalog but never buy - they manage a shop, not shop on it. Guests and customers can. */
  readonly canShop = computed(() => {
    const role = this.currentRole();
    return role === null || role === 'CUSTOMER';
  });

  private refreshTimer: any = null;
  private isRefreshing = false;

  constructor(private http: HttpClient) {
    // Keep the session alive: refresh the access token well before it
    // expires (every 45 minutes), and also immediately when the user
    // returns to the tab after being away. This prevents the "logged
    // out after a few minutes of inactivity" problem — the token stays
    // fresh as long as the browser tab exists.
    this.startAutoRefresh();

    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible' && this.isLoggedIn()) {
        this.silentRefresh();
      }
    });
  }

  /** Proactively refresh token every 45 minutes so it never expires during use. */
  private startAutoRefresh(): void {
    this.stopAutoRefresh();
    if (this.isLoggedIn()) {
      // Refresh every 45 minutes (access token lasts 60 minutes)
      this.refreshTimer = setInterval(() => this.silentRefresh(), 45 * 60 * 1000);
    }
  }

  private stopAutoRefresh(): void {
    if (this.refreshTimer) {
      clearInterval(this.refreshTimer);
      this.refreshTimer = null;
    }
  }

  /** Try to refresh without interrupting the user. If it fails, do nothing — the
   *  401 interceptor will catch it on the next real API call. */
  private silentRefresh(): void {
    if (this.isRefreshing || !this.getRefreshToken()) return;
    this.isRefreshing = true;
    this.refreshToken().subscribe({
      next: () => { this.isRefreshing = false; },
      error: () => { this.isRefreshing = false; }
    });
  }

  registerCustomer(request: RegisterCustomerRequest): Observable<ApiResponse<AuthResponse>> {
    return this.http.post<ApiResponse<AuthResponse>>(`${this.baseUrl}/register/customer`, request)
      .pipe(tap(res => this.handleAuthSuccess(res.data)));
  }

  registerBusiness(request: RegisterBusinessRequest): Observable<ApiResponse<AuthResponse>> {
    return this.http.post<ApiResponse<AuthResponse>>(`${this.baseUrl}/register/business`, request)
      .pipe(tap(res => this.handleAuthSuccess(res.data)));
  }

  login(request: LoginRequest): Observable<ApiResponse<AuthResponse>> {
    return this.http.post<ApiResponse<AuthResponse>>(`${this.baseUrl}/login`, request)
      .pipe(tap(res => this.handleAuthSuccess(res.data)));
  }

  socialLogin(payload: { provider: 'GOOGLE' | 'FACEBOOK' | 'APPLE'; token: string; firstName?: string; lastName?: string }): Observable<ApiResponse<AuthResponse>> {
    return this.http.post<ApiResponse<AuthResponse>>(`${this.baseUrl}/social-login`, payload)
      .pipe(tap(res => this.handleAuthSuccess(res.data)));
  }

  refreshToken(): Observable<ApiResponse<AuthResponse>> {
    const refreshToken = this.getRefreshToken();
    return this.http.post<ApiResponse<AuthResponse>>(`${this.baseUrl}/refresh`, { refreshToken })
      .pipe(tap(res => this.handleAuthSuccess(res.data)));
  }

  verifyEmail(email: string, code: string): Observable<ApiResponse<void>> {
    return this.http.post<ApiResponse<void>>(`${this.baseUrl}/verify-email`, { email, code })
      .pipe(tap(() => this.markVerified('emailVerified')));
  }

  verifyMobile(email: string, code: string): Observable<ApiResponse<void>> {
    return this.http.post<ApiResponse<void>>(`${this.baseUrl}/verify-mobile`, { email, code })
      .pipe(tap(() => this.markVerified('mobileVerified')));
  }

  resendOtp(email: string, channel: 'EMAIL' | 'MOBILE'): Observable<ApiResponse<void>> {
    return this.http.post<ApiResponse<void>>(`${this.baseUrl}/resend-otp`, { email, channel });
  }

  private markVerified(field: 'emailVerified' | 'mobileVerified'): void {
    const user = this.currentUser();
    if (user) {
      this.setCurrentUser({ ...user, [field]: true });
    }
  }

  updateProfile(request: UpdateProfileRequest): Observable<ApiResponse<User>> {
    return this.http.put<ApiResponse<User>>(`${this.usersUrl}/me`, request)
      .pipe(tap(res => this.setCurrentUser(res.data)));
  }

  changePassword(request: ChangePasswordRequest): Observable<ApiResponse<void>> {
    return this.http.put<ApiResponse<void>>(`${this.usersUrl}/me/password`, request);
  }

  logout(): void {
    this.stopAutoRefresh();
    localStorage.removeItem(ACCESS_TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    this.currentUser.set(null);
  }

  getAccessToken(): string | null {
    return localStorage.getItem(ACCESS_TOKEN_KEY);
  }

  getRefreshToken(): string | null {
    return localStorage.getItem(REFRESH_TOKEN_KEY);
  }

  private handleAuthSuccess(auth: AuthResponse): void {
    localStorage.setItem(ACCESS_TOKEN_KEY, auth.accessToken);
    localStorage.setItem(REFRESH_TOKEN_KEY, auth.refreshToken);
    this.setCurrentUser(auth.user);
    this.startAutoRefresh();
  }

  private setCurrentUser(user: User): void {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    this.currentUser.set(user);
  }

  private readStoredUser(): User | null {
    const raw = localStorage.getItem(USER_KEY);
    if (!raw) {
      return null;
    }
    try {
      return JSON.parse(raw) as User;
    } catch {
      return null;
    }
  }
}
