#!/usr/bin/env python3
"""Escriu cada idioma de les pàgines de partner com a HTML complet (el text hi és sense JavaScript).

La font és la pàgina en català (p. ex. aquamiga/index.html), amb els textos de tots els idiomes al seu
<script>. Edita sempre aquesta, i després: python3 build.py && python3 prerender.py
Cal: pip install playwright (i un Chrome instal·lat).
"""
import functools
import http.server
import os
import pathlib
import re
import threading

from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).parent
BASE = "https://barnapartners.eu"
PAGINES = {"your-beauty-corner": "ca es en", "aquamiga": "ca es en", "onlywell": "ca es en zh"}
HTML_LANG = {"zh": "zh-Hans"}
OG_LOCALE = {"ca": "ca_ES", "es": "es_ES", "en": "en_GB", "zh": "zh_CN"}
CAP = r'\n?<(?:link rel="(?:canonical|alternate)"|meta (?:property="og:|name="twitter:))[^>]*>'


def cami(p, l):
    return f"/{p}/" + ("" if l == "ca" else l + "/")


def capcalera(p, l, idiomes, titol, desc):
    url, q = BASE + cami(p, l), lambda s: s.replace("&", "&amp;").replace('"', "&quot;")
    alts = [(HTML_LANG.get(x, x), x) for x in idiomes] + [("x-default", "ca")]
    return "\n".join([
        f'<link rel="canonical" href="{url}">',
        *(f'<link rel="alternate" hreflang="{h}" href="{BASE + cami(p, x)}">' for h, x in alts),
        '<meta property="og:type" content="website">',
        '<meta property="og:site_name" content="CB Grup Barna · Partners">',
        f'<meta property="og:title" content="{q(titol)}">',
        f'<meta property="og:description" content="{q(desc)}">',
        f'<meta property="og:url" content="{url}">',
        f'<meta property="og:image" content="{BASE}/assets/og/{p}.jpg">',
        '<meta property="og:image:width" content="1200">',
        '<meta property="og:image:height" content="630">',
        f'<meta property="og:locale" content="{OG_LOCALE[l]}">',
        '<meta name="twitter:card" content="summary_large_image">'])


class Servidor(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


def main():
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Servidor, directory=str(ROOT)))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    local = f"http://127.0.0.1:{srv.server_port}"
    with sync_playwright() as pw:
        exe = os.environ.get("CHROME")
        nav = pw.chromium.launch(executable_path=exe) if exe else pw.chromium.launch(channel="chrome")
        ctx = nav.new_context(reduced_motion="reduce")
        for p, idiomes in PAGINES.items():
            idiomes, font = idiomes.split(), (ROOT / p / "index.html").read_text(encoding="utf-8")
            sortides = {}
            for l in idiomes:
                g = ctx.new_page()

                def ruta(r):
                    u = r.request.url
                    if r.request.resource_type == "document":
                        r.fulfill(body=font, content_type="text/html; charset=utf-8")
                    elif u.startswith(local) and "estadistiques" not in u:
                        r.continue_()
                    else:
                        r.abort()
                g.route("**/*", ruta)
                g.goto(local + cami(p, l), wait_until="load")
                g.evaluate("document.querySelectorAll('.sticky-cta').forEach(e => e.classList.remove('show'))")
                doc, titol = g.evaluate("[document.documentElement.outerHTML, document.title]")
                desc = g.get_attribute('meta[name="description"]', "content")
                doc = re.sub(CAP, "", doc)
                doc = doc.replace("</head>", capcalera(p, l, idiomes, titol, desc) + "\n</head>", 1)
                sortides[l] = re.sub(r"\n{3,}", "\n\n", "<!doctype html>\n" + doc).rstrip() + "\n"
                g.close()
            for l, doc in sortides.items():
                f = ROOT / cami(p, l).strip("/") / "index.html"
                f.parent.mkdir(parents=True, exist_ok=True)
                f.write_text(doc, encoding="utf-8")
                print("OK", cami(p, l))
        nav.close()


if __name__ == "__main__":
    main()
