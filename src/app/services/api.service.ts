import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private apiUrl = 'http://localhost:3000/api';
  private token: string | null = null;

  constructor(private http: HttpClient) {
    this.loadTokenFromStorage();
  }

  private loadTokenFromStorage(): void {
    this.token = localStorage.getItem('authToken');
  }

  // ============= PETS =============

  getPets(filters?: {
    species?: string;
    size?: string;
    ageRange?: string;
    searchTerm?: string;
  }): Observable<any> {
    let params = new HttpParams();

    if (filters) {
      if (filters.species && filters.species !== 'all') {
        params = params.set('species', filters.species);
      }
      if (filters.size && filters.size !== 'all') {
        params = params.set('size', filters.size);
      }
      if (filters.ageRange && filters.ageRange !== 'all') {
        params = params.set('ageRange', filters.ageRange);
      }
      if (filters.searchTerm) {
        params = params.set('searchTerm', filters.searchTerm);
      }
    }

    const url = `${this.apiUrl}/pets`;
    console.log('Making getPets request to:', url, 'with params:', params);
    return this.http.get(url, { params }).pipe(
      tap(response => {
        console.log('getPets response received:', response);
      }),
      catchError(error => {
        console.error('getPets error:', error);
        throw error;
      })
    );
  }

  getPetById(id: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/pets/${id}`);
  }

  createPet(pet: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/pets`, pet, {
      headers: { 'Authorization': `Bearer ${this.getToken()}` }
    });
  }

  updatePet(id: number, pet: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/pets/${id}`, pet, {
      headers: { 'Authorization': `Bearer ${this.getToken()}` }
    });
  }

  deletePet(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/pets/${id}`, {
      headers: { 'Authorization': `Bearer ${this.getToken()}` }
    });
  }

  // ============= AUTH =============

  register(email: string, password: string, fullName: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/auth/register`, {
      email,
      password,
      full_name: fullName
    });
  }

  login(email: string, password: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/auth/login`, {
      email,
      password
    });
  }

  verifyToken(): Observable<any> {
    return this.http.get(`${this.apiUrl}/auth/verify`, {
      headers: { 'Authorization': `Bearer ${this.getToken()}` }
    });
  }

  saveToken(token: string): void {
    this.token = token;
    localStorage.setItem('authToken', token);
  }

  getToken(): string | null {
    return this.token || localStorage.getItem('authToken');
  }

  logout(): void {
    this.token = null;
    localStorage.removeItem('authToken');
  }

  isAuthenticated(): boolean {
    return !!this.getToken();
  }

  // ============= USERS =============

  getUserById(id: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/users/${id}`, {
      headers: { 'Authorization': `Bearer ${this.getToken()}` }
    });
  }

  updateUser(id: number, userData: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/users/${id}`, userData, {
      headers: { 'Authorization': `Bearer ${this.getToken()}` }
    });
  }

  // ============= APPLICATIONS =============

  createApplication(data: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/applications`, data, {
      headers: { 'Authorization': `Bearer ${this.getToken()}` }
    });
  }

  getApplications(filters?: { status?: string; pet_id?: number }): Observable<any> {
    let params = new HttpParams();

    if (filters?.status) {
      params = params.set('status', filters.status);
    }
    if (filters?.pet_id) {
      params = params.set('pet_id', filters.pet_id.toString());
    }

    return this.http.get(`${this.apiUrl}/applications`, {
      params,
      headers: { 'Authorization': `Bearer ${this.getToken()}` }
    });
  }

  getApplicationById(id: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/applications/${id}`, {
      headers: { 'Authorization': `Bearer ${this.getToken()}` }
    });
  }

  updateApplicationStatus(id: number, status: string): Observable<any> {
    return this.http.put(
      `${this.apiUrl}/applications/${id}`,
      { status },
      { headers: { 'Authorization': `Bearer ${this.getToken()}` } }
    );
  }

  deleteApplication(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/applications/${id}`, {
      headers: { 'Authorization': `Bearer ${this.getToken()}` }
    });
  }

  // ============= STATISTICS =============

  getStatistics(): Observable<any> {
    return this.http.get(`${this.apiUrl}/statistics`);
  }
}
