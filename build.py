#!/usr/bin/env python3
"""Genera les pàgines estàtiques de la landing de partners (CA/ES/EN/ZH).

Cada idioma és un fitxer HTML complet amb el contingut al HTML servit
(sense JS), hreflang, canonical, schema JSON-LD i FAQ visible.

Ús: python3 build.py   (regenera index.html, es/, en/, zh/, robots.txt,
sitemap.xml i llms.txt)
"""
import json
import pathlib
import html

BASE = "https://barnapartners.eu"
ROOT = pathlib.Path(__file__).parent
LANGS = ["ca", "es", "en", "zh"]
PATHS = {"ca": "/", "es": "/es/", "en": "/en/", "zh": "/zh/"}
HTML_LANG = {"ca": "ca", "es": "es", "en": "en", "zh": "zh-Hans"}
OG_LOCALE = {"ca": "ca_ES", "es": "es_ES", "en": "en_GB", "zh": "zh_CN"}

T = {
    "ca": {
        "title": "Partners i col·laboradors | CB Grup Barna",
        "description": "Qui acompanya el CB Grup Barna: 33 partners i 54 col·laboradors del club de bàsquet del Clot i Sant Martí, Barcelona, i els avantatges per a les famílies.",
        "eyebrow": "Partners i col·laboradors · Ser Barna",
        "h1": 'Qui fa<br><em>possible</em><br>el Barna',
        "lead": "Empreses i marques que acompanyen el club de bàsquet del Clot i Sant Martí. Els partners hi aporten suport econòmic; els col·laboradors, producte, serveis i premis. Totes tenen un vincle directe amb les famílies del club.",
        "btn1": "Veure les marques",
        "btn2": "Vols ser partner?",
        "groups_eyebrow": "Qui ens acompanya",
        "groups_h2": "Dos tipus de<br>vincle",
        "partners_h": "Partners",
        "partners_p": "Patrocinadors que aporten una contribució econòmica al club. Si a més cedeixen producte o premis, continuen en aquest grup.",
        "collab_h": "Col·laboradors",
        "collab_p": "Marques que aporten productes, serveis, descomptes, entrades o premis per a sorteigs. Intercanvi en espècie, sense patrocini econòmic.",
        "perks_eyebrow": "Per a la família Barna",
        "perks_h2": "Ser Barna<br>té avantatges",
        "perk1_h": "Descomptes",
        "perk1_p": "Ofertes exclusives per a famílies del club. Cada marca tindrà la seva fitxa amb l'avantatge detallat.",
        "perk2_h": "Per sector",
        "perk2_p": "Les marques es classifiquen per sector perquè trobis el que necessites: esport, salut, restauració, serveis i més.",
        "perk3_h": "Fes-te partner",
        "perk3_p": "Si vols acompanyar el club i els seus jugadors, escriu-nos. T'expliquem com funciona i què hi guanyes.",
        "faq_eyebrow": "Preguntes frequents",
        "faq_h2": "Tot sobre partners<br>i col·laboradors",
        "faq": [
            ("Qui són els partners del CB Grup Barna?",
             "Els partners són 33 patrocinadors que aporten una contribució econòmica al club. Si a més cedeixen producte o premis, continuen en aquest grup."),
            ("Què és un col·laborador?",
             "Un col·laborador és una de les 54 marques que aporta productes, serveis, descomptes, entrades o premis per a sorteigs. És un intercanvi en espècie, sense patrocini econòmic."),
            ("Quins avantatges tenen les famílies del club?",
             "Les famílies del CB Grup Barna tenen accés a ofertes exclusives de les marques partners i col·laboradores. Cada marca tindrà la seva fitxa amb l'avantatge detallat."),
            ("Com em puc fer partner o col·laborador?",
             "Escriu a voluntaris@cbgrupbarna.info. T'expliquem com funciona el vincle i què hi guanya la teva marca."),
        ],
        "quote_h": "Un club de barri es sosté entre tots.",
        "contact_eyebrow": "Contacte",
        "contact_h2": "Parlem?",
        "contact_p": "Per fer-te partner, col·laborar o resoldre qualsevol dubte sobre les marques del club.",
        "footer": "© CB Grup Barna · El Clot i Sant Martí, Barcelona · 1965",
        "lang_label": "Idioma",
    },
    "es": {
        "title": "Partners y colaboradores | CB Grup Barna",
        "description": "Quién acompaña al CB Grup Barna: 33 partners y 54 colaboradores del club de baloncesto del Clot y Sant Martí, Barcelona, y las ventajas para las familias.",
        "eyebrow": "Partners y colaboradores · Ser Barna",
        "h1": 'Quién hace<br><em>posible</em><br>el Barna',
        "lead": "Empresas y marcas que acompañan al club de baloncesto del Clot y Sant Martí. Los partners aportan apoyo económico; los colaboradores, producto, servicios y premios. Todos tienen un vínculo directo con las familias del club.",
        "btn1": "Ver las marcas",
        "btn2": "¿Quieres ser partner?",
        "groups_eyebrow": "Quién nos acompaña",
        "groups_h2": "Dos tipos de<br>vínculo",
        "partners_h": "Partners",
        "partners_p": "Patrocinadores que aportan una contribución económica al club. Si además ceden producto o premios, siguen en este grupo.",
        "collab_h": "Colaboradores",
        "collab_p": "Marcas que aportan productos, servicios, descuentos, entradas o premios para sorteos. Intercambio en especie, sin patrocinio económico.",
        "perks_eyebrow": "Para la familia Barna",
        "perks_h2": "Ser Barna<br>tiene ventajas",
        "perk1_h": "Descuentos",
        "perk1_p": "Ofertas exclusivas para las familias del club. Cada marca tendrá su ficha con la ventaja detallada.",
        "perk2_h": "Por sector",
        "perk2_p": "Las marcas se clasifican por sector para que encuentres lo que necesitas: deporte, salud, restauración, servicios y más.",
        "perk3_h": "Hazte partner",
        "perk3_p": "Si quieres acompañar al club y a sus jugadores, escríbenos. Te explicamos cómo funciona y qué ganas.",
        "faq_eyebrow": "Preguntas frecuentes",
        "faq_h2": "Todo sobre partners<br>y colaboradores",
        "faq": [
            ("¿Quiénes son los partners del CB Grup Barna?",
             "Los partners son 33 patrocinadores que aportan una contribución económica al club. Si además ceden producto o premios, siguen en este grupo."),
            ("¿Qué es un colaborador?",
             "Un colaborador es una de las 54 marcas que aporta productos, servicios, descuentos, entradas o premios para sorteos. Es un intercambio en especie, sin patrocinio económico."),
            ("¿Qué ventajas tienen las familias del club?",
             "Las familias del CB Grup Barna tienen acceso a ofertas exclusivas de las marcas partners y colaboradoras. Cada marca tendrá su ficha con la ventaja detallada."),
            ("¿Cómo me hago partner o colaborador?",
             "Escribe a voluntaris@cbgrupbarna.info. Te explicamos cómo funciona el vínculo y qué gana tu marca."),
        ],
        "quote_h": "Un club de barrio se sostiene entre todos.",
        "contact_eyebrow": "Contacto",
        "contact_h2": "¿Hablamos?",
        "contact_p": "Para hacerte partner, colaborar o resolver cualquier duda sobre las marcas del club.",
        "footer": "© CB Grup Barna · El Clot y Sant Martí, Barcelona · 1965",
        "lang_label": "Idioma",
    },
    "en": {
        "title": "Partners and collaborators | CB Grup Barna",
        "description": "Who supports CB Grup Barna: 33 partners and 54 collaborators of the Clot and Sant Martí basketball club in Barcelona, and the perks for club families.",
        "eyebrow": "Partners and collaborators · Ser Barna",
        "h1": 'Who makes<br><em>it possible</em><br>for Barna',
        "lead": "Companies and brands that support the Clot and Sant Martí basketball club. Partners contribute financial support; collaborators contribute products, services and prizes. All of them have a direct link with the club's families.",
        "btn1": "See the brands",
        "btn2": "Want to become a partner?",
        "groups_eyebrow": "Who supports us",
        "groups_h2": "Two kinds of<br>connection",
        "partners_h": "Partners",
        "partners_p": "Sponsors who make a financial contribution to the club. If they also provide products or prizes, they stay in this group.",
        "collab_h": "Collaborators",
        "collab_p": "Brands that provide products, services, discounts, tickets or raffle prizes. An in-kind exchange, without financial sponsorship.",
        "perks_eyebrow": "For the Barna family",
        "perks_h2": "Being Barna<br>has its perks",
        "perk1_h": "Discounts",
        "perk1_p": "Exclusive offers for club families. Each brand will have its own page with the benefit explained in detail.",
        "perk2_h": "By sector",
        "perk2_p": "Brands are grouped by sector so you can find what you need: sport, health, food and drink, services and more.",
        "perk3_h": "Become a partner",
        "perk3_p": "If you want to support the club and its players, get in touch. We will explain how it works and what you gain.",
        "faq_eyebrow": "Frequently asked questions",
        "faq_h2": "Everything about partners<br>and collaborators",
        "faq": [
            ("Who are the partners of CB Grup Barna?",
             "Partners are 33 sponsors who make a financial contribution to the club. If they also provide products or prizes, they stay in this group."),
            ("What is a collaborator?",
             "A collaborator is one of 54 brands that provides products, services, discounts, tickets or raffle prizes. It is an in-kind exchange, without financial sponsorship."),
            ("What perks do club families get?",
             "Families of CB Grup Barna have access to exclusive offers from partner and collaborator brands. Each brand will have its own page with the benefit explained in detail."),
            ("How do I become a partner or collaborator?",
             "Write to voluntaris@cbgrupbarna.info. We will explain how the partnership works and what your brand gains."),
        ],
        "quote_h": "A neighbourhood club stands on everyone together.",
        "contact_eyebrow": "Contact",
        "contact_h2": "Let's talk",
        "contact_p": "To become a partner, collaborate or ask anything about the club's brands.",
        "footer": "© CB Grup Barna · Clot and Sant Martí, Barcelona · 1965",
        "lang_label": "Language",
    },
    "zh": {
        "title": "合作伙伴与合作方 | CB Grup Barna",
        "description": "支持 CB Grup Barna 的合作伙伴与合作方：巴塞罗那克洛特与圣马蒂篮球俱乐部的 33 家合作伙伴和 54 家合作方，以及为俱乐部家庭提供的专属权益。",
        "eyebrow": "合作伙伴与合作方 · Ser Barna",
        "h1": '是谁让<br><em>Barna</em><br>成为可能',
        "lead": "这些企业与品牌支持克洛特与圣马蒂篮球俱乐部。合作伙伴提供资金支持；合作方则提供产品、服务与奖品。他们都与俱乐部的家庭保持直接联系。",
        "btn1": "查看品牌",
        "btn2": "想成为合作伙伴？",
        "groups_eyebrow": "支持我们的人",
        "groups_h2": "两种<br>合作形式",
        "partners_h": "合作伙伴",
        "partners_p": "向俱乐部提供资金赞助的赞助商。如果他们同时提供产品或奖品，仍归入此类。",
        "collab_h": "合作方",
        "collab_p": "提供产品、服务、折扣、门票或抽奖奖品的品牌。以实物交换为主，不含资金赞助。",
        "perks_eyebrow": "Barna 家庭专享",
        "perks_h2": "成为 Barna 家人<br>享有专属权益",
        "perk1_h": "专属折扣",
        "perk1_p": "为俱乐部家庭提供的独家优惠。每个品牌都将有详细说明其优惠内容的页面。",
        "perk2_h": "按行业分类",
        "perk2_p": "品牌按行业分类，方便你找到所需：体育、健康、餐饮、服务等等。",
        "perk3_h": "成为合作伙伴",
        "perk3_p": "如果你想支持俱乐部及其球员，欢迎与我们联系。我们会向你说明合作方式以及你能获得的回报。",
        "faq_eyebrow": "常见问题",
        "faq_h2": "关于合作伙伴<br>与合作方的一切",
        "faq": [
            ("CB Grup Barna 的合作伙伴是谁？",
             "合作伙伴是 33 家向俱乐部提供资金赞助的赞助商。如果他们同时提供产品或奖品，仍归入此类。"),
            ("什么是合作方？",
             "合作方是 54 个品牌之一，提供产品、服务、折扣、门票或抽奖奖品。这是以实物交换为主的合作，不含资金赞助。"),
            ("俱乐部家庭可以享有哪些权益？",
             "CB Grup Barna 的家庭可以享受合作伙伴与合作方品牌提供的专属优惠。每个品牌都将有详细说明其优惠内容的页面。"),
            ("如何成为合作伙伴或合作方？",
             "请发邮件至 voluntaris@cbgrupbarna.info。我们会向你说明合作方式以及你的品牌能获得的回报。"),
        ],
        "quote_h": "社区俱乐部，靠大家共同支撑。",
        "contact_eyebrow": "联系方式",
        "contact_h2": "一起聊聊？",
        "contact_p": "无论是成为合作伙伴、开展合作，还是对俱乐部品牌有任何疑问，都欢迎联系我们。",
        "footer": "© CB Grup Barna · 克洛特与圣马蒂，巴塞罗那 · 1965",
        "lang_label": "语言",
    },
}

