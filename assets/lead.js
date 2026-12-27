/* Formulari de consulta de les pàgines de partners. No desa res: prepara el missatge i obre
   el WhatsApp o el correu del club, i és la persona qui l'envia. Sense JS, el formulari obre WhatsApp igualment.
   Per connectar-lo a un sistema de leads: fer l'enviament dins de «submit», amb f.dataset.partner com a origen. */
(() => {
  document.querySelectorAll('form[data-lead]').forEach(f => {
    const correu = f.querySelector('[value="correu"]'), avis = f.querySelector('.lead-ok');
    correu.hidden = false;
    f.noValidate = true;
    const camp = n => f.querySelector('[data-c="' + n + '"]');
    const revisa = el => {
      const err = f.querySelector('#' + el.getAttribute('aria-describedby'));
      const mal = el.type === 'checkbox' ? !el.checked : !el.value.trim();
      el.setAttribute('aria-invalid', mal);
      if (err) err.hidden = !mal;
      return !mal;
    };
    const cal = [...f.querySelectorAll('[required]')];
    cal.forEach(el => el.addEventListener(el.type === 'checkbox' ? 'change' : 'input', () => el.getAttribute('aria-invalid') === 'true' && revisa(el)));
    f.addEventListener('submit', e => {
      e.preventDefault();
      const malament = cal.filter(el => !revisa(el));
      if (malament.length) return malament[0].focus();
      const d = f.dataset, perCorreu = e.submitter === correu, msg = camp('msg').value.trim();
      const text = [d.hola, '', d.nom + ': ' + camp('nom').value.trim(), d.tema + ': ' + camp('tema').value]
        .concat(msg ? [d.msg + ': ' + msg] : [], '', d.ok).join('\n');
      if (window.umami) umami.track('lead_submit', { partner: d.partner, via: perCorreu ? 'correu' : 'whatsapp' });
      if (perCorreu) location.href = 'mailto:voluntaris@cbgrupbarna.info?subject=' + encodeURIComponent(d.assumpte) + '&body=' + encodeURIComponent(text);
      else window.open(f.action + '?text=' + encodeURIComponent(text), '_blank', 'noopener');
      avis.textContent = perCorreu ? d.fetcorreu : d.fetwa;
    });
  });
  document.addEventListener('click', e => {
    const a = e.target.closest('[data-kpi]');
    if (a && window.umami && a.closest('.landing')) umami.track(a.dataset.kpi, { partner: document.body.dataset.partner });
  });
})();
