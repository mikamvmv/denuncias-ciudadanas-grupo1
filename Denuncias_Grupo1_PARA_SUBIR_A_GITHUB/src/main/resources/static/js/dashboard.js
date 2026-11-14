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
 graficos.forEach(c=>c.destroy());graficos=[];dibujar('chart-tipo','bar',r.porTipo);dibujar('chart-estado','doughnut',r.porEstado);dibujar('chart-mes','line',r.porMes);tabla('tabla-tipo',r.porTipo);tabla('tabla-estado',r.porEstado);tabla('tabla-mes',r.porMes);
 $('dashboard-status').textContent=`${r.total===0?'No hay denuncias en este periodo.':'Indicadores actualizados.'} Periodo: ${r.desde} a ${r.hasta}. Datos simulados.`;if(!window.Chart)$('dashboard-error').textContent='No se pudo cargar la biblioteca de gráficos. Los valores se encuentran en las tablas.';
 }catch(e){if(n!==numeroPeticion)return;$('dashboard-error').textContent=e.message;$('dashboard-status').textContent='No se pudieron actualizar los indicadores.';['k-total','k-atendidas','k-pendientes','k-promedio'].forEach(id=>$(id).textContent='—');graficos.forEach(c=>c.destroy());graficos=[];['tabla-tipo','tabla-estado','tabla-mes'].forEach(id=>$(id).replaceChildren());}
}
$('filtros').onsubmit=e=>{e.preventDefault();cargar();};$('filtro-tipo').onchange=cargar;$('desde').onchange=cargar;$('hasta').onchange=cargar;$('restablecer').onclick=()=>{$('filtros').reset();cargar();};cargar();


// Solo se carga dentro del panel con rol ADMIN. El backend verifica el rol también.
async function cargarGestion() {
 $('gestion-error').textContent='';$('gestion-status').textContent='Cargando últimos registros…';
 try {
  const rows=await api('/api/admin/denuncias');const tbody=$('filas-denuncias');tbody.replaceChildren();
  for(const d of rows) {
   const tr=document.createElement('tr');
   for(const valor of [d.codigo,fechaTexto(d.fechaRegistro),d.tipo,d.modalidad==='ANONIMA'?'Anónima':'Identificada',d.estado]) {
    const td=document.createElement('td');td.textContent=valor;tr.append(td);
   }
   const celdaSelect=document.createElement('td'),select=document.createElement('select');select.className='form-select form-select-sm';
   select.setAttribute('aria-label','Cambiar estado de '+d.codigo);
   for(const estado of ['Pendiente','En revisión','Atendida']){const o=new Option(estado,estado);o.selected=estado===d.estado;select.add(o);}
   celdaSelect.append(select);tr.append(celdaSelect);
   const celdaBoton=document.createElement('td'),boton=document.createElement('button');boton.type='button';boton.className='btn btn-primary btn-sm';boton.textContent='Guardar';
   boton.setAttribute('aria-label','Guardar estado de '+d.codigo);
   boton.onclick=async()=>{
    if(select.value===d.estado){$('gestion-error').textContent='Elige un estado distinto para '+d.codigo+'.';return;}
    boton.disabled=true;$('gestion-error').textContent='';$('gestion-status').textContent='Guardando cambio de estado…';
    try {
      const r=await api('/api/admin/denuncias/'+d.id+'/estado',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({estado:select.value})});
      $('gestion-status').textContent=r.codigo+': '+r.mensaje;
      await cargarGestion();await cargar();
    }catch(e){$('gestion-error').textContent=e.message;}finally{boton.disabled=false;}
   };
   celdaBoton.append(boton);tr.append(celdaBoton);tbody.append(tr);
  }
  $('gestion-status').textContent=rows.length+' denuncias recientes disponibles para gestión.';
 }catch(e){$('gestion-error').textContent=e.message;$('gestion-status').textContent='No se pudo cargar la gestión.';}
}
$('recargar-denuncias').onclick=()=>{cargarGestion();cargar();};cargarGestion();


// Historial de múltiples denuncias del mismo participante de prueba.
$('historial-demo-form').onsubmit=async e=>{
 e.preventDefault();
 const numero=$('historial-demo-numero').value.trim();
 if(! /^[0-9]{8}$/.test(numero)){$('historial-demo-error').textContent='Introduce un identificador académico de 8 dígitos sin letras ni espacios.';return;}
 $('historial-demo-error').textContent='';
 $('historial-demo-status').textContent='Buscando denuncias de prueba…';
 const cuerpo=$('historial-demo-filas');cuerpo.replaceChildren();
 try {
  const casos=await api('/api/admin/historial/'+encodeURIComponent(numero));
  for(const d of casos){
   const tr=document.createElement('tr');
   for(const valor of [d.codigo,fechaTexto(d.fechaRegistro),d.tipo,d.estado]){
     const td=document.createElement('td');td.textContent=valor;tr.append(td);
   }
   cuerpo.append(tr);
  }
  $('historial-demo-status').textContent=casos.length?casos.length+' denuncia(s) asociada(s) a '+numero+'.':'No se encontraron denuncias para ese identificador de prueba.';
 }catch(err){
  $('historial-demo-error').textContent=err.message;
  $('historial-demo-status').textContent='No fue posible completar la búsqueda.';
 }
};
