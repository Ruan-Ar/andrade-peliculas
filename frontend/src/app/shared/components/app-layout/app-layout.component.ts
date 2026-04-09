import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { BottomNavComponent } from '../bottom-nav/bottom-nav.component';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [RouterModule, BottomNavComponent],
  template: `
    <div class="app-shell">
      <!-- Top bar -->
      <header class="top-bar">
        <div class="top-bar-logo">
          <svg width="20" height="20" viewBox="0 0 36 36" fill="none">
            <rect x="4" y="8" width="28" height="20" rx="2" stroke="#00b4d8" stroke-width="1.5"/>
            <rect x="4" y="8" width="4" height="20" fill="#00b4d8" opacity="0.4"/>
            <rect x="28" y="8" width="4" height="20" fill="#00b4d8" opacity="0.4"/>
            <circle cx="18" cy="18" r="5" stroke="#00b4d8" stroke-width="1.5"/>
            <circle cx="18" cy="18" r="2" fill="#00b4d8"/>
          </svg>
          <span class="top-bar-brand">Andrade <span class="top-bar-brand-accent">Películas</span></span>
        </div>
        <button class="btn-logout" (click)="logout()" title="Sair">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
            <polyline points="16 17 21 12 16 7"/>
            <line x1="21" y1="12" x2="9" y2="12"/>
          </svg>
        </button>
      </header>

      <!-- Content -->
      <main class="page-content">
        <ng-content></ng-content>
      </main>

      <!-- Bottom Nav -->
      <app-bottom-nav></app-bottom-nav>
    </div>
  `,
  styles: [`
    .app-shell {
      display: flex;
      flex-direction: column;
      min-height: 100dvh;
      max-width: 480px;
      margin: 0 auto;
      position: relative;
    }

    .top-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 14px 20px;
      border-bottom: 1px solid rgba(255,255,255,0.06);
      background: rgba(11,15,25,0.9);
      backdrop-filter: blur(12px);
      position: sticky;
      top: 0;
      z-index: 10;
    }

    .top-bar-logo {
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .top-bar-brand {
      font-family: 'Bebas Neue', sans-serif;
      font-size: 18px;
      letter-spacing: 0.05em;
      color: var(--text);
    }

    .top-bar-brand-accent {
      color: var(--blue-light);
    }

    .btn-logout {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 34px;
      height: 34px;
      border-radius: 10px;
      color: var(--text-dim);
      transition: all 0.15s;
    }

    .btn-logout:hover {
      background: var(--danger-dim);
      color: var(--danger);
    }

    .page-content {
      flex: 1;
      padding: 20px 20px 100px;
      overflow-y: auto;
    }
  `]
})
export class AppLayoutComponent {
  constructor(private auth: AuthService) {}
  logout() { this.auth.logout(); }
}
