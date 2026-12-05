package com.upn.denuncias.controller;

import com.upn.denuncias.service.TelemetriaService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DataAccessException;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.*;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.multipart.MaxUploadSizeExceededException;
import org.springframework.http.converter.HttpMessageNotReadableException;
import java.util.Map;

@RestControllerAdvice
public class ErroresController {
 private static final Logger ERROR_LOG = LoggerFactory.getLogger("ERROR_LOG");
 private static final Logger BACKEND_LOG = LoggerFactory.getLogger("BACKEND_LOG");
 private static final Logger DB_LOG = LoggerFactory.getLogger("DB_LOG");
 private final TelemetriaService telemetria;
 public ErroresController(TelemetriaService telemetria){this.telemetria=telemetria;}

 private void registrarRechazo(String evento){
  ERROR_LOG.warn("event={} category=api outcome=rejected",evento);
  BACKEND_LOG.warn("event=denuncia_rechazada source=backend resource=api outcome=rejected reason={}",evento);
  telemetria.registrarBackend("denuncia_rechazada","api","rechazado");
  telemetria.registrarBackend("api_error","api","rechazado");
 }

 @ExceptionHandler(IllegalArgumentException.class) @ResponseStatus(HttpStatus.BAD_REQUEST)
 public Map<String,String> invalido(IllegalArgumentException e){
  registrarRechazo("validation_error");
  return Map.of("mensaje",e.getMessage());
 }
 @ExceptionHandler(MethodArgumentNotValidException.class) @ResponseStatus(HttpStatus.BAD_REQUEST)
 public Map<String,String> validacion(MethodArgumentNotValidException e){
  registrarRechazo("request_validation_error");
  return Map.of("mensaje","Revise los campos obligatorios, sus tamaños, el correo y la confirmación antes de enviar.");
 }
 @ExceptionHandler(MaxUploadSizeExceededException.class) @ResponseStatus(HttpStatus.PAYLOAD_TOO_LARGE)
 public Map<String,String> tamano(){
  registrarRechazo("upload_too_large");
  return Map.of("mensaje","Cada archivo admite hasta 25 MB; el total no puede superar 200 MB.");
 }
 @ExceptionHandler(HttpMessageNotReadableException.class) @ResponseStatus(HttpStatus.BAD_REQUEST)
 public Map<String,String> formato(){
  registrarRechazo("invalid_request_format");
  return Map.of("mensaje","Revise el formato de la fecha, hora y coordenadas.");
 }
 
 @ExceptionHandler(ResponseStatusException.class)
 public ResponseEntity<Map<String,String>> estadoHttp(ResponseStatusException e){
  HttpStatusCode status=e.getStatusCode();
  ERROR_LOG.warn("event=handled_http_status status={}",status.value());
  registrarRechazo("handled_http_status");
  String mensaje=status.is4xxClientError()
    ?"La solicitud no pudo completarse. Revise los datos e inténtelo nuevamente."
    :"El servicio no pudo completar la solicitud.";
  return ResponseEntity.status(status).body(Map.of("mensaje",mensaje));
 }

 @ExceptionHandler(DataAccessException.class)
 public ResponseEntity<Map<String,String>> baseDatos(DataAccessException e){
  DB_LOG.error("event=database_error exception_type={}",e.getClass().getSimpleName());
  ERROR_LOG.error("event=database_failure category=dependency");
  registrarRechazo("database_failure");
  return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE)
    .body(Map.of("mensaje","El servicio de datos no está disponible temporalmente. Intente nuevamente."));
 }

 @ExceptionHandler(Exception.class)
 public ResponseEntity<Map<String,String>> inesperado(Exception e){
  ERROR_LOG.error("event=application_error exception_type={}",e.getClass().getSimpleName());
  registrarRechazo("application_error");
  return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
    .body(Map.of("mensaje","Ocurrió un error interno. Intente nuevamente."));
 }
}
