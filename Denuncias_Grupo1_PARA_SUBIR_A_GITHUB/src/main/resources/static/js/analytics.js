'use strict';
/**
 * GA4 is loaded automatically for non-sensitive informational routes.
 * Consent Mode denies all storage and personalization; Google may receive
 * anonymous, cookieless measurement pings without setting analytics cookies.
 * Never collect incident details, identities, dashboard activity, URL queries
 * or referrer paths. Uses GA4 only (not GTM simultaneously).
 */
(() => {
  const MEASUREMENT_ID = 'G-XM5NKWSHNC';
  const PUBLIC_PATHS = new Set(['/', '/inicio', '/acceso', '/modalidad']);
  if (!PUBLIC_PATHS.has(window.location.pathname)) return;

  const safePage = window.location.origin + window.location.pathname;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };

  // Consent default is set BEFORE the config/event commands.
  // No cookies, personalized advertising, or storage without actual consent.
  window.gtag('consent', 'default', {
    analytics_storage: 'denied',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    functionality_storage: 'denied',
    personalization_storage: 'denied',
    security_storage: 'denied',
    wait_for_update: 0
  });
  window.gtag('set', {
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
    page_location: safePage,
    page_referrer: ''
  });
  window.gtag('js', new Date());
  window.gtag('config', MEASUREMENT_ID, {
    send_page_view: false,
    allow_google_signals: false,
    allow_ad_personalization_signals: false
  });
  window.gtag('event', 'page_view', {
    send_to: MEASUREMENT_ID,
    page_location: safePage,
    page_referrer: '',
    page_title: 'Página informativa - Registro Ciudadano'
  });

  // Global, delegated listener on public informational pages only.
  // Never inspect input values, textual labels, IDs, data attributes,
  // query parameters or the content of a complaint.
  const PUBLIC_ACTIONS = Object.freeze({
    '/': 'home',
    '/inicio': 'view_information',
    '/modalidad': 'choose_reporting_mode',
    '/acceso': 'open_access',
    '/identificacion': 'start_identified_flow',
    '/formulario': 'start_anonymous_flow'
  });
  document.addEventListener('click', function (event) {
    if (!event.isTrusted || !(event.target instanceof Element)) return;
    const control = event.target.closest('a,button');
    if (!control || control.closest('input,textarea,select,[contenteditable="true"]')) return;
    const area = control.closest('#accesibilidad,#teclado') ? 'accessibility'
      : control.closest('header,nav') ? 'navigation'
      : control.closest('footer') ? 'footer'
      : control.closest('main') ? 'content' : 'other';
    let action = 'other_action';
    if (control.tagName === 'A') {
      action = 'other_link';
      const rawHref = control.getAttribute('href') || '';
      try {
        const link = new URL(rawHref, window.location.href);
        if (link.origin === window.location.origin) {
          action = PUBLIC_ACTIONS[link.pathname] || 'other_internal_link';
        } else {
          action = 'external_link';
        }
      } catch (_) { /* Invalid link: keep generic action. */ }
    } else if (area === 'accessibility') {
      action = 'accessibility_control';
    } else {
      action = 'public_button';
    }
    window.gtag('event', 'ui_click', {
      send_to: MEASUREMENT_ID,
      click_area: area,
      click_action: action,
      click_kind: control.tagName === 'A' ? 'link' : 'button'
    });
  }, { passive: true });

  const script = document.createElement('script');
  script.async = true;
  script.referrerPolicy = 'no-referrer';
  script.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(MEASUREMENT_ID);
  document.head.appendChild(script);
})();
