import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Agendamento {
  id?: number;
  nome: string;
  telefone: string;
  data: string;
  hora: string;
  servicosIds: number[];
  servicosNomes: string[];
  pecasIds: number[];
  pecasNomes: string[];
  valor: number;
  obs: string;
  status: string;
  concluidoEm?: string;
  criadoEm?: string;
}

export interface DashboardData {
  agendados: number;
  concluidos: number;
  faturamento: number;
  agendamentosHoje: Agendamento[];
  concluidosHoje: Agendamento[];
}

export interface CreateAgendamentoRequest {
  nome: string;
  telefone: string;
  data: string;
  hora: string;
  servicosIds: number[];
  pecasIds: number[];
  valor: number;
  obs: string;
}

export interface UpdateAgendamentoRequest {
  nome: string;
  telefone: string;
  data: string;
  hora: string;
  servicosIds: number[];
  pecasIds: number[];
  valor: number;
  obs: string;
}

@Injectable({ providedIn: 'root' })
export class AgendamentoService {
  private url = '/api/agendamentos';

  constructor(private http: HttpClient) {}

  listar(): Observable<Agendamento[]> {
    return this.http.get<Agendamento[]>(this.url);
  }

  criar(req: CreateAgendamentoRequest): Observable<Agendamento> {
    return this.http.post<Agendamento>(this.url, req);
  }

  atualizar(id: number, req: UpdateAgendamentoRequest): Observable<Agendamento> {
    return this.http.put<Agendamento>(`${this.url}/${id}`, req);
  }

  concluir(id: number): Observable<Agendamento> {
    return this.http.put<Agendamento>(`${this.url}/${id}/concluir`, {});
  }

  deletar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }

  getDashboard(): Observable<DashboardData> {
    return this.http.get<DashboardData>('/api/dashboard/hoje');
  }
}
