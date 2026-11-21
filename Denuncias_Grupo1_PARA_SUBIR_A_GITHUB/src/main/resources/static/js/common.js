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
function apariencia(){document.body.classList.toggle('large-text',ampliado);document.body.classList.toggle('contrast',contraste);$('lupa').textContent=ampliado?'Activado':'Abrir';$('lupa').setAttribute('aria-pressed',ampliado);$('contraste').textContent=contraste?'Activado':'Abrir';$('contraste').setAttribute('aria-pressed',contraste);}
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
let escala=Number(localStorage.getItem('escalaTexto')||1),facil=localStorage.getItem('lecturaFacil')==='true',lupaFlotante=false;
function actualizarEscala(){document.documentElement.style.fontSize=(16*escala)+'px';localStorage.setItem('escalaTexto',escala);}
actualizarEscala();$('texto-mas').onclick=()=>{escala=Math.min(1.5,+(escala+.1).toFixed(1));actualizarEscala();};$('texto-menos').onclick=()=>{escala=Math.max(.9,+(escala-.1).toFixed(1));actualizarEscala();};
// Traducciones y explicaciones para que el sistema use palabras cotidianas.
const palabrasFaciles={
 'FORMULARIO DE DENUNCIA':'Formulario para contar lo que pasó',
 'Detalles del incidente':'Información sobre lo que pasó',
 'Detalles del incidente (opcional)':'Más información (opcional)',
 'Ubicación del incidente':'Lugar donde ocurrió',
 'Descripción de los hechos':'Cuenta qué pasó',
 'Evidencias':'Pruebas o archivos que puedes adjuntar',
 'Categoría de denuncia':'Tipo de problema',
 'Subcategoría':'Tipo específico de problema',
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
 traducirTextoFacil(document.body);
 document.querySelectorAll('[data-simple]').forEach(el=>{if(!el.dataset.originalText)el.dataset.originalText=el.textContent;el.textContent=facil?el.dataset.simple:el.dataset.originalText;});
 if(facil){
  if(!avisoLecturaFacil){avisoLecturaFacil=document.createElement('aside');avisoLecturaFacil.className='easy-help';avisoLecturaFacil.setAttribute('role','status');avisoLecturaFacil.innerHTML='<strong>Lectura fácil activada</strong><p>Usamos palabras más sencillas. Si aparece una palabra que no entiendes, busca la explicación debajo del título o pregunta al personal que te está ayudando.</p>';}
  const main=$('contenido');if(main&&!avisoLecturaFacil.isConnected)main.prepend(avisoLecturaFacil);
 }else if(avisoLecturaFacil?.isConnected)avisoLecturaFacil.remove();
}
$('lectura-facil').onclick=()=>{facil=!facil;actualizarFacil();};actualizarFacil();
const observarLecturaFacil=new MutationObserver(cambios=>{if(!facil)return;for(const cambio of cambios)for(const nodo of cambio.addedNodes)if(nodo.nodeType===Node.ELEMENT_NODE)traducirTextoFacil(nodo);});
observarLecturaFacil.observe(document.body,{childList:true,subtree:true});
const lupaActual=$('lupa');const ventanaLupa=document.createElement('div');ventanaLupa.className='magnifier-view';ventanaLupa.hidden=true;document.body.append(ventanaLupa);lupaActual.textContent='Desactivada';
lupaActual.onclick=()=>{lupaFlotante=!lupaFlotante;ventanaLupa.hidden=!lupaFlotante;lupaActual.textContent=lupaFlotante?'Activada':'Desactivada';lupaActual.setAttribute('aria-pressed',String(lupaFlotante));if(!lupaFlotante)ventanaLupa.hidden=true;};
document.addEventListener('mousemove',e=>{if(!lupaFlotante||e.target.closest('#accesibilidad,#teclado'))return;const el=e.target.closest('p,label,button,a,th,td,li,h1,h2,h3,span,input,select,textarea');ventanaLupa.textContent=el?(el.getAttribute('aria-label')||el.innerText||el.value||el.placeholder||'').trim().slice(0,210):'Mueve el puntero sobre un texto';ventanaLupa.style.left=Math.min(e.clientX+22,window.innerWidth-350)+'px';ventanaLupa.style.top=Math.max(8,Math.min(e.clientY+20,window.innerHeight-130))+'px';});
