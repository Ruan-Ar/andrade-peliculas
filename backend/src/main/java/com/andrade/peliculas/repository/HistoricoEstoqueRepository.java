package com.andrade.peliculas.repository;

import com.andrade.peliculas.model.HistoricoEstoque;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface HistoricoEstoqueRepository extends JpaRepository<HistoricoEstoque, Long> {
    List<HistoricoEstoque> findAllByOrderByCriadoEmDesc();
}
