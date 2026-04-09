package com.andrade.peliculas.model;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "agendamentos")
public class Agendamento {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String nome;

    private String telefone;

    @Column(nullable = false)
    private LocalDate data;

    @Column(nullable = false)
    private String hora;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "agendamento_servicos_ids", joinColumns = @JoinColumn(name = "agendamento_id"))
    @Column(name = "servico_id")
    private List<Long> servicosIds = new ArrayList<>();

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "agendamento_servicos_nomes", joinColumns = @JoinColumn(name = "agendamento_id"))
    @Column(name = "servico_nome")
    private List<String> servicosNomes = new ArrayList<>();

    @Column(nullable = false)
    private Double valor = 0.0;

    @Column(length = 500)
    private String obs;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "agendamento_pecas_ids", joinColumns = @JoinColumn(name = "agendamento_id"))
    @Column(name = "peca_id")
    private List<Long> pecasIds = new ArrayList<>();

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "agendamento_pecas_nomes", joinColumns = @JoinColumn(name = "agendamento_id"))
    @Column(name = "peca_nome")
    private List<String> pecasNomes = new ArrayList<>();

    @Column(nullable = false)
    private String status = "pendente";

    private LocalDate concluidoEm;

    @Column(nullable = false, updatable = false)
    private LocalDateTime criadoEm = LocalDateTime.now();

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getNome() { return nome; }
    public void setNome(String nome) { this.nome = nome; }

    public String getTelefone() { return telefone; }
    public void setTelefone(String telefone) { this.telefone = telefone; }

    public LocalDate getData() { return data; }
    public void setData(LocalDate data) { this.data = data; }

    public String getHora() { return hora; }
    public void setHora(String hora) { this.hora = hora; }

    public List<Long> getServicosIds() { return servicosIds; }
    public void setServicosIds(List<Long> servicosIds) { this.servicosIds = servicosIds; }

    public List<String> getServicosNomes() { return servicosNomes; }
    public void setServicosNomes(List<String> servicosNomes) { this.servicosNomes = servicosNomes; }

    public Double getValor() { return valor; }
    public void setValor(Double valor) { this.valor = valor; }

    public String getObs() { return obs; }
    public void setObs(String obs) { this.obs = obs; }

    public List<Long> getPecasIds() { return pecasIds; }
    public void setPecasIds(List<Long> pecasIds) { this.pecasIds = pecasIds; }

    public List<String> getPecasNomes() { return pecasNomes; }
    public void setPecasNomes(List<String> pecasNomes) { this.pecasNomes = pecasNomes; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public LocalDate getConcluidoEm() { return concluidoEm; }
    public void setConcluidoEm(LocalDate concluidoEm) { this.concluidoEm = concluidoEm; }

    public LocalDateTime getCriadoEm() { return criadoEm; }
    public void setCriadoEm(LocalDateTime criadoEm) { this.criadoEm = criadoEm; }
}
