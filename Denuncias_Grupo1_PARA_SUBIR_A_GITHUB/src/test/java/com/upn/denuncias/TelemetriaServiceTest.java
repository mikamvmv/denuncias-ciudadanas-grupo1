package com.upn.denuncias;

import com.upn.denuncias.dto.EventoTelemetriaDTO;
import com.upn.denuncias.service.TelemetriaService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.annotation.Transactional;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@ActiveProfiles("test")
@Transactional
class TelemetriaServiceTest {
    @Autowired TelemetriaService telemetria;
    @Autowired JdbcTemplate jdbc;

    @Test
    void registraEventosFrontendYBackendSinDatosDeFormulario() {
        telemetria.registrarFrontend(new EventoTelemetriaDTO("page_view", "home", null, null, null, null));
        telemetria.registrarFrontend(new EventoTelemetriaDTO("ui_click", "home", "navigation", "button", null, null));
        telemetria.registrarFrontend(new EventoTelemetriaDTO("navigation", "home", null, null, "reporting_options", null));
        telemetria.registrarFrontend(new EventoTelemetriaDTO("frontend_error", "report_form", null, null, null, "javascript"));
        telemetria.registrarBackend("denuncia_registrada", "denuncias", "ok");

        assertEquals(5L, jdbc.queryForObject("SELECT COUNT(*) FROM evento_telemetria", Long.class));
        assertEquals(4L, jdbc.queryForObject("SELECT COUNT(*) FROM evento_telemetria WHERE origen='frontend'", Long.class));
        assertEquals(1L, jdbc.queryForObject("SELECT COUNT(*) FROM evento_telemetria WHERE origen='backend'", Long.class));
        var resumen = telemetria.resumen();
        assertEquals(5L, resumen.get("totalEventos"));
        assertTrue(((java.util.Map<?, ?>) resumen.get("porEvento")).containsKey("page_view"));
    }

    @Test
    void rechazaValoresAbiertosYEventosIncompletos() {
        assertThrows(IllegalArgumentException.class, () ->
            telemetria.registrarFrontend(new EventoTelemetriaDTO("page_view", "/formulario?dni=77277468", null, null, null, null)));
        assertThrows(IllegalArgumentException.class, () ->
            telemetria.registrarFrontend(new EventoTelemetriaDTO("ui_click", "home", null, null, null, null)));
        assertEquals(0L, jdbc.queryForObject("SELECT COUNT(*) FROM evento_telemetria", Long.class));
    }

    @Test
    void rechazaEventosBackendFueraDeLaListaPermitida() {
        telemetria.registrarBackend("denuncia_registrada", "denuncias", "ok");
        telemetria.registrarBackend("evento_inventado", "denuncias", "ok");
        telemetria.registrarBackend("denuncia_registrada", "dni_ciudadano", "ok");
        assertEquals(1L, jdbc.queryForObject("SELECT COUNT(*) FROM evento_telemetria", Long.class));
    }
}