LANG_NAMES = {"ca": "CA", "es": "ES", "en": "EN", "zh": "中文"}

# Algunes marques que acompanyen el club (logos d'arxiu de marca / web oficial).
# (nom, fitxer a assets/marques/, dark: logo blanc que va sobre fons fosc)
MARQUES = [
    ("Editorial Mediterrània", "editorial-mediterrania.png", False),
    ("Acuarela Discos", "acuarela-discos.png", False),
    ("Kasba Music", "kasba-music.svg", False),
    ("Fisaude", "fisaude.png", False),
    ("Kamiiso", "kamiiso.png", False),
    ("Armony", "armony.png", True),
    ("FARDI", "fardi.png", True),
    ("Duomo Ediciones", "duomo-ediciones.png", False),
    ("BLUETTI", "bluetti.jpg", False),
    ("Frutitas", "frutitas.webp", False),
    ("Aloud Music", "aloud-music.jpg", False),
    ("Four Points", "four-points.jpg", False),
    ("Stikets", "stikets.png", False),
    ("Clínica Podològica M.O.", "clinica-podologica-mo.jpg", False),
    ("Keepgoing", "keepgoing.png", False),
    ("Todotrofeo", "todotrofeo.webp", False),
    ("Onlywell", "onlywell.webp", False, "/onlywell/"),
    ("Bayeco", "bayeco.jpg", False),
    ("Quely", "quely.png", False),
]

