# Google Analytics 4 y analítica del Frontend

**Guía de referencia:** UPN, COMP1302, Guía de Práctica de Campo N.º 15, secciones 5.1 y 8.1.  
**Flujo web:** Registro Ciudadano  
**ID de medición GA4:** `G-XM5NKWSHNC`  
**URL:** `https://denuncias-web-production.up.railway.app`

## Qué se implementa

Se utiliza la etiqueta oficial de Google Analytics 4 desde el Frontend, siguiendo el ejemplo de la página 6 de la guía. La biblioteca `gtag.js` se carga de forma asíncrona y los eventos se envían al identificador de medición indicado.

La instrumentación cubre el recorrido ciudadano: `/`, `/inicio`, `/modalidad`, `/identificacion`, `/verificacion-demo`, `/formulario` y `/confirmacion`. Se registran vistas y acciones genéricas, pero nunca se leen ni envían los datos escritos en los formularios. Se excluyen el inicio de sesión y todas las pantallas de administración.

### Eventos del Frontend

| Evento | Qué representa | Parámetros no personales |
|---|---|---|
| `page_view` | Visita a una página del recorrido ciudadano | ubicación sin query string, título genérico |
| `ui_click` | Clic en un botón o enlace | zona y tipo de control |
| `navigation` | Navegación mediante enlace | destino agrupado |
| `frontend_error` | Error JavaScript o promesa rechazada | tipo general de error |

GA4 calcula las métricas de usuarios activos y sesiones a partir de las visitas y la actividad. No se deben fabricar eventos para simular usuarios activos.

## Privacidad

- No se envían nombres, DNI, correo, teléfonos, placas, valores de campos ni descripciones de denuncias.
- No se envían parámetros de URL ni fragmentos.
- No se recopilan campos ni contenido de las pantallas de identidad, denuncia o confirmación. Se excluyen por completo el inicio de sesión y las pantallas de administración.
- El almacenamiento publicitario y las señales de publicidad permanecen desactivados.
- El almacenamiento analítico está habilitado para que GA4 pueda medir sesiones y usuarios. El responsable debe informar a los visitantes y cumplir la Ley N.º 29733 y las reglas aplicables a cookies y datos personales. Para pruebas de clase, utilizar datos ficticios y autorización de los participantes.

## Verificación de recepción

1. Confirmar que Railway terminó el despliegue de la rama integrada en producción.
2. Abrir una ventana privada sin bloqueadores de rastreo y entrar a `https://denuncias-web-production.up.railway.app/inicio`.
3. Abrir las herramientas del navegador: **Inspeccionar > Red (Network)**. Activar «Preservar registro» y filtrar por `gtag/js` o `collect`.
4. Debe aparecer la carga de `https://www.googletagmanager.com/gtag/js?id=G-XM5NKWSHNC`. Después, las solicitudes de recopilación deben incluir `tid=G-XM5NKWSHNC` y eventos como `page_view` y `ui_click`.
5. Hacer clic en «Registrar denuncia» desde Inicio. Debe registrarse `ui_click` y `navigation`.
6. En GA4, seleccionar la propiedad «denuncias» y el flujo «Registro Ciudadano». Abrir **Informes > Tiempo real** y revisar la actividad de los últimos 30 minutos.
7. Si Network muestra solicitudes de recopilación correctas pero Tiempo real sigue vacío, revisar que se esté viendo la propiedad/flujo con ese ID, los filtros de tráfico interno/desarrollador y los bloqueadores del navegador. La recepción puede tardar unos minutos.
8. Para analizar los parámetros de clic y navegación en informes personalizados, registrar `click_area`, `click_kind` y `navigation_target` como dimensiones personalizadas en **Administrador > Definiciones personalizadas**.

No se recuperan retroactivamente eventos anteriores a la instalación o a una corrección.

## Alcance frente a la práctica completa

GA4 es la alternativa Cloud para analítica del navegador descrita en la guía. Los mismos eventos genéricos del Frontend también se envían al receptor propio `POST /api/telemetria` y se guardan en MariaDB; el Backend añade eventos de operaciones exitosas y errores de validación. El detalle de la API propia está en `docs/TELEMETRIA_BACKEND.md`. Esto no sustituye los registros nativos del servidor (Access LOG y Error LOG) ni el LOG del SGBD. La guía también solicita una alternativa propia con API receptora, repositorio normalizado (CSV/JSONL o base de datos), procesamiento y dashboard. Esos componentes deben implementarse y evidenciarse por separado; no se deben presentar los eventos de GA4 como si fueran registros de las cuatro fuentes.
