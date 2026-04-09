package com.andrade.peliculas.controller;

import com.andrade.peliculas.dto.CatalogoServicoRequest;
import com.andrade.peliculas.model.CatalogoServico;
import com.andrade.peliculas.service.CatalogoService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/catalogo")
public class CatalogoController {

    private final CatalogoService service;

    public CatalogoController(CatalogoService service) {
        this.service = service;
    }

    @GetMapping
    public List<CatalogoServico> listar() {
        return service.listarTodos();
    }

    @PostMapping
    public CatalogoServico criar(@RequestBody CatalogoServicoRequest request) {
        return service.criar(request);
    }

    @PutMapping("/{id}")
    public CatalogoServico atualizar(@PathVariable Long id, @RequestBody CatalogoServicoRequest request) {
        return service.atualizar(id, request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deletar(@PathVariable Long id) {
        service.deletar(id);
        return ResponseEntity.noContent().build();
    }
}
