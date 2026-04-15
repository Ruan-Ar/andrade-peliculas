import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AgendamentoService, Agendamento } from '../../core/services/agendamento.service';
import { AppLayoutComponent } from '../../shared/components/app-layout/app-layout.component';

function fmtDate(d: string) {
  if (!d) return '';
  const [y, m, dia] = d.split('-');
  return `${dia}/${m}/${y}`;
}
function fmtMoney(v: number) { return v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }); }

@Component({
  selector: 'app-historico-agenda',
  standalone: true,
  imports: [CommonModule, RouterModule, AppLayoutComponent],
  template: `
    <app-layout>
      <!-- Cabeçalho -->
      <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:20px">
        <div style="display:flex; align-items:center; gap:10px">
          <a routerLink="/agenda" id="btn-voltar-agenda"
            style="display:flex; align-items:center; color:var(--text-dim); text-decoration:none">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
              <polyline points="15 18 9 12 15 6"/>
            </svg>
          </a>
          <h2 style="font-size:22px; font-weight:600">Histórico</h2>
        </div>
        <span style="font-size:13px; color:var(--text-dim)">{{ concluidos().length }} concluído(s)</span>
      </div>

      <!-- Resumo financeiro -->
      @if (concluidos().length > 0) {
        <div class="card" style="margin-bottom:16px; display:flex; justify-content:space-between; align-items:center; padding:14px 18px">
          <div>
            <div style="font-size:11px; color:var(--text-dim); text-transform:uppercase; letter-spacing:0.06em; margin-bottom:2px">Total faturado</div>
            <div style="font-size:20px; font-weight:700; color:var(--success)">{{ fmtMoney(totalFaturado()) }}</div>
          </div>
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="var(--success)" stroke-width="1.5" opacity="0.4">
            <line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
          </svg>
        </div>
      }

      <!-- Lista -->
      @if (carregando()) {
        <div class="empty-state"><span class="spin"></span></div>
      } @else if (concluidos().length === 0) {
        <div class="empty-state">Nenhum agendamento concluído ainda</div>
      } @else {
        <div class="card">
          @for (a of concluidos(); track a.id) {
            <div class="item-row">
              <div style="flex:1; min-width:0">
                <div class="item-name">{{ a.nome }}</div>
                <div class="item-sub">
                  {{ fmtDate(a.data) }} às {{ a.hora }}{{ a.telefone ? ' · ' + a.telefone : '' }}
                </div>
                @if (a.servicosNomes?.length) {
                  <div class="item-sub" style="margin-top:2px">{{ a.servicosNomes.join(', ') }}</div>
                }
                @if (a.pecasNomes?.length) {
                  <div class="item-sub" style="margin-top:2px; color:var(--text-dim)">Peças: {{ a.pecasNomes.join(', ') }}</div>
                }
                @if (a.obs) {
                  <div class="item-sub" style="margin-top:4px; font-style:italic; font-size:12px">Obs: {{ a.obs }}</div>
                }
                <div style="display:flex; align-items:center; gap:8px; margin-top:5px; flex-wrap:wrap">
                  <span class="badge badge-done">Concluído</span>
                  @if (a.concluidoEm) {
                    <span style="font-size:11px; color:var(--text-dim)">em {{ fmtDate(a.concluidoEm) }}</span>
                  }
                  @if (a.valor > 0) {
                    <span style="font-size:13px; font-weight:600; color:var(--success)">{{ fmtMoney(a.valor) }}</span>
                  }
                </div>
              </div>
            </div>
          }
        </div>
      }
    </app-layout>
  `
})
export class HistoricoAgendaComponent implements OnInit {
  agendamentos = signal<Agendamento[]>([]);
  carregando = signal(true);

  concluidos = () => this.agendamentos().filter(a => a.status === 'concluido')
    .sort((a, b) => b.concluidoEm?.localeCompare(a.concluidoEm ?? '') ?? 0);

  totalFaturado = () => this.concluidos().reduce((acc, a) => acc + (a.valor ?? 0), 0);

  fmtMoney = fmtMoney;
  fmtDate = fmtDate;

  constructor(private agSvc: AgendamentoService) {}

  ngOnInit() {
    this.agSvc.listar().subscribe(data => {
      this.agendamentos.set(data);
      this.carregando.set(false);
    });
  }
}
