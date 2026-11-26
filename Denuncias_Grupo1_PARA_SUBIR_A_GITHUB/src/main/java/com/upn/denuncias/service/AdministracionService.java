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
    private final org.springframework.jdbc.core.JdbcTemplate jdbc;
    public AdministracionService(DenunciaRepository d, HistorialEstadoRepository h, org.springframework.jdbc.core.JdbcTemplate jdbc){ denuncias=d; historial=h; this.jdbc=jdbc; }

    @Transactional(readOnly=true)
    public List<Map<String,Object>> ultimas() {
        return denuncias.findTop30ByOrderByFechaRegistroDesc().stream().map(d -> {
            Map<String,Object> fila=new LinkedHashMap<>();
            fila.put("id",d.id);fila.put("codigo",d.codigo);fila.put("modalidad",d.modalidad);
            fila.put("tipo",d.tipo);fila.put("categoria",d.categoriaDelito);fila.put("subSubcategoria",d.subSubcategoria);fila.put("estado",d.estado);fila.put("fechaRegistro",d.fechaRegistro);
            // No se envían nombres, DNI, correo, relato, ubicación ni archivos al dashboard.
            return fila;
        }).toList();
    }

    @Transactional(readOnly=true)
    public List<Map<String,Object>> historialCiudadano(String numero) {
        if (numero == null || !numero.matches("[0-9]{8}"))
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


    /** Filtros combinables; los resultados son resumidos y accesibles solo para ADMIN. */
    @Transactional(readOnly=true)
    public Map<String,Object> buscar(String codigo,String dni,String tipo,String estado,String modalidad,
              String departamento,String distrito,java.time.LocalDate desde,java.time.LocalDate hasta,int pagina,String categoria,String subSubcategoria) {
        if (pagina<0 || pagina>10000) throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Página inválida.");
        if(!dni.isBlank()&&!dni.matches("[0-9]{8}"))
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"El DNI de prueba debe tener ocho dígitos.");
        if(desde!=null&&hasta!=null&&desde.isAfter(hasta))
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"El rango de fechas no es válido.");
        org.springframework.data.jpa.domain.Specification<Denuncia> spec=(root,query,cb)->{
            List<jakarta.persistence.criteria.Predicate> filtros=new ArrayList<>();
            if(!codigo.isBlank()) filtros.add(cb.like(cb.upper(root.get("codigo")),"%"+codigo.trim().toUpperCase(java.util.Locale.ROOT)+"%"));
            if(!dni.isBlank()) filtros.add(cb.equal(root.get("documento"),dni));
            if(!tipo.isBlank()) filtros.add(cb.equal(root.get("tipo"),tipo));
            if(!categoria.isBlank()) filtros.add(cb.equal(root.get("categoriaDelito"),categoria));
            if(!subSubcategoria.isBlank()) filtros.add(cb.equal(root.get("subSubcategoria"),subSubcategoria));
            if(!estado.isBlank()) filtros.add(cb.equal(root.get("estado"),estado));
            if(!modalidad.isBlank()) filtros.add(cb.equal(root.get("modalidad"),modalidad));
            if(!departamento.isBlank()) filtros.add(cb.equal(cb.lower(root.get("departamento")),departamento.trim().toLowerCase(java.util.Locale.ROOT)));
            if(!distrito.isBlank()) filtros.add(cb.like(cb.lower(root.get("distrito")),"%"+distrito.trim().toLowerCase(java.util.Locale.ROOT)+"%"));
            if(desde!=null) filtros.add(cb.greaterThanOrEqualTo(root.get("fechaRegistro"),desde.atStartOfDay()));
            if(hasta!=null) filtros.add(cb.lessThan(root.get("fechaRegistro"),hasta.plusDays(1).atStartOfDay()));
            return cb.and(filtros.toArray(new jakarta.persistence.criteria.Predicate[0]));
        };
        var page=denuncias.findAll(spec,org.springframework.data.domain.PageRequest.of(pagina,20,
            org.springframework.data.domain.Sort.by(org.springframework.data.domain.Sort.Direction.DESC,"fechaRegistro")));
        var filas=page.getContent().stream().map(d->{
            Map<String,Object> fila=new LinkedHashMap<>();
            fila.put("id",d.id); fila.put("codigo",d.codigo);
            fila.put("fechaRegistro",d.fechaRegistro); fila.put("tipo",d.tipo);fila.put("categoria",d.categoriaDelito);fila.put("subSubcategoria",d.subSubcategoria);
            fila.put("modalidad",d.modalidad); fila.put("estado",d.estado);
            fila.put("departamento",d.departamento); fila.put("distrito",d.distrito);
            return fila;
        }).toList();
        // Estadísticas sobre todos los resultados filtrados, no solamente la página actual.
        var filtradas=denuncias.findAll(spec);
        Map<String,Long> porEstado=new LinkedHashMap<>();
        Map<String,Long> porModalidad=new LinkedHashMap<>();
        Map<String,Long> conteoDistritos=new HashMap<>();
        for(var d:filtradas){
            porEstado.merge(d.estado,1L,Long::sum);
            porModalidad.merge(d.modalidad,1L,Long::sum);
            conteoDistritos.merge(d.distrito==null?"Sin distrito":d.distrito,1L,Long::sum);
        }
        Map<String,Long> porDistritos=new LinkedHashMap<>();
        conteoDistritos.entrySet().stream()
          .sorted((a,b)->Long.compare(b.getValue(),a.getValue())).limit(8)
          .forEach(e->porDistritos.put(e.getKey(),e.getValue()));
        Map<String,Object> estadisticas=Map.of("porEstado",porEstado,"porModalidad",porModalidad,"porDistritos",porDistritos);
        return Map.of("filas",filas,"total",page.getTotalElements(),
            "pagina",pagina,"paginas",page.getTotalPages(),"estadisticas",estadisticas);
    }

    /** Vista detallada sin datos de identidad para modalidades anónimas. */
    @Transactional(readOnly=true)
    public Map<String,Object> detalle(Long id) {
        Denuncia d=denuncias.findById(id).orElseThrow(()->
            new ResponseStatusException(HttpStatus.NOT_FOUND,"Denuncia no encontrada."));
        Map<String,Object> res=new LinkedHashMap<>();
        res.put("codigo",d.codigo);res.put("tipo",d.tipo);res.put("categoria",d.categoriaDelito);res.put("subSubcategoria",d.subSubcategoria);res.put("modalidad",d.modalidad);
        res.put("estado",d.estado);res.put("fechaRegistro",d.fechaRegistro);res.put("fechaHecho",d.fechaHecho);
        res.put("departamento",d.departamento);res.put("provincia",d.provincia);
        res.put("distrito",d.distrito);res.put("direccion",d.direccion);
        res.put("descripcion",d.descripcion);res.put("vehiculoInvolucrado",d.idVehiculo!=null);
        if(d.idVehiculo!=null){
            var vehiculos=jdbc.query("SELECT tipo_vehiculo,marca_modelo_vehiculo,color_vehiculo,placa_vehiculo FROM vehiculo WHERE id_vehiculo=?",
                (rs,i)->{Map<String,Object> v=new LinkedHashMap<>();v.put("tipo",rs.getString("tipo_vehiculo"));v.put("marcaModelo",rs.getString("marca_modelo_vehiculo"));v.put("color",rs.getString("color_vehiculo"));v.put("placa",rs.getString("placa_vehiculo"));return v;},d.idVehiculo);
            if(!vehiculos.isEmpty())res.put("datosVehiculo",vehiculos.get(0));
        }
        if(d.latitud!=null&&d.longitud!=null){res.put("latitud",d.latitud);res.put("longitud",d.longitud);}
        if(!d.anonimo){
            res.put("nombre",d.nombre==null?"":d.nombre);
            res.put("dni",d.documento==null?"":d.documento);
            res.put("genero",d.genero==null?"":d.genero);
            res.put("edad",d.edad);
            res.put("correo",d.correo==null?"":d.correo);
        }
        var cambios=historial.findByDenunciaIdOrderByFechaCambioAsc(id).stream().map(h->
            Map.of("estado",h.estado,"fecha",h.fechaCambio,"nota",h.nota==null?"":h.nota)).toList();
        res.put("historial",cambios);
        var adjuntos=jdbc.query("SELECT id_evidencia,nombre_archivo,tipo_archivo,peso_bytes FROM evidencia WHERE id_denuncia=?",
            (rs,i)->Map.of("id",rs.getLong("id_evidencia"),"nombre",rs.getString("nombre_archivo"),"tipo",rs.getString("tipo_archivo"),
                "tamano",rs.getLong("peso_bytes")),id);
        res.put("evidencias",adjuntos);
        return res;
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
