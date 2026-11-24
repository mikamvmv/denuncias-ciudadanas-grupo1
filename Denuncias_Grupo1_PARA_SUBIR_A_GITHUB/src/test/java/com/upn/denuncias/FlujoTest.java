package com.upn.denuncias;
import com.upn.denuncias.dto.DenunciaDTO;
import com.upn.denuncias.model.*;
import com.upn.denuncias.repository.*;
import com.upn.denuncias.service.*;
import org.junit.jupiter.api.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.mock.web.MockMultipartFile;
import jakarta.validation.Validator;
import com.upn.denuncias.dto.EstadoDTO;
import java.time.*;import java.util.*;
import static org.junit.jupiter.api.Assertions.*;
@SpringBootTest @ActiveProfiles("test") @Transactional
class FlujoTest {
 @Autowired IdentidadDemoService identidades;
 @Autowired CatalogoDelitos catalogo;
 @Autowired DenunciaService servicio;@Autowired DenunciaRepository repo;@Autowired EvidenciaRepository archivos;@Autowired DashboardService dashboard;@Autowired Validator validator;@Autowired HistorialEstadoRepository historial;@Autowired AdministracionService administracion;
 DenunciaDTO datos(){DenunciaDTO d=new DenunciaDTO();d.solicitud=UUID.randomUUID().toString();d.modalidad="ANONIMA";d.categoria="DELITOS CONTRA EL PATRIMONIO";d.tipo="Robo";d.subSubcategoria="Robo simple";d.fechaHecho=LocalDateTime.now(DenunciaService.ZONA).minusDays(2);d.departamento="Lima";d.provincia="Lima";d.distrito="Chorrillos";d.direccion="Dirección ficticia";d.descripcion="Descripción de un hecho de prueba.";d.confirmado=true;return d;}
 @Test void anonimatoCodigoYReenvio()throws Exception{var f=datos();var d=servicio.registrar(f,List.of(),new String[]{"80000001","Demo"});assertNull(d.documento);assertNull(d.nombre);assertTrue(d.codigo.matches("[A-Z0-9]{4}(-[A-Z0-9]{4}){3}"));assertEquals("Pendiente",d.estado);assertTrue(repo.findByCodigo(d.codigo).isPresent());assertEquals(d.id,servicio.registrar(f,List.of(),null).id);assertEquals(1,repo.count());}
 @Test void anonimatoNoPersisteDatosAdicionales()throws Exception{var f=datos();f.victima="Nombre sensible";f.denunciado="Otro nombre";f.correo="persona@example.org";var d=servicio.registrar(f,List.of(),null);assertNull(d.victima);assertNull(d.denunciado);assertNull(d.correo);}
 @Test void identificacionRequerida()throws Exception{var f=datos();f.modalidad="IDENTIFICADA";assertThrows(IllegalArgumentException.class,()->servicio.registrar(f,List.of(),null));var d=servicio.registrar(f,List.of(),new String[]{"80000001","Demo"});assertEquals("80000001",d.documento);}
 @Test void rechazaFuturoYTipoInvalido(){var f=datos();f.fechaHecho=LocalDateTime.now(DenunciaService.ZONA).plusDays(1);assertThrows(IllegalArgumentException.class,()->servicio.registrar(f,List.of(),null));f.fechaHecho=f.fechaHecho.minusDays(2);f.tipo="Inventado";assertThrows(IllegalArgumentException.class,()->servicio.registrar(f,List.of(),null));assertEquals(0,repo.count());}
 @Test void validaCampos(){var f=datos();assertTrue(validator.validate(f).isEmpty());f.confirmado=false;f.correo="correo inválido";f.descripcion="";assertTrue(validator.validate(f).size()>=3);}
 @Test void evidenciaSeGuardaYValidaContenido()throws Exception{byte[] pdf="%PDF-1.4 contenido ficticio para prueba".getBytes();var a=new MockMultipartFile("archivos","prueba.pdf","application/pdf",pdf);servicio.registrar(datos(),List.of(a),null);assertEquals(1,archivos.count());assertArrayEquals(pdf,archivos.findAll().get(0).contenido);var malo=new MockMultipartFile("archivos","falso.png","image/png","no soy una imagen".getBytes());assertThrows(IllegalArgumentException.class,()->servicio.registrar(datos(),List.of(malo),null));assertThrows(IllegalArgumentException.class,()->servicio.registrar(datos(),Collections.nCopies(9,a),null));assertEquals(1,repo.count());}
 @Test void indicadoresYFiltros()throws Exception{var d=servicio.registrar(datos(),List.of(),null);d.fechaRegistro=LocalDateTime.of(2026,6,1,10,0);d.fechaAtencion=d.fechaRegistro.plusHours(24);d.estado="Atendida";repo.save(d);var f=datos();f.tipo="Estafa y otras defraudaciones";f.subSubcategoria="Estafa simple";var e=servicio.registrar(f,List.of(),null);e.fechaRegistro=LocalDateTime.of(2026,7,1,10,0);repo.save(e);var todos=dashboard.resumen(LocalDate.of(2026,6,1),LocalDate.of(2026,7,31),"");assertEquals(2,todos.get("total"));assertEquals(1,todos.get("atendidas"));assertEquals(1,todos.get("pendientes"));assertEquals(24.0,todos.get("promedioHoras"));assertEquals(1,dashboard.resumen(LocalDate.of(2026,6,1),LocalDate.of(2026,6,30),"").get("total"));assertEquals(1,dashboard.resumen(LocalDate.of(2026,6,1),LocalDate.of(2026,7,31),"Estafa y otras defraudaciones").get("total"));assertNull(dashboard.resumen(LocalDate.of(2025,1,1),LocalDate.of(2025,1,31),"").get("promedioHoras"));}
 @Test void administradorCambiaEstadoEHistorial() throws Exception {
  var d=servicio.registrar(datos(),List.of(),null);assertEquals(1,historial.findByDenunciaIdOrderByFechaCambioAsc(d.id).size());
  EstadoDTO cambio=new EstadoDTO();cambio.estado="Atendida";var r=administracion.cambiarEstado(d.id,cambio);
  assertEquals("Atendida",r.get("estado"));assertEquals(2,historial.findByDenunciaIdOrderByFechaCambioAsc(d.id).size());
  assertNotNull(repo.findById(d.id).orElseThrow().fechaAtencion);
  assertThrows(IllegalArgumentException.class,()->administracion.cambiarEstado(d.id,cambio));
 }
 @Test void filtrosGeograficosIgnoranTildesYAliasDeLima()throws Exception{
  var f=datos();f.departamento="Lima";f.provincia="Lima";f.distrito="Cercado de Lima";
  servicio.registrar(f,List.of(),null);
  var desde=LocalDate.now(DenunciaService.ZONA).minusDays(1);
  var hasta=LocalDate.now(DenunciaService.ZONA).plusDays(1);
  var resultado=dashboard.resumen(desde,hasta,"","LIMA","Lima","Lima");
  assertEquals(1,resultado.get("total"));
  var ancash=datos();ancash.departamento="Áncash";ancash.provincia="Huaraz";ancash.distrito="Huaraz";
  servicio.registrar(ancash,List.of(),null);
  assertEquals(1,dashboard.resumen(desde,hasta,"","ANCASH","HUARAZ","HUARAZ").get("total"));
 }
 @Test void generoYEdadSeGuardanEnDenunciaIdentificada() throws Exception {
  String token=identidades.nuevo();
  var perfil=identidades.confirmar(token,"Ana María","Rosas Martinez","","77277468","Femenino",25);
  assertEquals("Femenino",perfil.genero());
  assertEquals(25,perfil.edad());
  var datos=datos();datos.modalidad="IDENTIFICADA";
  var denuncia=servicio.registrar(datos,List.of(),new String[]{perfil.numero(),perfil.nombre(),perfil.correo(),perfil.genero(),String.valueOf(perfil.edad())});
  assertEquals("Femenino",denuncia.genero);
  assertEquals(25,denuncia.edad);
  identidades.eliminar(token);
 }
 @Test void reutilizarDniDemoNoImpideNuevosNombres() {
  String dni="77277468";
  String primerToken=identidades.nuevo();
  var primera=identidades.confirmar(primerToken,"Ana María","Rosas Martinez","ejemplo@gmail.com",dni);
  assertEquals("Ana María Rosas Martinez",primera.nombre());
  assertEquals("CONFIRMADO",identidades.estado(primerToken));
  String segundoToken=identidades.nuevo();
  var segunda=identidades.confirmar(segundoToken,"Lucía","Prueba","",dni);
  assertEquals("Lucía Prueba",segunda.nombre());
  assertEquals(dni,segunda.numero());
  assertThrows(IllegalArgumentException.class,()->identidades.confirmar(segundoToken,"Otro","Participante","",dni));
  identidades.eliminar(primerToken);
  identidades.eliminar(segundoToken);
 }
 @Test void reutilizarDniNoMezclaCiudadanosDePrueba() throws Exception {
  var f=datos();f.modalidad="IDENTIFICADA";
  var uno=servicio.registrar(f,List.of(),new String[]{"77277468","Ana María Rosas Martinez","ejemplo@gmail.com"});
  var g=datos();g.modalidad="IDENTIFICADA";
  var dos=servicio.registrar(g,List.of(),new String[]{"77277468","Lucía Prueba",""});
  assertNotEquals(uno.idCiudadano,dos.idCiudadano);
  assertEquals(uno.documento,dos.documento);
 }
 @Test void catalogoDelitosTieneTresNivelesOpcionales() {
  assertEquals(15,catalogo.categorias().size());
  assertEquals(75,catalogo.tipos().size());
  var arbol=catalogo.arbol();
  int terceras=0,sinTerceras=0;
  for(var c:arbol.path("categorias"))for(var s:c.path("subcategorias")){
   terceras+=s.path("subSubcategorias").size();
   if(s.path("subSubcategorias").isEmpty())sinTerceras++;
  }
  assertEquals(241,terceras);
  assertEquals(18,sinTerceras);
  catalogo.validar("DELITOS CONTRA EL PATRIMONIO","Robo","Robo con arma de fuego");
  catalogo.validar("DELITOS ELECTORALES","Fraude electoral","");
  assertThrows(IllegalArgumentException.class,
    ()->catalogo.validar("DELITOS CONTRA EL PATRIMONIO","Robo",""));
  assertThrows(IllegalArgumentException.class,
    ()->catalogo.validar("DELITOS ELECTORALES","Fraude electoral","Robo simple"));
 }
 @Test void nuevoRegistroGuardaClasificacionCompleta() throws Exception {
  var f=datos();f.tipo="Robo";f.subSubcategoria="Robo con arma de fuego";
  var d=servicio.registrar(f,List.of(),null);
  assertEquals("DELITOS CONTRA EL PATRIMONIO",d.categoriaDelito);
  assertEquals("Robo",d.tipo);
  assertEquals("Robo con arma de fuego",d.subSubcategoria);
  assertNotNull(d.idSubcategoria);
  assertEquals("Robo con arma de fuego",repo.findById(d.id).orElseThrow().subSubcategoria);
 }
}
