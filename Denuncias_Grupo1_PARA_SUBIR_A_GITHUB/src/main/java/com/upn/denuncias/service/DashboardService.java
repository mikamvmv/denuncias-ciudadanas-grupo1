package com.upn.denuncias.service;

import com.upn.denuncias.repository.DenunciaRepository;
import com.upn.denuncias.model.Denuncia;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import java.time.*;
import java.util.*;
import java.util.function.Function;
import java.text.Normalizer;
import java.util.regex.*;

@Service
public class DashboardService {
 private final DenunciaRepository repo;
 private final CatalogoDelitos catalogo;
 private final JdbcTemplate jdbc;
 public DashboardService(DenunciaRepository r,CatalogoDelitos c,JdbcTemplate jdbc){repo=r;catalogo=c;this.jdbc=jdbc;}

 public Map<String,Object> resumen(LocalDate desde,LocalDate hasta,String tipo){return resumen(desde,hasta,tipo,"","","");}
 public Map<String,Object> resumen(LocalDate desde,LocalDate hasta,String tipo,String departamento,String provincia,String distrito){
  return resumen(desde,hasta,tipo,departamento,provincia,distrito,"","");
 }
 public Map<String,Object> resumen(LocalDate desde,LocalDate hasta,String tipo,String departamento,String provincia,String distrito,String categoria,String subSubcategoria){
  return resumen(desde,hasta,tipo,departamento,provincia,distrito,categoria,subSubcategoria,"","","",null,null,"","","","","","","","","","");
 }

