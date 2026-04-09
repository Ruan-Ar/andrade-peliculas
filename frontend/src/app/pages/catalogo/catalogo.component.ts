import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CatalogoService, CatalogoServico } from '../../core/services/catalogo.service';
import { AppLayoutComponent } from '../../shared/components/app-layout/app-layout.component';

function fmtMoney(v: number) { return v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }); }

@Component({
  selector: 'app-catalogo',
  standalone: true,
  imports: [CommonModule, FormsModule, AppLayoutComponent],
  template: `
    <app-layout>
      <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:20px">
        <h2 style="font-size:22px; font-weight:600">Catálogo</h2>
        <button id="btn-novo-cat" class="btn btn-primary" style="padding:8px 16px; font-size:13px"
          (click)="showForm() ? showForm.set(false) : abrirForm()">
          {{ showForm() ? 'Cancelar' : '+ Novo' }}
        </button>
      </div>

      @if (showForm()) {
        <div class="card" style="margin-bottom:20px">
          <div class="form-group">
            <label class="label" for="cat-nome">Nome do serviço</label>
            <input id="cat-nome" [(ngModel)]="nome" placeholder="Ex: Película 5% Insulfilm" autofocus/>
          </div>
          <div class="form-group">
            <label class="label" for="cat-valor">Valor (R$)</label>
            <input id="cat-valor" type="number" [(ngModel)]="valor" placeholder="0,00" min="0" step="0.01"/>
          </div>
          <button id="btn-salvar-cat" class="btn btn-primary btn-full" (click)="salvar()" [disabled]="saving()">
            @if (saving()) { <span class="spin"></span> } @else { Salvar serviço }
          </button>
        </div>
      }

      @if (carregando()) {
        <div class="empty-state"><span class="spin"></span></div>
      } @else if (catalogo().length === 0) {
        <div class="empty-state">Nenhum serviço no catálogo</div>
      } @else {
        <div class="card">
          @for (s of catalogo(); track s.id) {
            @if (editandoId() === s.id) {
              <!-- Edição inline -->
              <div class="item-row" style="flex-direction:column; align-items:stretch; gap:10px">
                <div style="display:grid; grid-template-columns:1fr 110px; gap:8px">
                  <input [(ngModel)]="editNome" placeholder="Nome"/>
                  <input type="number" [(ngModel)]="editValor" placeholder="Valor" min="0" step="0.01"/>
                </div>
                <div style="display:flex; gap:8px">
                  <button class="btn btn-success" [id]="'btn-salvar-edit-' + s.id" style="flex:1; font-size:13px; padding:8px" (click)="salvarEdicao(s.id!)">Salvar</button>
                  <button class="btn btn-ghost" style="font-size:13px; padding:8px 14px" (click)="editandoId.set(null)">Cancelar</button>
                </div>
              </div>
            } @else {
              <div class="item-row">
                <div style="flex:1; min-width:0">
                  <div class="item-name">{{ s.nome }}</div>
                  @if (s.valor > 0) {
                    <div class="item-value" style="font-size:14px; margin-top:2px">{{ fmtMoney(s.valor) }}</div>
                  }
                </div>
                <div style="display:flex; gap:8px; align-items:center">
                  <button [id]="'btn-edit-cat-' + s.id" class="btn btn-ghost" style="padding:6px 12px; font-size:12px" (click)="iniciarEdicao(s)">Editar</button>
                  <button [id]="'btn-del-cat-' + s.id" class="btn btn-danger" (click)="remover(s.id!)">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
                      <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6m4-6v6"/><path d="M9 6V4h6v2"/>
                    </svg>
                  </button>
                </div>
              </div>
            }
          }
        </div>
      }
    </app-layout>
  `
})
export class CatalogoComponent implements OnInit {
  catalogo = signal<CatalogoServico[]>([]);
  carregando = signal(true);
  saving = signal(false);
  showForm = signal(false);
  editandoId = signal<number | null>(null);

  nome = '';
  valor = '';
  editNome = '';
  editValor = '';

  fmtMoney = fmtMoney;

  constructor(private catSvc: CatalogoService) {}

  ngOnInit() { this.carregar(); }

  carregar() {
    this.carregando.set(true);
    this.catSvc.listar().subscribe(data => { this.catalogo.set(data); this.carregando.set(false); });
  }

  abrirForm() { this.nome = ''; this.valor = ''; this.showForm.set(true); }

  salvar() {
    if (!this.nome.trim()) return;
    this.saving.set(true);
    this.catSvc.criar({ nome: this.nome.trim(), valor: parseFloat(this.valor) || 0 }).subscribe({
      next: () => { this.showForm.set(false); this.carregar(); this.saving.set(false); },
      error: () => this.saving.set(false)
    });
  }

  iniciarEdicao(s: CatalogoServico) {
    this.editandoId.set(s.id!);
    this.editNome = s.nome;
    this.editValor = s.valor.toString();
  }

  salvarEdicao(id: number) {
    if (!this.editNome.trim()) return;
    this.catSvc.atualizar(id, { nome: this.editNome.trim(), valor: parseFloat(this.editValor) || 0 }).subscribe({
      next: () => { this.editandoId.set(null); this.carregar(); }
    });
  }

  remover(id: number) {
    if (!confirm('Remover serviço do catálogo?')) return;
    this.catSvc.deletar(id).subscribe({ next: () => this.carregar() });
  }
}
