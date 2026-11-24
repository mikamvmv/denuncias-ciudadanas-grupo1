package com.upn.denuncias.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.stereotype.Service;
import java.io.InputStream;
import java.util.*;

/** Clasificación de delitos exactamente como figura en el documento del proyecto. */
@Service
public class CatalogoDelitos {
 private final JsonNode raiz;
 private final Map<String,Map<String,List<String>>> jerarquia=new LinkedHashMap<>();
 private final List<String> subcategorias;
 public CatalogoDelitos(ObjectMapper mapper){
  try(InputStream in=getClass().getResourceAsStream("/static/data/delitos.json")){
   if(in==null)throw new IllegalStateException("Falta el catálogo de delitos.");
   raiz=mapper.readTree(in);
  }catch(Exception e){throw new IllegalStateException("No se pudo leer el catálogo de delitos.",e);}
  List<String> todas=new ArrayList<>();
  for(JsonNode c:raiz.path("categorias")){
   String categoria=c.path("nombre").asText();
   Map<String,List<String>> subs=new LinkedHashMap<>();
   for(JsonNode s:c.path("subcategorias")){
    String sub=s.path("nombre").asText();
    List<String> terceras=new ArrayList<>();
    s.path("subSubcategorias").forEach(n->terceras.add(n.asText()));
    subs.put(sub,List.copyOf(terceras));todas.add(sub);
   }
   jerarquia.put(categoria,Collections.unmodifiableMap(subs));
  }
  subcategorias=List.copyOf(todas);
 }
 public JsonNode arbol(){return raiz;}
 public List<String> tipos(){return subcategorias;}
 public List<String> categorias(){return List.copyOf(jerarquia.keySet());}
 public void validar(String categoria,String subcategoria,String subSubcategoria){
  var opciones=jerarquia.get(categoria);
  if(opciones==null||!opciones.containsKey(subcategoria))
   throw new IllegalArgumentException("Selecciona una categoría y subcategoría de la lista actual.");
  var detalles=opciones.get(subcategoria);
  String especifica=subSubcategoria==null?"":subSubcategoria.trim();
  if(!detalles.isEmpty()&&!detalles.contains(especifica))
   throw new IllegalArgumentException("Selecciona la sub-subcategoría correspondiente.");
  if(detalles.isEmpty()&&!especifica.isEmpty())
   throw new IllegalArgumentException("La subcategoría elegida no tiene un tercer nivel.");
 }
}