import { Component, signal, output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  imports: [FormsModule],
  template: `
    <div class="modal-overlay" (click)="close.emit()">
      <div class="modal-card" (click)="$event.stopPropagation()">
        <button class="modal-close" (click)="close.emit()">&times;</button>
        <div class="modal-header">
          <div class="shield-icon">⚖️</div>
          <h2>تسجيل الدخول</h2>
          <p class="subtitle">مرحبا بكم في المنصة القانونية</p>
        </div>
        <form (ngSubmit)="onLogin()" class="modal-form">
          @if (errorMsg()) {
            <div class="error-banner">{{ errorMsg() }}</div>
          }
          <div class="form-group">
            <label for="email">البريد الإلكتروني</label>
            <input
              id="email"
              type="email"
              [(ngModel)]="email"
              name="email"
              placeholder="أدخل بريدك الإلكتروني"
              required
            />
          </div>
          <div class="form-group">
            <label for="password">كلمة المرور</label>
            <input
              id="password"
              type="password"
              [(ngModel)]="password"
              name="password"
              placeholder="أدخل كلمة المرور"
              required
            />
          </div>
          <button type="submit" class="btn-primary">تسجيل الدخول</button>
          <p class="switch-text">
            ليس لديك حساب؟
            <a (click)="switchToSignup.emit()">أنشئ حساباً</a>
          </p>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .modal-overlay {
      position: fixed; inset: 0;
      background: rgba(0,0,0,.4);
      display: flex; align-items: center; justify-content: center;
      z-index: 1000;
      animation: fadeIn .2s ease;
    }
    .modal-card {
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-radius: 12px;
      padding: 2.5rem 2rem;
      width: 100%; max-width: 420px;
      position: relative;
      box-shadow: 0 20px 60px rgba(0,0,0,.15);
      animation: slideUp .3s ease;
    }
    .modal-close {
      position: absolute; top: 1rem; left: 1rem;
      background: none; border: none;
      color: #a0aec0; font-size: 1.5rem; cursor: pointer;
    }
    .modal-close:hover { color: #2d3748; }
    .modal-header { text-align: center; margin-bottom: 1.5rem; }
    .shield-icon { font-size: 2.5rem; margin-bottom: .5rem; }
    .modal-header h2 { color: #1a202c; margin: 0; font-size: 1.4rem; }
    .subtitle { color: #718096; font-size: .85rem; margin-top: .25rem; }
    .modal-form { display: flex; flex-direction: column; gap: 1rem; }
    .form-group { display: flex; flex-direction: column; gap: .35rem; }
    .form-group label { color: #4a5568; font-size: .8rem; text-transform: uppercase; letter-spacing: .5px; }
    .form-group input {
      background: #f7f8fa; border: 1px solid #cbd5e0; border-radius: 8px;
      padding: .75rem 1rem; color: #1a202c; font-size: .95rem;
      transition: border-color .2s;
    }
    .form-group input:focus { outline: none; border-color: #3182ce; }
    .btn-primary {
      background: linear-gradient(135deg, #2b6cb0, #2c5282);
      color: #fff; border: none; border-radius: 8px;
      padding: .85rem; font-size: 1rem; font-weight: 600;
      cursor: pointer; margin-top: .5rem;
      transition: opacity .2s;
    }
    .btn-primary:hover { opacity: .9; }
    .error-banner {
      background: #fff5f5; border: 1px solid #fc8181;
      color: #e53e3e; padding: .65rem 1rem; border-radius: 8px; font-size: .85rem;
    }
    .switch-text { text-align: center; color: #718096; font-size: .85rem; margin-top: .5rem; }
    .switch-text a { color: #3182ce; cursor: pointer; text-decoration: underline; }
    @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
    @keyframes slideUp { from { transform: translateY(30px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
  `]
})
export class LoginComponent {
  close = output();
  switchToSignup = output();

  email = '';
  password = '';
  errorMsg = signal('');

  constructor(private auth: AuthService) {}

  onLogin() {
    const success = this.auth.login(this.email, this.password);
    if (success) {
      this.close.emit();
    } else {
      this.errorMsg.set('بيانات الدخول غير صحيحة. يرجى المحاولة مرة أخرى.');
    }
  }
}
