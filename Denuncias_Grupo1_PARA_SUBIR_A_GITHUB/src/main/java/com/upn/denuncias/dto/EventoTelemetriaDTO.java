package com.upn.denuncias.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

/**
 * Evento agregado de navegación. Solo admite valores cerrados; nunca texto libre,
 * valores de formularios, identificadores personales ni contenido de denuncias.
 */
public record EventoTelemetriaDTO(
    @NotBlank
    @Pattern(regexp = "page_view|ui_click|navigation|frontend_error")
    String evento,

    @NotBlank
    @Pattern(regexp = "home|reporting_options|identification|verification|report_form|confirmation")
    String pagina,

    @Pattern(regexp = "accessibility|navigation|footer|content|other")
    String area,

    @Pattern(regexp = "button|link")
    String tipoControl,

    @Pattern(regexp = "home|reporting_options|other_internal|external|unknown")
    String destino,

    @Pattern(regexp = "javascript|promise_rejection")
    String tipoError
) {}
