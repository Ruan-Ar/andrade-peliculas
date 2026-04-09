package com.andrade.peliculas.repository;

import com.andrade.peliculas.model.Agendamento;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.List;

public interface AgendamentoRepository extends JpaRepository<Agendamento, Long> {
    List<Agendamento> findByDataOrderByHoraAsc(LocalDate data);
    List<Agendamento> findByStatusAndConcluidoEm(String status, LocalDate concluidoEm);
    List<Agendamento> findAllByOrderByDataAscHoraAsc();
}
