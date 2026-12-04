'use strict';
let graficos=[],numeroPeticion=0,catalogoUbigeo=[];
let filtrosGuardados={};
try{filtrosGuardados=JSON.parse(localStorage.getItem('dashboardFiltros')||'{}');}
catch{localStorage.removeItem('dashboardFiltros');}
['desde','hasta','filtro-estado','filtro-modalidad','filtro-genero','filtro-edad-min','filtro-edad-max','filtro-arma','filtro-tipo-arma','filtro-vehiculo','filtro-tipo-vehiculo','filtro-marca','filtro-color','filtro-placa','filtro-evidencia','filtro-coordenadas','filtro-franja'].forEach(id=>{if(filtrosGuardados[id]&&$(id))$(id).value=filtrosGuardados[id];});
const camposUbicacion=['filtro-departamento','filtro-provincia','filtro-distrito'];

const tiposArmaPorGrupo={
 ARMA_FUEGO:['Pistola','Revólver','Escopeta','Rifle / fusil','Arma artesanal','Otra arma de fuego','No sé el tipo'],
 PUNZOCORTANTE:['Cuchillo','Navaja','Machete','Tijeras','Vidrio roto','Punzón','Cúter / hoja de afeitar','Otro objeto punzocortante','No sé el tipo']
};
const camposVehiculo=['filtro-tipo-vehiculo','filtro-marca','filtro-color','filtro-placa'];
function actualizarFiltroArma(seleccion=''){
 const opciones=tiposArmaPorGrupo[$('filtro-arma').value]||[];
 const select=$('filtro-tipo-arma'),grupo=$('grupo-filtro-tipo-arma');
 select.replaceChildren(new Option('Todos los tipos',''));
 opciones.forEach(tipo=>select.add(new Option(tipo,tipo)));
 select.value=opciones.includes(seleccion)?seleccion:'';
 select.disabled=!opciones.length;grupo.hidden=!opciones.length;
}
function actualizarFiltroVehiculo(){
 const activo=$('filtro-vehiculo').value==='SI';
 camposVehiculo.forEach(id=>{
  const control=$(id);
  control.closest('[data-vehiculo-dependiente]').hidden=!activo;
  control.disabled=!activo;
  if(!activo)control.value='';
 });
}

