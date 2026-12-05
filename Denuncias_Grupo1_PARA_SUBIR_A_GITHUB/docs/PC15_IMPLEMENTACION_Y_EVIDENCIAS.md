# Práctica de Campo 15 — implementación y evidencias

**Proyecto:** Plataforma de Registro de Denuncias Ciudadanas — Grupo 1  
**Repositorio:** https://github.com/mikamvmv/denuncias-ciudadanas-grupo1  
**Fecha de revisión:** 05/12/2026  
**Entorno desplegado revisado:** Railway (servicios `denuncias-web` y `MySQL`).

> Este documento distingue entre componentes implementados en el código, evidencias observadas en el despliegue y actividades que todavía deben ejecutarse. No presentar una actividad pendiente como si ya hubiera sido probada.

## 1. Arquitectura y tecnologías verificadas

El repositorio contiene una aplicación Java 17 con Spring Boot 3.5.7, Spring MVC, Thymeleaf, Spring Security, Spring Data JPA y el controlador JDBC de MariaDB. La configuración local predeterminada apunta a MariaDB; el proyecto Railway contiene un servicio denominado MySQL. La URL efectiva de conexión depende de la variable `DB_URL`, por lo que debe registrarse la configuración usada en cada prueba sin publicar credenciales.

El flujo de observabilidad implementado parcialmente es:

1. El navegador genera eventos de interacción.
2. Google Analytics 4 recibe eventos del Frontend.
3. El endpoint propio `POST /api/telemetria` recibe un conjunto limitado de eventos y los almacena en `evento_telemetria`.
4. El Backend registra eventos de operaciones de negocio y rechazos.
5. `RegistroAccesoFilter` genera registros HTTP estructurados.
6. `ErroresController` genera registros de errores controlados.
7. Los registros de la aplicación se consultan en la salida del servicio Spring Boot de Railway.

## 2. Frontend: Google Analytics 4

El código usa el identificador de medición **`G-JTWYR2H9HS`**. La etiqueta se inicializa en el fragmento común `templates/fragmentos/base.html`; la instrumentación personalizada de `static/js/analytics.js` se limita a las rutas ciudadanas.

Eventos instrumentados en GA4:

| Evento | Interpretación |
|---|---|
| `page_view` | Vista de una página del flujo ciudadano. |
| `ui_click` | Clic en un control, identificado por tipo y zona. |
| `navigation` | Navegación agrupada entre secciones. |
| `section_view` | Sección visible durante el umbral definido en el código. |
| `frontend_error` | Error JavaScript o rechazo de promesa, sin enviar el mensaje ni datos del formulario. |
| `user_engagement` | Métrica automática de interacción de GA4. |
| `ga4_tag_loaded` | Confirmación de que la etiqueta de Google se cargó. |

La API propia acepta actualmente `page_view`, `ui_click`, `navigation` y `frontend_error`. El evento `section_view` se envía a GA4, pero no está incluido en la lista aceptada por el receptor propio.

### Evidencia de GA4 enviada por el equipo

Captura del informe panorámico para el periodo **7 de noviembre al 4 de diciembre de 2026**:

- Usuarios activos: **6**.
- Usuarios nuevos: **6**.
- Tiempo medio de interacción: **16 min y 31 s**.
- Número de eventos: **aproximadamente 1,5 mil**.
- Páginas con más vistas: Seleccionar modalidad (80), Formulario de denuncia (74), Inicio (60), Registro confirmado (54), Identificación de demostración (18), Verificación de prueba (14) y Dashboard (7).

Estos valores son una fotografía del periodo seleccionado y pueden cambiar al cambiar el rango de fechas o recibir nuevas visitas. No representan una cantidad permanente de usuarios. La captura muestra 7 vistas de Dashboard; dado que la instrumentación personalizada actual se limita a rutas ciudadanas, ese dato debe tratarse como histórico hasta volver a verificar el comportamiento de la versión desplegada.

## 3. Backend: telemetría propia

Se encuentra implementado:

- `POST /api/telemetria`: receptor de eventos del Frontend.
- `GET /api/admin/telemetria/resumen`: consulta agregada protegida para el rol ADMIN.
- Tabla `evento_telemetria`: almacena nombre del evento, origen, grupo de página o recurso, resultado y fecha.
- Eventos de Backend permitidos: `denuncia_registrada`, `evidencia_adjuntada`, `evidencia_consultada`, `estado_actualizado` y `api_error`.

La lista de valores permitidos evita guardar texto libre, direcciones IP, cookies, sesiones, DNI, nombres, correos, placas, descripciones o contenido de denuncias. La telemetría no debe interrumpir el registro ciudadano si falla su almacenamiento.

**Pendiente de evidencia:** realizar una prueba controlada en la versión desplegada, consultar el endpoint con una sesión ADMIN y guardar una captura de la respuesta agregada. El panel de gestión de denuncias y el panel técnico son conceptos distintos; no mostrar una tabla de eventos crudos en el dashboard operativo de asistentes o gerentes.

## 4. Servidor HTTP: registros de acceso y errores

El proyecto contiene `RegistroAccesoFilter`, un filtro de Spring que registra método HTTP, grupo de ruta, estado y duración. El identificador de solicitud se incluye en el contexto de registro para facilitar la correlación. Las rutas se agrupan para no exponer identificadores dinámicos ni parámetros.

### Evidencia real observada en Railway

En la salida del servicio `denuncias-web`, el 05/12/2026 se observaron líneas como:

