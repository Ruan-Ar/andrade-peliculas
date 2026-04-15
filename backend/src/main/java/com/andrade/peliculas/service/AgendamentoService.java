package com.andrade.peliculas.service;

import com.andrade.peliculas.dto.CreateAgendamentoRequest;
import com.andrade.peliculas.dto.UpdateAgendamentoRequest;
import com.andrade.peliculas.dto.DashboardDTO;
import com.andrade.peliculas.model.Agendamento;
import com.andrade.peliculas.model.ItemEstoque;
import com.andrade.peliculas.repository.AgendamentoRepository;
import com.andrade.peliculas.repository.CatalogoServicoRepository;
import com.andrade.peliculas.repository.ItemEstoqueRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Service
public class AgendamentoService {

    private final AgendamentoRepository agendamentoRepo;
    private final CatalogoServicoRepository catalogoRepo;
    private final ItemEstoqueRepository estoqueRepo;
    private final EstoqueService estoqueService;

    public AgendamentoService(AgendamentoRepository agendamentoRepo,
                              CatalogoServicoRepository catalogoRepo,
                              ItemEstoqueRepository estoqueRepo,
                              EstoqueService estoqueService) {
        this.agendamentoRepo = agendamentoRepo;
        this.catalogoRepo = catalogoRepo;
        this.estoqueRepo = estoqueRepo;
        this.estoqueService = estoqueService;
    }

    public List<Agendamento> listarTodos() {
        return agendamentoRepo.findAllByOrderByDataAscHoraAsc();
    }

    @Transactional
    public Agendamento criar(CreateAgendamentoRequest req) {
        Agendamento ag = new Agendamento();
        ag.setNome(req.nome());
        ag.setTelefone(req.telefone());
        ag.setData(req.data());
        ag.setHora(req.hora());
        ag.setValor(req.valor() != null ? req.valor() : 0.0);
        ag.setObs(req.obs());
        ag.setStatus("pendente");

        // Resolve service names from IDs
        List<Long> sIds = req.servicosIds() != null ? req.servicosIds() : new ArrayList<>();
        ag.setServicosIds(sIds);
        if (!sIds.isEmpty()) {
            var servicos = catalogoRepo.findAllById(sIds);
            ag.setServicosNomes(servicos.stream().map(s -> s.getNome()).toList());
        }

        // Resolve part names from IDs
        List<Long> pIds = req.pecasIds() != null ? req.pecasIds() : new ArrayList<>();
        ag.setPecasIds(pIds);
        if (!pIds.isEmpty()) {
            var pecas = estoqueRepo.findAllById(pIds);
            ag.setPecasNomes(pecas.stream().map(p -> p.getNome()).toList());
        }

        return agendamentoRepo.save(ag);
    }

    @Transactional
    public Agendamento concluir(Long id) {
        Agendamento ag = agendamentoRepo.findById(id)
                .orElseThrow(() -> new RuntimeException("Agendamento não encontrado"));

        if ("concluido".equals(ag.getStatus())) {
            return ag;
        }

        ag.setStatus("concluido");
        ag.setConcluidoEm(LocalDate.now());

        // Baixa automática do estoque
        if (ag.getPecasIds() != null && !ag.getPecasIds().isEmpty()) {
            for (Long pecaId : ag.getPecasIds()) {
                ItemEstoque item = estoqueRepo.findById(pecaId).orElse(null);
                if (item != null) {
                    estoqueService.ajustarQuantidade(pecaId, -1, "Agendamento - " + ag.getNome());
                }
            }
        }

        return agendamentoRepo.save(ag);
    }

    @Transactional
    public Agendamento atualizar(Long id, UpdateAgendamentoRequest req) {
        Agendamento ag = agendamentoRepo.findById(id)
                .orElseThrow(() -> new RuntimeException("Agendamento não encontrado"));

        ag.setNome(req.nome());
        ag.setTelefone(req.telefone());
        ag.setData(req.data());
        ag.setHora(req.hora());
        ag.setValor(req.valor() != null ? req.valor() : 0.0);
        ag.setObs(req.obs());

        // Atualiza serviços
        List<Long> sIds = req.servicosIds() != null ? req.servicosIds() : new ArrayList<>();
        ag.setServicosIds(sIds);
        ag.setServicosNomes(new ArrayList<>());
        if (!sIds.isEmpty()) {
            var servicos = catalogoRepo.findAllById(sIds);
            ag.setServicosNomes(servicos.stream().map(s -> s.getNome()).toList());
        }

        // Atualiza peças
        List<Long> pIds = req.pecasIds() != null ? req.pecasIds() : new ArrayList<>();
        ag.setPecasIds(pIds);
        ag.setPecasNomes(new ArrayList<>());
        if (!pIds.isEmpty()) {
            var pecas = estoqueRepo.findAllById(pIds);
            ag.setPecasNomes(pecas.stream().map(p -> p.getNome()).toList());
        }

        return agendamentoRepo.save(ag);
    }

    @Transactional
    public void deletar(Long id) {
        agendamentoRepo.deleteById(id);
    }

    public DashboardDTO getDashboard() {
        LocalDate hoje = LocalDate.now();
        List<Agendamento> todosHoje = agendamentoRepo.findByDataOrderByHoraAsc(hoje);

        List<Agendamento> concluidosHoje = todosHoje.stream()
                .filter(a -> "concluido".equals(a.getStatus()))
                .toList();

        // Also include appointments concluded today but scheduled for other days
        List<Agendamento> concluidosOutroDia = agendamentoRepo.findByStatusAndConcluidoEm("concluido", hoje)
                .stream()
                .filter(a -> !a.getData().equals(hoje))
                .toList();

        List<Agendamento> todosConcluidosHoje = new ArrayList<>();
        todosConcluidosHoje.addAll(concluidosHoje);
        todosConcluidosHoje.addAll(concluidosOutroDia);

        int agendados = (int) todosHoje.stream()
                .filter(a -> !"concluido".equals(a.getStatus()))
                .count();

        double faturamento = todosConcluidosHoje.stream()
                .mapToDouble(a -> a.getValor() != null ? a.getValor() : 0.0)
                .sum();

        return new DashboardDTO(agendados, todosConcluidosHoje.size(), faturamento, todosHoje, todosConcluidosHoje);
    }
}
