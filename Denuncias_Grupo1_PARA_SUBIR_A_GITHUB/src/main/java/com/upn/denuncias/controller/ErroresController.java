package com.upn.denuncias.controller;
import org.springframework.web.bind.annotation.*;import org.springframework.http.*;import org.springframework.web.bind.MethodArgumentNotValidException;import org.springframework.web.multipart.MaxUploadSizeExceededException;import org.springframework.http.converter.HttpMessageNotReadableException;
import java.util.Map;
@RestControllerAdvice
public class ErroresController {
 @ExceptionHandler(IllegalArgumentException.class) @ResponseStatus(HttpStatus.BAD_REQUEST)
 public Map<String,String> invalido(IllegalArgumentException e){return Map.of("mensaje",e.getMessage());}
 @ExceptionHandler(MethodArgumentNotValidException.class) @ResponseStatus(HttpStatus.BAD_REQUEST)
 public Map<String,String> validacion(MethodArgumentNotValidException e){return Map.of("mensaje","Revise los campos obligatorios, sus tamaños, el correo y la confirmación antes de enviar.");}
 @ExceptionHandler(MaxUploadSizeExceededException.class) @ResponseStatus(HttpStatus.PAYLOAD_TOO_LARGE)
 public Map<String,String> tamano(){return Map.of("mensaje","Cada archivo admite hasta 25 MB; el total no puede superar 200 MB.");}
 @ExceptionHandler(HttpMessageNotReadableException.class) @ResponseStatus(HttpStatus.BAD_REQUEST)
 public Map<String,String> formato(){return Map.of("mensaje","Revise el formato de la fecha, hora y coordenadas.");}
}
