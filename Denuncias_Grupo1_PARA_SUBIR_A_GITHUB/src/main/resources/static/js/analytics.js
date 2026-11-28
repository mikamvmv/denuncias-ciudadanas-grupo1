'use strict';
/**
 * Google Analytics 4 for PUBLIC, NON-SENSITIVE pages only.
 * Measurement ID from the web stream "Registro Ciudadano": G-XM5NKWSHNC.
 * Google Tag Manager container GTM-MV2XFWVB is deliberately NOT loaded here;
 * using both without coordinated settings can count each page twice.
 */
(() => {
  const ID = 'G-XM5NKWSHNC';
  const KEY = 'denuncias_analytics_consent_v1';
  const PUBLIC_PATHS = new Set(['/', '/inicio', '/modalidad', '/acceso']);
  if (!PUBLIC_PATHS.has(window.location.pathname)) return;

  let currentConsent = null;
  try {
    const v = localStorage.getItem(KEY);
    if (v === 'accepted' || v === 'rejected') currentConsent = v;
  } catch (_) { /* Private mode: no persistent storage; ask again next time. */ }

  let initialized = false;
  function loadAnalytics() {
    if (initialized) return;
    initialized = true;
    // Only the public pathname is shared. Never send query params, fragment,
    // identity details, complaint codes, or the referring page.
    const safePage = window.location.origin + window.location.pathname;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', ID, {
      send_page_view: false,
      page_location: safePage,
      page_referrer: '',
      allow_google_signals: false,
      allow_ad_personalization_signals: false
    });
    window.gtag('event', 'page_view', {
      send_to: ID,
      page_location: safePage,
      page_referrer: '',
      page_title: document.title
    });
    const script = document.createElement('script');
    script.async = true;
    script.referrerPolicy = 'no-referrer';
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(ID);
    document.head.appendChild(script);
  }
  function saveChoice(choice) {
    currentConsent = choice;
    try { localStorage.setItem(KEY, choice); } catch (_) {}
    if (choice === 'accepted') loadAnalytics();
    else window['ga-disable-' + ID] = true;
  }
  function createButton(label, classes, action) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = classes;
    button.textContent = label;
    button.addEventListener('click', action);
    return button;
  }
  function showBanner() {
    if (document.getElementById('analytics-consent-banner')) return;
    const panel = document.createElement('section');
    panel.id = 'analytics-consent-banner';
    panel.className = 'analytics-consent-banner';
    panel.setAttribute('role', 'region');
    panel.setAttribute('aria-label', 'Preferencias de medición de visitas');

    const description = document.createElement('p');
    const heading = document.createElement('strong');
    heading.textContent = 'Estadísticas de uso del sitio';
    description.appendChild(heading);
    description.appendChild(document.createTextNode(
      ' ¿Permites que Google Analytics mida visitas a las páginas informativas? Es opcional. No medimos formularios de denuncia, identificación, confirmación ni el panel administrativo.'
    ));
    panel.appendChild(description);

    const actions = document.createElement('div');
    actions.className = 'analytics-consent-actions';
    actions.appendChild(createButton('Rechazar', 'btn btn-outline-secondary', () => {
      saveChoice('rejected'); panel.remove();
    }));
    actions.appendChild(createButton('Aceptar estadísticas', 'btn btn-primary', () => {
      saveChoice('accepted'); panel.remove();
    }));
    panel.appendChild(actions);
    document.body.appendChild(panel);
  }
  function addPreferencesLink() {
    const footer = document.querySelector('footer');
    if (!footer || document.getElementById('analytics-preferences')) return;
    const control = createButton('Preferencias de estadísticas', 'analytics-preferences-link', () => {
      // Remove the previously accepted analytics session by disabling collection
      // and reloading. The next view asks for permission again.
      window['ga-disable-' + ID] = true;
      try { localStorage.removeItem(KEY); } catch (_) {}
      window.location.reload();
    });
    control.id = 'analytics-preferences';
    footer.appendChild(document.createTextNode(' · '));
    footer.appendChild(control);
  }
  function initialize() {
    addPreferencesLink();
    if (currentConsent === 'accepted') loadAnalytics();
    else if (currentConsent !== 'rejected') showBanner();
    else window['ga-disable-' + ID] = true;
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initialize, { once: true });
  } else initialize();
})();
