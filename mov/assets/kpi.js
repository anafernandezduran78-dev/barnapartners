/* =====================================================================
   KPI.JS — medició de la landing (estàndard Agència Barna, 01/12/2026)
   Reutilitzable a TOTES les landings: només cal window.KPI a config.js.
   · Sense cookies (Umami Cloud, servidor UE) → no cal bàner de cookies.
   · Si KPI.websiteId és buit, NO s'envia res (només es veu a la consola
     amb ?kpi=debug). Així es pot provar abans de tenir el compte.
   · Classifica sol els clics: tel: · wa.me · mailto: · Maps · web del
     partner · Instagram/Facebook · copiar codi. Un data-kpi="nom" mana
     per sobre de la detecció automàtica.
   ===================================================================== */
(function () {
  var C = window.KPI || {};
  var q = new URLSearchParams(location.search);
  var debug = q.get('kpi') === 'debug';
  var base = {
    partner: C.partner || '',
    src: q.get('utm_source') || (document.referrer ? 'ref:' + new URL(document.referrer).hostname : 'directe'),
    medium: q.get('utm_medium') || '',
    campaign: q.get('utm_campaign') || ''
  };
  var queue = [];

  function lang() { return document.documentElement.lang || ''; }

  window.kpi = function (name, extra) {
    var data = Object.assign({}, base, { lang: lang() }, extra || {});
    if (debug) console.log('[KPI]', name, data);
    if (!C.websiteId) return;
    if (window.umami && window.umami.track) window.umami.track(name, data);
    else queue.push([name, data]);
  };

  // Carrega Umami només si hi ha websiteId
  if (C.websiteId) {
    var s = document.createElement('script');
    s.defer = true;
    s.src = C.src || 'https://cloud.umami.is/script.js';
    s.setAttribute('data-website-id', C.websiteId);
    s.onload = function () { queue.splice(0).forEach(function (e) { window.umami.track(e[0], e[1]); }); };
    document.head.appendChild(s);
  }

  function classify(el) {
    if (el.dataset.kpi) return el.dataset.kpi;
    if (el.id === 'copy-code') return 'codigo_copiar';
    var h = (el.getAttribute('href') || '').toLowerCase();
    if (!h) return null;
    if (h.indexOf('tel:') === 0) return 'cta_llamar';
    if (h.indexOf('mailto:') === 0) return 'cta_email';
    if (h.indexOf('wa.me') > -1 || h.indexOf('whatsapp') > -1) return 'cta_whatsapp';
    if (h.indexOf('writereview') > -1) return 'review_google';
    if (h.indexOf('g.page') > -1 || h.indexOf('google.com/maps') > -1 || h.indexOf('maps.app') > -1 || h.indexOf('maps.google') > -1) return 'cta_mapa';
    if (h.indexOf('instagram.com') > -1) return 'cta_instagram';
    if (h.indexOf('facebook.com') > -1) return 'cta_facebook';
    if (C.partnerHost && h.indexOf(C.partnerHost) > -1) return 'cta_web_partner';
    return null;
  }

  // Zona de la pàgina on s'ha clicat (hero, oferta, contacte…) per saber quin bloc converteix
  function zone(el) {
    var sec = el.closest('section, header, footer');
    return sec ? (sec.id || sec.className.split(' ')[0] || sec.tagName.toLowerCase()) : '';
  }

  document.addEventListener('click', function (e) {
    var el = e.target.closest('a, button');
    if (!el) return;
    if (el.dataset.lang) { window.kpi('idioma_' + el.dataset.lang); return; }
    var name = classify(el);
    if (name) window.kpi(name, { zona: zone(el) });
  }, true);

  var sel = document.getElementById('lang-select');
  if (sel) sel.addEventListener('change', function () { window.kpi('idioma_' + sel.value); });

  // Vista dels blocs clau (una vegada per visita)
  var watch = { resena: 'review_view', oferta: 'oferta_view', reserva: 'form_view' };
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (x) {
        if (!x.isIntersecting) return;
        window.kpi(watch[x.target.id]); io.unobserve(x.target);
      });
    }, { threshold: 0.4 });
    Object.keys(watch).forEach(function (id) { var n = document.getElementById(id); if (n) io.observe(n); });
  }

  // Arribada per QR / enllaç directe a #resena
  if (location.hash === '#resena') window.kpi('review_arribada_directa');
})();
