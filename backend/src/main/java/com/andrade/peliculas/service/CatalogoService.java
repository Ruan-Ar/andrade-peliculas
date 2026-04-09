package com.andrade.peliculas.service;

import com.andrade.peliculas.dto.CatalogoServicoRequest;
import com.andrade.peliculas.model.CatalogoServico;
import com.andrade.peliculas.repository.CatalogoServicoRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class CatalogoService {

    private final CatalogoServicoRepository repo;

    public CatalogoService(CatalogoServicoRepository repo) {
        this.repo = repo;
    }

    public List<CatalogoServico> listarTodos() {
        return repo.findAllByOrderByNomeAsc();
    }

    @Transactional
    public CatalogoServico criar(CatalogoServicoRequest req) {
        CatalogoServico s = new CatalogoServico();
        s.setNome(req.nome());
        s.setValor(req.valor() != null ? req.valor() : 0.0);
        return repo.save(s);
    }

    @Transactional
    public CatalogoServico atualizar(Long id, CatalogoServicoRequest req) {
        CatalogoServico s = repo.findById(id)
                .orElseThrow(() -> new RuntimeException("Serviço não encontrado"));
        s.setNome(req.nome());
        s.setValor(req.valor() != null ? req.valor() : 0.0);
        return repo.save(s);
    }

    @Transactional
    public void deletar(Long id) {
        repo.deleteById(id);
    }
}
