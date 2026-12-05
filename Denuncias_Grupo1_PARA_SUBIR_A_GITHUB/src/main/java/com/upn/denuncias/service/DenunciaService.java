package com.upn.denuncias.service;
import com.upn.denuncias.dto.DenunciaDTO;
import com.upn.denuncias.model.*;
import com.upn.denuncias.repository.*;
import org.springframework.stereotype.Service;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.jdbc.support.KeyHolder;
import java.sql.Statement;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import java.util.*;
import java.time.*;
import java.io.IOException;
@Service
public class DenunciaService {
 private static final Logger BACKEND_LOG = LoggerFactory.getLogger("BACKEND_LOG");
 public static final ZoneId ZONA=ZoneId.of("America/Lima");
 private final DenunciaRepository denuncias; private final EvidenciaRepository evidencias; private final JdbcTemplate jdbc; private final HistorialEstadoRepository historial; private final CatalogoDelitos catalogo; private final TelemetriaService telemetria;
 public DenunciaService(DenunciaRepository d,EvidenciaRepository e,HistorialEstadoRepository h,JdbcTemplate j,CatalogoDelitos c,TelemetriaService t){denuncias=d;evidencias=e;historial=h;jdbc=j;catalogo=c;telemetria=t;}
 @Transactional(rollbackFor=Exception.class)
 public Denuncia registrar(DenunciaDTO f,List<MultipartFile> archivos,String[] identidad) throws IOException {
  var anterior=denuncias.findBySolicitud(f.solicitud); if(anterior.isPresent())return anterior.get();
  BACKEND_LOG.info("event=registro_iniciado source=backend resource=denuncias outcome=started");
  telemetria.registrarBackend("registro_iniciado","denuncias","ok");
  catalogo.validar(f.categoria,f.tipo,f.subSubcategoria);
  if(f.fechaHecho.isAfter(LocalDateTime.now(ZONA)))throw new IllegalArgumentException("La fecha y hora del hecho no pueden ser futuras.");
  if("IDENTIFICADA".equals(f.modalidad)&&identidad==null)throw new IllegalArgumentException("Complete la identificación demostrativa antes de continuar.");
  if((f.latitud==null)!=(f.longitud==null))throw new IllegalArgumentException("Ingrese ambas coordenadas o deje ambas vacías.");
  var validos=archivos.stream().filter(a->!a.isEmpty()).toList();
  if(validos.size()>8)throw new IllegalArgumentException("Puede adjuntar como máximo 8 archivos.");
  // Primero se validan todos; la transacción revierte el registro si algún archivo falla.
  List<byte[]> contenidos=new ArrayList<>();List<String> tipos=new ArrayList<>();
  for(var a:validos){
   if(a.getSize()>25L*1024*1024)throw new IllegalArgumentException("Cada archivo debe pesar como máximo 25 MB.");
   byte[] bytes=a.getBytes();String tipo=detectar(bytes);
   if(tipo==null)throw new IllegalArgumentException("Archivo no admitido. Use JPG, PNG, PDF, MP3, WAV o MP4.");
   contenidos.add(bytes);tipos.add(tipo);
  }
  Denuncia d=new Denuncia();d.solicitud=f.solicitud;d.codigo=generarCodigo();
  d.modalidad=f.modalidad;if("IDENTIFICADA".equals(f.modalidad)){
    d.documento=identidad[0];d.nombre=identidad[1];
    if(identidad.length>4){
      d.genero=identidad[3];
      d.edad=Integer.parseInt(identidad[4]);
    }
  }
  d.categoriaDelito=f.categoria;d.subSubcategoria=f.subSubcategoria==null||f.subSubcategoria.isBlank()?null:f.subSubcategoria;d.tipo=f.tipo;d.anonimo="ANONIMA".equals(f.modalidad);
  d.idSubcategoria=jdbc.queryForObject("SELECT id_subcategoria FROM subcategoria WHERE id_subcategoria>=1000 AND nombre_subcategoria=?",Long.class,f.tipo);
  d.idUbicacion=insertar("INSERT INTO ubicacion (departamento, provincia, distrito, direccion_exacta, latitud, altitud) VALUES (?,?,?,?,?,?)",
      f.departamento,f.provincia,f.distrito,f.direccion,f.latitud,null);
  if("SI".equals(f.conVehiculo)){
    d.idVehiculo=insertar("INSERT INTO vehiculo (placa_vehiculo,color_vehiculo,marca_modelo_vehiculo,descripcion_vehiculo,tipo_vehiculo) VALUES (?,?,?,?,?)",
      f.placaVehiculo,f.colorVehiculo,f.marcaModeloVehiculo,f.descripcionVehiculo,f.tipoVehiculo);
  }
  if(!d.anonimo){
    String nombre=identidad[1];String[] partes=nombre.split(" ",2);
    String correoDemo=(identidad.length>2 && identidad[2]!=null && !identidad[2].isBlank())?identidad[2]:"demostracion@example.invalid";
    var registrados=jdbc.query("SELECT id_ciudadano FROM ciudadano WHERE dni=? AND TRIM(CONCAT(nombres, ' ', apellidos))=? ORDER BY id_ciudadano LIMIT 1",
        (rs,i)->rs.getLong("id_ciudadano"),identidad[0],nombre);
    d.idCiudadano=registrados.isEmpty()
        ? insertar("INSERT INTO ciudadano (nombres, apellidos, dni, correo_electronico, telefono) VALUES (?,?,?,?,?)",
            partes[0],partes.length>1?partes[1]:"Prueba",identidad[0],correoDemo,null)
        : registrados.get(0);
  }
  d.descripcionHecho=f.descripcion.trim();d.horaAproximada=f.fechaHecho.toLocalTime();
  d.fechaHecho=f.fechaHecho;d.fechaRegistro=LocalDateTime.now(ZONA);d.estado="Pendiente";d.simulado=true;
  d.departamento=f.departamento.trim();d.provincia=f.provincia.trim();d.distrito=f.distrito.trim();d.direccion=f.direccion.trim();
  d.latitud=f.latitud;d.longitud=f.longitud;d.descripcion=f.descripcion.trim();d.victima=d.anonimo?null:f.victima;d.denunciado=d.anonimo?null:f.denunciado;d.correo=d.anonimo?null:f.correo;
  denuncias.save(d);
  HistorialEstado inicio=new HistorialEstado();inicio.denuncia=d;inicio.estado="Pendiente";inicio.fechaCambio=d.fechaRegistro;
  inicio.nota="Denuncia registrada en el prototipo académico.";historial.save(inicio);
  for(int i=0;i<validos.size();i++){
   Evidencia e=new Evidencia();e.denuncia=d;String n=Objects.toString(validos.get(i).getOriginalFilename(),"evidencia").replace('\\','/');n=n.substring(n.lastIndexOf('/')+1).replaceAll("[\\p{Cntrl}]","");
   e.nombre=n.substring(0,Math.min(n.length(),200));e.tipo=tipos.get(i);e.tamano=contenidos.get(i).length;e.contenido=contenidos.get(i);e.rutaArchivo="BASE_DE_DATOS";evidencias.save(e);
  }
  telemetria.registrarBackend("denuncia_registrada","denuncias","ok");
  BACKEND_LOG.info("event=denuncia_registrada source=backend resource=denuncias outcome=ok");
  return d;
 }
 private static final java.security.SecureRandom ALEATORIO=new java.security.SecureRandom();
 private static final String ALFABETO="ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
 private String generarCodigo(){
  for(int intento=0;intento<12;intento++){
   StringBuilder s=new StringBuilder(19);
   for(int i=0;i<16;i++){if(i>0&&i%4==0)s.append('-');s.append(ALFABETO.charAt(ALEATORIO.nextInt(ALFABETO.length())));}
   String codigo=s.toString();if(denuncias.findByCodigo(codigo).isEmpty())return codigo;
  }
  throw new IllegalStateException("No se pudo generar un código único.");
 }
 private Long insertar(String sql,Object... args){
  KeyHolder key=new GeneratedKeyHolder();
  jdbc.update(con->{var ps=con.prepareStatement(sql,Statement.RETURN_GENERATED_KEYS);for(int i=0;i<args.length;i++)ps.setObject(i+1,args[i]);return ps;},key);
  return Objects.requireNonNull(key.getKey()).longValue();
 }
 private String detectar(byte[] b){
  if(b.length<12)return null;
  if((b[0]&255)==255&&(b[1]&255)==216&&(b[2]&255)==255)return "image/jpeg";
  if((b[0]&255)==137&&b[1]==80&&b[2]==78&&b[3]==71&&b[4]==13&&b[5]==10&&b[6]==26&&b[7]==10)return "image/png";
  String s=new String(b,0,12,java.nio.charset.StandardCharsets.ISO_8859_1);
  if(s.startsWith("%PDF-"))return "application/pdf";
  if(s.startsWith("ID3")||((b[0]&255)==255&&((b[1]&224)==224)))return "audio/mpeg";
  if(s.startsWith("RIFF")&&s.substring(8).equals("WAVE"))return "audio/wav";
  if(s.substring(4,8).equals("ftyp"))return "video/mp4";
  return null;
 }
}
