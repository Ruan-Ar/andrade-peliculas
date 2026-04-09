import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { EstoqueService, HistoricoEstoque } from '../../core/services/estoque.service';
import { AppLayoutComponent } from '../../shared/components/app-layout/app-layout.component';

function fmtDateTime(d: string) {
  if (!d) return '';
  const dt = new Date(d);
  return dt.toLocaleDateString('pt-BR') + ' às ' + dt.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
}

@Component({
  selector: 'app-historico-estoque',
  standalone: true,
  imports: [CommonModule, RouterModule, AppLayoutComponent],
  template: `
    <app-layout>
      <div style="display:flex; align-items:center; gap:12px; margin-bottom:20px">
        <a routerLink="/estoque" class="btn btn-ghost" style="padding:8px 12px; font-size:13px">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="15 18 9 12 15 6"/>
          </svg>
        </a>
        <h2 style="font-size:22px; font-weight:600">Histórico de Estoque</h2>
      </div>

      @if (carregando()) {
        <div class="empty-state"><span class="spin"></span></div>
      } @else if (historico().length === 0) {
        <div class="empty-state">Nenhuma movimentação registrada</div>
      } @else {
        <div class="card">
          @for (h of historico(); track h.id) {
            <div class="item-row">
              <div style="flex:1; min-width:0">
                <div class="item-name">{{ h.itemNome }}</div>
                <div class="item-sub">{{ h.motivo || '—' }}</div>
                <div class="item-sub" style="color:var(--text-dim); font-size:11px">{{ fmtDateTime(h.criadoEm || h.data) }}</div>
              </div>
              <div style="display:flex; flex-direction:column; align-items:flex-end; gap:4px">
                <span [class]="'badge badge-' + h.tipo.toLowerCase()">{{ h.tipo }}</span>
                <span style="font-size:14px; font-weight:600" [style.color]="h.tipo === 'ENTRADA' ? 'var(--success)' : 'var(--danger)'">
                  {{ h.tipo === 'ENTRADA' ? '+' : '-' }}{{ h.quantidade }}
                </span>
              </div>
            </div>
          }
        </div>
      }
    </app-layout>
  `
})
export class HistoricoEstoqueComponent implements OnInit {
  historico = signal<HistoricoEstoque[]>([]);
  carregando = signal(true);
  fmtDateTime = fmtDateTime;

  constructor(private estSvc: EstoqueService) {}

  ngOnInit() {
    this.estSvc.historico().subscribe({
      next: data => { this.historico.set(data); this.carregando.set(false); },
      error: () => this.carregando.set(false)
    });
  }
}
