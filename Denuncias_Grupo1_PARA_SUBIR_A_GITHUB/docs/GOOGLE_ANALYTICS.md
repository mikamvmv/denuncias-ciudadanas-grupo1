# Google Analytics 4 y analítica del Frontend

**Guía de referencia:** UPN, COMP1302, Guía de Práctica de Campo N.º 15, secciones 5.1 y 8.1.  
**Flujo web:** Registro Ciudadano  
**ID de medición GA4 verificado en el código:** `G-JTWYR2H9HS`  
**URL:** `https://denuncias-web-production.up.railway.app`

## Qué se implementa

Se utiliza la etiqueta oficial de Google Analytics 4 desde el Frontend. La biblioteca `gtag.js` se carga de forma asíncrona desde `templates/fragmentos/base.html`. La configuración desactiva el envío automático de vistas de página (`send_page_view: false)); el archivo `static/js/analytics.js` envía manualmente los eventos del recorrido ciudadano.

La instrumentación personalizada cubre las rutas `/`, `/inicio`, `/modalidad`, `/identificacion`, `/verificacion-demo`, `/formulario` y `/confirmacion`. No lee ni envía los datos escritos en los formularios.

El fragmento común también genera `ga4_tag_loaded` cuando se carga la etiqueta. Como el fragmento se comparte con distintas vistas, este evento técnico puede aparecer en páginas fuera del recorrido ciudadano; por sí solo no representa una vista ni una interacción del usuario.

## Eventos del Frontend

| Evento | Qué representa | Parámetros no personales |
|---|---|---|
| `page_view` | Visita a una página del recorrido ciudadano | Grupo de página y título genérico |
| `ui_click` | Clic en un botón o enlace | Destino funcional agrupado, zona y tipo de control |
| `navigation` | Navegación entre páginas | Destino agrupado |
| `section_view` | Sección visible al menos 1 segundo | Nombre de sección de lista cerrada |
| `frontend_error` | Error JavaScript o promesa rechazada | Tipo general de error |
| `ga4_tag_loaded` | Carga correcta de la etiqueta de Google | Evento técnico de carga |

GA4 calcula las métricas de usuarios activos, sesiones y tiempo medio de interacción a partir de las visitas y la actividad. No se deben fabricar eventos para simular usuarios activos.

## Envío a la plataforma propia

El archivo `analytics.js` también envía al endpoint propio `POST /api/telemetria` los eventos `page_view`, `ui_click`, `navigation` y `frontend_error`. El receptor valida campos contra listas cerradas antes de almacenarlos en la tabla `evento_telemetria`.

**Limitación actual:** `section_view` se envía a GA4, pero no está incluido en la lista de eventos admitidos por el receptor propio. Por ello no debe afirmarse que el repositorio propio almacena ese evento.

## Privacidad

- No se envían nombres, DNI, correo, teléfonos, placas, valores de campos ni descripciones de denuncias.
- No se envían parámetros de URL ni fragmentos.
- Los nombres de página, secciones, zonas y acciones se seleccionan de listas cerradas.
- El almacenamiento publicitario y las señales de publicidad permanecen desactivados.
- El almacenamiento analítico está habilitado para medir sesiones y usuarios. El responsable debe informar a los visitantes y cumplir la Ley N.º 29733 y las reglas aplicables a cookies y datos personales. Para pruebas de clase, utilizar datos ficticios y autorización de los participantes.

## Verificación de recepción

1. Confirmar que Railway terminó el despliegue de la versión que se va a probar.
2. Abrir una ventana privada sin bloqueadores de rastreo y entrar a `https://denuncias-web-production.up.railway.app/inicio`.
3. Abrir las herramientas del navegador: **Inspeccionar > Red (Network)**. Activar «Preservar registro» y filtrar por `gtag/js` o `collect`.
4. Debe aparecer la carga de `https://www.googletagmanager.com/gtag/js?id=G-JTWYR2H9HS`. Las solicitudes de recopilación deben incluir `tid=G-JTWYR2H9HS` y eventos como `page_view` y `ui_click`.
5. Hacer clic en «Registrar denuncia» desde Inicio. Debe registrarse `ui_click` y `navigation`.
6. Recorrer el formulario de prueba y verificar `section_view` en GA4.
7. En GA4, seleccionar la propiedad «denuncias» y el flujo «Registro Ciudadano». Abrir **Informes > Tiempo real** y revisar la actividad de los últimos 30 minutos.
8. Si Network muestra solicitudes de recopilación correctas pero Tiempo real sigue vacío, revisar que se esté viendo la propiedad/flujo con ese ID, los filtros de tráfico interno/desarrollador y los bloqueadores del navegador. La recepción puede tardar unos minutos.

Para analizar parámetros de clic y navegación en informes personalizados, registrar `click_target`, `click_area`, `click_kind`, `section_name` y `navigation_target` como dimensiones personalizadas de ámbito Evento en **Administrador > Definiciones personalizadas**.

No se recuperan retroactivamente eventos anteriores a la instalación o a una corrección. Si una captura histórica muestra vistas de Dashboard, registrar el rango de fechas y volver a comprobar la versión actual antes de atribuir esas vistas al código vigente: la instrumentación personalizada de `analytics.js` se limita a las rutas ciudadanas.

## Alcance frente a la práctica completa

GA4 es la alternativa Cloud para analítica del navegador descrita en la guía. No sustituye los registros del servidor web, Backend ni SGBD. La guía también solicita una alternativa propia con API receptora, repositorio normalizado (CSV/JSONL o base de datos), procesamiento y dashboard. Esos componentes deben implementarse y evidenciarse por separado; no se deben presentar los eventos de GA4 como si fueran registros de las cuatro fuentes.
