package com.upn.denuncias.controller;
import com.upn.denuncias.dto.*;
import com.upn.denuncias.service.*;
import jakarta.servlet.http.HttpSession;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;
import java.io.IOException;
import java.time.LocalDate;
import java.util.*;

@RestController @RequestMapping("/api")
public class ApiController {
 private final DenunciaService service;
 private final DashboardService dashboard;
 private final CatalogoDelitos catalogo;
 private final AdministracionService admin;
 private final JdbcTemplate jdbc;
 private final TelemetriaService telemetria;
 public ApiController(DenunciaService s,DashboardService d,AdministracionService a,JdbcTemplate jdbc,CatalogoDelitos c,TelemetriaService telemetria){service=s;dashboard=d;admin=a;this.jdbc=jdbc;catalogo=c;this.telemetria=telemetria;}

 @GetMapping("/tipos") public List<String> tipos(){return catalogo.tipos();}
 @GetMapping("/catalogo-delitos") public com.fasterxml.jackson.databind.JsonNode catalogoDelitos(){return catalogo.arbol();}
 @PostMapping(value="/denuncias",consumes="multipart/form-data") @ResponseStatus(HttpStatus.CREATED)
 public Map<String,Object> registrar(@Valid @RequestPart("datos") DenunciaDTO datos,@RequestPart(value="archivos",required=false)List<MultipartFile> archivos,HttpSession session)throws IOException{
  var d=service.registrar(datos,archivos==null?List.of():archivos,(String[])session.getAttribute("identidad"));
  telemetria.registrarBackend("denuncia_registrada","denuncias","ok");
  if(archivos!=null&&!archivos.isEmpty())telemetria.registrarBackend("evidencia_adjuntada","evidencias","ok");
  Map<String,Object> comprobante=Map.of("codigo",d.codigo,"fechaRegistro",d.fechaRegistro,"estado",d.estado);
  session.setAttribute("ultimoRegistroConfirmado",comprobante);
  return comprobante;
 }
 // Solo muestra el último registro creado dentro de la propia sesión, NO permite consultar estados ajenos.
 @GetMapping("/registro-confirmado") public Map<String,Object> registroConfirmado(HttpSession session){
  @SuppressWarnings("unchecked") Map<String,Object> comprobante=(Map<String,Object>)session.getAttribute("ultimoRegistroConfirmado");
  if(comprobante==null)throw new ResponseStatusException(HttpStatus.NOT_FOUND,"No hay un registro confirmado en esta sesión.");
  return comprobante;
 }
 @GetMapping("/dashboard") public Map<String,Object> dashboard(
  org.springframework.security.core.Authentication auth,
  @RequestParam LocalDate desde,@RequestParam LocalDate hasta,
  @RequestParam(defaultValue="")String tipo,@RequestParam(defaultValue="")String departamento,
  @RequestParam(defaultValue="")String provincia,@RequestParam(defaultValue="")String distrito,
  @RequestParam(defaultValue="")String categoria,@RequestParam(defaultValue="")String subSubcategoria,
  @RequestParam(defaultValue="")String estado,@RequestParam(defaultValue="")String modalidad,
  @RequestParam(defaultValue="")String genero,@RequestParam(required=false)Integer edadMin,
  @RequestParam(required=false)Integer edadMax,@RequestParam(defaultValue="")String arma,
  @RequestParam(defaultValue="")String vehiculo,@RequestParam(defaultValue="")String tipoVehiculo,
  @RequestParam(defaultValue="")String marcaVehiculo,@RequestParam(defaultValue="")String colorVehiculo,
  @RequestParam(defaultValue="")String franjaHoraria,@RequestParam(defaultValue="")String placaVehiculo,
  @RequestParam(defaultValue="")String evidencia,@RequestParam(defaultValue="")String coordenadas,
  @RequestParam(defaultValue="")String armaTipo){
  boolean esAsistente=auth!=null&&auth.getAuthorities().stream().anyMatch(a->a.getAuthority().equals("ROLE_ASISTENTE"));
  Map<String,Object> datos=dashboard.resumen(desde,hasta,tipo,
    esAsistente?"":departamento,esAsistente?"":provincia,esAsistente?"":distrito,
    categoria,subSubcategoria,estado,
    esAsistente?"":modalidad,esAsistente?"":genero,esAsistente?null:edadMin,esAsistente?null:edadMax,
    esAsistente?"":arma,esAsistente?"":vehiculo,esAsistente?"":tipoVehiculo,
    esAsistente?"":marcaVehiculo,esAsistente?"":colorVehiculo,esAsistente?"":franjaHoraria,
    esAsistente?"":placaVehiculo,esAsistente?"":evidencia,esAsistente?"":coordenadas,esAsistente?"":armaTipo);
  if(!esAsistente)return datos;
  Map<String,Object> resumenOperativo=new LinkedHashMap<>();
  for(String campo:List.of("total","atendidas","pendientes","promedioHoras","porCategoria","porTipo","porEstado","porModalidad","porMes","desde","hasta")){
   if(datos.containsKey(campo))resumenOperativo.put(campo,datos.get(campo));
  }
  return resumenOperativo;
 }
 @GetMapping("/admin/denuncias") public List<Map<String,Object>> ultimas(){return admin.ultimas();}
 @GetMapping("/admin/buscar")
 public Map<String,Object> buscar(@RequestParam(defaultValue="") String codigo,
   @RequestParam(defaultValue="") String dni,@RequestParam(defaultValue="") String tipo,
   @RequestParam(defaultValue="") String estado,@RequestParam(defaultValue="") String modalidad,
   @RequestParam(defaultValue="") String categoria,@RequestParam(defaultValue="") String subSubcategoria,
   @RequestParam(defaultValue="") String departamento,@RequestParam(defaultValue="") String distrito,
   @RequestParam(required=false) LocalDate desde,@RequestParam(required=false) LocalDate hasta,
   @RequestParam(defaultValue="0") int pagina){
   return admin.buscar(codigo,dni,tipo,estado,modalidad,departamento,distrito,desde,hasta,pagina,categoria,subSubcategoria);
 }
 @GetMapping("/admin/denuncias/{id}/detalle")
 public Map<String,Object> detalle(@PathVariable Long id){return admin.detalle(id);}

