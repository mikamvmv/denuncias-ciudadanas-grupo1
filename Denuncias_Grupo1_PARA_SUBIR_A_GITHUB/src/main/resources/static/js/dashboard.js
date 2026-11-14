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


// Panel de búsqueda avanzada: filtros combinables, paginación y vista detallada.
let paginaAvanzada=0,totalPaginasAvanzadas=0,solicitudAvanzada=0;
api('/api/tipos').then(tipos=>{for(const t of tipos)$('buscar-tipo').add(new Option(t,t));})
 .catch(e=>{$('buscar-error').textContent=e.message;});
function celdaTexto(tr,texto){
 const td=document.createElement('td');td.textContent=texto==null?'—':String(texto);tr.append(td);return td;
}
async function cargarBusquedaAvanzada(pagina=0){
 if(!$('busqueda-avanzada').reportValidity())return;
 if($('buscar-desde').value&&$('buscar-hasta').value&&$('buscar-desde').value>$('buscar-hasta').value){
   $('buscar-error').textContent='La fecha inicial no puede superar la fecha final.';return;
 }
 const num=++solicitudAvanzada;
 $('buscar-error').textContent='';$('buscar-estado-texto').textContent='Buscando denuncias…';
 const q=new URLSearchParams({codigo:$('buscar-codigo').value.trim(),dni:$('buscar-dni').value.trim(),
  tipo:$('buscar-tipo').value,estado:$('buscar-estado').value,modalidad:$('buscar-modalidad').value,
  departamento:$('buscar-departamento').value.trim(),distrito:$('buscar-distrito').value.trim(),pagina:String(pagina)});
 if($('buscar-desde').value)q.set('desde',$('buscar-desde').value);
 if($('buscar-hasta').value)q.set('hasta',$('buscar-hasta').value);
 try{
  const r=await api('/api/admin/buscar?'+q);
  if(num!==solicitudAvanzada)return;
  paginaAvanzada=r.pagina;totalPaginasAvanzadas=r.paginas;
  const tbody=$('buscar-resultados');tbody.replaceChildren();
  for(const d of r.filas){
    const tr=document.createElement('tr');
    for(const valor of [d.codigo,fechaTexto(d.fechaRegistro),d.tipo,d.distrito,
      d.modalidad==='ANONIMA'?'Anónima':'Identificada',d.estado])celdaTexto(tr,valor);
    const td=document.createElement('td'),btn=document.createElement('button');
    btn.type='button';btn.className='btn btn-outline-secondary btn-sm';
    btn.textContent='Ver detalles';btn.setAttribute('aria-label','Ver detalles de denuncia '+d.codigo);
    btn.onclick=()=>mostrarDetalleDenuncia(d.id);
    td.append(btn);tr.append(td);tbody.append(tr);
  }
  $('buscar-estado-texto').textContent=r.total+' denuncia(s) encontradas.';
  $('buscar-pagina').textContent='Página '+(r.paginas?pagina+1:0)+' de '+r.paginas;
  $('buscar-previo').disabled=pagina<=0;
  $('buscar-siguiente').disabled=pagina+1>=r.paginas;
 }catch(e){
  if(num!==solicitudAvanzada)return;
  $('buscar-error').textContent=e.message;
  $('buscar-estado-texto').textContent='No se pudo completar la búsqueda.';
  $('buscar-resultados').replaceChildren();
 }
}
$('busqueda-avanzada').onsubmit=e=>{e.preventDefault();cargarBusquedaAvanzada(0);};
$('buscar-limpiar').onclick=()=>{$('busqueda-avanzada').reset();cargarBusquedaAvanzada(0);};
$('buscar-previo').onclick=()=>{if(paginaAvanzada>0)cargarBusquedaAvanzada(paginaAvanzada-1);};
$('buscar-siguiente').onclick=()=>{if(paginaAvanzada+1<totalPaginasAvanzadas)cargarBusquedaAvanzada(paginaAvanzada+1);};
const dialogoDetalle=$('detalle-denuncia');
$('detalle-cerrar').onclick=()=>dialogoDetalle.close();
function filaDetalle(nombre,valor){
 const dt=document.createElement('dt'),dd=document.createElement('dd');
 dt.textContent=nombre;dd.textContent=valor==null||valor===''?'No indicado':String(valor);
 $('detalle-datos').append(dt,dd);
}
async function mostrarDetalleDenuncia(id){
 $('detalle-error').textContent='';$('detalle-datos').replaceChildren();
 $('detalle-historial').replaceChildren();$('detalle-evidencias').replaceChildren();
 filaDetalle('Estado','Cargando detalles…');
 dialogoDetalle.showModal();
 try{
  const d=await api('/api/admin/denuncias/'+id+'/detalle');
  $('detalle-datos').replaceChildren();
  const datos=[
   ['Código de seguimiento',d.codigo],['Modalidad',d.modalidad==='ANONIMA'?'Anónima':'Identificada'],
   ['Subcategoría',d.tipo],['Estado actual',d.estado],
   ['Fecha del incidente',fechaTexto(d.fechaHecho)],['Fecha de registro',fechaTexto(d.fechaRegistro)],
   ['Departamento',d.departamento],['Provincia',d.provincia],['Distrito',d.distrito],
   ['Dirección o referencia',d.direccion],['Relato del incidente',d.descripcion],
   ['Vehículo involucrado',d.vehiculoInvolucrado?'Sí':'No']
  ];
  if(d.latitud!=null&&d.longitud!=null)datos.push(['Coordenadas',d.latitud+', '+d.longitud]);
  if(d.modalidad==='IDENTIFICADA'){
    datos.push(['Nombre del denunciante',d.nombre],['DNI de prueba',d.dni],['Correo',d.correo]);
  }
  for(const [k,v]of datos)filaDetalle(k,v);
  for(const h of d.historial){
   const li=document.createElement('li');
   li.textContent=fechaTexto(h.fecha)+' · '+h.estado+(h.nota?' — '+h.nota:'');
   $('detalle-historial').append(li);
  }
  if(!d.historial.length){
   const li=document.createElement('li');li.textContent='Sin cambios registrados.';$('detalle-historial').append(li);
  }
  for(const a of d.evidencias){
   const li=document.createElement('li');
   li.textContent=a.nombre+' ('+a.tipo+', '+(a.tamano/1024/1024).toFixed(2)+' MB)';
   $('detalle-evidencias').append(li);
  }
  if(!d.evidencias.length){
    const li=document.createElement('li');li.textContent='No se adjuntaron archivos.';$('detalle-evidencias').append(li);
  }
 }catch(e){$('detalle-error').textContent='No se pudieron cargar los detalles: '+e.message;}
}
cargarBusquedaAvanzada();
