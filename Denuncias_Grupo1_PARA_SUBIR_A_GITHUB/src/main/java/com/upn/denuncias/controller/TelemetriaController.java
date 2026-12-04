package com.upn.denuncias.controller;

import com.upn.denuncias.dto.EventoTelemetriaDTO;
import com.upn.denuncias.service.TelemetriaService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

/** Receptor de métricas técnicas con campos cerrados y sin datos personales. */
@RestController
@RequestMapping("/api")
public class TelemetriaController {
    private final TelemetriaService telemetria;

    public TelemetriaController(TelemetriaService telemetria) {
        this.telemetria = telemetria;
    }

    @PostMapping("/telemetria")
    @ResponseStatus(HttpStatus.ACCEPTED)
    public void registrar(@Valid @RequestBody EventoTelemetriaDTO evento) {
        telemetria.registrarFrontend(evento);
    }

    /** Endpoint de consulta protegido por el rol ADMIN mediante SeguridadConfig. */
    @GetMapping("/admin/telemetria/resumen")
    public Map<String, Object> resumen() {
        return telemetria.resumen();
    }
}
