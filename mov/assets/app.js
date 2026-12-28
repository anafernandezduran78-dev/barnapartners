/* Landing MOV × CB Grup Barna — lògica v2 (6 idiomes, oferta, formulari Web-to-Lead) */
(function () {
  'use strict';
  var V = window.VENTAJA, SF = window.SF_CONFIG, I18N = window.I18N, UI = window.I18N_UI, OT = window.OFFER_TXT, FAQ = window.FAQ, LANGS = window.LANGS;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var params = new URLSearchParams(location.search);
  var lang = 'ca';
  var startedAt = Date.now();

  document.body.classList.remove('no-js');
  if (V.aprovada) document.body.classList.add('is-approved');
  $$('.excl-only').forEach(function (el) { el.hidden = !V.exclusivo; });

  /* ---------- Idioma ---------- */
  var CA = {}, CA_ATTR = [];
  $$('[data-i18n]').forEach(function (el) { CA[el.getAttribute('data-i18n')] = el.innerHTML; });
  $$('[data-i18n-attr]').forEach(function (el) {
    el.getAttribute('data-i18n-attr').split(';').forEach(function (pair) {
      var p = pair.split(':'); CA_ATTR.push({ el: el, attr: p[0], key: p[1], ca: el.getAttribute(p[0]) });
    });
  });
  // Avís per a qui manté la pàgina: claus sense traducció
  LANGS.slice(1).forEach(function (l) {
    var miss = Object.keys(CA).concat(CA_ATTR.map(function (a) { return a.key; })).filter(function (k) { return !(k in I18N[l]); });
    if (miss.length) console.warn('[i18n] Falten claus ' + l + ':', miss);
  });

  function tr(k) { return lang === 'ca' ? CA[k] : (I18N[lang][k] != null ? I18N[lang][k] : CA[k]); }
  function t(k) { return UI[lang][k]; }
  function O() { return OT[lang]; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function fmtDate(iso) { var p = iso.split('-'); return p[2] + '/' + p[1] + '/' + p[0]; }
  function eur(n) { return lang === 'en' ? '€' + n : n + ' €'; }

  function applyLang(l) {
    lang = LANGS.indexOf(l) > -1 ? l : 'ca';
    var html = document.documentElement;
    html.lang = lang;
    $$('[data-i18n]').forEach(function (el) { el.innerHTML = tr(el.getAttribute('data-i18n')); });
    CA_ATTR.forEach(function (a) { a.el.setAttribute(a.attr, lang === 'ca' ? a.ca : (I18N[lang][a.key] != null ? I18N[lang][a.key] : a.ca)); });
    $$('.lang button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.lang === lang)); });
    $('#lang-select').value = lang;
    document.title = t('title');
    $('meta[name="description"]').setAttribute('content', t('desc'));
    ['og:title', 'twitter:title'].forEach(function (p) { var m = $('meta[property="' + p + '"],meta[name="' + p + '"]'); if (m) m.setAttribute('content', t('title')); });
    ['og:description', 'twitter:description'].forEach(function (p) { var m = $('meta[property="' + p + '"],meta[name="' + p + '"]'); if (m) m.setAttribute('content', t('desc')); });
    $('meta[property="og:locale"]').setAttribute('content', window.LOCALES[lang]);
    // canonical i og:url autoreferents per idioma (iguals que els hreflang)
    var hrefFor = function (l) { var a = $('link[rel="alternate"][hreflang="' + l + '"]'); return a ? a.getAttribute('href') : null; };
    var selfUrl = hrefFor(lang); if (selfUrl) { $('#canonical').setAttribute('href', selfUrl); $('#og-url').setAttribute('content', selfUrl); }
    $('#stamp-text').textContent = V.exclusivo ? t('stampExcl') : t('stampBasic');
    $('#foot-partner').textContent = V.exclusivo ? t('footExcl') : t('footBasic');
    var at = $('[data-i18n="auto_tr"]'); if (at) at.hidden = (lang === 'ca' || lang === 'es');
    $('[data-sf="idioma"]').value = lang;
    renderOffer(); renderFAQ(); renderLD(); renderOpen();
    try { localStorage.setItem('mov-lang', lang); } catch (e) {}
    try {
      var u = new URL(location.href);
      if (lang === 'ca') u.searchParams.delete('lang'); else u.searchParams.set('lang', lang);
      history.replaceState(null, '', u.toString());
    } catch (e) {}
  }
  $$('.lang button').forEach(function (b) { b.addEventListener('click', function () { applyLang(b.dataset.lang); }); });
  $('#lang-select').addEventListener('change', function () { applyLang(this.value); });

  /* ---------- Oferta (VENTAJA + OFFER_TXT) ---------- */
  function isExpired() {
    if (!V.caducitat) return false;
    return Date.now() > new Date(V.caducitat + 'T23:59:59+01:00').getTime();
  }
  function tag(kind) { return V.aprovada ? '' : ' <span class="pend-tag' + (kind === 'ana' ? ' ana' : '') + '">' + tr(kind === 'ana' ? 'pend_ana' : 'pend') + '</span>'; }

  function renderOffer() {
    var expired = isExpired(), o = O(), pv = V.aprovada ? '' : ' pend-val';
    $('#offer-live').hidden = expired;
    $('#offer-ended').hidden = !expired;
    $$('.pend-only').forEach(function (el) { if (expired && !el.closest('form')) el.hidden = true; });
    $('#v-code').textContent = V.codi;

    var rows = V.jugadors.map(function (r) {
      return '<tr><td>' + esc(o.rows[r.id]) + '</td><td>' +
        '<span class="now">' + eur(r.ara) + '</span>' + (r.abans ? '<small>' + esc(o.general) + ': ' + eur(r.abans) + '</small>' : '') + (r.perSessio ? '<small>' + r.perSessio + ' ' + esc(o.perSes) + '</small>' : '') + '</td></tr>';
    }).join('');
    $('#tiers').innerHTML =
      '<article class="tier"><h3>' + esc(o.famT) + '</h3><p class="sub">' + esc(o.famS) + '</p>' +
      '<div class="pct' + pv + '">-' + V.families.descompte + ' %<small>' + esc(o.famD) + '</small></div>' +
      (V.aprovada ? '' : '<p style="margin:12px 0 0">' + tag() + '</p>') + '</article>' +
      '<article class="tier"><h3>' + esc(o.jugT) + '</h3><p class="sub">' + esc(o.jugS) + '</p>' +
      '<table class="ptab"><tbody>' + rows + '</tbody></table>' +
      (V.aprovada ? '' : '<p style="margin:12px 0 0">' + tag() + '</p>') + '</article>';
    $('#extras').innerHTML = '<h3>' + esc(o.extT) + '</h3><ul>' +
      V.extres.map(function (k) { return '<li>' + esc(o.extres[k]) + '</li>'; }).join('') + '</ul>' +
      (V.aprovada ? '' : '<p style="margin:12px 0 0">' + tag() + '</p>');

    var s = o.sheetV;
    var vals = [
      [esc(s.descompte), 'p'], [esc(s.serveis), 'p'],
      ['<strong style="font-family:var(--mono)">' + esc(V.codi) + '</strong>', 'ana'],
      ['<a href="' + esc(V.enllac) + '" target="_blank" rel="noopener">' + esc(s.enllac) + '</a>', ''],
      [esc(s.gratuitats), 'p'], [esc(s.condicions), 'p'],
      [V.caducitat ? esc(s.caducitatFins) + fmtDate(V.caducitat) : esc(s.caducitat), 'p'],
      [esc(s.acreditar), 'ana'], ['<strong>' + esc(s.estat) + '</strong>', '']
    ];
    $('#sheet').innerHTML = o.sheetL.map(function (lb, i) {
      var v = vals[i];
      return '<div class="row"><dt><span>' + (i + 1) + '</span>' + esc(lb) + '</dt><dd class="' + (v[1] ? pv.trim() : '') + '">' + v[0] + (v[1] === 'ana' ? tag('ana') : v[1] === 'p' ? tag() : '') + '</dd></div>';
    }).join('');
  }

  /* ---------- FAQ ---------- */
  function renderFAQ() {
    var showOffer = !isExpired();
    $('#faq-list').innerHTML = FAQ[lang].filter(function (f) { return showOffer || !f.offer; }).map(function (f) {
      var pp = f.p && showOffer ? '<span class="pp">' + esc(f.p) + tag() + '</span>' : '';
      return '<details><summary>' + esc(f.q) + '</summary><div class="a">' + esc(f.a) + pp + '</div></details>';
    }).join('');
  }

  /* ---------- JSON-LD per idioma (Offer i parts de proposta només si aprovada) ---------- */
  function renderLD() {
    var el = $('#ld-json'); if (!el) return;
    try {
      var data = JSON.parse(el.textContent);
      var biz = data['@graph'][0], faq = data['@graph'][1];
      var ok = V.aprovada && !isExpired();
      faq.inLanguage = lang;
      var showOffer = !isExpired();
      faq.mainEntity = FAQ[lang].filter(function (f) { return showOffer || !f.offer; }).map(function (f) {
        var pPart = f.p && showOffer ? ' ' + f.p + (ok ? '' : ' (' + tr('pend') + ')') : '';
        var a = (f.a + pPart).trim();
        return { '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: a } };
      });
      if (ok) {
        var o = OT[lang];
        biz.makesOffer = [
          { '@type': 'Offer', name: o.famT + ' · ' + V.codi, description: '-' + V.families.descompte + ' % ' + o.famD, eligibleCustomerType: o.famS, validThrough: V.caducitat || undefined },
          { '@type': 'Offer', name: o.jugT + ' · ' + o.rows.ses1, price: V.jugadors[0].ara, priceCurrency: 'EUR', validThrough: V.caducitat || undefined }
        ];
      } else { delete biz.makesOffer; }
      el.textContent = JSON.stringify(data);
    } catch (e) { console.warn('JSON-LD', e); }
  }

  /* ---------- Obert ara (hora de Barcelona) ---------- */
  function renderOpen() {
    var box = $('#open-now'); if (!box) return;
    try {
      var parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Madrid', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date());
      var g = {}; parts.forEach(function (p) { g[p.type] = p.value; });
      var m = (+g.hour) * 60 + (+g.minute), d = g.weekday;
      var open = (['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].indexOf(d) > -1 && m >= 510 && m < 1230) || (d === 'Sat' && m >= 540 && m < 780);
      box.classList.toggle('on', open);
      box.querySelector('span').textContent = open ? t('openNow') : t('closedNow');
    } catch (e) { box.hidden = true; }
  }

  /* ---------- Mapa sota demanda (no es carrega Google fins que es demana) ---------- */
  $('#load-map').addEventListener('click', function () {
    var f = document.createElement('iframe');
    f.src = 'https://maps.google.com/maps?q=41.4038917,2.2106427&z=16&output=embed';
    f.title = lang === 'ca' ? 'Mapa: MOV Centre d\u2019Entrenament, Pg. del Taulat 235' : I18N[lang].map_title;
    f.setAttribute('referrerpolicy', 'no-referrer-when-downgrade');
    f.setAttribute('allowfullscreen', '');
    $('#map').innerHTML = ''; $('#map').appendChild(f);
  });

  /* ---------- Copiar codi ---------- */
  $('#copy-code').addEventListener('click', function () {
    var ok = function () { $('#copy-ok').textContent = t('copied'); };
    var fail = function () { $('#copy-ok').textContent = t('copyFail'); };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(V.codi).then(ok, fail);
    else {
      try { var ta = document.createElement('textarea'); ta.value = V.codi; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select(); document.execCommand('copy') ? ok() : fail(); ta.remove(); } catch (e) { fail(); }
    }
  });
  $('#use-code').addEventListener('click', function () { $('#f-code').value = V.codi; });

  /* ---------- UTM + codi precarregat ---------- */
  var hasUtm = false;
  ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'].forEach(function (k) {
    var v = params.get(k); if (v) { hasUtm = true; $('[data-sf="' + k + '"]').value = v.slice(0, 100); }
  });
  if ((hasUtm || params.get('codi') || params.get('codigo')) && !isExpired()) $('#f-code').value = V.codi;

  /* ---------- Formulari ---------- */
  var form = $('#lead-form');
  var radios = function (n) { var r = $('input[name="' + n + '"]:checked', form); return r ? r.value : ''; };

  $$('input[name="x_interes"]', form).forEach(function (r) {
    r.addEventListener('change', function () {
      var emp = radios('x_interes') === 'Empresa';
      $('#wrap-company').hidden = !emp;
      if (!emp) setErr('f-company', 'e-company', '');
      setErr(null, 'e-int', '');
    });
  });
  $$('input[name="x_relacio"]', form).forEach(function (r) { r.addEventListener('change', function () { setErr(null, 'e-rel', ''); }); });
  $('#c-privacy').addEventListener('change', function () { if (this.checked) setErr('c-privacy', 'e-privacy', ''); });

  function setErr(inputId, errId, msg) {
    var e = document.getElementById(errId); if (e) e.textContent = msg || '';
    var i = inputId && document.getElementById(inputId); if (i) i.setAttribute('aria-invalid', msg ? 'true' : 'false');
  }
  function cleanPhone(v) { return v.replace(/[\s.\-()]/g, ''); }
  function validPhone(v) { var p = cleanPhone(v); return /^(\+34|0034)?[6789]\d{8}$/.test(p) || /^(\+|00)[1-9]\d{7,14}$/.test(p); }
  function validEmail(v) { return /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)*\.[A-Za-z]{2,}$/.test(v); }

  // En escriure, s'esborra l'error del camp quan ja és correcte (res es mou en perdre el focus)
  var fieldOk = {
    'f-first': function (v) { return !!v; }, 'f-last': function (v) { return !!v; }, 'f-company': function (v) { return !!v; },
    'f-phone': validPhone, 'f-email': validEmail
  };
  Object.keys(fieldOk).forEach(function (id) {
    var el = document.getElementById(id);
    el.addEventListener('input', function () {
      if (el.getAttribute('aria-invalid') === 'true' && fieldOk[id](el.value.trim())) setErr(id, 'e-' + id.slice(2), '');
    });
  });

  function validate() {
    var first = null, mark = function (id) { if (!first) first = document.getElementById(id); };
    var fn = $('#f-first').value.trim(), ln = $('#f-last').value.trim(), ph = $('#f-phone').value.trim(), em = $('#f-email').value.trim();
    setErr('f-first', 'e-first', fn ? '' : t('e_req')); if (!fn) mark('f-first');
    setErr('f-last', 'e-last', ln ? '' : t('e_req')); if (!ln) mark('f-last');
    var pm = !ph ? t('e_req') : (validPhone(ph) ? '' : t('e_phone')); setErr('f-phone', 'e-phone', pm); if (pm) mark('f-phone');
    var mm = !em ? t('e_req') : (validEmail(em) ? '' : t('e_email')); setErr('f-email', 'e-email', mm); if (mm) mark('f-email');
    var it = radios('x_interes'); setErr(null, 'e-int', it ? '' : t('e_choose')); if (!it) mark('e-int');
    if (it === 'Empresa') { var c = $('#f-company').value.trim(); setErr('f-company', 'e-company', c ? '' : t('e_req')); if (!c) mark('f-company'); }
    var rl = radios('x_relacio'); setErr(null, 'e-rel', rl ? '' : t('e_choose')); if (!rl) mark('e-rel');
    var pv = $('#c-privacy').checked; setErr('c-privacy', 'e-privacy', pv ? '' : t('e_priv')); if (!pv) mark('c-privacy');
    if (first) {
      var target = first.matches('input,select,textarea') ? first : (first.closest('fieldset') || first).querySelector('input');
      (target || first).focus({ preventScroll: true });
      (first.closest('.field') || first).scrollIntoView({ block: 'center' });
      return false;
    }
    return true;
  }

  function fillHidden() {
    var it = radios('x_interes'), rl = radios('x_relacio'), call = radios('x_truquem');
    var company = it === 'Empresa' ? $('#f-company').value.trim() : 'Particular';
    var code = $('#f-code').value.trim().toUpperCase();
    var franja = $('#f-franja').value;
    var consentText = $('#t-privacy [data-i18n="c_priv"]').textContent.replace(/\s+/g, ' ').trim();
    var now = new Date().toISOString();
    var offers = $('#c-offers').checked;
    var set = function (k, v) { var el = $('[data-sf="' + k + '"]', form); if (el) el.value = v; };
    set('interes', it); set('relacio', rl); set('franja', franja); set('truquem', call === '1' ? '1' : '');
    set('consentiment', consentText.slice(0, 255)); set('consentimentData', now); set('ofertes', offers ? '1' : '');
    set('codigo', code); set('partner', SF.partner); set('idioma', lang);
    form.elements.company.value = company;
    form.elements.oid.value = SF.oid;
    form.elements.lead_source.value = SF.leadSource;
    var lines = [
      'Landing MOV × CB Grup Barna · idioma: ' + lang.toUpperCase(),
      'Partner: ' + SF.partner + ' · Codi: ' + (code || '—'),
      'Interès: ' + it + (it === 'Empresa' ? ' · Empresa: ' + company : ''),
      'Relació amb el Barna: ' + rl,
      'Franja: ' + (franja || 'indiferent') + ' · Vol trucada: ' + (call === '1' ? 'SÍ' : call === '0' ? 'no' : '—'),
      'Ofertes partners: ' + (offers ? 'sí' : 'no'),
      'Consentiment RGPD (' + lang + '): ' + now + ' · "' + consentText + '"',
      'UTM: ' + ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'].map(function (k) { return k.replace('utm_', '') + '=' + ($('[data-sf="' + k + '"]').value || '-'); }).join(' '),
      '', 'Missatge: ' + ($('#f-msg').value.trim() || '—')
    ];
    form.elements.description.value = lines.join('\n').slice(0, 32000);
    $$('[data-sf]', form).forEach(function (el) {
      var name = SF.fields[el.getAttribute('data-sf')];
      if (name) el.setAttribute('name', name); else el.removeAttribute('name');
    });
    var base = location.href.split('#')[0].split('?')[0];
    form.elements.retURL.value = base + '?enviat=1' + (lang !== 'ca' ? '&lang=' + lang : '') + '#gracies';
    if (SF.debug && SF.debugEmail) {
      ['debug', 'debugEmail'].forEach(function (n) { var i = document.createElement('input'); i.type = 'hidden'; i.name = n; i.value = n === 'debug' ? '1' : SF.debugEmail; form.appendChild(i); });
    }
  }

  function showThanks(demo) {
    form.hidden = true;
    $('#gracies').hidden = false;
    $('#demo-flag-2').hidden = !demo;
    $('#gracies').focus({ preventScroll: true });
    $('#gracies').scrollIntoView({ block: 'center' });
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if ($('#hp-web').value || Date.now() - startedAt < 3000) { showThanks(!SF.enabled); return; }
    if (!validate()) { window.kpi && window.kpi('form_error'); return; }
    fillHidden();
    window.kpi && window.kpi('form_enviado', { interes: ($('input[name="x_interes"]:checked') || {}).value || '' });
    if (!SF.enabled) { showThanks(true); return; }
    form.action = SF.action;
    $('#submit-btn').disabled = true; $('#submit-btn').textContent = t('sending');
    HTMLFormElement.prototype.submit.call(form);
  });
  $('#again').addEventListener('click', function () {
    form.reset(); $('#wrap-company').hidden = true; startedAt = Date.now();
    $('#gracies').hidden = true; form.hidden = false; $('#f-first').focus();
  });
  $('#demo-flag').hidden = SF.enabled;

  /* ---------- Animacions (respectant reduced-motion) ---------- */
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function countUp(el) {
    var to = parseFloat(el.dataset.count), dec = +(el.dataset.dec || 0), t0 = null, dur = 900;
    var fmt = function (n) { var s = dec ? n.toFixed(dec) : String(Math.round(n)); return lang === 'en' ? s : s.replace('.', ','); };
    if (reduce) { el.textContent = fmt(to); return; }
    function step(ts) { if (!t0) t0 = ts; var p = Math.min(1, (ts - t0) / dur), e = 1 - Math.pow(1 - p, 3); el.textContent = fmt(to * e); if (p < 1) requestAnimationFrame(step); }
    requestAnimationFrame(step);
  }
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add('in');
        if (en.target.dataset.count) countUp(en.target);
        io.unobserve(en.target);
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    $$('.rv').forEach(function (el, i) { el.style.transitionDelay = (i % 3) * 70 + 'ms'; io.observe(el); });
    $$('[data-count]').forEach(function (el) { io.observe(el); });
  } else { $$('.rv').forEach(function (el) { el.classList.add('in'); }); }
  window.addEventListener('beforeprint', function () { $$('.rv').forEach(function (el) { el.classList.add('in'); }); });

  /* ---------- Arrencada ---------- */
  var saved = null; try { saved = localStorage.getItem('mov-lang'); } catch (e) {}
  applyLang(params.get('lang') || saved || 'ca');
  if (params.get('enviat') === '1') showThanks(false);
})();
