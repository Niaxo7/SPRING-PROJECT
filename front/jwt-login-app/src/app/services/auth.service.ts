import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import {
  LoginRequest,
  SignupRequest,
  UpdateProfileRequest,
  UserProfileResponse,
  DecodedToken,
} from '../models/auth.model';

@Injectable({ providedIn: 'root' })
export class AuthService {

  private readonly BASE_URL = 'http://localhost:8080';
  private readonly TOKEN_KEY = 'jwt_token';

  private _isLoggedIn$ = new BehaviorSubject<boolean>(this.hasToken());
  isLoggedIn$ = this._isLoggedIn$.asObservable();

  constructor(private http: HttpClient, private router: Router) {}

  login(credentials: LoginRequest): Observable<string> {
    return this.http
      .post(`${this.BASE_URL}/api/auth/signin`, credentials, { responseType: 'text' })
      .pipe(tap(token => {
        localStorage.setItem(this.TOKEN_KEY, token.trim());
        this._isLoggedIn$.next(true);
      }));
  }

  signup(data: SignupRequest): Observable<string> {
    return this.http
      .post(`${this.BASE_URL}/api/auth/signup`, data, { responseType: 'text' });
  }

  logout(): void {
    const token = this.getToken();
    if (token) {
      this.http
        .post(`${this.BASE_URL}/api/auth/logout`, null, {
          headers: { Authorization: `Bearer ${token}` },
          responseType: 'text',
        })
        .subscribe({ error: () => {} });
    }
    localStorage.removeItem(this.TOKEN_KEY);
    this._isLoggedIn$.next(false);
    this.router.navigate(['/login']);
  }

  requestPasswordReset(email: string): Observable<string> {
    return this.http.post(
      `${this.BASE_URL}/api/auth/reset-password/request`,
      email,
      { responseType: 'text', headers: { 'Content-Type': 'text/plain' } }
    );
  }

  confirmPasswordReset(token: string, newPassword: string): Observable<string> {
    return this.http.post(
      `${this.BASE_URL}/api/auth/reset-password/confirm?token=${encodeURIComponent(token)}`,
      newPassword,
      { responseType: 'text', headers: { 'Content-Type': 'text/plain' } }
    );
  }

  getProfile(): Observable<UserProfileResponse> {
    return this.http.get<UserProfileResponse>(`${this.BASE_URL}/api/profile/me`);
  }

  updateProfile(data: UpdateProfileRequest): Observable<UserProfileResponse> {
    return this.http.put<UserProfileResponse>(`${this.BASE_URL}/api/profile/me`, data);
  }

  getToken(): string | null { return localStorage.getItem(this.TOKEN_KEY); }
  hasToken(): boolean { return !!localStorage.getItem(this.TOKEN_KEY); }

  decodeToken(token: string): DecodedToken | null {
    try {
      const payload = token.split('.')[1];
      return JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/')));
    } catch { return null; }
  }

  isTokenExpired(): boolean {
    const token = this.getToken();
    if (!token) return true;
    const decoded = this.decodeToken(token);
    if (!decoded?.exp) return false;
    return (decoded.exp as number) * 1000 < Date.now();
  }
}
