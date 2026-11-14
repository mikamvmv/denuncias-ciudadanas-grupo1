'use strict';
let graficos=[],numeroPeticion=0;
api('/api/tipos').then(tipos=>tipos.forEach(t=>$('filtro-tipo').add(new Option(t,t)))).catch(e=>$('dashboard-error').textContent=e.message);
function tabla(id,datos){const t=$(id);t.replaceChildren();for(const[k,v]of Object.entries(datos)){const tr=document.createElement('tr'),th=document.createElement('th'),td=document.createElement('td');th.scope='row';th.textContent=k;td.textContent=v;tr.append(th,td);t.append(tr);}}
function dibujar(id,tipo,datos){if(!window.Chart)return;graficos.push(new Chart($(id),{type:tipo,data:{labels:Object.keys(datos),datasets:[{label:'Denuncias (registros)',data:Object.values(datos),backgroundColor:tipo==='line'?'#f8d9dd':['#b52432','#0b3b60','#9a6214','#456b52','#755094','#687078'],borderColor:tipo==='line'?'#b52432':'#fff',borderWidth:2,tension:.2,fill:tipo==='line'}]},options:{responsive:true,maintainAspectRatio:false,animation:false,plugins:{legend:{display:tipo==='doughnut',position:'bottom'}},...(tipo!=='doughnut'?{scales:{y:{beginAtZero:true,ticks:{precision:0},title:{display:true,text:'Denuncias (registros)'}}}}:{})}}));}
async function cargar(){
 if(!$('filtros').reportValidity())return;if($('desde').value>$('hasta').value){$('dashboard-error').textContent='La fecha final debe ser igual o posterior a la inicial.';return;}
 const n=++numeroPeticion;$('dashboard-error').textContent='';$('dashboard-status').textContent='Actualizando indicadores…';
 try{const q=new URLSearchParams({desde:$('desde').value,hasta:$('hasta').value,tipo:$('filtro-tipo').value});const r=await api('/api/dashboard?'+q);if(n!==numeroPeticion)return;
 $('k-total').textContent=r.total;$('k-atendidas').textContent=r.atendidas;$('k-pendientes').textContent=r.pendientes;$('k-promedio').textContent=r.promedioHoras===null?'Sin datos':r.promedioHoras.toLocaleString('es-PE')+' h';
 graficos.forEach(c=>c.destroy());graficos=[];dibujar('chart-tipo','bar',r.porTipo);dibujar('chart-estado','doughnut',r.porEstado);dibujar('chart-mes','line',r.porMes);dibujar('chart-modalidad','doughnut',r.porModalidad);dibujar('chart-distritos','bar',r.porDistritos);tabla('tabla-tipo',r.porTipo);tabla('tabla-estado',r.porEstado);tabla('tabla-mes',r.porMes);tabla('tabla-modalidad',r.porModalidad);tabla('tabla-distritos',r.porDistritos);
 $('dashboard-status').textContent=`${r.total===0?'No hay denuncias en este periodo.':'Indicadores actualizados.'} Periodo: ${r.desde} a ${r.hasta}. Datos simulados.`;if(!window.Chart)$('dashboard-error').textContent='No se pudo cargar la biblioteca de gráficos. Los valores se encuentran en las tablas.';
 }catch(e){if(n!==numeroPeticion)return;$('dashboard-error').textContent=e.message;$('dashboard-status').textContent='No se pudieron actualizar los indicadores.';['k-total','k-atendidas','k-pendientes','k-promedio'].forEach(id=>$(id).textContent='—');graficos.forEach(c=>c.destroy());graficos=[];['tabla-tipo','tabla-estado','tabla-mes','tabla-modalidad','tabla-distritos'].forEach(id=>$(id).replaceChildren());}
}
$('filtros').onsubmit=e=>{e.preventDefault();cargar();};$('filtro-tipo').onchange=cargar;$('desde').onchange=cargar;$('hasta').onchange=cargar;$('restablecer').onclick=()=>{$('filtros').reset();cargar();};cargar();


