'use strict';
if($('denuncia-form')){
 const modalidad=new URLSearchParams(location.search).get('modalidad')==='IDENTIFICADA'?'IDENTIFICADA':'ANONIMA';
 $('modo').textContent=modalidad==='ANONIMA'?'Modalidad: sin identificarme':'Modalidad: identificada · Ciudadano de demostración';
 if(modalidad==='IDENTIFICADA'){
   api('/api/identidad-demo/perfil').then(perfil=>{
     $('nombre-identificado').textContent=perfil.nombre;
     $('documento-identificado').textContent=perfil.documento;
     if($('correo')&&perfil.correo){$('correo').value=perfil.correo;}
     $('perfil-identificado').hidden=false;
     $('modo').textContent='Modalidad identificada (simulada) · '+perfil.nombre;
   }).catch(()=>{
     location.replace('/identificacion');
   });
 }
 const solicitud=crypto.randomUUID(),claveBorradorFechaHora='denuncia-fecha-hora:v1:'+modalidad;let archivos=[],datos=null,enviando=false;
 // Tres niveles dependientes para la clasificación proporcionada.
 let catalogoDelitos=[];
 const descripcionesCategorias={
  'DELITOS CONTRA LA VIDA, EL CUERPO Y LA SALUD':'Hechos que afectan la vida, la integridad física o la salud de una persona.',
  'DELITOS CONTRA EL HONOR':'Hechos que dañan la reputación, el buen nombre o la dignidad de una persona.',
  'DELITOS CONTRA LA FAMILIA':'Hechos que afectan la seguridad, los derechos o las responsabilidades dentro del entorno familiar.',
  'DELITOS CONTRA LA LIBERTAD':'Hechos que limitan la libertad de una persona para decidir, desplazarse, comunicarse o actuar.',
  'DELITOS CONTRA EL PATRIMONIO':'Hechos que afectan bienes, dinero, propiedades o pertenencias de una persona o entidad.',
  'DELITOS CONTRA LA FE PÚBLICA':'Hechos relacionados con falsificar, alterar o usar documentos, monedas o signos oficiales de manera engañosa.',
  'DELITOS CONTRA LA SEGURIDAD PÚBLICA':'Hechos que pueden poner en riesgo a varias personas, el transporte, los servicios o la tranquilidad pública.',
  'DELITOS CONTRA LA ADMINISTRACIÓN PÚBLICA':'Hechos relacionados con el uso indebido del cargo o de los recursos de una entidad pública.',
  'DELITOS CONTRA EL ORDEN ECONÓMICO':'Hechos que afectan el comercio, los impuestos, las finanzas o los derechos de los consumidores.',
  'DELITOS CONTRA EL MEDIO AMBIENTE':'Hechos que dañan el agua, el aire, el suelo, los animales, las plantas o los recursos naturales.',
  'DELITOS CONTRA LA HUMANIDAD Y EL DERECHO INTERNACIONAL':'Hechos de extrema gravedad que afectan a grupos de personas o incumplen normas internacionales.',
  'DELITOS ELECTORALES':'Hechos que alteran o buscan influir ilegalmente en las elecciones y el voto.',
  'DELITOS MILITARES Y POLICIALES':'Hechos relacionados con el incumplimiento de deberes o abusos dentro del ámbito militar o policial.',
  'DELITOS CONTRA LA ADMINISTRACIÓN DE JUSTICIA (complemento)':'Hechos que dificultan una investigación, un proceso judicial o el esclarecimiento de la verdad.',
  'OTROS / NO CLASIFICADOS':'Hechos que aún no encajan en una categoría específica de esta lista.'
 };
 const descripcionesSubcategorias={
  'Homicidio':'Dar muerte a otra persona.',
  'Aborto':'Hechos relacionados con la interrupción del embarazo en circunstancias contempladas por la ley.',
  'Lesiones':'Causar daño físico o afectar la salud de otra persona.',
  'Exposición a peligro':'Poner a una persona en una situación que amenaza su vida o integridad, o no auxiliarla cuando corresponde.',
  'Prácticas indebidas':'Realizar prácticas prohibidas que afectan la integridad o los derechos de las personas.',
  'Injuria':'Ofender o agraviar a una persona afectando su dignidad.',
  'Calumnia':'Atribuir falsamente a alguien la comisión de un delito.',
  'Difamación':'Afirmar o difundir hechos que perjudican la reputación de una persona ante otras.',
  'Violencia familiar':'Ejercer violencia física, psicológica, sexual o económica contra una persona del entorno familiar.',
  'Matrimonios ilegales':'Celebrar o mantener un matrimonio que no está permitido por la ley.',
  'Delitos contra el estado civil':'Alterar o falsear información sobre el nacimiento, identidad o estado civil de una persona.',
  'Atentados contra la patria potestad':'Afectar ilegalmente los derechos y responsabilidades de madres, padres o tutores sobre menores.',
  'Omisión de asistencia familiar':'Incumplir obligaciones legales de apoyo y manutención familiar.',
  'Violación de la libertad personal':'Privar, limitar o presionar ilegalmente la libertad de decisión o movimiento de una persona.',
  'Trata de personas':'Captar, trasladar o retener personas con fines de explotación.',
  'Violación de la libertad sexual':'Afectar la libertad de una persona para decidir sobre su vida sexual.',
  'Violación de la libertad de tránsito':'Impedir o limitar ilegalmente el ingreso, salida o desplazamiento de una persona.',
  'Violación de la libertad de expresión':'Impedir ilegalmente que una persona exprese sus ideas o se reúna.',
  'Violación de la libertad de trabajo':'Obligar a alguien a trabajar o impedir ilegalmente que ejerza su actividad.',
  'Violación de la libertad religiosa':'Impedir o afectar la libertad de una persona para practicar su religión.',
  'Violación de la libertad de comunicación':'Intervenir o acceder sin autorización a comunicaciones privadas.',
  'Hurto':'Tomar un bien ajeno sin permiso y sin emplear violencia o amenaza contra una persona.',
  'Robo':'Apoderarse de un bien ajeno usando violencia o amenazas contra una persona.',
  'Extorsión':'Obligar a alguien, mediante amenazas o presión, a entregar dinero, bienes o realizar algo.',
  'Usurpación':'Ocupar, despojar o interferir ilegalmente en la posesión de un terreno, inmueble o recurso.',
  'Apropiación ilícita':'Quedarse o disponer de un bien ajeno que se recibió con obligación de devolver o entregar.',
  'Estafa y otras defraudaciones':'Engañar a alguien para obtener un beneficio económico o causarle una pérdida.',
  'Daño a la propiedad':'Destruir, deteriorar o perjudicar bienes que pertenecen a otra persona o entidad.',
  'Delitos informáticos patrimoniales':'Usar sistemas o medios digitales para acceder, manipular o afectar bienes, dinero o información con valor.',
  'Falsificación de documentos':'Crear o modificar documentos para que parezcan auténticos cuando no lo son.',
  'Uso de documento falso':'Presentar o utilizar un documento falso como si fuera verdadero.',
  'Falsificación de sellos y timbres':'Imitar o alterar sellos, timbres o marcas oficiales.',
  'Falsedad genérica':'Presentar información falsa de manera que pueda causar perjuicio o engaño.',
  'Falsificación de moneda':'Fabricar o alterar dinero para hacerlo pasar por auténtico.',
  'Delitos contra la propiedad intelectual':'Copiar, usar o comercializar obras, marcas o inventos ajenos sin autorización.',
  'Delitos de peligro común':'Crear riesgos graves para la seguridad de las personas, por ejemplo mediante fuego, explosivos o armas.',
  'Delitos contra la seguridad de los medios de transporte':'Realizar acciones que ponen en peligro vehículos, pasajeros o el tránsito.',
  'Delitos contra la seguridad de los servicios públicos':'Interrumpir o dañar servicios que necesita la población, como agua, electricidad o comunicaciones.',
  'Delitos contra la salud pública':'Realizar actividades que ponen en riesgo la salud de la población.',
  'Delitos contra la tranquilidad pública':'Participar en acciones u organizaciones que alteran gravemente la paz y seguridad de la comunidad.',
  'Cohecho':'Ofrecer, entregar, solicitar o recibir beneficios indebidos relacionados con una función pública.',
  'Peculado':'Apropiarse o usar indebidamente dinero o bienes confiados a un funcionario por su cargo.',
  'Concusión y exacción':'Exigir o cobrar indebidamente dinero o beneficios aprovechando una función pública.',
  'Abuso de autoridad':'Usar un cargo público para actuar fuera de las atribuciones o perjudicar a alguien.',
  'Negligencia y omisión':'No cumplir deberes del cargo o actuar sin el cuidado que corresponde.',
  'Delitos contra la administración de justicia':'Realizar actos que perjudican el trabajo de jueces, fiscales o autoridades de justicia.',
  'Otros':'Otras conductas indebidas vinculadas con el ejercicio de funciones públicas.',
  'Delitos aduaneros':'Ingresar, sacar o comerciar mercancías incumpliendo las reglas aduaneras.',
  'Delitos tributarios':'Evitar o defraudar ilegalmente el pago de impuestos y obligaciones tributarias.',
  'Delitos financieros':'Realizar operaciones ilegales que afectan el sistema financiero o el dinero de otras personas.',
  'Delitos contra los consumidores':'Engañar o perjudicar a compradores mediante productos, precios o publicidad.',
  'Contaminación':'Dañar el ambiente mediante sustancias o residuos que contaminan el agua, aire o suelo.',
  'Delitos contra la flora y fauna':'Dañar, capturar, cazar o comerciar ilegalmente plantas y animales.',
  'Delitos contra los recursos naturales':'Extraer o explotar ilegalmente recursos de la naturaleza.',
  'Delitos contra la humanidad':'Cometer actos graves y sistemáticos que afectan a poblaciones o grupos humanos.',
  'Discriminación':'Tratar injustamente o excluir a una persona por alguna característica personal o grupal.',
  'Delitos contra el derecho internacional':'Realizar actos prohibidos por normas internacionales, incluso fuera del territorio nacional.',
  'Fraude electoral':'Alterar o manipular ilegalmente el desarrollo o resultado de una elección.',
  'Coacción al elector':'Presionar o amenazar a una persona para influir en su voto.',
  'Compra de votos':'Ofrecer o entregar dinero o beneficios a cambio del voto de una persona.',
  'Alteración de actas electorales':'Modificar o falsificar registros oficiales de una elección.',
  'Suplantación de identidad electoral':'Votar o realizar trámites electorales haciéndose pasar por otra persona.',
  'Propaganda ilegal':'Realizar propaganda electoral incumpliendo las prohibiciones o reglas aplicables.',
  'Deserción':'Abandonar sin autorización el servicio o las obligaciones militares.',
  'Ins subordinación':'Desobedecer o resistirse a órdenes legítimas dentro del ámbito militar o policial.',
  'Abuso de autoridad militar':'Usar indebidamente la autoridad o el cargo dentro de una institución militar.',
  'Delitos en acto de servicio':'Cometer una conducta prohibida mientras se cumplen funciones de servicio.',
  'Falso testimonio':'Dar información falsa al declarar como testigo ante una autoridad.',
  'Obstrucción de investigación':'Dificultar o impedir que se investigue un hecho.',
  'Encubrimiento personal':'Ayudar a una persona a evitar la investigación o actuación de la justicia.',
  'Encubrimiento real':'Ocultar, alterar o hacer desaparecer objetos o pruebas relacionados con un hecho.',
  'Omisión de denuncia':'No comunicar a la autoridad un hecho cuando existe obligación legal de hacerlo.',
  'Otro delito no especificado':'Registrar un hecho que no aparece descrito en las demás opciones.',
  'Delito en investigación (por clasificar)':'Registrar un hecho cuya clasificación todavía no se ha determinado.',
  'Hecho no constitutivo de delito (para derivar a otra vía)':'Registrar una situación que podría requerir atención por otra vía y no como delito.'
 };
 function formatearCategoria(nombre){
  const minuscula=String(nombre||'').toLocaleLowerCase('es');
  return minuscula.charAt(0).toLocaleUpperCase('es')+minuscula.slice(1);
 }
 function actualizarDescripcion(id,descripcion){
  const el=$(id);if(!el)return;
  el.textContent=descripcion||'';el.hidden=!descripcion;
 }

 // Selectores personalizados: permiten previsualizar la explicación al recorrer cada opción.
 const selectoresClasificacion={};
 function descripcionDeOpcion(id,valor){
  if(id==='categoria')return descripcionesCategorias[valor]||'Agrupa hechos relacionados con esta categoría.';
  if(id==='tipo')return descripcionesSubcategorias[valor]||'Agrupa hechos relacionados con esta subcategoría.';
  if(id==='sub-subcategoria')return descripcionSubSubcategoria(valor,subcategoriaActual()?.nombre);
  return '';
 }
 function sincronizarSelectorPersonalizado(id){
  const estado=selectoresClasificacion[id];if(!estado)return;
  const select=$(id),opcion=select.selectedOptions[0];
  estado.boton.textContent=opcion?.textContent||'Selecciona una opción';
  estado.boton.disabled=select.disabled;
  estado.lista.replaceChildren();
  [...select.options].filter(o=>o.value!=='').forEach(opcion=>{
   const item=document.createElement('button');
   item.type='button';item.className='classification-option';
   item.textContent=opcion.textContent;item.setAttribute('role','option');
   item.setAttribute('aria-selected',String(opcion.value===select.value));
   const mostrar=()=>{estado.previa.textContent=descripcionDeOpcion(id,opcion.value);estado.previa.hidden=false;};
   item.addEventListener('mouseenter',mostrar);
   item.addEventListener('focus',mostrar);
   item.addEventListener('click',()=>{
    select.value=opcion.value;
    select.dispatchEvent(new Event('change',{bubbles:true}));
    sincronizarSelectorPersonalizado(id);
    estado.panel.hidden=true;estado.boton.setAttribute('aria-expanded','false');estado.boton.focus();
   });
   estado.lista.append(item);
  });
  if(!select.value){estado.previa.textContent='Pasa el cursor o enfoca una opción para conocer de qué trata.';estado.previa.hidden=false;}
  else{estado.previa.textContent=descripcionDeOpcion(id,select.value);estado.previa.hidden=false;}
 }
 function crearSelectorPersonalizado(id){
  const select=$(id);if(!select)return;
  const contenedor=document.createElement('div');contenedor.className='classification-select';
  const boton=document.createElement('button');boton.type='button';boton.className='classification-trigger';
  boton.setAttribute('aria-haspopup','listbox');boton.setAttribute('aria-expanded','false');
  const panel=document.createElement('div');panel.className='classification-panel';panel.hidden=true;
  const lista=document.createElement('div');lista.className='classification-options';lista.setAttribute('role','listbox');
  lista.setAttribute('aria-label',id==='categoria'?'Categorías de denuncia':'Subcategorías de denuncia');
  const previa=document.createElement('div');previa.className='classification-preview';previa.setAttribute('aria-live','polite');
  panel.append(lista,previa);contenedor.append(boton,panel);
  select.parentNode.insertBefore(contenedor,select);contenedor.append(select);
  select.classList.add('classification-native-select');select.tabIndex=-1;select.setAttribute('aria-hidden','true');
  const estado={boton,panel,lista,previa};selectoresClasificacion[id]=estado;
  boton.addEventListener('click',()=>{
   const abrir=panel.hidden;
   Object.entries(selectoresClasificacion).forEach(([otro,e])=>{
    if(otro!==id){e.panel.hidden=true;e.boton.setAttribute('aria-expanded','false');}
   });
   panel.hidden=!abrir;boton.setAttribute('aria-expanded',String(abrir));
   if(abrir){sincronizarSelectorPersonalizado(id);(lista.querySelector('button')||boton).focus();}
  });
  boton.addEventListener('keydown',e=>{
   if(e.key==='ArrowDown'||e.key==='Enter'||e.key===' '){e.preventDefault();if(panel.hidden)boton.click();else (lista.querySelector('button')||boton).focus();}
  });
  panel.addEventListener('keydown',e=>{
   if(e.key==='Escape'){panel.hidden=true;boton.setAttribute('aria-expanded','false');boton.focus();}
  });
  select.addEventListener('change',()=>sincronizarSelectorPersonalizado(id));
  sincronizarSelectorPersonalizado(id);
 }
 document.addEventListener('click',e=>{
  Object.values(selectoresClasificacion).forEach(estado=>{
   if(!estado.panel.parentElement.contains(e.target)){estado.panel.hidden=true;estado.boton.setAttribute('aria-expanded','false');}
  });
 });
 function descripcionSubSubcategoria(nombre,subcategoria){
  const n=String(nombre||'').toLocaleLowerCase('es');
  if(n.includes('arma de fuego'))return 'Indica que en el hecho se utilizó un arma de fuego.';
  if(n.includes('arma blanca'))return 'Indica que se utilizó un objeto cortante o punzante, como un cuchillo o una navaja.';
  if(n.includes('culpos'))return 'Se refiere a un hecho ocurrido por falta de cuidado o negligencia, sin que el resultado haya sido buscado.';
  if(n.includes('doloso'))return 'Se refiere a un hecho realizado intencionalmente.';
  if(n.includes('agravad'))return 'Es una modalidad que incluye circunstancias que hacen que el hecho sea más grave.';
  if(n.includes('simple'))return 'Es la modalidad básica de este hecho, sin las circunstancias adicionales que describen otras opciones.';
  if(n.includes('digital')||n.includes('internet')||n.includes('redes sociales')||n.includes('correo electrónico'))return 'El hecho se realizó o difundió mediante internet, redes sociales, correo u otro medio digital.';
  if(n.includes('no consentido'))return 'Se refiere a una situación realizada sin el consentimiento de la persona afectada.';
  if(n.includes('consentido'))return 'Se refiere a una situación en la que se indicó que existió consentimiento; selecciona esta opción solo si coincide con lo ocurrido.';
  if(n.includes('ilegal')||n.includes('sin licencia')||n.includes('sin autorización'))return 'Describe una acción realizada sin permiso o fuera de lo que permite la ley.';
  if(n.includes('menor de edad'))return 'Se refiere a un hecho en el que la persona afectada es menor de 18 años.';
  if(n.includes('leve'))return 'Describe una afectación de menor intensidad, de acuerdo con la clasificación del hecho.';
  if(n.includes('grave'))return 'Describe una afectación de mayor intensidad o consecuencias importantes.';
  if(n.includes('por violencia familiar'))return 'Indica que el hecho ocurrió dentro de una situación de violencia en el entorno familiar.';
  if(n.includes('familiar'))return 'Indica que el hecho se produjo en el contexto de una relación familiar.';
  if(n.includes('público'))return 'Se refiere a un bien, documento, espacio o servicio de carácter público.';
  if(n.includes('privado'))return 'Se refiere a un bien o documento de propiedad o uso privado.';
  return 'Es una forma específica de '+String(subcategoria||'este hecho').toLocaleLowerCase('es')+'. Selecciona esta opción si el detalle coincide con lo ocurrido.';
 }
 function actualizarDescripciones(){
  const categoria=catalogoDelitos.find(c=>c.nombre===$('categoria').value);
  const subcategoria=categoria?.subcategorias.find(s=>s.nombre===$('tipo').value);
  const detalle=$('sub-subcategoria').value;
  actualizarDescripcion('descripcion-categoria',categoria?descripcionesCategorias[categoria.nombre]||'Agrupa hechos relacionados con esta categoría.': '');
  actualizarDescripcion('descripcion-subcategoria',subcategoria?descripcionesSubcategorias[subcategoria.nombre]||'Agrupa hechos relacionados con esta subcategoría.': '');
  actualizarDescripcion('descripcion-sub-subcategoria',detalle?descripcionSubSubcategoria(detalle,subcategoria?.nombre):'');
 }
 function actualizarCategorias(){
  const s=$('categoria');s.replaceChildren(new Option('Selecciona una categoría',''));
  for(const c of catalogoDelitos)s.add(new Option(formatearCategoria(c.nombre),c.nombre));
  s.disabled=false;sincronizarSelectorPersonalizado('categoria');actualizarSubcategorias();actualizarDescripciones();
 }
 function subcategoriaActual(){
  return catalogoDelitos.find(c=>c.nombre===$('categoria').value)?.subcategorias.find(s=>s.nombre===$('tipo').value);
 }
 function actualizarSubcategorias(){
  const cat=catalogoDelitos.find(c=>c.nombre===$('categoria').value),sel=$('tipo');
  sel.replaceChildren(new Option('Selecciona una subcategoría',''));
  for(const s of (cat?.subcategorias||[]))sel.add(new Option(s.nombre,s.nombre));
  sel.disabled=!cat;sincronizarSelectorPersonalizado('tipo');actualizarSubSubcategorias();
 }
 function actualizarSubSubcategorias(){
  const detalles=subcategoriaActual()?.subSubcategorias||[];
  const grupo=$('grupo-sub-subcategoria'),sel=$('sub-subcategoria');
  grupo.hidden=detalles.length===0;sel.disabled=detalles.length===0;sel.required=detalles.length>0;
  sel.replaceChildren(new Option('Selecciona una sub-subcategoría',''));
  for(const d of detalles)sel.add(new Option(d,d));
  sincronizarSelectorPersonalizado('sub-subcategoria');
 }
 $('categoria').addEventListener('change',()=>{actualizarSubcategorias();actualizarDescripciones();mostrarPreguntasContextuales();});
 $('tipo').addEventListener('change',()=>{actualizarSubSubcategorias();actualizarDescripciones();mostrarPreguntasContextuales();});
 $('sub-subcategoria').addEventListener('change',()=>{actualizarDescripciones();if(requierePreguntaArma()!==Boolean($('extra-objeto')))mostrarPreguntasContextuales();});
 crearSelectorPersonalizado('categoria');
 crearSelectorPersonalizado('tipo');
 crearSelectorPersonalizado('sub-subcategoria');
 fetch('/api/catalogo-delitos',{credentials:'same-origin'}).then(async r=>{
  if(!r.ok)throw new Error('No se pudo cargar el catálogo de delitos.');
  return r.json();
 }).then(data=>{
  catalogoDelitos=data.categorias||[];
  if(catalogoDelitos.length!==15)throw new Error('Catálogo de delitos incompleto.');
  actualizarCategorias();
 }).catch(e=>{
  $('form-error').textContent=e.message;
  $('categoria').disabled=true;$('tipo').disabled=true;
 });
 // Provincia y distrito dependen de la selección anterior; no permiten texto libre.
 const ubicaciones=window.UBICACIONES_DEMO||{};
 function opciones(select,placeholder,valores){select.replaceChildren(new Option(placeholder,''));for(const v of valores)select.add(new Option(v,v));select.disabled=valores.length===0;}
 opciones($('departamento'),'Selecciona un departamento',Object.keys(ubicaciones).sort((a,b)=>a.localeCompare(b,'es')));
 $('departamento').addEventListener('change',()=>{const provincias=Object.keys(ubicaciones[$('departamento').value]||{});opciones($('provincia'),'Selecciona una provincia',provincias.sort((a,b)=>a.localeCompare(b,'es')));opciones($('distrito'),'Primero selecciona una provincia',[]);});
 $('provincia').addEventListener('change',()=>{const distritos=(ubicaciones[$('departamento').value]||{})[$('provincia').value]||[];opciones($('distrito'),'Selecciona un distrito',distritos);});


 $('descripcion').oninput=()=>{$('contador-descripcion').textContent=$('descripcion').value.length;};

 // Las preguntas orientan el relato sin pedir información personal innecesaria.
 // No son obligatorias: solo se almacenan las que se hayan contestado.
 const preguntasPorGrupo={
  patrimonio:[
   {id:'ambiente',label:'¿Dónde ocurrió?',tipo:'select',opciones:['Vivienda o departamento','Local comercial','Vía pública','Transporte público','Otro lugar','No sé']},
   {id:'vivienda',label:'Si ocurrió en una vivienda, ¿qué relación tenías con ella?',tipo:'select',opciones:['Vivienda propia','Vivienda alquilada','Vivienda de familiar o conocido','Otro','No corresponde','Prefiero no responder']},
   {id:'acceso',label:'¿Cómo se encontraba el lugar cuando notaste el hecho?',tipo:'select',opciones:['Abierto','Cerrado','No puedo precisarlo','No corresponde']},
   {id:'bienes',label:'¿Qué tipo de bien resultó afectado?',tipo:'select',opciones:['Celular o equipo electrónico','Dinero o documentos','Vehículo o accesorios','Artículos del hogar','Mercadería','Otro','No sé']},
   {id:'valor',label:'Valor aproximado del bien, si lo conoces',tipo:'text',max:80,placeholder:'Opcional; por ejemplo, monto aproximado en soles'}
  ],
  seguridad:[
   {id:'contexto',label:'¿En qué lugar o contexto ocurrió?',tipo:'select',opciones:['Vía pública','Vivienda','Centro de trabajo o estudios','Transporte','Internet o llamadas','Otro','No sé']},
   {id:'ayuda',label:'¿Se solicitó ayuda en ese momento?',tipo:'select',opciones:['Sí','No','No sé','Prefiero no responder']}
  ],
  familiar:[
   {id:'situacion',label:'¿Dónde ocurrió la situación?',tipo:'select',opciones:['Vivienda','Espacio público','Medios digitales','Otro','Prefiero no responder']},
   {id:'frecuencia',label:'¿Había ocurrido una situación similar anteriormente?',tipo:'select',opciones:['Sí','No','No sé','Prefiero no responder']},
   {id:'apoyo',label:'¿Deseas indicar si buscaste orientación o apoyo?',tipo:'select',opciones:['Sí','No','Prefiero no responder']}
  ],
  digital:[
   {id:'canal',label:'¿Por qué medio ocurrió?',tipo:'select',opciones:['Red social','Mensajería','Correo electrónico','Página web','Llamada telefónica','Aplicación','Otro']},
   {id:'afectacion',label:'¿Qué resultó afectado?',tipo:'select',opciones:['Cuenta digital','Dinero','Datos personales','Dispositivo','Otro','No sé']},
   {id:'evidencia',label:'¿Conservas mensajes o capturas que quieras adjuntar?',tipo:'select',opciones:['Sí','No','No sé']}
  ],
  vial:[
   {id:'participantes',label:'¿Qué medios de transporte participaron?',tipo:'select',opciones:['Automóvil','Motocicleta','Bicicleta','Transporte público','Peatón','Varios','No sé']},
   {id:'afectacion',label:'¿Hubo daños materiales o personas afectadas?',tipo:'select',opciones:['Solo daños materiales','Personas afectadas','Ambos','No lo sé','Prefiero no responder']},
   {id:'contexto',label:'¿En qué tipo de vía ocurrió?',tipo:'select',opciones:['Avenida','Calle','Carretera','Intersección','Otro','No sé']}
  ],
  libertad:[
   {id:'medio',label:'¿En qué contexto ocurrió?',tipo:'select',opciones:['Presencial','Por teléfono','Por internet','Otro','Prefiero no responder']},
   {id:'apoyo',label:'¿Solicitaste apoyo u orientación?',tipo:'select',opciones:['Sí','No','Prefiero no responder']}
  ],
  otros:[
   {id:'lugar',label:'¿En qué entorno ocurrió?',tipo:'select',opciones:['Vivienda','Vía pública','Local comercial','Entorno digital','Otro','No sé']},
   {id:'impacto',label:'¿Qué se vio afectado?',tipo:'select',opciones:['Bienes','Convivencia o tranquilidad','Medio ambiente','Otro','Prefiero no responder']}
  ]
 };
 function categoriaContextual(){
   const categoria=$('categoria').value,sub=$('tipo').value;
   if(!categoria)return null;
   if(categoria.includes('PATRIMONIO'))return sub==='Delitos informáticos patrimoniales'?'digital':'patrimonio';
   if(categoria.includes('FAMILIA'))return 'familiar';
   if(categoria.includes('VIDA, EL CUERPO')||categoria.includes('LIBERTAD')||categoria.includes('SEGURIDAD PÚBLICA'))
    return sub.includes('medios de transporte')?'vial':'seguridad';
   if(sub.includes('informático')||sub.includes('comunicaci'))return 'digital';
   return 'otros';
 }
 function requierePreguntaArma(){
   const categoria=$('categoria').value,sub=$('tipo').value,detalle=$('sub-subcategoria').value;
   if(detalle.toLocaleLowerCase('es').includes('arma'))return true;
   if(categoria.includes('VIDA, EL CUERPO'))return ['Homicidio','Lesiones','Exposición a peligro'].includes(sub);
   if(categoria.includes('FAMILIA'))return sub==='Violencia familiar';
   if(categoria.includes('LIBERTAD'))return ['Violación de la libertad personal','Trata de personas','Violación de la libertad sexual'].includes(sub);
   if(categoria.includes('PATRIMONIO'))return ['Robo','Extorsión','Usurpación'].includes(sub);
   if(categoria.includes('SEGURIDAD PÚBLICA'))return ['Delitos de peligro común','Delitos contra la seguridad de los medios de transporte','Delitos contra la tranquilidad pública'].includes(sub);
   if(categoria.includes('MILITARES Y POLICIALES'))return true;
   if(categoria.includes('HUMANIDAD')&&sub==='Delitos contra la humanidad')return true;
   return false;
 }
 const preguntaArma={id:'objeto',label:'¿Se utilizó, mostró o se amenazó con algún arma u objeto potencialmente peligroso?',tipo:'select',opciones:['No','Arma blanca u objeto punzocortante','Arma de fuego','Otro objeto','No pude identificarlo','Prefiero no responder']};
 function mostrarPreguntasContextuales(){
   const contenedor=$('preguntas-contextuales');
   const grupo=categoriaContextual(),subtipo=$('tipo').value;
   contenedor.replaceChildren();
   if(!grupo){
     $('detalles-contextuales-ayuda').textContent='Selecciona primero una categoría en el paso 1. Estas preguntas son opcionales.';
     return;
   }
   const lista=(preguntasPorGrupo[grupo]||[]).filter(q=>!(q.id==='vivienda'&&grupo==='patrimonio'&&!['Robo','Hurto','Daño a la propiedad'].includes(subtipo)));
   if(requierePreguntaArma()&&!lista.some(q=>q.id==='objeto'))lista.push(preguntaArma);
   $('detalles-contextuales-ayuda').textContent='Preguntas orientativas para '+$('categoria').value.toLowerCase()+(subtipo?' · '+subtipo:'')+'. Puedes dejarlas en blanco o elegir «Prefiero no responder».';
   for(const pregunta of lista){
     const col=document.createElement('div');col.className='col-md-6 contextual-field';
     const label=document.createElement('label'),id='extra-'+pregunta.id;
     label.htmlFor=id;label.textContent=pregunta.label;
     let campo;
     if(pregunta.tipo==='select'){
       campo=document.createElement('select');campo.className='form-select';
       campo.add(new Option('Seleccionar (opcional)',''));
       for(const opcion of pregunta.opciones)campo.add(new Option(opcion,opcion));
     }else{
       campo=document.createElement('input');campo.type='text';campo.className='form-control';
       campo.maxLength=pregunta.max||100;campo.placeholder=pregunta.placeholder||'Escribe aquí si lo sabes';
     }
     campo.id=id;campo.dataset.detalleEtiqueta=pregunta.label;campo.autocomplete='off';
     col.append(label,campo);contenedor.append(col);
     if(pregunta.id==='objeto'){
      const adicional=document.createElement('div');adicional.id='detalle-objeto-peligroso';adicional.className='col-md-6 contextual-field';adicional.hidden=true;
      const titulo=document.createElement('label');titulo.htmlFor='tipo-objeto-peligroso';titulo.textContent='¿Qué tipo de arma u objeto era? (opcional)';
      const lista=document.createElement('select');lista.id='tipo-objeto-peligroso';lista.className='form-select';lista.dataset.detalleEtiqueta='Tipo de arma u objeto peligroso';lista.disabled=true;
      adicional.append(titulo,lista);contenedor.append(adicional);
      campo.addEventListener('change',actualizarDetalleObjeto);actualizarDetalleObjeto();
     }
   }
   $('detalles-contextuales-aviso').textContent='Estas respuestas se incluirán en el resumen antes de confirmar tu denuncia de prueba.';
 }
 const tiposObjetosPeligrosos={
  'Arma de fuego':['Pistola','Revólver','Escopeta','Rifle / fusil','Arma artesanal','Otra arma de fuego','No sé el tipo'],
  'Arma blanca u objeto punzocortante':['Cuchillo','Navaja','Machete','Tijeras','Vidrio roto','Punzón','Cúter / hoja de afeitar','Otro objeto punzocortante','No sé el tipo']
 };
 function actualizarDetalleObjeto(){
  const origen=$('extra-objeto'),contenedor=$('detalle-objeto-peligroso'),destino=$('tipo-objeto-peligroso');
  if(!contenedor||!destino)return;
  const valores=tiposObjetosPeligrosos[origen?.value];
  contenedor.hidden=!valores;destino.disabled=!valores;
  const anterior=destino.value;
  destino.replaceChildren(new Option('Selecciona un tipo (opcional)',''));
  for(const tipo of (valores||[]))destino.add(new Option(tipo,tipo));
  destino.value=valores?.includes(anterior)?anterior:'';
 }
 function recogerDetallesContextuales(){
   return [...document.querySelectorAll('#preguntas-contextuales [data-detalle-etiqueta]')]
     .map(campo=>[campo.dataset.detalleEtiqueta,campo.value.trim()])
     .filter(([etiqueta,valor])=>valor&&valor!=='Prefiero no responder');
 }
 mostrarPreguntasContextuales();

 function alternarVehiculo(){
  const si=document.querySelector('[name="conVehiculo"]:checked')?.value==='SI';
  $('datos-vehiculo').hidden=!si;$('tipoVehiculo').disabled=!si;$('tipoVehiculo').required=si;
  if(!si)$('tipoVehiculo').value='';
 }
 document.querySelectorAll('[name="conVehiculo"]').forEach(r=>r.addEventListener('change',alternarVehiculo));
 alternarVehiculo();
 if(modalidad==='ANONIMA'){$('aviso-modalidad').textContent='Tu denuncia será anónima. Evita escribir datos que permitan identificarte.';$('ayuda-descripcion').textContent='Describe lo sucedido evitando incluir tu nombre o cualquier información que pueda identificarte.';$('informacion-adicional').remove();$('aviso-evidencias').textContent='Comprueba que las fotos o videos no revelen tu identidad si deseas mantener el anonimato.';}else{$('aviso-modalidad').textContent='Has ingresado con una identidad de prueba de ID Perú. Completa los datos del incidente.';}
 // Navegación stepper: una sola sección visible; valida los datos del paso actual.
 let paso=0,mapa=null;const paginas=[...document.querySelectorAll('.wizard-page')];
 function verPaso(n){paso=n;paginas.forEach((pg,i)=>pg.hidden=i!==n);if(n===1&&mapa)requestAnimationFrame(()=>setTimeout(()=>mapa.invalidateSize({pan:false}),120));document.querySelectorAll('[data-step-indicator]').forEach((li,i)=>{li.classList.toggle('active',i===n);li.classList.toggle('completed',i<n);if(i===n)li.setAttribute('aria-current','step');else li.removeAttribute('aria-current');});$('paso-anterior').hidden=n===0;$('paso-siguiente').hidden=n===3;$('terminar-formulario').hidden=n!==3;$('form-error').textContent='';window.scrollTo({top:0,behavior:'instant'});}
 function validarPaso(n){if(n===0&&!catalogoDelitos.length){$('form-error').textContent='No se pudo cargar el catálogo de delitos. Recarga la página para intentarlo otra vez.';return false;}for(const elem of paginas[n].querySelectorAll('input,select,textarea')){if(elem.disabled||elem.hidden||elem.closest('[hidden]'))continue;if(!elem.checkValidity()){elem.reportValidity();elem.focus();return false;}}if(n===0){const t=ahora();if($('fecha').value+'T'+$('hora').value>t.fecha+'T'+t.hora){$('form-error').textContent='La fecha y hora del hecho no pueden ser futuras.';return false;}}if(n===1&&Boolean($('latitud').value)!==Boolean($('longitud').value)){$('form-error').textContent='Completa ambas coordenadas o deja ambas vacías.';return false;}return true;}
 $('paso-anterior').onclick=()=>verPaso(Math.max(0,paso-1));$('paso-siguiente').onclick=()=>{if(validarPaso(paso))verPaso(Math.min(3,paso+1));};verPaso(0);
 
 function ahora(){const parts=new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Lima',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(new Date()).split(' ');return {fecha:parts[0],hora:parts[1]};}
 // La interfaz usa 12 horas (AM/PM); el campo oculto conserva HH:mm para la API.
 for(let h=1;h<=12;h++)$('hora-hora').add(new Option(String(h).padStart(2,'0'),String(h).padStart(2,'0')));
 for(let m=0;m<60;m++)$('hora-minuto').add(new Option(String(m).padStart(2,'0'),String(m).padStart(2,'0')));
 function guardarBorradorFechaHora(){
   try{sessionStorage.setItem(claveBorradorFechaHora,JSON.stringify({
     fecha:$('fecha').value,hora:$('hora-hora').value,
     minuto:$('hora-minuto').value,periodo:$('hora-periodo').value
   }));}catch(_){/* El formulario sigue funcionando si el navegador bloquea el almacenamiento. */}
 }
 function sincronizarHora(guardar=true){
   const h=Number($('hora-hora').value),m=$('hora-minuto').value,periodo=$('hora-periodo').value;
   if(!h||m===''||!periodo){$('hora').value='';}
   else{let h24=h%12;if(periodo==='PM')h24+=12;$('hora').value=String(h24).padStart(2,'0')+':'+m;}
   if(guardar)guardarBorradorFechaHora();
 }
 function establecerHora24(hora24){
   const partes=/^(\d{2}):(\d{2})$/.exec(hora24||'');
   if(!partes)return;
   const h24=Number(partes[1]),m=partes[2];
   if(h24<0||h24>23||Number(m)>59)return;
   $('hora-hora').value=String((h24%12)||12).padStart(2,'0');
   $('hora-minuto').value=m;
   $('hora-periodo').value=h24<12?'AM':'PM';
   sincronizarHora();
 }
 function restaurarBorradorFechaHora(){
   const limite=ahora().fecha;$('fecha').max=limite;
   try{
     const guardado=JSON.parse(sessionStorage.getItem(claveBorradorFechaHora)||'null');
     if(guardado&&/^\d{4}-\d{2}-\d{2}$/.test(guardado.fecha||'')&&guardado.fecha<=limite)$('fecha').value=guardado.fecha;
     if(guardado&&/^\d{1,2}$/.test(guardado.hora||'')&&Number(guardado.hora)>=1&&Number(guardado.hora)<=12)$('hora-hora').value=String(Number(guardado.hora)).padStart(2,'0');
     if(guardado&&/^\d{2}$/.test(guardado.minuto||'')&&Number(guardado.minuto)<=59)$('hora-minuto').value=guardado.minuto;
     if(guardado&&['AM','PM'].includes(guardado.periodo))$('hora-periodo').value=guardado.periodo;
   }catch(_){}
   sincronizarHora(false);
 }
 restaurarBorradorFechaHora();
 $('fecha').addEventListener('change',guardarBorradorFechaHora);
 ['hora-hora','hora-minuto','hora-periodo'].forEach(id=>$(id).addEventListener('change',()=>sincronizarHora()));
 $('ahora').onclick=()=>{const t=ahora();$('fecha').value=t.fecha;establecerHora24(t.hora);guardarBorradorFechaHora();};
 function mostrarArchivos(){const ul=$('lista-archivos');ul.replaceChildren();archivos.forEach((f,i)=>{const li=document.createElement('li');li.append(document.createTextNode(f.name+' ('+(f.size/1024/1024).toFixed(2)+' MB) '));const b=document.createElement('button');b.type='button';b.textContent='Quitar';b.setAttribute('aria-label','Quitar '+f.name);b.onclick=()=>{archivos.splice(i,1);mostrarArchivos();};li.append(b);ul.append(li);});}
 function agregarArchivos(nuevos){$('form-error').textContent='';const candidatos=[...archivos,...nuevos];if(candidatos.length>8){$('form-error').textContent='Puede adjuntar como máximo 8 archivos.';return;}if(candidatos.some(f=>f.size>25*1024*1024)){$('form-error').textContent='Cada archivo debe pesar como máximo 25 MB.';return;}if(candidatos.some(f=>!f.size||!/\.(jpe?g|png|pdf|mp3|wav|mp4)$/i.test(f.name))){$('form-error').textContent='Seleccione archivos JPG, PNG, PDF, MP3, WAV o MP4 que no estén vacíos.';return;}archivos=candidatos;mostrarArchivos();}
 $('archivos').onchange=e=>{agregarArchivos(e.target.files);e.target.value='';};
 const drop=$('dropzone');drop.ondragover=e=>{e.preventDefault();drop.classList.add('drag');};drop.ondragleave=()=>drop.classList.remove('drag');drop.ondrop=e=>{e.preventDefault();drop.classList.remove('drag');agregarArchivos(e.dataTransfer.files);};
 $('escuchar-formulario').onclick=()=>hablar('Selecciona fecha y hora, luego categoría y subcategoría. Si aparece una tercera lista, elige también la sub-subcategoría. Después indica ubicación, descripción y pruebas.');

 // Ubicación de demostración: el distrito limita dónde se puede colocar el marcador.
 // Nominatim se consulta solo al elegir un distrito o marcar un punto, nunca en autocompletado.
 let limiteDistrito=null,contornoDistrito=null,marcador=null,secuenciaDistrito=0,secuenciaDireccion=0;
 let colaGeocodificacion=Promise.resolve(),ultimaConsulta=0;
 function geocodificar(ruta,parametros){
   const tarea=async()=>{
     const pausa=Math.max(0,1250-(Date.now()-ultimaConsulta));
     if(pausa)await new Promise(res=>setTimeout(res,pausa));
     ultimaConsulta=Date.now();
     const url=new URL('https://nominatim.openstreetmap.org/'+ruta);
     for(const [clave,valor] of Object.entries(parametros))url.searchParams.set(clave,String(valor));
     const respuesta=await fetch(url.toString(),{headers:{'Accept':'application/json'}});
     if(!respuesta.ok)throw Error('Servicio de ubicación no disponible');
     return respuesta.json();
   };
   const resultado=colaGeocodificacion.then(tarea,tarea);
   colaGeocodificacion=resultado.catch(()=>{});
   return resultado;
 }
 function anilloContiene(punto,anillo){
   const x=punto.lng,y=punto.lat;let dentro=false;
   for(let i=0,j=anillo.length-1;i<anillo.length;j=i++){
     const a=anillo[i],b=anillo[j];
     // El borde cuenta como dentro; se evita rechazar puntos justo sobre el límite.
     const dx=b[0]-a[0],dy=b[1]-a[1],t=(dx*(x-a[0])+dy*(y-a[1]))/(dx*dx+dy*dy||1);
     if(t>=0&&t<=1){const px=a[0]+t*dx,py=a[1]+t*dy;if(Math.abs(px-x)<1e-8&&Math.abs(py-y)<1e-8)return true;}
     if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])dentro=!dentro;
   }
   return dentro;
 }
 function poligonoContiene(punto,anillos){
   return anillos.length>0&&anilloContiene(punto,anillos[0])&&!anillos.slice(1).some(anillo=>anilloContiene(punto,anillo));
 }
 function estaDentroDistrito(punto){
   if(!limiteDistrito)return false;
   const g=limiteDistrito;
   if(g.type==='Polygon')return poligonoContiene(punto,g.coordinates);
   if(g.type==='MultiPolygon')return g.coordinates.some(pol=>poligonoContiene(punto,pol));
   return false;
 }
 function limpiarSeleccionMapa(){
   secuenciaDireccion++;
   if(marcador&&mapa){mapa.removeLayer(marcador);marcador=null;}
   $('latitud').value='';$('longitud').value='';
 }
 function reiniciarDistrito(){
   secuenciaDistrito++;limiteDistrito=null;limpiarSeleccionMapa();
   if(contornoDistrito&&mapa){mapa.removeLayer(contornoDistrito);contornoDistrito=null;}
   if(mapa){mapa.setMaxBounds(null);mapa.setMinZoom(1);mapa.setView([-12.12,-77.03],11);}
   $('mapa-ayuda').textContent='Selecciona departamento, provincia y distrito para visualizar la zona permitida.';
 }
 async function buscarDistrito(){
   const departamento=$('departamento').value,provincia=$('provincia').value,distrito=$('distrito').value;
   const solicitud=++secuenciaDistrito;
   limpiarSeleccionMapa();limiteDistrito=null;
   if(contornoDistrito&&mapa){mapa.removeLayer(contornoDistrito);contornoDistrito=null;}
   if(mapa)mapa.setMaxBounds(null);
   if(!departamento||!provincia||!distrito){$('mapa-ayuda').textContent='Selecciona departamento, provincia y distrito para utilizar el mapa.';return;}
   $('mapa-ayuda').textContent='Buscando los límites de '+distrito+'…';
   if(!mapa){$('mapa-ayuda').textContent='El mapa no está disponible. Ingresa la dirección o referencia manualmente.';return;}
   try{
     const nombres=['Distrito de '+distrito+', '+provincia+', '+departamento+', Perú',distrito+', '+provincia+', '+departamento+', Perú'];
     let poligono=null;
     for(const consulta of nombres){
       const resultados=await geocodificar('search',{q:consulta,format:'jsonv2',countrycodes:'pe',addressdetails:'1',polygon_geojson:'1',polygon_threshold:'0.0001',limit:'5','accept-language':'es'});
       if(solicitud!==secuenciaDistrito)return;
       const nombreNormalizado=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
       poligono=resultados.find(r=>{
         const g=r.geojson,a=r.address||{};
         const nombre=nombreNormalizado(r.name||r.display_name.split(',')[0]);
         const objetivo=nombreNormalizado(distrito);
         const coincideNombre=nombre===objetivo||nombre===nombreNormalizado('Distrito de '+distrito);
         const contexto=nombreNormalizado(r.display_name);
         return coincideNombre&&contexto.includes(nombreNormalizado(provincia))&&contexto.includes(nombreNormalizado(departamento))&&g&&['Polygon','MultiPolygon'].includes(g.type);
       });
       if(poligono)break;
     }
     if(solicitud!==secuenciaDistrito)return;
     if(!poligono){$('mapa-ayuda').textContent='No se encontró un límite cartográfico fiable para '+distrito+'. Para evitar seleccionar otro distrito, el mapa no aceptará puntos. Escribe la dirección o referencia manualmente.';return;}
     limiteDistrito=poligono.geojson;
     contornoDistrito=L.geoJSON(limiteDistrito,{style:{color:'#be2434',weight:3,fillColor:'#dc3545',fillOpacity:0.10},interactive:false}).addTo(mapa);
     const bounds=contornoDistrito.getBounds();
     if(bounds.isValid()){
       mapa.setMinZoom(1);
       mapa.setMaxBounds(bounds.pad(.08));
       mapa.fitBounds(bounds,{padding:[18,18],maxZoom:15,animate:false});
       requestAnimationFrame(()=>setTimeout(()=>mapa.invalidateSize({pan:false}),100));
     }
     $('mapa-ayuda').textContent='Mapa centrado en '+distrito+'. Selecciona un punto dentro del área marcada para completar la dirección automáticamente.';
   }catch(error){
     if(solicitud!==secuenciaDistrito)return;
     $('mapa-ayuda').textContent='No se pudieron consultar los límites de '+distrito+'. Ingresa la dirección o referencia manualmente.';
   }
 }
 $('departamento').addEventListener('change',reiniciarDistrito);
 $('provincia').addEventListener('change',reiniciarDistrito);
 $('distrito').addEventListener('change',buscarDistrito);

 // Geolocalización opcional: completa selects y dirección a partir de GPS y geocodificación.
 let indicadorGps=null;
 const normalizarUbicacion=v=>String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
   .replace(/^(distrito|provincia|departamento|region|municipalidad|ciudad) (de |del )?/,'')
   .replace(/[^a-z0-9]/g,'');
 function ubigeoPorDireccion(a){
   const ds=[a.city_district,a.municipality,a.suburb,a.town,a.village,a.city,a.neighbourhood,a.quarter];
   const ps=[a.county,a.state_district,a.province,a.city];
   const rs=[a.state,a.region,a.province];
   const coincide=(candidatos,nombre)=>candidatos.some(v=>v&&normalizarUbicacion(v)===normalizarUbicacion(nombre));
   const encontrados=[];
   for(const [departamento,provincias] of Object.entries(ubicaciones)){
     for(const [provincia,distritos] of Object.entries(provincias)){
       for(const distrito of distritos){
         if(!coincide(ds,distrito))continue;
         let certeza=3;
         if(coincide(ps,provincia))certeza+=5;
         if(coincide(rs,departamento))certeza+=5;
         if(departamento==='Lima'&&provincia==='Lima'&&normalizarUbicacion(a.city)==='lima')certeza+=2;
         encontrados.push({departamento,provincia,distrito,certeza});
       }
     }
   }
   encontrados.sort((a,b)=>b.certeza-a.certeza);
   if(!encontrados.length||(encontrados.length>1&&encontrados[0].certeza===encontrados[1].certeza))return null;
   return encontrados[0];
 }
 function direccionDesdeGps(a){
   const calle=a.road||a.pedestrian||a.residential||a.footway||a.path||a.cycleway||'';
   const principal=[calle,a.house_number].filter(Boolean).join(' ').trim();
   return principal||[a.neighbourhood||a.quarter||'',a.suburb||''].filter(Boolean).join(', ').trim();
 }
 $('usar-ubicacion-actual').onclick=async()=>{
   const boton=$('usar-ubicacion-actual');
   if(!navigator.geolocation){
     $('mapa-ayuda').textContent='Tu navegador no admite el servicio de ubicación. Completa los campos manualmente.';
     return;
   }
   boton.disabled=true;
   $('mapa-ayuda').textContent='Solicitando permiso para obtener tu ubicación…';
   try{
     const posicion=await new Promise((resolve,reject)=>navigator.geolocation.getCurrentPosition(resolve,reject,
       {enableHighAccuracy:true,timeout:18000,maximumAge:0}));
     const lat=posicion.coords.latitude,lng=posicion.coords.longitude;
     if(!Number.isFinite(lat)||!Number.isFinite(lng))throw Error('Coordenadas inválidas');
     const punto=window.L?L.latLng(lat,lng):{lat,lng};
     if(mapa){
       if(indicadorGps)mapa.removeLayer(indicadorGps);
       indicadorGps=L.circle(punto,{radius:Math.max(15,Math.min(posicion.coords.accuracy||50,1000)),
         color:'#146ba6',weight:2,fillColor:'#1682c5',fillOpacity:.12,interactive:false}).addTo(mapa);
       mapa.setMaxBounds(null);
       mapa.setView(punto,16);
       mapa.invalidateSize({pan:false});
     }
     $('mapa-ayuda').textContent='Ubicación detectada. Obteniendo departamento, provincia, distrito y dirección…';
     let respuesta;
     try{
       respuesta=await geocodificar('reverse',{lat,lon:lng,format:'jsonv2',zoom:18,addressdetails:1,'accept-language':'es'});
     }catch(e){
       $('mapa-ayuda').textContent='El GPS detectó tu ubicación, pero no se pudo obtener la dirección. Completa departamento, provincia, distrito y dirección manualmente.';
       return;
     }
     const a=respuesta.address||{};
     const ubi=ubigeoPorDireccion(a),direccion=direccionDesdeGps(a);
     if(ubi){
       $('departamento').value=ubi.departamento;
       $('departamento').dispatchEvent(new Event('change',{bubbles:true}));
       $('provincia').value=ubi.provincia;
       $('provincia').dispatchEvent(new Event('change',{bubbles:true}));
       $('distrito').value=ubi.distrito;
       await buscarDistrito();
     }
     if(direccion){
       $('direccion').value=direccion.slice(0,250);
       $('direccion').dispatchEvent(new Event('input',{bubbles:true}));
     }
     if(ubi&&mapa&&limiteDistrito&&estaDentroDistrito(punto)){
       mapa.fire('click',{latlng:punto});
       mapa.setView(punto,Math.max(16,mapa.getZoom()));
       $('mapa-ayuda').textContent='Se completaron departamento, provincia, distrito y dirección aproximada. Revisa que correspondan al lugar del incidente.';
     }else if(ubi){
       $('mapa-ayuda').textContent='Se completaron departamento, provincia y distrito'+(direccion?', además de una dirección aproximada':'')+'. No se guardaron coordenadas porque no se pudo comprobar el límite cartográfico del distrito. Puedes confirmar o corregir los campos.';
     }else{
       $('mapa-ayuda').textContent=(direccion?'Se completó la dirección aproximada. ':'')+'No se pudo reconocer con seguridad el distrito en el catálogo del proyecto. Selecciona departamento, provincia y distrito manualmente.';
     }
   }catch(error){
     $('mapa-ayuda').textContent=error.code===1?'No autorizaste el acceso a la ubicación. Puedes completar los campos manualmente.':
       error.code===2?'No se pudo obtener la posición. Revisa el GPS y vuelve a intentarlo.':
       error.code===3?'La solicitud de ubicación tardó demasiado. Intenta nuevamente.':
       'No se pudo completar tu ubicación. Escribe la dirección manualmente.';
   }finally{boton.disabled=false;}
 };
 if(window.L){
   mapa=L.map('mapa').setView([-12.12,-77.03],11);
   const tiles=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{attribution:'© OpenStreetMap contributors',maxZoom:19}).addTo(mapa);
   tiles.on('tileerror',()=>{$('mapa-ayuda').textContent='El mapa no cargó completamente; puedes registrar la dirección de forma manual.';});
   mapa.on('click',async e=>{
     if(!limiteDistrito){$('mapa-ayuda').textContent='Primero selecciona un distrito cuyo límite pueda mostrarse en el mapa.';return;}
     if(!estaDentroDistrito(e.latlng)){$('mapa-ayuda').textContent='El punto está fuera de '+$('distrito').value+'. Selecciona un lugar dentro del área delimitada.';return;}
     limpiarSeleccionMapa();
     marcador=L.circleMarker(e.latlng,{radius:8,color:'#b51d2a',fillOpacity:1}).addTo(mapa);
     $('latitud').value=e.latlng.lat.toFixed(6);$('longitud').value=e.latlng.lng.toFixed(6);
     const solicitudDireccion=++secuenciaDireccion,solicitudDistrito=secuenciaDistrito,previo=$('direccion').value;
     $('mapa-ayuda').textContent='Ubicación seleccionada dentro de '+$('distrito').value+'. Buscando dirección…';
     try{
       const respuesta=await geocodificar('reverse',{lat:e.latlng.lat,lon:e.latlng.lng,format:'jsonv2',zoom:'18',addressdetails:'1',layer:'address','accept-language':'es'});
       if(solicitudDireccion!==secuenciaDireccion||solicitudDistrito!==secuenciaDistrito)return;
       const a=respuesta.address||{},calle=a.road||a.pedestrian||a.residential||a.path||a.footway||'';
       const referencia=[calle,a.house_number].filter(Boolean).join(' ');
       if(referencia&&$('direccion').value===previo){
         $('direccion').value=referencia;
         $('direccion').dispatchEvent(new Event('input',{bubbles:true}));
         $('mapa-ayuda').textContent='Dirección completada: '+referencia+'. Puedes editarla o añadir una referencia más precisa.';
       }else if(referencia){
         $('mapa-ayuda').textContent='Punto guardado dentro de '+$('distrito').value+'. Conservamos la dirección que estabas escribiendo.';
       }else{
         $('mapa-ayuda').textContent='Punto guardado en '+$('distrito').value+'. No se encontró una calle exacta; escribe una referencia cercana.';
       }
     }catch(error){
       if(solicitudDireccion!==secuenciaDireccion)return;
       $('mapa-ayuda').textContent='Punto guardado en '+$('distrito').value+'. No fue posible obtener la calle; escribe una dirección o referencia.';
     }
   });
   window.addEventListener('resize',()=>{if(paso===1)mapa.invalidateSize({pan:false});});
 }else{$('mapa').textContent='Mapa no disponible.';$('mapa-ayuda').textContent='Puedes continuar indicando la dirección o referencia del incidente.';}
 $('denuncia-form').onsubmit=e=>{e.preventDefault();$('form-error').textContent='';if(!validarPaso(3))return;const f=Object.fromEntries(new FormData(e.target));const t=ahora();if(f.fecha+'T'+f.hora>t.fecha+'T'+t.hora){$('form-error').textContent='La fecha y hora del hecho no pueden ser futuras.';$('form-error').focus();return;}if(Boolean(f.latitud)!==Boolean(f.longitud)){$('form-error').textContent='Ingrese ambas coordenadas o deje ambas vacías.';return;}const detallesExtra=recogerDetallesContextuales();if(f.tipoVehiculo)detallesExtra.push(['Tipo de vehículo',f.tipoVehiculo]);const complemento=detallesExtra.length?'\n\nDetalles complementarios:\n'+detallesExtra.map(([etiqueta,valor])=>etiqueta+': '+valor).join('\n'):'';if((f.descripcion+complemento).length>4000){$('form-error').textContent='El relato y los detalles complementarios no deben superar 4000 caracteres. Resume el texto o deja algunas respuestas opcionales en blanco.';$('form-error').focus();return;}f.descripcion+=complemento;datos={...f,categoria:$('categoria').value,subSubcategoria:$('sub-subcategoria').disabled?'':$('sub-subcategoria').value,correo:modalidad==='ANONIMA'?'':f.correo,victima:modalidad==='ANONIMA'?'':f.victima,denunciado:modalidad==='ANONIMA'?'':f.denunciado,modalidad,solicitud,fechaHecho:f.fecha+'T'+f.hora+':00',latitud:f.latitud===''?null:Number(f.latitud),longitud:f.longitud===''?null:Number(f.longitud),confirmado:true};const resumen=$('resumen');resumen.replaceChildren();const campos={'Modalidad':modalidad==='ANONIMA'?'Sin identificarme':'Identificada (simulada)','Categoría':$('categoria').value,'Subcategoría':f.tipo,...($('sub-subcategoria').disabled?{}:{'Sub-subcategoría':$('sub-subcategoria').value}),'Fecha y hora del hecho':f.fecha+' '+$('hora-hora').value+':'+$('hora-minuto').value+' '+$('hora-periodo').value,'Departamento':f.departamento,'Provincia':f.provincia,'Distrito':f.distrito,'Dirección':f.direccion,'Coordenadas':f.latitud?f.latitud+', '+f.longitud:'No indicadas','Descripción':f.descripcion,'Vehículo involucrado':f.conVehiculo==='SI'?[f.tipoVehiculo,f.placaVehiculo,f.colorVehiculo,f.marcaModeloVehiculo,f.descripcionVehiculo].filter(Boolean).join(' · ')||'Sí, sin detalles':'No',...(modalidad==='IDENTIFICADA'?{'Víctima':f.victima||'No indicada','Denunciado':f.denunciado||'No indicado'}:{}),'Correo':modalidad==='ANONIMA'?'No solicitado':f.correo||'No indicado','Evidencias':archivos.map(a=>a.name).join('\n')||'Sin archivos'};for(const [k,v]of Object.entries(campos)){const dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=k;dd.textContent=v;resumen.append(dt,dd);}$('confirmar-datos').checked=false;$('submit-error').textContent='';$('revision').showModal();};
 $('enviar').onclick=async()=>{if(enviando)return;if(!$('confirmar-datos').checked){$('submit-error').textContent='Marque la casilla para confirmar que revisó la información.';return;}const form=new FormData();form.append('datos',new Blob([JSON.stringify(datos)],{type:'application/json'}));archivos.forEach(f=>form.append('archivos',f));enviando=true;$('enviar').disabled=true;$('enviar').textContent='Guardando…';$('submit-error').textContent='';try{const r=await api('/api/denuncias',{method:'POST',body:form});sessionStorage.removeItem(claveBorradorFechaHora);location.href='/confirmacion';}catch(e){$('submit-error').textContent=e.message;enviando=false;$('enviar').disabled=false;$('enviar').textContent='Confirmar denuncia';}};
}
