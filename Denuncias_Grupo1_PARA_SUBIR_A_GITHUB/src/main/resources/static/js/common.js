'use strict';
const $=id=>document.getElementById(id);
if($('cerrar-aviso-accesibilidad'))$('cerrar-aviso-accesibilidad').addEventListener('click',()=>{$('cerrar-aviso-accesibilidad').closest('.access-hint').hidden=true;});
async function api(url,options={}){
 const headers=new Headers(options.headers||{});const method=(options.method||'GET').toUpperCase();
 if(!['GET','HEAD'].includes(method))headers.set(document.querySelector('meta[name="_csrf_header"]').content,document.querySelector('meta[name="_csrf"]').content);
 const res=await fetch(url,{...options,headers});let data={};try{data=await res.json();}catch{}
 if(!res.ok)throw new Error(data.mensaje||(res.status===404?'No encontramos el recurso solicitado.':res.status===403?'La sesión expiró. Recargue la página y vuelva a intentarlo.':'No se pudo completar la operación. Revise la conexión e intente nuevamente.'));
 return data;
}
const fechaTexto=v=>v?new Date(v).toLocaleString('es-PE',{dateStyle:'medium',timeStyle:'short'}):'—';
function hablar(texto){if(!('speechSynthesis'in window)){$('aviso-acceso').textContent='El navegador no permite narración. Puede usar su lector de pantalla.';return;}speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(texto);u.lang='es-PE';u.rate=.9;speechSynthesis.speak(u);}
document.querySelectorAll('nav a').forEach(a=>{if(a.getAttribute('href')===location.pathname)a.setAttribute('aria-current','page');});
document.querySelectorAll('[data-close]').forEach(b=>b.addEventListener('click',()=>$ (b.dataset.close).close()));
$('abrir-accesibilidad').onclick=()=>$('accesibilidad').showModal();
let ampliado=localStorage.getItem('ampliado')==='true',contraste=localStorage.getItem('contraste')==='true',atajos=false,narrando=false,ultimoCampo=null;
function apariencia(){document.body.classList.toggle('large-text',ampliado);document.body.classList.toggle('contrast',contraste);$('contraste').textContent=contraste?'Activado':'Abrir';$('contraste').setAttribute('aria-pressed',contraste);}
apariencia();$('contraste').onclick=()=>{contraste=!contraste;localStorage.setItem('contraste',contraste);apariencia();};
$('narrador').onclick=()=>{narrando=!narrando;$('narrador').textContent=narrando?'Activado':'Desactivado';$('narrador').setAttribute('aria-pressed',narrando);if(narrando)hablar($('contenido').innerText);else if('speechSynthesis'in window)speechSynthesis.cancel();};
$('pausar').onclick=()=>window.speechSynthesis?.pause();$('reanudar').onclick=()=>window.speechSynthesis?.resume();$('detener').onclick=()=>{window.speechSynthesis?.cancel();narrando=false;$('narrador').textContent='Desactivado';$('narrador').setAttribute('aria-pressed','false');};
$('teclas').onclick=()=>{atajos=!atajos;$('teclas').textContent=atajos?'Activado':'Desactivado';$('teclas').setAttribute('aria-pressed',atajos);};
document.addEventListener('keydown',e=>{if(atajos&&e.altKey&&['1','2','3'].includes(e.key)){e.preventDefault();location.href={'1':'/inicio','2':'/modalidad','3':'/inicio#ayuda'}[e.key];}if(e.key==='Escape')$('teclado').hidden=true;});
document.addEventListener('focusin',e=>{if(e.target.matches('input:not([type=file]):not([type=checkbox]),textarea'))ultimoCampo=e.target;});
$('abrir-teclado').onclick=()=>{$('accesibilidad').close();$('teclado').hidden=false;};$('cerrar-teclado').onclick=()=>$('teclado').hidden=true;
for(const tecla of [...'1234567890qwertyuiopasdfghjklñzxcvbnm', '@','.','-', 'Espacio','Borrar']){const b=document.createElement('button');b.type='button';b.textContent=tecla;b.addEventListener('mousedown',e=>e.preventDefault());b.onclick=()=>{if(!ultimoCampo||ultimoCampo.readOnly||ultimoCampo.disabled)return;const campo=ultimoCampo;const char=tecla==='Espacio'?' ':tecla;const inicio=campo.selectionStart??campo.value.length,fin=campo.selectionEnd??inicio;campo.value=tecla==='Borrar'?campo.value.slice(0,Math.max(0,inicio-1))+campo.value.slice(fin):campo.value.slice(0,inicio)+char+campo.value.slice(fin);campo.dispatchEvent(new Event('input',{bubbles:true}));campo.focus();};$('teclas-pantalla').append(b);}
$('voz').onclick=()=>{const R=window.SpeechRecognition||window.webkitSpeechRecognition;if(!R){$('aviso-acceso').textContent='El dictado no está disponible en este navegador. Use el teclado en pantalla.';return;}if(!ultimoCampo){$('aviso-acceso').textContent='Primero seleccione el campo de texto donde desea dictar.';return;}const r=new R();r.lang='es-PE';r.onresult=e=>{ultimoCampo.value+=' '+e.results[0][0].transcript;ultimoCampo.dispatchEvent(new Event('input',{bubbles:true}));};r.onerror=()=>{$('aviso-acceso').textContent='No se pudo activar el micrófono. Revise el permiso del navegador.';};r.onend=()=>{$('voz').textContent='Activar dictado';};r.start();$('voz').textContent='Escuchando…';};

