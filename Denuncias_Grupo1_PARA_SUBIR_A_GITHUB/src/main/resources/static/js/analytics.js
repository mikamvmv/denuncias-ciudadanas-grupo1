'use strict';

/**
 * Google Analytics 4 para el Frontend del proyecto.
 *
 * Eventos:
 * - page_view: páginas visitadas.
 * - ui_click: clics con destino funcional agrupado (sin leer el texto del control).
 * - navigation: navegación entre páginas.
 * - section_view: secciones visibles al menos 1 segundo.
 * - frontend_error: errores JS sin mensajes ni datos de la página.
 *
 * GA4 calcula automáticamente user_engagement y el tiempo medio de interacción.
 *
 * Privacidad:
 * - No lee ni envía valores de campos, nombres, DNI, correos, placas,
 *   descripciones, texto de denuncias, query strings ni fragmentos de URL.
 * - Los eventos solo usan nombres de página, sección y acción de listas cerradas.
 * - No se instrumenta el panel administrativo.
 */
(() => {
  const MEASUREMENT_ID = 'G-XM5NKWSHNC';
  const CITIZEN_PATHS = new Set(['/', '/inicio', '/modalidad', '/identificacion', '/verificacion-demo', '/formulario', '/confirmacion']);

  if (!CITIZEN_PATHS.has(window.location.pathname) || window.__registroCiudadanoGA4) {
    return;
  }
  window.__registroCiudadanoGA4 = true;

  // Se excluyen query strings y fragmentos para evitar transmitir datos de formularios.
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
  const safePageTitle = document.title || 'Registro ciudadano';

  const ALLOWED_SECTIONS = new Set([
    'home_intro', 'registration_options', 'beneficiary_information', 'help_faq',
    'modality_choices', 'identity_demo_info', 'identity_verification_form',
    'incident_details', 'incident_location', 'incident_description',
    'incident_context_questions', 'evidence_upload', 'confirmation_status'
  ]);

  const ACTION_BY_ID = new Map([
    ['abrir-accesibilidad', 'open_accessibility_panel'],
    ['lupa', 'toggle_screen_magnifier'],
    ['lectura-facil', 'toggle_simplified_mode'],
    ['contraste', 'open_contrast_options'],
    ['narrador', 'toggle_screen_reader'],
    ['abrir-teclado', 'open_onscreen_keyboard'],
    ['cerrar-teclado', 'close_onscreen_keyboard'],
    ['cerrar-aviso-accesibilidad', 'dismiss_accessibility_notice'],
    ['paso-siguiente', 'next_form_step'],
    ['paso-anterior', 'previous_form_step'],
    ['terminar-formulario', 'review_demo_report'],
    ['enviar', 'confirm_demo_report'],
    ['usar-ubicacion-actual', 'use_current_location'],
    ['ahora', 'use_current_datetime'],
    ['escuchar-formulario', 'listen_form_instructions'],
    ['identidad-demo-iniciar', 'generate_identity_qr'],
    ['copiar-codigo', 'copy_confirmation_code'],
    ['voz', 'activate_voice_input'],
    ['teclas', 'toggle_keyboard_shortcuts']
  ]);

  // Inicialización estándar de Google tag.
  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function () {
    window.dataLayer.push(arguments);
  };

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
    page_title: safePageTitle,
    allow_google_signals: false,
    allow_ad_personalization_signals: false
  });

  // La API propia solo recibe los eventos agregados que ya admite.
  // section_view y click_target se envían a GA4, nunca contienen datos de formularios.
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

  // Registra la página real por su título y ruta limpia.
  sendEvent('page_view', {
    page_location: safePageLocation,
    page_title: safePageTitle
  });

  // Carga de la biblioteca oficial de Google.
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

  function getClickTarget(control) {
    const explicitAction = control.getAttribute('data-ga-action');
    if (explicitAction && /^[a-z_]{2,40}$/.test(explicitAction)) return explicitAction;

    if (control.id && ACTION_BY_ID.has(control.id)) {
      return ACTION_BY_ID.get(control.id);
    }

    if (control.tagName === 'A') {
      const href = control.getAttribute('href') || '';
      if (href === '#servicios') return 'view_registration_options';
      if (href === '#ayuda' || href.endsWith('/inicio#ayuda')) return 'view_help';
      try {
        const link = new URL(href, window.location.href);
        if (link.origin !== window.location.origin) return 'external_link';
        if (link.pathname === '/modalidad') return 'start_registration';
        if (link.pathname === '/identificacion') return 'choose_identified_registration';
        if (link.pathname === '/formulario') {
          return link.searchParams.get('modalidad') === 'ANONIMA'
            ? 'choose_anonymous_registration'
            : 'continue_registration';
        }
        if (link.pathname === '/inicio') return 'go_to_home';
      } catch (_) {
        return 'other_link';
      }
      return 'other_link';
    }

    return 'other_button';
  }

  // Clics en enlaces, botones y desplegables de ayuda. Nunca se envía el texto visible.
  document.addEventListener('click', function (event) {
    if (!event.isTrusted || !(event.target instanceof Element)) return;

    const control = event.target.closest('a, button, summary, [role="button"]');
    if (!control) return;

    const area = getClickArea(control);
    const kind = control.tagName === 'A' ? 'link' : 'button';

    sendEvent('ui_click', {
      click_area: area,
      click_kind: kind,
      click_target: getClickTarget(control)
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

  // Mide secciones realmente vistas: al menos 50% visible durante 1 segundo.
  // Cada sección se cuenta una sola vez por carga de página.
  if ('IntersectionObserver' in window) {
    const sentSections = new WeakSet();
    const pendingTimers = new WeakMap();

    const sectionObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        const section = entry.target;
        const sectionName = section.getAttribute('data-ga-section');

        if (!ALLOWED_SECTIONS.has(sectionName) || sentSections.has(section)) return;

        if (entry.isIntersecting && entry.intersectionRatio >= 0.5) {
          if (pendingTimers.has(section)) return;

          const timer = window.setTimeout(function () {
            pendingTimers.delete(section);
            if (sentSections.has(section)) return;
            sentSections.add(section);
            sendEvent('section_view', { section_name: sectionName });
          }, 1000);

          pendingTimers.set(section, timer);
        } else if (pendingTimers.has(section)) {
          window.clearTimeout(pendingTimers.get(section));
          pendingTimers.delete(section);
        }
      });
    }, { threshold: [0, 0.5, 1] });

    document.querySelectorAll('[data-ga-section]').forEach(function (section) {
      if (ALLOWED_SECTIONS.has(section.getAttribute('data-ga-section'))) {
        sectionObserver.observe(section);
      }
    });
  }

  // Errores técnicos sin mensajes, archivos, líneas, URL ni contenido de excepciones.
  window.addEventListener('error', function () {
    sendEvent('frontend_error', { error_type: 'javascript' });
  });

  window.addEventListener('unhandledrejection', function () {
    sendEvent('frontend_error', { error_type: 'promise_rejection' });
  });
})();
