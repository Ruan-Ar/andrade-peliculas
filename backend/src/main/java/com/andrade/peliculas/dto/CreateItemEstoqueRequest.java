package com.andrade.peliculas.dto;

public record CreateItemEstoqueRequest(
    String nome,
    Double valorCompra,
    Double valorVenda,
    Integer quantidade
) {}
