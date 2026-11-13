package com.upn.denuncias.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name="historial_estado", indexes=@Index(name="idx_historial_denuncia", columnList="denuncia_id"))
public class HistorialEstado {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY) public Long id;
    @ManyToOne(fetch=FetchType.LAZY, optional=false) @JoinColumn(name="denuncia_id", nullable=false) public Denuncia denuncia;
    @Column(nullable=false,length=30) public String estado;
    @Column(name="fecha_cambio",nullable=false) public LocalDateTime fechaCambio;
    @Column(length=250) public String nota;
}
