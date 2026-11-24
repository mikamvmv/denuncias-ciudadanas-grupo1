'use strict';
(() => {
 function iniciarLupa(){
  const toggle=document.getElementById('lupa');
  if(!toggle)return;
  const dialogo=document.getElementById('accesibilidad');
  const textoEstado=document.getElementById('lupa-ayuda');
  const textoPrueba=document.getElementById('lupa-prueba');
  const visor=document.createElement('div');
  visor.id='visor-lupa';
  visor.className='magnifier-view';
  visor.hidden=true;
  visor.setAttribute('role','status');
  visor.setAttribute('aria-live','off');
  visor.setAttribute('aria-label','Texto ampliado por la lupa');
  document.body.append(visor);

  let activada=false;
  try{activada=localStorage.getItem('lupaFlotante')==='true';}catch(_){}
  function ocultar(){visor.hidden=true;visor.textContent='';}
  function cambiarEstado(){
   toggle.textContent=activada?'Activado':'Desactivado';
   toggle.setAttribute('aria-pressed',String(activada));
   if(textoEstado)textoEstado.textContent=activada
    ?'Lupa activada. Cierra este panel y pasa el cursor sobre cualquier texto. También puedes probarla en el mensaje de abajo.'
    :'Lupa desactivada. Pulsa el botón para ampliar textos al pasar el cursor.';
   if(textoPrueba)textoPrueba.hidden=!activada;
   if(!activada)ocultar();
   document.body.classList.toggle('lupa-activa',activada);
  }
  toggle.addEventListener('click',()=>{
   activada=!activada;
   try{localStorage.setItem('lupaFlotante',String(activada));}catch(_){}
   cambiarEstado();
  });
  cambiarEstado();

  function elementoTexto(target){
   if(!(target instanceof Element))return null;
   if(target.closest('#visor-lupa,#teclado,[hidden],[aria-hidden="true"]'))return null;
   if(target.closest('#accesibilidad')&&!target.closest('#lupa-prueba'))return null;
   if(target.matches('input,textarea,select'))return target;
   return target.closest('h1,h2,h3,h4,h5,h6,p,li,dt,dd,summary,label,legend,button,a,th,td,span,strong,small,blockquote,figcaption');
  }
  function extraerTexto(el){
   if(!el)return '';
   if(el.matches('input,textarea')){
    if(el.type==='password'||el.type==='hidden'||el.type==='file')return '';
    return el.getAttribute('aria-label')||el.placeholder||'';
   }
   if(el.matches('select'))return el.getAttribute('aria-label')||el.selectedOptions?.[0]?.textContent||'';
   return (el.innerText||el.textContent||el.getAttribute('aria-label')||'')
    .replace(/\s+/g,' ').trim().slice(0,350);
  }
  function mover(x,y){
   const w=Math.min(420,window.innerWidth-24);
   visor.style.maxWidth=w+'px';
   let left=x+20;
   if(left+w>window.innerWidth-12)left=Math.max(12,x-w-20);
   visor.style.left=left+'px';
   const height=visor.getBoundingClientRect().height;
   let top=y+20;
   if(top+height>window.innerHeight-12)top=Math.max(12,y-height-20);
   visor.style.top=top+'px';
  }
  function ampliar(target,x,y){
   if(!activada)return ocultar();
   const el=elementoTexto(target),texto=extraerTexto(el);
   if(!texto)return ocultar();
   // When dialog is open, its top layer would otherwise hide a popup attached to body.
   const destino=dialogo?.open&&el?.closest('#accesibilidad')?dialogo:document.body;
   if(visor.parentNode!==destino)destino.append(visor);
   if(visor.textContent!==texto)visor.textContent=texto;
   visor.hidden=false;
   mover(x,y);
  }
  document.addEventListener('pointermove',e=>{
   if(e.pointerType==='touch')return;
   ampliar(e.target,e.clientX,e.clientY);
  },{passive:true});
  document.addEventListener('pointerover',e=>{
   if(e.pointerType==='touch')return;
   ampliar(e.target,e.clientX,e.clientY);
  },{passive:true});
  document.addEventListener('focusin',e=>{
   const element=elementoTexto(e.target);
   if(!element)return;
   const box=element.getBoundingClientRect();
   ampliar(element,Math.min(window.innerWidth-35,box.left+15),Math.min(window.innerHeight-35,box.bottom));
  });
  document.addEventListener('pointerout',e=>{if(!e.relatedTarget)ocultar();});
  document.addEventListener('scroll',ocultar,{capture:true,passive:true});
  window.addEventListener('blur',ocultar);
  window.addEventListener('resize',ocultar);
  dialogo?.addEventListener('close',()=>{ocultar();document.body.append(visor);});
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',iniciarLupa,{once:true});
 else iniciarLupa();
})();