// Funciones del nuevo informe: A+/A-, lectura fácil y lupa flotante que sigue al puntero.
let escala=Number(localStorage.getItem('escalaTexto')||1),facil=localStorage.getItem('lecturaFacil')==='true',lupaFlotante=localStorage.getItem('lupaFlotante')==='true';
function actualizarEscala(){document.documentElement.style.fontSize=(16*escala)+'px';localStorage.setItem('escalaTexto',escala);}
actualizarEscala();$('texto-mas').onclick=()=>{escala=Math.min(1.5,+(escala+.1).toFixed(1));actualizarEscala();};$('texto-menos').onclick=()=>{escala=Math.max(.9,+(escala-.1).toFixed(1));actualizarEscala();};
// Traducciones y explicaciones para que el sistema use palabras cotidianas.
const palabrasFaciles={
 "REGISTRO DE IDENTIFICACIÓN":"Escribe tus datos para la prueba",
 "Nombres *":"Tus nombres *",
 "Apellidos *":"Tus apellidos *",
 "DNI *":"Número de DNI *",
 "Correo electrónico (opcional)":"Tu correo (si deseas escribirlo)",
 "Guardar y continuar a la denuncia":"Guardar mis datos y seguir",
 "Generar otro código QR":"Mostrar un código nuevo",
 "Información del denunciante":"Tus datos para esta prueba",
 "Subcategoría *":"¿Qué ocurrió específicamente? *",
 "Departamento *":"¿En qué departamento ocurrió? *",
 "Provincia *":"¿En qué provincia ocurrió? *",
 "Distrito *":"¿En qué distrito ocurrió? *",
 "¿Qué tipo de arma u objeto era? (opcional)":"¿Qué arma u objeto viste? (opcional)",
 "Tipo de vehículo *":"¿Qué vehículo era? *",
 "¿Observaste algún objeto potencialmente peligroso involucrado?":"¿Viste un arma u objeto que pudiera hacer daño?",
 "Detalles complementarios (opcional)":"Más preguntas (puedes dejarlas vacías)",
 "Revisar y registrar denuncia":"Revisar mis respuestas",
 "Confirmar denuncia":"Enviar esta denuncia de prueba",
 "¿Cómo leer estos resultados?":"¿Qué significan estos números?",
 "Datos de la víctima":"Datos de la persona afectada",
 "Datos del denunciado":"Datos de la persona señalada",

 'FORMULARIO DE DENUNCIA':'Formulario para contar lo que pasó',
 'Detalles del incidente':'Información sobre lo que pasó',
 'Detalles del incidente (opcional)':'Más información (opcional)',
 'Ubicación del incidente':'Lugar donde ocurrió',
 'Descripción de los hechos':'Cuenta qué pasó',
 'Evidencias':'Pruebas o archivos que puedes adjuntar',
 'Categoría de denuncia':'Tipo de problema',
 'Subcategoría':'Tipo específico de problema',
 'Sub-subcategoría *':'¿Qué ocurrió con más detalle? *',
 'Fecha del incidente *':'¿Qué día ocurrió? *',
 'Hora aproximada *':'¿A qué hora ocurrió? *',
 'Relato del incidente *':'Cuenta lo que pasó *',
 'Indica cuándo ocurrió el hecho y el tipo de denuncia.':'Elige la fecha, la hora y el tipo de problema.',
 'Explica lo sucedido con tus propias palabras.':'Cuenta con tus propias palabras qué pasó.',
 'Selecciona un punto en el mapa (opcional)':'Marca el lugar en el mapa (opcional)',
 'Usar mi ubicación actual':'Usar el lugar donde estoy ahora',
 'Dirección o referencia *':'Dirección o lugar cercano *',
 'Adjuntar archivos':'Agregar fotos, audios, videos o documentos',
 'Selecciona o arrastra tus archivos':'Elige tus archivos o arrástralos aquí',
 'Denuncias ciudadanas':'Reportes de hechos',
 'Resumen y gráficos':'Resumen con gráficos',
 'Gestión de denuncias':'Revisión de reportes',
 'Total de denuncias':'Cantidad de reportes',
 'Denuncias atendidas':'Reportes ya atendidos',
 'Denuncias pendientes':'Reportes que faltan atender',
 'Tiempo promedio de atención':'Tiempo habitual para atender',
 'Denuncias por tipo':'Reportes según el tipo de problema',
 'Denuncias según estado':'Reportes según su avance',
 'Denuncias por modalidad':'Reportes según cómo se registraron',
 'Distritos con más denuncias':'Lugares con más reportes',
 'Evolución mensual de denuncias':'Reportes registrados cada mes',
 'Periodo: desde':'Desde el día',
 'Periodo: hasta':'Hasta el día',
 'Tipo de denuncia':'Tipo de problema',
 'Aplicar filtros':'Mostrar resultados',
 'Restablecer':'Borrar filtros',
 'Cerrar sesión':'Salir de la cuenta',
 'Información adicional (opcional; solo denuncia identificada)':'Más información (opcional; solo para registro con datos)',
 '¿Hubo un vehículo involucrado?':'¿Se usó algún vehículo?',
 'Características adicionales':'Otros detalles del vehículo',
 'Datos de la víctima':'Información de la persona afectada',
 'Datos del denunciado':'Información de la persona señalada',
 'Prototipo académico. No se envían denuncias reales a las autoridades.':'Este es un proyecto universitario de demostración. No envía reportes reales a la Policía.'
};

