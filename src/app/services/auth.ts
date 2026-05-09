import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, firstValueFrom, tap } from 'rxjs';
import { ApiService } from './api';

export interface User {
  id: string;
  email: string;
  name: string;
  level: string;
  xp: number;
  streak: number;
  dailyGoal: number;
  dailyProgress: number;
  wordsLearned: number;
  lessonsCompleted: number;
  achievements: string[];
  joinDate: string;
  role?: string;
}

interface AuthResponse {
  token: string;
  user: User;
}

interface MeResponse {
  user: User;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private user$ = new BehaviorSubject<User | null>(this.readCachedUser());

  constructor(private api: ApiService) {
    if (this.token() && this.user$.value) {
      // Fire-and-forget refresh so the dashboard reflects up-to-date streak,
      // XP, and daily progress (which roll over by UTC date on the server).
      this.refresh().catch(() => this.clear());
    }
  }

  readonly userChanges: Observable<User | null> = this.user$.asObservable();

  isLoggedIn(): boolean {
    return !!this.token() && !!this.user$.value;
  }

  isOnboarded(): boolean {
    const u = this.user$.value;
    return !!u && !!u.level;
  }

  getUser(): User | null {
    return this.user$.value;
  }

  token(): string | null {
    return localStorage.getItem('ll_token');
  }

  async login(email: string, password: string): Promise<boolean> {
    try {
      const res = await firstValueFrom(
        this.api.post<AuthResponse>('/auth/login', { email, password })
      );
      this.persist(res.token, res.user);
      return true;
    } catch {
      return false;
    }
  }

  async register(name: string, email: string, password: string): Promise<{ ok: boolean; error?: string }> {
    try {
      const res = await firstValueFrom(
        this.api.post<AuthResponse>('/auth/register', { name, email, password })
      );
      this.persist(res.token, res.user);
      return { ok: true };
    } catch (err: any) {
      const code = err?.error?.error;
      if (code === 'email_taken') return { ok: false, error: 'Email already registered' };
      return { ok: false, error: 'Registration failed' };
    }
  }

  async setLevel(level: string): Promise<void> {
    const res = await firstValueFrom(this.api.patch<MeResponse>('/auth/me/level', { level }));
    this.user$.next(res.user);
    localStorage.setItem('ll_user', JSON.stringify(res.user));
  }

  async refresh(): Promise<User | null> {
    const res = await firstValueFrom(this.api.get<MeResponse>('/auth/me'));
    this.user$.next(res.user);
    localStorage.setItem('ll_user', JSON.stringify(res.user));
    return res.user;
  }

  /** Replace the cached user with a server-issued one (e.g. after lesson completion). */
  setUser(user: User) {
    this.user$.next(user);
    localStorage.setItem('ll_user', JSON.stringify(user));
  }

  async deleteAccount(): Promise<void> {
    await firstValueFrom(this.api.delete<void>('/users/me'));
    this.clear();
  }

  logout() {
    this.clear();
  }

  private persist(token: string, user: User) {
    localStorage.setItem('ll_token', token);
    localStorage.setItem('ll_user', JSON.stringify(user));
    this.user$.next(user);
  }

  private clear() {
    localStorage.removeItem('ll_token');
    localStorage.removeItem('ll_user');
    this.user$.next(null);
  }

  private readCachedUser(): User | null {
    const raw = localStorage.getItem('ll_user');
    return raw ? JSON.parse(raw) : null;
  }
}
