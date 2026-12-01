# Google Analytics 4: visitas, usuarios activos y clics

**Flujo:** Registro Ciudadano  
**ID:** `G-XM5NKWSHNC`  
**Sitio:** `https://denuncias-web-production.up.railway.app`

## Corrección del registro de datos

La versión anterior tenía `analytics_storage='denied'` de forma permanente. Eso permite enviar señales sin cookies, pero esas señales no se muestran como visitas/usuarios/eventos normales en Tiempo real. Se corrigió configurando `analytics_storage='granted'` para que GA4 pueda almacenar identificadores analíticos de primera parte y medir sesiones y usuarios activos.

**Publicidad continúa desactivada**: `ad_storage`, `ad_user_data` y `ad_personalization` permanecen en `denied`, además de `allow_google_signals=false` y `allow_ad_personalization_signals=false`.

Esto no modifica la interfaz ni añade avisos, preguntas, botones o gráficos. **Advertencia:** al usar almacenamiento analítico sin un aviso interactivo, el responsable del sitio debe evaluar la base legal aplicable en Perú e informar claramente sobre cookies y tratamiento de datos; esta implementación técnica no sustituye ese cumplimiento.

## Eventos y métricas

- `page_view`: páginas informativas visitadas.
- `ui_click`: clics en enlaces y botones de las páginas informativas, con parámetros generales `click_area`, `click_action`, `click_kind`.
- Usuarios activos y sesiones: métricas calculadas por GA4, no eventos ficticios.

Solo se miden las páginas `/`, `/inicio`, `/acceso`, `/modalidad`. No hay tracking de formularios, identidad, denuncia, confirmación ni administración. No se transfieren nombre, DNI, códigos, valores de campos, descripción de casos o parámetros de URL.

## Comprobación real

1. Asegurarse de que Railway finalizó el despliegue.
2. En una ventana privada del navegador **sin bloqueador de rastreadores**, abrir `https://denuncias-web-production.up.railway.app/inicio` y hacer clic en «Registrar denuncia».
3. En pestaña **Red** de las herramientas de desarrollador buscar `gtag/js?id=G-XM5NKWSHNC` y `collect`. En solicitudes de `collect` confirmar `tid=G-XM5NKWSHNC` y eventos `page_view` y `ui_click`.
4. En la propiedad correcta de Google Analytics > Informes > **Tiempo real**, observar visitas dentro de los últimos 30 minutos.
5. Si sigue sin llegar, comprobar bloqueadores, filtros de tráfico interno/desarrollador y que Google Analytics esté asociado al flujo web correcto.
6. Para usar `click_action`, `click_area` y `click_kind` como dimensiones de informes, registrarlos en **Administrador > Definiciones personalizadas** de GA4.

No se pueden recuperar retroactivamente los eventos que no fueron reportados antes de esta corrección.
