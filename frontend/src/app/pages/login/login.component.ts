import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="login-page">
      <!-- Top line decoration -->
      <div class="top-line"></div>

      <!-- Background glow -->
      <div class="bg-glow"></div>

      <div class="login-container">
        <!-- Logo -->
        <div class="logo-mark">
          <svg width="36" height="36" viewBox="0 0 36 36" fill="none">
            <rect x="4" y="8" width="28" height="20" rx="2" stroke="#3d7fff" stroke-width="1.5"/>
            <rect x="4" y="8" width="4" height="20" fill="#3d7fff" opacity="0.4"/>
            <rect x="28" y="8" width="4" height="20" fill="#3d7fff" opacity="0.4"/>
            <line x1="11" y1="8" x2="11" y2="28" stroke="#3d7fff" stroke-width="0.75" opacity="0.3"/>
            <line x1="25" y1="8" x2="25" y2="28" stroke="#3d7fff" stroke-width="0.75" opacity="0.3"/>
            <circle cx="18" cy="18" r="5" stroke="#3d7fff" stroke-width="1.5"/>
            <circle cx="18" cy="18" r="2" fill="#3d7fff"/>
          </svg>
        </div>

        <h1 class="brand-title">ANDRADE</h1>
        <p class="brand-subtitle">PELÍCULAS</p>

        <div class="auth-badge">
          <div class="auth-badge-dot"></div>
          <span>INSTALADOR AUTORIZADO WINDOW BLUE</span>
        </div>

        <div class="card login-card">
          <p class="login-hint">Acesse o painel de gestão</p>

          @if (erro()) {
            <div class="error-msg">{{ erro() }}</div>
          }

          <div class="form-group">
            <label class="label" for="email">Email</label>
            <input id="email" type="email" [(ngModel)]="email" placeholder="admin@andrade.com" autocomplete="username"/>
          </div>
          <div class="form-group">
            <label class="label" for="senha">Senha</label>
            <input id="senha" type="password" [(ngModel)]="senha" placeholder="••••••" (keyup.enter)="entrar()" autocomplete="current-password"/>
          </div>

          <button id="btn-entrar" class="btn btn-primary btn-full" (click)="entrar()" [disabled]="carregando()">
            @if (carregando()) {
              <span class="spin"></span>
            } @else {
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/>
                <polyline points="10 17 15 12 10 7"/>
                <line x1="15" y1="12" x2="3" y2="12"/>
              </svg>
              Entrar
            }
          </button>

          <p class="login-footer-hint">Apenas a conta autorizada tem acesso</p>
        </div>
      </div>

      <p class="page-footer">Andrade Películas · Sistema interno</p>
    </div>
  `,
  styles: [`
    .login-page {
      min-height: 100dvh;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 24px;
      background: var(--bg);
      position: relative;
      overflow: hidden;
    }

    .top-line {
      position: absolute;
      top: 0; left: 0; right: 0;
      height: 3px;
      background: linear-gradient(90deg, transparent 0%, var(--blue) 30%, var(--blue-light) 70%, transparent 100%);
    }

    .bg-glow {
      position: absolute;
      width: 500px; height: 500px;
      border-radius: 50%;
      background: radial-gradient(circle, rgba(0,87,255,0.12) 0%, transparent 70%);
      top: -100px; left: 50%;
      transform: translateX(-50%);
      pointer-events: none;
    }

    .login-container {
      position: relative;
      width: 100%;
      max-width: 340px;
      text-align: center;
    }

    .logo-mark {
      width: 72px; height: 72px;
      margin: 0 auto 24px;
      border-radius: 20px;
      background: var(--blue-dim);
      border: 1px solid var(--blue-border);
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .brand-title {
      font-family: var(--font-display);
      font-size: 38px;
      letter-spacing: 0.04em;
      color: var(--text);
      line-height: 1;
      margin-bottom: 4px;
    }

    .brand-subtitle {
      font-family: var(--font-display);
      font-size: 16px;
      letter-spacing: 0.18em;
      color: var(--blue-light);
      margin-bottom: 8px;
    }

    .auth-badge {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      background: var(--blue-dim);
      border: 1px solid var(--blue-border);
      border-radius: 20px;
      padding: 4px 12px;
      margin-bottom: 40px;
    }

    .auth-badge-dot {
      width: 6px; height: 6px;
      border-radius: 50%;
      background: var(--blue-light);
    }

    .auth-badge span {
      font-size: 11px;
      color: var(--blue-light);
      letter-spacing: 0.06em;
      font-weight: 500;
    }

    .login-card {
      text-align: left;
    }

    .login-hint {
      font-size: 13px;
      color: var(--text-muted);
      margin-bottom: 16px;
      text-align: center;
    }

    .error-msg {
      background: var(--danger-dim);
      border: 1px solid rgba(239,68,68,0.3);
      color: var(--danger);
      border-radius: 10px;
      padding: 8px 12px;
      font-size: 13px;
      margin-bottom: 14px;
      text-align: center;
    }

    .login-footer-hint {
      font-size: 11px;
      color: var(--text-dim);
      text-align: center;
      margin-top: 12px;
    }

    .page-footer {
      position: absolute;
      bottom: 20px;
      font-size: 11px;
      color: var(--text-dim);
    }
  `]
})
export class LoginComponent {
  email = '';
  senha = '';
  carregando = signal(false);
  erro = signal('');

  constructor(private auth: AuthService, private router: Router) {}

  async entrar() {
    if (!this.email || !this.senha) {
      this.erro.set('Preencha email e senha');
      return;
    }
    this.carregando.set(true);
    this.erro.set('');
    try {
      await firstValueFrom(this.auth.login(this.email, this.senha));
      this.router.navigate(['/dashboard']);
    } catch {
      this.erro.set('Email ou senha inválidos');
    } finally {
      this.carregando.set(false);
    }
  }
}
