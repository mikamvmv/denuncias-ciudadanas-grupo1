package com.upn.denuncias.repository;
import com.upn.denuncias.model.Denuncia;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.*;
public interface DenunciaRepository extends JpaRepository<Denuncia,Long>, org.springframework.data.jpa.repository.JpaSpecificationExecutor<Denuncia> {
    Optional<Denuncia> findByCodigo(String codigo);
    Optional<Denuncia> findBySolicitud(String solicitud);
    List<Denuncia> findTop30ByOrderByFechaRegistroDesc();
    List<Denuncia> findByDocumentoOrderByFechaRegistroDesc(String documento);
}