# Xarxes socials dels partners (només els verificats al projecte).
SOCIAL = [
    ("Your Beauty Corner", "https://www.instagram.com/your_beauty_corner_s.l/"),
    ("Nova Farmàcia Clot", "https://www.instagram.com/novafarmaciaclot/"),
    ("Time Chamber", "https://www.instagram.com/timechamber_es/"),
]
LANDINGS_H = {"ca": "Landings dels partners", "es": "Landings de los partners", "en": "Partner landings", "zh": "合作伙伴落地页"}
SOC_H = {"ca": "Xarxes dels partners", "es": "Redes de los partners", "en": "Partners on social media", "zh": "合作伙伴的社交媒体"}

# Partners del club (partners.json, 33). Logos a assets/partners/.
PARTNERS = [
    ("Aquamiga", "aquamiga.png", False, "https://anafernandezduran78-dev.github.io/partnersaquamiga/"),
    ("OSHEE", "catalog/oshee.png", False, None),
    ("Eix Clot", "eix-clot.png", False, None),
    ("Eix Comercial Sant Martí", "eix-comercial-sant-marti.png", False, None),
    ("Encants Glòries", "catalog/encants-glories.png", False, None),
    ("Fundació Mullor", "fundacio-mullor.png", False, None),
    ("Romeo Abogados", "romeo-abogados.png", False, None),
    ("Westfield Glòries", "westfield-glories.png", False, None),
    ("Loteria Clot", "catalog/loteria-clot.png", False, None),
    ("Your Beauty Corner", "catalog/your-beauty-corner.png", False, "/your-beauty-corner/"),
    ("GBK · Globasket", "gbk-globabasket.png", False, None),
    ("Panteres Grogues", "panteres-grogues.png", False, None),
    ("Time Chamber", "time-chamber.png", False, None),
    ("Wilson", "catalog/wilson.png", False, None),
    ("Today School", "catalog/today-school.png", False, None),
    ("ESEI", "catalog/esei.png", False, None),
    ("Melosa", "melosa-hamburgueseria.png", False, None),
    ("Ovella Negra", "ovella-negra.png", False, None),
    ("Enlaza", "catalog/enlaza.png", False, None),
    ("Manual Colors", "manual-colors.png", False, None),
    ("Armand Òptics", "armand-optics.png", False, None),
    ("Clínica Bac de Roda", "clinica-dental-bac-de-roda.png", False, "/bac-de-roda/"),
    ("Compex", "catalog/compex.png", False, None),
    ("Elite Bags / Bags Up", "catalog/elite-bags.png", False, None),
    ("Nova Farmàcia Clot", "catalog/nova-farmacia-clot.png", False, None),
    ("EUNO Display", "catalog/euno-display.png", False, None),
    ("Foto Jané", "foto-jane.png", False, None),
    ("Instax Fujifilm", "instax-fujifilm.png", False, None),
    ("Roamix", "catalog/roamix.png", False, None),
    ("Zoho", "catalog/zoho.png", False, None),
    ("Salesforce", "catalog/salesforce.png", False, None),
    ("Claude", "catalog/anthropic.png", False, None),
    ("GBK Teamswear", "catalog/gbk-teamswear.png", False, None),
]