let catalogoDelitos=[];
const normalizarUbigeo=v=>String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('es-PE').replace(/[^a-z0-9]/g,'');
function llenarSelect(id,valores,seleccion,etiqueta){
 const s=$(id),actual=seleccion===undefined?s.value:seleccion;
 s.replaceChildren(new Option(etiqueta|| (id==='filtro-provincia'?'Todas':'Todos'),''));
 for(const v of (valores||[]))s.add(new Option(v,v));
 const encontrado=[...s.options].find(o=>normalizarUbigeo(o.value)===normalizarUbigeo(actual));
 s.value=encontrado?encontrado.value:'';
}
function departamentoSeleccionado(){
 const valor=$('filtro-departamento').value;
 return catalogoUbigeo.find(d=>normalizarUbigeo(d.nombre)===normalizarUbigeo(valor));
}
function provinciaSeleccionada(){
 const dep=departamentoSeleccionado(),valor=$('filtro-provincia').value;
 return dep?.provincias.find(p=>normalizarUbigeo(p.nombre)===normalizarUbigeo(valor));
}
function actualizarProvincias(seleccion=''){
 const dep=departamentoSeleccionado();
 llenarSelect('filtro-provincia',(dep?.provincias||[]).map(p=>p.nombre),seleccion,'Todas');
 actualizarDistritos();
}
function actualizarDistritos(seleccion=''){
 const prov=provinciaSeleccionada();
 llenarSelect('filtro-distrito',(prov?.distritos||[]).map(d=>d.nombre),seleccion,'Todos');
 actualizarJerarquia();
}
function actualizarJerarquia(){
 const departamento=$('filtro-departamento').value,provincia=$('filtro-provincia').value;
 $('filtro-provincia').disabled=!departamento;
 $('filtro-distrito').disabled=!departamento||!provincia;
}
function guardarFiltros(){
 const v={};['desde','hasta','filtro-categoria','filtro-tipo','filtro-subsubcategoria',...camposUbicacion,'filtro-estado','filtro-modalidad','filtro-genero','filtro-edad-min','filtro-edad-max','filtro-arma','filtro-tipo-arma','filtro-vehiculo','filtro-tipo-vehiculo','filtro-marca','filtro-color','filtro-placa','filtro-evidencia','filtro-coordenadas','filtro-franja'].forEach(id=>v[id]=$(id).value);
 localStorage.setItem('dashboardFiltros',JSON.stringify(v));
}
function cargarCategorias(){
 const c=$('filtro-categoria');
 c.replaceChildren(new Option('Todas las categorías',''));
 catalogoDelitos.forEach(v=>c.add(new Option(v.nombre,v.nombre)));
 const guardado=filtrosGuardados['filtro-categoria']||'';
 c.value=[...c.options].some(o=>o.value===guardado)?guardado:'';
 actualizarSubcategoriasDashboard(filtrosGuardados['filtro-tipo']||'');
 actualizarTercerNivelDashboard(filtrosGuardados['filtro-subsubcategoria']||'');
}
function actualizarSubcategoriasDashboard(seleccion=''){
 const cat=catalogoDelitos.find(c=>c.nombre===$('filtro-categoria').value);
 llenarSelect('filtro-tipo',(cat?.subcategorias||[]).map(s=>s.nombre),seleccion,'Todas las subcategorías');
 $('filtro-tipo').disabled=!cat;
 actualizarTercerNivelDashboard();
}
function actualizarTercerNivelDashboard(seleccion=''){
 const cat=catalogoDelitos.find(c=>c.nombre===$('filtro-categoria').value);
 const sub=cat?.subcategorias.find(s=>s.nombre===$('filtro-tipo').value);
 const opciones=sub?.subSubcategorias||[];
 const grupo=$('filtro-subsubcategoria-grupo');
 grupo.hidden=!opciones.length;
 llenarSelect('filtro-subsubcategoria',opciones,seleccion,'Todas las sub-subcategorías');
 $('filtro-subsubcategoria').disabled=!opciones.length;
}
function inicializarUbicaciones(){
 llenarSelect('filtro-departamento',catalogoUbigeo.map(d=>d.nombre),filtrosGuardados['filtro-departamento']||'','Todos');
 actualizarProvincias(filtrosGuardados['filtro-provincia']||'');
 actualizarDistritos(filtrosGuardados['filtro-distrito']||'');
 actualizarJerarquia();
}
async function iniciar(){
 try{
  const [delitos,ubicaciones]=await Promise.all([api('/api/catalogo-delitos'),api('/data/ubigeo-peru.json')]);
  catalogoDelitos=delitos.categorias||[];
  catalogoUbigeo=ubicaciones.departamentos||[];
  if(catalogoUbigeo.length!==25)throw new Error('El catálogo geográfico no está completo.');
  if(catalogoDelitos.length!==15)throw new Error('El catálogo de delitos está incompleto.');
  cargarCategorias();
  inicializarUbicaciones();
  actualizarFiltroArma(filtrosGuardados['filtro-tipo-arma']||'');
  actualizarFiltroVehiculo();
  guardarFiltros();
  await cargar();
  await cargarTelemetriaAdmin();
 }catch(e){
  $('dashboard-error').textContent='No se pudo cargar el catálogo de ubicaciones: '+e.message;
  $('dashboard-status').textContent='No se pudieron inicializar los filtros.';
 }
}
let mapaCalor=null,capaCalor=null;
iniciarMapaCalor();
iniciar();
function iniciarMapaCalor(){
 if(!window.L||!L.heatLayer||!$('mapa-calor')){$('mapa-calor-aviso').textContent='No se pudo cargar el mapa de calor. Los demás indicadores siguen disponibles.';return;}
 mapaCalor=L.map('mapa-calor',{scrollWheelZoom:false}).setView([-9.19,-75.015],5);
 L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:18,attribution:'© OpenStreetMap'}).addTo(mapaCalor);
 setTimeout(()=>mapaCalor.invalidateSize(),250);
}
function actualizarMapaCalor(puntos){
 if(!mapaCalor)return;
 if(capaCalor){mapaCalor.removeLayer(capaCalor);capaCalor=null;}
 const validos=(puntos||[]).map(p=>({
  lat:Number(p.latitud),lon:Number(p.longitud),peso:Math.max(0.1,Number(p.cantidad)||1)
 })).filter(p=>Number.isFinite(p.lat)&&Number.isFinite(p.lon)&&Number.isFinite(p.peso));
 if(!validos.length){$('mapa-calor-aviso').textContent='No hay denuncias con coordenadas para los filtros seleccionados. El mapa no incluye registros sin ubicación GPS.';return;}
 const coordenadas=validos.map(p=>[p.lat,p.lon,p.peso]);
 const max=Math.max(1,...validos.map(p=>p.peso));
 capaCalor=L.heatLayer(coordenadas,{
  radius:42,blur:34,maxZoom:10,max,minOpacity:0.24,
  gradient:{0.18:'#fff176',0.38:'#ffca28',0.58:'#ff9800',0.78:'#e53935',1:'#8e0000'}
 }).addTo(mapaCalor);
 const bounds=validos.map(p=>[p.lat,p.lon]);
 if(bounds.length>1)mapaCalor.fitBounds(bounds,{padding:[24,24],maxZoom:10});
 else mapaCalor.setView(bounds[0],9);
 $('mapa-calor-aviso').textContent=validos.length+' zona(s) agrupada(s) con coordenadas. El sombreado muestra la concentración relativa de reportes en los filtros seleccionados; no equivale a una tasa de criminalidad ni a estadísticas oficiales.';
}

