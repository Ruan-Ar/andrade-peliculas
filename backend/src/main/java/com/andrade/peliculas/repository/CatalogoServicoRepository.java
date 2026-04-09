package com.andrade.peliculas.repository;

import com.andrade.peliculas.model.CatalogoServico;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface CatalogoServicoRepository extends JpaRepository<CatalogoServico, Long> {
    List<CatalogoServico> findAllByOrderByNomeAsc();
}
