package com.upn.denuncias.model;
import jakarta.persistence.*;
@Entity @Table(name="evidencia")
public class Evidencia {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) @Column(name="id_evidencia") public Long id;
 @ManyToOne(optional=false,fetch=FetchType.LAZY) @JoinColumn(name="id_denuncia") public Denuncia denuncia;
 @Column(name="nombre_archivo",nullable=false,length=255) public String nombre;
 @Column(name="tipo_archivo",nullable=false,length=50) public String tipo;
 @Column(name="peso_bytes") public long tamano;
 @Column(name="ruta_archivo",nullable=false,length=500) public String rutaArchivo;
 @Lob @Column(nullable=false,columnDefinition="LONGBLOB") public byte[] contenido;
}