const ayudasSimplificadas={
 'Nombres *':'Escribe el nombre que usarás en esta prueba. No se verifica con RENIEC.',
 'Apellidos *':'Escribe tus apellidos para esta demostración.',
 'DNI *':'Escribe ocho números seguidos, sin espacios ni guiones.',
 'Correo electrónico (opcional)':'Si deseas escribir un correo, puedes hacerlo. También puedes dejarlo vacío.',
 'Fecha del incidente *':'Marca en el calendario el día en que ocurrió el hecho.',
 'Hora aproximada *':'Elige hora y minutos. AM es antes del mediodía y PM es después.',
 'Categoría de denuncia *':'Elige el grupo que más se parezca al problema.',
 'Subcategoría *':'Elige qué ocurrió específicamente.',
 'Sub-subcategoría *':'Si aparece esta pregunta, elige la opción que describa mejor lo que ocurrió.',
 'Departamento *':'Primero elige el departamento donde ocurrió el hecho.',
 'Provincia *':'Luego elige la provincia que pertenece a ese departamento.',
 'Distrito *':'Por último elige un distrito de esa provincia.',
 'Dirección o referencia *':'Escribe la calle, avenida o lugar conocido cerca de donde ocurrió.',
 'Relato del incidente *':'Cuenta con tus palabras qué ocurrió. Incluye cuándo y dónde, si lo sabes.',
 'Adjuntar archivos':'Si tienes una foto, video o documento para mostrar, puedes agregarlo. No es obligatorio.',
 'Placa / matrícula':'Si conoces la placa, escribe las letras y números. Si no la conoces, déjalo vacío.',
 'Tipo de vehículo *':'Elige si era carro, mototaxi, moto lineal u otro vehículo.',
 '¿Qué tipo de arma u objeto era? (opcional)':'Elige lo que viste. Si no lo sabes, marca «No sé el tipo».',
 'Datos de la víctima':'Puedes indicar quién fue la persona afectada, si lo deseas.',
 'Datos del denunciado':'Puedes indicar quién habría causado el hecho, si lo sabes.',
 'Periodo: desde':'Elige el primer día que quieres ver en los resultados.',
 'Periodo: hasta':'Elige el último día que quieres ver en los resultados.',
 'Tipo de denuncia':'Puedes ver todos los problemas o solo uno.',
 'Departamento':'Puedes ver todos los departamentos o seleccionar uno.',
 'Provincia':'Para elegir una provincia, primero selecciona su departamento.',
 'Distrito':'Para elegir un distrito, primero selecciona su provincia.'
};
const ayudasSecciones={
 'Detalles del incidente':'Primero indica qué ocurrió y cuándo pasó.',
 'Ubicación del incidente':'Indica dónde ocurrió el hecho. Empieza por el departamento.',
 'Descripción de los hechos':'Explica lo que pasó con tus propias palabras.',
 'Evidencias':'Si tienes imágenes o documentos, puedes adjuntarlos. También puedes continuar sin ellos.',
 'Denuncias ciudadanas':'Aquí aparecen los resultados y puedes elegir qué denuncias quieres ver.',
 'REGISTRO DE IDENTIFICACIÓN':'Tus datos son solo para practicar cómo funciona la página.'
};
function mostrarAyudasSimplificadas(){
 document.querySelectorAll('main label,main h1,main h2').forEach(el=>{
  if(el.closest('.simple-tip'))return;
  const original=el.dataset.ayudaOriginal||el.textContent.trim();
  if(!el.dataset.ayudaOriginal)el.dataset.ayudaOriginal=original;
  const ayuda=el.tagName==='LABEL'?ayudasSimplificadas[original]:ayudasSecciones[original];
  if(!ayuda)return;
  let siguiente=el.nextElementSibling;
  if(!siguiente?.classList.contains('simple-tip')){
   siguiente=document.createElement('p');siguiente.className='simple-tip';
   siguiente.setAttribute('role','note');el.insertAdjacentElement('afterend',siguiente);
  }
  siguiente.textContent=ayuda;siguiente.hidden=!facil;
 });
 document.querySelectorAll('.simple-tip').forEach(p=>p.hidden=!facil);
}

