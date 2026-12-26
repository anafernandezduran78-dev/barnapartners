/* Home de barnapartners.eu: cercador de marques i escenes de la portada.
   Sense aquest fitxer la pàgina es llegeix igual: totes les marques són a l'HTML. */
(() => {
  "use strict";
  const $ = (q, on = document) => on.querySelector(q);
  const $$ = (q, on = document) => [...on.querySelectorAll(q)];
  const quiet = matchMedia("(prefers-reduced-motion: reduce)");
  const SUAU = "cubic-bezier(.2,.7,.3,1)";
  const entre = (v, a, b) => Math.min(b, Math.max(a, v));

  // El desplaçament suau, només un cop carregada: un enllaç a #marques hi ha d'anar directe.
  addEventListener("load", () => setTimeout(() => document.documentElement.classList.add("llest"), 300));

  // L'idioma del menú es tanca amb Escape o tocant fora.
  const idiomes = $(".idiomes");
  if (idiomes) {
    document.addEventListener("click", ev => { if (idiomes.open && !idiomes.contains(ev.target)) idiomes.open = false; });
    idiomes.addEventListener("keydown", ev => { if (ev.key === "Escape" && idiomes.open) { idiomes.open = false; $("summary", idiomes).focus(); } });
  }

  if ($(".filtres")) cercador();
  if ($(".mov .tir")) portada();

  /* ---------- Cercador ---------- */
  function cercador() {
    const form = $(".filtres"), camp = $("#cerca"), llista = $(".fitxes"), buit = $(".buit");
    const marcador = $(".marcador", form), unitat = $(".unitat", form), veu = $("[role=status]", form);
    const xips = $$(".xip", form), consell = $(".consell");
    const marques = $$("li", llista).map(li => ({
      li, tipus: li.dataset.t, sectors: li.dataset.s.split(" "), text: " " + li.dataset.q
    }));
    const estat = { q: "", sector: "", tipus: "" };
    let rellotge;

    // La mateixa regla que norm() a build.py.
    const norm = s => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f·]/g, "").replace(/[^\p{L}\p{N}]+/gu, " ").trim();

    // Paraules curtes: només a l'inici de paraula. Llargues, sense el plural i a qualsevol lloc.
    function hiEs(text, mot) {
      if (/[^\x00-\x7f]/.test(mot)) return text.includes(mot);
      if (mot.length > 3) mot = mot.replace(mot.length > 5 ? /e?s$/ : /s$/, "");
      return text.includes(mot.length > 3 ? mot : " " + mot);
    }

    // Quantes lletres separen dues paraules (canviar, treure, afegir o girar-ne dues de seguides).
    function distancia(a, b) {
      let abans = [], fila = Array.from({ length: b.length + 1 }, (_, j) => j);
      for (let i = 1; i <= a.length; i++) {
        const nova = [i];
        for (let j = 1; j <= b.length; j++) {
          nova[j] = Math.min(fila[j] + 1, nova[j - 1] + 1, fila[j - 1] + (a[i - 1] !== b[j - 1]));
          if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) nova[j] = Math.min(nova[j], abans[j - 2] + 1);
        }
        abans = fila; fila = nova;
      }
      return fila[b.length];
    }
    const sembla = (text, mot) => {
      if (mot.length < 4 || /[^\x00-\x7f]/.test(mot)) return hiEs(text, mot);
      const marge = mot.length > 7 ? 2 : 1;
      return hiEs(text, mot) || text.split(" ").some(p => p.length > 3 && Math.abs(p.length - mot.length) <= marge && distancia(p, mot) <= marge);
    };
    // Sector que hi encaixa quan la paraula és un tipus de lloc («pizza», «metge») i no una marca.
    const sectorDe = mots => xips.find(x => x.dataset.sector && mots.some(mot => mot.length > 2 &&
      (/[^\x00-\x7f]/.test(mot) ? x.dataset.mots.includes(mot) : x.dataset.mots.split(" ").some(p => p === mot || p + "s" === mot))));

    // Què surt amb el text escrit: coincidència directa; si no n'hi ha, el sector o les marques semblants.
    function perText(mots) {
      const directe = marques.map(m => mots.every(mot => hiEs(m.text, mot)));
      if (!mots.length) return { hi: directe };
      const sector = sectorDe(mots);
      if (directe.includes(true)) return { hi: directe, sector };
      const hi = marques.map(m => sector ? m.sectors.includes(sector.dataset.sector) : mots.every(mot => sembla(m.text, mot)));
      return { hi, sector, semblants: hi.includes(true) };
    }

    function aconsella({ sector, semblants }) {
      const parts = [];
      if (semblants) parts.push(consell.dataset.semblants.replace("{q}", () => estat.q.trim()));
      if (sector && !estat.sector) {
        const boto = Object.assign(document.createElement("button"), { type: "button", className: "xip", textContent: sector.textContent });
        boto.addEventListener("click", () => { estat.q = camp.value = ""; estat.sector = sector.dataset.sector; aplica(true); sector.focus({ preventScroll: true }); });
        parts.push(consell.dataset.sector + " ", boto);
      }
      consell.replaceChildren(...parts.map(p => typeof p === "string" ? Object.assign(document.createElement("span"), { textContent: p }) : p));
      consell.hidden = !parts.length;
    }

    function aplica(anima) {
      const troba = perText(norm(estat.q).split(" ").filter(Boolean));
      const passa = (m, i, sector, tipus) => troba.hi[i] && (!tipus || m.tipus === tipus) && (!sector || m.sectors.includes(sector));
      const surt = marques.map((m, i) => passa(m, i, estat.sector, estat.tipus));
      const n = surt.filter(Boolean).length;

      anima = anima && !quiet.matches;
      $$(".fantasma", llista).forEach(f => f.remove());
      const marc = llista.getBoundingClientRect();
      const abans = anima ? marques.map(m => m.li.hidden ? null : m.li.getBoundingClientRect()) : [];
      const cauen = [];
      if (anima) marques.forEach((m, i) => {
        const r = abans[i];
        if (surt[i] || !r || r.bottom < 0 || r.top > innerHeight) return;
        const f = m.li.cloneNode(true);
        f.classList.add("fantasma");
        f.inert = true;
        f.style.cssText = `left:${r.left - marc.left}px;top:${r.top - marc.top}px;width:${r.width}px;height:${r.height}px`;
        cauen.push(f);
      });

      marques.forEach((m, i) => {
        m.li.getAnimations().forEach(a => a.cancel());
        m.li.hidden = !surt[i];
      });
      buit.hidden = n > 0;

      if (anima) {
        llista.append(...cauen);
        cauen.forEach(f => {
          f.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, easing: "ease-in", fill: "forwards" }).onfinish = () => f.remove();
          $(".rajola", f).animate([{ transform: "none" }, { transform: "rotateX(-86deg)" }], { duration: 200, easing: "ease-in", fill: "forwards" });
        });
        const ara = marques.map(m => m.li.hidden ? null : m.li.getBoundingClientRect());
        marques.forEach((m, i) => {
          const a = abans[i], b = ara[i];
          if (!b || b.top > innerHeight && (!a || a.top > innerHeight)) return;
          const x = a ? a.left - b.left : 0, y = a ? a.top - b.top : 0;
          if (a && !x && !y) return;
          m.li.animate(a
            ? [{ transform: `translate(${x}px,${y}px)` }, { transform: "none" }]
            : [{ opacity: 0, transform: "perspective(700px) rotateX(64deg)", transformOrigin: "50% 100%" }, { opacity: 1, transform: "none", transformOrigin: "50% 100%" }],
            { duration: 260, easing: SUAU });
        });
      }

      xips.forEach(x => {
        const grup = "sector" in x.dataset ? "sector" : "tipus";
        const valor = x.dataset[grup], tots = !valor;
        x.setAttribute("aria-pressed", tots ? !estat.sector && !estat.tipus && !estat.q.trim() : valor === estat[grup]);
        // Un filtre que no donaria cap marca s'apaga.
        x.disabled = !tots && valor !== estat[grup] && !marques.some((m, i) =>
          grup === "sector" ? passa(m, i, valor, estat.tipus) : passa(m, i, estat.sector, valor));
      });
      aconsella(troba);
      const frase = n === 1 ? veu.dataset.una : veu.dataset.moltes;
      compta(n, anima);
      unitat.textContent = frase;
      clearTimeout(rellotge);
      rellotge = setTimeout(() => {
        veu.textContent = n ? (troba.semblants ? $("span", consell).textContent + " " : "") + `${n} ${frase}` : veu.dataset.buit;
        desa();
      }, 350);
    }

    // Marcador de pista: només giren les xifres que canvien.
    function compta(n, anima) {
      const xifres = [...String(n).padStart(2, "0")];
      if (marcador.children.length !== xifres.length)
        marcador.replaceChildren(...xifres.map(() => document.createElement("i")));
      xifres.forEach((x, i) => {
        const pala = marcador.children[i];
        if (pala.textContent === x) return;
        pala.textContent = x;
        if (anima) pala.animate([{ transform: "rotateX(-85deg)" }, { transform: "none" }], { duration: 200, easing: SUAU });
      });
    }

    // L'adreça guarda el filtre: es pot compartir i obre directament les marques.
    function desa() {
      const p = new URLSearchParams(location.search);
      for (const k in estat) estat[k] ? p.set(k, estat[k]) : p.delete(k);
      const filtre = Object.values(estat).some(Boolean);
      history.replaceState(null, "", location.pathname + (p.size ? "?" + p : "") + (filtre ? "#marques" : ""));
    }

    camp.addEventListener("input", () => { estat.q = camp.value; aplica(true); });
    form.addEventListener("submit", ev => {
      ev.preventDefault();
      if (matchMedia("(pointer: coarse)").matches) camp.blur();
    });
    form.addEventListener("click", ev => {
      const x = ev.target.closest(".xip");
      if (!x) return;
      const grup = "sector" in x.dataset ? "sector" : "tipus";
      if (!x.dataset[grup]) estat.q = estat.sector = estat.tipus = camp.value = "";      // «Tots» ho treu tot
      else estat[grup] = x.getAttribute("aria-pressed") === "true" ? "" : x.dataset[grup];
      aplica(true);
    });
    $("button", buit).addEventListener("click", () => {
      estat.q = estat.sector = estat.tipus = camp.value = "";
      aplica(true);
      camp.focus({ preventScroll: true });
    });

    const p = new URLSearchParams(location.search);
    camp.value = estat.q = p.get("q") || "";
    for (const k of ["sector", "tipus"]) if (xips.some(x => x.dataset[k] && x.dataset[k] === p.get(k))) estat[k] = p.get(k);
    compta(marques.length);
    if (estat.q || estat.sector || estat.tipus) aplica(false);
  }

  /* ---------- Portada ---------- */
  function portada() {
    const hero = $(".hero"), tir = $(".tir"), pla = $(".pla", tir), camera = $(".camera", tir), text = $(".tir-text", tir);
    const tira = $(".tira"), fitxes = $$(".fitxa", tira);
    const album = $$(".album figure").map(f => [f, $("img", f)]), llista = $(".ciutats"), ciutats = $$("li", llista);
    const peu = $(".peu"), num = $("b i", peu), nom = $(".nom", peu), noms = hero.dataset.noms.split("|");
    const escenes = $$("[data-escena]", hero);
    const suau = (v, a, b) => { v = entre((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
    const mescla = (a, b, t) => a + (b - a) * t;
    let W, H, dpr, dret, ara = 0, temps = 0, peticio = 0, visible = true, actual = -1;
    let rx = 0, ry = 0, vx = 0, vy = 0;                 // punter: paral·laxi suau
    // Les lletres de cada escena s'apaguen abans que l'escena següent les arribi a tapar.
    const lletres = [".gira", ".equip", ".barri"].map(s => $$(".eyebrow,h2,.xifra,.album figcaption", $(s, hero)).map(el => ({ el, baix: 0, o: 1 })));
    const tactil = matchMedia("(pointer: coarse)").matches;
    let mides = null, qual = 1, lentes = 0;                          // posicions desades i qualitat segons l'aparell
    const xarxa = navigator.connection, lent = !!xarxa && (xarxa.saveData || /2g|3g/.test(xarxa.effectiveType || ""));   // connexió fluixa: la meitat de fotogrames
    elTir();

    function mida() {
      W = pla.clientWidth; H = pla.clientHeight; dret = W < H;
      dpr = Math.min(devicePixelRatio || 1, 2) * qual;
      mides = { fitxes: fitxes.map(f => f.offsetLeft + f.offsetWidth / 2), ciutats: ciutats.map(c => c.offsetTop - ciutats[0].offsetTop) };
      lletres.forEach(l => l.forEach(x => { x.baix = x.el.getBoundingClientRect().bottom - x.el.closest(".pla").getBoundingClientRect().top; }));
      // Lloc de cada ciutat amb la llista sense desplaçar, i on acaba el títol quan és a sobre (vertical).
      llista.style.transform = "";
      mides.quieta = getComputedStyle(llista).getPropertyValue("--quieta").trim() === "1";     // vertical: totes les ciutats alhora
      if (mides.quieta) ciutats.forEach(c => { c.style.opacity = ""; delete c.dataset.v; });
      const dalt = $(".pla", escenes[4]).getBoundingClientRect().top, titol = $(".rotul", escenes[4]).getBoundingClientRect();
      mides.sostre = titol.right > llista.getBoundingClientRect().left + 20 ? titol.bottom - dalt : 0;
      mides.topall = 0;
      mides.lloc = ciutats.map(c => { const l = [...c.children].map(x => x.getBoundingClientRect()); return [Math.min(...l.map(x => x.top)) - dalt, Math.max(...l.map(x => x.bottom)) - dalt]; });
      mides.topall = Math.max(0, mides.lloc.at(-1)[1] - H * .82);       // la llista s'atura amb l'última ciutat a baix, sense mig vermell buit
      gira.mida();
      gira.joc(dret && W < 700 ? "m" : "d");
      demana();
    }

    /* El tir: un vídeo curt que cau sol en obrir la pàgina. Amb la xarxa quieta espera uns segons i en cau un altre.
       Si el navegador no deixa reproduir (estalvi de bateria o de dades), hi queda la foto de la pilota dins l'aro. */
    function elTir() {
      const v = $("video", camera), foto = () => tir.classList.add("foto");
      let rellotge = 0, aprop = true, tirs = 0;
      const juga = () => {
        clearTimeout(rellotge); rellotge = 0;
        if (!aprop || document.hidden || !v.paused) return;
        v.play().then(() => { tirs++; tir.classList.add("viu"); tir.classList.remove("foto"); }, e => { if (e.name === "NotAllowedError") foto(); });
      };
      const espera = ms => { clearTimeout(rellotge); rellotge = setTimeout(juga, ms); };
      v.muted = true;
      v.src = matchMedia("(max-aspect-ratio:1/1)").matches ? v.dataset.m : v.dataset.d;
      v.addEventListener("canplaythrough", () => espera(350), { once: true });
      v.addEventListener("ended", () => { if (tirs < 6) espera(3600); });
      new IntersectionObserver(([ev]) => {                // en tornar a dalt, un altre tir de seguida
        const abans = aprop; aprop = ev.intersectionRatio > .35;
        if (aprop && !abans && v.readyState > 2) espera(150);
      }, { threshold: [0, .35, .7] }).observe(text);
      document.addEventListener("visibilitychange", () => { if (!document.hidden && v.readyState > 2 && tirs < 6) espera(600); });
    }

    /* Làmines: 5 formes, 48 posicions de gir cadascuna, renderitzades amb Blender. */
    const full = new Image(), C = 144;
    let fulles = false;
    full.decoding = "async"; full.onload = () => { fulles = true; };
    // Res de l'escena de la pilota no es baixa fins que algú comença a baixar per la pàgina.
    const baixant = new Promise(r => {
      if (scrollY > 0) return r();
      const va = () => { if (scrollY > 0) { removeEventListener("scroll", va); r(); } };
      addEventListener("scroll", va, { passive: true });
    });
    const aLaVora = el => new Promise(r => new IntersectionObserver(([ev], o) => { if (ev.isIntersecting) { o.disconnect(); r(); } }, { rootMargin: "60% 0px" }).observe(el));
    let llavor = 7; const atzar = () => (llavor = llavor * 16807 % 2147483647) / 2147483647;
    const volen = Array.from({ length: innerWidth < 700 ? 20 : 34 }, (_, i) => ({ x: atzar(), y: atzar() * 1.2, z: .45 + atzar() ** 2 * 1.05, t: i % 6 === 5 ? 4 : i % 4, f: atzar() * 40, v: .0045 + atzar() * .005, k: atzar(), r: atzar() * 6 }));
    function lamina(c, p, x, y, mida, o) {
      if (!fulles) return;
      const g = (temps * p.v + p.f + gira.f * .3) % 48, a = Math.floor(g), q = g - a, m = mida / 2;
      const cos = Math.cos(p.r + temps * .00018), sin = Math.sin(p.r + temps * .00018), T = c.getTransform();
      c.transform(cos, sin, -sin, cos, x, y);
      for (const [k, al] of [[a, 1], [(a + 1) % 48, q]]) {
        c.globalAlpha = o * al;
        c.drawImage(full, k % 24 * C, (p.t * 2 + (k > 23)) * C, C, C, -m, -m, mida, mida);
      }
      c.setTransform(T); c.globalAlpha = 1;
    }

    /* La pilota cau del cèrcol i gira sencera davant de les lletres. */
    const gira = (() => {
      const pantalla = $(".gira"), tela = $(".volta", pantalla), c = tela.getContext("2d"), ombra = $(".ombra", pantalla), lead = $(".lead", pantalla);
      const lletres = $$("h2 i", pantalla), M = 72;
      let blobs = [], mapes = new Map(), oberts = new Set(), set = "", meu = 0, prop = false, encesos = -1;
      const me = { f: 0, mida, joc, pas };
      function mida() {
        tela.width = Math.round(W * dpr); tela.height = Math.round(H * dpr);
        c.imageSmoothingQuality = "high";
      }
      function joc(nou) {
        if (nou === set) return;
        set = nou; meu++; mapes.forEach(m => m.close()); mapes = new Map(); oberts = new Set(); blobs = [];
        if (prop) baixaTot();
      }
      baixant.then(() => aLaVora(pantalla)).then(() => { prop = true; full.src = "/assets/hero/gira/lamines.webp"; if (set) baixaTot(); });
      async function baixaTot() {
        const jo = meu, cua = new Set([0]);
        for (const k of [8, 4, 2, 1]) for (let i = 0; i < M; i += k) cua.add(i);
        if (document.readyState !== "complete") await new Promise(r => addEventListener("load", r, { once: true }));   // primer, la foto de portada
        await Promise.all(Array.from({ length: 6 }, async () => {
          for (const i of cua) {
            if (jo !== meu) return;
            cua.delete(i);
            if (i % 2 && (lent || tactil)) continue;          // al mòbil i la tauleta, la meitat de fotogrames
            try {
              const r = await fetch(`/assets/hero/gira/${set}/${String(i).padStart(3, "0")}.webp`), b = r.ok && await r.blob();
              if (jo !== meu) return;
              if (b) blobs[i] = b;
            } catch { /* es pinta el més proper */ }
          }
        }));
      }
      const aprop = (i, hi) => { for (let d = 0; d < M; d++) { if (hi(i - d)) return i - d; if (hi(i + d)) return i + d; } return -1; };
      function obre(i) {
        if (!blobs[i] || mapes.has(i) || oberts.has(i)) return;
        const jo = meu; oberts.add(i);
        createImageBitmap(blobs[i]).then(m => { if (jo !== meu) return m.close(); oberts.delete(i); mapes.set(i, m); }, () => { oberts.delete(i); blobs[i] = null; });
      }
      function imatge(i) {
        const p = aprop(i, k => blobs[k]);
        if (p < 0) return null;
        obre(p);
        for (let d = 1; d <= 5 && oberts.size < 8; d++) { obre(i + d); obre(i - d); }
        const k = aprop(i, q => mapes.has(q));
        for (const [q, m] of mapes) if (q !== k && q !== p && Math.abs(q - i) > 8) { m.close(); mapes.delete(q); }
        return k < 0 ? null : mapes.get(k);
      }
      // «dins»: quant ha pujat la pantalla; «q»: recorregut propi; «fora»: quant l'ha tapada la següent.
      function pas(dins, q, fora, dt) {
        // Entra girant de pressa, s'alenteix amb el logotip de cara i torna a marxar girant.
        const vol = q < .3 ? mescla(0, 30, dins * .4 + q / .3 * .6) : q < .72 ? mescla(30, 50, (q - .3) / .42) : mescla(50, M - 1, (q - .72) / .28);
        me.f = Math.abs(vol - me.f) < .02 ? vol : me.f + (vol - me.f) * (1 - Math.exp(-dt / 55));
        const U = H - 56;                                       // lliure per damunt de la barra de baix
        const costat = dret ? Math.min(W * .86, U * .46) : Math.min(U * .53, W * .34);
        const cx = W * (dret ? .5 : .245) + rx * 10, cau = (1 - dins) ** 1.4 * H * 1.25, marxa = fora * fora * H * .9;
        const cy = U * (dret ? .755 : .722) - cau + marxa + Math.sin(temps * .0011) * H * .007 + ry * 6;
        const n = Math.round(entre(dins * 1.25 - .35 + q * 2.4, 0, 1) * lletres.length);
        if (n !== encesos) { encesos = n; lletres.forEach((l, i) => l.classList.toggle("enc", i < n)); }
        const a = suau(dins, .55, 1) * (1 - fora);
        lead.style.opacity = (suau(dins, .7, 1) * (1 - suau(fora, 0, .1))).toFixed(3);
        ombra.style.opacity = a.toFixed(3);
        c.setTransform(dpr, 0, 0, dpr, 0, 0);
        c.clearRect(0, 0, W, H);
        const plou = davant => {
          for (const p of volen) {
            if ((p.z > .8) !== davant) continue;
            const y = (p.y + temps * .000016 * p.z + (q + dins * .4) * .5 * p.z) % 1.2 - .1;
            const x = .5 + (p.x - .5) * .98 + Math.sin(temps * .0004 + p.f) * .012 + rx * .012 * p.z;
            lamina(c, p, x * W, y * H, (dret ? W * .15 : H * .078) * p.z, suau(dins, .3, .9) * (dret ? 1 - suau(x, .32, .4) * (1 - suau(y, .1, .14)) : 1) * suau(y, -.1, 0) * (1 - suau(y, .84, .93)));
          }
        };
        plou(false);
        const m = imatge(entre(Math.round(me.f), 0, M - 1));
        if (m) c.drawImage(m, cx - costat / 2, cy - costat / 2, costat, costat);
        plou(true);
      }
      return me;
    })();

    // Part del recorregut feta; «cua» són les pantalles que l'escena passa fixa sense comptar.
    const fet = (r, cua) => entre(-r.top / Math.max(1, r.height - H * cua), 0, 1);
    // Passos amb pausa: el mateix ritme per a les fotos i per a les ciutats.
    const passos = (q, n) => { q *= n - 1; const i = Math.min(n - 2, Math.floor(q)); return [i, suau(q - i, .2, .8)]; };

    function pas(t) {
      peticio = 0;
      const cru = t - temps, dt = Math.min(50, cru || 16); temps = t;
      // Aparell que no arriba a 40 imatges per segon: menys píxels, moviment fluid.
      if (cru < 200) lentes = entre(lentes + (cru > 25 ? 1 : -1), 0, 30);
      if (lentes === 30 && qual > .5) { qual *= .75; lentes = 0; mida(); }
      const [r, p, e, b, m] = escenes.map(s => s.getBoundingClientRect());
      if (p.top > 0) {
        // La càmera s'hi acosta i baixa amb la pilota mentre l'escena següent puja.
        const vol = entre(-r.top / H, 0, 1);
        ara = Math.abs(vol - ara) < .001 ? vol : ara + (vol - ara) * (1 - Math.exp(-dt / 40));
        rx += (vx - rx) * .05; ry += (vy - ry) * .05;
        camera.style.transform = `translate3d(${(-rx * 9).toFixed(2)}px,${(-ry * 6 - ara * H * .16).toFixed(2)}px,0) scale(${(1.02 + ara * .34).toFixed(4)})`;
        const o = 1 - suau(ara, .06, .34);
        text.style.opacity = o; text.style.transform = `translateY(${(-suau(ara, 0, .45) * 70).toFixed(1)}px)`;
        text.style.visibility = o ? "" : "hidden";
      }
      if (p.top < H && e.top > 0) gira.pas(1 - entre(p.top / H, 0, 1), fet(p, 2), 1 - entre(e.top / H, 0, 1), dt);
      if (e.top < H && b.top > 0) {
        const x = -fet(e, 2) * (mides.fitxes.at(-1) - W / 2) + entre(e.top / H, 0, 1) * W * .2;
        tira.style.transform = `translateX(${x.toFixed(1)}px)`;
        fitxes.forEach((f, i) => {
          const d = (x + mides.fitxes[i] - W / 2) / W;
          if (Math.abs(d) < 1.2) { f.style.setProperty("--n", (-d * W * .16).toFixed(1) + "px"); f.style.setProperty("--j", (d * W * .10).toFixed(1) + "px"); }
        });
      }
      if (b.top < H && m.top > 0) {
        const [i, k] = passos(fet(b, 2), album.length);
        album.forEach(([f, im], o) => {                     // cada foto puja i tapa l'anterior, mai el títol
          const v = o <= i ? 1 : o === i + 1 ? k : 0;
          if (o) f.style.clipPath = `inset(${((1 - v) * 100).toFixed(2)}% 0 0)`;
          im.style.transform = `translateY(${((1 - v) * 14 - (o === i ? k * 8 : 0)).toFixed(2)}%)`;
        });
      }
      if (!mides.quieta && m.top < H && m.bottom > 0) {
        const [i, k] = passos(fet(m, 1), ciutats.length);
        const puja = Math.min(mides.topall, mescla(mides.ciutats[i], mides.ciutats[i + 1], k)), y0 = Math.max(0, m.top) - puja;
        llista.style.transform = `translateY(${(-puja).toFixed(1)}px)`;
        // Una ciutat s'apaga abans de passar per sota del títol o de la barra de baix.
        ciutats.forEach((c, o) => {
          c.classList.toggle("ara", o === i + (k > .5));
          const [a, z] = mides.lloc[o], v = (suau(y0 + a - mides.sostre, 0, H * .05) * suau(H - 58 - y0 - z, 0, H * .07)).toFixed(2);
          if (c.dataset.v !== v) { c.dataset.v = v; c.style.opacity = v; }
        });
      }
      [e, b, m].forEach((seg, i) => lletres[i].forEach(x => {
        const baix = Math.min(x.baix + 8, H * .94), o = +suau(seg.top, baix, Math.min(H, baix + H * .22)).toFixed(2);
        if (o !== x.o) { x.o = o; x.el.style.opacity = o === 1 ? "" : o; }
      }));
      let n = 0;
      [r, p, e, b, m].forEach((s, i) => { if (s.top < H - 56) n = i; });
      peu.style.setProperty("--q", fet([r, p, e, b, m][n], n < 4 ? 2 : 1).toFixed(4));
      if (n !== actual) { actual = n; num.textContent = "0" + (n + 1); nom.textContent = noms[n]; peu.className = "peu " + escenes[n].dataset.escena; }
      demana();
    }
    const demana = () => { if (visible && W && !peticio && !document.hidden) peticio = requestAnimationFrame(pas); };

    if (matchMedia("(hover:hover)").matches) addEventListener("pointermove", e => { vx = e.clientX / innerWidth * 2 - 1; vy = e.clientY / innerHeight * 2 - 1; }, { passive: true });
    new IntersectionObserver(([ev]) => { visible = ev.isIntersecting; demana(); }).observe(hero);
    document.addEventListener("visibilitychange", demana);
    new ResizeObserver(mida).observe(pla);
    document.fonts?.ready.then(mida);
    // «Ves a les marques» hi va directe, sense passar tota la portada per davant.
    $(".salta", peu).addEventListener("click", ev => {
      ev.preventDefault();
      const cap = $("#marques");
      cap.scrollIntoView({ behavior: "instant" });
      history.replaceState(null, "", "#marques");
      cap.tabIndex = -1; cap.focus({ preventScroll: true });
    });
    // «Baixa» porta a l'escena següent; des de l'última, al cercador.
    $(".baixa", peu).addEventListener("click", ev => {
      const s = escenes[actual + 1];
      if (s) { ev.preventDefault(); scrollTo({ top: s.getBoundingClientRect().top + scrollY, behavior: quiet.matches ? "auto" : "smooth" }); }
    });
  }
})();
