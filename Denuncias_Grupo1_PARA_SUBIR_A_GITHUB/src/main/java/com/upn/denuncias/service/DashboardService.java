package com.upn.denuncias.service;
import com.upn.denuncias.repository.DenunciaRepository;
import com.upn.denuncias.model.Denuncia;
import org.springframework.stereotype.Service;
import java.time.*;import java.util.*;import java.util.function.Function;import java.text.Normalizer;
@Service
public class DashboardService {
 private final DenunciaRepository repo;
 public DashboardService(DenunciaRepository r){repo=r;}
 public Map<String,Object> resumen(LocalDate desde,LocalDate hasta,String tipo){return resumen(desde,hasta,tipo,"","","");}
 public Map<String,Object> resumen(LocalDate desde,LocalDate hasta,String tipo,String departamento,String provincia,String distrito){
  if(hasta.isBefore(desde))throw new IllegalArgumentException("La fecha final debe ser igual o posterior a la inicial.");
  if(desde.plusYears(5).isBefore(hasta))throw new IllegalArgumentException("Seleccione un periodo de hasta 5 años.");
  if(!tipo.isBlank()&&!DenunciaService.TIPOS.contains(tipo))throw new IllegalArgumentException("Tipo no válido.");
  String dep=departamento==null?"":departamento.trim();
  String prov=provincia==null?"":provincia.trim();
  String dist=distrito==null?"":distrito.trim();
  var todos=repo.findAll();
  var datos=todos.stream()
    .filter(d->!d.fechaRegistro.toLocalDate().isBefore(desde)&&!d.fechaRegistro.toLocalDate().isAfter(hasta))
    .filter(d->tipo.isBlank()||tipo.equals(d.tipo))
    .filter(d->coincide(dep,d.departamento))
    .filter(d->coincide(prov,d.provincia))
    .filter(d->coincide(dist,d.distrito)).toList();
  var atendidas=datos.stream().filter(d->"Atendida".equals(d.estado)).toList();
  var tiempos=atendidas.stream().filter(d->d.fechaAtencion!=null).mapToLong(d->Duration.between(d.fechaRegistro,d.fechaAtencion).toMinutes()).average();
  Map<String,Long> meses=new LinkedHashMap<>();for(YearMonth m=YearMonth.from(desde);!m.isAfter(YearMonth.from(hasta));m=m.plusMonths(1))meses.put(m.toString(),0L);
  for(var d:datos)meses.merge(YearMonth.from(d.fechaRegistro).toString(),1L,Long::sum);
  Map<String,Object> r=new LinkedHashMap<>();r.put("total",datos.size());r.put("atendidas",atendidas.size());r.put("pendientes",datos.size()-atendidas.size());
  r.put("promedioHoras",tiempos.isPresent()?Math.round(tiempos.getAsDouble()/60*10)/10.0:null);
  r.put("porTipo",contar(datos,DenunciaService.TIPOS,d->d.tipo));r.put("porEstado",contar(datos,List.of("Pendiente","En revisión","Atendida"),d->d.estado));r.put("porModalidad",contar(datos,List.of("ANONIMA","IDENTIFICADA"),d->d.modalidad));
  var porDistrito=new HashMap<String,Long>();
  for(var d:datos)porDistrito.merge(d.distrito,1L,Long::sum);
  Map<String,Long> distritos=new LinkedHashMap<>();
  porDistrito.entrySet().stream().sorted((a,b)->Long.compare(b.getValue(),a.getValue())).limit(8)
    .forEach(e->distritos.put(e.getKey(),e.getValue()));
  r.put("porDistritos",distritos);
  r.put("porMes",meses);r.put("desde",desde);r.put("hasta",hasta);
  var departamentosDisponibles=opciones(todos,d->d.departamento);
  var registrosDepartamento=todos.stream().filter(d->dep.isBlank()||dep.equalsIgnoreCase(d.departamento)).toList();
  var registrosProvincia=registrosDepartamento.stream().filter(d->!prov.isBlank()&&prov.equalsIgnoreCase(d.provincia)).toList();
  r.put("opcionesDepartamento",departamentosDisponibles);
  r.put("opcionesProvincia",opciones(registrosDepartamento,d->d.provincia));
  r.put("opcionesDistrito",opciones(registrosProvincia,d->d.distrito));
  return r;
 }
 private boolean coincide(String filtro,String valor){
  if(filtro==null||filtro.isBlank())return true;
  return normalizar(filtro).equals(normalizar(valor));
 }
 private String normalizar(String valor){
  String limpio=Normalizer.normalize(Objects.toString(valor,""),Normalizer.Form.NFD)
    .replaceAll("\\p{M}+","").toLowerCase(Locale.ROOT).replaceAll("[^a-z0-9]","");
  // El formulario de muestra usa "Cercado de Lima"; el UBIGEO oficial lo denomina "Lima".
  return limpio.equals("cercadodelima")?"lima":limpio;
 }
 private List<String> opciones(List<Denuncia> datos,Function<Denuncia,String> campo){
  return datos.stream().map(campo).filter(Objects::nonNull).map(String::trim).filter(v->!v.isEmpty())
    .distinct().sorted(String.CASE_INSENSITIVE_ORDER).toList();
 }
 private Map<String,Long> contar(List<Denuncia> datos,List<String> claves,Function<Denuncia,String> campo){Map<String,Long> m=new LinkedHashMap<>();claves.forEach(k->m.put(k,0L));datos.forEach(d->m.merge(campo.apply(d),1L,Long::sum));return m;}
}
