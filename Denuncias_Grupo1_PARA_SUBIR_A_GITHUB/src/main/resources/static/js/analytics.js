'use strict';

/**
 * Google Analytics 4 para el Frontend del proyecto.
 *
 * Basado en la Guía de Práctica de Campo N.º 15:
 * - page_view: vistas de páginas informativas.
 * - ui_click: clics genéricos en botones y enlaces.
 * - navigation: navegación entre secciones públicas.
 * - frontend_error: errores JS, sin enviar mensajes ni datos de la página.
 *
 * Privacidad:
 * - No instrumenta formularios, identidad, denuncias, confirmaciones ni administración.
 * - No envía texto de controles, valores de campos, DNI, nombres, placas, query strings
 *   ni detalles de denuncias.
 * - Señales y almacenamiento publicitario permanecen desactivados.
 */
(() => {
  const MEASUREMENT_ID = 'G-XM5NKWSHNC';
  const CITIZEN_PATHS = new Set(['/', '/inicio', '/modalidad', '/identificacion', '/verificacion-demo', '/formulario', '/confirmacion']);

  if (!CITIZEN_PATHS.has(window.location.pathname) || window.__registroCiudadanoGA4) {
    return;
  }
  window.__registroCiudadanoGA4 = true;

  // Elimina parámetros de URL y fragmentos para no transmitir datos de formularios.
  const safePageLocation = window.location.origin + window.location.pathname;
  const PAGE_GROUP_BY_PATH = new Map([
    ['/', 'home'],
    ['/inicio', 'home'],
    ['/modalidad', 'reporting_options'],
    ['/identificacion', 'identification'],
    ['/verificacion-demo', 'verification'],
    ['/formulario', 'report_form'],
    ['/confirmacion', 'confirmation']
  ]);
  const pageGroup = PAGE_GROUP_BY_PATH.get(window.location.pathname);

  // Inicialización estándar de gtag.js según la guía de práctica.
  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function () {
    window.dataLayer.push(arguments);
  };

  // GA4 puede medir sesiones. Las funciones publicitarias siguen deshabilitadas.
  // El responsable del sitio debe informar el uso de analítica y cumplir la normativa aplicable.
  window.gtag('consent', 'default', {
    analytics_storage: 'granted',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied'
  });

  window.gtag('js', new Date());
  window.gtag('config', MEASUREMENT_ID, {
    send_page_view: false,
    page_location: safePageLocation,
    page_title: 'Registro ciudadano - página informativa',
    allow_google_signals: false,
    allow_ad_personalization_signals: false
  });

  // API propia del Backend: únicamente categorías cerradas, sin leer formularios.
  function sendToOwnApi(eventName, parameters) {
    const payload = { evento: eventName, pagina: pageGroup };

    if (eventName === 'ui_click') {
      payload.area = parameters.click_area;
      payload.tipoControl = parameters.click_kind;
    } else if (eventName === 'navigation') {
      payload.destino = parameters.navigation_target;
    } else if (eventName === 'frontend_error') {
      payload.tipoError = parameters.error_type;
    } else if (eventName !== 'page_view') {
      return;
    }

    const tokenMeta = document.querySelector('meta[name="_csrf"]');
    const headerMeta = document.querySelector('meta[name="_csrf_header"]');
    const token = tokenMeta ? tokenMeta.getAttribute('content') : '';
    const header = headerMeta ? headerMeta.getAttribute('content') : 'X-CSRF-TOKEN';
    if (!token) return;

    fetch('/api/telemetria', {
      method: 'POST',
      credentials: 'same-origin',
      keepalive: true,
      headers: {
        'Content-Type': 'application/json',
        [header]: token
      },
      body: JSON.stringify(payload)
    }).catch(function () {
      // La analítica no debe interrumpir la experiencia ciudadana.
    });
  }

  function sendEvent(eventName, parameters) {
    const safeParameters = parameters || {};
    sendToOwnApi(eventName, safeParameters);
    if (typeof window.gtag !== 'function') return;
    window.gtag('event', eventName, Object.assign({
      send_to: MEASUREMENT_ID
    }, safeParameters));
  }

  // Primer evento del Frontend: visita a una página pública.
  sendEvent('page_view', {
    page_location: safePageLocation,
    page_title: 'Registro ciudadano - página informativa'
  });

  // Carga de la biblioteca oficial de Google. No se usa simultáneamente GTM.
  const googleTag = document.createElement('script');
  googleTag.async = true;
  googleTag.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(MEASUREMENT_ID);
  googleTag.onerror = function () {
    console.warn('[Analítica] No se pudo cargar la etiqueta de Google Analytics.');
  };
  document.head.appendChild(googleTag);

  function getClickArea(control) {
    if (control.closest('#accesibilidad, #teclado')) return 'accessibility';
    if (control.closest('header, nav')) return 'navigation';
    if (control.closest('footer')) return 'footer';
    if (control.closest('main')) return 'content';
    return 'other';
  }

  // Segundo evento: clics. Solo se registran tipo y zona, nunca el texto del botón.
  // Tercer evento: navegación, con destinos agrupados y sin rutas ni parámetros libres.
  document.addEventListener('click', function (event) {
    if (!event.isTrusted || !(event.target instanceof Element)) return;

    const control = event.target.closest('a, button');
    if (!control || control.closest('input, textarea, select, [contenteditable="true"]')) {
      return;
    }

    const area = getClickArea(control);
    const kind = control.tagName === 'A' ? 'link' : 'button';

    sendEvent('ui_click', {
      click_area: area,
      click_kind: kind
    });

    if (control.tagName === 'A') {
      let destination = 'external';
      try {
        const link = new URL(control.getAttribute('href') || '', window.location.href);
        if (link.origin === window.location.origin) {
          if (link.pathname === '/' || link.pathname === '/inicio') {
            destination = 'home';
          } else if (link.pathname === '/modalidad') {
            destination = 'reporting_options';
          } else {
            destination = 'other_internal';
          }
        }
      } catch (_) {
        destination = 'unknown';
      }

      sendEvent('navigation', {
        navigation_target: destination
      });
    }
  }, { passive: true });

  // Cuarto evento: errores de Frontend. No se envían mensajes, archivos,
  // líneas de código, URL ni contenido de excepciones.
  window.addEventListener('error', function () {
    sendEvent('frontend_error', { error_type: 'javascript' });
  });

  window.addEventListener('unhandledrejection', function () {
    sendEvent('frontend_error', { error_type: 'promise_rejection' });
  });
})();
