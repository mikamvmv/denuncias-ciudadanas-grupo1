'use strict';
if(document.getElementById('identidad-demo-iniciar')){
 const estado=document.getElementById('estado-identidad-demo');
 const qr=document.getElementById('qr-identidad-demo');
 const link=document.getElementById('enlace-identidad-demo');
 const btn=document.getElementById('identidad-demo-iniciar');
 let polling=null,activo=false;
 const mensaje=t=>{estado.textContent=t;};
 async function iniciar(){
   if(polling)clearInterval(polling);
   btn.disabled=true;activo=false;mensaje('Preparando un código temporal de demostración…');
   try{
     const data=await api('/api/identidad-demo/iniciar',{method:'POST'});
     qr.src='/api/identidad-demo/qr?nocache='+Date.now();
     qr.hidden=false;
     link.href=data.url;link.textContent='Abrir confirmación de prueba en este dispositivo';
     link.hidden=false;
     activo=true;
     mensaje('Escanea el QR con tu celular y confirma la identidad ficticia. El código vence en 5 minutos.');
     polling=setInterval(comprobar,2000);
   }catch(e){mensaje('No se pudo iniciar la demostración: '+e.message);}
   finally{btn.disabled=false;btn.textContent='Generar otro código QR';}
 }
 async function comprobar(){
   if(!activo)return;
   try{
     const r=await api('/api/identidad-demo/estado');
     if(r.estado==='CONFIRMADO'){
       activo=false;clearInterval(polling);mensaje('Identidad ficticia confirmada. Abriendo el formulario…');
       location.assign('/formulario?modalidad=IDENTIFICADA');
     }else if(r.estado==='VENCIDO'||r.estado==='INVALIDO'){
       activo=false;clearInterval(polling);qr.hidden=true;
       mensaje('El código ha caducado. Selecciona «Generar otro código QR».');
     }
   }catch(e){mensaje('Se interrumpió la consulta. Comprueba tu conexión y genera otro QR si fuera necesario.');}
 }
 btn.addEventListener('click',iniciar);
 iniciar();
}
if(document.getElementById('confirmar-identidad-demo')){
 const form=document.getElementById('confirmar-identidad-demo');
 const resultado=document.getElementById('resultado-verificacion');
 const token=new URLSearchParams(location.search).get('token');
 if(!token){form.hidden=true;resultado.textContent='Enlace de prueba incompleto. Vuelve a escanear el QR.';}
 form.addEventListener('submit',async e=>{
   e.preventDefault();
   const boton=form.querySelector('button');boton.disabled=true;
   try{
     const respuesta=await api('/api/identidad-demo/confirmar',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({token,nombre:document.getElementById('nombre-demo').value.trim(),apellido:document.getElementById('apellido-demo').value.trim(),identificador:document.getElementById('dni-demo').value.trim(),genero:document.getElementById('genero-demo').value,edad:document.getElementById('edad-demo').value,correo:document.getElementById('correo-demo').value.trim()})});
     // El teléfono solo confirma: los pasos de denuncia se abren en la PC que generó el QR.
     form.hidden=true;
     const aviso=document.getElementById('verificacion-demo-intro');
     if(aviso)aviso.hidden=true;
     const titulo=document.getElementById('titulo-verificacion-demo');
     if(titulo)titulo.textContent='REGISTRO REALIZADO CORRECTAMENTE';
     const tarjeta=document.getElementById('verificacion-demo-explicacion');
     if(tarjeta)tarjeta.hidden=true;
     resultado.textContent='Tus datos de prueba se registraron correctamente. DNI utilizado: '+(respuesta.identificador||'—')+'. Ya puedes volver a la computadora: allí se abrirá automáticamente el formulario para registrar la denuncia.';
     resultado.classList.add('alert','alert-success','mt-4');
     resultado.setAttribute('tabindex','-1');
     resultado.focus();
     const acciones=document.getElementById('verificacion-demo-acciones');
     if(acciones)acciones.hidden=false;
   }catch(error){resultado.textContent=error.message;boton.disabled=false;}
 });
}
