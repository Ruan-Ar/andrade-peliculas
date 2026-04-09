import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface CatalogoServico {
  id?: number;
  nome: string;
  valor: number;
  criadoEm?: string;
}

@Injectable({ providedIn: 'root' })
export class CatalogoService {
  private url = '/api/catalogo';

  constructor(private http: HttpClient) {}

  listar(): Observable<CatalogoServico[]> {
    return this.http.get<CatalogoServico[]>(this.url);
  }

  criar(req: { nome: string; valor: number }): Observable<CatalogoServico> {
    return this.http.post<CatalogoServico>(this.url, req);
  }

  atualizar(id: number, req: { nome: string; valor: number }): Observable<CatalogoServico> {
    return this.http.put<CatalogoServico>(`${this.url}/${id}`, req);
  }

  deletar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