 @GetMapping("/admin/evidencias/{id}")
 public ResponseEntity<byte[]> verEvidencia(@PathVariable Long id){
  var archivos=jdbc.query("SELECT nombre_archivo,tipo_archivo,contenido FROM evidencia WHERE id_evidencia=?", (rs,i)->new Object[]{rs.getString("nombre_archivo"),rs.getString("tipo_archivo"),rs.getBytes("contenido")},id);
  if(archivos.isEmpty())throw new ResponseStatusException(HttpStatus.NOT_FOUND,"No encontramos el archivo adjunto.");
  telemetria.registrarBackend("evidencia_consultada","evidencias","ok");
  Object[] archivo=archivos.get(0);String nombre=String.valueOf(archivo[0]);String tipo=String.valueOf(archivo[1]);byte[] bytes=(byte[])archivo[2];
  MediaType media=MediaType.APPLICATION_OCTET_STREAM;
  if(tipo.equalsIgnoreCase("application/pdf"))media=MediaType.APPLICATION_PDF;
  else if(tipo.equalsIgnoreCase("image/jpeg")||tipo.equalsIgnoreCase("image/png")||tipo.equalsIgnoreCase("image/webp"))media=MediaType.parseMediaType(tipo);
  boolean vista=media.equals(MediaType.APPLICATION_PDF)||media.getType().equals("image");
  String seguro=nombre.replaceAll("[^A-Za-z0-9._-]","_");
  return ResponseEntity.ok().contentType(media).header(HttpHeaders.CONTENT_DISPOSITION,(vista?"inline":"attachment")+"; filename=\""+seguro+"\"").body(bytes);
 }
 @GetMapping("/admin/historial/{numero}") public List<Map<String,Object>> historialCiudadano(@PathVariable String numero){return admin.historialCiudadano(numero);}
 @PostMapping("/admin/denuncias/{id}/estado") public Map<String,Object> cambiar(@PathVariable Long id,@Valid @RequestBody EstadoDTO cambio){var resultado=admin.cambiarEstado(id,cambio);telemetria.registrarBackend("estado_actualizado","gestion","ok");return resultado;}
}
