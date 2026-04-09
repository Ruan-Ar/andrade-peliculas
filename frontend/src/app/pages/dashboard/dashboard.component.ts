import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AgendamentoService, DashboardData, Agendamento } from '../../core/services/agendamento.service';
import { AppLayoutComponent } from '../../shared/components/app-layout/app-layout.component';

function fmtMoney(v: number) {
  return v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, AppLayoutComponent],
  template: `
    <app-layout>
      <div class="page-header">
        <p class="date-label">{{ dataLabel.toUpperCase() }}</p>
        <h2 class="page-title">Painel do dia</h2>
      </div>

      @if (carregando()) {
        <div class="empty-state"><span class="spin"></span></div>
      } @else {
        <!-- Métricas -->
        <div class="metric-grid">
          <div class="metric">
            <div class="metric-label">Agendados</div>
            <div class="metric-value blue">{{ dashboard()?.agendados ?? 0 }}</div>
          </div>
          <div class="metric">
            <div class="metric-label">Concluídos</div>
            <div class="metric-value">{{ dashboard()?.concluidos ?? 0 }}</div>
          </div>
          <div class="metric">
            <div class="metric-label">Faturamento</div>
            <div class="metric-value green" [style.font-size]="(dashboard()?.faturamento ?? 0) >= 1000 ? '16px' : '22px'">
              {{ fmtMoney(dashboard()?.faturamento ?? 0) }}
            </div>
          </div>
        </div>

        <!-- Agenda de hoje -->
        <div class="section-title">Agenda de hoje</div>
        <div class="card" style="margin-bottom: 20px">
          @if (!dashboard()?.agendamentosHoje?.length) {
            <div class="empty-state">Nenhum agendamento para hoje</div>
          } @else {
            @for (a of dashboard()!.agendamentosHoje; track a.id) {
              <div class="item-row">
                <div style="flex:1; min-width:0">
                  <div class="item-name">{{ a.nome }}</div>
                  <div class="item-sub">
                    {{ a.hora }}{{ a.servicosNomes?.length ? ' · ' + a.servicosNomes.join(', ') : '' }}
                  </div>
                  @if (a.pecasNomes?.length) {
                    <div class="item-sub" style="color: var(--text-dim)">Peças: {{ a.pecasNomes.join(', ') }}</div>
                  }
                  @if (a.obs) {
                    <div class="item-sub" style="font-style:italic;font-size:12px">Obs: {{ a.obs }}</div>
                  }
                  <div style="display:flex; align-items:center; gap:8px; margin-top:4px">
                    <span [class]="'badge badge-' + (a.status === 'concluido' ? 'done' : 'pending')">
                      {{ a.status === 'concluido' ? 'Concluído' : 'Pendente' }}
                    </span>
                    @if (a.valor > 0) {
                      <span style="font-size:12px; font-weight:600; color:var(--success)">{{ fmtMoney(a.valor) }}</span>
                    }
                  </div>
                </div>
                @if (a.status !== 'concluido') {
                  <button class="btn btn-success" [id]="'btn-concluir-' + a.id" (click)="concluirAg(a)">Concluir</button>
                }
              </div>
            }
          }
        </div>

        <!-- Concluídos hoje -->
        @if (dashboard()?.concluidosHoje?.length) {
          <div class="section-title">Concluídos hoje</div>
          <div class="card">
            @for (a of dashboard()!.concluidosHoje; track a.id) {
              <div class="item-row">
                <div style="flex:1; min-width:0">
                  <div class="item-name">{{ a.nome }}</div>
                  @if (a.servicosNomes?.length) {
                    <div class="item-sub">{{ a.servicosNomes.join(', ') }}</div>
                  }
                </div>
                @if (a.valor > 0) {
                  <div class="item-value">{{ fmtMoney(a.valor) }}</div>
                }
              </div>
            }
            <hr class="divider"/>
            <div style="display:flex; justify-content:space-between; align-items:center">
              <span style="font-size:13px; color:var(--text-muted); font-weight:500">Total do dia</span>
              <span style="font-size:17px; font-weight:600; color:var(--success)">{{ fmtMoney(dashboard()?.faturamento ?? 0) }}</span>
            </div>
          </div>
        }
      }
    </app-layout>
  `,
  styles: [`
    .page-header { margin-bottom: 20px; }
    .date-label { font-size: 12px; color: var(--text-dim); letter-spacing: 0.04em; margin-bottom: 2px; }
    .page-title { font-size: 22px; font-weight: 600; color: var(--text); }
  `]
})
export class DashboardComponent implements OnInit {
  dashboard = signal<DashboardData | null>(null);
  carregando = signal(true);

  readonly dias = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
  readonly meses = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
  readonly now = new Date();
  readonly dataLabel = `${this.dias[this.now.getDay()]}, ${this.now.getDate()} de ${this.meses[this.now.getMonth()]}`;

  fmtMoney = fmtMoney;

  constructor(private agSvc: AgendamentoService) {}

  ngOnInit() { this.carregar(); }

  carregar() {
    this.carregando.set(true);
    this.agSvc.getDashboard().subscribe({
      next: data => { this.dashboard.set(data); this.carregando.set(false); },
      error: () => this.carregando.set(false)
    });
  }

  concluirAg(a: Agendamento) {
    this.agSvc.concluir(a.id!).subscribe({ next: () => this.carregar() });
  }
}
