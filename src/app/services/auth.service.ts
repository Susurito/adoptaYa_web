import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { ApiService } from './api.service';

export interface User {
  id: number;
  email: string;
  full_name: string;
  phone?: string;
  address?: string;
  role: string;
  is_active: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private currentUser = new BehaviorSubject<User | null>(null);
  public currentUser$ = this.currentUser.asObservable();

  private isAuthenticated = new BehaviorSubject<boolean>(false);
  public isAuthenticated$ = this.isAuthenticated.asObservable();

  constructor(private apiService: ApiService) {
    this.initializeAuth();
  }

  private initializeAuth(): void {
    if (this.apiService.isAuthenticated()) {
      // Intentar cargar usuario del token
      const token = this.apiService.getToken();
      if (token) {
        const user = this.parseJwt(token);
        this.currentUser.next(user as User);
        this.isAuthenticated.next(true);
      }
    }
  }

  login(email: string, password: string): Observable<any> {
    return this.apiService.login(email, password).pipe(
      tap((response: any) => {
        if (response.success && response.data.token) {
          this.apiService.saveToken(response.data.token);
          this.currentUser.next(response.data.user);
          this.isAuthenticated.next(true);
        }
      })
    );
  }

  register(email: string, password: string, fullName: string): Observable<any> {
    return this.apiService.register(email, password, fullName).pipe(
      tap((response: any) => {
        if (response.success && response.data.token) {
          this.apiService.saveToken(response.data.token);
          this.currentUser.next(response.data.user);
          this.isAuthenticated.next(true);
        }
      })
    );
  }

  logout(): void {
    this.apiService.logout();
    this.currentUser.next(null);
    this.isAuthenticated.next(false);
  }

  getCurrentUser(): User | null {
    return this.currentUser.value;
  }

  isLoggedIn(): boolean {
    return this.isAuthenticated.value;
  }

  private parseJwt(token: string): any {
    try {
      const base64Url = token.split('.')[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const jsonPayload = decodeURIComponent(
        atob(base64)
          .split('')
          .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
          .join('')
      );
      return JSON.parse(jsonPayload);
    } catch (error) {
      console.error('Error parsing JWT:', error);
      return null;
    }
  }
}
