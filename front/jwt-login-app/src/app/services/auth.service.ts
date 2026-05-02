import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { LoginRequest, SignupRequest, DecodedToken } from '../models/auth.model';

@Injectable({ providedIn: 'root' })
export class AuthService {

  // ── CONFIGURE YOUR SPRING BOOT BASE URL HERE ──────────────────────────────
  private readonly BASE_URL = 'http://localhost:8080';

  private readonly LOGIN_PATH         = '/api/auth/signin';
  private readonly SIGNUP_PATH        = '/api/auth/signup';
  private readonly RESET_PASSWORD_PATH = '/api/auth/reset-password';

  private readonly TOKEN_KEY = 'jwt_token';

  private _isLoggedIn$ = new BehaviorSubject<boolean>(this.hasToken());
  isLoggedIn$ = this._isLoggedIn$.asObservable();

  constructor(private http: HttpClient, private router: Router) {}

  /** Login — returns a raw JWT string */
  login(credentials: LoginRequest): Observable<string> {
    return this.http
      .post(`${this.BASE_URL}${this.LOGIN_PATH}`, credentials, { responseType: 'text' })
      .pipe(tap(token => {
        localStorage.setItem(this.TOKEN_KEY, token.trim());
        this._isLoggedIn$.next(true);
      }));
  }

  /** Signup — returns a plain string e.g. "user added successfully" */
  signup(data: SignupRequest): Observable<string> {
    return this.http
      .post(`${this.BASE_URL}${this.SIGNUP_PATH}`, data, { responseType: 'text' });
  }

  /** Reset password — sends email, returns "password sent successfully" */
  resetPassword(username: string): Observable<string> {
    return this.http
      .post(`${this.BASE_URL}${this.RESET_PASSWORD_PATH}`, { username }, { responseType: 'text' });
  }

  logout(): void {
    localStorage.removeItem(this.TOKEN_KEY);
    this._isLoggedIn$.next(false);
    this.router.navigate(['/login']);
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
    return decoded.exp * 1000 < Date.now();
  }
}
