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

  if ($(".filtres")) cercador();
  if ($(".mov .tir")) portada();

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

  /* ---------- Portada ---------- */
  function portada() {
    const N = 122, FW = 1600, FH = 900;
    // Centre i radi de la pilota a cada fotograma (en fraccions de la imatge), per a les guspires.
    const CAMI = [[0.4472,0.2725,0.0378],[0.448,0.2668,0.0378],[0.4493,0.2582,0.0379],[0.4509,0.2467,0.038],[0.4529,0.2337,0.038],[0.455,0.2236,0.0381],[0.457,0.22,0.0379],[0.4589,0.2246,0.0376],[0.4606,0.2373,0.0372],[0.4622,0.2566,0.0366],[0.4635,0.28,0.0359],[0.4648,0.3048,0.0351],[0.466,0.3282,0.0344],[0.4673,0.3478,0.0337],[0.4688,0.3619,0.0332],[0.4703,0.3694,0.0329],[0.472,0.3697,0.0327],[0.4739,0.3633,0.0328],[0.476,0.3514,0.033],[0.4781,0.3365,0.0334],[0.4803,0.3221,0.0339],[0.4824,0.309,0.0344],[0.4844,0.2973,0.0349],[0.4865,0.2874,0.0355],[0.4885,0.2792,0.0361],[0.4905,0.2729,0.0367],[0.4925,0.2687,0.0374],[0.4946,0.2667,0.0381],[0.4967,0.2669,0.0389],[0.4989,0.2695,0.0397],[0.5012,0.2745,0.0406],[0.5035,0.2817,0.0416],[0.5062,0.2888,0.0426],[0.5093,0.2943,0.0439],[0.5129,0.2968,0.0454],[0.5171,0.2958,0.0472],[0.5222,0.2912,0.0492],[0.528,0.283,0.0516],[0.5347,0.2719,0.0541],[0.5422,0.2589,0.0569],[0.5506,0.2452,0.0599],[0.5596,0.2325,0.0629],[0.569,0.2227,0.066],[0.5788,0.2177,0.0691],[0.5885,0.2192,0.072],[0.598,0.2285,0.0746],[0.6068,0.2461,0.077],[0.6148,0.2717,0.0791],[0.6218,0.3036,0.0808],[0.6277,0.3392,0.0822],[0.6326,0.3747,0.0835],[0.629,0.3882,0.084],[0.6256,0.4009,0.0845],[0.6223,0.4129,0.0851],[0.6191,0.4241,0.0857],[0.616,0.4347,0.0864],[0.6128,0.4447,0.0872],[0.6095,0.4542,0.088],[0.606,0.4631,0.089],[0.6022,0.4717,0.0901],[0.5981,0.4799,0.0913],[0.5937,0.4879,0.0927],[0.5889,0.4956,0.0942],[0.5839,0.5032,0.0959],[0.5786,0.5107,0.0977],[0.5729,0.518,0.0997],[0.567,0.5254,0.1018],[0.5609,0.5329,0.1041],[0.5545,0.5404,0.1065],[0.548,0.5482,0.1091],[0.5413,0.5561,0.1118],[0.5345,0.5643,0.1146],[0.5276,0.5728,0.1174],[0.5207,0.5817,0.1204],[0.514,0.591,0.1233],[0.5073,0.6006,0.1263],[0.501,0.6107,0.1292],[0.4949,0.6213,0.1319],[0.4893,0.6322,0.1346],[0.4841,0.6436,0.137],[0.4795,0.6553,0.1392],[0.4755,0.6673,0.1411],[0.4721,0.6795,0.1427],[0.4694,0.692,0.144],[0.4673,0.7046,0.1451],[0.4657,0.7173,0.1458],[0.4646,0.73,0.1463],[0.4639,0.7427,0.1467],[0.4633,0.7554,0.1469],[0.4628,0.7681,0.1472],[0.4623,0.781,0.1474],[0.4619,0.7939,0.1477],[0.4614,0.8068,0.1479],[0.461,0.8199,0.1482],[0.4605,0.833,0.1484],[0.4601,0.8463,0.1487],[0.4597,0.8597,0.1489],[0.4593,0.8731,0.1492],[0.4589,0.8868,0.1494],[0.4586,0.9005,0.1497],[0.4582,0.9144,0.15],[0.4579,0.9284,0.1502],[0.4575,0.9426,0.1505],[0.4572,0.9569,0.1508],[0.4569,0.9714,0.1511],[0.4566,0.9861,0.1514],[0.4563,1.0009,0.1516],[0.456,1.016,0.1519],[0.4557,1.0312,0.1522],[0.4554,1.0466,0.1525],[0.4551,1.0622,0.1528],[0.4548,1.0781,0.1531],[0.4546,1.0941,0.1534],[0.4543,1.1104,0.1537],[0.454,1.1269,0.1541],[0.4538,1.1436,0.1544],[0.4535,1.1605,0.1547],[0.4533,1.1777,0.155],[0.4531,1.1952,0.1554],[0.4528,1.2129,0.1557],[0.4526,1.2308,0.1561],[0.4524,1.2491,0.1564]];
    // On queda la mà de la jugadora quan la càmera es mou (mateixes unitats).
    const MANS = [[0.4472,0.2725,0.0378],[0.4472,0.2725,0.0378],[0.4472,0.2725,0.0378],[0.4472,0.2725,0.0378],[0.4471,0.2735,0.0377],[0.4468,0.2797,0.0376],[0.446,0.2941,0.0374],[0.4449,0.3178,0.037],[0.4433,0.3502,0.0364],[0.4414,0.3891,0.0356],[0.4391,0.4318,0.0348],[0.4367,0.4752,0.034],[0.4341,0.5168,0.0331],[0.4315,0.5541,0.0324],[0.4287,0.5857,0.0318],[0.4258,0.6108,0.0313],[0.4228,0.6292,0.031],[0.4195,0.6416,0.0309],[0.4159,0.649,0.031],[0.412,0.6535,0.0311],[0.4078,0.6578,0.0313],[0.4033,0.6624,0.0315],[0.3984,0.6674,0.0317],[0.3933,0.6726,0.0319],[0.3878,0.6782,0.0322],[0.3821,0.6841,0.0324],[0.3761,0.6903,0.0327],[0.3698,0.6967,0.033],[0.3633,0.7034,0.0332],[0.3566,0.7104,0.0335],[0.3497,0.7175,0.0338],[0.3427,0.7245,0.0341],[0.3354,0.7297,0.0345],[0.3278,0.7318,0.035],[0.32,0.7298,0.0355],[0.3118,0.7228,0.0362],[0.3033,0.7105,0.037],[0.2946,0.6927,0.0379],[0.2856,0.6694,0.0389],[0.2766,0.6411,0.0399],[0.2676,0.6087,0.041]];
    const hero = $(".hero"), tir = $(".tir"), pla = $(".pla", tir), bola = $(".bola", tir), llum = $(".guspires", tir);
    const jug = $(".jug", tir), pilota = $(".pilota", tir), fons = $(".fons", tir), text = $(".tir-text", tir);
    const tira = $(".tira"), fitxes = $$(".fitxa", tira);
    const album = $$(".album figure").map(f => [f, $("img", f)]), llista = $(".ciutats"), ciutats = $$("li", llista);
    const peu = $(".peu"), num = $("b i", peu), nom = $(".nom", peu), noms = hero.dataset.noms.split("|");
    const escenes = $$("[data-escena]", hero);
    const cb = bola.getContext("2d"), cl = llum.getContext("2d");
    const suau = (v, a, b) => { v = entre((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
    const mescla = (a, b, t) => a + (b - a) * t;
    let W, H, dpr, dret, joc = "", ara = 0, temps = 0, peticio = 0, visible = true, actual = -1, darrer = "";
    let abans = 0, rx = 0, ry = 0, vx = 0, vy = 0;                 // punter: paral·laxi suau
    let torn = 0, blobs = [], mapes = new Map(), oberts = new Set();
    // Les lletres de cada escena s'apaguen abans que l'escena següent les arribi a tapar.
    const lletres = [".gira", ".equip", ".barri"].map(s => $$(".eyebrow,h2,.xifra,.album figcaption", $(s, hero)).map(el => ({ el, baix: 0, o: 1 })));
    let mides = null, qual = 1, lentes = 0;                          // posicions desades i qualitat segons l'aparell
    let nitid = null, buscant = -1, repos = 0, lent = false;          // el fotograma a 2560 que es posa quan el scroll s'atura

    jug.hidden = pilota.hidden = false;

    function mida() {
      W = pla.clientWidth; H = pla.clientHeight; dret = W < H;
      dpr = Math.min(devicePixelRatio || 1, 2) * qual;
      for (const c of [bola, llum]) { const k = c === llum && !matchMedia("(pointer: coarse)").matches ? Math.min(dpr, 1.5) : dpr; c.width = Math.round(W * k); c.height = Math.round(H * k); }
      cb.imageSmoothingQuality = "high";
      mides = { fitxes: fitxes.map(f => f.offsetLeft + f.offsetWidth / 2), ciutats: ciutats.map(c => c.offsetTop - ciutats[0].offsetTop) };
      lletres.forEach(l => l.forEach(x => { x.baix = x.el.getBoundingClientRect().bottom - x.el.closest(".pla").getBoundingClientRect().top; }));
      // Lloc de cada ciutat amb la llista sense desplaçar, i on acaba el títol quan és a sobre (vertical).
      llista.style.transform = "";
      const dalt = $(".pla", escenes[4]).getBoundingClientRect().top, titol = $(".rotul", escenes[4]).getBoundingClientRect();
      mides.sostre = titol.right > llista.getBoundingClientRect().left + 20 ? titol.bottom - dalt : 0;
      mides.lloc = ciutats.map(c => { const l = [...c.children].map(x => x.getBoundingClientRect()); return [Math.min(...l.map(x => x.top)) - dalt, Math.max(...l.map(x => x.bottom)) - dalt]; });
      gira.mida();
      const nou = dret && W < 700 ? "m" : "d";
      if (nou !== joc) { joc = nou; carrega(); }
      darrer = ""; demana();
    }

    // On cau la imatge 16:9 dins la pantalla. Vertical: segueix la pilota i la cistella.
    function vista(f) {
      if (!dret) {
        const s = Math.max(W / FW, H / FH);
        return { s, x: (W - FW * s) * suau(f, 2, 40), y: (H - FH * s) * .5 };   // d'entrada, a l'esquerra: la pilota no trepitja el títol
      }
      const t = suau(f, 40, 88), i = suau(f, 0, 14), w = Math.min(W, H * .56) / mescla(.46, .60, t), s = w / FW;
      return { s, x: W / 2 - mescla(mescla(.60, .62, i), .47, t) * w, y: H * mescla(mescla(.69, .62, i), .70, t) - FH * s * .5 };
    }

    /* Fotogrames: primer un de cada vuit, perquè la pàgina obri de seguida; la resta, quan algú comença a baixar.
       Al mòbil n'hi ha prou amb la meitat a partir del llançament. */
    const baixa = new Promise(r => scrollY > 4 ? r() : ["scroll", "wheel", "touchmove", "keydown"].forEach(t => addEventListener(t, r, { once: true, passive: true })));
    async function carrega() {
      joc === "m" ? gira.joc("m") : gira.joc("d");
      const meu = ++torn;
      mapes.forEach(m => m.close()); nitid?.m.close(); nitid = null; buscant = -1; blobs = []; mapes = new Map(); oberts = new Set();
      const cua = new Set([0]);
      if (document.readyState !== "complete") await new Promise(r => addEventListener("load", r, { once: true }));
      if (meu !== torn) return;
      for (const k of [16, 8, 4, 2, 1]) for (let i = 0; i < N; i += k) cua.add(i);
      let inici = performance.now(), espera = false;
      baixa.then(() => { if (!espera) { espera = true; inici = performance.now(); pes = 0; } });
      let pes = 0;
      const fil = async () => {
        for (const i of cua) {
          if (meu !== torn) return;
          cua.delete(i);
          if (pes > 3e5) lent = navigator.connection?.saveData || pes / (performance.now() - inici) < 250;
          if (i % 2 && (lent || joc === "m" && i > 16)) continue;
          if (i % 8) await baixa;   // menys de 2 Mb/s: la meitat
          try {
            const r = await fetch(`/assets/hero/${joc}/${String(i).padStart(3, "0")}.webp`), b = r.ok && await r.blob();
            if (meu !== torn) return;
            if (b) { blobs[i] = b; pes += b.size; demana(); }
          } catch { /* es pinta el més proper */ }
        }
      };
      await Promise.all(Array.from({ length: 6 }, fil));
    }
    const proper = (i, hi) => {
      for (let d = 0; d < N; d++) { if (hi(i - d)) return i - d; if (hi(i + d)) return i + d; }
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
      for (let d = 1; d <= 7 && oberts.size < 10; d++) { obre(i + d); obre(i - d); }
      const k = proper(i, q => mapes.has(q));
      for (const [q, m] of mapes) if (q !== k && q !== p && Math.abs(q - i) > 11) { m.close(); mapes.delete(q); }
      return k < 0 ? null : [k, mapes.get(k)];
    }

    /* Aturat: el mateix fotograma a 2560 px, si la pantalla l'aprofita. */
    function afina(i, V, dt) {
      repos = Math.abs(i - ara) < .5 && Math.abs(ara - abans) < .02 ? repos + dt : 0;
      abans = ara;
      if (lent || repos < 140 || nitid?.i === i || buscant === i || FW * V.s * dpr < (joc === "m" ? 1350 : 2050)) return;
      const meu = torn;
      buscant = i;
      fetch(`/assets/hero/hd/${String(i).padStart(3, "0")}.webp`).then(r => r.ok ? r.blob() : Promise.reject()).then(createImageBitmap).then(m => {
        if (meu !== torn || buscant !== i) return m.close();
        nitid?.m.close(); nitid = { i, m }; buscant = -1; demana();
      }, () => { /* es queda el fotograma normal */ });
    }

    /* Guspires que deixa la pilota i pols a l'aire. */
    const punt = (r, g, b) => {
      const c = document.createElement("canvas"); c.width = c.height = 32;
      const x = c.getContext("2d"), d = x.createRadialGradient(16, 16, 0, 16, 16, 16);
      d.addColorStop(0, "#fff"); d.addColorStop(.18, `rgba(${r},${g},${b},.95)`); d.addColorStop(.5, `rgba(${r},${g},${b},.22)`); d.addColorStop(1, `rgba(${r},${g},${b},0)`);
      x.fillStyle = d; x.fillRect(0, 0, 32, 32); return c;
    };
    const tints = [punt(255, 176, 120), punt(236, 60, 48), punt(255, 226, 200)];
    const G = Array.from({ length: innerWidth < 700 ? 60 : 130 }, () => ({ v: 1, d: 0 }));
    const pols = Array.from({ length: innerWidth < 700 ? 22 : 46 }, () => ({ x: Math.random(), y: Math.random(), z: .3 + Math.random() ** 3 * 1.6, f: Math.random() * 6 }));
    let antic = null;
    function guspires(dt, V, f) {
      cl.setTransform(llum.width / W, 0, 0, llum.height / H, 0, 0);
      cl.clearRect(0, 0, W, H);
      cl.globalCompositeOperation = "lighter";
      const i = entre(f, 0, N - 1), a = CAMI[Math.floor(i)], b = CAMI[Math.min(N - 1, Math.floor(i) + 1)], q = i % 1;
      const w = FW * V.s, h = FH * V.s, bx = V.x + mescla(a[0], b[0], q) * w, by = V.y + mescla(a[1], b[1], q) * h, br = mescla(a[2], b[2], q) * w;
      const mx = antic ? bx - antic[0] : 0, my = antic ? by - antic[1] : 0, corre = Math.hypot(mx, my);
      antic = [bx, by];
      const viu = 1 - suau(f, 50, 62), quiet_ = f < 1;
      let neixen = viu * (quiet_ ? 0 : dt * .02 + Math.min(12, corre * .5));
      for (const p of G) {
        if (p.v >= 1) {
          if (neixen < Math.random()) { neixen > 0 && (neixen -= .02); continue; }
          neixen--;
          // En repòs l'estela baixa cap a l'esquerra, com si la pilota acabés d'arribar.
          const an = quiet_ ? 2.2 + Math.random() * 1.5 : Math.atan2(-my, -mx) + (Math.random() - .5) * 2.2;
          const r = br * (.86 + Math.random() * .16), k = quiet_ ? .02 + Math.random() * .09 : .01 + Math.random() * .04;
          Object.assign(p, { v: 0, d: 900 + Math.random() * 2200, x: bx + Math.cos(an) * r, y: by + Math.sin(an) * r, a: Math.cos(an) * k * V.s - (quiet_ ? .03 : 0), b: Math.sin(an) * k * V.s, m: (.7 + Math.random() ** 4 * 5) * (dret ? .8 : 1.1), t: Math.random() * 3 | 0 });
        }
        p.v += dt / p.d; p.x += p.a * dt; p.y += p.b * dt; p.b += .000012 * dt; p.a *= 1 - .0006 * dt;
        if (p.v >= 1) continue;
        cl.globalAlpha = Math.sin(Math.PI * Math.min(1, p.v * 1.05) ** .6) * (.75 + .25 * Math.sin(temps * .012 + p.d));
        const s = p.m * 4; cl.drawImage(tints[p.t], p.x - s / 2, p.y - s / 2, s, s);
      }
      for (const p of pols) {
        p.x += dt * .0000075 * p.z; p.y -= dt * .000005 * p.z;
        if (p.x > 1.05) p.x = -.05; if (p.y < -.05) p.y = 1.05;
        cl.globalAlpha = (.10 + .12 * Math.sin(temps * .0007 + p.f) ** 2) * (p.z > 1.2 ? .5 : 1);
        const s = 5 * p.z ** 2 + 3; cl.drawImage(tints[2], (p.x + rx * .02 * p.z) * W, (p.y - f * .004 * p.z + 2) % 1.1 * H, s, s);
      }
      cl.globalAlpha = 1; cl.globalCompositeOperation = "source-over";
      // Làmines vermelles que cauen girant, com al darrere de la pilota: mai damunt del títol.
      const surt = 1 - suau(f, 96, 118);
      for (const p of volen) {
        if (p.k > (dret ? .55 : .8)) continue;
        const y = (p.y + temps * .000018 * p.z + f * .0045 * p.z) % 1.2 - .1;
        const x = dret ? p.x : .44 + p.x * .58;
        const o = surt * (dret ? suau(y, .52, .60) * (1 - suau(y, .72, .80)) : suau(y, -.1, .02) * (1 - suau(y, .80, .92)));
        if (o > .01) lamina(cl, p, (x + Math.sin(temps * .0004 + p.f) * .012 + rx * .012 * p.z) * W, y * H, (dret ? W * .11 : H * .062) * p.z, o);
      }
    }

    /* Làmines: 5 formes, 48 posicions de gir cadascuna, renderitzades amb Blender. */
    const full = new Image(), C = 144;
    let fulles = false;
    full.decoding = "async"; full.onload = () => { fulles = true; };
    addEventListener("load", () => { full.src = "/assets/hero/gira/lamines.webp"; }, { once: true });
    if (document.readyState === "complete") full.src = "/assets/hero/gira/lamines.webp";
    let llavor = 7; const atzar = () => (llavor = llavor * 16807 % 2147483647) / 2147483647;
    const volen = Array.from({ length: innerWidth < 700 ? 20 : 34 }, (_, i) => ({ x: atzar(), y: atzar() * 1.2, z: .45 + atzar() ** 2 * 1.05, t: i % 6 === 5 ? 4 : i % 4, f: atzar() * 40, v: .0045 + atzar() * .005, k: atzar(), r: atzar() * 6 }));
    function lamina(c, p, x, y, mida, o) {
      if (!fulles) return;
      const g = (temps * p.v + p.f + ara * .22 + gira.f * .3) % 48, a = Math.floor(g), q = g - a, m = mida / 2;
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
      new IntersectionObserver(([ev], o) => { if (ev.isIntersecting) { o.disconnect(); prop = true; if (set) baixaTot(); } }, { rootMargin: "160% 0px" }).observe(pantalla);
      async function baixaTot() {
        const jo = meu, cua = new Set([0]);
        for (const k of [8, 4, 2, 1]) for (let i = 0; i < M; i += k) cua.add(i);
        if (document.readyState !== "complete") await new Promise(r => addEventListener("load", r, { once: true }));   // primer, la foto de portada
        await Promise.all(Array.from({ length: 6 }, async () => {
          for (const i of cua) {
            if (jo !== meu) return;
            cua.delete(i);
            if (i % 2 && lent) continue;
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

    function pinta(V, f, dt) {
      const i = entre(Math.round(f), 0, N - 1);
      let g = fotograma(i);
      afina(i, V, dt);
      if (nitid?.i === i) g = [i + "hd", nitid.m];
      if (!g) return;
      const clau = [g[0], V.x.toFixed(1), V.y.toFixed(1), V.s.toFixed(4)].join();
      if (clau === darrer) return;
      darrer = clau;
      const w = FW * V.s, h = FH * V.s;
      cb.setTransform(dpr, 0, 0, dpr, 0, 0);
      cb.clearRect(0, 0, W, H);
      cb.drawImage(g[1], V.x, V.y, w, h);
      if (V.y > 0) {                                     // vertical: el tauler s'esvaeix en lloc de tallar-se
        cb.globalCompositeOperation = "destination-out";
        for (const [y0, y1] of [[V.y, V.y + h * .16], [V.y + h, V.y + h * .86]]) {
          const d = cb.createLinearGradient(0, y0, 0, y1); d.addColorStop(0, "#000"); d.addColorStop(1, "transparent");
          cb.fillStyle = d; cb.fillRect(0, Math.min(y0, y1) - 1, W, Math.abs(y1 - y0) + 1);
        }
        cb.globalCompositeOperation = "source-over";
      }
    }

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
        const y = fet(r, 1.4);
        const vol = y * (N - 1);
        ara = Math.abs(vol - ara) < .02 ? vol : ara + (vol - ara) * (1 - Math.exp(-dt / 45));
        rx += (vx - rx) * .05; ry += (vy - ry) * .05;
        const V = vista(ara), s0 = suau(ara, 0, 22);
        V.x += -rx * 10 + Math.sin(t * .0005) * 3; V.y += -ry * 6 + Math.sin(t * .0007) * 3;
        fons.style.transform = `translate(${(rx * 8 - ara * .12).toFixed(2)}px,${(ry * 5 + suau(ara, 8, 34) * 40 - suau(ara, 30, 60) * 40).toFixed(2)}px) scale(${(1 + suau(ara, 0, 95) * .22).toFixed(4)})`;
        // La jugadora es queda on ha saltat: la càmera segueix la pilota i ella surt per sota.
        const m0 = Math.min(MANS.length - 2, Math.floor(ara)), mq = entre(ara - m0, 0, 1), ma = i => mescla(MANS[m0][i], MANS[m0 + 1][i], mq);
        const k = ma(2) * FW * V.s / 114, lloc = `translate(${(V.x + ma(0) * FW * V.s - 120 * k).toFixed(1)}px,${(V.y + ma(1) * FH * V.s - 117 * k).toFixed(1)}px) scale(${k.toFixed(4)})`;
        jug.style.transform = pilota.style.transform = lloc;
        jug.style.opacity = 1 - suau(ara, 24, 36);
        pilota.style.opacity = 1 - suau(ara, .4, 2.6);        // la pilota de la foto dona pas a la que vola
        const o = 1 - suau(ara, 3, 15);
        text.style.opacity = o; text.style.transform = `translateY(${(-suau(ara, 1, 18) * 90).toFixed(1)}px)`;
        text.style.visibility = o ? "" : "hidden";
        pinta(V, ara, dt); guspires(dt, V, ara);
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
      if (m.top < H && m.bottom > 0) {
        const [i, k] = passos(fet(m, 1), ciutats.length);
        const puja = mescla(mides.ciutats[i], mides.ciutats[i + 1], k), y0 = Math.max(0, m.top) - puja;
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
    // «Baixa» porta a l'escena següent; des de l'última, al cercador.
    $(".baixa", peu).addEventListener("click", ev => {
      const s = escenes[actual + 1];
      if (s) { ev.preventDefault(); scrollTo({ top: s.getBoundingClientRect().top + scrollY, behavior: quiet.matches ? "auto" : "smooth" }); }
    });
  }
})();
