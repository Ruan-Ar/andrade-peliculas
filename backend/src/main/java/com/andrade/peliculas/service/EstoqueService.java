package com.andrade.peliculas.service;

import com.andrade.peliculas.dto.CreateItemEstoqueRequest;
import com.andrade.peliculas.model.HistoricoEstoque;
import com.andrade.peliculas.model.ItemEstoque;
import com.andrade.peliculas.repository.HistoricoEstoqueRepository;
import com.andrade.peliculas.repository.ItemEstoqueRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
public class EstoqueService {

    private final ItemEstoqueRepository itemRepo;
    private final HistoricoEstoqueRepository historicoRepo;

    public EstoqueService(ItemEstoqueRepository itemRepo, HistoricoEstoqueRepository historicoRepo) {
        this.itemRepo = itemRepo;
        this.historicoRepo = historicoRepo;
    }

    public List<ItemEstoque> listarTodos() {
        return itemRepo.findAllByOrderByNomeAsc();
    }

    @Transactional
    public ItemEstoque criar(CreateItemEstoqueRequest req) {
        ItemEstoque item = new ItemEstoque();
        item.setNome(req.nome());
        item.setValorCompra(req.valorCompra() != null ? req.valorCompra() : 0.0);
        item.setValorVenda(req.valorVenda() != null ? req.valorVenda() : 0.0);
        item.setQuantidade(req.quantidade() != null ? req.quantidade() : 0);
        item = itemRepo.save(item);

        // Registrar histórico de cadastro inicial
        if (item.getQuantidade() > 0) {
            registrarHistorico(item.getId(), item.getNome(), "entrada",
                    item.getQuantidade(), "Cadastro Inicial");
        }

        return item;
    }

    @Transactional
    public ItemEstoque ajustarQuantidade(Long id, int diff, String motivo) {
        ItemEstoque item = itemRepo.findById(id)
                .orElseThrow(() -> new RuntimeException("Item não encontrado"));

        int novaQtd = Math.max(0, item.getQuantidade() + diff);
        item.setQuantidade(novaQtd);
        item = itemRepo.save(item);

        registrarHistorico(item.getId(), item.getNome(),
                diff > 0 ? "entrada" : "saida",
                Math.abs(diff), motivo);

        return item;
    }

    @Transactional
    public void deletar(Long id) {
        itemRepo.deleteById(id);
    }

    public List<HistoricoEstoque> listarHistorico() {
        return historicoRepo.findAllByOrderByCriadoEmDesc();
    }

    private void registrarHistorico(Long itemId, String itemNome, String tipo,
                                     int quantidade, String motivo) {
        HistoricoEstoque h = new HistoricoEstoque();
        h.setItemId(itemId);
        h.setItemNome(itemNome);
        h.setTipo(tipo);
        h.setQuantidade(quantidade);
        h.setMotivo(motivo);
        h.setData(LocalDate.now());
        historicoRepo.save(h);
    }
}
