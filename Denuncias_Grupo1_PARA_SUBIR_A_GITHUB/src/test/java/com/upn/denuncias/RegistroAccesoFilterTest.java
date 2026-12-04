package com.upn.denuncias;

import com.upn.denuncias.config.RegistroAccesoFilter;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class RegistroAccesoFilterTest {
    @Test
    void agrupaRutasSinExponerIdentificadores() {
        assertEquals("api_admin_historial",
            RegistroAccesoFilter.routeGroup("/api/admin/historial/12345678"));
        assertEquals("api_admin_evidencia",
            RegistroAccesoFilter.routeGroup("/api/admin/evidencias/987654"));
        assertEquals("api_admin_gestion",
            RegistroAccesoFilter.routeGroup("/api/admin/denuncias/456/estado"));
    }

    @Test
    void noDevuelveQueryStringNiRutaDesconocida() {
        assertEquals("api_admin_busqueda",
            RegistroAccesoFilter.routeGroup("/api/admin/buscar?dni=12345678"));
        assertEquals("other",
            RegistroAccesoFilter.routeGroup("/ruta?correo=persona@example.com"));
    }

    @Test
    void reconoceRutasPublicasYRecursosEstaticos() {
        assertEquals("public_formulario", RegistroAccesoFilter.routeGroup("/formulario"));
        assertEquals("api_telemetria", RegistroAccesoFilter.routeGroup("/api/telemetria"));
        assertEquals("static_js", RegistroAccesoFilter.routeGroup("/js/dashboard.js"));
    }
}
