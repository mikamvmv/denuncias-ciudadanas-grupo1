# Google Analytics 4 — integración invisible y eventos

**Flujo:** Registro Ciudadano  
**ID de medición:** `G-XM5NKWSHNC`

La integración no introduce banners, formularios, botones ni gráficos nuevos en la interfaz. Se carga automáticamente por la plantilla compartida. Se usa GA4 directamente mediante `gtag.js`; no se carga simultáneamente el contenedor GTM `GTM-MV2XFWVB`.

## Eventos enviados

| Evento | Significado | Parámetros |
|---|---|---|
| `page_view` | Visita a una página informativa | URL reducida al dominio y ruta, sin consultas ni fragmentos |
| `ui_click` | Clic en enlace o botón de página informativa | `click_area` (navigation/content/footer/accessibility/other), `click_action` (acción predefinida), `click_kind` (link/button) |

Las métricas de **usuarios activos**, sesiones y vistas corresponden a los informes nativos de GA4. No se inventan ni calculan usuarios a partir de clics. Como el sitio mantiene Consent Mode con `analytics_storage='denied'` para no activar cookies, algunas métricas sobre usuarios o sesiones pueden ser limitadas o modeladas.

## Alcance y privacidad

Se registra actividad únicamente en `/`, `/inicio`, `/acceso` y `/modalidad`. Los clics para iniciar una denuncia se contabilizan como interacción de navegación **sin hacer seguimiento a lo que se escribe o envía después**.

Las rutas de formulario, identificación, verificación, confirmación y administración no envían eventos. Tampoco se envían nombres, DNI, género, edad, direcciones, coordenadas, contenidos de denuncias, códigos de seguimiento, valores de formularios, textos visibles o parámetros de enlaces.

No existe modificación visual de la aplicación ni consulta al visitante. El operador debe mantener su política de privacidad actualizada con información sobre la medición.

## Comprobación

1. Confirmar que Railway esté en línea con el commit más reciente.
2. Entrar a `https://denuncias-web-production.up.railway.app/inicio` y hacer clic en «Registrar denuncia» u otro enlace.
3. En las herramientas de desarrollador del navegador, pestaña Red, comprobar la carga de `gtag/js?id=G-XM5NKWSHNC` y las solicitudes GA4 (si el navegador no las bloquea).
4. En Google Analytics > Informes > Tiempo real / Eventos, verificar `page_view` y `ui_click`. Los informes pueden tardar en procesar los eventos.
5. Para analizar `click_area`, `click_action` y `click_kind` en informes, registrar cada parámetro como **dimensión personalizada de evento** en GA4 > Administrar > Definiciones personalizadas. Los recuentos básicos de `ui_click` no requieren nuevas dimensiones.

**Limitación de verificación:** la existencia de eventos en código no confirma su recepción en la propiedad de Analytics; requiere inspección del despliegue y del panel de GA4.
