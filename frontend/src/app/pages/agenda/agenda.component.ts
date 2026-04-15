import { Component, OnInit, signal, computed, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AgendamentoService, Agendamento, CreateAgendamentoRequest, UpdateAgendamentoRequest } from '../../core/services/agendamento.service';
import { CatalogoService, CatalogoServico } from '../../core/services/catalogo.service';
import { EstoqueService, ItemEstoque } from '../../core/services/estoque.service';
import { AppLayoutComponent } from '../../shared/components/app-layout/app-layout.component';
import { RouterModule } from '@angular/router';

function todayStr() { return new Date().toISOString().split('T')[0]; }
function fmtDate(d: string) {
  if (!d) return '';
  const [y, m, dia] = d.split('-');
  return `${dia}/${m}/${y}`;
}
function fmtMoney(v: number) { return v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }); }

@Component({
  selector: 'app-agenda',
  standalone: true,
  imports: [CommonModule, FormsModule, AppLayoutComponent, RouterModule],
  template: `
    <app-layout>
      <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:20px">
        <h2 style="font-size:22px; font-weight:600">Agenda</h2>
        <div style="display:flex; gap:8px; align-items:center">
          <a routerLink="/agenda/historico" id="nav-historico-agenda"
            style="font-size:12px; color:var(--blue-light); display:flex; align-items:center; gap:4px; padding:7px 10px; border:1px solid var(--blue-border); border-radius:var(--radius); text-decoration:none">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
              <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
            </svg>
            Histórico
          </a>
          <button id="btn-novo-ag" class="btn btn-primary" style="padding:8px 16px; font-size:13px"
            (click)="showForm() ? cancelarForm() : abrirFormNovo()">
            {{ showForm() ? 'Cancelar' : '+ Novo' }}
          </button>
        </div>
      </div>

      @if (showForm()) {
        <div class="card" style="margin-bottom:20px">
          <p style="font-size:12px; font-weight:600; color:var(--blue-light); text-transform:uppercase; letter-spacing:0.06em; margin-bottom:16px">
            {{ editandoId() ? '✏️ Editar agendamento' : '➕ Novo agendamento' }}
          </p>

          <!-- Nome -->
          <div class="form-group">
            <label class="label" for="ag-nome">Nome do cliente</label>
            <input id="ag-nome" [(ngModel)]="nome" placeholder="Ex: João Silva"/>
          </div>

          <!-- Telefone -->
          <div class="form-group">
            <label class="label" for="ag-tel">Telefone</label>
            <input id="ag-tel" [(ngModel)]="telefone" placeholder="(62) 99999-0000" type="tel"/>
          </div>

          <!-- Data + Hora -->
          <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px">
            <div class="form-group">
              <label class="label" for="ag-data">Data</label>
              <input id="ag-data" type="date" [(ngModel)]="data"/>
            </div>
            <div class="form-group">
              <label class="label" for="ag-hora">Horário</label>
              <input id="ag-hora" type="time" [(ngModel)]="hora"/>
            </div>
          </div>

          <!-- Serviços -->
          <div class="form-group">
            <label class="label">Serviços</label>
            @if (catalogo().length > 0) {
              <div style="margin-bottom:10px">
                @for (s of catalogo(); track s.id) {
                  <button type="button"
                    [class]="'tag' + (servicosSel().includes(s.id!) ? ' active' : '')"
                    style="display:inline-flex; align-items:center; gap:5px"
                    (click)="toggleServico(s.id!)">
                    <span>{{ s.nome }}</span>
                    @if (s.valor > 0) {
                      <span style="opacity:0.65; font-size:11px">· {{ fmtMoney(s.valor) }}</span>
                    }
                  </button>
                }
              </div>
            }

            <!-- Inline novo serviço -->
            @if (!showNovoServico()) {
              <button type="button"
                style="font-size:12px; color:var(--blue-light); background:none; border:none; cursor:pointer; padding:0; display:flex; align-items:center; gap:4px"
                (click)="showNovoServico.set(true)">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round">
                  <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
                </svg>
                Novo serviço no catálogo
              </button>
            } @else {
              <div style="background:var(--bg-surface); border-radius:var(--radius); padding:14px; border:1px solid var(--blue-border); margin-top:4px">
                <p style="font-size:11px; font-weight:600; color:var(--blue-light); letter-spacing:0.06em; text-transform:uppercase; margin-bottom:10px">Novo serviço</p>
                <div style="display:grid; grid-template-columns:1fr 110px; gap:8px; margin-bottom:10px">
                  <div>
                    <label class="label">Nome</label>
                    <input [(ngModel)]="novoNome" placeholder="Ex: Película 5%..." autofocus/>
                  </div>
                  <div>
                    <label class="label">Valor (R$)</label>
                    <input type="number" [(ngModel)]="novoValor" placeholder="0,00" min="0" step="0.01"/>
                  </div>
                </div>
                <div style="display:flex; gap:8px">
                  <button class="btn btn-success" (click)="salvarNovoServico()" style="flex:1; font-size:12px; padding:7px">
                    @if (savingServico()) { <span class="spin"></span> } @else { Salvar e selecionar }
                  </button>
                  <button class="btn btn-ghost" (click)="cancelarNovoServico()" style="font-size:12px; padding:7px 12px">Cancelar</button>
                </div>
              </div>
            }
          </div>

          <!-- Peças -->
          <div class="form-group">
            <label class="label">Peças do Estoque (serão baixadas ao concluir)</label>
            @if (estoque().length > 0) {
              <div style="margin-bottom:10px">
                @for (s of estoque(); track s.id) {
                  <button type="button"
                    [class]="'tag' + (pecasSel().includes(s.id!) ? ' active' : '')"
                    [style.opacity]="s.quantidade <= 0 && !pecasSel().includes(s.id!) ? 0.5 : 1"
                    [disabled]="s.quantidade <= 0 && !pecasSel().includes(s.id!)"
                    style="display:inline-flex; align-items:center; gap:5px"
                    (click)="togglePeca(s.id!)">
                    <span>{{ s.nome }}</span>
                    <span style="opacity:0.65; font-size:11px">({{ s.quantidade }} emb)</span>
                  </button>
                }
              </div>
            } @else {
              <div style="font-size:12px; color:var(--text-dim); font-style:italic; margin-bottom:10px">Nenhuma peça no estoque. Cadastre no módulo Estoque.</div>
            }
          </div>

          <!-- Valor -->
          <div class="form-group">
            <label class="label" style="display:flex; align-items:center; gap:6px">
              Valor cobrado (R$)
              @if (!valorManual() && servicosSel().length > 0) {
                <span style="color:var(--blue-light); font-size:11px; font-style:italic; font-weight:400">calculado automaticamente</span>
              }
            </label>
            <input id="ag-valor" type="number" [(ngModel)]="valor" (ngModelChange)="valorManual.set(true)" placeholder="0,00" min="0" step="0.01"/>
          </div>

          <!-- Obs -->
          <div class="form-group">
            <label class="label" for="ag-obs">Observações</label>
            <textarea id="ag-obs" [(ngModel)]="obs" placeholder="Modelo do carro, cor, detalhes..."></textarea>
          </div>

          <button id="btn-salvar-ag" class="btn btn-primary btn-full" (click)="salvar()" [disabled]="saving()">
            @if (saving()) { <span class="spin"></span> }
            @else { {{ editandoId() ? 'Salvar alterações' : 'Salvar agendamento' }} }
          </button>
        </div>
      }

      @if (carregando()) {
        <div class="empty-state"><span class="spin"></span></div>
      } @else if (pendentes().length === 0) {
        <div class="empty-state">Nenhum agendamento pendente</div>
      } @else {
        <div class="card">
          @for (a of pendentes(); track a.id) {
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
                  <span [class]="'badge badge-' + (a.status === 'concluido' ? 'done' : 'pending')">
                    {{ a.status === 'concluido' ? 'Concluído' : 'Pendente' }}
                  </span>
                  @if (a.valor > 0) {
                    <span style="font-size:13px; font-weight:600; color:var(--success)">{{ fmtMoney(a.valor) }}</span>
                  }
                </div>
              </div>
              <div style="display:flex; flex-direction:column; gap:6px; align-items:flex-end">
                @if (a.status !== 'concluido') {
                  <button class="btn btn-success" [id]="'btn-concluir-' + a.id" (click)="concluir(a)">Concluir</button>
                }
                <button class="btn btn-ghost" [id]="'btn-editar-' + a.id" (click)="abrirFormEdicao(a)"
                  style="font-size:12px; padding:5px 10px; display:flex; align-items:center; gap:4px">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                  </svg>
                  Editar
                </button>
                <button class="btn btn-danger" [id]="'btn-del-ag-' + a.id" (click)="remover(a.id!)">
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
  `
})
export class AgendaComponent implements OnInit {
  agendamentos = signal<Agendamento[]>([]);
  pendentes = computed(() => this.agendamentos().filter(a => a.status !== 'concluido'));
  catalogo = signal<CatalogoServico[]>([]);
  estoque = signal<ItemEstoque[]>([]);
  carregando = signal(true);
  saving = signal(false);
  showForm = signal(false);
  showNovoServico = signal(false);
  savingServico = signal(false);

