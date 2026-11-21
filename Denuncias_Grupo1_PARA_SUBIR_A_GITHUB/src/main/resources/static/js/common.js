'use strict';
const $=id=>document.getElementById(id);\nif($('cerrar-aviso-accesibilidad'))$('cerrar-aviso-accesibilidad').addEventListener('click',()=>{$('cerrar-aviso-accesibilidad').closest('.access-hint').hidden=true;});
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
function actualizarFacil(){document.body.classList.toggle('easy-reading',facil);$('lectura-facil').textContent=facil?'Activado':'Desactivado';$('lectura-facil').setAttribute('aria-pressed',String(facil));localStorage.setItem('lecturaFacil',facil);document.querySelectorAll('[data-simple]').forEach(el=>{if(!el.dataset.originalText)el.dataset.originalText=el.textContent;el.textContent=facil?el.dataset.simple:el.dataset.originalText;});}
$('lectura-facil').onclick=()=>{facil=!facil;actualizarFacil();};actualizarFacil();
const lupaActual=$('lupa');const ventanaLupa=document.createElement('div');ventanaLupa.className='magnifier-view';ventanaLupa.hidden=true;document.body.append(ventanaLupa);lupaActual.textContent='Desactivada';
lupaActual.onclick=()=>{lupaFlotante=!lupaFlotante;ventanaLupa.hidden=!lupaFlotante;lupaActual.textContent=lupaFlotante?'Activada':'Desactivada';lupaActual.setAttribute('aria-pressed',String(lupaFlotante));if(!lupaFlotante)ventanaLupa.hidden=true;};
document.addEventListener('mousemove',e=>{if(!lupaFlotante||e.target.closest('#accesibilidad,#teclado'))return;const el=e.target.closest('p,label,button,a,th,td,li,h1,h2,h3,span,input,select,textarea');ventanaLupa.textContent=el?(el.getAttribute('aria-label')||el.innerText||el.value||el.placeholder||'').trim().slice(0,210):'Mueve el puntero sobre un texto';ventanaLupa.style.left=Math.min(e.clientX+22,window.innerWidth-350)+'px';ventanaLupa.style.top=Math.max(8,Math.min(e.clientY+20,window.innerHeight-130))+'px';});