 public Map<String,Object> resumen(LocalDate desde,LocalDate hasta,String tipo,String departamento,String provincia,String distrito,
   String categoria,String subSubcategoria,String estado,String modalidad,String genero,Integer edadMin,Integer edadMax,
   String arma,String vehiculo,String tipoVehiculo,String marcaVehiculo,String colorVehiculo,String franjaHoraria,String placaVehiculo,String evidencia,String coordenadas,String armaTipo){
  if(hasta.isBefore(desde))throw new IllegalArgumentException("La fecha final debe ser igual o posterior a la inicial.");
  if(desde.plusYears(5).isBefore(hasta))throw new IllegalArgumentException("Seleccione un periodo de hasta 5 años.");
  if(edadMin!=null&&(edadMin<1||edadMin>120)||edadMax!=null&&(edadMax<1||edadMax>120))
   throw new IllegalArgumentException("La edad debe estar entre 1 y 120 años.");
  if(edadMin!=null&&edadMax!=null&&edadMin>edadMax)throw new IllegalArgumentException("La edad mínima no puede superar la edad máxima.");

  String fTipo=val(tipo),fCategoria=val(categoria),fDetalle=val(subSubcategoria),fEstado=val(estado),fModalidad=val(modalidad);
  String fGenero=val(genero),fArma=val(arma),fArmaTipo=val(armaTipo),fVehiculo=val(vehiculo),fTipoVehiculo=val(tipoVehiculo);
  String fMarca=val(marcaVehiculo),fColor=val(colorVehiculo),fFranja=val(franjaHoraria),fPlaca=val(placaVehiculo),fEvidencia=val(evidencia),fCoordenadas=val(coordenadas);
  String dep=val(departamento),prov=val(provincia),dist=val(distrito);

  Map<Long,VehiculoDato> vehiculos=new HashMap<>();
  jdbc.query("SELECT id_vehiculo,tipo_vehiculo,marca_modelo_vehiculo,color_vehiculo,placa_vehiculo FROM vehiculo",
   rs->{vehiculos.put(rs.getLong("id_vehiculo"),new VehiculoDato(
    rs.getString("tipo_vehiculo"),rs.getString("marca_modelo_vehiculo"),rs.getString("color_vehiculo"),rs.getString("placa_vehiculo")));});
  Set<Long> idsConEvidencia=new HashSet<>(jdbc.queryForList("SELECT DISTINCT id_denuncia FROM evidencia",Long.class));
  var todos=repo.findAll();
  var datos=todos.stream()
   .filter(d->!d.fechaRegistro.toLocalDate().isBefore(desde)&&!d.fechaRegistro.toLocalDate().isAfter(hasta))
   .filter(d->fTipo.isBlank()||fTipo.equals(d.tipo))
   .filter(d->fCategoria.isBlank()||fCategoria.equals(d.categoriaDelito))
   .filter(d->fDetalle.isBlank()||fDetalle.equals(d.subSubcategoria))
   .filter(d->coincide(dep,d.departamento)).filter(d->coincide(prov,d.provincia)).filter(d->coincide(dist,d.distrito))
   .filter(d->fEstado.isBlank()||fEstado.equalsIgnoreCase(val(d.estado)))
   .filter(d->fModalidad.isBlank()||fModalidad.equalsIgnoreCase(val(d.modalidad)))
   .filter(d->coincideGenero(fGenero,d))
   .filter(d->edadMin==null||d.edad!=null&&d.edad>=edadMin)
   .filter(d->edadMax==null||d.edad!=null&&d.edad<=edadMax)
   .filter(d->fArma.isBlank()||fArma.equals(armaCodigo(d)))
   .filter(d->fArmaTipo.isBlank()||fArmaTipo.equalsIgnoreCase(tipoArma(d)))
   .filter(d->fVehiculo.isBlank()||("SI".equals(fVehiculo)==(d.idVehiculo!=null)))
   .filter(d->fTipoVehiculo.isBlank()||coincideTexto(fTipoVehiculo,vehiculos.get(d.idVehiculo)==null?null:vehiculos.get(d.idVehiculo).tipo))
   .filter(d->fMarca.isBlank()||coincideTexto(fMarca,vehiculos.get(d.idVehiculo)==null?null:vehiculos.get(d.idVehiculo).marca))
   .filter(d->fColor.isBlank()||coincideTexto(fColor,vehiculos.get(d.idVehiculo)==null?null:vehiculos.get(d.idVehiculo).color))
   .filter(d->fFranja.isBlank()||fFranja.equals(franja(d.fechaHecho.toLocalTime())))
   .filter(d->fPlaca.isBlank()||coincideTexto(fPlaca,vehiculos.get(d.idVehiculo)==null?null:vehiculos.get(d.idVehiculo).placa))
   .filter(d->fEvidencia.isBlank()||("SI".equals(fEvidencia)==idsConEvidencia.contains(d.id)))
   .filter(d->fCoordenadas.isBlank()||("SI".equals(fCoordenadas)==(d.latitud!=null&&d.longitud!=null)))
   .toList();

  var atendidas=datos.stream().filter(d->"Atendida".equals(d.estado)).toList();
  var tiempos=atendidas.stream().filter(d->d.fechaAtencion!=null).mapToLong(d->Duration.between(d.fechaRegistro,d.fechaAtencion).toMinutes()).average();
  Map<String,Long> meses=new LinkedHashMap<>();
  for(YearMonth m=YearMonth.from(desde);!m.isAfter(YearMonth.from(hasta));m=m.plusMonths(1))meses.put(m.toString(),0L);
  for(var d:datos)meses.merge(YearMonth.from(d.fechaRegistro).toString(),1L,Long::sum);

  Map<String,Object> r=new LinkedHashMap<>();
  r.put("total",datos.size());r.put("atendidas",atendidas.size());r.put("pendientes",datos.size()-atendidas.size());
  r.put("promedioHoras",tiempos.isPresent()?Math.round(tiempos.getAsDouble()/60*10)/10.0:null);
  r.put("porCategoria",contar(datos,catalogo.categorias(),d->d.categoriaDelito==null?"Sin categoría (registro anterior)":d.categoriaDelito));
  r.put("porTipo",contar(datos,List.of(),d->d.tipo));
  r.put("porSubSubcategoria",contar(datos,List.of(),d->d.subSubcategoria==null?"Sin tercer nivel":d.subSubcategoria));
  r.put("porEstado",contar(datos,List.of("Pendiente","En revisión","Atendida"),d->d.estado));
  r.put("porModalidad",contar(datos,List.of("ANONIMA","IDENTIFICADA"),d->d.modalidad));
  r.put("porMes",meses);

  List<Denuncia> identificadas=datos.stream().filter(d->"IDENTIFICADA".equals(d.modalidad)).toList();
  r.put("porGenero",contar(identificadas,List.of("Femenino","Masculino","No binario","Otro","Prefiero no decirlo","Sin dato"),
   d->d.genero==null||d.genero.isBlank()?"Sin dato":d.genero));
  r.put("porEdad",contar(identificadas,List.of("1–17","18–25","26–35","36–45","46–60","61+","Sin dato"),d->grupoEdad(d.edad)));
  r.put("totalIdentificadasConGenero",identificadas.stream().filter(d->d.genero!=null&&!d.genero.isBlank()).count());

  Map<String,Long> porArma=new LinkedHashMap<>();
  for(String k:List.of("Arma de fuego","Objeto punzocortante","Otro objeto peligroso","No se utilizó","No indicado"))porArma.put(k,0L);
  Map<String,Long> homicidiosArma=new LinkedHashMap<>();
  for(String k:List.of("Arma de fuego","Objeto punzocortante","Otro objeto peligroso"))homicidiosArma.put(k,0L);
  Map<String,Long> robosArma=new LinkedHashMap<>();
  for(String k:List.of("Arma de fuego","Objeto punzocortante","Otro objeto peligroso"))robosArma.put(k,0L);
  Map<String,Long> delitosPorCategoriaConArma=new LinkedHashMap<>();
  long homicidios=0,homicidiosConArma=0,robosConArma=0;
  for(Denuncia d:datos){
   String a=armaCategoria(d);porArma.merge(a,1L,Long::sum);
   if(esHomicidio(d)){homicidios++;if(homicidioArma(a)){homicidiosConArma++;homicidiosArma.merge(a,1L,Long::sum);}}
   if(esRobo(d)&&homicidioArma(a)){robosConArma++;robosArma.merge(a,1L,Long::sum);}
   if(homicidioArma(a))delitosPorCategoriaConArma.merge(Objects.toString(d.categoriaDelito,"Sin categoría"),1L,Long::sum);
  }
  r.put("porArma",porArma);r.put("totalHomicidios",homicidios);r.put("homicidiosConArma",homicidiosConArma);r.put("homicidiosArmaDetalle",homicidiosArma);
  r.put("robosConArma",robosConArma);r.put("robosArmaDetalle",robosArma);r.put("delitosPorCategoriaConArma",ordenar(delitosPorCategoriaConArma));

  List<Denuncia> conVehiculo=datos.stream().filter(d->d.idVehiculo!=null).toList();
  r.put("totalVehiculos",conVehiculo.size());
  r.put("porTipoVehiculo",contarVehiculos(conVehiculo,vehiculos,v->v.tipo,"No indicado"));
  r.put("porMarcaVehiculo",topVehiculos(contarVehiculos(conVehiculo,vehiculos,v->v.marca,"No indicada"),8));
  r.put("porColorVehiculo",contarVehiculos(conVehiculo,vehiculos,v->v.color,"No indicado"));
  r.put("porFranjaHoraria",contar(datos,List.of("Madrugada","Mañana","Tarde","Noche"),d->etiquetaFranja(franja(d.fechaHecho.toLocalTime()))));

  Map<String,Long> conteoDistritos=new HashMap<>();
  for(var d:datos)conteoDistritos.merge(d.distrito==null?"Sin distrito":d.distrito,1L,Long::sum);
  Map<String,Long> porDistritos=new LinkedHashMap<>();
  conteoDistritos.entrySet().stream().sorted((a,b)->Long.compare(b.getValue(),a.getValue())).limit(8).forEach(e->porDistritos.put(e.getKey(),e.getValue()));
  r.put("porDistritos",porDistritos);
  r.put("mapaCalor",mapaCalor(datos));
  r.put("desde",desde);r.put("hasta",hasta);

  var departamentosDisponibles=opciones(todos,d->d.departamento);
  var registrosDepartamento=todos.stream().filter(d->dep.isBlank()||dep.equalsIgnoreCase(d.departamento)).toList();
  var registrosProvincia=registrosDepartamento.stream().filter(d->!prov.isBlank()&&prov.equalsIgnoreCase(d.provincia)).toList();
  r.put("opcionesDepartamento",departamentosDisponibles);r.put("opcionesProvincia",opciones(registrosDepartamento,d->d.provincia));r.put("opcionesDistrito",opciones(registrosProvincia,d->d.distrito));
  return r;
 }