const textosOriginales=new WeakMap();
let avisoLecturaFacil=null;
function traducirTextoFacil(raiz){
 const walker=document.createTreeWalker(raiz,NodeFilter.SHOW_TEXT,{acceptNode:n=>n.parentElement&&!['SCRIPT','STYLE','TEXTAREA','INPUT','OPTION'].includes(n.parentElement.tagName)?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_REJECT});
 let nodo;while((nodo=walker.nextNode())){const original=textosOriginales.get(nodo)??nodo.nodeValue; if(!textosOriginales.has(nodo))textosOriginales.set(nodo,original);const clave=original.trim();if(palabrasFaciles[clave]){const inicio=original.match(/^\\s*/)?.[0]||'',fin=original.match(/\\s*$/)?.[0]||'';nodo.nodeValue=facil?inicio+palabrasFaciles[clave]+fin:original;}}
 raiz.querySelectorAll('input[placeholder],textarea[placeholder],button[aria-label],*[title]').forEach(el=>{for(const attr of ['placeholder','aria-label','title']){if(!el.hasAttribute(attr))continue;const key=attr+'Original';if(!el.dataset[key])el.dataset[key]=el.getAttribute(attr);const original=el.dataset[key];if(palabrasFaciles[original])el.setAttribute(attr,facil?palabrasFaciles[original]:original);}});
}
function actualizarFacil(){
 document.body.classList.toggle('easy-reading',facil);
 $('lectura-facil').textContent=facil?'Activado':'Desactivado';
 $('lectura-facil').setAttribute('aria-pressed',String(facil));
 localStorage.setItem('lecturaFacil',facil);
 mostrarAyudasSimplificadas();
 traducirTextoFacil(document.body);
 document.querySelectorAll('[data-simple]').forEach(el=>{if(!el.dataset.originalText)el.dataset.originalText=el.textContent;el.textContent=facil?el.dataset.simple:el.dataset.originalText;});
 if(facil){
  if(!avisoLecturaFacil){avisoLecturaFacil=document.createElement('aside');avisoLecturaFacil.className='easy-help';avisoLecturaFacil.setAttribute('role','status');avisoLecturaFacil.innerHTML='<strong>Modo simplificado activado</strong><p>En esta página usamos palabras cotidianas. Debajo de las preguntas verás una pequeña explicación de qué hacer.</p>';}
  const main=$('contenido');if(main&&!avisoLecturaFacil.isConnected)main.prepend(avisoLecturaFacil);
 }else if(avisoLecturaFacil?.isConnected)avisoLecturaFacil.remove();
}
$('lectura-facil').onclick=()=>{facil=!facil;actualizarFacil();};actualizarFacil();
const observarLecturaFacil=new MutationObserver(cambios=>{if(!facil)return;for(const cambio of cambios)for(const nodo of cambio.addedNodes)if(nodo.nodeType===Node.ELEMENT_NODE){mostrarAyudasSimplificadas();traducirTextoFacil(nodo);}});
observarLecturaFacil.observe(document.body,{childList:true,subtree:true});
const observarAyudas=new MutationObserver(cambios=>{
 if(!facil)return;
 if(cambios.some(c=>[...c.addedNodes].some(n=>n.nodeType===Node.ELEMENT_NODE&&!n.classList.contains('simple-tip'))))mostrarAyudasSimplificadas();
});
observarAyudas.observe(document.body,{childList:true,subtree:true});
// Lupa accesible: muestra el texto señalado, sin cambiar el zoom de toda la página.
const lupaActual=$('lupa');
const ventanaLupa=document.createElement('div');
ventanaLupa.id='visor-lupa';
ventanaLupa.className='magnifier-view';
ventanaLupa.hidden=true;
ventanaLupa.setAttribute('role','status');
ventanaLupa.setAttribute('aria-live','off');
ventanaLupa.setAttribute('aria-label','Texto ampliado');
document.body.appendChild(ventanaLupa);