```text
ACCESS_LOG - event=http_access method=GET route=static_data status=200 duration_ms=2
ACCESS_LOG - event=http_access method=GET route=api_catalogo status=200 duration_ms=1
ACCESS_LOG - event=http_access method=GET route=api_dashboard status=200 duration_ms=34
ACCESS_LOG - event=http_access method=GET route=admin_gestion status=200 duration_ms=2
ACCESS_LOG - event=http_access method=GET route=api_admin_busqueda status=200 duration_ms=30
```

También se observaron registros del logger `ERROR_LOG`:

```text
ERROR_LOG - event=validation_error category=api outcome=rejected
ERROR_LOG - event=handled_http_status status=404
```

**Interpretación:** los registros de acceso muestran solicitudes HTTP atendidas con estado 200 y duraciones medidas en milisegundos. Los registros de error muestran rechazos de validación y respuestas 404 gestionadas por la aplicación. La muestra demuestra que los mecanismos de registro están activos; no permite calcular por sí sola un promedio global de rendimiento.

**Alcance técnico:** los registros anteriores son logs estructurados de la aplicación Spring Boot capturados por Railway. El filtro de acceso es instrumentación propia y no debe describirse como un archivo Access Log nativo independiente de Tomcat. Si el docente exige específicamente el Access Log nativo del servidor, debe habilitarse y verificarse por separado.

## 5. SGBD: estado de los registros nativos

El esquema incluye la tabla de analítica `evento_telemetria`, pero esta tabla no equivale al log nativo del motor de base de datos. El logger `DB_LOG` de Spring registra fallos de persistencia y errores de acceso a datos; tampoco sustituye al log del SGBD.

**Pendiente:** identificar y documentar el motor y la versión utilizados en el entorno de prueba; consultar la disponibilidad del registro de consultas lentas o de errores; ejecutar una prueba controlada en desarrollo; conservar un extracto del log nativo sin datos sensibles. En Railway no se obtuvo una muestra de log nativo del servicio MySQL durante esta revisión. Si el proveedor no expone ese registro, realizar esta parte en la instancia local MariaDB/XAMPP y documentar expresamente el entorno.

No habilitar indiscriminadamente el registro general de consultas en producción ni copiar consultas que puedan contener datos personales.

## 6. Plataforma propia y dashboard de observabilidad

La recepción y almacenamiento de eventos del Frontend y Backend ya están representados en el código. El proyecto también tiene un dashboard operativo de denuncias con indicadores y gráficos, pero ese panel mide datos de negocio (denuncias, estados y periodos), no constituye por sí solo el dashboard técnico de cuatro fuentes exigido por la PC15.

Para completar la alternativa propia se requiere integrar y procesar registros de:

1. Frontend.
2. Servidor HTTP.
3. Backend.
4. SGBD.

Luego se debe presentar un dashboard técnico separado, con al menos cuatro indicadores y cuatro gráficos. Mantenerlo separado del dashboard operativo para no exponer eventos técnicos crudos a perfiles que no los necesitan.

## 7. Pruebas automatizadas disponibles

El repositorio contiene las clases:

- `RegistroAccesoFilterTest`: comprueba agrupación de rutas y evita exponer identificadores o parámetros.
- `TelemetriaServiceTest`: comprueba registro de eventos permitidos, rechazo de valores no permitidos y resumen de métricas.

La existencia de estos archivos no demuestra que las pruebas hayan pasado en el equipo. Ejecutar `mvnw.cmd test` desde la carpeta del proyecto o correr las pruebas desde Spring Tools; registrar fecha, resultado y captura de la consola.

## 8. Matriz de avance para la entrega

| Requisito | Estado actual | Evidencia que falta |
|---|---|---|
| GA4 Frontend | Implementado; hay captura de métricas | Captura actual de tiempo real y eventos |
| Eventos propios Frontend | Implementado en código | Respuesta HTTP 202 y filas almacenadas |
| Eventos Backend | Implementado en código | Prueba de operación exitosa y validación fallida |
| Access LOG | Log estructurado observado en Railway | Captura del panel de logs; verificar requisito de log nativo |
| Error LOG | Errores controlados observados en Railway | Captura de errores y correlación con solicitud |
| LOG nativo del SGBD | No verificado | Motor/versión y extracto de log nativo |
| Procesamiento de cuatro fuentes | Parcial | Importador/normalizador de registros de servidor y SGBD |
| Dashboard técnico propio | Pendiente de completar | Cuatro indicadores y cuatro gráficos |
| Pruebas P01–P07 | Pendientes de ejecución documentada | Matriz con resultado y captura por prueba |
| Pruebas con usuarios | Pendientes de consolidación | Tres voluntarios, dos tareas por persona, tiempos, errores y éxito |
| Mejoras UX y accesibilidad | Por completar en la matriz PC15 | Dos hallazgos sustentados con evidencia |

## 9. Evidencias que se deben capturar

1. GA4: informe panorámico y reporte de Eventos/Páginas y pantallas.
2. Railway > servicio `denuncias-web` > Logs: líneas `ACCESS_LOG` y `ERROR_LOG`.
3. Backend: respuesta de `POST /api/telemetria` y resumen protegido de telemetría.
4. Base de datos: motor, versión, variables de log y extracto de log nativo de desarrollo.
5. Dashboard técnico propio: indicadores y cuatro gráficos con datos reales.
6. Pruebas: capturas de Network, consola, registros y resultados de P01–P07.
7. Pruebas con usuarios: tabla consolidada sin datos personales.

## 10. Criterio de privacidad

Utilizar datos ficticios o protegidos. No incluir en capturas, archivos de evidencia ni repositorios públicos contraseñas, tokens, DNI, nombres, correos, teléfonos, placas, direcciones exactas ni descripciones de denuncias. Publicar únicamente estadísticas agregadas y extractos previamente depurados.
