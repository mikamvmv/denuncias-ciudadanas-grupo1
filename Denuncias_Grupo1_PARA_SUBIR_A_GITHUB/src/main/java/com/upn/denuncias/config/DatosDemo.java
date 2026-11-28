package com.upn.denuncias.config;

import com.fasterxml.jackson.databind.JsonNode;
import com.upn.denuncias.model.*;
import com.upn.denuncias.repository.*;
import com.upn.denuncias.service.CatalogoDelitos;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import java.nio.charset.StandardCharsets;
import java.sql.Statement;
import java.time.*;
import java.util.*;

/** Datos ficticios académicos: nunca modificar denuncias reales. */
@Component
@ConditionalOnProperty(name="app.datos-demo",havingValue="true")
public class DatosDemo implements CommandLineRunner {
 private static final int TOTAL=320;
 private static final String[] LEGACY={"A7K2-P9M4-Q6T8-R3V5","B8J3-L2N7-S5D4-F9H6",
  "C4W8-Y7R2-K9P5-T6M3","D2H7-Q5V8-N3L9-X4B6","E9F4-R2J8-V6C3-P7N5",
  "F3N8-W6K2-Q4J9-L5R7","G5T2-P8H4-M9D6-B3W7","H7P3-C6L9-R4N2-J8V5",
  "J4V8-M3Q7-L6W2-P9F5","K6R2-H9T5-C7N4-V3J8"};
 
 // Distribución DIDÁCTICA; no reproduce porcentajes oficiales de género.
 // La mayoría de registros identificados tendrán respuestas femenino/masculino.
 private static final String[] GENEROS={"Femenino","Masculino","No binario","Otro","Prefiero no decirlo"};
 private String generoFicticio(int indice){
  int valor=Math.floorMod(indice*37+13,100);
  if(valor<53)return "Femenino";
  if(valor<96)return "Masculino";
  if(valor<98)return "No binario";
  if(valor<99)return "Otro";
  return "Prefiero no decirlo";
 }
 private int edadFicticia(int indice){return 18+Math.floorMod(indice*17+7,65);}
 
