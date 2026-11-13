package com.upn.denuncias.repository;
import com.upn.denuncias.model.HistorialEstado;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
public interface HistorialEstadoRepository extends JpaRepository<HistorialEstado,Long> {
    List<HistorialEstado> findByDenunciaIdOrderByFechaCambioAsc(Long denunciaId);
}