  // null = criando novo | number = editando agendamento existente
  editandoId = signal<number | null>(null);

  nome = '';
  telefone = '';
  data = todayStr();
  hora = '';
  obs = '';
  servicosSel = signal<number[]>([]);
  pecasSel = signal<number[]>([]);
  valor = '';
  valorManual = signal(false);
  novoNome = '';
  novoValor = '';

  fmtMoney = fmtMoney;
  fmtDate = fmtDate;

  constructor(
    private agSvc: AgendamentoService,
    private catSvc: CatalogoService,
    private estSvc: EstoqueService
  ) {
    effect(() => {
      if (this.valorManual()) return;
      const sel = this.servicosSel();
      const cat = this.catalogo();
      const total = cat.filter(s => s.id && sel.includes(s.id)).reduce((acc, s) => acc + (s.valor || 0), 0);
      this.valor = total > 0 ? total.toFixed(2) : '';
    });
  }

  ngOnInit() { this.carregar(); }

  carregar() {
    this.carregando.set(true);
    this.agSvc.listar().subscribe(data => { this.agendamentos.set(data); this.carregando.set(false); });
    this.catSvc.listar().subscribe(data => this.catalogo.set(data));
    this.estSvc.listar().subscribe(data => this.estoque.set(data));
  }

  abrirFormNovo() {
    this.editandoId.set(null);
    this.showForm.set(true);
  }

