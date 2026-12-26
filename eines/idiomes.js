/* Escriu el text de cada idioma dins de l'HTML de les fitxes de partners, perquè cercadors i
   assistents d'IA el llegeixin sense executar codi:
     /aquamiga/ (ca) → /aquamiga/es/, /aquamiga/en/ …
   Els textos s'editen NOMÉS a <partner>/index.html (objecte T); les carpetes es/ en/ zh/ es generen.
   Ús, des de l'arrel del web i amb Playwright instal·lat:  node eines/idiomes.js                      */
const fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const ARREL = path.join(__dirname, '..'), WEB = 'https://barnapartners.eu';
const FITXES = { aquamiga: ['ca', 'es', 'en'], onlywell: ['ca', 'es', 'en', 'zh'], 'your-beauty-corner': ['ca', 'es', 'en'] };
const TIPUS = { '.js': 'text/javascript', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg' };
(async () => {
  const b = await chromium.launch();
  for (const [p, idiomes] of Object.entries(FITXES)) {
    const font = fs.readFileSync(path.join(ARREL, p, 'index.html'), 'utf8');
    for (const l of idiomes) {
      const pg = await b.newPage(), errors = [];
      pg.on('pageerror', e => errors.push(e.message));
      const url = `${WEB}/${p}/${l === 'ca' ? '' : l + '/'}`;
      await pg.route('**/*', r => {
        const u = new URL(r.request().url()), f = path.join(ARREL, decodeURIComponent(u.pathname));
        if (u.href === url) return r.fulfill({ contentType: 'text/html; charset=utf-8', body: font });
        if (u.origin === WEB && fs.existsSync(f) && fs.statSync(f).isFile()) return r.fulfill({ contentType: TIPUS[path.extname(f)] || 'text/plain', body: fs.readFileSync(f) });
        return r.abort();
      });
      await pg.goto(url, { waitUntil: 'load' });
      const html = await pg.evaluate(() => {
        // el que està amagat (avisos del formulari) no s'escriu: el codi l'omple quan cal
        document.querySelectorAll('#demoNote,#okMsg,[hidden] [data-i],[data-i][hidden]').forEach(e => { e.textContent = ''; });
        document.querySelectorAll('.show').forEach(e => e.classList.remove('show'));
        document.querySelectorAll('[class=""]').forEach(e => e.removeAttribute('class'));
        return '<!doctype html>\n' + document.documentElement.outerHTML.replace(/\s*<\/body>\s*<\/html>$/, '\n</body>\n</html>\n');
      });
      if (errors.length) throw new Error(url + ': ' + errors.join(' | '));
      const desti = path.join(ARREL, p, l === 'ca' ? '' : l, 'index.html');
      fs.mkdirSync(path.dirname(desti), { recursive: true });
      fs.writeFileSync(desti, html);
      console.log(url, html.length);
      await pg.close();
    }
  }
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