 private String val(String s){return s==null?"":s.trim();}
 private boolean coincide(String filtro,String valor){if(filtro==null||filtro.isBlank())return true;return normalizar(filtro).equals(normalizar(valor));}
 private boolean coincideTexto(String filtro,String valor){if(valor==null||valor.isBlank())return false;String a=normalizar(filtro),b=normalizar(valor);return !a.isBlank()&&b.contains(a);}
 private boolean coincideGenero(String filtro,Denuncia d){
  if(filtro.isBlank())return true;
  if("SIN_DATO".equals(filtro))return "IDENTIFICADA".equals(d.modalidad)&&(d.genero==null||d.genero.isBlank());
  return filtro.equalsIgnoreCase(val(d.genero));
 }
 private String normalizar(String valor){
  String limpio=Normalizer.normalize(Objects.toString(valor,""),Normalizer.Form.NFD).replaceAll("\\p{M}+","")
   .toLowerCase(Locale.ROOT).replaceAll("[^a-z0-9]","");
  return limpio.equals("cercadodelima")?"lima":limpio;
 }
 private String armaCategoria(Denuncia d){
  String texto=Objects.toString(d.descripcion,"");
  int idx=texto.toLowerCase(Locale.ROOT).indexOf("detalles complementarios");
  if(idx>=0)texto=texto.substring(idx);
  else return "No indicado";
  String lower=texto.toLowerCase(Locale.ROOT);
  Matcher m=Pattern.compile("(?im)^\\s*¿[^\\r\\n]*?(?:arma|objeto potencialmente peligroso)[^\\r\\n]*\\?\\s*:\\s*([^\\r\\n]+)").matcher(texto);
  String respuesta=m.find()?m.group(1).trim():lower;
  String x=respuesta.toLowerCase(Locale.ROOT);
  if(x.contains("arma de fuego"))return "Arma de fuego";
  if(x.contains("punzocortante")||x.contains("arma blanca")||x.contains("cuchillo")||x.contains("navaja")||x.contains("machete")||x.contains("punzón")||x.contains("cúter"))return "Objeto punzocortante";
  if(x.contains("otro objeto"))return "Otro objeto peligroso";
  if(x.matches("(?i)^no\\.?$"))return "No se utilizó";
  return "No indicado";
 }
 /** Extraer únicamente la respuesta explícita al tipo de arma en los detalles complementarios. */
 private String tipoArma(Denuncia d){
  String texto=Objects.toString(d.descripcion,"");
  int inicio=texto.toLowerCase(Locale.ROOT).indexOf("detalles complementarios");
  if(inicio<0)return "";
  texto=texto.substring(inicio);
  Matcher m=Pattern.compile("(?im)^\\s*Tipo de arma u objeto peligroso\\s*:\\s*([^\\r\\n]+)").matcher(texto);
  return m.find()?m.group(1).trim():"";
 }
 private String armaCodigo(Denuncia d){
  return switch(armaCategoria(d)){case "Arma de fuego"->"ARMA_FUEGO";case "Objeto punzocortante"->"PUNZOCORTANTE";case "Otro objeto peligroso"->"OTRO";case "No se utilizó"->"NO";default->"NO_INDICADO";};
 }
 private boolean esHomicidio(Denuncia d){
  return val(d.tipo).toLowerCase(Locale.ROOT).contains("homicidio")||
   val(d.subSubcategoria).toLowerCase(Locale.ROOT).contains("homicidio");
 }
 private boolean homicidioArma(String a){return a.equals("Arma de fuego")||a.equals("Objeto punzocortante")||a.equals("Otro objeto peligroso");}
 private boolean esRobo(Denuncia d){return val(d.tipo).toLowerCase(Locale.ROOT).contains("robo")||val(d.subSubcategoria).toLowerCase(Locale.ROOT).contains("robo");}
 private String grupoEdad(Integer edad){
  if(edad==null)return "Sin dato";if(edad<=17)return "1–17";if(edad<=25)return "18–25";if(edad<=35)return "26–35";if(edad<=45)return "36–45";if(edad<=60)return "46–60";return "61+";
 }
 private String franja(LocalTime h){
  int x=h.getHour();if(x<6)return "MADRUGADA";if(x<12)return "MANANA";if(x<18)return "TARDE";return "NOCHE";
 }
 private String etiquetaFranja(String f){return switch(f){case "MADRUGADA"->"Madrugada";case "MANANA"->"Mañana";case "TARDE"->"Tarde";default->"Noche";};}
 private Map<String,Long> contar(List<Denuncia> datos,List<String> claves,Function<Denuncia,String> campo){
  Map<String,Long> m=new LinkedHashMap<>();claves.forEach(k->m.put(k,0L));
  datos.forEach(d->m.merge(Objects.toString(campo.apply(d),"No especificado"),1L,Long::sum));return m;
 }
 private Map<String,Long> contarVehiculos(List<Denuncia> datos,Map<Long,VehiculoDato> vs,Function<VehiculoDato,String> campo,String sinDato){
  Map<String,Long> m=new LinkedHashMap<>();
  for(Denuncia d:datos){VehiculoDato v=vs.get(d.idVehiculo);String valor=v==null?sinDato:val(campo.apply(v));if(valor.isBlank())valor=sinDato;m.merge(valor,1L,Long::sum);}
  return ordenar(m);
 }
 private Map<String,Long> topVehiculos(Map<String,Long> m,int limite){
  Map<String,Long> r=new LinkedHashMap<>();m.entrySet().stream().sorted((a,b)->Long.compare(b.getValue(),a.getValue())).limit(limite).forEach(e->r.put(e.getKey(),e.getValue()));return r;
 }
 private Map<String,Long> ordenar(Map<String,Long> m){
  Map<String,Long> r=new LinkedHashMap<>();m.entrySet().stream().sorted((a,b)->Long.compare(b.getValue(),a.getValue())).forEach(e->r.put(e.getKey(),e.getValue()));return r;
 }
 private List<Map<String,Object>> mapaCalor(List<Denuncia> datos){
  Map<String,Map<String,Object>> celdas=new LinkedHashMap<>();
  for(Denuncia d:datos){
   if(d.latitud==null||d.longitud==null)continue;
   double lat=Math.round(d.latitud*100.0)/100.0,lon=Math.round(d.longitud*100.0)/100.0;
   String key=String.format(Locale.ROOT,"%.2f,%.2f",lat,lon);
   Map<String,Object> celda=celdas.computeIfAbsent(key,k->{Map<String,Object>x=new LinkedHashMap<>();x.put("latitud",lat);x.put("longitud",lon);x.put("cantidad",0L);x.put("distrito",Objects.toString(d.distrito,"Zona agrupada"));return x;});
   celda.put("cantidad",((Long)celda.get("cantidad"))+1L);
  }
  return new ArrayList<>(celdas.values());
 }
 private List<String> opciones(List<Denuncia> datos,Function<Denuncia,String> campo){
  return datos.stream().map(campo).filter(Objects::nonNull).map(String::trim).filter(v->!v.isEmpty()).distinct().sorted(String.CASE_INSENSITIVE_ORDER).toList();
 }
 private record VehiculoDato(String tipo,String marca,String color,String placa){}
}