CSS = """
  :root{--roig:#E31E24;--negre:#0A0A0C;--blanc:#FFFFFF;--gris:#6B6F76;--paper:#F4F4F2;
    --display:"Bebas Neue","Noto Sans SC","Arial Narrow",sans-serif;
    --text:"Montserrat","Noto Sans SC",system-ui,sans-serif}
  *{box-sizing:border-box;margin:0;padding:0}
  html{scroll-behavior:smooth}
  body{font-family:var(--text);color:var(--negre);background:var(--blanc);line-height:1.6;-webkit-font-smoothing:antialiased}
  img{max-width:100%;display:block}
  a{color:inherit}
  .wrap{max-width:1120px;margin:0 auto;padding:0 24px}
  h1,h2,h3{font-family:var(--display);font-weight:400;letter-spacing:.5px;line-height:.95}
  :lang(zh) h1,:lang(zh) h2,:lang(zh) h3{font-family:"Noto Sans SC",sans-serif;font-weight:900;letter-spacing:0;line-height:1.2}
  .eyebrow{font-family:var(--text);font-weight:800;font-size:12px;letter-spacing:3px;text-transform:uppercase;color:var(--roig)}
  :lang(zh) .eyebrow{letter-spacing:1px}
  header{background:var(--blanc);color:var(--negre);border-bottom:1px solid #e3e3df}
  .top{display:flex;justify-content:space-between;align-items:center;padding:20px 0}
  .logo{height:88px;width:auto}
  .lang{font-size:13px;font-weight:600;letter-spacing:1px;display:flex;gap:4px}
  .lang a{text-decoration:none;opacity:.6;padding:4px 8px}
  .lang a[aria-current="true"]{opacity:1;color:var(--roig)}
  .hero{background:var(--paper);color:var(--negre);padding:72px 0 96px;position:relative;overflow:hidden}
  .hero::after{content:"";position:absolute;right:-120px;top:-120px;width:420px;height:420px;border-radius:50%;background:var(--roig);opacity:.10}
  .hero h1{font-size:clamp(64px,11vw,144px);margin:16px 0 24px;position:relative}
  .hero h1 em{font-style:normal;color:var(--roig)}
  .hero p.lead{font-size:clamp(17px,2vw,20px);max-width:600px;opacity:.85;position:relative}
  .hero-grid{display:grid;grid-template-columns:1.1fr .9fr;gap:24px;align-items:center;position:relative}
  .hero-media{margin:0;position:relative}
  .hero-media video{width:165%;max-width:none;height:auto;display:block;margin-right:-52%;filter:drop-shadow(0 30px 40px rgba(16,16,14,.25))}
  @media(max-width:860px){.hero-grid{grid-template-columns:1fr}.hero-media{order:-1;max-width:440px;margin:0 auto}.hero-media video{width:100%;margin-right:0}}
  .btns{display:flex;gap:14px;flex-wrap:wrap;margin-top:36px;position:relative}
  .btn{display:inline-block;padding:16px 28px;font-weight:800;font-size:14px;letter-spacing:1.5px;text-transform:uppercase;text-decoration:none;border:2px solid var(--roig)}
  .btn.primary{background:var(--roig);color:var(--blanc)}
  .btn.ghost{color:var(--negre);border-color:var(--negre)}
  section{padding:88px 0}
  section.paper{background:var(--paper)}
  .head{margin-bottom:48px}
  .head h2{font-size:clamp(44px,6vw,76px);margin-top:10px}
  .groups{display:grid;grid-template-columns:1fr 1fr;gap:24px}
  .card{background:var(--blanc);padding:36px 32px;border-top:6px solid var(--roig)}
  .card.dark{background:var(--roig);color:var(--blanc);border-top-color:var(--negre)}
  .card .num{font-family:var(--display);font-size:96px;line-height:.9;color:var(--roig)}
  .card.dark .num{color:var(--blanc)}
  .card h3{font-size:36px;margin:8px 0 12px}
  .card p{font-size:15px;opacity:.9}
  .perks{display:grid;grid-template-columns:repeat(3,1fr);border:2px solid var(--negre)}
  .perk{padding:32px 28px;border-right:2px solid var(--negre)}
  .perk:last-child{border-right:0}
  .perk h3{font-size:30px;margin-bottom:8px}
  .perk p{font-size:14px;color:var(--gris)}
  .faq{display:grid;gap:0;border-top:2px solid var(--negre)}
  .faq details{border-bottom:1px solid #d8d8d4;padding:20px 0}
  .faq summary{font-weight:800;font-size:17px;cursor:pointer;list-style:none}
  .faq summary::-webkit-details-marker{display:none}
  .faq p{margin-top:12px;font-size:15px;color:#2a2a2e;max-width:820px}
  .quote{background:var(--roig);color:var(--blanc);padding:72px 0}
  .quote blockquote{font-family:var(--display);font-size:clamp(40px,6vw,72px);line-height:1;max-width:900px}
  :lang(zh) .quote blockquote{font-size:clamp(34px,5vw,60px);line-height:1.3}
  .contact{background:var(--paper);color:var(--negre)}
  .contact h2{font-size:clamp(56px,8vw,104px)}
  .contact p{max-width:560px;opacity:.85;margin:20px 0 32px}
  .contact a.mail{font-family:var(--display);font-size:40px;color:var(--roig);text-decoration:none;border-bottom:3px solid var(--roig)}
  :lang(zh) .contact a.mail{font-family:var(--text);font-size:28px}
  .renov{display:grid;grid-template-columns:minmax(0,360px) 1fr;gap:48px;align-items:center}
  .renov video{width:100%;max-width:360px;aspect-ratio:9/16;background:var(--negre);display:block}
  .renov h2{font-size:clamp(44px,6vw,76px);margin:10px 0 16px}
  .renov p{font-size:16px;max-width:520px;color:#2a2a2e}
  @media (max-width:800px){.renov{grid-template-columns:1fr}}
  footer{background:var(--blanc);color:var(--gris);font-size:12px;padding:28px 0;border-top:1px solid #e3e3df}
  footer .wrap{display:flex;justify-content:space-between;flex-wrap:wrap;gap:12px}
  .logos-h{margin-top:56px}
  .logos{list-style:none;display:grid;grid-template-columns:repeat(2,1fr);gap:12px;margin-top:20px}
  .logos li{background:var(--blanc);border:1px solid #e3e3df;height:96px;display:flex;align-items:center;justify-content:center;padding:14px}
  .logos li.dk{background:var(--negre);border-color:var(--negre)}
  .logos img{max-height:64px;max-width:100%;width:auto;height:auto;object-fit:contain}
  @media (min-width:640px){.logos{grid-template-columns:repeat(3,1fr)}}
  @media (min-width:960px){.logos{grid-template-columns:repeat(4,1fr)}}
  .socials{list-style:none;display:grid;gap:8px;margin-top:16px}
  .socials li{background:var(--blanc);border:1px solid #e3e3df;padding:12px 16px}
  .socials a{color:var(--roig);font-weight:700;text-decoration:none}
  .ybc{margin-top:28px;background:var(--blanc);border-top:6px solid var(--roig);padding:32px}
  .ybc h3{font-size:36px;margin:6px 0 10px}
  .ybc .btns{margin:18px 0}
  .ybc .btn{margin-right:8px}
  .ybc .note{font-size:13px;color:var(--gris)}
  .ybc-grid{list-style:none;display:grid;grid-template-columns:repeat(2,1fr);gap:12px;margin-top:16px}
  .ybc-grid a{display:block;text-decoration:none;color:var(--negre);font-size:13px}
  .ybc-grid img{width:100%;aspect-ratio:1/1;object-fit:contain;background:#fff;border:1px solid #e3e3df}
  .ybc-grid b{color:var(--roig)}
  @media (min-width:640px){.ybc-grid{grid-template-columns:repeat(4,1fr)}}
  @media (max-width:800px){
    .groups{grid-template-columns:1fr}
    .perks{grid-template-columns:1fr}
    .perk{border-right:0;border-bottom:2px solid var(--negre)}
    .perk:last-child{border-bottom:0}
    .hero{padding:48px 0 64px}
  }
"""