function tabla(id,datos){
 const t=$(id);t.replaceChildren();
 for(const[k,v]of Object.entries(datos)){
  const tr=document.createElement('tr'),th=document.createElement('th'),td=document.createElement('td');
  th.scope='row';th.textContent=k;td.textContent=v;tr.append(th,td);t.append(tr);
 }
}
function dibujar(id,tipo,datos){
 if(!window.Chart)return;
 if(!$(id))return;
 graficos.push(new Chart($(id),{type:tipo,data:{labels:Object.keys(datos),datasets:[{label:'Denuncias (registros)',data:Object.values(datos),backgroundColor:tipo==='line'?'#f8d9dd':['#b52432','#0b3b60','#9a6214','#456b52','#755094','#687078'],borderColor:tipo==='line'?'#b52432':'#fff',borderWidth:2,tension:.2,fill:tipo==='line'}]},options:{responsive:true,maintainAspectRatio:false,animation:false,plugins:{legend:{display:tipo==='doughnut',position:'bottom'}},...(tipo!=='doughnut'?{scales:{y:{beginAtZero:true,ticks:{precision:0},title:{display:true,text:'Denuncias (registros)'}}}}:{})}}));
}

async function cargarTelemetriaAdmin(){
 const panel=$('telemetria-admin');
 if(!panel)return;
 $('telemetria-status').textContent='Consultando eventos del sistema…';
 $('telemetria-error').textContent='';
 try{
  const r=await api('/api/admin/telemetria/resumen');
  const origen=r.porOrigen||{},eventos=r.porEvento||{};
  $('telemetria-total').textContent=Number(r.totalEventos||0).toLocaleString('es-PE');
  $('telemetria-hoy').textContent=Number(r.eventosHoy||0).toLocaleString('es-PE');
  $('telemetria-frontend').textContent=Number(origen.frontend||0).toLocaleString('es-PE');
  $('telemetria-backend').textContent=Number(origen.backend||0).toLocaleString('es-PE');
  $('telemetria-errores').textContent=(Number(eventos.api_error||0)+Number(eventos.frontend_error||0)).toLocaleString('es-PE');

  const cuerpo=$('tabla-telemetria');
  cuerpo.replaceChildren();
  const recientes=r.ultimosEventos||[];
  if(!recientes.length){
   const fila=document.createElement('tr'),celda=document.createElement('td');
   celda.colSpan=5;celda.textContent='Todavía no hay eventos registrados.';
   fila.append(celda);cuerpo.append(fila);
  }else{
   for(const evento of recientes){
    const fila=document.createElement('tr');
    const fecha=evento.fecha?new Date(evento.fecha).toLocaleString('es-PE'):'—';
    const grupo=[evento.pagina,evento.recurso].filter(Boolean).join(' · ')||'—';
    [fecha,evento.evento||'—',evento.origen||'—',grupo,evento.resultado||'—'].forEach(valor=>{
     const celda=document.createElement('td');
     celda.textContent=String(valor);
     fila.append(celda);
    });
    cuerpo.append(fila);
   }
  }
  $('telemetria-status').textContent='Resumen actualizado. Se muestran como máximo los últimos 20 eventos.';
 }catch(error){
  $('telemetria-status').textContent='No se pudo consultar la telemetría.';
  $('telemetria-error').textContent='Verifica que la base de datos esté disponible y que tu cuenta tenga rol de administrador.';
  $('telemetria-total').textContent='—';
  $('telemetria-hoy').textContent='—';
  $('telemetria-frontend').textContent='—';
  $('telemetria-backend').textContent='—';
  $('telemetria-errores').textContent='—';
  $('tabla-telemetria').replaceChildren();
 }
}

