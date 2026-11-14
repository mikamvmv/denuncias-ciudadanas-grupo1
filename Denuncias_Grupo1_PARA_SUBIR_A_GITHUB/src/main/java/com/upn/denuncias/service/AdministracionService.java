package com.upn.denuncias.service;

import com.upn.denuncias.dto.EstadoDTO;
import com.upn.denuncias.model.*;
import com.upn.denuncias.repository.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import java.time.LocalDateTime;
import java.util.*;

@Service
public class AdministracionService {
    private final DenunciaRepository denuncias;
    private final HistorialEstadoRepository historial;
    public AdministracionService(DenunciaRepository d, HistorialEstadoRepository h){ denuncias=d; historial=h; }

    @Transactional(readOnly=true)
    public List<Map<String,Object>> ultimas() {
        return denuncias.findTop30ByOrderByFechaRegistroDesc().stream().map(d -> {
            Map<String,Object> fila=new LinkedHashMap<>();
            fila.put("id",d.id);fila.put("codigo",d.codigo);fila.put("modalidad",d.modalidad);
            fila.put("tipo",d.tipo);fila.put("estado",d.estado);fila.put("fechaRegistro",d.fechaRegistro);
            // No se envían nombres, DNI, correo, relato, ubicación ni archivos al dashboard.
            return fila;
        }).toList();
    }

    @Transactional(readOnly=true)
    public List<Map<String,Object>> historialCiudadano(String numero) {
        if (numero == null || !numero.matches("81[0-9]{6}"))
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Ingresa un identificador de demostración válido.");
        return denuncias.findByDocumentoOrderByFechaRegistroDesc(numero).stream().limit(100).map(d -> {
            Map<String,Object> fila=new LinkedHashMap<>();
            fila.put("codigo",d.codigo);
            fila.put("tipo",d.tipo);
            fila.put("estado",d.estado);
            fila.put("fechaRegistro",d.fechaRegistro);
            return fila;
        }).toList();
    }

    @Transactional
    public Map<String,Object> cambiarEstado(Long id, EstadoDTO cambio) {
        Denuncia d=denuncias.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,"Denuncia no encontrada"));
        String nuevo=cambio.estado;
        if(nuevo.equals(d.estado)) throw new IllegalArgumentException("Seleccione un estado diferente al actual.");
        d.estado=nuevo;
        LocalDateTime fecha=LocalDateTime.now(DenunciaService.ZONA);
        d.fechaAtencion="Atendida".equals(nuevo)?fecha:null;
        HistorialEstado h=new HistorialEstado();h.denuncia=d;h.estado=nuevo;h.fechaCambio=fecha;
        h.nota=(cambio.observacion==null || cambio.observacion.isBlank())?"Cambio de estado en entorno de demostración.":cambio.observacion.trim();
        historial.save(h);denuncias.save(d);
        return Map.of("id",d.id,"codigo",d.codigo,"estado",d.estado,"mensaje","Estado actualizado y registrado en el historial.");
    }
}