def page_url(lang):
    return BASE + PATHS[lang]


def jsonld(lang):
    t = T[lang]
    faq_entities = [
        {
            "@type": "Question",
            "name": q,
            "acceptedAnswer": {"@type": "Answer", "text": a},
        }
        for q, a in t["faq"]
    ]
    graph = [
        {
            "@type": "SportsClub",
            "@id": BASE + "/#club",
            "name": "CB Grup Barna",
            "url": "https://cbgrupbarna.com/",
            "foundingDate": "1965",
            "logo": BASE + "/assets/escut-club.png",
            "email": "voluntaris@cbgrupbarna.info",
            "sameAs": ["https://www.instagram.com/cbgrupbarna/"],
            "areaServed": {"@type": "City", "name": "Barcelona"},
            "location": {
                "@type": "Place",
                "name": "El Clot i Sant Martí, Barcelona",
            },
        },
        {
            "@type": "WebPage",
            "@id": page_url(lang) + "#webpage",
            "url": page_url(lang),
            "name": t["title"],
            "description": t["description"],
            "inLanguage": HTML_LANG[lang],
            "isPartOf": {"@type": "WebSite", "@id": BASE + "/#website", "url": BASE + "/", "name": "CB Grup Barna · Partners"},
            "about": {"@id": BASE + "/#club"},
        },
        {
            "@type": "FAQPage",
            "@id": page_url(lang) + "#faq",
            "mainEntity": faq_entities,
        },
    ]
    return json.dumps({"@context": "https://schema.org", "@graph": graph}, ensure_ascii=False, indent=2)


