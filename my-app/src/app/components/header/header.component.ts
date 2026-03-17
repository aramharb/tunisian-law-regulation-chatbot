import { Component, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { LoginComponent } from '../login/login.component';
import { SignupComponent } from '../signup/signup.component';

@Component({
  selector: 'app-header',
  imports: [RouterLink, RouterLinkActive, LoginComponent, SignupComponent],
  template: `
    <header class="mil-header">
      <div class="header-left">
        <a routerLink="/" class="logo">
          <span class="logo-icon">⚖️</span>
          <span class="logo-text">المنصة<span class="accent"> القانونية</span></span>
        </a>
        <nav class="nav-links">
          <a routerLink="/dashboard" routerLinkActive="active">لوحة التحكم</a>
          <a routerLink="/chatbot" routerLinkActive="active">المساعد القانوني</a>
        </nav>
      </div>
      <div class="header-right">
        @if (auth.isLoggedIn()) {
          <div class="user-info">
            <span class="user-avatar">{{ auth.user()!.fullName.charAt(0) }}</span>
            <span class="user-name">{{ auth.user()!.fullName }}</span>
            <button class="btn-logout" (click)="auth.logout()">تسجيل خروج</button>
          </div>
        } @else {
          <button class="btn-login" (click)="showLogin.set(true)">تسجيل دخول</button>
          <button class="btn-signup" (click)="showSignup.set(true)">إنشاء حساب</button>
        }
      </div>
    </header>

    @if (showLogin()) {
      <app-login
        (close)="showLogin.set(false)"
        (switchToSignup)="showLogin.set(false); showSignup.set(true)"
      />
    }
    @if (showSignup()) {
      <app-signup
        (close)="showSignup.set(false)"
        (switchToLogin)="showSignup.set(false); showLogin.set(true)"
      />
    }
  `,
  styles: [`
    .mil-header {
      display: flex; align-items: center; justify-content: space-between;
      padding: 0 2rem; height: 64px;
      background: #1e3a5f;
      box-shadow: 0 1px 3px rgba(0,0,0,0.1);
      position: sticky; top: 0; z-index: 100;
    }
    .header-left { display: flex; align-items: center; gap: 2.5rem; flex-direction: row-reverse; }
    .logo {
      display: flex; align-items: center; gap: .5rem;
      text-decoration: none; font-size: 1.25rem; font-weight: 700;
    }
    .logo-icon { font-size: 1.5rem; }
    .logo-text { color: #ffffff; letter-spacing: 1px; }
    .accent { color: #90cdf4; }
    .nav-links { display: flex; gap: 1.25rem; }
    .nav-links a {
      color: #b0c4de; text-decoration: none; font-size: .9rem;
      padding: .4rem .75rem; border-radius: 6px;
      transition: all .2s;
    }
    .nav-links a:hover { color: #ffffff; background: rgba(255,255,255,0.1); }
    .nav-links a.active { color: #ffffff; background: rgba(255,255,255,0.15); }
    .header-right { display: flex; align-items: center; gap: .75rem; }
    .user-info { display: flex; align-items: center; gap: .75rem; }
    .user-avatar {
      width: 34px; height: 34px; border-radius: 50%;
      background: linear-gradient(135deg, #2b6cb0, #2c5282);
      display: flex; align-items: center; justify-content: center;
      color: #fff; font-weight: 600; font-size: .85rem;
    }
    .user-name { color: #e2e8f0; font-size: .9rem; }
    .btn-login {
      background: transparent; border: 1px solid rgba(255,255,255,0.3);
      color: #e2e8f0; padding: .45rem 1.1rem; border-radius: 6px;
      cursor: pointer; font-size: .85rem; transition: all .2s;
    }
    .btn-login:hover { border-color: #90cdf4; color: #90cdf4; }
    .btn-signup {
      background: linear-gradient(135deg, #3182ce, #2b6cb0);
      border: none; color: #fff; padding: .5rem 1.1rem;
      border-radius: 6px; cursor: pointer; font-size: .85rem;
      font-weight: 600; transition: opacity .2s;
    }
    .btn-signup:hover { opacity: .9; }
    .btn-logout {
      background: transparent; border: 1px solid rgba(229,62,62,0.4);
      color: #fc8181; padding: .4rem .9rem; border-radius: 6px;
      cursor: pointer; font-size: .8rem; transition: all .2s;
    }
    .btn-logout:hover { background: rgba(229,62,62,0.15); border-color: #fc8181; }
  `]
})
export class HeaderComponent {
  showLogin = signal(false);
  showSignup = signal(false);

  constructor(public auth: AuthService) {}
}
