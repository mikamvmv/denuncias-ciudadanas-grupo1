'use strict';
let graficos=[],numeroPeticion=0,ubicacionesInicializadas=false;
let filtrosGuardados={};try{filtrosGuardados=JSON.parse(localStorage.getItem('dashboardFiltros')||'{}');}catch{localStorage.removeItem('dashboardFiltros');}
['desde','hasta'].forEach(id=>{if(filtrosGuardados[id]&&$(id))$(id).value=filtrosGuardados[id];});
const camposUbicacion=['filtro-departamento','filtro-provincia','filtro-distrito'];
function llenarSelect(id,valores,seleccion){
 const s=$(id),actual=seleccion===undefined?s.value:seleccion;
 s.replaceChildren(new Option(id==='filtro-provincia'?'Todas':'Todos',''));
 for(const v of (valores||[]))s.add(new Option(v,v));
 s.value=[...s.options].some(o=>o.value===actual)?actual:'';
}
function actualizarJerarquia(){
 const departamento=$('filtro-departamento').value,provincia=$('filtro-provincia').value;
 $('filtro-provincia').disabled=!departamento;
 $('filtro-distrito').disabled=!departamento||!provincia;
}
function guardarFiltros(){
 const v={};['desde','hasta','filtro-tipo',...camposUbicacion].forEach(id=>v[id]=$(id).value);
 localStorage.setItem('dashboardFiltros',JSON.stringify(v));
}
function restaurarFiltros(){
 try{
  const v=JSON.parse(localStorage.getItem('dashboardFiltros')||'{}');
  ['desde','hasta'].forEach(id=>{if($(id)&&v[id])$(id).value=v[id];});
 }catch{localStorage.removeItem('dashboardFiltros');}
}
restaurarFiltros();
api('/api/tipos').then(tipos=>{
 tipos.forEach(t=>$('filtro-tipo').add(new Option(t,t)));
 const tipoGuardado=filtrosGuardados['filtro-tipo'];
 if(tipoGuardado&&[...$('filtro-tipo').options].some(o=>o.value===tipoGuardado))$('filtro-tipo').value=tipoGuardado;
 cargar();
}).catch(e=>{$('dashboard-error').textContent=e.message;cargar();});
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
 const q=new URLSearchParams({desde:$('desde').value,hasta:$('hasta').value,tipo:$('filtro-tipo').value,departamento:$('filtro-departamento').value,provincia:$('filtro-provincia').value,distrito:$('filtro-distrito').value});
 try{
  const r=await api('/api/dashboard?'+q);
  if(n!==numeroPeticion)return;
  const departamentoSolicitado=q.get('departamento'),provinciaSolicitada=q.get('provincia'),distritoSolicitado=q.get('distrito');
  const departamentoDeseado=$('filtro-departamento').value||(!ubicacionesInicializadas?(filtrosGuardados['filtro-departamento']||''):'');
  llenarSelect('filtro-departamento',r.opcionesDepartamento,departamentoDeseado);
  const departamentoActual=$('filtro-departamento').value;
  if(departamentoActual!==departamentoSolicitado){
   if(!departamentoActual){$('filtro-provincia').value='';$('filtro-distrito').value='';}
   actualizarJerarquia();if(ubicacionesInicializadas)guardarFiltros();cargar();return;
  }
  const provinciaDeseada=departamentoActual?($('filtro-provincia').value||(!ubicacionesInicializadas?(filtrosGuardados['filtro-provincia']||''):'')):'';
  llenarSelect('filtro-provincia',r.opcionesProvincia,provinciaDeseada);
  const provinciaActual=$('filtro-provincia').value;
  if(provinciaActual!==provinciaSolicitada){
   if(!provinciaActual)$('filtro-distrito').value='';
   actualizarJerarquia();if(ubicacionesInicializadas)guardarFiltros();cargar();return;
  }
  const distritoDeseado=provinciaActual?($('filtro-distrito').value||(!ubicacionesInicializadas?(filtrosGuardados['filtro-distrito']||''):'')):'';
  llenarSelect('filtro-distrito',r.opcionesDistrito,distritoDeseado);
  const distritoActual=$('filtro-distrito').value;
  if(distritoActual!==distritoSolicitado){
   actualizarJerarquia();if(ubicacionesInicializadas)guardarFiltros();cargar();return;
  }
  ubicacionesInicializadas=true;actualizarJerarquia();guardarFiltros();
  $('k-total').textContent=r.total;$('k-atendidas').textContent=r.atendidas;$('k-pendientes').textContent=r.pendientes;$('k-promedio').textContent=r.promedioHoras===null?'Sin datos':r.promedioHoras.toLocaleString('es-PE')+' h';
  graficos.forEach(c=>c.destroy());graficos=[];
  dibujar('chart-tipo','bar',r.porTipo);dibujar('chart-estado','doughnut',r.porEstado);dibujar('chart-mes','line',r.porMes);dibujar('chart-modalidad','doughnut',r.porModalidad);dibujar('chart-distritos','bar',r.porDistritos);
  tabla('tabla-tipo',r.porTipo);tabla('tabla-estado',r.porEstado);tabla('tabla-mes',r.porMes);tabla('tabla-modalidad',r.porModalidad);tabla('tabla-distritos',r.porDistritos);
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
 $('filtro-provincia').value='';$('filtro-distrito').value='';actualizarJerarquia();guardarFiltros();cargar();
};
$('filtro-provincia').onchange=()=>{
 $('filtro-distrito').value='';actualizarJerarquia();guardarFiltros();cargar();
};
$('filtro-distrito').onchange=()=>{guardarFiltros();cargar();};
['filtro-tipo','desde','hasta'].forEach(id=>$(id).onchange=()=>{guardarFiltros();cargar();});
$('restablecer').onclick=()=>{
 $('filtros').reset();localStorage.removeItem('dashboardFiltros');
 camposUbicacion.forEach(id=>$(id).value='');actualizarJerarquia();cargar();
};
