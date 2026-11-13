'use strict';
(async function(){
 try {
   // La confirmación se vincula con la sesión que efectivamente registró el formulario.
   const d=await api('/api/registro-confirmado');
   $('codigo-generado').textContent=d.codigo;
   $('fecha-registro').textContent='Fecha y hora del registro: '+fechaTexto(d.fechaRegistro)+' (Lima)';
   $('confirmation-title').textContent='DENUNCIA REGISTRADA CON ÉXITO';
   $('detalle-registro').hidden=false;
   $('copiar-codigo').onclick=async()=>{
     try{await navigator.clipboard.writeText(d.codigo);$('copy-status').textContent='Código copiado correctamente.';}
     catch(e){$('copy-status').textContent='Selecciona el código y presiona Ctrl + C para copiarlo.';}
   };
 }catch(e){$('confirmation-title').textContent='NO HAY UN REGISTRO CONFIRMADO';$('confirmacion-error').textContent='Para obtener un código de constancia, registra una denuncia desde el formulario.';}
})();