def hreflang_links():
    lines = []
    for code in LANGS:
        lines.append(f'<link rel="alternate" hreflang="{HTML_LANG[code]}" href="{page_url(code)}">')
    lines.append(f'<link rel="alternate" hreflang="x-default" href="{page_url("ca")}">')
    return "\n".join(lines)


YBC_TXT = {
    "ca": ("Partner destacat", "Your Beauty Corner", "Parafarmàcia, perfumeria i drogueria a Sant Martí (C/ Cantàbria, 33). Cestes de regal i productes de la botiga en línia. Els socis tenen descomptes especials en compra.", "{n} productes disponibles amb foto a la botiga", "Fitxa del partner", "Veure la botiga"),
    "es": ("Partner destacado", "Your Beauty Corner", "Parafarmacia, perfumería y droguería en Sant Martí (C/ Cantàbria, 33). Cestas de regalo y productos de la tienda online. Los socios tienen descuentos especiales en compra.", "{n} productos disponibles con foto en la tienda", "Ficha del partner", "Ver la tienda"),
    "en": ("Featured partner", "Your Beauty Corner", "Pharmacy, perfumery and drugstore in Sant Martí (C/ Cantàbria, 33). Gift baskets and products from the online shop. Partners get special discounts on purchases.", "{n} available products with photo in the shop", "Partner profile", "Visit the shop"),
    "zh": ("精选合作伙伴", "Your Beauty Corner", "位于圣马蒂的药房、香水与日用品店（Cantàbria 街 33 号）。礼品篮及网店产品。合作伙伴享有专属购买折扣。", "店内 {n} 件有图商品", "合作伙伴页面", "访问店铺"),
}


def ybc_card(lang):
    raw = (ROOT / "your-beauty-corner/assets/productes.js").read_text(encoding="utf-8")
    rows = [l.split("|") for l in raw.split("`")[1].splitlines() if l.strip()]
    label, name, desc, count, cta1, cta2 = YBC_TXT[lang]
    esc = html.escape
    lis = "\n".join(
        f'        <li><a href="https://ybc.sumupstore.com/product/{esc(slug)}" target="_blank" rel="noopener">'
        f'<img src="https://images.sumup.com/{esc(img)}" alt="{esc(pn)}" loading="lazy">'
        f'<span>{esc(pn)}</span> <b>{esc(pr)} €</b></a></li>'
        for slug, pn, pr, img in rows[:8]
    )
    return f"""    <article class="ybc">
      <p class="eyebrow">{esc(label)}</p>
      <h3>{esc(name)}</h3>
      <p>{esc(desc)}</p>
      <p class="btns"><a class="btn primary" href="/your-beauty-corner/">{esc(cta1)}</a> <a class="btn ghost" href="https://ybc.sumupstore.com" target="_blank" rel="noopener">{esc(cta2)}</a></p>
      <p class="note">{esc(count.format(n=len(rows)))}</p>
      <ul class="ybc-grid">
{lis}
      </ul>
    </article>
"""


