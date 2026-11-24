'use strict';
let graficos=[],numeroPeticion=0,catalogoUbigeo=[];
let filtrosGuardados={};
try{filtrosGuardados=JSON.parse(localStorage.getItem('dashboardFiltros')||'{}');}
catch{localStorage.removeItem('dashboardFiltros');}
['desde','hasta'].forEach(id=>{if(filtrosGuardados[id]&&$(id))$(id).value=filtrosGuardados[id];});
const camposUbicacion=['filtro-departamento','filtro-provincia','filtro-distrito'];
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
 const v={};['desde','hasta','filtro-categoria','filtro-tipo','filtro-subsubcategoria',...camposUbicacion].forEach(id=>v[id]=$(id).value);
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
  guardarFiltros();
  await cargar();
 }catch(e){
  $('dashboard-error').textContent='No se pudo cargar el catálogo de ubicaciones: '+e.message;
  $('dashboard-status').textContent='No se pudieron inicializar los filtros.';
 }
}
iniciar();
function tabla(id,datos){
 const t=$(id);t.replaceChildren();
 for(const[k,v]of Object.entries(datos)){
  const tr=document.createElement('tr'),th=document.createElement('th'),td=document.createElement('td');
  th.scope='row';th.textContent=k;td.textContent=v;tr.append(th,td);t.append(tr);
 }
}
function dibujar(id,tipo,datos){
 if(!window.Chart)return;
 graficos.push(new Chart($(id),{type:tipo,data:{labels:Object.keys(datos),datasets:[{label:'Denuncias (registros)',data:Object.values(datos),backgroundColor:tipo==='line'?'#f8d9dd':['#b52432','#0b3b60','#9a6214','#456b52','#755094','#687078'],borderColor:tipo==='line'?'#b52432':'#fff',borderWidth:2,tension:.2,fill:tipo==='line'}]},options:{responsive:true,maintainAspectRatio:false,animation:false,plugins:{legend:{display:tipo==='doughnut',position:'bottom'}},...(tipo!=='doughnut'?{scales:{y:{beginAtZero:true,ticks:{precision:0},title:{display:true,text:'Denuncias (registros)'}}}}:{})}}));
}
async function cargar(){
 if(!$('filtros').reportValidity())return;
 if($('desde').value>$('hasta').value){$('dashboard-error').textContent='La fecha final debe ser igual o posterior a la inicial.';return;}
 const n=++numeroPeticion;
 $('dashboard-error').textContent='';$('dashboard-status').textContent='Actualizando indicadores…';
 const q=new URLSearchParams({desde:$('desde').value,hasta:$('hasta').value,tipo:$('filtro-tipo').value,categoria:$('filtro-categoria').value,subSubcategoria:$('filtro-subsubcategoria').value,departamento:$('filtro-departamento').value,provincia:$('filtro-provincia').value,distrito:$('filtro-distrito').value});
 try{
  const r=await api('/api/dashboard?'+q);
  if(n!==numeroPeticion)return;
  $('k-total').textContent=r.total;$('k-atendidas').textContent=r.atendidas;$('k-pendientes').textContent=r.pendientes;$('k-promedio').textContent=r.promedioHoras===null?'Sin datos':r.promedioHoras.toLocaleString('es-PE')+' h';
  graficos.forEach(c=>c.destroy());graficos=[];
  dibujar('chart-tipo','bar',r.porCategoria);dibujar('chart-estado','doughnut',r.porEstado);dibujar('chart-mes','line',r.porMes);dibujar('chart-modalidad','doughnut',r.porModalidad);dibujar('chart-distritos','bar',r.porDistritos);
  tabla('tabla-tipo',r.porCategoria);tabla('tabla-estado',r.porEstado);tabla('tabla-mes',r.porMes);tabla('tabla-modalidad',r.porModalidad);tabla('tabla-distritos',r.porDistritos);
  guardarFiltros();
  $('dashboard-status').textContent=(r.total===0?'No hay denuncias en este periodo.':'Indicadores actualizados.')+' Periodo: '+r.desde+' a '+r.hasta+'. Datos simulados.';
  if(!window.Chart)$('dashboard-error').textContent='No se pudo cargar la biblioteca de gráficos. Los valores se encuentran en las tablas.';
 }catch(e){
  if(n!==numeroPeticion)return;
  $('dashboard-error').textContent=e.message;$('dashboard-status').textContent='No se pudieron actualizar los indicadores.';
  ['k-total','k-atendidas','k-pendientes','k-promedio'].forEach(id=>$(id).textContent='—');
  graficos.forEach(c=>c.destroy());graficos=[];
  ['tabla-tipo','tabla-estado','tabla-mes','tabla-modalidad','tabla-distritos'].forEach(id=>$(id).replaceChildren());
 }
}
$('filtros').onsubmit=e=>{e.preventDefault();cargar();};
$('filtro-departamento').onchange=()=>{
 actualizarProvincias();actualizarDistritos();guardarFiltros();cargar();
};
$('filtro-provincia').onchange=()=>{
 actualizarDistritos();guardarFiltros();cargar();
};
$('filtro-distrito').onchange=()=>{guardarFiltros();cargar();};
$('filtro-categoria').onchange=()=>{actualizarSubcategoriasDashboard();guardarFiltros();cargar();};
$('filtro-tipo').onchange=()=>{actualizarTercerNivelDashboard();guardarFiltros();cargar();};
$('filtro-subsubcategoria').onchange=()=>{guardarFiltros();cargar();};
['desde','hasta'].forEach(id=>$(id).onchange=()=>{guardarFiltros();cargar();});
$('restablecer').onclick=()=>{
 $('filtros').reset();localStorage.removeItem('dashboardFiltros');
 $('filtro-categoria').value='';actualizarSubcategoriasDashboard();
 llenarSelect('filtro-departamento',catalogoUbigeo.map(d=>d.nombre),'','Todos');
 actualizarProvincias();actualizarDistritos();actualizarJerarquia();
 guardarFiltros();cargar();
};
