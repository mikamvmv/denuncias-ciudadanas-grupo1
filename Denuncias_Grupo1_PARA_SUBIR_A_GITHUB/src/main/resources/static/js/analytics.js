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

  const script = document.createElement('script');
  script.async = true;
  script.referrerPolicy = 'no-referrer';
  script.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(MEASUREMENT_ID);
  document.head.appendChild(script);
})();
