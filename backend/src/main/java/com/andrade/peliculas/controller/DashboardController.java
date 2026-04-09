package com.andrade.peliculas.controller;

import com.andrade.peliculas.dto.DashboardDTO;
import com.andrade.peliculas.service.AgendamentoService;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    private final AgendamentoService service;

    public DashboardController(AgendamentoService service) {
        this.service = service;
    }

    @GetMapping("/hoje")
    public DashboardDTO getHoje() {
        return service.getDashboard();
    }
}
