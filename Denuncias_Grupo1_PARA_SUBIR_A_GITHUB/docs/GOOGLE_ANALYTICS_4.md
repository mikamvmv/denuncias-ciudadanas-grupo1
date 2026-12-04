# Google Analytics 4 — métricas de uso

La etiqueta GA4 utiliza el ID de medición configurado en `static/js/analytics.js`.
La medición se limita al flujo ciudadano y no envía texto escrito, DNI, nombres,
correo, placas, descripciones, query strings ni contenido de denuncias.

## Eventos enviados

| Evento | Qué mide |
|---|---|
| `page_view` | Visita a cada página ciudadana. |
| `ui_click` | Clic en enlace, botón o desplegable; incluye parámetros de tipo, zona y acción funcional agrupada. |
| `navigation` | Navegación agrupada entre páginas, sin rutas ni parámetros libres. |
| `section_view` | Sección que permaneció al menos 50% visible durante 1 segundo; una vez por carga de página. |
| `frontend_error` | Error JavaScript o promesa no controlada, sin enviar mensajes ni contenido de la excepción. |
| `user_engagement` | Evento automático de GA4 para medir interacción activa. |

Las secciones del formulario se identifican solo por nombres fijos (detalles, ubicación,
descripción, preguntas complementarias y evidencias). No se leen valores de campos.

## Métricas solicitadas por el curso

- **Visitas y páginas más vistas:** `page_view`, informe Páginas y pantallas.
- **Clics:** recuento de `ui_click`; desglosar por `click_target`, `click_area` o `click_kind`.
- **Secciones más vistas:** recuento de `section_view`; desglosar por `section_name`.
- **Tiempo de permanencia/interacción:** métrica automática Average engagement time / Tiempo de interacción medio. GA4 cuenta el tiempo en que la página está en primer plano; no equivale a tener una pestaña abierta sin actividad.
- **Abandono del registro:** crear una exploración de embudo con las páginas `/modalidad`, `/identificacion` o `/formulario`, y `/confirmacion`. Comparar usuarios que llegan a cada paso con los que avanzan.

## Configuración necesaria en la interfaz de GA4

Después de que el sitio envíe eventos, crear estas dimensiones personalizadas para poder desglosar los parámetros:

1. Ir a **Administrar > Visualización de datos > Definiciones personalizadas > Crear dimensión personalizada**.
2. Crear dimensiones de ámbito **Evento**:
   - Nombre: Destino del clic — Parámetro: `click_target`.
   - Nombre: Zona del clic — Parámetro: `click_area`.
   - Nombre: Tipo de control — Parámetro: `click_kind`.
   - Nombre: Sección vista — Parámetro: `section_name`.
   - Nombre: Destino de navegación — Parámetro: `navigation_target`.
3. Guardar. Las dimensiones personalizadas se aplican a los datos desde su creación; no completan retroactivamente los eventos históricos.

## Dónde ver los datos

- **Informes > Tiempo real:** validar visitas y eventos mientras se prueba el sitio.
- **Informes > Interacción > Eventos:** comparar cantidad de eventos.
- **Informes > Interacción > Páginas y pantallas:** comparar vistas, usuarios y tiempo medio de interacción por página.
- **Explorar > Formato libre:** filas `section_name` o `click_target`, valores Recuento de eventos.
- **Explorar > Exploración de embudos:** analizar el avance entre páginas del registro.

Los eventos suelen aparecer en Tiempo real en pocos minutos; los informes estándar pueden tardar hasta 24 horas.

## Comprobación

1. Abrir el sitio publicado en una ventana normal (no solo el editor de GA4).
2. Visitar Inicio, Modalidad y el formulario de demostración.
3. Hacer clic en los botones principales y recorrer las secciones del formulario.
4. Abrir Tiempo real y verificar `page_view`, `ui_click` y `section_view`.
5. Abrir Eventos y Páginas y pantallas más tarde para consultar el histórico.

El panel propio de administración guarda telemetría resumida en la base de datos de la aplicación.
No es el informe de GA4: ambos almacenamientos son independientes.
