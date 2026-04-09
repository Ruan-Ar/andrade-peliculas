import { Component, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { EstoqueService, ItemEstoque } from '../../core/services/estoque.service';
import { AppLayoutComponent } from '../../shared/components/app-layout/app-layout.component';

function fmtMoney(v: number) { return v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }); }

@Component({
  selector: 'app-estoque',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, AppLayoutComponent],
  template: `
    <app-layout>
      <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:20px">
        <h2 style="font-size:22px; font-weight:600">Estoque</h2>
        <div style="display:flex; gap:8px">
          <a routerLink="/estoque/historico" class="btn btn-ghost" id="btn-historico" style="padding:8px 14px; font-size:13px">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 .49-4.9"/>
            </svg>
            Histórico
          </a>
          <button id="btn-novo-item" class="btn btn-primary" style="padding:8px 16px; font-size:13px"
            (click)="showForm() ? showForm.set(false) : abrirForm()">
            {{ showForm() ? 'Cancelar' : '+ Novo' }}
          </button>
        </div>
      </div>

      <!-- Métricas -->
      <div class="metric-grid">
        <div class="metric">
          <div class="metric-label">Itens</div>
          <div class="metric-value blue">{{ itens().length }}</div>
        </div>
        <div class="metric">
          <div class="metric-label">Investido</div>
          <div class="metric-value" style="font-size:16px">{{ fmtMoney(totalInvestido()) }}</div>
        </div>
        <div class="metric">
          <div class="metric-label">Lucro Pot.</div>
          <div class="metric-value green" style="font-size:16px">{{ fmtMoney(lucroPotencial()) }}</div>
        </div>
      </div>

      @if (showForm()) {
        <div class="card" style="margin-bottom:20px">
          <div class="form-group">
            <label class="label" for="item-nome">Nome do item</label>
            <input id="item-nome" [(ngModel)]="nome" placeholder="Ex: Película 5% Rolo"/>
          </div>
          <div style="display:grid; grid-template-columns:1fr 1fr 1fr; gap:10px">
            <div class="form-group">
              <label class="label" for="item-vcompra">Compra (R$)</label>
              <input id="item-vcompra" type="number" [(ngModel)]="valorCompra" placeholder="0,00" min="0" step="0.01"/>
            </div>
            <div class="form-group">
              <label class="label" for="item-vvenda">Venda (R$)</label>
              <input id="item-vvenda" type="number" [(ngModel)]="valorVenda" placeholder="0,00" min="0" step="0.01"/>
            </div>
            <div class="form-group">
              <label class="label" for="item-qtd">Quantidade</label>
              <input id="item-qtd" type="number" [(ngModel)]="quantidade" placeholder="0" min="0"/>
            </div>
          </div>
          <button id="btn-salvar-item" class="btn btn-primary btn-full" (click)="salvar()" [disabled]="saving()">
            @if (saving()) { <span class="spin"></span> } @else { Salvar item }
          </button>
        </div>
      }

      @if (carregando()) {
        <div class="empty-state"><span class="spin"></span></div>
      } @else if (itens().length === 0) {
        <div class="empty-state">Nenhum item no estoque</div>
      } @else {
        <div class="card">
          @for (item of itens(); track item.id) {
            <div class="item-row">
              <div style="flex:1; min-width:0">
                <div class="item-name">{{ item.nome }}</div>
                <div class="item-sub">
                  Compra: {{ fmtMoney(item.valorCompra) }} · Venda: {{ fmtMoney(item.valorVenda) }}
                </div>
                <!-- Qtd + ajuste -->
                <div style="display:flex; align-items:center; gap:8px; margin-top:6px">
                  <button [id]="'btn-minus-' + item.id" class="qty-btn" (click)="ajustar(item, -1)" [disabled]="item.quantidade <= 0">−</button>
                  <span class="qty-val" [class.low]="item.quantidade <= 2">{{ item.quantidade }}</span>
                  <button [id]="'btn-plus-' + item.id" class="qty-btn" (click)="ajustar(item, 1)">+</button>
                  <span style="font-size:11px; color:var(--text-dim)">embalagens</span>
                </div>
              </div>
              <div style="display:flex; flex-direction:column; gap:6px; align-items:flex-end">
                @if (item.valorVenda > 0) {
                  <div class="item-value">{{ fmtMoney(item.valorVenda * item.quantidade) }}</div>
                }
                <button [id]="'btn-del-item-' + item.id" class="btn btn-danger" (click)="remover(item.id!)">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
                    <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6m4-6v6"/><path d="M9 6V4h6v2"/>
                  </svg>
                </button>
              </div>
            </div>
          }
        </div>
      }
    </app-layout>
  `,
  styles: [`
    .qty-btn {
      width: 28px; height: 28px;
      border-radius: 8px;
      border: 1px solid var(--border);
      color: var(--text-muted);
      font-size: 18px;
      line-height: 1;
      display: flex; align-items: center; justify-content: center;
      transition: all 0.15s;
    }
    .qty-btn:hover:not(:disabled) { border-color: var(--blue-border); color: var(--blue-light); }
    .qty-btn:disabled { opacity: 0.35; cursor: default; }
    .qty-val { font-size: 15px; font-weight: 600; min-width: 24px; text-align: center; }
    .qty-val.low { color: var(--danger); }
  `]
})
export class EstoqueComponent implements OnInit {
  itens = signal<ItemEstoque[]>([]);
  carregando = signal(true);
  saving = signal(false);
  showForm = signal(false);

  nome = '';
  valorCompra = '';
  valorVenda = '';
  quantidade = '';

  fmtMoney = fmtMoney;

  totalInvestido = computed(() =>
    this.itens().reduce((acc, i) => acc + (i.valorCompra * i.quantidade), 0)
  );
  lucroPotencial = computed(() =>
    this.itens().reduce((acc, i) => acc + ((i.valorVenda - i.valorCompra) * i.quantidade), 0)
  );

  constructor(private estSvc: EstoqueService) {}

  ngOnInit() { this.carregar(); }

  carregar() {
    this.carregando.set(true);
    this.estSvc.listar().subscribe(data => { this.itens.set(data); this.carregando.set(false); });
  }

  abrirForm() { this.nome = ''; this.valorCompra = ''; this.valorVenda = ''; this.quantidade = ''; this.showForm.set(true); }

  salvar() {
    if (!this.nome.trim()) return;
    this.saving.set(true);
    this.estSvc.criar({
      nome: this.nome.trim(),
      valorCompra: parseFloat(this.valorCompra) || 0,
      valorVenda: parseFloat(this.valorVenda) || 0,
      quantidade: parseInt(this.quantidade, 10) || 0
    }).subscribe({
      next: () => { this.showForm.set(false); this.carregar(); this.saving.set(false); },
      error: () => this.saving.set(false)
    });
  }

  ajustar(item: ItemEstoque, delta: number) {
    this.estSvc.ajustar(item.id!, delta).subscribe({ next: () => this.carregar() });
  }

  remover(id: number) {
    if (!confirm('Remover item do estoque?')) return;
    this.estSvc.deletar(id).subscribe({ next: () => this.carregar() });
  }
}