def render(lang):
    t = T[lang]
    e = html.escape
    url = page_url(lang)
    def nav_item(c):
        current = ' aria-current="true"' if c == lang else ""
        return (f'      <a href="{PATHS[c]}" hreflang="{HTML_LANG[c]}" '
                f'lang="{HTML_LANG[c]}"{current}>{LANG_NAMES[c]}</a>')

    lang_nav = "\n".join(nav_item(c) for c in LANGS)
    faq_html = "\n".join(
        f'        <details{" open" if i == 0 else ""}><summary>{e(q)}</summary><p>{e(a)}</p></details>'
        for i, (q, a) in enumerate(t["faq"])
    )
    def logo_item(name, file, dark, href=None):
        cls = ' class="dk"' if dark else ""
        img = f'<img src="/assets/marques/{file}" alt="{e(name)}" loading="lazy">'
        if href:
            img = f'<a href="{href}">{img}</a>'
        return f'      <li{cls}>{img}</li>'
    def partner_item(name, file, dark, href=None):
        cls = ' class="dk"' if dark else ""
        img = f'<img src="/assets/partners/{file}" alt="{e(name)}" loading="lazy">'
        if href:
            img = f'<a href="{href}">{img}</a>'
        return f'      <li{cls}>{img}</li>'
    partners_html = "\n".join(partner_item(*m) for m in sorted(PARTNERS, key=lambda m: m[3] is None))
    landings_menu = "\n".join(
        f'      <a class="btn ghost" href="{e(m[3])}">{e(m[0])}</a>' for m in PARTNERS + MARQUES if len(m) > 3 and m[3])
    socials_html = "\n".join(
        f'      <li><b>{e(n)}</b> <a href="{e(u)}" target="_blank" rel="noopener">Instagram</a></li>' for n, u in SOCIAL)
    logos_html = "\n".join(logo_item(*m) for m in sorted(MARQUES, key=lambda m: len(m) < 4 or m[3] is None))
    return f"""<!DOCTYPE html>
<html lang="{HTML_LANG[lang]}">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>{e(t["title"])}</title>
<meta name="description" content="{e(t["description"])}">
<meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1">
<link rel="canonical" href="{url}">
{hreflang_links()}
<meta property="og:type" content="website">
<meta property="og:site_name" content="CB Grup Barna">
<meta property="og:title" content="{e(t["title"])}">
<meta property="og:description" content="{e(t["description"])}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{BASE}/assets/og-partners.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:locale" content="{OG_LOCALE[lang]}">
<meta name="twitter:card" content="summary">
<link rel="icon" href="/assets/escut-club.png" type="image/png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Montserrat:wght@400;600;800&family=Noto+Sans+SC:wght@400;700;900&display=swap" rel="stylesheet">
<script type="application/ld+json">
{jsonld(lang)}
</script>
<style>{CSS}</style>
</head>
<body>

<header>
  <div class="wrap top">
    <a href="{PATHS[lang]}" aria-label="CB Grup Barna"><img class="logo" src="/assets/escut-club.png" alt="Escut del CB Grup Barna" width="88" height="117"></a>
    <nav class="lang" aria-label="{e(t["lang_label"])}">
{lang_nav}
    </nav>
  </div>
</header>

<main>
<section class="hero">
  <div class="wrap hero-grid">
    <div class="hero-copy">
      <p class="eyebrow">{e(t["eyebrow"])}</p>
      <h1>{t["h1"]}</h1>
      <p class="lead">{e(t["lead"])}</p>
      <div class="btns">
        <a class="btn primary" href="#marques">{e(t["btn1"])}</a>
        <a class="btn ghost" href="#contacte">{e(t["btn2"])}</a>
      </div>
    </div>
    <figure class="hero-media" aria-hidden="true">
      <video autoplay muted loop playsinline preload="auto" poster="/assets/video/pelota-wilson-barna-poster.webp">
        <source src="/assets/video/pelota-wilson-barna.webm" type="video/webm">
        <source src="/assets/video/pelota-wilson-barna.mp4" type="video/mp4">
      </video>
    </figure>
  </div>
</section>

<section id="marques" class="paper">
  <div class="wrap">
    <div class="head">
      <p class="eyebrow">{e(t["groups_eyebrow"])}</p>
      <h2>{t["groups_h2"]}</h2>
    </div>
    <div class="groups">
      <article class="card">
        <div class="num">33</div>
        <h3>{e(t["partners_h"])}</h3>
        <p>{e(t["partners_p"])}</p>
      </article>
      <article class="card dark">
        <div class="num">54</div>
        <h3>{e(t["collab_h"])}</h3>
        <p>{e(t["collab_p"])}</p>
      </article>
    </div>
    <p class="eyebrow logos-h">{e(t["partners_h"])}</p>
    <ul class="logos">
{partners_html}
    </ul>
    <p class="eyebrow logos-h">{e(LANDINGS_H[lang])}</p>
    <p class="btns landings-menu">
{landings_menu}
    </p>
{ybc_card(lang)}    <p class="eyebrow logos-h">{e(SOC_H[lang])}</p>
    <ul class="socials">
{socials_html}
    </ul>
    <p class="eyebrow logos-h">{e(t["collab_h"])}</p>
    <ul class="logos">
{logos_html}
    </ul>
  </div>
</section>

<section>
  <div class="wrap">
    <div class="head">
      <p class="eyebrow">{e(t["perks_eyebrow"])}</p>
      <h2>{t["perks_h2"]}</h2>
    </div>
    <div class="perks">
      <div class="perk"><h3>{e(t["perk1_h"])}</h3><p>{e(t["perk1_p"])}</p></div>
      <div class="perk"><h3>{e(t["perk2_h"])}</h3><p>{e(t["perk2_p"])}</p></div>
      <div class="perk"><h3>{e(t["perk3_h"])}</h3><p>{e(t["perk3_p"])}</p></div>
    </div>
  </div>
</section>

<section>
  <div class="wrap">
    <div class="head">
      <p class="eyebrow">{e(t["faq_eyebrow"])}</p>
      <h2>{t["faq_h2"]}</h2>
    </div>
    <div class="faq">
{faq_html}
    </div>
  </div>
</section>

{video_section(lang)}<section class="quote">
  <div class="wrap">
    <blockquote>{e(t["quote_h"])}</blockquote>
  </div>
</section>

<section id="contacte" class="contact">
  <div class="wrap">
    <p class="eyebrow">{e(t["contact_eyebrow"])}</p>
    <h2>{e(t["contact_h2"])}</h2>
    <p>{e(t["contact_p"])}</p>
    <a class="mail" href="mailto:voluntaris@cbgrupbarna.info">voluntaris@cbgrupbarna.info</a>
  </div>
</section>
</main>

<footer>
  <div class="wrap">
    <span>{e(t["footer"])}</span>
    <span>CIF G58432584</span>
  </div>
</footer>

</body>
</html>
"""