 private static final String[] COLORES={"Negro","Blanco","Rojo","Azul","Gris","Plateado","Verde","Amarillo"};
 private static final String[] MARCAS={"Toyota Yaris","Toyota Hilux","TVS King","Honda Wave",
  "Volvo FH","Mercedes-Benz OF","Toyota Hiace","Hyundai Accent","Oxford Urbana","Triciclo de carga",
  "Chevrolet Sail","No identificado"};
 private static final String[] TIPOS_VEHICULO={"Automóvil / carro","Camioneta","Mototaxi","Moto lineal",
  "Camión","Bus / ómnibus","Combi / miniván","Taxi","Bicicleta","Triciclo","Otro","No sé"};
 private static final byte[] EVIDENCIA=Base64.getDecoder().decode(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9WlA6JkAAAAASUVORK5CYII=");
 private record Clasificacion(String categoria,String subcategoria,String detalle){}
 /** Coordenadas urbanas aproximadas; NO son ubicaciones de delitos reales. */
 private record Zona(String dep,String prov,String dist,double lat,double lon){}
 private static final Zona[] ZONAS={
  new Zona("Lima","Lima","Lima",-12.0464,-77.0428),
  new Zona("Arequipa","Arequipa","Arequipa",-16.3989,-71.5350),
  new Zona("Cusco","Cusco","Cusco",-13.5319,-71.9675),
  new Zona("La Libertad","Trujillo","Trujillo",-8.1116,-79.0287),
  new Zona("Piura","Piura","Piura",-5.1945,-80.6328),
  new Zona("Lambayeque","Chiclayo","Chiclayo",-6.7714,-79.8409),
  new Zona("Junín","Huancayo","Huancayo",-12.0667,-75.2049),
  new Zona("Loreto","Maynas","Iquitos",-3.7491,-73.2538),
  new Zona("Ucayali","Coronel Portillo","Calleria",-8.3791,-74.5539),
  new Zona("Puno","Puno","Puno",-15.8402,-70.0219),
  new Zona("Tacna","Tacna","Tacna",-18.0147,-70.2536),
  new Zona("Ica","Ica","Ica",-14.0678,-75.7286),
  new Zona("Áncash","Huaraz","Huaraz",-9.5278,-77.5278),
  new Zona("Cajamarca","Cajamarca","Cajamarca",-7.1638,-78.5003),
  new Zona("Huánuco","Huánuco","Huanuco",-9.9306,-76.2422),
  new Zona("Ayacucho","Huamanga","Ayacucho",-13.1588,-74.2238),
  new Zona("San Martín","Moyobamba","Moyobamba",-6.0342,-76.9717),
  new Zona("Tumbes","Tumbes","Tumbes",-3.5669,-80.4515),
  new Zona("Huancavelica","Huancavelica","Huancavelica",-12.7869,-74.9761),
  new Zona("Pasco","Pasco","Chaupimarca",-10.6833,-76.2560),
  new Zona("Moquegua","Mariscal Nieto","Moquegua",-17.1938,-70.9357),
  new Zona("Apurímac","Abancay","Abancay",-13.6339,-72.8814),
  new Zona("Madre de Dios","Tambopata","Tambopata",-12.5933,-69.1891),
  new Zona("Callao","Prov. Const. del Callao","Callao",-12.0566,-77.1181),
  new Zona("Amazonas","Chachapoyas","Chachapoyas",-6.2294,-77.8728)
 };
 private final DenunciaRepository denuncias;
 private final HistorialEstadoRepository historial;
 private final JdbcTemplate jdbc;
 private final CatalogoDelitos catalogo;
 public DatosDemo(DenunciaRepository d,HistorialEstadoRepository h,JdbcTemplate jdbc,CatalogoDelitos catalogo){
  this.denuncias=d;this.historial=h;this.jdbc=jdbc;this.catalogo=catalogo;
 }
 @Override @Transactional public void run(String... args){
  List<Clasificacion> catalogoCompleto=new ArrayList<>();
  for(JsonNode c:catalogo.arbol().path("categorias"))for(JsonNode s:c.path("subcategorias")){
   JsonNode terceros=s.path("subSubcategorias");
   catalogoCompleto.add(new Clasificacion(c.path("nombre").asText(),s.path("nombre").asText(),
    terceros.isEmpty()?"":terceros.get(0).asText()));
  }
  if(catalogoCompleto.size()!=75)throw new IllegalStateException("El catálogo necesita 75 subcategorías para generar pruebas.");
  migrarEjemplosAntiguos(catalogoCompleto);
  for(int i=0;i<TOTAL;i++){
   String codigo=String.format(Locale.ROOT,"SIM-2026-%04d",i+1);
   Optional<Denuncia> anterior=denuncias.findByCodigo(codigo);
   if(anterior.isPresent()){
    // Los registros ya existentes SOLO se reequilibran si siguen marcados como
    // datos simulados con los códigos estables de esta carga.
    Denuncia existente=anterior.get();
    if(existente.simulado&&!existente.anonimo&&"IDENTIFICADA".equals(existente.modalidad)){
     existente.genero=generoFicticio(i);
     existente.edad=edadFicticia(i);
     denuncias.save(existente);
    }
    continue;
   }
   Clasificacion tipo=i<75?catalogoCompleto.get(i):frecuente(i,catalogoCompleto);
   Zona zona=zonaFicticia(i);
   Denuncia d=new Denuncia();
   d.codigo=codigo;
   d.solicitud=UUID.nameUUIDFromBytes(("SOLICITUD-"+codigo).getBytes(StandardCharsets.UTF_8)).toString();
   d.modalidad=i%4==0?"ANONIMA":"IDENTIFICADA";
   d.anonimo="ANONIMA".equals(d.modalidad);
   if(!d.anonimo){
    d.nombre="Persona simulada "+(i+1);
    d.documento=String.format(Locale.ROOT,"%08d",90000000+i);
    d.genero=generoFicticio(i);
    d.edad=edadFicticia(i);
    d.correo="participante"+(i+1)+"@example.invalid";
    d.idCiudadano=insertar("INSERT INTO ciudadano(nombres,apellidos,dni,correo_electronico) VALUES (?,?,?,?)",
     "Persona","simulada "+(i+1),d.documento,d.correo);
   }
   d.categoriaDelito=tipo.categoria();d.tipo=tipo.subcategoria();
   d.subSubcategoria=tipo.detalle().isBlank()?null:tipo.detalle();
   d.idSubcategoria=idSubcategoria(tipo);
   d.estado=switch(i%5){case 0,1->"Atendida";case 2,3->"En revisión";default->"Pendiente";};
   d.simulado=true;
   d.fechaRegistro=LocalDate.of(2026,5,2).plusDays((i*17L)%206).atTime(8+i%12,i%4*15);
   d.fechaHecho=d.fechaRegistro.minusDays(1+i%3).withHour(new int[]{2,8,14,20}[i%4]);
   d.horaAproximada=d.fechaHecho.toLocalTime();
   d.fechaAtencion="Atendida".equals(d.estado)?d.fechaRegistro.plusHours(6+i%27):null;
   aplicarUbicacion(d,zona,i);
   if(vehiculoEnMuestra(tipo,i))agregarVehiculo(d,i);
   d.descripcion=relato(tipo,i);d.descripcionHecho=d.descripcion;
   denuncias.saveAndFlush(d);
   if(i%5==0)agregarEvidencia(d,i);
   historia(d,"Pendiente",d.fechaRegistro);
   if(!"Pendiente".equals(d.estado))
    historia(d,d.estado,d.fechaAtencion==null?d.fechaRegistro.plusHours(3):d.fechaAtencion);
  }
 }
 private void migrarEjemplosAntiguos(List<Clasificacion> catalogoCompleto){
  String[] subs={"Hurto","Estafa y otras defraudaciones","Robo","Daño a la propiedad",
   "Violación de la libertad personal","Delitos informáticos patrimoniales",
   "Delitos contra la seguridad de los medios de transporte","Violación de la libertad sexual",
   "Delitos informáticos patrimoniales","Extorsión"};
  String[] terceras={"Hurto de celular","Estafa por medios digitales","Robo a transeúnte","Daño a vehículo",
   "Amenaza","Fraude informático","Manejo temerario","Acoso sexual",
   "Suplantación de identidad digital","Extorsión por redes sociales"};
  for(int i=0;i<LEGACY.length;i++){
   Optional<Denuncia> anterior=denuncias.findByCodigo(LEGACY[i]);
   if(anterior.isEmpty()||!anterior.get().simulado)continue;
   Denuncia d=anterior.get();
   final String subcategoria=subs[i];
   Clasificacion tipo=catalogoCompleto.stream()
    .filter(x->x.subcategoria().equals(subcategoria)).findFirst().orElse(null);
   if(tipo==null)continue;
   d.categoriaDelito=tipo.categoria();d.tipo=tipo.subcategoria();
   d.subSubcategoria=terceras[i];d.idSubcategoria=idSubcategoria(tipo);
   if("IDENTIFICADA".equals(d.modalidad)){d.genero=generoFicticio(i+420);d.edad=edadFicticia(i+420);}
   aplicarUbicacion(d,ZONAS[0],i+130);
   if(i%2==0&&d.idVehiculo==null)agregarVehiculo(d,i+130);
   d.descripcion=relato(new Clasificacion(d.categoriaDelito,d.tipo,d.subSubcategoria),i+130);
   d.descripcionHecho=d.descripcion;
   denuncias.save(d);
  }
 }
 private Zona zonaFicticia(int indice){
  // Garantiza cobertura de las 25 jurisdicciones sin simular tasas oficiales.
  if(indice%13==0)return ZONAS[(indice/13)%ZONAS.length];
  // Más casos sintéticos en ciudades principales; pesos ilustrativos, no tasas.
  int r=Math.floorMod(indice*37+17,100);
  if(r<39)return ZONAS[0]; // Lima
  if(r<47)return ZONAS[23]; // Callao
  if(r<56)return ZONAS[3]; // La Libertad / Trujillo
  if(r<64)return ZONAS[4]; // Piura
  if(r<72)return ZONAS[1]; // Arequipa
  if(r<78)return ZONAS[5]; // Lambayeque
  if(r<83)return ZONAS[2]; // Cusco
  if(r<87)return ZONAS[6]; // Junín
  // Resto de departamentos: se conserva cobertura geográfica de muestra.
  return ZONAS[Math.floorMod(indice*11+7, ZONAS.length)];
 }
 private Clasificacion frecuente(int i,List<Clasificacion> tipos){
  // Repeticiones de delitos frecuentes para probar filtros: NO estadísticas reales.
  String[][] frecuentes={
   {"Hurto","Hurto de celular"},{"Robo","Robo a transeúnte"},
   {"Estafa y otras defraudaciones","Estafa por medios digitales"},
   {"Hurto","Hurto simple"},{"Robo","Robo con arma de fuego"},
   {"Extorsión","Extorsión a comerciantes"},
   {"Estafa y otras defraudaciones","Estafa telefónica"},
   {"Hurto","Hurto en vivienda"},{"Robo","Robo de celular"},
   {"Delitos informáticos patrimoniales","Phishing"},
   {"Violencia familiar","Violencia psicológica"},
   {"Hurto","Hurto agravado"},{"Robo","Robo con arma blanca"},
   {"Extorsión","Extorsión a transportistas"},
   {"Estafa y otras defraudaciones","Estafa por medios digitales"},
   {"Hurto","Hurto de celular"},{"Robo","Robo en transporte público"},
   {"Estafa y otras defraudaciones","Estafa simple"},
   {"Lesiones","Lesiones leves"},{"Violencia familiar","Violencia física"},
   {"Extorsión","Extorsión telefónica"},
   {"Hurto","Hurto en establecimiento comercial"},
   {"Robo","Robo agravado"},
   {"Estafa y otras defraudaciones","Estafa con tarjetas de crédito"},
   {"Delitos informáticos patrimoniales","Suplantación de identidad digital"},
   {"Hurto","Hurto de vehículo"},
   {"Robo","Robo a establecimiento comercial"},
   {"Extorsión","Extorsión por redes sociales"},
   {"Estafa y otras defraudaciones","Estafa por medios digitales"},
   {"Violencia familiar","Violencia económica/patrimonial"},
   {"Robo","Robo a transeúnte"},
   {"Hurto","Hurto de celular"},
   {"Delitos contra la seguridad de los medios de transporte","Conducción en estado de ebriedad"},
   {"Lesiones","Lesiones graves"},
   {"Homicidio","Homicidio simple"},
   {"Extorsión","Extorsión a comerciantes"},
   {"Hurto","Hurto en vivienda"},
   {"Robo","Robo con violencia"},
   {"Delitos contra la seguridad de los medios de transporte","Manejo temerario"},
   {"Estafa y otras defraudaciones","Estafa por medios digitales"}
  };
  String[] par=frecuentes[Math.floorMod((i-75)*17+11,frecuentes.length)];
  Clasificacion base=tipos.stream().filter(c->c.subcategoria().equals(par[0])).findFirst().orElseThrow();
  return new Clasificacion(base.categoria(),base.subcategoria(),par[1]);
 }
 private void aplicarUbicacion(Denuncia d,Zona z,int i){
  d.departamento=z.dep();d.provincia=z.prov();d.distrito=z.dist();
  d.direccion="Zona urbana aproximada (ubicación ficticia de demostración)";
  d.latitud=z.lat()+((i%5)-2)*0.006;
  d.longitud=z.lon()+(((i/5)%5)-2)*0.006;
  if(d.idUbicacion==null)
   d.idUbicacion=insertar("INSERT INTO ubicacion(departamento,provincia,distrito,direccion_exacta,latitud) VALUES (?,?,?,?,?)",
    d.departamento,d.provincia,d.distrito,d.direccion,d.latitud);
 }
 private boolean vehiculoEnMuestra(Clasificacion c,int indice){
  String sub=c.subcategoria();
  int probabilidad=(
   sub.contains("transporte")||c.detalle().contains("vehículo")||c.detalle().contains("transportistas")
  )?75:(
   Set.of("Robo","Hurto","Extorsión","Estafa y otras defraudaciones").contains(sub)
  )?38:17;
  return Math.floorMod(indice*29+11,100)<probabilidad;
 }
 private void agregarVehiculo(Denuncia d,int i){
  d.idVehiculo=insertar("INSERT INTO vehiculo(placa_vehiculo,color_vehiculo,marca_modelo_vehiculo,descripcion_vehiculo,tipo_vehiculo) VALUES (?,?,?,?,?)",
   "DEM"+String.format(Locale.ROOT,"%07d",i),COLORES[i%COLORES.length],
   MARCAS[i%MARCAS.length],"Vehículo inventado para análisis académico",TIPOS_VEHICULO[i%TIPOS_VEHICULO.length]);
 }
 private String relato(Clasificacion tipo,int i){
  String nombre=tipo.detalle();
  String respuesta;
  if(nombre.toLowerCase(Locale.ROOT).contains("arma de fuego"))respuesta="Arma de fuego";
  else if(nombre.toLowerCase(Locale.ROOT).contains("arma blanca"))respuesta="Arma blanca u objeto punzocortante";
  else if(List.of("Homicidio","Robo","Lesiones","Extorsión","Violencia familiar","Usurpación",
   "Violación de la libertad personal","Delitos de peligro común").contains(tipo.subcategoria()))
   respuesta=switch(i%4){case 0->"Arma de fuego";case 1->"Arma blanca u objeto punzocortante";case 2->"Otro objeto";default->"No";};
  else respuesta="No";
  String objeto=respuesta.equals("Arma de fuego")
   ?new String[]{"Pistola","Revólver","Escopeta","Rifle / fusil","Arma artesanal"}[Math.floorMod(i*3,5)]
   :respuesta.contains("punzocortante")
    ?new String[]{"Cuchillo","Navaja","Machete","Tijeras","Vidrio roto"}[Math.floorMod(i*3,5)]:"";
  return "CASO FICTICIO - DEMOSTRACIÓN ACADÉMICA. Situación inventada de tipo "+
   tipo.subcategoria()+(nombre.isBlank()?"":" ("+nombre+")")+
   ". Se utiliza exclusivamente para comparar filtros, gráficos y mapa de calor.\n"+
   "Detalles complementarios:\n"+
   "¿Se utilizó, mostró o se amenazó con algún arma u objeto potencialmente peligroso?: "+respuesta+"\n"+
   (objeto.isBlank()?"":"Tipo de arma u objeto peligroso: "+objeto+"\n")+
   "Datos inventados: no describen un suceso real ni un testimonio.";
 }
 private Long idSubcategoria(Clasificacion tipo){
  return jdbc.queryForObject("SELECT sub.id_subcategoria FROM subcategoria sub JOIN categoria cat "+
   "ON sub.id_categoria=cat.id_categoria WHERE sub.id_subcategoria>=1000 "+
   "AND cat.nombre_categoria=? AND sub.nombre_subcategoria=? ORDER BY sub.id_subcategoria LIMIT 1",
   Long.class,tipo.categoria(),tipo.subcategoria());
 }
 private void agregarEvidencia(Denuncia d,int i){
  jdbc.update("INSERT INTO evidencia(id_denuncia,nombre_archivo,ruta_archivo,tipo_archivo,peso_bytes,contenido) VALUES (?,?,?,?,?,?)",
   d.id,"ilustracion-simulada-"+(i+1)+".png","DATOS_DE_PRUEBA","image/png",EVIDENCIA.length,EVIDENCIA);
 }
 private Long insertar(String sql,Object... args){
  var key=new GeneratedKeyHolder();
  jdbc.update(con->{var ps=con.prepareStatement(sql,Statement.RETURN_GENERATED_KEYS);
   for(int k=0;k<args.length;k++)ps.setObject(k+1,args[k]);return ps;},key);
  return Objects.requireNonNull(key.getKey()).longValue();
 }
 private void historia(Denuncia d,String estado,LocalDateTime fecha){
  HistorialEstado h=new HistorialEstado();h.denuncia=d;h.estado=estado;h.fechaCambio=fecha;
  h.nota="Estado de prueba; no corresponde a una denuncia real.";
  historial.save(h);
 }
}