async function cargar(){
 if(!$('filtros').reportValidity())return;
 if($('desde').value>$('hasta').value){$('dashboard-error').textContent='La fecha final debe ser igual o posterior a la inicial.';return;}
 const edadMin=$('filtro-edad-min').value,edadMax=$('filtro-edad-max').value;
 if(edadMin&&edadMax&&Number(edadMin)>Number(edadMax)){$('dashboard-error').textContent='La edad mínima no puede superar la edad máxima.';return;}
 const n=++numeroPeticion;
 $('dashboard-error').textContent='';$('dashboard-status').textContent='Actualizando indicadores…';
 const q=new URLSearchParams({
  desde:$('desde').value,hasta:$('hasta').value,tipo:$('filtro-tipo').value,categoria:$('filtro-categoria').value,
  subSubcategoria:$('filtro-subsubcategoria').value,departamento:$('filtro-departamento').value,provincia:$('filtro-provincia').value,distrito:$('filtro-distrito').value,
  estado:$('filtro-estado').value,modalidad:$('filtro-modalidad').value,genero:$('filtro-genero').value,edadMin,edadMax,arma:$('filtro-arma').value,armaTipo:$('filtro-tipo-arma').disabled?'':$('filtro-tipo-arma').value,
  vehiculo:$('filtro-vehiculo').value,tipoVehiculo:$('filtro-tipo-vehiculo').value,marcaVehiculo:$('filtro-marca').value,colorVehiculo:$('filtro-color').value,franjaHoraria:$('filtro-franja').value,placaVehiculo:$('filtro-placa').value,evidencia:$('filtro-evidencia').value,coordenadas:$('filtro-coordenadas').value
 });
 try{
  const r=await api('/api/dashboard?'+q);
  if(n!==numeroPeticion)return;
  $('k-total').textContent=r.total;$('k-atendidas').textContent=r.atendidas;$('k-pendientes').textContent=r.pendientes;$('k-promedio').textContent=r.promedioHoras===null?'Sin datos':r.promedioHoras.toLocaleString('es-PE')+' h';
  if($('k-identificadas-genero'))$('k-identificadas-genero').textContent=r.totalIdentificadasConGenero??'—';
  if($('k-vehiculos'))$('k-vehiculos').textContent=r.totalVehiculos??'—';
  if($('k-homicidios-armas'))$('k-homicidios-armas').textContent=r.homicidiosConArma??'—';
  graficos.forEach(c=>c.destroy());graficos=[];
  const charts=[
   ['chart-tipo','bar',r.porCategoria,'tabla-tipo'],
   ['chart-estado','doughnut',r.porEstado,'tabla-estado'],
   ['chart-mes','line',r.porMes,'tabla-mes'],
   ['chart-modalidad','doughnut',r.porModalidad,'tabla-modalidad'],
   ['chart-distritos','bar',r.porDistritos,'tabla-distritos'],
   ['chart-genero','doughnut',r.porGenero,'tabla-genero'],
   ['chart-edad','bar',r.porEdad,'tabla-edad'],
   ['chart-armas','doughnut',r.porArma,'tabla-armas'],
   ['chart-tipo-vehiculo','bar',r.porTipoVehiculo,'tabla-tipo-vehiculo'],
   ['chart-color-vehiculo','doughnut',r.porColorVehiculo,'tabla-color-vehiculo'],
   ['chart-marca-vehiculo','bar',r.porMarcaVehiculo,'tabla-marca-vehiculo'],
   ['chart-franja','bar',r.porFranjaHoraria,'tabla-franja']
  ];
  for(const [id,tipo,datos,tablaId] of charts){dibujar(id,tipo,datos||{});tabla(tablaId,datos||{});}
  dibujar('chart-homicidios-armas','doughnut',r.homicidiosArmaDetalle||{});
  dibujar('chart-robos-armas','doughnut',r.robosArmaDetalle||{});
  dibujar('chart-delitos-armas','bar',r.delitosPorCategoriaConArma||{});
  $('homicidios-armas-resumen').textContent=(r.homicidiosConArma||0)+' homicidio(s) con arma u objeto peligroso declarado, de '+(r.totalHomicidios||0)+' homicidio(s) registrados.';
  $('robos-armas-resumen').textContent=(r.robosConArma||0)+' robo(s) con arma u objeto peligroso declarado.';
  actualizarMapaCalor(r.mapaCalor||[]);
  guardarFiltros();
  $('dashboard-status').textContent=(r.total===0?'No hay denuncias en este periodo.':'Indicadores actualizados.')+' Periodo: '+r.desde+' a '+r.hasta+'. Datos de demostración.';
  if(!window.Chart)$('dashboard-error').textContent='No se pudo cargar la biblioteca de gráficos. Los valores se encuentran en las tablas.';
 }catch(e){
  if(n!==numeroPeticion)return;
  $('dashboard-error').textContent=e.message;$('dashboard-status').textContent='No se pudieron actualizar los indicadores.';
  ['k-total','k-atendidas','k-pendientes','k-promedio','k-identificadas-genero','k-vehiculos','k-homicidios-armas'].forEach(id=>$(id).textContent='—');
  graficos.forEach(c=>c.destroy());graficos=[];
  ['tabla-tipo','tabla-estado','tabla-mes','tabla-modalidad','tabla-distritos','tabla-genero','tabla-edad','tabla-armas','tabla-tipo-vehiculo','tabla-color-vehiculo','tabla-marca-vehiculo','tabla-franja'].forEach(id=>$(id)?.replaceChildren());
 }
}
$('filtros').onsubmit=e=>{e.preventDefault();cargar();};
$('actualizar-telemetria')?.addEventListener('click',cargarTelemetriaAdmin);
$('filtro-departamento').onchange=()=>{actualizarProvincias();actualizarDistritos();guardarFiltros();cargar();};
$('filtro-provincia').onchange=()=>{actualizarDistritos();guardarFiltros();cargar();};
$('filtro-distrito').onchange=()=>{guardarFiltros();cargar();};
$('filtro-categoria').onchange=()=>{actualizarSubcategoriasDashboard();guardarFiltros();cargar();};
$('filtro-tipo').onchange=()=>{actualizarTercerNivelDashboard();guardarFiltros();cargar();};
$('filtro-subsubcategoria').onchange=()=>{guardarFiltros();cargar();};
$('filtro-arma').addEventListener('change',()=>{actualizarFiltroArma();guardarFiltros();cargar();});
$('filtro-vehiculo').addEventListener('change',()=>{actualizarFiltroVehiculo();guardarFiltros();cargar();});
['desde','hasta','filtro-estado','filtro-modalidad','filtro-genero','filtro-edad-min','filtro-edad-max','filtro-tipo-arma','filtro-tipo-vehiculo','filtro-marca','filtro-color','filtro-placa','filtro-evidencia','filtro-coordenadas','filtro-franja'].forEach(id=>$(id).addEventListener('change',()=>{guardarFiltros();cargar();}));
$('restablecer').onclick=()=>{
 $('filtros').reset();localStorage.removeItem('dashboardFiltros');
 actualizarFiltroArma();actualizarFiltroVehiculo();
 $('filtro-categoria').value='';actualizarSubcategoriasDashboard();
 llenarSelect('filtro-departamento',catalogoUbigeo.map(d=>d.nombre),'','Todos');
 actualizarProvincias();actualizarDistritos();actualizarJerarquia();
 guardarFiltros();cargar();
};
