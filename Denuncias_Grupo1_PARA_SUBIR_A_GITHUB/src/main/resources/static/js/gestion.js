'use strict';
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
      await cargarGestion();await cargarBusquedaAvanzada(paginaAvanzada);
    }catch(e){$('gestion-error').textContent=e.message;}finally{boton.disabled=false;}
   };
   celdaBoton.append(boton);tr.append(celdaBoton);tbody.append(tr);
  }
  $('gestion-status').textContent=rows.length+' denuncias recientes disponibles para gestión.';
 }catch(e){$('gestion-error').textContent=e.message;$('gestion-status').textContent='No se pudo cargar la gestión.';}
}
$('recargar-denuncias').onclick=()=>{cargarGestion();cargarBusquedaAvanzada(paginaAvanzada);};cargarGestion();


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

let graficosFiltro=[];
function dibujarFiltros(stats,total){
 graficosFiltro.forEach(g=>g.destroy());graficosFiltro=[];
 if(!window.Chart)return;
 const opciones=[['chart-filtro-estado',stats.porEstado||{}],['chart-filtro-modalidad',stats.porModalidad||{}],['chart-filtro-distrito',stats.porDistritos||{}]];
 for(const [id,datos]of opciones){
  const labels=Object.keys(datos).map(k=>k==='ANONIMA'?'Anónima':k==='IDENTIFICADA'?'Identificada':k);
  graficosFiltro.push(new Chart($(id),{type:id==='chart-filtro-estado'?'doughnut':'bar',
   data:{labels,datasets:[{label:'Denuncias filtradas',data:Object.values(datos),
     backgroundColor:['#b52432','#0b3b60','#9a6214','#456b52','#755094','#687078'],
     borderColor:'#fff',borderWidth:2}]},
   options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{display:id==='chart-filtro-estado',position:'bottom'}},
    ...(id==='chart-filtro-estado'?{}:{scales:{y:{beginAtZero:true,ticks:{precision:0}}}})}}));
 }
 $('estadisticas-filtro-texto').textContent='Gráficos basados en las '+total+' denuncias que cumplen los filtros, no solo en la página visible.';
}

let paginaAvanzada=0,totalPaginasAvanzadas=0,solicitudAvanzada=0;
let catalogoAdministrativo=[];
function llenarFiltroBusqueda(id,opciones,etiqueta='Todos'){
 const s=$(id);s.replaceChildren(new Option(etiqueta,''));
 for(const x of opciones)s.add(new Option(x,x));
}
function actualizarSubBusqueda(){
 const c=catalogoAdministrativo.find(x=>x.nombre===$('buscar-categoria').value);
 llenarFiltroBusqueda('buscar-tipo',(c?.subcategorias||[]).map(s=>s.nombre),'Todas');
 $('buscar-tipo').disabled=!c;actualizarSubSubBusqueda();
}
function actualizarSubSubBusqueda(){
 const c=catalogoAdministrativo.find(x=>x.nombre===$('buscar-categoria').value);
 const sub=c?.subcategorias.find(s=>s.nombre===$('buscar-tipo').value);
 const detalles=sub?.subSubcategorias||[];
 $('buscar-subsub-grupo').hidden=!detalles.length;
 llenarFiltroBusqueda('buscar-subsub',detalles,'Todas');
 $('buscar-subsub').disabled=!detalles.length;
}
$('buscar-categoria').addEventListener('change',()=>{actualizarSubBusqueda();cargarBusquedaAvanzada();});
$('buscar-tipo').addEventListener('change',()=>{actualizarSubSubBusqueda();cargarBusquedaAvanzada();});
$('buscar-subsub').addEventListener('change',()=>cargarBusquedaAvanzada());
api('/api/catalogo-delitos').then(data=>{
 catalogoAdministrativo=data.categorias||[];
 llenarFiltroBusqueda('buscar-categoria',catalogoAdministrativo.map(c=>c.nombre),'Todas');
 actualizarSubBusqueda();
}).catch(e=>{$('buscar-error').textContent=e.message;});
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
  tipo:$('buscar-tipo').value,categoria:$('buscar-categoria').value,subSubcategoria:$('buscar-subsub').value,estado:$('buscar-estado').value,modalidad:$('buscar-modalidad').value,
  departamento:$('buscar-departamento').value.trim(),distrito:$('buscar-distrito').value.trim(),pagina:String(pagina)});
 if($('buscar-desde').value)q.set('desde',$('buscar-desde').value);
 if($('buscar-hasta').value)q.set('hasta',$('buscar-hasta').value);
 try{
  const r=await api('/api/admin/buscar?'+q);
  if(num!==solicitudAvanzada)return;
  paginaAvanzada=r.pagina;totalPaginasAvanzadas=r.paginas;
  const tbody=$('buscar-resultados');tbody.replaceChildren();
  dibujarFiltros(r.estadisticas||{},r.total);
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
$('buscar-limpiar').onclick=()=>{$('busqueda-avanzada').reset();actualizarSubBusqueda();cargarBusquedaAvanzada(0);};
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
   ['Categoría',d.categoria||'Sin categoría (registro anterior)'],['Subcategoría',d.tipo],['Sub-subcategoría',d.subSubcategoria||'No corresponde'],['Estado actual',d.estado],
   ['Fecha del incidente',fechaTexto(d.fechaHecho)],['Fecha de registro',fechaTexto(d.fechaRegistro)],
   ['Departamento',d.departamento],['Provincia',d.provincia],['Distrito',d.distrito],
   ['Dirección o referencia',d.direccion],['Relato del incidente',d.descripcion],
   ['Vehículo involucrado',d.vehiculoInvolucrado?'Sí':'No']
  ];
  if(d.datosVehiculo){datos.push(['Tipo de vehículo',d.datosVehiculo.tipo],['Marca / modelo',d.datosVehiculo.marcaModelo],['Color del vehículo',d.datosVehiculo.color],['Placa',d.datosVehiculo.placa]);}
  if(d.latitud!=null&&d.longitud!=null)datos.push(['Coordenadas agrupadas en el mapa',d.latitud+', '+d.longitud]);
  if(d.modalidad==='IDENTIFICADA'){
    datos.push(['Nombre del denunciante',d.nombre],['Género',d.genero],['Edad',d.edad==null?'No indicada':d.edad+' años'],['DNI de prueba',d.dni],['Correo',d.correo]);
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
   const enlace=document.createElement('a');enlace.href='/api/admin/evidencias/'+encodeURIComponent(a.id);enlace.target='_blank';enlace.rel='noopener';enlace.textContent='Abrir '+a.nombre;
   li.append(enlace,document.createTextNode(' ('+a.tipo+', '+(a.tamano/1024/1024).toFixed(2)+' MB)'));
   $('detalle-evidencias').append(li);
  }
  if(!d.evidencias.length){
    const li=document.createElement('li');li.textContent='No se adjuntaron archivos.';$('detalle-evidencias').append(li);
  }
 }catch(e){$('detalle-error').textContent='No se pudieron cargar los detalles: '+e.message;}
}
cargarBusquedaAvanzada();
