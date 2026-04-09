package com.andrade.peliculas.controller;

import com.andrade.peliculas.dto.AjustarEstoqueRequest;
import com.andrade.peliculas.dto.CreateItemEstoqueRequest;
import com.andrade.peliculas.model.HistoricoEstoque;
import com.andrade.peliculas.model.ItemEstoque;
import com.andrade.peliculas.service.EstoqueService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/estoque")
public class EstoqueController {

    private final EstoqueService service;

    public EstoqueController(EstoqueService service) {
        this.service = service;
    }

    @GetMapping
    public List<ItemEstoque> listar() {
        return service.listarTodos();
    }

    @PostMapping
    public ItemEstoque criar(@RequestBody CreateItemEstoqueRequest request) {
        return service.criar(request);
    }

    @PutMapping("/{id}/ajustar")
    public ItemEstoque ajustar(@PathVariable Long id, @RequestBody AjustarEstoqueRequest request) {
        return service.ajustarQuantidade(id, request.quantidade(), "Ajuste Manual");
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deletar(@PathVariable Long id) {
        service.deletar(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/historico")
    public List<HistoricoEstoque> historico() {
        return service.listarHistorico();
    }
}
