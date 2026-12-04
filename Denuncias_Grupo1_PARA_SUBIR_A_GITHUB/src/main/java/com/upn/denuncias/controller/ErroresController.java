package com.upn.denuncias.controller;

import com.upn.denuncias.service.TelemetriaService;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.*;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.multipart.MaxUploadSizeExceededException;
import org.springframework.http.converter.HttpMessageNotReadableException;
import java.util.Map;

@RestControllerAdvice
public class ErroresController {
 private final TelemetriaService telemetria;
 public ErroresController(TelemetriaService telemetria){this.telemetria=telemetria;}

 @ExceptionHandler(IllegalArgumentException.class) @ResponseStatus(HttpStatus.BAD_REQUEST)
 public Map<String,String> invalido(IllegalArgumentException e){
  telemetria.registrarBackend("api_error","api","rechazado");
  return Map.of("mensaje",e.getMessage());
 }
 @ExceptionHandler(MethodArgumentNotValidException.class) @ResponseStatus(HttpStatus.BAD_REQUEST)
 public Map<String,String> validacion(MethodArgumentNotValidException e){
  telemetria.registrarBackend("api_error","api","rechazado");
  return Map.of("mensaje","Revise los campos obligatorios, sus tamaños, el correo y la confirmación antes de enviar.");
 }
 @ExceptionHandler(MaxUploadSizeExceededException.class) @ResponseStatus(HttpStatus.PAYLOAD_TOO_LARGE)
 public Map<String,String> tamano(){
  telemetria.registrarBackend("api_error","api","rechazado");
  return Map.of("mensaje","Cada archivo admite hasta 25 MB; el total no puede superar 200 MB.");
 }
 @ExceptionHandler(HttpMessageNotReadableException.class) @ResponseStatus(HttpStatus.BAD_REQUEST)
 public Map<String,String> formato(){
  telemetria.registrarBackend("api_error","api","rechazado");
  return Map.of("mensaje","Revise el formato de la fecha, hora y coordenadas.");
 }
}
