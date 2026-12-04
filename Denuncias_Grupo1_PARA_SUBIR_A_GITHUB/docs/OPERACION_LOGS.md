# Registro y consulta de logs

## 1. Access LOG de la aplicación

El filtro `RegistroAccesoFilter` escribe una línea por solicitud en el logger `ACCESS_LOG`. Railway captura la salida estándar del contenedor Spring Boot.

Campos registrados:

- `request_id`: identificador aleatorio de esa solicitud, útil para correlacionar líneas.
- `method`: método HTTP normalizado.
- `route`: etiqueta fija de la ruta; nunca la ruta original.
- `status`: estado HTTP.
- `duration_ms`: duración aproximada de la solicitud.

Ejemplo ilustrativo:

```text
INFO [request_id=...] ACCESS_LOG - event=http_access method=GET route=admin_dashboard status=200 duration_ms=34
```

No se registran dirección IP, query string, URI libre, identificadores de ruta, cookies, sesión, agente de usuario, Referer ni contenido del cuerpo.

## 2. Error LOG de la aplicación

El logger `ERROR_LOG` registra rechazos de validación, estados HTTP y fallos inesperados. Para evitar exposición de información ciudadana, no imprime mensajes de excepción ni valores enviados en formularios. El identificador de solicitud aparece en el patrón de consola para correlacionar el error con su Access LOG.

Los errores internos devuelven un mensaje genérico al navegador. Los detalles de SQL y parámetros no se envían al cliente.

## 3. DB LOG del motor MySQL/MariaDB

La aplicación usa una conexión JDBC compatible con MariaDB y, según la guía de despliegue, Railway proporciona un servicio de base de datos MySQL. Los logs nativos del motor pertenecen al servicio de base de datos, no al contenedor Spring.

Para consultarlos:

1. Abre el proyecto en Railway.
2. Selecciona el servicio de base de datos MySQL.
3. Abre la pestaña **Logs** del servicio.
4. Revisa mensajes de arranque, disponibilidad, conexiones y errores que el proveedor exponga.

La aplicación emite además eventos `DB_LOG` cuando falla la persistencia de telemetría o se detecta una excepción de acceso a datos. Estos son registros de la aplicación, no sustituyen el log nativo del motor.

**No activar el general query log en producción para esta práctica:** puede registrar consultas con datos personales o valores de formularios. Tampoco se registran consultas SQL ni parámetros JDBC en la consola de Spring.

## 4. Panel administrativo

La sección **Actividad técnica del sistema** aparece solo para usuarios con rol ADMIN en `/personal/dashboard`. Consume `GET /api/admin/telemetria/resumen` y presenta:

- eventos totales y del día;
- eventos recibidos desde Frontend y generados por Backend;
- errores agregados de Frontend y API;
- hasta 20 eventos recientes con campos previamente filtrados.

El panel no expone logs sin procesar, direcciones IP, identificadores de personas, rutas dinámicas ni contenido de denuncias. Los logs operativos completos permanecen en Railway.

## 5. Verificación

1. Desplegar la versión desde GitHub.
2. Visitar las páginas públicas y el dashboard.
3. En Railway, abrir los logs del servicio Spring y buscar `event=http_access`.
4. Provocar solo una validación fallida con datos ficticios y comprobar `ERROR_LOG`.
5. Consultar el dashboard con una cuenta ADMIN y verificar el resumen de telemetría.
6. Abrir los logs del servicio MySQL para revisar los mensajes nativos disponibles.

La base de datos puede no exponer todos los tipos de logs administrados por Railway. No afirmar que se tiene acceso a general query log, slow query log o audit log si no aparecen habilitados por el proveedor.
