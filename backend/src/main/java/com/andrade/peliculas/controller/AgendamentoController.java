package com.andrade.peliculas.controller;

import com.andrade.peliculas.dto.CreateAgendamentoRequest;
import com.andrade.peliculas.dto.UpdateAgendamentoRequest;
import com.andrade.peliculas.model.Agendamento;
import com.andrade.peliculas.service.AgendamentoService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/agendamentos")
public class AgendamentoController {

    private final AgendamentoService service;

    public AgendamentoController(AgendamentoService service) {
        this.service = service;
    }

    @GetMapping
    public List<Agendamento> listar() {
        return service.listarTodos();
    }

    @PostMapping
    public Agendamento criar(@RequestBody CreateAgendamentoRequest request) {
        return service.criar(request);
    }

    @PutMapping("/{id}")
    public Agendamento atualizar(@PathVariable Long id, @RequestBody UpdateAgendamentoRequest request) {
        return service.atualizar(id, request);
    }

    @PutMapping("/{id}/concluir")
    public Agendamento concluir(@PathVariable Long id) {
        return service.concluir(id);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deletar(@PathVariable Long id) {
        service.deletar(id);
        return ResponseEntity.noContent().build();
    }
}
