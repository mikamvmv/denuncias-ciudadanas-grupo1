# Google Analytics 4: medición automática y sin aviso emergente

- Flujo web: **Registro Ciudadano**
- ID: `G-XM5NKWSHNC`
- Sitio: `https://denuncias-web-production.up.railway.app`
- El contenedor `GTM-MV2XFWVB` aparece en las capturas, pero no se carga a la vez para evitar duplicar eventos.

El script de GA4 se carga **automáticamente**, sin modal ni botones que soliciten al visitante aceptar o rechazar. Está configurado con **Consent Mode**, con `analytics_storage`, `ad_storage`, `ad_user_data` y `ad_personalization` en `denied`. Eso significa que **no se habilitan cookies de Analytics**; Google puede recibir señales de medición sin cookies y el panel de GA4 puede presentar datos limitados o modelados.

Solo se registra `page_view` de las rutas informativas `/`, `/inicio`, `/acceso` y `/modalidad`. Se utiliza una URL reducida al dominio y ruta, sin consultas, fragmentos ni referentes. No se miden las rutas de denuncia, confirmación, identificación, verificación, ni las páginas administrativas. Tampoco se envían nombres, DNI, correo, edad, género, descripción de hechos, ubicación exacta ni códigos de denuncia.

No presenta aviso interactivo, pero el titular del sitio debe mantener **información transparente sobre medición de visitas** en su política de privacidad y revisar el cumplimiento de la normativa peruana de datos personales antes de poner el sitio a disposición de usuarios reales.

## Prueba
1. Esperar a que Railway indique **Online**.
2. Abrir `https://denuncias-web-production.up.railway.app/inicio`.
3. En la pestaña Red del navegador comprobar `gtag/js?id=G-XM5NKWSHNC` automáticamente, sin pulsar botones.
4. En GA4 ir a Tiempo real o a Tag Assistant para revisar la actividad; con almacenamiento denegado la disponibilidad de resultados puede variar.
5. Verificar que **no** se cargue Analytics al navegar a `/formulario`, `/identificacion` o `/personal/dashboard`.
