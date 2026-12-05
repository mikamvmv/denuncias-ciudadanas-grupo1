package com.upn.denuncias.service;

import com.upn.denuncias.dto.EventoTelemetriaDTO;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DataAccessException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

import java.sql.Timestamp;
import java.time.LocalDate;
import java.util.*;

/**
 * Almacena métricas operativas agregadas. No guarda IP, sesión, agente de usuario,
 * rutas libres, texto de controles, datos personales ni contenido de denuncias.
 */
@Service
public class TelemetriaService {
    private static final Logger DB_LOG = LoggerFactory.getLogger("DB_LOG");
    private static final Set<String> EVENTOS_FRONTEND =
        Set.of("page_view", "ui_click", "navigation", "frontend_error");
    private static final Set<String> PAGINAS =
        Set.of("home", "reporting_options", "identification", "verification", "report_form", "confirmation");
    private static final Set<String> EVENTOS_BACKEND =
        Set.of("registro_iniciado", "denuncia_registrada", "denuncia_rechazada",
               "evidencia_adjuntada", "evidencia_consultada", "estado_actualizado", "api_error");
    private static final Set<String> RECURSOS =
        Set.of("denuncias", "evidencias", "gestion", "api");
    private static final Set<String> RESULTADOS = Set.of("ok", "rechazado");

    private final JdbcTemplate jdbc;

    public TelemetriaService(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    public void registrarFrontend(EventoTelemetriaDTO dto) {
        if (dto == null || dto.evento() == null || dto.pagina() == null || !EVENTOS_FRONTEND.contains(dto.evento()) || !PAGINAS.contains(dto.pagina())) {
            throw new IllegalArgumentException("Evento de analítica no permitido.");
        }

        String area = null;
        String tipoControl = null;
        String destino = null;
        String tipoError = null;

        switch (dto.evento()) {
            case "ui_click" -> {
                if (dto.area() == null || dto.tipoControl() == null
                    || !Set.of("accessibility", "navigation", "footer", "content", "other").contains(dto.area())
                    || !Set.of("button", "link").contains(dto.tipoControl())) {
                    throw new IllegalArgumentException("Faltan datos permitidos para el evento de clic.");
                }
                area = dto.area();
                tipoControl = dto.tipoControl();
            }
            case "navigation" -> {
                if (dto.destino() == null || !Set.of("home", "reporting_options", "other_internal", "external", "unknown").contains(dto.destino())) {
                    throw new IllegalArgumentException("Destino de navegación no permitido.");
                }
                destino = dto.destino();
            }
            case "frontend_error" -> {
                if (dto.tipoError() == null || !Set.of("javascript", "promise_rejection").contains(dto.tipoError())) {
                    throw new IllegalArgumentException("Tipo de error no permitido.");
                }
                tipoError = dto.tipoError();
            }
            case "page_view" -> { /* Solo se almacena el grupo de página. */ }
            default -> throw new IllegalArgumentException("Evento de analítica no permitido.");
        }

        try {
            jdbc.update("""
                INSERT INTO evento_telemetria
                (evento, origen, pagina, area, tipo_control, destino, tipo_error)
                VALUES (?, 'frontend', ?, ?, ?, ?, ?)
                """, dto.evento(), dto.pagina(), area, tipoControl, destino, tipoError);
        } catch (DataAccessException ex) {
            // La telemetría nunca debe interrumpir la navegación ni el registro ciudadano.
            DB_LOG.warn("event=telemetry_persist_failed source=frontend");
        }
    }

    public void registrarBackend(String evento, String recurso, String resultado) {
        if (!EVENTOS_BACKEND.contains(evento) || !RECURSOS.contains(recurso) || !RESULTADOS.contains(resultado)) {
            DB_LOG.warn("event=telemetry_rejected source=backend");
            return;
        }
        try {
            jdbc.update("""
                INSERT INTO evento_telemetria
                (evento, origen, recurso, resultado)
                VALUES (?, 'backend', ?, ?)
                """, evento, recurso, resultado);
        } catch (DataAccessException ex) {
            // No se propagan errores de métricas al flujo principal de denuncias.
            DB_LOG.warn("event=telemetry_persist_failed source=backend");
        }
    }

    public Map<String, Object> resumen() {
        Long total = jdbc.queryForObject("SELECT COUNT(*) FROM evento_telemetria", Long.class);
        Long hoy = jdbc.queryForObject(
            "SELECT COUNT(*) FROM evento_telemetria WHERE fecha_evento >= ?",
            Long.class, Timestamp.valueOf(LocalDate.now().atStartOfDay()));

        Map<String, Long> porEvento = new LinkedHashMap<>();
        Map<String, Long> porOrigen = new LinkedHashMap<>();
        jdbc.query("""
            SELECT evento, origen, COUNT(*) AS cantidad
            FROM evento_telemetria
            GROUP BY evento, origen
            ORDER BY evento, origen
            """, rs -> {
                String evento = rs.getString("evento");
                String origen = rs.getString("origen");
                long cantidad = rs.getLong("cantidad");
                porEvento.merge(evento, cantidad, Long::sum);
                porOrigen.merge(origen, cantidad, Long::sum);
            });

        List<Map<String, Object>> recientes = jdbc.query("""
            SELECT evento, origen, pagina, recurso, resultado, fecha_evento
            FROM evento_telemetria
            ORDER BY id_evento DESC
            LIMIT 20
            """, (rs, row) -> {
                Map<String, Object> item = new LinkedHashMap<>();
                item.put("evento", rs.getString("evento"));
                item.put("origen", rs.getString("origen"));
                item.put("pagina", rs.getString("pagina"));
                item.put("recurso", rs.getString("recurso"));
                item.put("resultado", rs.getString("resultado"));
                item.put("fecha", rs.getTimestamp("fecha_evento"));
                return item;
            });

        Map<String, Object> resultado = new LinkedHashMap<>();
        resultado.put("totalEventos", total == null ? 0L : total);
        resultado.put("eventosHoy", hoy == null ? 0L : hoy);
        resultado.put("porEvento", porEvento);
        resultado.put("porOrigen", porOrigen);
        resultado.put("ultimosEventos", recientes);
        return resultado;
    }
}