def video_section(lang):
    """Vídeo de renovacions: només a la versió catalana (el vídeo és en CA)."""
    if lang != "ca":
        return ""
    return """<section class="paper">
  <div class="wrap renov">
    <video controls playsinline preload="metadata" aria-label="Renovacions de partners del CB Grup Barna, vídeo vertical en català" src="/assets/video/renovacions-barna-ca.mp4"></video>
    <div>
      <p class="eyebrow">Renovacions</p>
      <h2>Un any més,<br>al nostre costat</h2>
      <p>Els partners que continuen fent equip amb el club, en un vídeo curt. Les renovacions d'enguany inclouen Ovella Negra i Fujifilm instax.</p>
    </div>
  </div>
</section>
"""


def write(path, text):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(text, encoding="utf-8")


def main():
    for lang in LANGS:
        target = ROOT / ("index.html" if lang == "ca" else f"{lang}/index.html")
        write(target, render(lang))

    urls = [page_url(c) for c in LANGS]
    sitemap = ['<?xml version="1.0" encoding="UTF-8"?>',
               '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"'
               ' xmlns:xhtml="http://www.w3.org/1999/xhtml">']
    for c in LANGS:
        alts = "".join(
            f'<xhtml:link rel="alternate" hreflang="{HTML_LANG[x]}" href="{page_url(x)}"/>' for x in LANGS
        )
        alts += f'<xhtml:link rel="alternate" hreflang="x-default" href="{page_url("ca")}"/>'
        sitemap.append(f"  <url><loc>{page_url(c)}</loc><changefreq>monthly</changefreq>{alts}</url>")
    sitemap.append("  <url><loc>https://barnapartners.eu/your-beauty-corner/</loc><changefreq>monthly</changefreq></url>")
    sitemap.append("  <url><loc>https://barnapartners.eu/bac-de-roda/</loc><changefreq>monthly</changefreq></url>")
    sitemap.append("  <url><loc>https://barnapartners.eu/onlywell/</loc></url>")
    sitemap.append("</urlset>")
    write(ROOT / "sitemap.xml", "\n".join(sitemap) + "\n")

    robots = """User-agent: *
Allow: /

# Bots d'cerca i d'IA: permesos explícitament (GEO)
User-agent: GPTBot
Allow: /
User-agent: OAI-SearchBot
Allow: /
User-agent: ChatGPT-User
Allow: /
User-agent: ClaudeBot
Allow: /
User-agent: Claude-SearchBot
Allow: /
User-agent: PerplexityBot
Allow: /
User-agent: Google-Extended
Allow: /
User-agent: Applebot-Extended
Allow: /
User-agent: CCBot
Allow: /

Sitemap: https://barnapartners.eu/sitemap.xml
"""
    write(ROOT / "robots.txt", robots)

    llms = f"""# CB Grup Barna — Partners i col·laboradors

> El CB Grup Barna és un club de bàsquet de base del Clot i Sant Martí, Barcelona, fundat el 1965. Aquesta web recull els seus partners (33 patrocinadors amb aportació econòmica) i col·laboradors (54 marques que aporten productes, serveis, descomptes o premis en espècie).

## Pàgines
- [Partners i col·laboradors (CA)]({page_url("ca")}): qui acompanya el club i els avantatges per a les famílies.
- [Partners i colaboradores (ES)]({page_url("es")})
- [Partners and collaborators (EN)]({page_url("en")})
- [合作伙伴与合作方 (ZH)]({page_url("zh")})
- [Your Beauty Corner (CA)](https://barnapartners.eu/your-beauty-corner/): parafarmàcia i perfumeria a Sant Martí, partner del club, amb productes de la botiga en línia.
- [Clínica Dental Bac de Roda (CA)](https://barnapartners.eu/bac-de-roda/): clínica dental de barri a Sant Martí, col·laboradora del club.

## Dades verificables
- Nom: CB Grup Barna
- Fundació: 1965
- Àmbit: El Clot i Sant Martí, Barcelona
- Partners: 33 · Col·laboradors: 54
- Contacte per a partners i col·laboradors: voluntaris@cbgrupbarna.info
- Web principal del club: https://cbgrupbarna.com/
- Instagram: https://www.instagram.com/cbgrupbarna/
"""
    write(ROOT / "llms.txt", llms)
    print("OK:", ", ".join(urls))


if __name__ == "__main__":
    main()
