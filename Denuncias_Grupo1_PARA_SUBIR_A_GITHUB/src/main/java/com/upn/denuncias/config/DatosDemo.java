package com.upn.denuncias.config;

import com.upn.denuncias.model.*;
import com.upn.denuncias.repository.*;
import com.upn.denuncias.service.DenunciaService;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import java.sql.Statement;
import java.time.*;
import java.util.*;

@Component
@ConditionalOnProperty(name="app.datos-demo",havingValue="true")
public class DatosDemo implements CommandLineRunner {
    private final DenunciaRepository denuncias;
    private final HistorialEstadoRepository historial;
    private final JdbcTemplate jdbc;
    public DatosDemo(DenunciaRepository d,HistorialEstadoRepository h,JdbcTemplate jdbc){ denuncias=d;historial=h;this.jdbc=jdbc; }

    @Override
    public void run(String... args) {
        // Nunca se borran los datos existentes. Los ejemplos se cargan una sola vez en base VACÍA.
        // En una base ya poblada no se incorporan ejemplos adicionales, para respetar los datos previos.
        if(denuncias.count()>0) return;
        // Casos representativos inventados para comprobar filtros y estadísticas.
        // No corresponden a sucesos denunciados ni a ciudadanos reales.
        String[] tipos={"Hurto","Estafa y otras defraudaciones","Robo","Daño a la propiedad","Violación de la libertad personal",
                "Delitos informáticos patrimoniales","Delitos contra la seguridad de los medios de transporte","Violación de la libertad sexual","Delitos informáticos patrimoniales","Extorsión"};
        String[] categorias={
          "DELITOS CONTRA EL PATRIMONIO","DELITOS CONTRA EL PATRIMONIO","DELITOS CONTRA EL PATRIMONIO","DELITOS CONTRA EL PATRIMONIO",
          "DELITOS CONTRA LA LIBERTAD","DELITOS CONTRA EL PATRIMONIO","DELITOS CONTRA LA SEGURIDAD PÚBLICA",
          "DELITOS CONTRA LA LIBERTAD","DELITOS CONTRA EL PATRIMONIO","DELITOS CONTRA EL PATRIMONIO"
        };
        String[] detalles={"Hurto de celular","Estafa por medios digitales","Robo a transeúnte","Daño a vehículo",
          "Amenaza","Fraude informático","Manejo temerario","Acoso sexual",
          "Suplantación de identidad digital","Extorsión por redes sociales"};
        String[] estados={"Atendida","Atendida","En revisión","Atendida","Pendiente",
                "Atendida","En revisión","Pendiente","En revisión","Pendiente"};
        String[] distritos={"Miraflores","Chorrillos","Santiago de Surco","San Borja","Los Olivos",
                "La Molina","Pueblo Libre","Barranco","San Miguel","Lince"};
        String[] relatos={
          "Se reportó la pérdida de un teléfono celular tras abordar un vehículo de transporte. La persona afectada identificó el último lugar donde lo utilizó.",
          "Se registró una compra por internet cuyo producto no fue entregado en la fecha acordada. El vendedor dejó de responder los mensajes posteriores.",
          "Se comunicó la sustracción de una mochila en las inmediaciones de un establecimiento comercial durante la tarde.",
          "Se informó que un vehículo estacionado presentó daños en uno de sus espejos. Se solicita dejar constancia del hecho observado.",
          "Se recibieron mensajes insistentes con expresiones intimidantes a través de una aplicación de mensajería durante varios días.",
          "La persona reportante identificó operaciones digitales no reconocidas y solicitó registrar el incidente para su evaluación.",
          "Se reportó una colisión leve entre dos vehículos en una intersección. Se consignó el lugar y la hora aproximada del evento.",
          "Se notificaron comunicaciones repetidas no deseadas mediante redes sociales, pese a haber solicitado que se detengan.",
          "Se detectó una cuenta de red social que utilizaba datos e imágenes de otra persona sin autorización.",
          "Se reportaron mensajes que solicitaban un pago injustificado a cambio de dejar de enviar comunicaciones intimidantes."
        };
        String[] referencias={"Zona comercial, referencia sin numeración","Cerca de una estación de transporte",
          "Inmediaciones de un centro comercial","Cerca de un parque del distrito","Sector residencial, punto de referencia",
          "Entorno de un centro de servicios","Cruce de vías, referencia general","Zona de establecimientos comerciales",
          "Inmediaciones de una plaza pública","Sector céntrico del distrito"};
        LocalDate[] fechas={
          LocalDate.of(2026,5,13),LocalDate.of(2026,6,18),LocalDate.of(2026,7,4),
          LocalDate.of(2026,7,25),LocalDate.of(2026,8,9),LocalDate.of(2026,9,12),
          LocalDate.of(2026,9,28),LocalDate.of(2026,10,12),LocalDate.of(2026,10,30),
          LocalDate.of(2026,11,5)
        };
        String[] codigos={"A7K2-P9M4-Q6T8-R3V5","B8J3-L2N7-S5D4-F9H6",
          "C4W8-Y7R2-K9P5-T6M3","D2H7-Q5V8-N3L9-X4B6","E9F4-R2J8-V6C3-P7N5",
          "F3N8-W6K2-Q4J9-L5R7","G5T2-P8H4-M9D6-B3W7","H7P3-C6L9-R4N2-J8V5",
          "J4V8-M3Q7-L6W2-P9F5","K6R2-H9T5-C7N4-V3J8"};
        for(int i=0;i<10;i++) {
            Denuncia d=new Denuncia(); d.codigo=codigos[i];d.solicitud=UUID.randomUUID().toString();
            d.modalidad=(i==3 || i==8)?"IDENTIFICADA":"ANONIMA";
            if("IDENTIFICADA".equals(d.modalidad)){d.documento="9999000"+(i+1);d.nombre="Persona de prueba "+(i+1);}
            d.tipo=tipos[i];d.categoriaDelito=categorias[i];d.subSubcategoria=detalles[i]; d.estado=estados[i];d.simulado=true;d.anonimo="ANONIMA".equals(d.modalidad);
            d.idSubcategoria=jdbc.queryForObject("SELECT id_subcategoria FROM subcategoria WHERE id_subcategoria>=1000 AND nombre_subcategoria=?",Long.class,d.tipo);
            if(!d.anonimo) d.idCiudadano=insertar("INSERT INTO ciudadano (nombres,apellidos,dni,correo_electronico) VALUES (?,?,?,?)",
                "Persona", "de prueba "+(i+1), d.documento, "prueba"+(i+1)+"@example.invalid");
            d.idUbicacion=insertar("INSERT INTO ubicacion (departamento,provincia,distrito,direccion_exacta) VALUES (?,?,?,?)",
                "Lima","Lima",distritos[i],referencias[i]);
            d.fechaRegistro=fechas[i].atTime(9+i%7,15);d.fechaHecho=d.fechaRegistro.minusDays(1);d.horaAproximada=d.fechaHecho.toLocalTime();
            d.fechaAtencion="Atendida".equals(d.estado)?d.fechaRegistro.plusHours(8+i*4L):null;
            d.departamento="Lima";d.provincia="Lima";d.distrito=distritos[i];
            d.direccion=referencias[i];
            d.descripcion=relatos[i];d.descripcionHecho=d.descripcion;
            denuncias.save(d);
            guardarHistoria(d,"Pendiente",d.fechaRegistro,"Caso ficticio incorporado como dato de prueba.");
            if(!"Pendiente".equals(d.estado)) {
                guardarHistoria(d,d.estado,"Atendida".equals(d.estado)?d.fechaAtencion:d.fechaRegistro.plusHours(6),"Actualización de estado en datos de prueba.");
            }
        }
    }
    private Long insertar(String sql,Object... args){
        var key=new GeneratedKeyHolder();
        jdbc.update(con->{var ps=con.prepareStatement(sql,Statement.RETURN_GENERATED_KEYS);for(int k=0;k<args.length;k++)ps.setObject(k+1,args[k]);return ps;},key);
        return Objects.requireNonNull(key.getKey()).longValue();
    }
    private void guardarHistoria(Denuncia d,String estado,LocalDateTime fecha,String nota){
        HistorialEstado h=new HistorialEstado();h.denuncia=d;h.estado=estado;h.fechaCambio=fecha;h.nota=nota;historial.save(h);
    }
}
