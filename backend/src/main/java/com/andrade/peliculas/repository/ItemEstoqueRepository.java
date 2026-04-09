package com.andrade.peliculas.repository;

import com.andrade.peliculas.model.ItemEstoque;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ItemEstoqueRepository extends JpaRepository<ItemEstoque, Long> {
    List<ItemEstoque> findAllByOrderByNomeAsc();
}
