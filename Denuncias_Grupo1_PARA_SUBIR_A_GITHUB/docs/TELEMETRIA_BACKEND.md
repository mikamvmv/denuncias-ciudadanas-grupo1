# Telemetría propia del Backend

## Alcance

La aplicación dispone de una API receptora propia para guardar métricas técnicas agregadas en MariaDB. Esta alternativa complementa Google Analytics 4; no lo sustituye.

## Eventos del Frontend recibidos por el Backend


- `page_view`: grupo de página visitada.
- `ui_click`: zona y tipo de control, sin texto del botón.
- `navigation`: destino agrupado.
- `frontend_error`: clase general de error, sin mensaje ni stack trace.

Los valores aceptados están limitados a listas cerradas en `EventoTelemetriaDTO`. No se reciben ni almacenan IP, sesión, agente de usuario, URL completa, parámetros de URL, nombres, DNI, correo, teléfono, placas, texto de campos ni descripciones de denuncias.

## Eventos registrados por el Backend

- `denuncia_registrada`: registro ciudadano completado.
- `evidencia_adjuntada`: solicitud con uno o más adjuntos.
- `evidencia_consultada`: consulta de un adjunto desde gestión.
- `estado_actualizado`: cambio de estado en gestión.
- `api_error`: rechazo de una solicitud por validación o formato.

Solo se guarda el nombre agregado del evento, su origen, un recurso predefinido y el resultado general. La escritura de métricas no interrumpe el registro de denuncias si la tabla de telemetría no está disponible.

## Endpoints

- `POST /api/telemetria`: receptor público para los cuatro eventos genéricos del Frontend. La petición utiliza el token CSRF de la página.
- `GET /api/admin/telemetria/resumen`: resumen agregado para ADMIN; requiere iniciar sesión con el rol correspondiente.

## Verificación

1. Desplegar la versión que contiene la tabla `evento_telemetria`.
2. Abrir el sitio y navegar por Inicio y Modalidad; realizar un clic normal.
3. En el navegador, revisar Network y filtrar por `/api/telemetria`. La respuesta esperada es HTTP 202.
4. Iniciar sesión como administrador y consultar `/api/admin/telemetria/resumen`.
5. Comprobar `totalEventos`, `eventosHoy`, `porEvento`, `porOrigen` y `ultimosEventos`.

Las métricas son datos operativos de la aplicación, no estadísticas oficiales de criminalidad. No se generan usuarios únicos ficticios: usuarios activos y sesiones se consultan en GA4.
