package com.upn.denuncias.dto;
import jakarta.validation.constraints.*;
public class EstadoDTO {
    @NotBlank @Pattern(regexp="Pendiente|En revisión|Atendida") public String estado;
    @Size(max=250) public String observacion;
}
