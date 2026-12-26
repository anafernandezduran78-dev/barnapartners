/* Estadístiques de visites (Umami Cloud, sense galetes). Mentre ID sigui buit no s'envia res.
   ID: el «Website ID» de barnapartners.eu a cloud.umami.is. És l'únic que cal omplir.
   data-clics a l'etiqueta <script>: també compta els clics de contacte i les sortides a webs de marques. */
(() => {
  const ID = "";
  if (!ID) return;
  const s = document.createElement("script");
  s.defer = true; s.src = "https://cloud.umami.is/script.js"; s.dataset.websiteId = ID;
  const clics = document.currentScript.hasAttribute("data-clics");
  document.head.append(s);
  if (!clics) return;
  document.addEventListener("click", e => {
    const a = e.target.closest("a[href]");
    if (!a || !window.umami) return;
    const h = a.href, nom = h.includes("wa.me") ? "whatsapp" : h.startsWith("mailto:") ? "correu" : h.startsWith("tel:") ? "trucada"
      : a.origin !== location.origin ? "web_marca" : "";
    if (nom) window.umami.track(nom, { pagina: location.pathname, desti: nom === "web_marca" ? a.hostname : "", idioma: document.documentElement.lang });
  });
})();
