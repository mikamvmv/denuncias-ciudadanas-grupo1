package com.upn.denuncias.config;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.slf4j.MDC;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.Set;
import java.util.UUID;

/**
 * Access log seguro: registra solo método, grupo de ruta, estado y duración.
 * Nunca registra URI libre, query string, IP, sesión, cookies ni agente de usuario.
 */
@Component
public class RegistroAccesoFilter extends OncePerRequestFilter {
    public static final String REQUEST_ID_ATTRIBUTE = RegistroAccesoFilter.class.getName() + ".requestId";
    private static final Logger ACCESS_LOG = LoggerFactory.getLogger("ACCESS_LOG");
    private static final Set<String> METODOS = Set.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS", "HEAD");

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response,
                                    FilterChain chain) throws ServletException, IOException {
        String requestId = UUID.randomUUID().toString().replace("-", "");
        String method = METODOS.contains(request.getMethod()) ? request.getMethod() : "OTHER";
        String route = routeGroup(request.getRequestURI());
        long start = System.nanoTime();
        boolean exceptionEscaped = false;

        request.setAttribute(REQUEST_ID_ATTRIBUTE, requestId);
        response.setHeader("X-Request-ID", requestId);
        MDC.put("request_id", requestId);
        try {
            chain.doFilter(request, response);
        } catch (IOException | ServletException | RuntimeException ex) {
            exceptionEscaped = true;
            throw ex;
        } finally {
            int status = response.getStatus();
            if (exceptionEscaped && status < 400) status = HttpServletResponse.SC_INTERNAL_SERVER_ERROR;
            long durationMs = Math.max(0L, (System.nanoTime() - start) / 1_000_000L);
            ACCESS_LOG.info("event=http_access method={} route={} status={} duration_ms={}",
                method, route, status, durationMs);
            MDC.remove("request_id");
        }
    }

    /**
     * Convierte rutas reales en etiquetas fijas. Los identificadores de path
     * nunca forman parte del resultado.
     */
    public static String routeGroup(String rawPath) {
        if (rawPath == null || rawPath.isBlank()) return "other";
        String path = rawPath;
        int query = path.indexOf('?');
        if (query >= 0) path = path.substring(0, query);

        return switch (path) {
            case "/", "/inicio" -> "public_home";
            case "/modalidad" -> "public_modalidad";
            case "/identificacion" -> "public_identificacion";
            case "/verificacion-demo" -> "public_verificacion";
            case "/formulario" -> "public_formulario";
            case "/confirmacion" -> "public_confirmacion";
            case "/personal/login" -> "admin_login";
            case "/personal/dashboard" -> "admin_dashboard";
            case "/personal/gestion" -> "admin_gestion";
            case "/api/telemetria" -> "api_telemetria";
            case "/api/denuncias" -> "api_denuncias";
            case "/api/registro-confirmado" -> "api_registro_confirmado";
            case "/api/dashboard" -> "api_dashboard";
            case "/api/admin/telemetria/resumen" -> "api_admin_telemetria";
            case "/api/admin/denuncias" -> "api_admin_denuncias";
            case "/api/admin/buscar" -> "api_admin_busqueda";
            case "/api/tipos", "/api/catalogo-delitos" -> "api_catalogo";
            default -> {
                if (path.startsWith("/api/admin/evidencias/")) yield "api_admin_evidencia";
                if (path.startsWith("/api/admin/historial/")) yield "api_admin_historial";
                if (path.startsWith("/api/admin/denuncias/")) yield "api_admin_gestion";
                if (path.startsWith("/api/identidad-demo/")) yield "api_identidad_demo";
                if (path.startsWith("/css/")) yield "static_css";
                if (path.startsWith("/js/")) yield "static_js";
                if (path.startsWith("/img/")) yield "static_img";
                if (path.startsWith("/vendor/")) yield "static_vendor";
                if (path.startsWith("/data/")) yield "static_data";
                if ("/error".equals(path)) yield "error_page";
                yield "other";
            }
        };
    }
}
