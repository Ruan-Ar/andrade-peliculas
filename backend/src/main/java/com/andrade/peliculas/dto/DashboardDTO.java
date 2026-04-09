package com.andrade.peliculas.dto;

import com.andrade.peliculas.model.Agendamento;
import java.util.List;

public record DashboardDTO(
    int agendados,
    int concluidos,
    double faturamento,
    List<Agendamento> agendamentosHoje,
    List<Agendamento> concluidosHoje
) {}
