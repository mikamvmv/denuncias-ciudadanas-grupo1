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
 @PostMapping("/identidad-demo") public Map<String,String> identificar(@RequestBody Map<String,String> datos,HttpSession session){
  if(!"80000001".equals(datos.get("documento")))throw new IllegalArgumentException("Para esta simulación, use únicamente el DNI de prueba 80000001.");
  session.setAttribute("identidad",new String[]{"80000001","Ciudadano de demostración"});
  return Map.of("nombre","Ciudadano de demostración","documento","80000001");
 }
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
 @GetMapping("/dashboard") public Map<String,Object> dashboard(@RequestParam LocalDate desde,@RequestParam LocalDate hasta,@RequestParam(defaultValue="")String tipo){return dashboard.resumen(desde,hasta,tipo);}
 @GetMapping("/admin/denuncias") public List<Map<String,Object>> ultimas(){return admin.ultimas();}
 @PostMapping("/admin/denuncias/{id}/estado") public Map<String,Object> cambiar(@PathVariable Long id,@Valid @RequestBody EstadoDTO cambio){return admin.cambiarEstado(id,cambio);}
}
