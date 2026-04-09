package com.andrade.peliculas.dto;

import java.time.LocalDate;
import java.util.List;

public record CreateAgendamentoRequest(
    String nome,
    String telefone,
    LocalDate data,
    String hora,
    List<Long> servicosIds,
    List<Long> pecasIds,
    Double valor,
    String obs
) {}
