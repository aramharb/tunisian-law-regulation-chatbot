import { Injectable, signal, computed } from '@angular/core';

export interface User {
  id: string;
  fullName: string;
  email: string;
  rank?: string;
  unit?: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private currentUser = signal<User | null>(null);

  isLoggedIn = computed(() => this.currentUser() !== null);
  user = computed(() => this.currentUser());

  login(email: string, password: string): boolean {
    // Simulated login — replace with real API call
    if (email && password) {
      this.currentUser.set({
        id: crypto.randomUUID(),
        fullName: 'أحمد الخالدي',
        email,
        rank: '',
        unit: 'القسم القانوني',
      });
      return true;
    }
    return false;
  }

  signup(fullName: string, email: string, password: string, rank?: string, unit?: string): boolean {
    if (fullName && email && password) {
      this.currentUser.set({
        id: crypto.randomUUID(),
        fullName,
        email,
        rank: rank || '',
        unit: unit || '',
      });
      return true;
    }
    return false;
  }

  logout(): void {
    this.currentUser.set(null);
  }
}
