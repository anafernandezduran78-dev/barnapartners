/* Home de barnapartners.eu: cercador de marques i dominó del hero.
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

  if ($(".filtres")) cercador();
  if ($(".mov .cascada")) domino($(".cascada"));
  video($(".hero-media video"));

  /* ---------- Cercador ---------- */
  function cercador() {
    const form = $(".filtres"), camp = $("#cerca"), llista = $(".fitxes"), buit = $(".buit");
    const marcador = $(".marcador", form), unitat = $(".unitat", form), veu = $("[role=status]", form);
    const xips = $$(".xip", form);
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

    function aplica(anima) {
      const mots = norm(estat.q).split(" ").filter(Boolean);
      const surt = marques.map(m =>
        (!estat.tipus || m.tipus === estat.tipus) &&
        (!estat.sector || m.sectors.includes(estat.sector)) &&
        mots.every(mot => hiEs(m.text, mot)));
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
        x.setAttribute("aria-pressed", x.dataset[grup] === estat[grup]);
      });
      const frase = n === 1 ? veu.dataset.una : veu.dataset.moltes;
      compta(n, anima);
      unitat.textContent = frase;
      clearTimeout(rellotge);
      rellotge = setTimeout(() => {
        veu.textContent = n ? `${n} ${frase}` : veu.dataset.buit;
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
      estat[grup] = x.getAttribute("aria-pressed") === "true" ? "" : x.dataset[grup];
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

  /* ---------- Dominó ---------- */
  function domino(caixa) {
    const ENTRADA = 15, TOTAL = 143;     // la pilota cau (15 fotogrames) i tomba el dominó (128)
    // Fotograma del dominó a partir del qual cada partner és el que es llegeix millor, en l'ordre de PARTNERS.
    const TORNS = [14, 23, 26, 28, 32, 34, 37, 40, 43, 45, 48, 50, 52, 58, 60, 62, 66, 68, 71, 73, 75, 80, 82, 84, 88,
      91, 93, 96, 98, 100, 105, 107, 109].map(v => v + ENTRADA - .5);
    const FINAL = ENTRADA + 117;
    // El joc «m» és el retall central per a mòbil, amb un fotograma de cada dos.
    const JOCS = { d: { pas: 1, x: 0, w: 1 }, m: { pas: 2, x: .33, w: .54 } };
    const VEINS = 8;                     // fotogrames descodificats a banda i banda
    const TEXT = .8;                     // a partir d'aquí el fotograma sempre és buit: hi va el text

    const escena = $(".escena", caixa), tela = $("canvas", escena), llenc = tela.getContext("2d");
    const num = $(".cau-n b", escena), nom = $(".cau-nom", escena), sector = $(".cau-s", escena);
    const partners = $$(".fitxes li[data-i]").sort((a, b) => a.dataset.i - b.dataset.i)
      .map(li => [$("b", li).textContent, $(".sector", li)?.textContent || ""]);
    const dret = matchMedia("(max-aspect-ratio: 23/20)");

    let W, H, ample, alt, ox, oy, dpr, joc, n;
    let blobs = [], mapes = new Map(), oberts = new Set(), torn = 0;
    let ara = -1, abans = 0, partner = -1, peticio = 0, visible = false, darrer = "";

    function mida() {
      W = escena.clientWidth; H = escena.clientHeight;
      dpr = Math.min(devicePixelRatio || 1, 2);
      tela.width = Math.round(W * dpr); tela.height = Math.round(H * dpr);
      llenc.imageSmoothingQuality = "high";
      let vista;
      if (dret.matches) {                // vertical: escena a baix, text a dalt
        ample = Math.max(H * .68 * 1.6, W * 1.02); alt = ample / 1.6;
        vista = W / ample;
        ox = -entre(.6 - vista / 2, 0, 1 - vista) * ample; oy = H - alt;
      } else {                           // horitzontal: escena a l'esquerra, text a la dreta
        alt = H; ample = H * 1.6; vista = 1; oy = 0;
        const corre = entre((ample * TEXT + 354 - W) / ample, 0, .26);
        ox = -corre * ample;
        escena.style.setProperty("--tx", Math.round((TEXT - corre) * ample) + "px");
      }
      const nou = vista <= .5 ? "m" : "d";
      if (nou !== joc) { joc = nou; carrega(); }
      darrer = "";
      demana();
    }

    // De gruixut a fi: amb pocs fotogrames ja es mou, i es va omplint.
    function carrega() {
      const meu = ++torn, carpeta = joc;
      n = Math.ceil(TOTAL / JOCS[joc].pas);
      mapes.forEach(m => m.close());
      blobs = []; mapes = new Map(); oberts = new Set();
      const cua = new Set([0, n - 1]);
      for (const k of [16, 8, 4, 2, 1]) for (let i = 0; i < n; i += k) cua.add(i);
      const fil = async () => {
        for (const i of cua) {
          cua.delete(i);
          try {
            const r = await fetch(`/assets/hero/${carpeta}/${String(i).padStart(3, "0")}.webp`);
            const b = r.ok && await r.blob();
            if (meu !== torn) return;
            if (b) { blobs[i] = b; demana(); }
          } catch { /* sense aquest fotograma es pinta el més proper */ }
        }
      };
      for (let k = 0; k < 6; k++) fil();
    }

    const proper = (i, hi) => {
      for (let d = 0; d < n; d++) { if (hi(i - d)) return i - d; if (hi(i + d)) return i + d; }
      return -1;
    };

    function obre(i) {
      if (!blobs[i] || mapes.has(i) || oberts.has(i)) return;
      const meu = torn;
      oberts.add(i);
      createImageBitmap(blobs[i]).then(m => {
        if (meu !== torn) return m.close();
        oberts.delete(i); mapes.set(i, m); demana();
      }, () => { oberts.delete(i); blobs[i] = null; });
    }

    function fotograma(i) {
      const p = proper(i, k => blobs[k]);
      if (p < 0) return null;
      obre(p);
      for (let d = 1; d <= VEINS; d++) { obre(i + d); obre(i - d); }
      const k = proper(i, q => mapes.has(q));
      for (const [q, m] of mapes) if (q !== k && q !== p && Math.abs(q - i) > VEINS + 3) { m.close(); mapes.delete(q); }
      return k < 0 ? null : [k, mapes.get(k)];
    }

    function pinta(y) {
      const f = fotograma(entre(Math.round(ara / JOCS[joc].pas), 0, n - 1));
      if (!f) return;
      const tanca = dret.matches ? 0 : entre((ara - ENTRADA - 104) / 22, 0, 1);
      const x = ox - .12 * ample * tanca * tanca * (3 - 2 * tanca);
      const vora = dret.matches ? 1 : entre(-y / (H * .3), 0, 1);  // el pal no es talla en sec mentre l'escena entra
      const clau = [f[0], x.toFixed(1), vora.toFixed(2)].join();
      if (clau === darrer) return;
      darrer = clau;
      llenc.setTransform(dpr, 0, 0, dpr, 0, 0);
      llenc.clearRect(0, 0, W, H);
      llenc.drawImage(f[1], x + JOCS[joc].x * ample, oy, JOCS[joc].w * ample, alt);
      if (vora) {
        const g = llenc.createLinearGradient(0, oy, 0, oy + alt * .16);
        g.addColorStop(0, `rgba(0,0,0,${vora})`); g.addColorStop(1, "transparent");
        llenc.globalCompositeOperation = "destination-out";
        llenc.fillStyle = g; llenc.fillRect(0, oy, W, alt * .16 + 1);
        llenc.globalCompositeOperation = "source-over";
      }
    }

    function text() {
      let q = TORNS.findIndex(v => v > ara);
      if (q < 0) q = TORNS.length;
      escena.dataset.fase = ara >= FINAL ? "final" : q ? "cau" : "";
      if (q === partner) return;
      partner = q;
      num.textContent = String(q).padStart(2, "0");
      if (q) [nom.textContent, sector.textContent] = partners[q - 1];
    }

    function pas(t) {
      peticio = 0;
      const y = -caixa.getBoundingClientRect().top, volta = caixa.offsetHeight - H;
      const terra = .15 * H, escut = volta - .45 * H;
      const vol = entre(y < terra
        ? ENTRADA * (y + .4 * H) / (terra + .4 * H)
        : ENTRADA + (TOTAL - 1 - ENTRADA) * (y - terra) / (escut - terra), 0, TOTAL - 1);
      if (ara < 0) ara = vol;
      const falta = vol - ara, dt = Math.min(64, t - abans || 16);
      abans = t;
      ara = Math.abs(falta) < .04 ? vol : ara + falta * (1 - Math.exp(-dt / 70));
      pinta(y); text();
      if (ara !== vol) demana();
    }

    const demana = () => { if (visible && joc && !peticio) peticio = requestAnimationFrame(pas); };

    new IntersectionObserver(([ev]) => {
      visible = ev.isIntersecting;
      if (!visible) ara = -1;
      demana();
    }, { rootMargin: "10% 0px" }).observe(caixa);
    addEventListener("scroll", demana, { passive: true });
    const engega = () => { mida(); new ResizeObserver(mida).observe(escena); };
    if (document.readyState === "complete") engega(); else addEventListener("load", engega);
  }

  /* ---------- Vídeo de la pilota ---------- */
  function video(v) {
    if (!v) return;
    if (quiet.matches) { v.autoplay = false; v.pause(); v.currentTime = 0; return; }
    new IntersectionObserver(([ev]) => ev.isIntersecting ? v.play().catch(() => {}) : v.pause()).observe(v);
  }
})();
