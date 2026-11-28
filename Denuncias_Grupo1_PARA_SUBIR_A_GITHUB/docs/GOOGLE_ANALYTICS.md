# Google Analytics 4 (GA4) — integración

- Flujo web: **Registro Ciudadano**
- Dominio: `https://denuncias-web-production.up.railway.app`
- ID de medición: `G-XM5NKWSHNC`
- Contenedor de Google Tag Manager mostrado en la captura: `GTM-MV2XFWVB`

## Implementación
Se usa **gtag.js directamente con el ID de medición GA4**. El contenedor de Tag Manager no se carga por separado, para evitar duplicar pageviews; si más adelante se prefiere GTM, primero hay que configurar una etiqueta GA4 en ese contenedor y sustituir la carga directa.

La biblioteca de Google se añade **únicamente después de que la persona acepta las estadísticas opcionales**. El consentimiento puede restablecerse desde «Preferencias de estadísticas» en el pie de las páginas informativas.

El único evento enviado es `page_view`, con `page_location` reducido al origen y la ruta pública, sin parámetros de URL ni fragmentos. Se desactivan las señales de publicidad.

### Páginas medidas
- `/`
- `/acceso`
- `/inicio`
- `/modalidad`

Las rutas de **formulario, identificación, verificación, confirmación y administración no cargan Analytics**, aunque el JavaScript común exista en la plantilla. Tampoco se envían nombre, DNI, correo, género, edad, contenido del incidente, coordenadas, códigos de seguimiento o claves de sesión.

## Verificar instalación
1. Esperar a que el despliegue de Railway termine y el servicio esté operativo.
2. Abrir `/inicio` en una ventana privada sin bloqueador de anuncios, aceptar las estadísticas y recargar.
3. En Google Analytics > Informes > En tiempo real, comprobar que haya una visita (puede tardar unos minutos).
4. También se puede abrir la pestaña de red del navegador y verificar una solicitud a `gtag/js?id=G-XM5NKWSHNC`, solo después de aceptar.
5. Si Google Analytics muestra «La recogida de datos no está activada», comprobar que el dominio indicado pertenezca al flujo web correcto. La opción «Probar instalación» sirve de diagnóstico, pero puede no detectar etiquetas que requieren consentimiento hasta que se acepte.

**Privacidad:** no utilizar Analytics para medir los datos del formulario o las denuncias. La plataforma es académica; las políticas de privacidad de un despliegue público deben reflejar el uso de cookies y estadísticas.
