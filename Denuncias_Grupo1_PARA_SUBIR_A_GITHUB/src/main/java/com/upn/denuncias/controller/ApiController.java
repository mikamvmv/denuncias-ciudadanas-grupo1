package com.upn.denuncias.controller;
import com.upn.denuncias.dto.*;
import com.upn.denuncias.service.*;
import jakarta.servlet.http.HttpSession;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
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
 private final AdministracionService admin;
 public ApiController(DenunciaService s,DashboardService d,AdministracionService a){service=s;dashboard=d;admin=a;}

 @GetMapping("/tipos") public List<String> tipos(){return DenunciaService.TIPOS;}
 @PostMapping(value="/denuncias",consumes="multipart/form-data") @ResponseStatus(HttpStatus.CREATED)
 public Map<String,Object> registrar(@Valid @RequestPart("datos") DenunciaDTO datos,@RequestPart(value="archivos",required=false)List<MultipartFile> archivos,HttpSession session)throws IOException{
  var d=service.registrar(datos,archivos==null?List.of():archivos,(String[])session.getAttribute("identidad"));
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
 @GetMapping("/dashboard") public Map<String,Object> dashboard(@RequestParam LocalDate desde,@RequestParam LocalDate hasta,@RequestParam(defaultValue="")String tipo,@RequestParam(defaultValue="")String departamento,@RequestParam(defaultValue="")String provincia,@RequestParam(defaultValue="")String distrito){return dashboard.resumen(desde,hasta,tipo,departamento,provincia,distrito);}
 @GetMapping("/admin/denuncias") public List<Map<String,Object>> ultimas(){return admin.ultimas();}
 @GetMapping("/admin/buscar")
 public Map<String,Object> buscar(@RequestParam(defaultValue="") String codigo,
   @RequestParam(defaultValue="") String dni,@RequestParam(defaultValue="") String tipo,
   @RequestParam(defaultValue="") String estado,@RequestParam(defaultValue="") String modalidad,
   @RequestParam(defaultValue="") String departamento,@RequestParam(defaultValue="") String distrito,
   @RequestParam(required=false) LocalDate desde,@RequestParam(required=false) LocalDate hasta,
   @RequestParam(defaultValue="0") int pagina){
   return admin.buscar(codigo,dni,tipo,estado,modalidad,departamento,distrito,desde,hasta,pagina);
 }
 @GetMapping("/admin/denuncias/{id}/detalle")
 public Map<String,Object> detalle(@PathVariable Long id){return admin.detalle(id);}
 @GetMapping("/admin/historial/{numero}") public List<Map<String,Object>> historialCiudadano(@PathVariable String numero){return admin.historialCiudadano(numero);}
 @PostMapping("/admin/denuncias/{id}/estado") public Map<String,Object> cambiar(@PathVariable Long id,@Valid @RequestBody EstadoDTO cambio){return admin.cambiarEstado(id,cambio);}
}
