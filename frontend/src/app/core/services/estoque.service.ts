import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface ItemEstoque {
  id?: number;
  nome: string;
  valorCompra: number;
  valorVenda: number;
  quantidade: number;
  criadoEm?: string;
}

export interface HistoricoEstoque {
  id?: number;
  itemId: number;
  itemNome: string;
  tipo: string;
  quantidade: number;
  motivo: string;
  data: string;
  criadoEm?: string;
}

@Injectable({ providedIn: 'root' })
export class EstoqueService {
  private url = '/api/estoque';

  constructor(private http: HttpClient) {}

  listar(): Observable<ItemEstoque[]> {
    return this.http.get<ItemEstoque[]>(this.url);
  }

  criar(req: { nome: string; valorCompra: number; valorVenda: number; quantidade: number }): Observable<ItemEstoque> {
    return this.http.post<ItemEstoque>(this.url, req);
  }

  ajustar(id: number, quantidade: number): Observable<ItemEstoque> {
    return this.http.put<ItemEstoque>(`${this.url}/${id}/ajustar`, { quantidade });
  }

  deletar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }

  historico(): Observable<HistoricoEstoque[]> {
    return this.http.get<HistoricoEstoque[]>(`${this.url}/historico`);
  }
}