function ocultarLupa(){ventanaLupa.hidden=true;ventanaLupa.textContent='';}
function actualizarEstadoLupa(){
 lupaActual.textContent=lupaFlotante?'Activado':'Desactivado';
 lupaActual.setAttribute('aria-pressed',String(lupaFlotante));
 if(!lupaFlotante)ocultarLupa();
}
actualizarEstadoLupa();
lupaActual.addEventListener('click',()=>{
 lupaFlotante=!lupaFlotante;
 localStorage.setItem('lupaFlotante',String(lupaFlotante));
 actualizarEstadoLupa();
});
// No ampliar información privada introducida en campos de usuario.
const etiquetasLupa='h1,h2,h3,h4,h5,h6,p,label,li,summary,th,td,button,a,small,strong,span,legend,dt,dd,blockquote';
function elementoParaLupa(target){
 if(!(target instanceof Element))return null;
 if(target.closest('#accesibilidad,#teclado,#visor-lupa,[hidden],[aria-hidden="true"],script,style'))return null;
 const campo=target.closest('input,textarea,select');
 if(campo){
  if(campo.type==='password'||campo.type==='hidden'||campo.type==='file')return null;
  if(campo.tagName==='INPUT'||campo.tagName==='TEXTAREA'){
   // Se amplían indicaciones, nunca contraseñas ni datos que el usuario esté escribiendo.
   const etiqueta=campo.labels?.[0]||null;
   return etiqueta||campo;
  }
  const etiqueta=campo.labels?.[0];
  return etiqueta||campo;
 }
 return target.closest(etiquetasLupa);
}
function textoParaLupa(el){
 if(!el)return '';
 if(el.matches('input,textarea'))return el.getAttribute('aria-label')||el.placeholder||'';
 if(el.matches('select')){
  return el.getAttribute('aria-label')||el.selectedOptions?.[0]?.textContent||'';
 }
 // innerText evita leer contenido de secciones ocultas, incluso con estructura anidada.
 return (el.innerText||el.textContent||el.getAttribute('aria-label')||'').replace(/\s+/g,' ').trim().slice(0,350);
}
function colocarLupa(x,y){
 const margen=12,separacion=20;
 const ancho=Math.min(420,Math.max(180,window.innerWidth-margen*2));
 ventanaLupa.style.maxWidth=ancho+'px';
 let izq=x+separacion;
 if(izq+ancho>window.innerWidth-margen)izq=Math.max(margen,x-ancho-separacion);
 ventanaLupa.style.left=izq+'px';
 const alto=ventanaLupa.getBoundingClientRect().height;
 let arriba=y+separacion;
 if(arriba+alto>window.innerHeight-margen)arriba=Math.max(margen,y-alto-separacion);
 ventanaLupa.style.top=arriba+'px';
}
function mostrarLupa(target,x,y){
 if(!lupaFlotante){ocultarLupa();return;}
 const elemento=elementoParaLupa(target),texto=textoParaLupa(elemento);
 if(!texto){ocultarLupa();return;}
 // Solo recalcular el contenido cuando cambie, evitando parpadeos al mover el puntero.
 if(ventanaLupa.textContent!==texto)ventanaLupa.textContent=texto;
 ventanaLupa.hidden=false;
 colocarLupa(x,y);
}
document.addEventListener('pointermove',e=>{
 if(e.pointerType==='touch')return;
 mostrarLupa(e.target,e.clientX,e.clientY);
},{passive:true});
document.addEventListener('pointerover',e=>{
 if(e.pointerType==='touch')return;
 mostrarLupa(e.target,e.clientX,e.clientY);
},{passive:true});
document.addEventListener('focusin',e=>{
 if(!lupaFlotante)return;
 const elemento=elementoParaLupa(e.target);
 if(!elemento)return;
 const r=elemento.getBoundingClientRect();
 mostrarLupa(elemento,Math.min(r.left+10,window.innerWidth-30),Math.min(r.bottom,window.innerHeight-30));
});
document.addEventListener('pointerout',e=>{
 if(!e.relatedTarget)ocultarLupa();
});
document.addEventListener('scroll',ocultarLupa,{capture:true,passive:true});
window.addEventListener('blur',ocultarLupa);
window.addEventListener('resize',ocultarLupa);
