package com.upn.denuncias.model;
import jakarta.persistence.*;
@Entity @Table(name="denuncia")
public class Denuncia {
@Id @GeneratedValue(strategy=GenerationType.IDENTITY) @Column(name="id_denuncia") public Long id;
@Column(name="codigo_seguimiento",nullable=false,unique=true,length=40) public String codigo;
@Column(nullable=false,unique=true,length=36) public String solicitud;
@Column(nullable=false,length=20) public String modalidad;
@Column(length=12) public String documento;
@Column(length=120) public String nombre;
@Column(length=35) public String genero;
public Integer edad;
@Column(nullable=false,length=120) public String tipo;
@Column(name="categoria_delito",length=180) public String categoriaDelito;
@Column(name="sub_subcategoria",length=180) public String subSubcategoria;
@Column(name="fecha_hecho",nullable=false) public java.time.LocalDateTime fechaHecho;
@Column(name="fecha_registro",nullable=false) public java.time.LocalDateTime fechaRegistro;
 @Column(name="fecha_atencion") public java.time.LocalDateTime fechaAtencion;
@Column(nullable=false,length=80) public String departamento;
@Column(nullable=false,length=80) public String provincia;
@Column(nullable=false,length=80) public String distrito;
@Column(nullable=false,length=250) public String direccion;
 public Double latitud;
 public Double longitud;
@Column(nullable=false,length=4000) public String descripcion;
 @Column(name="descripcion_hecho",columnDefinition="TEXT") public String descripcionHecho;
 @Column(name="hora_aproximada",nullable=false) public java.time.LocalTime horaAproximada;
 @Column(name="anonimo",nullable=false) public boolean anonimo;
 @Column(name="id_ciudadano") public Long idCiudadano;
 @Column(name="id_subcategoria",nullable=false) public Long idSubcategoria;
 @Column(name="id_ubicacion",nullable=false) public Long idUbicacion;
 @Column(name="vehiculo_involucrado") public Long idVehiculo;
@Column(length=250) public String victima;
@Column(length=250) public String denunciado;
@Column(length=150) public String correo;
@Column(nullable=false,length=30) public String estado;
 public boolean simulado;
}