  abrirFormEdicao(a: Agendamento) {
    this.editandoId.set(a.id!);
    this.nome = a.nome;
    this.telefone = a.telefone ?? '';
    this.data = a.data;
    this.hora = a.hora;
    this.obs = a.obs ?? '';
    this.servicosSel.set([...(a.servicosIds ?? [])]);
    this.pecasSel.set([...(a.pecasIds ?? [])]);
    this.valor = a.valor > 0 ? a.valor.toFixed(2) : '';
    this.valorManual.set(true); // preserva valor original ao editar
    this.showForm.set(true);
    // Rola até o topo do formulário
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  toggleServico(id: number) {
    this.valorManual.set(false);
    const cur = this.servicosSel();
    this.servicosSel.set(cur.includes(id) ? cur.filter(x => x !== id) : [...cur, id]);
  }

  togglePeca(id: number) {
    const cur = this.pecasSel();
    this.pecasSel.set(cur.includes(id) ? cur.filter(x => x !== id) : [...cur, id]);
  }

  cancelarForm() {
    this.showForm.set(false);
    this.editandoId.set(null);
    this.nome = ''; this.telefone = ''; this.data = todayStr(); this.hora = '';
    this.obs = ''; this.servicosSel.set([]); this.pecasSel.set([]); this.valor = ''; this.valorManual.set(false);
    this.cancelarNovoServico();
  }

  cancelarNovoServico() {
    this.showNovoServico.set(false); this.novoNome = ''; this.novoValor = '';
  }

  salvarNovoServico() {
    if (!this.novoNome.trim()) return;
    this.savingServico.set(true);
    this.catSvc.criar({ nome: this.novoNome.trim(), valor: parseFloat(this.novoValor) || 0 }).subscribe(novo => {
      this.catalogo.update(c => [...c, novo]);
      this.servicosSel.update(s => [...s, novo.id!]);
      this.valorManual.set(false);
      this.cancelarNovoServico();
      this.savingServico.set(false);
    });
  }

  salvar() {
    if (!this.nome.trim() || !this.data || !this.hora) return;
    this.saving.set(true);

    const id = this.editandoId();

    if (id !== null) {
      // Modo edição — chama PUT
      const req: UpdateAgendamentoRequest = {
        nome: this.nome.trim(),
        telefone: this.telefone,
        data: this.data,
        hora: this.hora,
        servicosIds: this.servicosSel(),
        pecasIds: this.pecasSel(),
        valor: parseFloat(this.valor) || 0,
        obs: this.obs
      };
      this.agSvc.atualizar(id, req).subscribe({
        next: () => { this.cancelarForm(); this.carregar(); this.saving.set(false); },
        error: () => this.saving.set(false)
      });
    } else {
      // Modo criação — chama POST
      const req: CreateAgendamentoRequest = {
        nome: this.nome.trim(),
        telefone: this.telefone,
        data: this.data,
        hora: this.hora,
        servicosIds: this.servicosSel(),
        pecasIds: this.pecasSel(),
        valor: parseFloat(this.valor) || 0,
        obs: this.obs
      };
      this.agSvc.criar(req).subscribe({
        next: () => { this.cancelarForm(); this.carregar(); this.saving.set(false); },
        error: () => this.saving.set(false)
      });
    }
  }

  concluir(a: Agendamento) {
    this.agSvc.concluir(a.id!).subscribe({ next: () => this.carregar() });
  }

  remover(id: number) {
    if (!confirm('Remover agendamento?')) return;
    this.agSvc.deletar(id).subscribe({ next: () => this.carregar() });
  }
}
