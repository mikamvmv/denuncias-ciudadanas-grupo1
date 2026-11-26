package com.upn.denuncias.dto;
import jakarta.validation.constraints.*;
import java.time.LocalDateTime;
public class DenunciaDTO {
 @NotBlank @Pattern(regexp="[a-f0-9-]{36}") public String solicitud;
 @NotBlank @Pattern(regexp="ANONIMA|IDENTIFICADA") public String modalidad;
 @NotBlank @Size(max=180) public String categoria;
 @NotBlank @Size(max=120) public String tipo;
 @Size(max=180) public String subSubcategoria;
 @NotNull public LocalDateTime fechaHecho;
 @NotBlank @Size(max=80) public String departamento;
 @NotBlank @Size(max=80) public String provincia;
 @NotBlank @Size(max=80) public String distrito;
 @NotBlank @Size(max=250) public String direccion;
 @DecimalMin("-90") @DecimalMax("90") public Double latitud;
 @DecimalMin("-180") @DecimalMax("180") public Double longitud;
 @NotBlank @Size(min=10,max=4000) public String descripcion;
 @Size(max=250) public String victima;
 @Size(max=250) public String denunciado;
 @Email @Size(max=150) public String correo;
 @Pattern(regexp="SI|NO") public String conVehiculo;
 @Size(max=10) public String placaVehiculo;
 @Size(max=50) public String colorVehiculo;
 @Size(max=60) public String tipoVehiculo;
 @Size(max=100) public String marcaModeloVehiculo;
 @Size(max=255) public String descripcionVehiculo;
 @AssertTrue public boolean confirmado;
}
