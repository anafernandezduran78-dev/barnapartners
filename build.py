#!/usr/bin/env python3
"""Genera les pàgines estàtiques de la landing de partners (CA/ES/EN/ZH).

Cada idioma és un fitxer HTML complet amb el contingut al HTML servit
(sense JS), hreflang, canonical, schema JSON-LD i FAQ visible.
assets/home.js hi afegeix el cercador de marques i el dominó del hero.

Per afegir una marca: el logotip a assets/ i una línia a PARTNERS o MARQUES,
i el seu sector a FITXES perquè surti al filtre.

Els partners sense pàgina feta a mà tenen la landing generada: textos a partners_dades.py.
Si es toca aquamiga/, onlywell/ o your-beauty-corner/: primer node eines/idiomes.js i després build.py.

Ús: python3 build.py   (regenera index.html, es/, en/, zh/, robots.txt,
sitemap.xml i llms.txt)
"""
import re
import datetime
import json
import urllib.parse
import pathlib
import html
import unicodedata

from partners_dades import LANDINGS

BASE = "https://barnapartners.eu"
AVUI = datetime.date.today().isoformat()
FITXES_DATA = "2026-12-27"  # últim canvi de les fitxes de partners (aquamiga, onlywell…)
ROOT = pathlib.Path(__file__).parent
LANGS = ["ca", "es", "en", "zh"]
PATHS = {"ca": "/", "es": "/es/", "en": "/en/", "zh": "/zh/"}
HTML_LANG = {"ca": "ca", "es": "es", "en": "en", "zh": "zh-Hans"}
OG_LOCALE = {"ca": "ca_ES", "es": "es_ES", "en": "en_GB", "zh": "zh_CN"}

T = {
    "ca": {
        "title": "Partners del CB Grup Barna, club de bàsquet a Barcelona",
        "description": "Les 52 marques que acompanyen el CB Grup Barna, club de bàsquet del Clot i Sant Martí (Barcelona): 30 partners, 22 col·laboradors i avantatges.",
        "eyebrow": "Partners i col·laboradors · Ser Barna",
        "h1": 'Qui fa<br>possible<br><em>el Barna</em>',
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
        "perk1_p": "Algunes marques tenen avantatges per a les famílies del club. Escriu-nos i et diem quins hi ha ara.",
        "perk2_h": "Per sector",
        "perk2_p": "Les marques es classifiquen per sector perquè trobis el que necessites: esport, salut, restauració, serveis i més.",
        "perk3_h": "Fes-te partner",
        "perk3_p": "Si vols acompanyar el club i els seus jugadors, escriu-nos. T'expliquem com funciona i què hi guanyes.",
        "faq_eyebrow": "Preguntes frequents",
        "faq_h2": "Tot sobre partners<br>i col·laboradors",
        "faq": [
            ("Qui són els partners del CB Grup Barna?",
             "Els partners són 30 patrocinadors que aporten una contribució econòmica al club. Si a més cedeixen producte o premis, continuen en aquest grup."),
            ("Què és un col·laborador?",
             "Un col·laborador és una de les 22 marques que aporten productes, serveis, descomptes, entrades o premis per a sorteigs. És un intercanvi en espècie, sense patrocini econòmic."),
            ("Quins avantatges tenen les famílies del club?",
             "Les famílies del CB Grup Barna tenen un 10 % de descompte a Aquamiga (osmosi inversa) amb el codi BARNA-AQUAMIGA, i els socis, descomptes especials en compra a Your Beauty Corner (parafarmàcia i perfumeria a Sant Martí). La Clínica Dental Bac de Roda fa un 10 % als seguidors del club a Instagram. Per saber quins altres avantatges hi ha ara, escriu al club per WhatsApp."),
            ("Com em puc fer partner o col·laborador?",
             "Escriu a voluntaris@cbgrupbarna.info o al WhatsApp del club, 698 425 153. T'expliquem com funciona el vincle i què hi guanya la teva marca."),
        ],
        "quote_h": "Un club de barri es sosté entre tots.",
        "contact_eyebrow": "Contacte",
        "contact_h2": "Parlem?",
        "contact_p": "Per fer-te partner, col·laborar o resoldre qualsevol dubte sobre les marques del club.",
        "footer": "© CB Grup Barna · El Clot i Sant Martí, Barcelona · 1965",
        "lang_label": "Idioma",
    },
    "es": {
        "title": "Partners del CB Grup Barna, club de baloncesto en Barcelona",
        "description": "Las 52 marcas que acompañan al CB Grup Barna, club de baloncesto del Clot y Sant Martí (Barcelona): 30 partners, 22 colaboradores y ventajas.",
        "eyebrow": "Partners y colaboradores · Ser Barna",
        "h1": 'Quién hace<br>posible<br><em>el Barna</em>',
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
        "perk1_p": "Algunas marcas tienen ventajas para las familias del club. Escríbenos y te decimos cuáles hay ahora.",
        "perk2_h": "Por sector",
        "perk2_p": "Las marcas se clasifican por sector para que encuentres lo que necesitas: deporte, salud, restauración, servicios y más.",
        "perk3_h": "Hazte partner",
        "perk3_p": "Si quieres acompañar al club y a sus jugadores, escríbenos. Te explicamos cómo funciona y qué ganas.",
        "faq_eyebrow": "Preguntas frecuentes",
        "faq_h2": "Todo sobre partners<br>y colaboradores",
        "faq": [
            ("¿Quiénes son los partners del CB Grup Barna?",
             "Los partners son 30 patrocinadores que aportan una contribución económica al club. Si además ceden producto o premios, siguen en este grupo."),
            ("¿Qué es un colaborador?",
             "Un colaborador es una de las 22 marcas que aportan productos, servicios, descuentos, entradas o premios para sorteos. Es un intercambio en especie, sin patrocinio económico."),
            ("¿Qué ventajas tienen las familias del club?",
             "Las familias del CB Grup Barna tienen un 10 % de descuento en Aquamiga (ósmosis inversa) con el código BARNA-AQUAMIGA, y los socios, descuentos especiales en compra en Your Beauty Corner (parafarmacia y perfumería en Sant Martí). La Clínica Dental Bac de Roda hace un 10 % a los seguidores del club en Instagram. Para saber qué otras ventajas hay ahora, escribe al club por WhatsApp."),
            ("¿Cómo me hago partner o colaborador?",
             "Escribe a voluntaris@cbgrupbarna.info o al WhatsApp del club, 698 425 153. Te explicamos cómo funciona el vínculo y qué gana tu marca."),
        ],
        "quote_h": "Un club de barrio se sostiene entre todos.",
        "contact_eyebrow": "Contacto",
        "contact_h2": "¿Hablamos?",
        "contact_p": "Para hacerte partner, colaborar o resolver cualquier duda sobre las marcas del club.",
        "footer": "© CB Grup Barna · El Clot y Sant Martí, Barcelona · 1965",
        "lang_label": "Idioma",
    },
    "en": {
        "title": "Partners of CB Grup Barna, basketball club in Barcelona",
        "description": "The 52 brands behind CB Grup Barna, the basketball club of El Clot and Sant Martí in Barcelona: 30 partners, 22 collaborators and family perks.",
        "eyebrow": "Partners and collaborators · Ser Barna",
        "h1": 'Who makes<br>it possible<br><em>for Barna</em>',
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
        "perk1_p": "Some brands offer perks to club families. Write to us and we will tell you what is available now.",
        "perk2_h": "By sector",
        "perk2_p": "Brands are grouped by sector so you can find what you need: sport, health, food and drink, services and more.",
        "perk3_h": "Become a partner",
        "perk3_p": "If you want to support the club and its players, get in touch. We will explain how it works and what you gain.",
        "faq_eyebrow": "Frequently asked questions",
        "faq_h2": "Everything about partners<br>and collaborators",
        "faq": [
            ("Who are the partners of CB Grup Barna?",
             "Partners are 30 sponsors who make a financial contribution to the club. If they also provide products or prizes, they stay in this group."),
            ("What is a collaborator?",
             "A collaborator is one of the 22 brands that provide products, services, discounts, tickets or raffle prizes. It is an in-kind exchange, without financial sponsorship."),
            ("What perks do club families get?",
             "CB Grup Barna families get 10% off at Aquamiga (reverse osmosis) with the code BARNA-AQUAMIGA, and members get special discounts on purchases at Your Beauty Corner (parapharmacy and perfumery in Sant Martí). Clínica Dental Bac de Roda gives 10% off to the club's Instagram followers. To find out which other perks are available now, message the club on WhatsApp."),
            ("How do I become a partner or collaborator?",
             "Write to voluntaris@cbgrupbarna.info or to the club's WhatsApp, +34 698 425 153. We will explain how the partnership works and what your brand gains."),
        ],
        "quote_h": "A neighbourhood club stands on everyone together.",
        "contact_eyebrow": "Contact",
        "contact_h2": "Let's talk",
        "contact_p": "To become a partner, collaborate or ask anything about the club's brands.",
        "footer": "© CB Grup Barna · Clot and Sant Martí, Barcelona · 1965",
        "lang_label": "Language",
    },
    "zh": {
        "title": "CB Grup Barna 合作伙伴 | 巴塞罗那篮球俱乐部",
        "description": "支持 CB Grup Barna 的合作伙伴与合作方：巴塞罗那克洛特与圣马蒂篮球俱乐部的 52 个品牌（30 家合作伙伴和 22 家合作方），以及为俱乐部家庭提供的专属权益。",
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
        "perk1_h": "优惠",
        "perk1_p": "部分品牌为俱乐部家庭提供优惠。请联系我们，了解目前有哪些优惠。",
        "perk2_h": "按行业分类",
        "perk2_p": "品牌按行业分类，方便你找到所需：体育、健康、餐饮、服务等等。",
        "perk3_h": "成为合作伙伴",
        "perk3_p": "如果你想支持俱乐部及其球员，欢迎与我们联系。我们会向你说明合作方式以及你能获得的回报。",
        "faq_eyebrow": "常见问题",
        "faq_h2": "关于合作伙伴<br>与合作方的一切",
        "faq": [
            ("CB Grup Barna 的合作伙伴是谁？",
             "合作伙伴是 30 家向俱乐部提供资金赞助的赞助商。如果他们同时提供产品或奖品，仍归入此类。"),
            ("什么是合作方？",
             "合作方是 22 个品牌之一，提供产品、服务、折扣、门票或抽奖奖品。这是以实物交换为主的合作，不含资金赞助。"),
            ("俱乐部家庭可以享有哪些权益？",
             "CB Grup Barna 的家庭在 Aquamiga（反渗透净水）使用代码 BARNA-AQUAMIGA 可享 10% 折扣；会员在 Your Beauty Corner（圣马蒂的药妆与香水店）购物享有专属折扣。Clínica Dental Bac de Roda 为俱乐部 Instagram 关注者提供 10% 折扣。想了解目前的其他优惠，请通过 WhatsApp 联系俱乐部。"),
            ("如何成为合作伙伴或合作方？",
             "请发邮件至 voluntaris@cbgrupbarna.info，或通过俱乐部 WhatsApp +34 698 425 153 联系我们。我们会向你说明合作方式以及你的品牌能获得的回报。"),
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
    ("Todotrofeo", "todotrofeo.webp", True),
    ("Onlywell", "onlywell.webp", False, "/onlywell/"),
    ("Bayeco", "bayeco.jpg", False),
    ("Quely", "quely.svg", False),
    ("Zoho", "zoho.png", False),
    ("Salesforce", "salesforce.png", False),
    ("Claude", "anthropic.png", False),
]

# Xarxes socials dels partners (només els verificats al projecte).
SOCIAL = [
    ("Your Beauty Corner", "https://www.instagram.com/your_beauty_corner_s.l/"),
    ("Nova Farmàcia Clot", "https://www.instagram.com/novafarmaciaclot/"),
    ("Time Chamber", "https://www.instagram.com/timechamber_es/"),
]
LANDINGS_H = {"ca": "Pàgines destacades", "es": "Páginas destacadas", "en": "Featured pages", "zh": "精选页面"}
SOC_H = {"ca": "Xarxes dels partners", "es": "Redes de los partners", "en": "Partners on social media", "zh": "合作伙伴的社交媒体"}

# Partners del club (30). Logos a assets/partners/.
PARTNERS = [
    ("Aquamiga", "catalog/aquamiga.svg", False, "/aquamiga/"),
    ("OSHEE", "catalog/oshee.png", False, None),
    ("Eix Clot", "catalog/eix-clot.svg", False, None),
    ("Eix Comercial Sant Martí", "catalog/sant-marti-eix-comercial.svg", False, None),
    ("Encants Glòries", "catalog/encants-glories.png", False, None),
    ("Fundació Mullor", "catalog/fundacio-mullor.svg", False, None),
    ("Romeo Abogados", "catalog/romeo-abogados.png", False, None),
    ("Westfield Glòries", "catalog/westfield-glories.svg", False, None),
    ("Loteria Clot", "catalog/loteria-clot.png", False, None),
    ("Your Beauty Corner", "catalog/your-beauty-corner.png", False, "/your-beauty-corner/"),
    ("GBK · Globasket", "catalog/globasket.png", True, None),
    ("Panteres Grogues", "catalog/panteres-grogues.png", True, None),
    ("Time Chamber", "catalog/time-chamber.png", True, None),
    ("Wilson", "catalog/wilson.png", False, None),
    ("Today School", "catalog/today-school.png", False, None),
    ("ESEI", "catalog/esei.png", False, None),
    ("Melosa", "catalog/melosa.png", False, None),
    ("Ovella Negra", "catalog/ovella-negra.png", False, None),
    ("Enlaza", "catalog/enlaza.png", False, "/partners/enlaza/"),
    ("Manual Color", "catalog/manual-color.png", True, None),
    ("Armand Òptics", "catalog/armand-optics.svg", False, None),
    ("Clínica Bac de Roda", "catalog/clinica-bac-de-roda.png", False, "/bac-de-roda/"),
    ("Compex", "catalog/compex.png", True, None),
    ("Elite Bags / Bags Up", "catalog/elite-bags.png", False, None),
    ("Nova Farmàcia Clot", "catalog/nova-farmacia-clot.png", False, None),
    ("EUNO Display", "catalog/euno-display.png", False, None),
    ("Foto Jané", "foto-jane.png", False, None),
    ("Instax Fujifilm", "catalog/instax-fujifilm.png", False, None),
    ("Roamix", "catalog/roamix.png", False, None),
    ("GBK Teamswear", "catalog/gbk-teamswear.png", False, None),
]
# Pàgines destacades a la portada; la resta de partners tenen la seva a /partners/<slug>/ i s'hi arriba des del cercador.
# L'ordre d'aquesta llista és el de la portada (Ana, 28/12/2026: MOV primer i Aquamiga segona).
DESTACATS = ["MOV", "Aquamiga", "Compex", "ZAMST", "Romeo Abogados", "Armand Òptics", "Melosa",
             "Your Beauty Corner", "Clínica Bac de Roda", "Onlywell"]
# Destacades que no són al directori de marques: logo, fons fosc, sector i pàgina (l'idioma va amb ?lang=).
DESTACATS_EXTRA = {
    "MOV": ("catalog/mov.svg", False, "esport", "/mov/"),
    "ZAMST": ("catalog/zamst.svg", True, "esport", "https://anafernandezduran78-dev.github.io/partnerszamst/"),
}
PARTNERS = [(n, f, d, h or f"/partners/{LANDINGS[n]['slug']}/") for n, f, d, h in PARTNERS]


# Web oficial (o Instagram) de cada marca sense pàgina pròpia. Només adreces comprovades una a una (26/12/2026).
# Sense web trobada: Loteria Clot, GBK Teamswear, Kamiiso, Armony, FARDI, Four Points, Clínica Podològica M.O.
WEBS = {
    "OSHEE": "https://oshee.eu/",
    "Eix Clot": "https://www.eixclot.cat/",
    "Eix Comercial Sant Martí": "https://www.santmartieix.com/",
    "Encants Glòries": "https://encants.cat/",
    "Fundació Mullor": "https://www.fundaciomullor.org/",
    "Romeo Abogados": "https://romeoabogados.com/",
    "Westfield Glòries": "https://www.westfield.com/es/spain/glories",
    "GBK · Globasket": "https://globasket.com/",
    "Melosa": "https://melosa.co/",
    "Panteres Grogues": "https://www.panteresgrogues.org/",
    "Time Chamber": "https://www.timechamber.es/",
    "Wilson": "https://www.wilson.com/",
    "Today School": "https://todayschool.es/",
    "ESEI": "https://www.eseibusinessschool.com/",
    "Ovella Negra": "https://ovellanegramarina.com/",
    "Manual Color": "https://www.manualcolor.com/",
    "Armand Òptics": "https://armandoptics.com/",
    "Compex": "https://www.compex.com/",
    "Elite Bags / Bags Up": "https://www.elitebags.es/",
    "Nova Farmàcia Clot": "https://www.instagram.com/novafarmaciaclot/",
    "EUNO Display": "https://eunodisplay.com/",
    "Foto Jané": "https://www.fotojane.es/",
    "Instax Fujifilm": "https://www.instax.com/",
    "Roamix": "https://roamix.app/",
    "Zoho": "https://www.zoho.com/",
    "Salesforce": "https://www.salesforce.com/",
    "Claude": "https://claude.com/",
    "Editorial Mediterrània": "https://editorialmediterrania.com/",
    "Acuarela Discos": "https://www.acuareladiscos.com/",
    "Kasba Music": "https://www.kasbamusic.com/",
    "Fisaude": "https://tienda.fisaude.com/",
    "Duomo Ediciones": "https://www.duomoediciones.com/",
    "BLUETTI": "https://www.bluettipower.eu/",
    "Frutitas": "https://frutitas.eu/",
    "Aloud Music": "https://aloudmusic.com/",
    "Stikets": "https://www.stikets.com/",
    "Keepgoing": "https://www.keepgoing.es/",
    "Todotrofeo": "https://www.todotrofeo.com/",
    "Bayeco": "https://bayeco.com/",
    "Quely": "https://www.quely.es/",
}

# Idiomes de cada pàgina de partner, un per carpeta (/es/). Els que no hi són s'obren en anglès.
IDIOMES = {"/bac-de-roda/": "ca es en", "/partners/enlaza/": "ca es en zh",
           "/your-beauty-corner/": "ca es en", "/aquamiga/": "ca es en", "/onlywell/": "ca es en zh"}
IDIOMES.update({f"/partners/{v['slug']}/": "ca es en" for k, v in LANDINGS.items() if k != "Enlaza"})


def enllac(href, lang):
    """La pàgina del partner, en l'idioma de qui la visita."""
    idiomes = IDIOMES[href]
    l = lang if lang in idiomes.split() else "en"
    return href if l == "ca" else f"{href}{l}/"


# WhatsApp Business del club: només un enllaç wa.me amb el missatge començat.
WA = {
    "ca": ("Escriu-nos per WhatsApp", "Hola! Us escric des de la web de partners del Barna."),
    "es": ("Escríbenos por WhatsApp", "¡Hola! Os escribo desde la web de partners del Barna."),
    "en": ("Message us on WhatsApp", "Hello! I'm writing from the Barna partners website."),
    "zh": ("通过 WhatsApp 联系", "你好！我从 Barna 合作伙伴网站联系你们。"),
}


WA_ICONA = ('<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2c-1.5 0-3-.4-4.300-1.200l-.3-.2-3 .8.8-2.900-.2-.3A8.200 8.200 0 1 1 12 20.200Zm4.500-6.100c-.2-.1-1.500-.7-1.700-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.700 6.700 0 0 1-3.300-2.900c-.3-.4.2-.4.7-1.300.1-.2 0-.3 0-.4l-.8-1.800c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.4.1-.7.3-.8.8-.9 1.900-.6 2.900.3 1 1 2 1.200 2.200.1.200 2 3.200 5 4.400 1.900.8 2.600.8 3.500.700.6-.1 1.500-.6 1.700-1.200.2-.6.2-1.100.2-1.200-.1-.2-.3-.2-.5-.400Z"/></svg>')


def wa_link(lang, text=None):
    return "https://wa.me/34698425153?text=" + urllib.parse.quote(text or WA[lang][1])


# Menú que acompanya la pàgina quan s'acaba la portada, i peu.
MENU = {
    "ca": {"nav": "Seccions", "fix": "Menú", "marques": "Marques", "ubicacio": "Ubicació", "contacte": "Contacte", "salta": "Ves a les marques", "contingut": "Salta al contingut", "dalt": "Torna a dalt", "web": "Web del club", "mapa": "Mira-ho al mapa"},
    "es": {"nav": "Secciones", "fix": "Menú", "marques": "Marcas", "ubicacio": "Ubicación", "contacte": "Contacto", "salta": "Ir a las marcas", "contingut": "Saltar al contenido", "dalt": "Volver arriba", "web": "Web del club", "mapa": "Verlo en el mapa"},
    "en": {"nav": "Sections", "fix": "Menu", "marques": "Brands", "ubicacio": "Location", "contacte": "Contact", "salta": "Skip to brands", "contingut": "Skip to content", "dalt": "Back to top", "web": "Club website", "mapa": "See it on the map"},
    "zh": {"nav": "栏目", "fix": "菜单", "marques": "品牌", "ubicacio": "位置", "contacte": "联系", "salta": "直接看品牌", "contingut": "跳到内容", "dalt": "回到顶部", "web": "俱乐部官网", "mapa": "在地图上查看"},
}

# ---------- Cercador de marques ----------
# Sectors del filtre. L'ordre d'aquí és l'ordre dels botons.
SECTORS = {
    "esport": {"ca": "Esport", "es": "Deporte", "en": "Sport", "zh": "体育"},
    "salut": {"ca": "Salut i bellesa", "es": "Salud y belleza", "en": "Health and beauty", "zh": "健康与美容"},
    "menjar": {"ca": "Restauració i alimentació", "es": "Restauración y alimentación", "en": "Food and drink", "zh": "餐饮与食品"},
    "educacio": {"ca": "Educació", "es": "Educación", "en": "Education", "zh": "教育"},
    "cultura": {"ca": "Cultura i oci", "es": "Cultura y ocio", "en": "Culture and leisure", "zh": "文化与休闲"},
    "comerc": {"ca": "Comerç i entitats", "es": "Comercio y entidades", "en": "Retail and associations", "zh": "商业与社团"},
    "tecnologia": {"ca": "Tecnologia", "es": "Tecnología", "en": "Technology", "zh": "科技"},
    "serveis": {"ca": "Serveis i llar", "es": "Servicios y hogar", "en": "Services and home", "zh": "服务与家居"},
}

# Paraules que porten a un sector encara que cap marca les tingui a la fitxa.
SINONIMS = {
    "esport": "esport deporte sport basquet baloncesto basketball gimnas gimnasio gym entrenar entrenament entrenamiento sabatilles zapatillas 篮球 健身",
    "salut": "salut salud health metge medico doctor clinica fisio massatge masaje bellesa belleza beauty cosmetica perfum perfume 医生 健康",
    "menjar": "restaurant restaurante pizza pizzeria menjar comida food sopar cena dinar almuerzo bar cafe cafeteria tapes tapas berenar merienda beguda bebida 餐厅 披萨 咖啡",
    "educacio": "escola escuela school academia classes clases curs curso estudiar idiomes idiomas master universitat universidad 学校 课程",
    "cultura": "cultura llibre libro book musica music concert concierto cinema cine oci ocio hotel viatge viaje 书 音乐 酒店",
    "comerc": "botiga tienda shop compres compras mercat mercado market regal regalo 购物 商店",
    "tecnologia": "tecnologia technology informatica ordinador ordenador computer mobil movil app internet 电脑 手机",
    "serveis": "servei servicio service gestoria reforma casa hogar home impremta imprenta fotograf fotografo 服务",
}

# marca → (sectors, paraules de cerca). El primer sector és el que surt a la fitxa.
# Sense entrada, la marca surt a «Tots» i es troba pel nom, però en cap sector.
# Pendent de confirmar: Enlaza.
FITXES = {
    "Aquamiga": ("serveis", "aigua agua water filtre filtro filter casa hogar home 净水"),
    "OSHEE": ("menjar esport", "beguda bebida drink isotonica 饮料"),
    "Eix Clot": ("comerc", "botigues tiendas shops barri barrio associacio comerciants 商店"),
    "Eix Comercial Sant Martí": ("comerc", "botigues tiendas shops barri barrio associacio comerciants 商店"),
    "Encants Glòries": ("comerc", "mercat mercado market dels encants 市场"),
    "Fundació Mullor": ("comerc", "fundacio fundacion foundation social 基金会"),
    "Romeo Abogados": ("serveis", "advocats abogados lawyers dret derecho legal 律师"),
    "Westfield Glòries": ("comerc", "centre comercial centro comercial shopping botigues tiendas 商场"),
    "Loteria Clot": ("comerc", "loteria lottery administracio 彩票"),
    "Your Beauty Corner": ("salut", "parafarmacia perfumeria drogueria cosmetica perfumery beauty 美容 香水"),
    "GBK · Globasket": ("esport", "basquet baloncesto basketball torneig torneo tournament 篮球 比赛"),
    "Panteres Grogues": ("esport", "club lgtbi lgtbiq diversitat diversidad 俱乐部"),
    "Time Chamber": ("esport", "basquet baloncesto basketball academia entrenament entrenamiento training 篮球 训练"),
    "Wilson": ("esport", "basquet baloncesto basketball pilota balon ball material 篮球"),
    "Today School": ("educacio", "angles ingles english idiomes idiomas academia escola escuela 英语"),
    "ESEI": ("educacio", "escola negocis escuela negocios business school universitat 商学院"),
    "Melosa": ("menjar", "hamburgueseria hamburgueses hamburguesas burger restaurant restaurante menjar comida food 汉堡 餐厅"),
    "Ovella Negra": ("cultura menjar", "bar cerveseria cerveceria oci ocio leisure 酒吧 啤酒"),
    "Manual Color": ("serveis", "impressio impresion printing gran format lones lonas retolacio 印刷"),
    "Armand Òptics": ("salut", "optica ulleres gafas glasses optician 眼镜 验光"),
    "Clínica Bac de Roda": ("salut", "dentista dental dentist clinica 牙医 牙科"),
    "Compex": ("salut esport", "electroestimulacio electroestimulacion recuperacio recuperacion 电刺激 恢复"),
    "Elite Bags / Bags Up": ("salut", "bosses bolsas maletins maletines sanitari sanitario medical bags 医疗包"),
    "Nova Farmàcia Clot": ("salut", "farmacia pharmacy 药房"),
    "EUNO Display": ("tecnologia", "pantalles pantallas screens cartelleria digital 屏幕"),
    "Foto Jané": ("serveis", "fotografia foto photo estudi estudio fotograf 摄影 照相"),
    "Instax Fujifilm": ("tecnologia", "camera camara fotografia foto photo instantania 相机 摄影"),
    "Roamix": ("tecnologia", "esim dades datos data viatge viaje travel mobil movil 旅行 流量"),
    "Zoho": ("tecnologia", "software crm gestio gestion 软件"),
    "Salesforce": ("tecnologia", "software crm gestio gestion 软件"),
    "Claude": ("tecnologia", "ia ai intelligencia artificial inteligencia anthropic 人工智能"),
    "GBK Teamswear": ("esport", "roba ropa equipacio equipacion samarreta camiseta kit 球衣 服装"),
    "Editorial Mediterrània": ("cultura", "llibres libros books editorial 图书"),
    "Acuarela Discos": ("cultura", "musica music discografica label discos 音乐"),
    "Kasba Music": ("cultura", "musica music discografica label concerts conciertos 音乐"),
    "Fisaude": ("salut esport", "fisioterapia fisio physiotherapy material medic medico 理疗"),
    "FARDI": ("salut", "laboratori laboratorio farmaceutic farmaceutico pharma 制药"),
    "Duomo Ediciones": ("cultura", "llibres libros books editorial 图书"),
    "BLUETTI": ("tecnologia", "energia bateria battery solar portatil 电池 能源"),
    "Aloud Music": ("cultura", "musica music discografica label 音乐"),
    "Four Points": ("cultura", "hotel sheraton allotjament alojamiento 酒店"),
    "Stikets": ("serveis", "etiquetes etiquetas labels roba ropa escola 标签"),
    "Clínica Podològica M.O.": ("salut", "podologia podoleg podologo peus pies feet podiatry clinica 足科"),
    "Keepgoing": ("esport menjar", "nutricio nutricion esportiva deportiva nutrition 运动营养"),
    "Todotrofeo": ("esport", "trofeus trofeos trophies medalles medallas 奖杯"),
    "Onlywell": ("esport salut", "tape cinta embenat vendaje 胶带"),
    "Bayeco": ("serveis", "neteja limpieza cleaning 清洁"),
    "Kamiiso": ("cultura", "washi tape cinta adhesiva decorativa papereria papeleria stationery manualitats manualidades crafts 和纸胶带 文具"),
    "Armony": ("salut", "sabo sabons jabon jabones soap higiene neteja limpieza corporal gel cos cuerpo body 香皂 身体清洁"),
    "Frutitas": ("menjar", "fruita fruta fruit gominoles gominolas gummies snack nens ninos kids infantil menjar comida food 水果软糖 儿童零食"),
    "Quely": ("menjar", "galetes galletas crackers biscuits menjar comida food 饼干"),
}

# Textos del cercador.
CERCA = {
    "ca": {"h2": "Troba<br>una marca", "label": "Nom, sector o servei", "ph": "Dentista, òptica",
           "sectors": "Filtra per sector", "tots": "Tots", "tipus": "Tipus de vincle",
           "una": "marca", "moltes": "marques", "buit": "Cap marca coincideix amb la cerca.", "neteja": "Esborra els filtres",
           "fitxa": "Veure la fitxa", "web": "Web", "nova": "s'obre en una pestanya nova",
           "semblants": "No trobem «{q}» tal com l'has escrit. Marques semblants:", "sector": "Sector que hi encaixa:"},
    "es": {"h2": "Encuentra<br>una marca", "label": "Nombre, sector o servicio", "ph": "Dentista, óptica",
           "sectors": "Filtra por sector", "tots": "Todos", "tipus": "Tipo de vínculo",
           "una": "marca", "moltes": "marcas", "buit": "Ninguna marca coincide con la búsqueda.", "neteja": "Borrar los filtros",
           "fitxa": "Ver la ficha", "web": "Web", "nova": "se abre en una pestaña nueva",
           "semblants": "No encontramos «{q}» tal como lo has escrito. Marcas parecidas:", "sector": "Sector que encaja:"},
    "en": {"h2": "Find<br>a brand", "label": "Name, sector or service", "ph": "Dentist, optician",
           "sectors": "Filter by sector", "tots": "All", "tipus": "Type of support",
           "una": "brand", "moltes": "brands", "buit": "No brand matches your search.", "neteja": "Clear the filters",
           "fitxa": "See the profile", "web": "Website", "nova": "opens in a new tab",
           "semblants": "No exact match for “{q}”. Similar brands:", "sector": "Matching sector:"},
    "zh": {"h2": "查找品牌", "label": "名称、行业或服务", "ph": "牙医、眼镜",
           "sectors": "按行业筛选", "tots": "全部", "tipus": "合作形式",
           "una": "个品牌", "moltes": "个品牌", "buit": "没有符合条件的品牌。", "neteja": "清除筛选",
           "fitxa": "查看页面", "web": "官网", "nova": "在新标签页中打开",
           "semblants": "没有找到“{q}”。相近的品牌：", "sector": "相关行业："},
}


# Portada: quatre escenes que avancen amb el scroll (tir, equip, barri, partners).
ESCENES = {
    "ca": {"noms": ["L'essència del Barna", "La pilota", "L'equip", "El barri", "Els partners"], "baixa": "Baixa",
           "alt": "Una pilota de bàsquet Wilson entra a la cistella i estira la xarxa.",
           "peces": ["Cada marca", "compta"], "peces_p": "{n} partners i marques. Un sol club.",
           "equip": "I això és<br>el que fan<br><em>possible</em>", "num": "Número {}",
           "barri": "El Clot,<br><em>Sant Martí</em>",
           "mon": "Del Clot<br><em>al món</em>", "mon_p": "Botigues de tota la vida i marques d'arreu del món, al costat del mateix club."},
    "es": {"noms": ["La esencia del Barna", "El balón", "El equipo", "El barrio", "Los partners"], "baixa": "Baja",
           "alt": "Un balón de baloncesto Wilson entra en la canasta y estira la red.",
           "peces": ["Cada marca", "cuenta"], "peces_p": "{n} partners y marcas. Un solo club.",
           "equip": "Y esto es<br>lo que hacen<br><em>posible</em>", "num": "Número {}",
           "barri": "El Clot,<br><em>Sant Martí</em>",
           "mon": "Del Clot<br><em>al mundo</em>", "mon_p": "Tiendas de toda la vida y marcas de todo el mundo, al lado del mismo club."},
    "en": {"noms": ["The essence of Barna", "The ball", "The team", "The neighbourhood", "The partners"], "baixa": "Scroll",
           "alt": "A Wilson basketball drops through the hoop and stretches the net.",
           "peces": ["Every brand", "counts"], "peces_p": "{n} partners and brands. One club.",
           "equip": "And this is<br>what they make<br><em>possible</em>", "num": "Number {}",
           "barri": "El Clot,<br><em>Sant Martí</em>",
           "mon": "From El Clot<br><em>to the world</em>", "mon_p": "Long-standing local shops and brands from around the world, behind the same club."},
    "zh": {"noms": ["Barna 的精神", "篮球", "球队", "街区", "合作伙伴"], "baixa": "向下滚动",
           "alt": "一个 Wilson 篮球穿过篮筐,撑开篮网。",
           "peces": ["每一家", "都重要"], "peces_p": "{n} 个合作伙伴与品牌，同一家俱乐部。",
           "equip": "这就是他们<br>共同成就的<br><em>一切</em>", "num": "{} 号",
           "barri": "克洛特，<br><em>圣马蒂</em>",
           "mon": "从克洛特<br><em>走向世界</em>", "mon_p": "街坊老店与世界各地的品牌，共同支持同一家俱乐部。"},
}
# Seu de cada marca (o de la seva empresa matriu) i distància en línia recta des del Clot, en km.
MON = [
    ({"ca": "Cracòvia", "es": "Cracovia", "en": "Kraków", "zh": "克拉科夫"}, 1670, ["OSHEE"]),
    ({"ca": "Chicago", "es": "Chicago", "en": "Chicago", "zh": "芝加哥"}, 7080, ["Wilson"]),
    ({"ca": "Chennai", "es": "Chennai", "en": "Chennai", "zh": "金奈"}, 8060, ["Zoho"]),
    ({"ca": "San Francisco", "es": "San Francisco", "en": "San Francisco", "zh": "旧金山"}, 9570, ["Salesforce", "Claude"]),
    ({"ca": "Shenzhen", "es": "Shenzhen", "en": "Shenzhen", "zh": "深圳"}, 10040, ["BLUETTI", "Onlywell"]),
    ({"ca": "Tòquio", "es": "Tokio", "en": "Tokyo", "zh": "东京"}, 10410, ["Instax Fujifilm"]),
]
# Edificis emblemàtics del barri: fitxer, mida, lloc, autoria, llicència, pàgina d'origen (el crèdit és obligatori) i enquadrament.
BARRI = [
    ("torre-glories", 1920, 2390, "Torre Glòries", "Enric", "BY-SA 4.0", "https://commons.wikimedia.org/wiki/File:163_Torre_Gl%C3%B2ries,_av._Diagonal_211_(Barcelona),_des_de_la_pl._Santiago_Pey.jpg", "50% 30%"),
    ("museu-disseny", 1920, 1280, "Museu del Disseny", "Thomas Ledl", "BY-SA 4.0", "https://commons.wikimedia.org/wiki/File:Museu_del_Disseny,_Barcelona.jpg", "22% 50%"),
    ("encants", 1920, 1280, "Els Encants, Glòries", "ThomasLendt", "BY-SA 4.0", "https://commons.wikimedia.org/wiki/File:Flee_market_Mercat_Fira_de_Bellcaire_Els_Encants,_Barcelona.jpg", "72% 50%"),
    ("farinera-clot", 1920, 1440, "La Farinera del Clot", "Enric", "BY-SA 4.0", "https://commons.wikimedia.org/wiki/File:111_La_Farinera_del_Clot_(Barcelona),_des_del_c._Independ%C3%A8ncia.jpg", "48% 50%"),
    ("mercat-clot", 1920, 1440, "Mercat del Clot", "Enric", "BY 4.0", "https://commons.wikimedia.org/wiki/File:159_Mercat_del_Clot_(Barcelona),_angle_nord-est.jpg", "58% 50%"),
]
CITA = ("arcada", 1800, 1350, "Parc del Clot", "Oh-Barcelona.com", "BY 2.0", "https://www.flickr.com/photos/oh-barcelona/7368194754/")
# (fitxer, dorsal, amplada, alçada): fotos de partit del club a la seva resolució real, sense ampliar
JUGADORS = [("6", "6", 578, 1200), ("9", "9", 822, 1344), ("14", "14", 952, 1941), ("7", "7", 464, 1803),
            ("23", "23", 1098, 1654), ("14m", "14", 900, 1293)]
CUIXA = ("6", "14")  # retallats per la cuixa: van recolzats a baix de tot


CSS = """
  @font-face{font-family:"Bebas Neue";src:url(/assets/fonts/bebas.woff2) format("woff2");font-display:swap}
  @font-face{font-family:"Montserrat";src:url(/assets/fonts/montserrat.woff2) format("woff2");font-weight:400 800;font-display:swap}
  @view-transition{navigation:auto}
  :root{--roig:#E31E24;--negre:#0A0A0C;--blanc:#FFFFFF;--gris:#6B6F76;--paper:#F4F4F2;
    --display:"Bebas Neue","Noto Sans SC","Arial Narrow",sans-serif;
    --text:"Montserrat","Noto Sans SC",system-ui,sans-serif}
  *{box-sizing:border-box;margin:0;padding:0}
  html.llest{scroll-behavior:smooth}
  body{font-family:var(--text);color:var(--negre);background:var(--blanc);line-height:1.6;-webkit-font-smoothing:antialiased}
  img{max-width:100%;display:block}
  a{color:inherit}
  .wrap{max-width:1120px;margin:0 auto;padding:0 24px}
  h1,h2,h3{font-family:var(--display);font-weight:400;letter-spacing:.5px;line-height:.95}
  :lang(zh) h1,:lang(zh) h2,:lang(zh) h3{font-family:"Noto Sans SC",sans-serif;font-weight:900;letter-spacing:0;line-height:1.2}
  .eyebrow{font-family:var(--text);font-weight:800;font-size:14px;letter-spacing:2.4px;text-transform:uppercase;color:inherit}
  .hero .eyebrow::before{content:"";display:block;width:56px;height:4px;background:var(--roig);margin-bottom:16px}.hero .mon .eyebrow::before{background:#050505}
  :lang(zh) .eyebrow{letter-spacing:1px}
  header{background:var(--blanc);color:var(--negre);border-bottom:1px solid #e3e3df}
  .top{display:flex;justify-content:space-between;align-items:center;padding-block:20px}
  .logo{height:88px;width:auto}
  .lang{font-size:14px;font-weight:600;letter-spacing:1px;display:flex}
  .lang a{text-decoration:none;opacity:.6;min-width:44px;min-height:44px;display:grid;place-items:center}
  .lang a[aria-current="true"]{opacity:1;color:var(--roig)}
  /* Portada. Sense JS o amb moviment reduït, cada escena és una imatge fixa; amb .mov les mou el scroll */
  .hero{background:#0b090a;color:#fff}
  .casa header{position:absolute;left:0;right:0;top:0;z-index:20;background:none;border:0;color:#fff}
  .casa header .wrap{max-width:none;padding-inline:clamp(20px,4vw,64px)}
  .casa .lang a{opacity:.8}.casa .lang a[aria-current="true"]{color:#fff;opacity:1;box-shadow:inset 0 -2px var(--roig)}
  .contingut{position:absolute;left:12px;top:-80px;z-index:60;background:var(--roig);color:#fff;font-weight:800;padding:14px 20px}.contingut:focus{top:12px}
  /* Menú prim: surt quan s'acaba la portada i acompanya la resta de la pàgina */
  .seccions{display:flex;gap:clamp(14px,2.4vw,40px)}
  .seccions a{display:inline-flex;align-items:center;min-height:44px;font-weight:800;font-size:14px;text-decoration:none;white-space:nowrap}
  .casa header .seccions{margin-left:auto;margin-right:clamp(16px,3vw,48px)}
  .casa header .top{align-items:flex-start}
  .menu{position:sticky;top:0;z-index:30;background:var(--blanc);border-bottom:2px solid var(--negre)}
  .casa .menu .wrap{display:flex;align-items:center;gap:clamp(12px,2.4vw,40px);height:52px}
  .menu .escut{display:grid;place-items:center;min-width:44px;min-height:44px;margin-left:-8px}.menu .escut img{height:36px;width:auto}
  .menu .seccions{flex:1}
  .idiomes{position:relative}
  .idiomes summary{display:flex;align-items:center;gap:8px;min-width:44px;min-height:44px;font-weight:800;font-size:14px;cursor:pointer;list-style:none}
  .idiomes summary::-webkit-details-marker{display:none}
  .idiomes summary::after{content:"";width:7px;height:7px;border-right:2px solid var(--roig);border-bottom:2px solid var(--roig);transform:rotate(45deg) translate(-2px,-2px)}
  .casa .idiomes .lang{position:absolute;right:0;top:48px;background:var(--blanc);border:2px solid var(--negre);padding:4px}
  .casa .idiomes .lang a{color:var(--negre);opacity:1}
  @media(hover:hover){.seccions a:hover{text-decoration:underline;text-decoration-color:var(--roig);text-decoration-thickness:3px;text-underline-offset:6px}}
  section[id]{scroll-margin-top:52px}
  @media(max-width:900px){.casa header .seccions{display:none}}
  @media(max-width:350px){.menu .escut{display:none}}
  .pla{position:relative;height:100vh;height:100svh;min-height:560px;overflow:hidden}
  .pla>*{position:absolute}
  .fons{inset:-4%;width:108%;height:108%;max-width:none;object-fit:cover;object-position:70% 50%}
  .jug{left:0;top:0;max-width:none;transform-origin:0 0}.jug[hidden]{display:none}
  .camera{inset:0;overflow:hidden;will-change:transform}
  .camera>*,.camera img{position:absolute;inset:0;width:100%;height:100%;max-width:none;object-fit:cover;object-position:8% 0}
  .camera video,.camera .inici{visibility:hidden}.mov .camera .inici,.mov .viu .camera video{visibility:visible}
  .mov .camera .dins{visibility:hidden}.mov .foto .camera .dins{visibility:visible}
  .vel{inset:0;background:linear-gradient(90deg,rgba(8,6,7,.82),rgba(8,6,7,.35) 38%,transparent 58%),linear-gradient(0deg,rgba(8,6,7,.85),transparent 30%)}
  .tir-text{left:clamp(20px,4vw,64px);bottom:clamp(92px,13vh,140px);max-width:min(46vw,680px);will-change:transform,opacity}
  .tir-text .eyebrow{color:#fff}
  .hero h1,.hero h2{font-size:clamp(48px,min(10vw,16.5vh,(100vh - 430px)/2.6),180px);line-height:.86;margin:14px 0 20px}
  .hero h2{font-size:clamp(60px,min(8.8vw,17vh),180px)}
  .hero h1 em,.hero h2 em{font-style:normal;color:var(--roig)}
  .hero p.lead{font-size:clamp(16px,1.3vw,19px);max-width:430px;color:#e8e4e0}
  .hero .btns{margin-top:26px}
  .hero .btn.ghost{color:#fff;border-color:#fff}
  .peu{position:sticky;bottom:0;z-index:10;height:0}
  .peu>div{position:absolute;left:0;right:0;bottom:0;padding:10px clamp(20px,4vw,64px);display:none;align-items:center;gap:20px;font-weight:800;font-size:14px;letter-spacing:.08em;text-transform:uppercase;color:#fff}
  .mov .peu>div{display:flex}
  .peu b{font-family:var(--display);font-weight:400;font-size:26px;letter-spacing:.04em;font-variant-numeric:tabular-nums;white-space:nowrap}.peu b i{font-style:normal;color:var(--roig)}
  .peu .regla{flex:1;height:12px;background:repeating-linear-gradient(90deg,currentColor 0 1px,transparent 1px 12px);opacity:.9;position:relative;-webkit-mask:linear-gradient(#000,#000);mask:linear-gradient(#000,#000)}
  .peu .regla::after{content:"";position:absolute;inset:0;background:var(--roig);transform-origin:0 50%;transform:scaleX(var(--q,0));clip-path:inset(9px 0 0)}
  .peu .salta{padding:12px 0;margin:-12px 0;text-underline-offset:5px;text-decoration-thickness:2px;white-space:nowrap}.peu .baixa{text-decoration:none;padding:12px 0;margin:-12px 0;cursor:pointer}.peu .baixa::after{content:"";display:inline-block;width:8px;height:8px;border-right:2px solid var(--roig);border-bottom:2px solid var(--roig);transform:rotate(45deg);margin:0 0 3px 10px}
  /* La pilota gira davant de les lletres */
  .gira{background:var(--paper);color:#050505}
  .gira .pla{--f:min(23.6vw,39.5vh)}
  .gira .eyebrow{left:clamp(20px,4vw,64px);top:clamp(16px,3.4vh,54px);z-index:2}
  .hero .gira h2{inset:0;margin:0;font-size:var(--f);line-height:1;letter-spacing:-.01em}
  .gira .lin{position:absolute;white-space:nowrap;left:clamp(20px,4vw,64px);bottom:50%}
  .gira .lin:nth-child(2){left:auto;right:clamp(20px,4vw,64px);bottom:auto;top:46.5%;color:var(--roig)}
  .gira i{font-style:normal}.mov .gira i{opacity:.1;transition:opacity .28s}.mov .gira i.enc{opacity:1}
  .hero .gira .lead{right:clamp(20px,4vw,64px);left:auto;bottom:clamp(70px,9vh,92px);z-index:2;text-align:right;color:#050505;font-weight:700;line-height:1.35}
  .gira .fixa{left:24.5%;top:67.5%;height:min(50%,34vw);width:auto;max-width:none;transform:translate(-50%,-50%)}
  .gira .ombra{left:24.5%;top:90%;width:min(32vw,48vh);height:7vh;transform:translate(-50%,-50%);background:radial-gradient(closest-side,rgba(40,22,14,.34),rgba(40,22,14,.12) 55%,transparent)}
  .gira canvas{inset:0;width:100%;height:100%;pointer-events:none;display:none}.mov .gira canvas{display:block}.mov .gira .fixa{display:none}
  /* Equip */
  .equip{background:#0b090a radial-gradient(60% 70% at 60% 55%,#3a0d10,transparent)}
  .tira{display:flex;height:100%;overflow-x:auto;left:0;top:0;width:100%}
  .titol,.fitxa{position:relative;flex:none;height:100%}
  .titol{width:min(92vw,900px);display:flex;flex-direction:column;justify-content:center;padding-left:clamp(20px,4vw,64px)}
  .fitxa{width:clamp(320px,78vh,900px)}
  .fitxa .xifra{position:absolute;left:50%;top:46%;font-family:var(--display);font-size:clamp(300px,84vh,1000px);line-height:.8;color:var(--roig);transform:translate(calc(-50% + var(--n,0px)),-50%);white-space:nowrap}
  .fitxa img{position:absolute;left:50%;bottom:72px;height:calc(92% - 72px);width:auto;max-width:none;transform:translateX(calc(-50% + var(--j,0px)))}
  .fitxa.cuixa img{bottom:-1px;height:88%}
  /* Cada escena (--t = recorregut propi) queda fixa mentre la següent la cobreix */
  .mov .tir,.mov .gira,.mov .equip,.mov .barri,.mov .mon{position:relative;height:calc(var(--t) + 200vh);height:calc(var(--t) + 200svh)}
  .mov .gira,.mov .equip,.mov .barri,.mov .mon{margin-top:-100vh;margin-top:-100svh}
  .mov .mon{height:calc(var(--t) + 100vh);height:calc(var(--t) + 100svh)}
  .tir{--t:8vh}.gira{--t:100vh;z-index:1}.equip{--t:115vh;z-index:2}.barri{--t:90vh;z-index:3}.mon{--t:90vh;z-index:4}
  @media(max-aspect-ratio:1/1){.tir{--t:0vh}.gira{--t:32vh}.equip{--t:50vh}.barri{--t:34vh}.mon{--t:0vh}}
  .mov .tir .pla,.mov .gira .pla,.mov .equip .pla{position:sticky;top:0}
  .mov .tira{overflow:visible;width:max-content;will-change:transform}
  /* Barri */
  .barri{background:var(--paper);color:#050505}
  .barri .pla{height:auto;padding:clamp(90px,12vh,140px) clamp(20px,4vw,64px)}
  .barri .pla>*{position:relative}
  .album{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:28px;align-items:start}
  .album img{display:block;width:100%;height:auto}
  .album figcaption{display:flex;flex-wrap:wrap;gap:0 16px;justify-content:space-between;align-items:center;padding-top:8px}
  .album figcaption b{font-family:var(--display);font-weight:400;font-size:clamp(26px,min(2.6vw,4.4vh),44px);line-height:1.1}
  .album figcaption>*{white-space:nowrap}.album figcaption a{font-size:14px;font-weight:500;color:#5a5552;padding:12px 0}
  .mov .barri .pla{position:sticky;top:0;height:100vh;height:100svh;padding:0 0 62px;display:grid;grid-template:minmax(0,1fr)/minmax(max-content,43fr) minmax(0,57fr)}
  .mov .barri .rotul{padding:0 clamp(24px,3vw,56px) 0 clamp(20px,4vw,64px);display:flex;flex-direction:column;justify-content:center}
  .mov .album{display:block;min-width:0;min-height:0}
  .mov .album figure{position:absolute;inset:0;display:flex;flex-direction:column;background:var(--paper);overflow:hidden;will-change:clip-path}
  .mov .album figure:not(:first-child){clip-path:inset(100% 0 0)}
  .mov .album img{flex:1;min-height:0;object-fit:cover;object-position:50% 40%;will-change:transform}
  .mov .album figcaption{position:relative;flex:none;background:var(--paper);padding:10px clamp(20px,4vw,64px) 6px 0}
  /* Del Clot al món */
  .mon{background:var(--roig);color:#fff}
  .mon .pla{height:auto;padding:clamp(90px,12vh,140px) clamp(20px,4vw,64px);display:grid;grid-template-columns:minmax(0,5fr) minmax(0,7fr);gap:clamp(24px,5vw,90px)}
  .mon .pla>*{position:relative}
  .hero .mon h2 em{color:#050505}
  .mon .eyebrow,.hero .mon p.lead{color:#fff}
  .ciutats{list-style:none;margin:0;padding:0}
  .ciutats li{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:8px 24px;min-height:26vh;border-top:2px solid rgba(255,255,255,.55);padding:14px 0}
  .ciutats .ciutat{font-family:var(--display);font-size:clamp(46px,min(6.6vw,13vh),130px);line-height:.88;text-transform:uppercase}
  .ciutats .km{display:block;font-weight:800;font-size:14px;letter-spacing:.06em;margin-top:8px;font-variant-numeric:tabular-nums}
  .ciutats .logos{display:flex;gap:10px}
  .ciutats .logos span{background:#fff;width:clamp(120px,11.5vw,190px);aspect-ratio:3/2;display:grid;place-items:center;padding:14px}
  .ciutats .logos img{max-width:100%;max-height:100%;object-fit:contain;min-height:0}
  .mov .mon .pla{position:sticky;top:0;height:100vh;height:100svh;padding-block:0;align-items:center;grid-template-rows:100%}
  .mov .mon .rotul{padding-bottom:60px}
  .mov .ciutats{align-self:start;padding-top:24vh;will-change:transform}
  .mov .ciutats li>*{transition:opacity .35s,transform .5s cubic-bezier(.2,.7,.2,1)}
  .mov .ciutats li:not(.ara) .logos{opacity:.55}
  .mov .ciutats li.ara>*{opacity:1;transform:none}
  .peu.clar>div{background:var(--paper)}.peu.fosc>div{background:#0b090a}.peu.roig>div{background:var(--roig)}
  .peu.clar>div{color:#050505}.peu.roig b i,.peu.roig .baixa::after{color:#050505;border-color:#050505}.peu.roig .regla::after{background:#050505}
  @media (max-aspect-ratio:1/1){
    .tir-text{top:112px;bottom:78px;max-width:none;right:20px;display:flex;flex-direction:column}
    .tir-text .eyebrow{letter-spacing:.04em;font-size:14px;line-height:1.35;margin-bottom:0}.tir-text .eyebrow::before{margin-bottom:12px}
    .hero .tir-text .lead{margin:0 0 auto;font-size:15px;max-width:34ch}
    .hero h1,.hero h2{font-size:clamp(60px,min(20vw,11.4vh),150px);margin:10px 0 12px}
    .hero .tir-text .btns{margin-top:16px;gap:10px;flex-wrap:nowrap}
    .tir-text .btn{padding:10px 8px;min-height:52px;font-size:14px;line-height:1.2;letter-spacing:0;flex:1;display:flex;align-items:center;text-align:center;justify-content:center;text-wrap:balance}
    .vel{background:linear-gradient(0deg,rgba(8,6,7,.96) 9%,rgba(8,6,7,.55) 19%,transparent 32%)}
    /* L'aro comença just sota la frase: --fi és on acaba el text */
    .tir{--h:clamp(56px,min(20vw,9.7vh),150px);--fi:calc(112px + 104px + var(--h)*2.68);--a:calc((95svh - var(--fi) - 16px)/.895)}
    .hero .tir h1{font-size:var(--h)}
    .camera>*{inset:calc(95svh - var(--a)) 0 auto;height:var(--a)}.camera img,.camera video{object-position:72% 0;-webkit-mask:linear-gradient(transparent,#0005 7%,#000 20%,#000 78%,transparent);mask:linear-gradient(transparent,#0005 7%,#000 20%,#000 78%,transparent)}
    .camera img{height:100%;inset:0}
    .gira .pla{--f:min(38.5vw,17vh)}.gira .eyebrow{top:clamp(26px,5vh,54px)}
    .hero .gira h2{inset:calc(clamp(26px,5vh,54px) + 42px) 20px auto;line-height:.86}.gira .lin,.gira .lin:nth-child(2){position:static;display:block}.gira .mot{display:block}
    .hero .gira .lead{bottom:auto;top:clamp(22px,4.6vh,50px);right:20px;max-width:23ch;font-size:14px;text-wrap:balance}.gira .fixa{top:70.5%;left:50%;height:auto;width:min(86vw,43vh)}.gira .ombra{left:50%;top:88%;width:min(62vw,40vh);height:4vh}
    .titol{width:80vw}.mov .titol{width:96vw;margin-right:15vw}
    .fitxa{width:min(104vw,60vh)}.fitxa .xifra{font-size:min(112vw,70vh)}.fitxa img{height:auto;max-height:80%;max-width:94vw;bottom:76px}.fitxa.cuixa img{bottom:-1px;max-height:none;height:min(82%,190vw);max-width:none}
    .peu .regla,.peu .nom{display:none}.peu>div{justify-content:space-between;letter-spacing:.03em;white-space:nowrap}
    .hero .equip h2,.hero .barri h2,.hero .mon h2{font-size:min(19vw,11.4vh)}
    .mon .pla,.mov .mon .pla{grid-template-columns:minmax(0,1fr);grid-template-rows:auto auto;align-content:start}
    .mov .mon .rotul{padding:28px 0 14px;background:var(--roig);z-index:2}
    .mov .barri .pla{grid-template:auto minmax(0,1fr)/minmax(0,1fr)}
    .mov .barri .rotul{display:block;padding:28px 20px clamp(10px,1.8vh,26px)}
    .mov .album figcaption{padding:8px 20px 4px}
    .mon .lead{display:none}
    /* En vertical, les sis ciutats caben en una sola pantalla: sense recorregut ni buits */
    .mov .ciutats{--quieta:1;padding:0 0 62px;align-self:stretch;display:flex;flex-direction:column}
    .mov .mon .pla{grid-template-rows:auto minmax(0,1fr);gap:0}
    .ciutats li{flex:1;min-height:0;padding:4px 0;gap:4px 12px}.mov .ciutats li>*,.mov .ciutats li:not(.ara) .logos{opacity:1;transform:none}
    .ciutats .ciutat{font-size:min(8.8vw,5.6vh);line-height:1;white-space:nowrap}.ciutats .km{margin-top:0;line-height:1.2}
    .ciutats .logos{gap:6px}.ciutats .logos span{width:min(17vw,11vh);padding:5px}
  }
  @media (max-width:1400px) and (min-aspect-ratio:1/1){.hero .tir-text .btns{gap:10px;flex-wrap:nowrap}.tir-text .btn{padding:14px 16px;font-size:14px;letter-spacing:0;white-space:nowrap}.hero .tir-text .lead{max-width:min(31vw,430px)}}
  @media (max-height:520px) and (min-aspect-ratio:1/1){.camera>*{inset:0 -14% 0 14%}.camera img,.camera video{-webkit-mask:linear-gradient(90deg,transparent,#000 22%);mask:linear-gradient(90deg,transparent,#000 22%)}.camera img{inset:0}}
  @media (max-height:700px) and (max-aspect-ratio:1/1){.hero .tir .lead{display:none}.hero .tir-text .btns{margin-top:auto}.tir{--fi:calc(112px + 52px + var(--h)*2.68)}}
  /* Tauleta vertical */
  @media (min-width:700px) and (max-aspect-ratio:1/1){
    .tir-text{top:132px;bottom:104px;left:40px;right:40px}.tir{--h:min(20vw,9.2vh);--fi:calc(132px + 126px + var(--h)*2.68)}html[lang^=zh] .tir{--fi:calc(132px + 144px + var(--h)*2.68)}
    .casa header .wrap{padding-inline:40px}
    .tir-text .eyebrow{font-size:14px}.hero .tir-text .lead{font-size:20px}
    .tir-text .btn{font-size:15px;padding:20px 12px;max-width:320px}
    .ciutats .km{font-size:17px}.ciutats .logos span{width:min(19vw,13vh);padding:12px}
  }
  @media (max-height:520px) and (min-aspect-ratio:1/1){
    .pla{min-height:0}.casa header img{height:44px;width:auto}
    .tir-text{bottom:66px}.tir-text .eyebrow,.tir-text .lead,.mon .lead{display:none}
    .hero h1{font-size:19vh;margin:0 0 10px}.hero .tir-text .btns{margin-top:0;flex-wrap:nowrap}.tir-text .btn{padding:11px 14px;font-size:14px;letter-spacing:0;white-space:nowrap}
    .hero h2{font-size:min(8vw,20vh)}
  }
  .btns{display:flex;gap:14px;flex-wrap:wrap;margin-top:36px;position:relative}
  .btn{display:inline-block;padding:16px 28px;font-weight:800;font-size:14px;letter-spacing:1.5px;text-transform:uppercase;text-decoration:none;border:2px solid var(--roig)}
  .btn.primary{background:var(--roig);color:var(--blanc)}
  .btn.ghost{color:var(--negre);border-color:var(--negre)}
  section{padding:88px 0}
  section.paper{background:var(--paper)}
  section.hero,.hero section{padding:0}
  section.vincles{padding-top:0;display:flow-root}
  .head{margin-bottom:48px}
  .head h2{font-size:clamp(44px,6vw,76px);margin-top:10px}
  .hero h1{margin-top:calc(8px + .13em)}
  @media(orientation:portrait) and (max-height:600px){.hero .tir-text .lead{display:none}.hero .tir-text .btns{margin-top:auto}.hero h1,:lang(zh) .hero h1{font-size:min(16vw,8.2vh);margin-top:10px}.hero .tir-text .eyebrow{font-size:12px;letter-spacing:0;white-space:nowrap}}
  @media(max-height:520px) and (min-aspect-ratio:1/1){:lang(zh) .hero h1{font-size:17vh}}
  @media(max-aspect-ratio:1/1){:lang(ca) .gira .pla{--f:min(38.5vw,15.6vh)}:lang(ca) .hero .gira h2{line-height:.97}}
  @media(max-width:350px){.hero .gira .lead{max-width:16ch;font-size:13px}}
  @media(max-aspect-ratio:1/1) and (max-height:620px){.ciutats li{padding:1px 0}.ciutats .ciutat{font-size:4.6vh}.ciutats .km{font-size:12px;line-height:1.05}.ciutats .logos span{width:9.5vh;padding:4px}}
  @media(max-height:520px) and (min-aspect-ratio:1/1){.gira .pla{--f:min(25.4vw,40vh)}.gira .eyebrow,.hero .gira .lead{display:none}}
  :lang(zh) .hero .gira h2{font-size:min(24vw,30vh);line-height:1.06}:lang(zh) .gira .lin:first-child{bottom:54.5%}
  @media(max-aspect-ratio:1/1){:lang(zh) .hero .gira h2{font-size:min(29vw,17vh)}}
  :lang(zh) .hero h1{font-size:clamp(44px,min(8vw,13vh,(100vh - 430px)/3.2),140px);margin-top:12px}
  :lang(zh) .hero h1,:lang(zh) .hero h2{line-height:1.06}:lang(zh) .hero h2{font-size:clamp(44px,min(7.4vw,14vh),150px);white-space:nowrap}
  @media(orientation:portrait){:lang(zh) .hero h1{font-size:clamp(48px,min(16vw,9.2vh),124px)}:lang(zh) .hero .equip h2,:lang(zh) .hero .barri h2,:lang(zh) .hero .mon h2{font-size:min(15.5vw,9.3vh)}}
  .renov{display:grid;grid-template-columns:minmax(0,360px) 1fr;gap:48px;align-items:center}
  .renov video{width:100%;max-width:360px;aspect-ratio:9/16;background:var(--negre);display:block}
  .renov h2{font-size:clamp(44px,6vw,76px);margin:10px 0 16px}
  .renov p{font-size:16px;max-width:520px;color:#2a2a2e}
  @media (max-width:800px){.renov{grid-template-columns:1fr}}
  /* Cercador de marques: cada marca és una rajola */
  .ocult{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
  .filtres{display:none}
  .js .filtres{display:grid;gap:20px;margin-bottom:28px}
  .camp label{display:block;font-weight:600;font-size:15px;color:var(--gris)}
  .camp input{-webkit-appearance:none;appearance:none;display:block;width:100%;font-family:var(--display);font-weight:400;font-size:clamp(32px,5vw,56px);line-height:1.1;letter-spacing:.5px;
    color:var(--negre);background:none;border:0;border-bottom:3px solid var(--negre);border-radius:0;padding:8px 0;caret-color:var(--roig);outline:0;transition:border-color .16s ease-out}
  .camp input::placeholder{color:#85888f;opacity:1}
  .camp input:focus{border-color:var(--roig)}
  .camp input::-webkit-search-cancel-button{-webkit-appearance:none;appearance:none;width:36px;height:36px;cursor:pointer;
    background:linear-gradient(45deg,transparent 46%,var(--negre) 46% 54%,transparent 54%),linear-gradient(-45deg,transparent 46%,var(--negre) 46% 54%,transparent 54%);background-size:22px 22px;background-position:center;background-repeat:no-repeat}
  .xips{display:flex;flex-wrap:wrap;gap:8px}
  .xip{font:600 14px/1.15 var(--text);padding:12px 11px;min-height:44px;border:1px solid #cfcfc9;border-radius:0;background:var(--blanc);color:var(--negre);cursor:pointer;touch-action:manipulation;
    transition:transform .12s ease-out,background-color .16s ease-out,border-color .16s ease-out,color .16s ease-out}
  .xip[aria-pressed=true]{background:var(--roig);border-color:var(--roig);color:var(--blanc)}
  .xip:disabled{color:#8d9097;background:none;border-style:dashed;cursor:default}
  .consell{display:flex;flex-wrap:wrap;align-items:center;gap:10px 14px;margin:-6px 0 26px;padding-left:16px;border-left:4px solid var(--roig);font-weight:600;font-size:16px}.consell[hidden]{display:none}
  .tipus .xip[aria-pressed=true]{background:var(--negre);border-color:var(--negre)}
  .xip:active,.btn:active{transform:scale(.97)}
  .btn{transition:transform .12s ease-out}
  @media (hover:hover){.xip:hover{border-color:var(--negre)}}
  :focus-visible{outline:3px solid var(--roig);outline-offset:3px}
  .camp input:focus-visible{outline:0}
  .barra{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px}
  .recompte{display:flex;align-items:center;gap:8px;font-weight:600;font-size:14px}
  .marcador{display:flex;gap:3px;perspective:240px;font-family:var(--display);font-size:30px;line-height:1}
  .marcador i{font-style:normal;min-width:1ch;text-align:center;padding:6px 5px 3px;color:var(--blanc);font-variant-numeric:tabular-nums;
    background:linear-gradient(#232327 0 49%,#000 49% 51%,var(--negre) 51%)}
  .fitxes{list-style:none;position:relative;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:22px 12px}
  .fitxes li{min-width:0;perspective:700px;font-size:14px;line-height:1.3}
  .fitxes li[hidden]{display:none}
  .fitxes a{display:block;color:inherit;text-decoration:none}
  .fitxes b{display:block;margin-top:14px;font-weight:800;overflow-wrap:break-word}
  .sector{display:block;margin-top:3px;font-size:14px;overflow-wrap:break-word;hyphens:auto;color:var(--gris)}
  .veure{display:inline-block;margin-top:5px;font-weight:800;font-size:14px;border-bottom:2px solid var(--roig)}
  .fora::after{content:"";display:inline-block;width:6px;height:6px;margin:0 1px 2px 6px;border-top:2px solid var(--roig);border-right:2px solid var(--roig)}
  .rajola{position:relative;display:flex;align-items:center;justify-content:center;aspect-ratio:5/4;padding:12px;background:var(--blanc);transform-style:preserve-3d;transform-origin:50% 100%;
    box-shadow:0 1px #dcd9d1,0 2px #d6d3ca,0 3px #d0cdc4,0 4px #cac7bd,0 18px 20px -12px rgba(16,14,10,.34);transition:transform .22s cubic-bezier(.2,.7,.3,1)}
  .rajola::before{content:"";position:absolute;left:0;right:0;bottom:100%;height:26px;background:#dedbd3;transform-origin:50% 100%;transform:rotateX(90deg)}
  .rajola img{max-width:100%;max-height:100%;width:auto;height:auto;object-fit:contain}
  .dk .rajola{background:var(--negre);box-shadow:0 1px #26262a,0 2px #1e1e22,0 3px #17171a,0 4px #101013,0 18px 20px -12px rgba(16,14,10,.44)}
  .dk .rajola::before{background:#2b2b30}
  .fitxes a:active .rajola{transform:scale(.97)}
  .fantasma{position:absolute;pointer-events:none;z-index:-1}
  .buit{padding:24px 0 8px}
  .buit p{font-weight:600;font-size:18px;margin-bottom:18px}
  .buit .btn{background:none;font-family:var(--text);cursor:pointer;border-radius:0}
  @media (min-width:640px){.js .filtres{gap:24px;margin-bottom:32px}.xip{font-size:14px;padding:13px}.recompte{font-size:17px;gap:12px}.marcador{font-size:44px}.marcador i{padding:7px 7px 3px}
    .fitxes{grid-template-columns:repeat(4,minmax(0,1fr));gap:30px 18px}.fitxes li{font-size:15px}.rajola{padding:18px}}
  @media (min-width:960px){.xip{padding:13px 10px}.fitxes{grid-template-columns:repeat(6,minmax(0,1fr))}}
  @media (prefers-reduced-motion:no-preference){
    @media (hover:hover){.fitxes li:hover .rajola{transform:rotateX(-15deg)}.fitxes a:active .rajola{transform:rotateX(-15deg) scale(.97)}}
    /* Les fitxes s'aixequen quan entren a la pantalla */
    @supports (animation-timeline:view()){
      .rajola{animation:aixeca linear both;animation-timeline:view();animation-range:entry 0% cover 24%}
      .fitxes li:nth-child(3n+2) .rajola{animation-range:entry 12% cover 27%}
      .fitxes li:nth-child(3n) .rajola{animation-range:entry 24% cover 30%}
    }
  }
  @keyframes aixeca{from{rotate:x 70deg}to{rotate:x 0deg}}
  @media (prefers-reduced-motion:reduce){html.llest{scroll-behavior:auto}*{transition:none!important}}
  /* Meitat de baix: mateixa graella, mida de lletra i fotos que la portada */
  .casa main .wrap,.casa footer .wrap{max-width:1840px;padding-inline:clamp(20px,4vw,64px)}
  .casa main>section{padding-block:clamp(72px,9vw,150px)}.casa main>.hero{padding:0}.casa main>.vincles{padding-top:0}
  .casa .head{margin-bottom:clamp(32px,4vw,64px)}
  .casa .head h2,.renov h2{font-size:clamp(56px,8.4vw,168px);line-height:.86}
  :lang(zh) .casa .head h2,.casa:lang(zh) .head h2{font-size:clamp(40px,5.6vw,104px);line-height:1.1}
  .casa main>section:not(.hero) .eyebrow::before{content:"";display:block;width:56px;height:4px;background:var(--roig);margin-bottom:16px}
  .vincles h2,.familia h2,.dubtes h2,.quote blockquote,main>.paper h2{line-height:1!important}
  :lang(zh) .vincles h2,:lang(zh) .familia h2,:lang(zh) .dubtes h2,:lang(zh) .quote blockquote{line-height:1.15!important}
  .casa main>section:not(.hero) .eyebrow{margin-bottom:clamp(12px,1.2vw,22px)}
  .groups{display:grid;grid-template-columns:1fr 1fr;gap:clamp(12px,1.4vw,24px)}
  .card{background:var(--blanc);display:flex;flex-direction:column}
  .card.dark{background:#0b090a;color:var(--blanc)}
  .cos{position:relative;overflow:hidden}
  .card .cos{height:clamp(400px,46vw,860px)}
  .card.dark .cos{background:radial-gradient(70% 70% at 55% 60%,#4a0f13,transparent)}
  .num{position:absolute;left:50%;top:54%;transform:translate(-50%,-50%);font-family:var(--display);font-size:clamp(400px,47vw,880px);line-height:.8;color:var(--roig);font-variant-numeric:tabular-nums}
  .cos img{position:absolute;left:50%;top:7%;height:122%;width:auto;max-width:none;transform:translateX(-50%)}
  .peu-card{position:relative;padding:clamp(22px,2.4vw,44px);border-top:4px solid var(--roig);display:grid;grid-template-columns:auto minmax(0,460px);justify-content:space-between;gap:12px 40px;flex:1}
  .card h3{font-size:clamp(38px,3.6vw,68px)}
  .card p{font-size:clamp(15px,1.1vw,18px)}
  .subt,.xarxes h3{font-size:clamp(32px,3vw,52px)}.subt{margin:clamp(64px,7vw,120px) 0 20px}
  .pagines{list-style:none;border-top:2px solid var(--negre)}
  .pagines li{border-bottom:1px solid #c9c9c4}
  .pagines a{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,.5fr) 168px;align-items:center;gap:20px;padding:14px 0;text-decoration:none;position:relative;isolation:isolate;transition:color .2s ease-out,padding .25s cubic-bezier(.2,.7,.3,1)}
  .pagines a::before{content:"";position:absolute;inset:0 calc(-1*clamp(20px,4vw,64px));background:var(--roig);z-index:-1;transform:scaleY(0);transform-origin:50% 100%;transition:transform .25s cubic-bezier(.2,.7,.3,1)}
  .pagines .nom{font-family:var(--display);font-size:clamp(34px,5.4vw,104px);line-height:.95}
  .pagines small{font-size:15px;font-weight:600}
  .logo-p{grid-column:3;height:104px;background:var(--blanc);display:flex;align-items:center;justify-content:center;padding:16px}.logo-p.dk{background:var(--negre)}
  .logo-p img{max-height:100%;width:auto;height:auto;object-fit:contain}
  @media(hover:hover){.pagines a:hover{color:#fff;padding-left:18px}.pagines a:hover::before{transform:none}}
  .ybc{margin-top:clamp(64px,7vw,120px);display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.7fr);gap:clamp(24px,4vw,72px);align-items:end}
  .ybc h3{font-size:clamp(52px,6vw,116px);line-height:.88;margin:0 0 18px}
  .ybc p{max-width:480px}.ybc .btns{margin:26px 0 18px;gap:12px}.ybc .note{font-size:14px;color:#5b5f66}
  .ybc-grid{list-style:none;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:clamp(8px,1vw,18px)}
  .ybc-grid a{display:block;text-decoration:none;font-size:14px;line-height:1.35}
  .ybc-grid img{width:100%;aspect-ratio:3/4;object-fit:cover;margin-bottom:10px}
  .ybc-grid b{display:block;color:#c8151b;margin-top:2px}
  .xarxes{margin-top:clamp(56px,6vw,100px);display:flex;flex-wrap:wrap;align-items:baseline;gap:14px 40px}
  .socials{list-style:none;display:flex;flex-wrap:wrap;gap:4px 32px}
  .socials a{display:inline-block;padding:10px 0;font-weight:700;text-decoration-color:var(--roig);text-decoration-thickness:2px;text-underline-offset:5px}
  .familia{position:relative;overflow:hidden;background:#0b090a;color:#fff;padding-bottom:0!important}
  .familia .fons{position:absolute;object-position:50% 50%}
  .familia .wrap{position:relative;display:grid;grid-template-columns:minmax(0,1.05fr) minmax(0,1fr);column-gap:4vw}
  .familia .cos{grid-column:2;grid-row:1/3;overflow:visible;min-height:clamp(560px,58vw,1100px)}
  .familia .cos img{top:auto;bottom:-16%;height:112%}
  .familia .head{position:relative;z-index:1}
  .perks{padding-bottom:clamp(64px,7vw,120px);align-self:end}
  .perk{display:grid;grid-template-columns:minmax(0,.8fr) minmax(0,1fr);gap:8px 28px;align-items:baseline;padding:22px 0;border-top:1px solid rgba(255,255,255,.34)}
  .perk h3{font-size:clamp(34px,3.2vw,60px)}.perk h3 a{display:inline-block;padding:4px 0;text-decoration-color:var(--roig);text-decoration-thickness:3px;text-underline-offset:.12em}
  .perk p{font-size:clamp(15px,1.1vw,18px);color:#e8e4e0}
  /* On som: el mapa del Clot amb la xinxeta clavada a La Nau */
  .casa main>.onsom{background:var(--paper);padding-bottom:0}
  .onsom .cap{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);gap:24px 4vw;align-items:end;padding-bottom:clamp(32px,4vw,64px)}
  .onsom h2{font-size:clamp(64px,8vw,150px);line-height:.88;margin-top:12px}
  .onsom address{font-style:normal;font-weight:800;font-size:clamp(18px,1.6vw,24px);line-height:1.35}.onsom address span{white-space:nowrap}
  .onsom .cap p:not(.eyebrow){font-size:17px;margin-top:6px}.onsom .btn{margin-top:22px}
  .onsom figure{margin:0}.onsom .mapa{position:relative;overflow:hidden}.onsom .mapa a{display:block}
  .onsom video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:80% 60%;pointer-events:none}
  .onsom .rep{position:absolute;right:clamp(12px,2vw,28px);bottom:clamp(12px,2vw,28px);min-height:44px;padding:10px 18px;border:0;border-radius:0;background:var(--blanc);color:var(--negre);font:800 14px/1.2 var(--text);cursor:pointer;touch-action:manipulation}
  .onsom .rep:active{transform:scale(.97)}.onsom .rep:focus-visible{outline:3px solid var(--negre);outline-offset:3px}
  .onsom img{display:block;width:100%;height:auto;aspect-ratio:20/11;max-height:88vh;object-fit:cover;object-position:80% 60%}
  .onsom figcaption{font-size:14px;line-height:1.45;color:#55585e;padding:10px clamp(20px,4vw,64px) 14px}
  @media(max-width:800px){.onsom .cap{grid-template-columns:1fr}.onsom img{aspect-ratio:1;max-height:none}.onsom .btn{display:block;text-align:center}}
  .dubtes{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.15fr);gap:4vw}
  .casa .dubtes .head h2{font-size:clamp(52px,5.8vw,120px);line-height:.88}
  :lang(zh) .casa .dubtes .head h2,.casa:lang(zh) .dubtes .head h2{font-size:clamp(36px,3.8vw,72px);line-height:1.15}
  .faq{border-top:2px solid var(--negre);align-self:start}
  .faq details{border-bottom:1px solid #c9c9c4}
  .faq summary{font-weight:700;font-size:clamp(17px,1.35vw,23px);line-height:1.35;cursor:pointer;list-style:none;padding:22px 52px 22px 0;position:relative}
  .faq summary::-webkit-details-marker{display:none}
  .faq summary::before,.faq summary::after{content:"";position:absolute;right:6px;top:50%;width:20px;height:3px;margin-top:-1px;background:var(--roig);transition:transform .2s ease-out}
  .faq summary::after{transform:rotate(90deg)}.faq [open] summary::after{transform:none}
  .faq p{font-size:clamp(16px,1.1vw,18px);color:#2a2a2e;max-width:65ch;padding:0 52px 26px 0}
  .quote{color:#fff;background:#0b090a;padding:0 0 clamp(28px,3vw,52px)!important}
  .quote .foto{overflow:hidden;height:min(62vh,820px)}
  .quote .foto img{display:block;width:100%;height:100%;object-fit:cover;object-position:50% 50%}
  .quote .wrap{padding-top:clamp(28px,4vw,64px)}
  .quote blockquote{font-family:var(--display);font-size:clamp(58px,10vw,200px);line-height:.86;max-width:9.6em;text-wrap:balance}
  :lang(zh) .quote blockquote{font-weight:800;font-size:clamp(38px,6vw,110px);line-height:1.15}
  .credit{margin-top:26px;font-size:14px}.credit a{display:inline-block;padding:12px 0}
  .contact{background:var(--roig);color:#fff}
  .casa main>.contact .eyebrow::before{background:var(--negre)}
  .contact h2{font-size:clamp(56px,20.5vw,440px);line-height:.8;margin:.06em 0 .12em -.02em}
  :lang(zh) .contact h2{font-size:clamp(80px,16vw,320px);line-height:1}
  .contact .fila{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:end;gap:28px 48px}
  .contact p:not(.eyebrow){max-width:440px;font-size:clamp(17px,1.3vw,21px);font-weight:600}
  .contact .mail{font-family:var(--display);font-size:clamp(28px,4.4vw,84px);line-height:1;color:#fff;text-decoration:none;border-bottom:4px solid var(--negre);overflow-wrap:anywhere;min-height:44px;padding-top:10px;transition:color .16s ease-out}
  .vies{display:flex;flex-direction:column;align-items:flex-start;gap:22px}
  .btn.wa{display:inline-flex;align-items:center;gap:12px;min-height:56px;background:#25D366;border-color:#25D366;color:#050505;letter-spacing:.5px}
  .faq p a{font-weight:700;text-decoration-color:var(--roig);text-decoration-thickness:2px;text-underline-offset:4px;display:inline-block;padding:10px 0;margin:-10px 0}
  footer nav{display:flex;flex-wrap:wrap;gap:0 24px;margin:-12px 0}footer nav a{display:inline-flex;align-items:center;min-height:44px;color:#fff;text-underline-offset:4px}
  @media(hover:hover){.contact .mail:hover{color:var(--negre)}}
  .contact :focus-visible,.quote :focus-visible,.familia :focus-visible{outline-color:#fff}
  footer{background:#0b090a;color:#cfcac6;font-size:14px;padding:28px 0}
  footer .wrap{display:flex;justify-content:space-between;flex-wrap:wrap;align-items:center;gap:12px 24px}
  @media(min-width:1200px){.fitxes{grid-template-columns:repeat(8,minmax(0,1fr))}}
  @media(max-width:1000px){.peu-card{grid-template-columns:1fr}.ybc{grid-template-columns:1fr}.perk{grid-template-columns:1fr}}
  @media(max-width:800px){
    .groups,.dubtes{grid-template-columns:1fr}
    .card .cos{height:112vw;max-height:680px}.num{font-size:min(108vw,660px)}
    .pagines a{grid-template-columns:minmax(0,1fr) 104px;gap:2px 14px}.pagines .nom{align-self:end}.pagines small{grid-row:2;align-self:start;font-size:14px}.logo-p{grid-column:2;grid-row:1/3;height:80px;padding:10px}
    .familia .wrap{grid-template-columns:1fr}.familia .cos{grid-column:1;grid-row:auto;min-height:118vw}.familia .cos img{height:116%}.perks{padding-bottom:36px}
    .ybc-grid{grid-template-columns:1fr 1fr;gap:20px 12px}
    @media(max-width:359px){.baixa{display:none}}
    .quote .foto{height:52vh}
  }
  /* Xifra i jugador es creuen amb el scroll, com a l'escena de l'equip */
  @media (prefers-reduced-motion:no-preference){@supports (animation-timeline:view()){
    .num,.card .cos img,.quote .foto img,.familia .cos img{animation:creua linear both;animation-timeline:view()}
    .num{--a:-9%;--b:9%}.card .cos img{--a:5%;--b:-5%}.familia .cos img{--a:14%;--b:-8%}
    .quote .foto img{animation-name:avall}
  }}
  @keyframes creua{from{translate:var(--a)}to{translate:var(--b)}}
  @keyframes avall{from{scale:1.12}to{scale:1}}
"""


# Abans de pintar res: .js mostra els filtres i .mov activa les escenes amb el scroll.
JS_INICI = """(function(d,c){d.className="js"+(matchMedia("(prefers-reduced-motion:reduce)").matches||c&&c.saveData||!window.createImageBitmap?"":" mov")})(document.documentElement,navigator.connection)"""

# Les lletres xineses pesen molt: només les demana la pàgina en xinès, sense aturar-la.
LLETRA_ZH = """<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Noto+Sans+SC:wght@400;700;900&display=swap" rel="stylesheet" media="print" onload="this.media='all'">
"""

# Les pàgines internes s'obren a l'instant: el navegador les prepara quan s'hi acosta el punter o el dit.
REGLES = json.dumps({"prefetch": [{"where": {"and": [{"href_matches": "/*"}, {"not": {"href_matches": "/assets/*"}}]}, "eagerness": "moderate"}]})


def marques_sector(lang):
    """[(sector, [marques])] amb les dades de FITXES."""
    noms = list(dict.fromkeys(m[0] for m in PARTNERS + MARQUES))
    return [(v[lang], [n for n in noms if k in FITXES.get(n, ("", ""))[0].split()]) for k, v in SECTORS.items()]


FAQ_MES = {
    "ca": [("On és el CB Grup Barna?", "El CB Grup Barna és un club de bàsquet del Clot i Sant Martí, a Barcelona, fundat el 1965. La pista és La Nau del Clot: Carrer de la Llacuna, 172, 08018 Barcelona, a uns 6 minuts a peu del metro Clot (L1 i L2)."),
           ("De quins sectors són les marques que acompanyen el club?", "Hi ha marques d'aquests sectors: {s}. Al cercador d'aquesta pàgina es poden filtrar per sector."),
           ("Com trobo una marca concreta?", "Escriu al cercador el nom, el sector o el servei que busques, per exemple «dentista» o «òptica», i la llista es filtra a l'instant."),
           ("Què és barnapartners.eu?", "La web de partners i col·laboradors del CB Grup Barna, club de bàsquet del Clot i Sant Martí, a Barcelona. Reuneix {n} marques amb un cercador per nom, sector o servei. Cada partner té la seva pàgina, amb preguntes freqüents i un formulari de consulta."),
           ("Com pot una empresa patrocinar un club de bàsquet a Barcelona?", "Al CB Grup Barna hi ha dues vies: ser partner, amb una aportació econòmica, o ser col·laborador, amb productes, serveis, descomptes o premis. El primer pas és escriure a voluntaris@cbgrupbarna.info o al WhatsApp 698 425 153 i explicar què fa l'empresa."),
           ("Un comerç petit del Clot o Sant Martí pot col·laborar sense posar-hi diners?", "Sí. Com a col·laborador hi aporta productes, serveis, descomptes, entrades o premis per a sortejos. Les condicions s'acorden amb el club al WhatsApp 698 425 153."),
           ("Cal ser soci del club per tenir descompte?", "Depèn de la marca. Your Beauty Corner l'ofereix als socis. A la Clínica Dental Bac de Roda n'hi ha prou de seguir el CB Grup Barna a Instagram i ensenyar el perfil a la recepció. A Aquamiga val el nom del jugador i el seu equip, o seguir @cbgrupbarna."),
           ("Quin torneig 3x3 organitza el CB Grup Barna a Westfield Glòries?", "Un torneig de bàsquet 3x3 al centre comercial Westfield Glòries, a l'avinguda Diagonal, 208. La quarta edició va ser el 6 i 7 de juny de 2026. Per a les pròximes dates, escriu al club al WhatsApp 698 425 153."),
           ("Quins comerços del barri donen suport al CB Grup Barna?", "Entre els partners hi ha Your Beauty Corner, la Clínica Dental Bac de Roda, Nova Farmàcia Clot, Melosa, Loteria Clot, Armand Òptics, Today School, Eix Clot i Sant Martí Eix Comercial. La llista completa és al cercador d'aquesta pàgina.")],
    "es": [("¿Dónde está el CB Grup Barna?", "El CB Grup Barna es un club de baloncesto del Clot y Sant Martí, en Barcelona, fundado en 1965. La pista es La Nau del Clot: Carrer de la Llacuna, 172, 08018 Barcelona, a unos 6 minutos a pie del metro Clot (L1 y L2)."),
           ("¿De qué sectores son las marcas que acompañan al club?", "Hay marcas de estos sectores: {s}. En el buscador de esta página se pueden filtrar por sector."),
           ("¿Cómo encuentro una marca concreta?", "Escribe en el buscador el nombre, el sector o el servicio que buscas, por ejemplo «dentista» u «óptica», y la lista se filtra al instante."),
           ("¿Qué es barnapartners.eu?", "La web de partners y colaboradores del CB Grup Barna, club de baloncesto del Clot y Sant Martí, en Barcelona. Reúne {n} marcas con un buscador por nombre, sector o servicio. Cada partner tiene su página, con preguntas frecuentes y un formulario de consulta."),
           ("¿Cómo puede una empresa patrocinar un club de baloncesto en Barcelona?", "En el CB Grup Barna hay dos vías: ser partner, con una aportación económica, o ser colaborador, con productos, servicios, descuentos o premios. El primer paso es escribir a voluntaris@cbgrupbarna.info o al WhatsApp 698 425 153 y explicar qué hace la empresa."),
           ("¿Puede un comercio pequeño del Clot o Sant Martí colaborar sin poner dinero?", "Sí. Como colaborador aporta productos, servicios, descuentos, entradas o premios para sorteos. Las condiciones se acuerdan con el club en el WhatsApp 698 425 153."),
           ("¿Hace falta ser socio del club para tener descuento?", "Depende de la marca. Your Beauty Corner lo ofrece a los socios. En la Clínica Dental Bac de Roda basta con seguir al CB Grup Barna en Instagram y enseñar el perfil en recepción. En Aquamiga vale el nombre del jugador y su equipo, o seguir a @cbgrupbarna."),
           ("¿Qué torneo 3x3 organiza el CB Grup Barna en Westfield Glòries?", "Un torneo de baloncesto 3x3 en el centro comercial Westfield Glòries, en la avenida Diagonal, 208. La cuarta edición fue el 6 y 7 de junio de 2026. Para las próximas fechas, escribe al club en el WhatsApp 698 425 153."),
           ("¿Qué comercios del barrio apoyan al CB Grup Barna?", "Entre los partners están Your Beauty Corner, la Clínica Dental Bac de Roda, Nova Farmàcia Clot, Melosa, Loteria Clot, Armand Òptics, Today School, Eix Clot y Sant Martí Eix Comercial. La lista completa está en el buscador de esta página.")],
    "en": [("Where is CB Grup Barna?", "CB Grup Barna is a basketball club from El Clot and Sant Martí, in Barcelona, founded in 1965. The home court is La Nau del Clot: Carrer de la Llacuna, 172, 08018 Barcelona, about a 6-minute walk from Clot metro station (L1 and L2)."),
           ("Which sectors do the club's brands come from?", "The brands come from these sectors: {s}. You can filter them by sector in the search on this page."),
           ("How do I find a particular brand?", "Type the name, sector or service you need in the search box, for example “dentist” or “optician”, and the list filters instantly."),
           ("What is barnapartners.eu?", "The partners and collaborators website of CB Grup Barna, a basketball club from El Clot and Sant Martí in Barcelona. It brings together {n} brands with a search by name, sector or service. Each partner has its own page, with frequently asked questions and an enquiry form."),
           ("How can a company sponsor a basketball club in Barcelona?", "CB Grup Barna offers two ways: as a partner, with a financial contribution, or as a collaborator, with products, services, discounts or prizes. Start by writing to voluntaris@cbgrupbarna.info or by WhatsApp to +34 698 425 153 and tell us what your company does."),
           ("Can a small shop in El Clot or Sant Martí collaborate without paying?", "Yes. As a collaborator it provides products, services, discounts, tickets or raffle prizes. Terms are agreed with the club by WhatsApp on +34 698 425 153."),
           ("Do I have to be a club member to get a discount?", "It depends on the brand. Your Beauty Corner offers it to members. At Clínica Dental Bac de Roda you only need to follow CB Grup Barna on Instagram and show your profile at reception. At Aquamiga, give the player's name and team, or follow @cbgrupbarna."),
           ("Which 3x3 tournament does CB Grup Barna run at Westfield Glòries?", "A 3x3 basketball tournament at the Westfield Glòries shopping centre, Avinguda Diagonal, 208. The fourth edition was on 6 and 7 June 2026. For upcoming dates, message the club on WhatsApp at +34 698 425 153."),
           ("Which local shops support CB Grup Barna?", "Partners include Your Beauty Corner, Clínica Dental Bac de Roda, Nova Farmàcia Clot, Melosa, Loteria Clot, Armand Òptics, Today School, Eix Clot and Sant Martí Eix Comercial. The full list is in the search on this page.")],
    "zh": [("CB Grup Barna 在哪里？", "CB Grup Barna 是巴塞罗那 El Clot 和 Sant Martí 的篮球俱乐部，成立于 1965 年。主场是 La Nau del Clot：Carrer de la Llacuna, 172, 08018 Barcelona，从地铁 Clot 站（L1、L2）步行约 6 分钟。"),
           ("支持俱乐部的品牌来自哪些行业？", "品牌涵盖{s}。可在本页的搜索工具中按行业筛选。"),
           ("如何找到某个品牌？", "在搜索框中输入名称、行业或服务，列表会立即筛选。"),
           ("barnapartners.eu 是什么？", "这是巴塞罗那 El Clot 和 Sant Martí 篮球俱乐部 CB Grup Barna 的合作伙伴与合作方网站，汇集 {n} 个品牌，可按名称、行业或服务搜索。每家合作伙伴都有自己的页面，包含常见问题和咨询表单。"),
           ("企业如何赞助巴塞罗那的篮球俱乐部？", "CB Grup Barna 有两种方式：以资金支持成为合作伙伴，或以产品、服务、折扣或奖品成为合作方。请先发邮件至 voluntaris@cbgrupbarna.info，或通过 WhatsApp +34 698 425 153 介绍你的企业。"),
           ("El Clot 或 Sant Martí 的小商店可以不出资参与合作吗？", "可以。合作方提供产品、服务、折扣、门票或抽奖奖品。具体条件请通过 WhatsApp +34 698 425 153 与俱乐部商定。"),
           ("必须是俱乐部会员才能享受折扣吗？", "取决于品牌。Your Beauty Corner 面向会员。在 Clínica Dental Bac de Roda，只需在 Instagram 关注 CB Grup Barna 并在前台出示个人主页。在 Aquamiga，提供球员姓名和所在球队，或关注 @cbgrupbarna 即可。"),
           ("CB Grup Barna 在 Westfield Glòries 举办什么 3x3 比赛？", "在 Diagonal 大道 208 号 Westfield Glòries 购物中心举办的 3x3 篮球赛。第四届于 2026 年 6 月 6 日至 7 日举行。后续日期请通过 WhatsApp +34 698 425 153 咨询俱乐部。"),
           ("哪些社区商家支持 CB Grup Barna？", "合作伙伴包括 Your Beauty Corner、Clínica Dental Bac de Roda、Nova Farmàcia Clot、Melosa、Loteria Clot、Armand Òptics、Today School、Eix Clot 和 Sant Martí Eix Comercial。完整名单见本页搜索工具。")],
}


def preguntes(lang):
    s = [v[lang] if lang == "zh" else v[lang].lower() for v in SECTORS.values()]
    s = "、".join(s) if lang == "zh" else ", ".join(s)
    return T[lang]["faq"] + [(q, a.replace("{s}", s).replace("{n}", str(len(PARTNERS) + len(MARQUES)))) for q, a in FAQ_MES[lang]]


def page_url(lang):
    return BASE + PATHS[lang]


# La pista: l'adreça on es troba el club
ADRECA = {"@type": "PostalAddress", "streetAddress": "Carrer de la Llacuna, 172", "postalCode": "08018",
          "addressLocality": "Barcelona", "addressRegion": "Catalunya", "addressCountry": "ES"}


def jsonld(lang):
    t = T[lang]
    faq_entities = [
        {
            "@type": "Question",
            "name": q,
            "acceptedAnswer": {"@type": "Answer", "text": a},
        }
        for q, a in preguntes(lang)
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
            "sport": "Basketball",
            "telephone": "+34698425153",
            "address": ADRECA,
            "location": {"@type": "SportsActivityLocation", "@id": BASE + "/#pista", "name": "La Nau del Clot",
                         "address": ADRECA, "hasMap": ONSOM_MAPS.replace("&amp;", "&")},
            "contactPoint": {"@type": "ContactPoint", "contactType": "partnerships", "telephone": "+34698425153",
                             "email": "voluntaris@cbgrupbarna.info", "availableLanguage": ["ca", "es", "en"]},
        },
        {
            "@type": "WebPage",
            "@id": page_url(lang) + "#webpage",
            "url": page_url(lang),
            "name": t["title"],
            "description": t["description"],
            "inLanguage": HTML_LANG[lang],
            "isPartOf": {"@type": "WebSite", "@id": BASE + "/#website", "url": BASE + "/", "name": "CB Grup Barna · Partners"},
            "dateModified": AVUI,
            "primaryImageOfPage": {"@type": "ImageObject", "url": BASE + "/assets/og-portada.jpg", "width": 1200, "height": 630},
            "speakable": {"@type": "SpeakableSpecification", "cssSelector": [".tir-text", ".faq"]},
            "about": {"@id": BASE + "/#club"},
        },
        {
            "@type": "FAQPage",
            "@id": page_url(lang) + "#faq",
            "mainEntity": faq_entities,
        },
        {
            "@type": "ItemList",
            "@id": page_url(lang) + "#marques-llista",
            "name": t["title"],
            "itemListElement": [
                {"@type": "ListItem", "position": i, "item": dict(
                    {"@type": "Organization", "name": n, "logo": BASE + "/assets/" + urllib.parse.quote(f"{d}/{f}")},
                    **({"url": BASE + u} if u else {"url": WEBS[n]} if n in WEBS else {}),
                    **({"knowsAbout": [SECTORS[k][lang] for k in FITXES[n][0].split()]} if FITXES.get(n, ("",))[0] else {}))}
                for i, (n, d, f, u) in enumerate(
                    {m[0]: (m[0], d, m[1], m[3] if len(m) > 3 else None)
                     for d, l in (("marques", MARQUES), ("partners", PARTNERS)) for m in l}.values(), 1)
            ],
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


# Productes amb foto d'estudi neta (la resta en té de fons negre o retallades).
YBC_TRIA = ["betres-on-perfume-oriental-kali-100ml", "betres-on-mikado-bergamota-and-jazmin-100ml", "betres-on-crema-facial-acido-hialuronico-50ml", "betres-on-sport-100ml"]


def ybc_card(lang):
    raw = (ROOT / "your-beauty-corner/assets/productes.js").read_text(encoding="utf-8")
    rows = [l.split("|") for l in raw.split("`")[1].splitlines() if l.strip()]
    label, name, desc, count, cta1, cta2 = YBC_TXT[lang]
    esc = html.escape
    triats = [r for k in YBC_TRIA for r in rows if r[0] == k] or rows[:4]
    lis = "\n".join(
        f'        <li><a href="https://ybc.sumupstore.com/product/{esc(slug)}" target="_blank" rel="noopener">'
        f'<img src="https://images.sumup.com/{esc(img)}" alt="{esc(pn)}" loading="lazy">'
        f'<span>{esc(pn)}</span> <b>{esc(pr)} €</b></a></li>'
        for slug, pn, pr, img in triats
    )
    return f"""    <article class="ybc">
      <div>
      <p class="eyebrow">{esc(label)}</p>
      <h3>{esc(name)}</h3>
      <p>{esc(desc)}</p>
      <p class="btns"><a class="btn primary" href="{enllac("/your-beauty-corner/", lang)}">{esc(cta1)}</a> <a class="btn ghost" href="https://ybc.sumupstore.com" target="_blank" rel="noopener">{esc(cta2)}</a></p>
      <p class="note">{esc(count.format(n=len(rows)))}</p>
      </div>
      <ul class="ybc-grid">
{lis}
      </ul>
    </article>
"""


def norm(s):
    """Text de cerca: minúscules, sense accents ni puntuació (la mateixa regla que a home.js)."""
    s = unicodedata.normalize("NFD", s.lower())
    s = "".join(c for c in s if not unicodedata.combining(c)).replace("·", "")
    return " ".join("".join(c if c.isalnum() else " " for c in s).split())


def cercador(lang):
    """Totes les marques en una sola graella. Els filtres només surten amb JS (home.js)."""
    t, c, e = T[lang], CERCA[lang], html.escape
    fitxes = []
    for tipus, carpeta, llista in (("partner", "partners", PARTNERS), ("collab", "marques", MARQUES)):
        # Primer les marques amb pàgina pròpia, com fins ara.
        for i, m in sorted(enumerate(llista), key=lambda x: len(x[1]) < 4 or x[1][3] is None):
            nom, fitxer, fosc = m[:3]
            href = m[3] if len(m) > 3 else None
            claus, paraules = FITXES.get(nom, ("", ""))
            claus = claus.split()
            text = norm(" ".join([nom, paraules, t["partners_h" if tipus == "partner" else "collab_h"]]
                                 + [SECTORS[k][x] for k in claus for x in LANGS]))
            text = " ".join(dict.fromkeys(text.split()))
            sector = f'<span class="sector">{e(SECTORS[claus[0]][lang])}</span>' if claus else ""
            cos = (f'<span class="rajola"><img src="/assets/{carpeta}/{fitxer}" alt="" loading="lazy"></span>'
                   f'<b>{e(nom)}</b>{sector}')
            if href:
                cos = f'<a href="{e(enllac(href, lang))}">{cos}<span class="veure">{e(c["fitxa"])}</span></a>'
            elif nom in WEBS:
                on = "Instagram" if "instagram.com" in WEBS[nom] else c["web"]
                cos = (f'<a href="{e(WEBS[nom])}" target="_blank" rel="noopener">{cos}<span class="veure fora">{e(on)}'
                       f'<span class="ocult"> ({e(c["nova"])})</span></span></a>')
            ordre = f' data-i="{i}"' if tipus == "partner" else ""
            classe = ' class="dk"' if fosc else ""
            fitxes.append(f'      <li{classe} data-t="{tipus}"{ordre}'
                          f' data-s="{" ".join(claus)}" data-q="{e(text)}">{cos}</li>')
    def xip(grup, valor, text, actiu=False):
        return (f'<button type="button" class="xip" data-{grup}="{valor}" '
                f'aria-pressed="{"true" if actiu else "false"}">{e(text)}</button>')
    sectors = "\n          ".join([xip("sector", "", c["tots"], True)] + [xip("sector", k, v[lang]).replace(" aria-pressed", f' data-mots="{e(SINONIMS[k])}" aria-pressed', 1) for k, v in SECTORS.items()])
    tipus = "\n          ".join([xip("tipus", "partner", t["partners_h"]), xip("tipus", "collab", t["collab_h"])])
    total = len(PARTNERS) + len(MARQUES)
    llista = "\n".join(fitxes)
    return f"""<section id="marques" class="paper">
  <div class="wrap">
    <div class="head">
      <p class="eyebrow">{e(t["groups_eyebrow"])}</p>
      <h2>{c["h2"]}</h2>
    </div>
    <form class="filtres" role="search">
      <div class="camp">
        <label for="cerca">{e(c["label"])}</label>
        <input id="cerca" name="q" type="search" placeholder="{e(c["ph"])}" autocomplete="off" autocapitalize="none" spellcheck="false" enterkeyhint="search">
      </div>
      <div class="xips" role="group" aria-label="{e(c["sectors"])}">
          {sectors}
      </div>
      <div class="barra">
        <p class="recompte" aria-hidden="true"><span class="marcador">{total}</span> <span class="unitat">{e(c["moltes"])}</span></p>
        <div class="xips tipus" role="group" aria-label="{e(c["tipus"])}">
          {tipus}
        </div>
      </div>
      <p class="ocult" role="status" data-una="{e(c["una"])}" data-moltes="{e(c["moltes"])}" data-buit="{e(c["buit"])}"></p>
    </form>
    <p class="consell" data-semblants="{e(c["semblants"])}" data-sector="{e(c["sector"])}" hidden></p>
    <ul class="fitxes">
{llista}
    </ul>
    <div class="buit" hidden>
      <p>{e(c["buit"])}</p>
      <button type="button" class="btn ghost">{e(c["neteja"])}</button>
    </div>
  </div>
</section>
"""


def portada(lang):
    """Les escenes de la portada. home.js les mou amb el scroll."""
    t, x, e = T[lang], ESCENES[lang], html.escape
    fi = "。" if lang == "zh" else "."
    lead = t["lead"].split(fi)[0] + fi
    jugadors = "\n".join(
        f'''        <figure class="fitxa{' cuixa' if f in CUIXA else ''}"><span class="xifra" aria-hidden="true">{n}</span><img src="/assets/hero/jug/{f}.webp" alt="{e(x["num"].format(n))}" width="{w}" height="{h}" loading="lazy"></figure>'''
        for f, n, w, h in JUGADORS)
    fotos = "\n".join(
        f'''        <figure><img src="/assets/hero/barri/{f}.webp" alt="{e(lloc)}" width="{w}" height="{h}" style="object-position:{pos}" loading="lazy"><figcaption><b>{e(lloc)}</b><a href="{u}" rel="noopener">{e(aut)}, CC {lic}</a></figcaption></figure>'''
        for f, w, h, lloc, aut, lic, u, pos in BARRI)
    logo = {m[0]: m[1] for m in PARTNERS}, {m[0]: m[1] for m in MARQUES}
    def img(m):
        d, f = ("partners", logo[0][m]) if m in logo[0] else ("marques", logo[1][m])
        return f'<span><img src="/assets/{d}/{f}" alt="{e(m)}" loading="lazy"></span>'
    sep = "," if lang in ("en", "zh") else "."
    ciutats = "\n".join(
        f'''        <li><div><span class="ciutat">{e(c[lang])}</span><span class="km">{f"{k:,}".replace(",", sep)} km</span></div><div class="logos">{"".join(img(m) for m in ms)}</div></li>'''
        for c, k, ms in MON)
    noms = e("|".join(x["noms"]))
    # Lletra a lletra: home.js les encén a mesura que s'hi baixa.
    peces = "".join('<span class="lin" aria-hidden="true">' + "".join(
        '<span class="mot">' + "".join(f"<i>{e(c)}</i>" for c in mot) + "</span> " for mot in l.split()).rstrip() + "</span>"
        for l in x["peces"])
    return f"""<section class="hero" data-noms="{noms}">
  <section class="tir" data-escena>
    <div class="pla">
      <div class="camera">
        <picture class="inici"><source media="(max-aspect-ratio:1/1)" srcset="/assets/hero/tir/inici-m.webp"><img src="/assets/hero/tir/inici.webp" alt="" width="1920" height="1080" fetchpriority="high"></picture>
        <picture class="dins"><source media="(max-aspect-ratio:1/1)" srcset="/assets/hero/tir/dins-m.webp"><img src="/assets/hero/tir/dins.webp" alt="{e(x["alt"])}" width="1920" height="1080" loading="lazy"></picture>
        <video data-d="/assets/hero/tir/tir.mp4" data-m="/assets/hero/tir/tir-m.mp4" muted playsinline preload="auto" aria-hidden="true" tabindex="-1" disablepictureinpicture disableremoteplayback></video>
      </div>
      <div class="vel"></div>
      <div class="tir-text">
        <p class="eyebrow">{e(t["eyebrow"])}</p>
        <h1>{t["h1"]}</h1>
        <p class="lead">{e(lead)}</p>
        <div class="btns">
          <a class="btn primary" href="#marques">{e(t["btn1"])}</a>
          <a class="btn ghost" href="#contacte">{e(t["btn2"])}</a>
        </div>
      </div>
    </div>
  </section>
  <section class="gira" data-escena="clar">
    <div class="pla">
      <p class="eyebrow">{e(x["noms"][1])}</p>
      <h2 aria-label="{e(" ".join(x["peces"]))}">{peces}</h2>
      <p class="lead">{e(x["peces_p"].format(n=len(PARTNERS) + len(MARQUES)))}</p>
      <div class="ombra"></div>
      <img class="fixa" src="/assets/hero/gira/quieta.webp" alt="" width="1200" height="1200" loading="lazy">
      <canvas class="volta" aria-hidden="true"></canvas>
    </div>
  </section>
  <section class="equip" data-escena="fosc">
    <div class="pla">
      <div class="tira">
        <div class="titol"><p class="eyebrow">{e(x["noms"][2])}</p><h2>{x["equip"]}</h2></div>
{jugadors}
      </div>
    </div>
  </section>
  <section class="barri" data-escena="clar">
    <div class="pla">
      <div class="rotul"><p class="eyebrow">{e(x["noms"][3])}</p><h2>{x["barri"]}</h2></div>
      <div class="album">
{fotos}
      </div>
    </div>
  </section>
  <section class="mon" data-escena="roig">
    <div class="pla">
      <div class="rotul"><p class="eyebrow">{e(x["noms"][4])}</p><h2>{x["mon"]}</h2><p class="lead">{e(x["mon_p"])}</p></div>
      <ul class="ciutats">
{ciutats}
      </ul>
    </div>
  </section>
  <div class="peu"><div><b aria-hidden="true"><i>01</i> / 05</b><span class="nom" aria-hidden="true">{e(x["noms"][0])}</span><span class="regla" aria-hidden="true"></span><a class="salta" href="#marques">{e(MENU[lang]["salta"])}</a><a class="baixa" href="#marques" tabindex="-1" aria-hidden="true">{e(x["baixa"])}</a></div></div>
</section>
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
    m = MENU[lang]
    seccions = "\n".join(f'      <a href="#{k}">{e(m[k])}</a>' for k in ("marques", "ubicacio", "contacte"))
    on_es = FAQ_MES[lang][0][0]                    # la resposta d'on és el club porta al mapa de la pàgina
    faq_html = "\n".join(
        f'        <details{" open" if i == 0 else ""}><summary>{e(q)}</summary><p>{e(a)}'
        + (f' <a href="#ubicacio">{e(m["mapa"])}</a>' if q == on_es else "") + '</p></details>'
        for i, (q, a) in enumerate(preguntes(lang))
    )
    mida = {f: (n, w, h) for f, n, w, h in JUGADORS}
    def jug(f):
        n, w, h = mida[f]
        return f'<img class="j{f}" src="/assets/hero/jug/{f}.webp" alt="{e(ESCENES[lang]["num"].format(n))}" width="{w}" height="{h}" loading="lazy">'

    def pagina(nom):
        if nom in DESTACATS_EXTRA:
            logo, fosc, clau, href = DESTACATS_EXTRA[nom]
            m, carpeta, clau = (nom, logo, fosc), "partners", [clau]
            href += {"ca": "", "es": "?lang=es"}.get(lang, "?lang=en")
        else:
            m, carpeta = next((x, d) for d, l in (("partners", PARTNERS), ("marques", MARQUES)) for x in l if x[0] == nom)
            clau, href = FITXES.get(nom, ("", ""))[0].split(), enllac(m[3], lang)
        sector = f'<small>{e(SECTORS[clau[0]][lang])}</small>' if clau else ""
        return (f'      <li><a href="{e(href)}"><span class="nom">{e(m[0])}</span>{sector}'
                f'<span class="logo-p{" dk" if m[2] else ""}"><img src="/assets/{carpeta}/{m[1]}" alt="" loading="lazy"></span></a></li>')

    landings_menu = "\n".join(pagina(n) for n in DESTACATS)
    socials_html = "\n".join(
        f'      <li><b>{e(n)}</b> <a href="{e(u)}" target="_blank" rel="noopener">Instagram</a></li>' for n, u in SOCIAL)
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
<meta property="og:image" content="{BASE}/assets/og-portada.jpg">
<meta property="og:image:alt" content="{e(ESCENES[lang]["alt"])}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:locale" content="{OG_LOCALE[lang]}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/assets/escut-club.png" type="image/png">
<meta name="theme-color" content="#0b090a">
<link rel="preload" href="/assets/hero/tir/inici.webp" as="image" type="image/webp" fetchpriority="high" media="(prefers-reduced-motion:no-preference) and (min-aspect-ratio:1/1)">
<link rel="preload" href="/assets/hero/tir/inici-m.webp" as="image" type="image/webp" fetchpriority="high" media="(prefers-reduced-motion:no-preference) and (max-aspect-ratio:1/1)">
<link rel="preload" href="/assets/fonts/bebas.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/montserrat.woff2" as="font" type="font/woff2" crossorigin>
{LLETRA_ZH if lang == "zh" else ""}<script type="application/ld+json">
{jsonld(lang)}
</script>
<style>{CSS}</style>
<script>{JS_INICI}</script>
<script src="/assets/home.js" defer></script>
<script type="speculationrules">{REGLES}</script>
</head>
<body class="casa">
<a class="contingut" href="#marques">{e(m["contingut"])}</a>

<header>
  <div class="wrap top">
    <a href="{PATHS[lang]}" aria-label="CB Grup Barna"><img class="logo" src="/assets/escut-club.webp" alt="Escut del CB Grup Barna" width="88" height="117"></a>
    <nav class="seccions" aria-label="{e(m["nav"])}">
{seccions}
    </nav>
    <nav class="lang" aria-label="{e(t["lang_label"])}">
{lang_nav}
    </nav>
  </div>
</header>

<main>
{portada(lang)}
<div class="menu"><div class="wrap">
    <a class="escut" href="{PATHS[lang]}" aria-label="{e(m["dalt"])}"><img src="/assets/escut-club.webp" alt="" width="27" height="36"></a>
    <nav class="seccions" aria-label="{e(m["fix"])}">
{seccions}
    </nav>
    <details class="idiomes"><summary aria-label="{e(t["lang_label"])}: {LANG_NAMES[lang]}">{LANG_NAMES[lang]}</summary><nav class="lang" aria-label="{e(t["lang_label"])}">
{lang_nav}
    </nav></details>
</div></div>
{cercador(lang)}
<section class="paper vincles">
  <div class="wrap">
    <div class="head">
      <h2>{t["groups_h2"]}</h2>
    </div>
    <div class="groups">
      <article class="card">
        <div class="cos"><span class="num">{len(PARTNERS)}</span>{jug("6")}</div>
        <div class="peu-card"><h3>{e(t["partners_h"])}</h3>
        <p>{e(t["partners_p"])}</p></div>
      </article>
      <article class="card dark">
        <div class="cos"><span class="num">{len(MARQUES)}</span>{jug("9")}</div>
        <div class="peu-card"><h3>{e(t["collab_h"])}</h3>
        <p>{e(t["collab_p"])}</p></div>
      </article>
    </div>
    <h3 class="subt">{e(LANDINGS_H[lang])}</h3>
    <ul class="pagines">
{landings_menu}
    </ul>
{ybc_card(lang)}    <div class="xarxes"><h3>{e(SOC_H[lang])}</h3>
    <ul class="socials">
{socials_html}
    </ul></div>
  </div>
</section>

<section class="familia">
  <img class="fons" src="/assets/hero/fons.webp" alt="" loading="lazy">
  <div class="wrap">
    <div class="head">
      <p class="eyebrow">{e(t["perks_eyebrow"])}</p>
      <h2>{t["perks_h2"]}</h2>
    </div>
    <div class="perks">
      <div class="perk"><h3>{e(t["perk1_h"])}</h3><p>{e(t["perk1_p"])}</p></div>
      <div class="perk"><h3><a href="#marques">{e(t["perk2_h"])}</a></h3><p>{e(t["perk2_p"])}</p></div>
      <div class="perk"><h3><a href="#contacte">{e(t["perk3_h"])}</a></h3><p>{e(t["perk3_p"])}</p></div>
    </div>
    <div class="cos">{jug("14")}</div>
  </div>
</section>

<section>
  <div class="wrap dubtes">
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
  <div class="foto"><img src="/assets/hero/barri/{CITA[0]}.webp" alt="{e(CITA[3])}" width="{CITA[1]}" height="{CITA[2]}" loading="lazy"></div>
  <div class="wrap">
    <blockquote>{e(t["quote_h"])}</blockquote>
    <p class="credit">{e(CITA[3])} · <a href="{CITA[6]}" rel="noopener">{e(CITA[4])}, CC {CITA[5]}</a></p>
  </div>
</section>

{onsom_section(lang)}<section id="contacte" class="contact">
  <div class="wrap">
    <p class="eyebrow">{e(t["contact_eyebrow"])}</p>
    <h2>{e(t["contact_h2"])}</h2>
    <div class="fila"><p>{e(t["contact_p"])}</p>
    <div class="vies"><a class="btn wa" href="{e(wa_link(lang))}" target="_blank" rel="noopener">{WA_ICONA}{e(WA[lang][0])}</a>
    <a class="mail" href="mailto:voluntaris@cbgrupbarna.info">voluntaris@cbgrupbarna.info</a></div></div>
  </div>
</section>
</main>

<footer>
  <div class="wrap">
    <span>{e(t["footer"])}</span>
    <nav aria-label="CB Grup Barna"><a href="/innovacio/">Innovació / Innovation</a> <a href="https://cbgrupbarna.com/">{e(m["web"])}</a> <a href="https://www.instagram.com/cbgrupbarna/">Instagram</a> <a href="{e(wa_link(lang))}">WhatsApp</a></nav>
    <span>CIF G58432584</span>
  </div>
</footer>

</body>
</html>
"""


# On som: mapa estàtic (render propi) amb la xinxeta a La Nau.
ONSOM = {
    "ca": ("Ubicació", "On som", "La Nau del Clot, la nostra pista. A uns 6 minuts a peu del metro Clot (L1 i L2).", "Com arribar-hi", "Mapa del Clot amb una xinxeta vermella clavada a La Nau, entre el Mercat del Clot, el Parc del Clot i la seu del Districte de Sant Martí", "Pausa", "Continua", "Torna-ho a veure"),
    "es": ("Ubicación", "Dónde estamos", "La Nau del Clot, nuestra pista. A unos 6 minutos a pie del metro Clot (L1 y L2).", "Cómo llegar", "Mapa del Clot con una chincheta roja clavada en La Nau, entre el Mercat del Clot, el Parc del Clot y la sede del Distrito de Sant Martí", "Pausa", "Continuar", "Ver otra vez"),
    "en": ("Location", "Where we are", "La Nau del Clot, our home court. About a 6-minute walk from Clot metro station (L1 and L2).", "Get directions", "Map of El Clot with a red pin on La Nau, between the Clot market, the Clot park and the Sant Martí district hall", "Pause", "Resume", "Watch again"),
    "zh": ("位置", "我们在这里", "La Nau del Clot，我们的主场。从地铁 Clot 站（L1、L2）步行约 6 分钟。", "如何前往", "克洛特地图，红色图钉标出 La Nau 的位置，位于克洛特市场、克洛特公园和圣马蒂区政府之间", "暂停", "继续", "重新播放"),
}
ONSOM_MAPS = "https://www.google.com/maps/search/?api=1&amp;query=La+Nau+del+Clot+Carrer+de+la+Llacuna+172+Barcelona"


# La xinxeta cau i es clava un cop, quan el mapa entra en pantalla. Sense JS, amb
# moviment reduït, estalvi de dades o autoplay bloquejat queda la imatge final.
ONSOM_JS = """(()=>{const m=document.querySelector('.onsom .mapa'),c=navigator.connection;
if(!m||!('IntersectionObserver'in window)||matchMedia('(prefers-reduced-motion:reduce)').matches||(c&&c.saveData))return;
const k=matchMedia('(max-width:800px)').matches?'-m':'',v=document.createElement('video'),b=document.createElement('button'),d=m.dataset;
v.muted=true;v.playsInline=true;v.preload='none';v.tabIndex=-1;v.setAttribute('aria-hidden','true');v.src='/assets/ubicacio/xinxeta'+k+'.mp4';
b.type='button';b.className='rep';b.textContent=d.pausa;let fora=false;
const treu=()=>{v.remove();b.remove()},play=()=>v.play().catch(e=>{if(e.name!=='AbortError')treu()});
v.onerror=treu;v.onplay=()=>{b.textContent=d.pausa};v.onpause=()=>{b.textContent=v.ended?d.repeteix:d.segueix};v.onended=()=>{b.textContent=d.repeteix};
b.onclick=()=>{fora=false;v.paused?play():v.pause()};
new IntersectionObserver(([x],o)=>{if(x.isIntersecting){o.disconnect();v.poster='/assets/ubicacio/inici'+k+'.webp';v.preload='auto';m.append(v,b)}},{rootMargin:'150% 0px'}).observe(m);
let vist=false;new IntersectionObserver(([x])=>{if(x.isIntersecting){if(!vist||fora){vist=true;fora=false;play()}}else if(!v.paused){fora=true;v.pause()}},{threshold:.45}).observe(m)})()"""


def onsom_section(lang):
    e = html.escape
    ey, h, p, b, alt, pausa, segueix, repeteix = ONSOM[lang]
    return f"""<section id="ubicacio" class="onsom">
  <div class="wrap cap">
    <div><p class="eyebrow">{e(ey)}</p>
    <h2>{e(h)}</h2></div>
    <div><address>Carrer de la Llacuna, 172 · <span>08018 Barcelona</span></address>
    <p>{e(p)}</p>
    <a class="btn primary" href="{ONSOM_MAPS}" target="_blank" rel="noopener">{e(b)}</a></div>
  </div>
  <figure><div class="mapa" data-pausa="{e(pausa)}" data-segueix="{e(segueix)}" data-repeteix="{e(repeteix)}"><a href="{ONSOM_MAPS}" target="_blank" rel="noopener" tabindex="-1"><picture><source media="(max-width:800px)" srcset="/assets/ubicacio/mapa-m.webp" width="1000" height="1000"><img src="/assets/ubicacio/mapa.webp" alt="{e(alt)}" width="2000" height="1100" loading="lazy"></picture></a></div>
  <figcaption>© Institut Cartogràfic i Geològic de Catalunya, CC BY 4.0 · © OpenStreetMap contributors, ODbL · Ajuntament de Barcelona, CC BY</figcaption></figure>
  <script>{ONSOM_JS}</script>
</section>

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


# Fitxa d'Enlaza: només el que consta al club. Pendent que Ana confirmi què fa l'empresa, web i telèfon.
ENLAZA = {
    "ca": ("Partner del club", "Enlaza, partner del CB Grup Barna.", "Enlaza és un dels {n} partners del CB Grup Barna. Per saber-ne més o proposar-te com a partner, escriu-nos.", "Totes les marques", "Hola! Us escric des de la fitxa d'Enlaza a la web de partners del Barna."),
    "es": ("Partner del club", "Enlaza, partner del CB Grup Barna.", "Enlaza es uno de los {n} partners del CB Grup Barna. Para saber más o proponerte como partner, escríbenos.", "Todas las marcas", "¡Hola! Os escribo desde la ficha de Enlaza en la web de partners del Barna."),
    "en": ("Club partner", "Enlaza, partner of CB Grup Barna.", "Enlaza is one of the {n} partners of CB Grup Barna. To find out more or to become a partner, write to us.", "All the brands", "Hello! I'm writing from the Enlaza page on the Barna partners website."),
    "zh": ("俱乐部合作伙伴", "Enlaza，CB Grup Barna 的合作伙伴。", "Enlaza 是 CB Grup Barna 的 {n} 家合作伙伴之一。想了解更多或成为合作伙伴，请联系我们。", "所有品牌", "你好！我从 Barna 合作伙伴网站的 Enlaza 页面联系你们。"),
}
ENLAZA_CSS = """
  @font-face{font-family:"Bebas Neue";src:url(/assets/fonts/bebas.woff2) format("woff2");font-display:swap}
  @font-face{font-family:"Montserrat";src:url(/assets/fonts/montserrat.woff2) format("woff2");font-weight:400 800;font-display:swap}
  @view-transition{navigation:auto}
  :root{--roig:#E31E24;--v:clamp(20px,4vw,64px)}
  *{box-sizing:border-box;margin:0;padding:0}
  body{font-family:"Montserrat",system-ui,sans-serif;line-height:1.6;color:#fff;background:#0b090a;-webkit-font-smoothing:antialiased}
  img{display:block;max-width:100%}
  a{color:inherit}
  main{position:relative;min-height:100vh;min-height:100svh;overflow:hidden;display:grid;align-items:end;padding:140px var(--v) clamp(32px,6vh,72px)}
  .fons,.cistella{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
  .cistella{object-position:88% 0}
  main::after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,rgba(8,6,7,.86),rgba(8,6,7,.3) 48%,transparent 64%)}
  header{position:absolute;z-index:3;top:20px;left:var(--v)}
  header img{height:88px;width:auto}
  .lang{position:absolute;z-index:3;top:20px;right:var(--v);display:flex}
  .lang a{min-width:44px;min-height:44px;display:grid;place-items:center;font-size:14px;font-weight:700;letter-spacing:1px;text-decoration:none}
  .lang a[aria-current]{box-shadow:inset 0 -2px var(--roig)}
  .text{position:relative;z-index:2;max-width:620px}
  .eyebrow{font-weight:800;font-size:14px;letter-spacing:3px;text-transform:uppercase}
  .eyebrow::before{content:"";display:block;width:56px;height:4px;background:var(--roig);margin-bottom:16px}
  .marca{background:#fff;padding:clamp(28px,4vw,56px);margin:22px 0 26px;width:min(100%,520px)}
  .marca img{width:100%;height:auto}
  .text p:not(.eyebrow){font-size:clamp(16px,1.3vw,19px);max-width:460px;color:#e8e4e0}
  .btns{display:flex;flex-wrap:wrap;gap:14px;margin-top:28px}
  .btn{padding:16px 24px;font-weight:800;font-size:14px;letter-spacing:1.2px;text-transform:uppercase;text-decoration:none;border:2px solid #fff;transition:transform .12s ease-out}
  .btn.primary{background:var(--roig);border-color:var(--roig)}
  .btn:active{transform:scale(.97)}
  :focus-visible{outline:3px solid #fff;outline-offset:3px}
  .ocult{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
  @media(max-width:800px){
    main{padding-top:88vw}
    .cistella{height:100vw;object-position:82% 50%}
    main::after{background:linear-gradient(0deg,#0b090a 45%,transparent 80%)}
    .btn{flex:1 1 100%;text-align:center}
  }
  @media(prefers-reduced-motion:reduce){*{transition:none!important}}
"""


def enlaza(lang):
    e = html.escape
    ey, desc, text, totes, missatge = ENLAZA[lang]
    adreca = lambda c: BASE + enllac("/partners/enlaza/", c)
    alts = "\n".join(f'<link rel="alternate" hreflang="{HTML_LANG[c]}" href="{adreca(c)}">' for c in LANGS)
    nav = " ".join(f'<a href="{enllac("/partners/enlaza/", c)}" hreflang="{HTML_LANG[c]}" lang="{HTML_LANG[c]}"'
                   f'{" aria-current=" + chr(34) + "page" + chr(34) if c == lang else ""}>{LANG_NAMES[c]}</a>' for c in LANGS)
    return f"""<!DOCTYPE html>
<html lang="{HTML_LANG[lang]}">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Enlaza | CB Grup Barna</title>
<meta name="description" content="{e(desc)}">
<meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large">
<link rel="canonical" href="{adreca(lang)}">
{alts}
<link rel="icon" href="/assets/escut-club.png" type="image/png">
<meta name="theme-color" content="#0b090a">
{LLETRA_ZH if lang == "zh" else ""}<style>{ENLAZA_CSS}</style>
</head>
<body>
<header><a href="{PATHS[lang]}" aria-label="CB Grup Barna"><img src="/assets/escut-club.webp" alt="Escut del CB Grup Barna" width="88" height="117"></a></header>
<nav class="lang" aria-label="{e(T[lang]["lang_label"])}">{nav}</nav>
<main>
  <img class="fons" src="/assets/hero/fons.webp" alt="">
  <img class="cistella" src="/assets/hero/tir/dins.webp" alt="" width="1920" height="1080">
  <div class="text">
    <p class="eyebrow">{e(ey)}</p>
    <h1 class="ocult">Enlaza</h1>
    <div class="marca"><img src="/assets/partners/catalog/enlaza.png" alt="Enlaza"></div>
    <p>{e(text.format(n=len(PARTNERS)))}</p>
    <p class="btns"><a class="btn primary" href="{e(wa_link(lang, missatge))}" target="_blank" rel="noopener">{e(WA[lang][0])}</a><a class="btn" href="{PATHS[lang]}#marques">{e(totes)}</a></p>
  </div>
</main>
</body>
</html>
"""


# ---------------------------------------------------------------------------
# Landings de partners: /partners/<slug>/ (textos a partners_dades.py)
# ---------------------------------------------------------------------------
L = {
    "ca": dict(ey="Partner del CB Grup Barna", web="Web oficial", truca="Truca", mapa="Obrir el mapa", adreca="Adreça", tel="Telèfon",
               mail="Correu", hores="Horari", dades="Dades consultades el 27/12/2026. Confirma-les amb {n} abans d'anar-hi.", faq="Preguntes freqüents",
               rel="Més partners del club", tots="Totes les marques", inici="Partners del Barna", salta="Ves al contingut", idioma="Idioma",
               h="Fes la teva consulta", p="Escriu al club i la fem arribar a {n}.", nom="Nom", tema="Què necessites?", tria="Tria una opció", msg="Missatge", opc="opcional",
               ok="Accepto que el CB Grup Barna faci servir aquestes dades per respondre'm i les passi a {n} per atendre la consulta.",
               wa="Obre WhatsApp", correu="Envia-ho per correu", nota="S'obre amb el missatge escrit. Només has de prémer enviar.",
               sens="No hi escriguis dades de salut ni informació confidencial.", enom="Escriu el teu nom.", etema="Tria una opció.", eok="Cal acceptar-ho per enviar la consulta.",
               hola="Hola! Vinc de la pàgina de {n} a barnapartners.eu.", mok="Accepto que el club passi aquestes dades a {n}.", assumpte="Consulta per a {n}",
               fetwa="T'hem obert WhatsApp amb el missatge. Falta que l'enviïs.", fetcorreu="T'hem obert el correu amb el missatge. Falta que l'enviïs.",
               legal="Responsable de les dades: Club Bàsquet Grup Barna (CIF G58432584). Les fem servir només per atendre la teva consulta. Pots consultar-les, corregir-les o demanar que les esborrem a voluntaris@cbgrupbarna.info.",
               marca="Pàgina feta pel CB Grup Barna. Els noms i logotips són de cada marca.",
               q1=("Quina relació té {n} amb el CB Grup Barna?", "{n} és un dels {t} partners del CB Grup Barna, club de bàsquet del Clot i Sant Martí fundat el 1965. Els partners donen suport al club amb una aportació econòmica."),
               q2=("Puc contactar amb {n} a través del club?", "Sí. Omple el formulari d'aquesta pàgina i s'obrirà un WhatsApp o un correu al club amb la teva consulta. El club la fa arribar a {n}.")),
    "es": dict(ey="Partner del CB Grup Barna", web="Web oficial", truca="Llama", mapa="Abrir el mapa", adreca="Dirección", tel="Teléfono",
               mail="Correo", hores="Horario", dades="Datos consultados el 27/12/2026. Confírmalos con {n} antes de ir.", faq="Preguntas frecuentes",
               rel="Más partners del club", tots="Todas las marcas", inici="Partners del Barna", salta="Ir al contenido", idioma="Idioma",
               h="Haz tu consulta", p="Escribe al club y se la hacemos llegar a {n}.", nom="Nombre", tema="¿Qué necesitas?", tria="Elige una opción", msg="Mensaje", opc="opcional",
               ok="Acepto que el CB Grup Barna use estos datos para responderme y los pase a {n} para atender la consulta.",
               wa="Abrir WhatsApp", correu="Enviar por correo", nota="Se abre con el mensaje escrito. Solo tienes que pulsar enviar.",
               sens="No escribas datos de salud ni información confidencial.", enom="Escribe tu nombre.", etema="Elige una opción.", eok="Hay que aceptarlo para enviar la consulta.",
               hola="¡Hola! Vengo de la página de {n} en barnapartners.eu.", mok="Acepto que el club pase estos datos a {n}.", assumpte="Consulta para {n}",
               fetwa="Te hemos abierto WhatsApp con el mensaje. Falta que lo envíes.", fetcorreu="Te hemos abierto el correo con el mensaje. Falta que lo envíes.",
               legal="Responsable de los datos: Club Bàsquet Grup Barna (CIF G58432584). Los usamos solo para atender tu consulta. Puedes consultarlos, corregirlos o pedir que los borremos en voluntaris@cbgrupbarna.info.",
               marca="Página hecha por el CB Grup Barna. Los nombres y logotipos son de cada marca.",
               q1=("¿Qué relación tiene {n} con el CB Grup Barna?", "{n} es uno de los {t} partners del CB Grup Barna, club de baloncesto del Clot y Sant Martí fundado en 1965. Los partners apoyan al club con una aportación económica."),
               q2=("¿Puedo contactar con {n} a través del club?", "Sí. Rellena el formulario de esta página y se abrirá un WhatsApp o un correo al club con tu consulta. El club se la hace llegar a {n}.")),
    "en": dict(ey="CB Grup Barna partner", web="Official website", truca="Call", mapa="Open the map", adreca="Address", tel="Phone",
               mail="Email", hores="Opening hours", dades="Details checked on 27/12/2026. Confirm them with {n} before you go.", faq="Frequently asked questions",
               rel="More club partners", tots="All the brands", inici="Barna partners", salta="Skip to content", idioma="Language",
               h="Send your enquiry", p="Message the club and we will pass it on to {n}.", nom="Name", tema="What do you need?", tria="Choose an option", msg="Message", opc="optional",
               ok="I agree that CB Grup Barna may use these details to reply to me and pass them on to {n} to handle my enquiry.",
               wa="Open WhatsApp", correu="Send by email", nota="It opens with the message written. You just press send.",
               sens="Please don't include health details or confidential information.", enom="Enter your name.", etema="Choose an option.", eok="You need to agree to this to send the enquiry.",
               hola="Hello! I'm coming from the {n} page on barnapartners.eu.", mok="I agree to the club passing these details on to {n}.", assumpte="Enquiry for {n}",
               fetwa="WhatsApp is open with your message. You still need to send it.", fetcorreu="Your email is open with the message. You still need to send it.",
               legal="Data controller: Club Bàsquet Grup Barna (CIF G58432584). We only use your details to handle your enquiry. You can see, correct or ask us to delete them at voluntaris@cbgrupbarna.info.",
               marca="Page made by CB Grup Barna. Names and logos belong to each brand.",
               q1=("What is the relationship between {n} and CB Grup Barna?", "{n} is one of the {t} partners of CB Grup Barna, a basketball club from El Clot and Sant Martí founded in 1965. Partners support the club financially."),
               q2=("Can I contact {n} through the club?", "Yes. Fill in the form on this page and a WhatsApp message or email to the club will open with your enquiry. The club passes it on to {n}.")),
}
# Partners amb pàgina pròpia feta a part: el formulari s'hi escriu entre <!-- LEAD --> i <!-- /LEAD -->.
LEAD_FORA = {
    "Aquamiga": dict(dir="aquamiga", ca=["Pressupost per a casa", "Pressupost per a un negoci", "Una altra consulta"],
                     es=["Presupuesto para casa", "Presupuesto para un negocio", "Otra consulta"], en=["Quote for my home", "Quote for a business", "Something else"]),
    "Your Beauty Corner": dict(dir="your-beauty-corner", ca=["Perfums o maquillatge", "Cistella de regal", "Una altra consulta"],
                               es=["Perfumes o maquillaje", "Cesta de regalo", "Otra consulta"], en=["Perfume or make-up", "Gift basket", "Something else"]),
    "Clínica Bac de Roda": dict(dir="bac-de-roda", sens=True, ca=["Demanar una visita", "Descompte del club", "Una altra consulta"],
                                es=["Pedir una visita", "Descuento del club", "Otra consulta"], en=["Book a visit", "Club discount", "Something else"]),
}

LEAD_CSS = """
  .lead-cx{background:#050505;color:#fff;padding:clamp(24px,3vw,40px);max-width:560px;width:100%;font-size:16px;line-height:1.5;text-align:left}
  .lead-cx *{box-sizing:border-box}
  .lead-cx h2{color:#fff;margin:0 0 6px}
  .lead-cx p{color:#e6e2da;margin:0 0 18px;max-width:none}
  .lead-cx label{display:block;font-weight:700;color:#fff;margin:0 0 6px}
  .lead-cx label small{font-weight:400;font-size:14px;color:#cfcac1}
  .lead-cx input[type=text],.lead-cx select,.lead-cx textarea{display:block;width:100%;min-height:50px;padding:12px 14px;font:inherit;font-size:16px;color:#050505;background:#fff;border:2px solid #fff;border-radius:0;margin:0}
  .lead-cx textarea{min-height:92px;resize:vertical}
  .lead-cx .camp{margin:0 0 16px}
  .lead-cx [aria-invalid=true]{border-color:#E31E24;outline:2px solid #E31E24}
  .lead-cx .err{color:#ffb4b6;font-size:15px;font-weight:700;margin:6px 0 0}
  .lead-cx .accepta{display:grid;grid-template-columns:24px 1fr;gap:12px;font-weight:400;font-size:15px;margin:0;cursor:pointer}
  .lead-cx .accepta input{width:24px;height:24px;margin:0;accent-color:#E31E24}
  .lead-cx .envia{display:flex;flex-wrap:wrap;gap:12px}
  .lead-cx button{flex:1 1 200px;min-height:52px;padding:14px 18px;font:inherit;font-weight:700;color:#fff;background:#E31E24;border:2px solid #E31E24;border-radius:0;cursor:pointer;transition:transform .12s ease-out,background .15s}
  .lead-cx button[value=correu]{background:transparent;border-color:#fff}
  .lead-cx button[hidden],.lead-cx [hidden]{display:none}
  .lead-cx button:active{transform:scale(.97)}
  @media(hover:hover){.lead-cx button:hover{background:#c4161b}.lead-cx button[value=correu]:hover{background:#fff;color:#050505}}
  .lead-cx :focus-visible{outline:3px solid #fff;outline-offset:3px}
  .lead-cx .nota{font-size:14px;margin:12px 0 0}
  .lead-cx .lead-ok:empty{display:none}
  .lead-cx .lead-ok{margin:14px 0 0;padding:12px 14px;background:#fff;color:#050505;font-weight:700}
  .lead-cx .legal{font-size:13px;margin:14px 0 0;color:#cfcac1}
  @media(prefers-reduced-motion:reduce){.lead-cx button{transition:none}}
"""


def lead_form(lang, nom, slug, temes, sens=False, titol="h2"):
    """Formulari de consulta: obre el WhatsApp o el correu del club (assets/lead.js)."""
    t, e = L[lang], html.escape
    f = lambda k: e(t[k].format(n=nom))
    opcions = "".join(f"<option>{e(x)}</option>" for x in temes)
    dades = "".join(f' data-{k}="{f(v)}"' for k, v in (("hola", "hola"), ("nom", "nom"), ("tema", "tema"), ("msg", "msg"), ("ok", "mok"),
                                                       ("assumpte", "assumpte"), ("fetwa", "fetwa"), ("fetcorreu", "fetcorreu")))
    return f"""<div class="lead-cx" id="consulta">
      <{titol}>{f("h")}</{titol}>
      <p>{f("p")}{" " + f("sens") if sens else ""}</p>
      <form data-lead data-partner="{slug}" action="https://wa.me/34698425153" method="get" target="_blank"{dades}>
        <div class="camp"><label for="l-nom">{f("nom")}</label><input type="text" id="l-nom" data-c="nom" autocomplete="name" required aria-describedby="e-nom"><p class="err" id="e-nom" hidden>{f("enom")}</p></div>
        <div class="camp"><label for="l-tema">{f("tema")}</label><select id="l-tema" data-c="tema" required aria-describedby="e-tema"><option value="">{f("tria")}</option>{opcions}</select><p class="err" id="e-tema" hidden>{f("etema")}</p></div>
        <div class="camp"><label for="l-msg">{f("msg")} <small>({f("opc")})</small></label><textarea id="l-msg" name="text" data-c="msg" rows="3"></textarea></div>
        <div class="camp"><label class="accepta"><input type="checkbox" data-c="ok" required aria-describedby="e-ok"><span>{f("ok")}</span></label><p class="err" id="e-ok" hidden>{f("eok")}</p></div>
        <div class="envia"><button type="submit" value="wa">{f("wa")}</button><button type="submit" value="correu" hidden>{f("correu")}</button></div>
        <p class="nota">{f("nota")}</p>
        <p class="lead-ok" role="status"></p>
        <p class="legal">{f("legal")}</p>
      </form>
    </div>"""


LANDING_CSS = """
  @font-face{font-family:"Bebas Neue";src:url(/assets/fonts/bebas.woff2) format("woff2");font-display:swap}
  @font-face{font-family:"Montserrat";src:url(/assets/fonts/montserrat.woff2) format("woff2");font-weight:400 800;font-display:swap}
  @view-transition{navigation:auto}
  :root{--roig:#E31E24;--negre:#050505;--os:#F4F1EB;--v:clamp(20px,4.5vw,72px)}
  *{box-sizing:border-box;margin:0;padding:0}
  html{scroll-behavior:smooth;scroll-padding-top:16px}
  body{font-family:"Montserrat",system-ui,sans-serif;font-size:17px;line-height:1.6;color:var(--negre);background:var(--os);-webkit-font-smoothing:antialiased}
  img{display:block;max-width:100%}
  a{color:inherit}
  h1,h2{font-family:"Bebas Neue",Impact,sans-serif;font-weight:400;line-height:.92;text-transform:uppercase}
  h2{font-size:clamp(38px,4.6vw,68px)}
  .lead-cx h2{font-size:clamp(34px,3vw,46px)}
  .salta{position:absolute;left:-9999px}.salta:focus{left:12px;top:12px;z-index:9;background:#fff;padding:12px}
  :focus-visible{outline:3px solid var(--roig);outline-offset:3px}
  header{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:14px var(--v);background:#fff;border-bottom:4px solid var(--roig)}
  .club{display:flex;align-items:center;gap:14px;font-weight:800;text-decoration:none;min-height:48px}
  .club img{height:60px;width:auto}
  .lang{display:flex}
  .lang a{min-width:44px;min-height:44px;display:grid;place-items:center;font-size:15px;font-weight:700;text-decoration:none}
  .lang a[aria-current]{box-shadow:inset 0 -3px var(--roig)}
  .hero{position:relative;overflow:hidden;display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);gap:clamp(32px,5vw,88px);align-items:start;padding:clamp(32px,5vw,72px) var(--v)}
  .pista{position:absolute;left:0;bottom:0;width:min(60vw,900px);height:auto;fill:none;stroke:#ddd6c9;stroke-width:3;pointer-events:none}
  .pista path{stroke-dasharray:1;stroke-dashoffset:0}
  .js .pista path{animation:traca 1.4s cubic-bezier(.2,.7,.3,1) both}
  @keyframes traca{from{stroke-dashoffset:1}}
  .qui{position:relative}
  .ey{font-weight:800;font-size:15px;line-height:1.4}
  .ey::before{content:"";display:block;width:56px;height:5px;background:var(--roig);margin-bottom:14px}
  .logo{display:grid;place-items:center;width:min(100%,340px);height:170px;padding:26px;margin:24px 0 28px;background:#fff}
  .logo.dk{background:var(--negre)}
  .logo img{max-width:100%;max-height:118px;width:auto;height:auto;object-fit:contain}
  h1{font-size:clamp(54px,7.4vw,124px);overflow-wrap:break-word}
  h1 span{display:block;font-size:.42em;line-height:1;margin-top:.3em;color:#c4161b}
  .resum{font-size:clamp(17px,1.35vw,20px);max-width:56ch;margin:22px 0 28px}
  .btns{display:flex;flex-wrap:wrap;gap:12px}
  .btn{display:inline-flex;align-items:center;min-height:52px;padding:12px 22px;font-weight:700;text-decoration:none;border:2px solid var(--negre);background:var(--os);transition:transform .12s ease-out,background .15s,color .15s}
  .btn:active{transform:scale(.97)}
  @media(hover:hover){.btn:hover{background:var(--negre);color:#fff}}
  .hero .lead-cx{position:relative;justify-self:end}
  .dades{background:#fff;padding:clamp(28px,3.4vw,48px) var(--v)}
  .dades dl{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr));gap:24px 36px}
  .dades dt{font-weight:700;font-size:15px;color:#55504a}
  .dades dd{font-weight:700;font-size:clamp(18px,1.5vw,22px);line-height:1.4;overflow-wrap:anywhere}
  .dades dd a{text-decoration-color:var(--roig);text-decoration-thickness:2px;text-underline-offset:5px;display:inline-block;padding:6px 0}
  .dades p{font-size:15px;color:#55504a;margin-top:22px}
  .dubtes{display:grid;grid-template-columns:minmax(0,.7fr) minmax(0,1.3fr);gap:28px clamp(32px,5vw,88px);padding:clamp(48px,6vw,96px) var(--v)}
  details{border-bottom:1px solid #cbc4b8}
  details:first-child{border-top:2px solid var(--negre)}
  summary{font-weight:700;font-size:clamp(17px,1.35vw,21px);line-height:1.4;cursor:pointer;list-style:none;padding:20px 48px 20px 0;position:relative}
  summary::-webkit-details-marker{display:none}
  summary::before,summary::after{content:"";position:absolute;right:6px;top:50%;width:20px;height:3px;margin-top:-1px;background:var(--roig);transition:transform .2s ease-out}
  summary::after{transform:rotate(90deg)}[open]>summary::after{transform:none}
  details p{max-width:65ch;padding:0 48px 24px 0}
  .mes{background:#fff;padding:clamp(48px,6vw,88px) var(--v)}
  .mes ul{list-style:none;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:2px;margin:28px 0;background:#ddd6c9;border:2px solid #ddd6c9}
  .mes li{background:#fff}
  .mes li a{display:grid;grid-template-rows:120px auto;gap:14px;height:100%;padding:22px;font-weight:700;line-height:1.35;text-decoration:none}
  .mes li span{display:grid;place-items:center;min-height:0;padding:14px}
  .mes li .dk{background:var(--negre)}
  .mes li img{max-height:92px;width:auto;height:auto;object-fit:contain;transition:transform .25s cubic-bezier(.2,.7,.3,1)}
  @media(hover:hover){.mes li a:hover{text-decoration:underline;text-decoration-color:var(--roig);text-decoration-thickness:3px;text-underline-offset:5px}.mes li a:hover img{transform:scale(1.045)}}
  footer{background:var(--negre);color:#e6e2da;padding:32px var(--v);font-size:15px;display:flex;flex-wrap:wrap;justify-content:space-between;gap:10px 32px}
  footer a{display:inline-block;padding:10px 0;margin:-10px 0}
  footer :focus-visible{outline-color:#fff}
  @media(max-width:900px){
    .hero,.dubtes{grid-template-columns:minmax(0,1fr)}
    .hero .lead-cx{justify-self:stretch;max-width:none;margin:0 calc(var(--v)*-1) calc(clamp(32px,5vw,72px)*-1);width:auto;padding:32px var(--v)}
    .pista{width:130vw;bottom:auto;top:0}
    .logo{height:140px;width:min(100%,280px)}.logo img{max-height:92px}
    .mes ul{grid-template-columns:repeat(2,minmax(0,1fr))}.mes li a{padding:14px;grid-template-rows:96px auto}
  }
  @media(max-width:480px){.club span{display:none}.btns .btn{flex:1 1 100%;justify-content:center}}
  @media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}*{animation:none!important;transition:none!important}}
"""
# Mitja pista de bàsquet: es dibuixa en entrar a la pàgina.
PISTA = ('<svg class="pista" viewBox="0 0 900 560" aria-hidden="true"><path pathLength="1" d="M60 560V470C60 180 240 40 450 40S840 180 840 470V560"/>'
         '<path pathLength="1" d="M330 560V300H570V560"/><path pathLength="1" d="M330 300A120 120 0 0 1 570 300"/></svg>')


def landing_url(lang, slug):
    return f"{BASE}/partners/{slug}/" + ("" if lang == "ca" else lang + "/")


def landing_faq(lang, nom):
    d = LANDINGS[nom][lang]
    return d[3] + [(q.format(n=nom), a.format(n=nom, t=len(PARTNERS))) for q, a in (L[lang]["q1"], L[lang]["q2"])]


def landing(lang, nom):
    e, t, v = html.escape, L[lang], LANDINGS[nom]
    que, resum, temes, _ = v[lang]
    slug, url = v["slug"], landing_url(lang, v["slug"])
    fitxer, fosc = next((p[1], p[2]) for p in PARTNERS if p[0] == nom)
    web = v.get("web") or WEBS.get(nom)
    ig = bool(web) and "instagram.com" in web
    faq = landing_faq(lang, nom)
    langs = ["ca", "es", "en"] + (["zh"] if nom == "Enlaza" else [])
    alts = "\n".join(f'<link rel="alternate" hreflang="{HTML_LANG[c]}" href="{landing_url(c, slug)}">' for c in langs)
    nav = " ".join(f'<a href="{landing_url(c, slug)[len(BASE):]}" hreflang="{HTML_LANG[c]}" lang="{HTML_LANG[c]}"{" aria-current=" + chr(34) + "page" + chr(34) if c == lang else ""}>{LANG_NAMES[c]}</a>' for c in langs)
    claus = FITXES.get(nom, ("", ""))[0].split()
    titol = f"{nom}: {que}"
    # dades de contacte
    dl, adr = [], None
    if v.get("adreca"):
        ciutat = v.get("ciutat", "Barcelona")
        lloc = ", ".join(x for x in (v["adreca"], f"{v['cp']} {ciutat}".strip()) if x)
        maps = "https://www.google.com/maps/search/?api=1&query=" + urllib.parse.quote(f"{nom} {lloc}")
        dl.append((t["adreca"], f'{e(lloc)}<br><a href="{e(maps)}" target="_blank" rel="noopener" data-kpi="map_click">{e(t["mapa"])}</a>'))
        adr = {"@type": "PostalAddress", "streetAddress": v["adreca"], "addressLocality": ciutat, "addressCountry": "ES", **({"postalCode": v["cp"]} if v["cp"] else {})}
    if v.get("tel"):
        dl.append((t["tel"], f'<a href="tel:+34{v["tel"].replace(" ", "")}" data-kpi="tel_click">{v["tel"]}</a>'))
    if v.get("hores"):
        dl.append((t["hores"], e((lambda h: h[0].upper() + h[1:])(v["hores"][["ca", "es", "en"].index(lang)]))))
    if v.get("mail"):
        dl.append((t["mail"], f'<a href="mailto:{v["mail"]}" data-kpi="mail_click">{v["mail"]}</a>'))
    if web:
        dl.append(("Instagram" if ig else t["web"], f'<a href="{e(web)}" target="_blank" rel="noopener" data-kpi="web_click">{e(re.sub(r"^https?://(www[.])?|/$", "", web))}</a>'))
    dades = ("" if not dl else '<section class="dades"><dl>' + "".join(f"<div><dt>{e(k)}</dt><dd>{x}</dd></div>" for k, x in dl)
             + f'</dl><p>{e(t["dades"].format(n=nom))}</p></section>')
    botons = "".join([f'<a class="btn" href="{e(web)}" target="_blank" rel="noopener" data-kpi="web_click">{e("Instagram" if ig else t["web"])}</a>' if web else "",
                      f'<a class="btn" href="tel:+34{v["tel"].replace(" ", "")}" data-kpi="tel_click">{e(t["truca"])} {v["tel"]}</a>' if v.get("tel") else ""])
    # altres partners: primer els del mateix sector, després els que segueixen a la llista
    i = [p[0] for p in PARTNERS].index(nom)
    volta = [p for p in PARTNERS[i + 1:] + PARTNERS[:i] if p[0] != "Enlaza"]
    altres = sorted(volta, key=lambda p: not set(claus) & set(FITXES.get(p[0], ("", ""))[0].split()))[:4]
    mes = "".join(f'<li><a href="{enllac(p[3], lang)}"><span{" class=" + chr(34) + "dk" + chr(34) if p[2] else ""}><img src="/assets/partners/{p[1]}" alt="" loading="lazy"></span>{e(p[0])}</a></li>' for p in altres)
    ld = {"@context": "https://schema.org", "@graph": [
        {"@type": "WebPage", "@id": url + "#page", "url": url, "name": titol, "description": resum, "inLanguage": HTML_LANG[lang], "dateModified": AVUI,
         "isPartOf": {"@type": "WebSite", "@id": BASE + "/#website", "url": BASE + "/", "name": "CB Grup Barna · Partners"},
         "publisher": {"@id": BASE + "/#club"}, "about": {"@id": landing_url("ca", slug) + "#marca"}},
        {"@type": v["org"], "@id": landing_url("ca", slug) + "#marca", "name": nom, "description": resum, "logo": f"{BASE}/assets/partners/{fitxer}",
         **({"image": f"{BASE}/assets/partners/{fitxer}"} if adr else {}), **({"url": web} if web else {}), **({"telephone": "+34" + v["tel"].replace(" ", "")} if v.get("tel") else {}),
         **({"email": v["mail"]} if v.get("mail") else {}), **({"address": adr} if adr else {})},
        {"@type": "SportsClub", "@id": BASE + "/#club", "name": "CB Grup Barna", "url": "https://cbgrupbarna.com/", "sponsor": {"@id": landing_url("ca", slug) + "#marca"}},
        {"@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": t["inici"], "item": page_url(lang)},
            {"@type": "ListItem", "position": 2, "name": nom, "item": url}]},
        {"@type": "FAQPage", "@id": url + "#faq", "inLanguage": HTML_LANG[lang],
         "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in faq]}]}
    faq_html = "\n".join(f'<details{" open" if i == 0 else ""}><summary>{e(q)}</summary><p>{e(a)}</p></details>' for i, (q, a) in enumerate(faq))
    sector = f" · {SECTORS[claus[0]][lang]}" if claus else ""
    return f"""<!DOCTYPE html>
<html lang="{HTML_LANG[lang]}">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>{e(titol)} | CB Grup Barna</title>
<meta name="description" content="{e(resum)}">
<meta name="robots" content="{"noindex, follow" if v.get("noindex") else "index, follow, max-snippet:-1, max-image-preview:large"}">
<link rel="canonical" href="{url}">
{alts}
<link rel="alternate" hreflang="x-default" href="{landing_url("ca", slug)}">
<meta property="og:type" content="website">
<meta property="og:title" content="{e(titol)}">
<meta property="og:description" content="{e(resum)}">
<meta property="og:url" content="{url}">
<meta property="og:locale" content="{OG_LOCALE[lang]}">
<meta property="og:image" content="{BASE}/assets/og-partners.jpg">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/assets/escut-club.png" type="image/png">
<meta name="theme-color" content="#E31E24">
<script>document.documentElement.className="js"</script>
<style>{LANDING_CSS}{LEAD_CSS}</style>
<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False).replace("</", "<" + chr(92) + "/")}</script>
<script type="speculationrules">{REGLES}</script>
</head>
<body class="landing" data-partner="{slug}">
<a class="salta" href="#contingut">{e(t["salta"])}</a>
<header>
  <a class="club" href="{PATHS[lang]}"><img src="/assets/escut-club.webp" alt="CB Grup Barna" width="88" height="117"><span>{e(t["inici"])}</span></a>
  <nav class="lang" aria-label="{e(t["idioma"])}">{nav}</nav>
</header>
<main id="contingut">
  <section class="hero">
    {PISTA}
    <div class="qui">
      <p class="ey">{e(t["ey"] + sector)}</p>
      <div class="logo{" dk" if fosc else ""}"><img src="/assets/partners/{fitxer}" alt="{e(nom)}"></div>
      <h1>{e(nom)} <span>{e(que)}</span></h1>
      <p class="resum">{e(resum)}</p>
      <div class="btns">{botons}</div>
    </div>
    {lead_form(lang, nom, slug, temes, v.get("sens", False))}
  </section>
  {dades}
  <section class="dubtes" id="faq">
    <h2>{e(t["faq"])}</h2>
    <div>
{faq_html}
    </div>
  </section>
  <section class="mes">
    <h2>{e(t["rel"])}</h2>
    <ul>{mes}</ul>
    <a class="btn" href="{PATHS[lang]}#marques">{e(t["tots"])}</a>
  </section>
</main>
<footer><span>{e(t["marca"])}</span><span><a href="mailto:voluntaris@cbgrupbarna.info">voluntaris@cbgrupbarna.info</a></span></footer>
<script src="/assets/lead.js" defer></script>
</body>
</html>
"""


def lead_fora():
    """Escriu el formulari a les pàgines de partners fetes a part. Cal passar-ho després de node eines/idiomes.js."""
    for nom, v in LEAD_FORA.items():
        for lang in ("ca", "es", "en"):
            f = ROOT / v["dir"] / ("" if lang == "ca" else lang) / "index.html"
            s = f.read_text(encoding="utf-8")
            a, b = s.index("<!-- LEAD -->") + 13, s.index("<!-- /LEAD -->")
            cos = (f'\n<style>{LEAD_CSS}  .lead-sec{{padding:clamp(40px,6vw,80px) 20px;display:grid;justify-items:center}}\n</style>\n<section class="lead-sec">'
                   + lead_form(lang, nom, v["dir"], v[lang], v.get("sens", False)) + '</section>\n<script src="/assets/lead.js" defer></script>\n')
            f.write_text(s[:a] + cos + s[b:], encoding="utf-8")


def write(path, text):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(text, encoding="utf-8")


def main():
    for lang in LANGS:
        target = ROOT / ("index.html" if lang == "ca" else f"{lang}/index.html")
        write(target, render(lang))

    write(ROOT / "partners/enlaza/zh/index.html", enlaza("zh"))
    for nom, v in LANDINGS.items():
        for lang in ("ca", "es", "en"):
            write(ROOT / "partners" / v["slug"] / ("" if lang == "ca" else lang) / "index.html", landing(lang, nom))
    lead_fora()

    urls = [page_url(c) for c in LANGS]
    sitemap = ['<?xml version="1.0" encoding="UTF-8"?>',
               '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"'
               ' xmlns:xhtml="http://www.w3.org/1999/xhtml">']
    for c in LANGS:
        alts = "".join(
            f'<xhtml:link rel="alternate" hreflang="{HTML_LANG[x]}" href="{page_url(x)}"/>' for x in LANGS
        )
        alts += f'<xhtml:link rel="alternate" hreflang="x-default" href="{page_url("ca")}"/>'
        sitemap.append(f"  <url><loc>{page_url(c)}</loc><lastmod>{AVUI}</lastmod><changefreq>monthly</changefreq>{alts}</url>")
    for href, idiomes in IDIOMES.items():
        ls = idiomes.split()
        adr = {l: BASE + href + ("" if l == "ca" else l + "/") for l in ls}
        alts = "".join(f'<xhtml:link rel="alternate" hreflang="{HTML_LANG[l]}" href="{adr[l]}"/>' for l in ls)
        alts += f'<xhtml:link rel="alternate" hreflang="x-default" href="{adr["ca"]}"/>'
        sitemap += [f"  <url><loc>{adr[l]}</loc><lastmod>{FITXES_DATA}</lastmod><changefreq>monthly</changefreq>{alts}</url>" for l in ls]
    # /mov/ és estàtica: idiomes amb ?lang=
    mov = {l: f"{BASE}/mov/" + ("" if l == "ca" else f"?lang={l}") for l in ("ca", "es", "en", "fr", "it", "ru")}
    alts = "".join(f'<xhtml:link rel="alternate" hreflang="{l}" href="{u}"/>' for l, u in mov.items())
    alts += f'<xhtml:link rel="alternate" hreflang="x-default" href="{mov["ca"]}"/>'
    sitemap += [f"  <url><loc>{u}</loc><lastmod>2026-12-28</lastmod><changefreq>monthly</changefreq>{alts}</url>" for u in mov.values()]
    sitemap.append(f"  <url><loc>{BASE}/innovacio/</loc><lastmod>2026-12-27</lastmod></url>")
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

> El CB Grup Barna és un club de bàsquet de base del Clot i Sant Martí, Barcelona, fundat el 1965. Aquesta web recull els seus partners (30 patrocinadors amb aportació econòmica) i col·laboradors (22 marques que aporten productes, serveis, descomptes o premis en espècie).

## Pàgines
- [Barna Partners: innovació en patrocini esportiu](https://barnapartners.eu/innovacio/): ecosistema digital del CB Grup Barna que connecta bàsquet de base, comerç local, famílies i visibilitat SEO, GEO i AEO.
- [Partners i col·laboradors (CA)]({page_url("ca")}): qui acompanya el club i els avantatges per a les famílies.
- [Partners i colaboradores (ES)]({page_url("es")})
- [Partners and collaborators (EN)]({page_url("en")})
- [合作伙伴与合作方 (ZH)]({page_url("zh")})
- [MOV Centre d'Entrenament (CA)](https://barnapartners.eu/mov/): força i mobilitat al Poblenou, partner del club. També [ES](https://barnapartners.eu/mov/?lang=es) i [EN](https://barnapartners.eu/mov/?lang=en).
- [Your Beauty Corner (CA)](https://barnapartners.eu/your-beauty-corner/): parafarmàcia i perfumeria a Sant Martí, partner del club, amb productes de la botiga en línia.
- [Aquamiga (CA)](https://barnapartners.eu/aquamiga/): osmosi inversa a Barcelona, partner del club. També [ES](https://barnapartners.eu/aquamiga/es/) i [EN](https://barnapartners.eu/aquamiga/en/).
- [Onlywell (CA)](https://barnapartners.eu/onlywell/): fabricant de cinta esportiva de Shenzhen, col·laborador del club. També [ES](https://barnapartners.eu/onlywell/es/), [EN](https://barnapartners.eu/onlywell/en/) i [ZH](https://barnapartners.eu/onlywell/zh/).
- [ZAMST (CA)](https://anafernandezduran78-dev.github.io/partnerszamst/): turmelleres i genolleres per al bàsquet, col·laborador del club.
- [Clínica Dental Bac de Roda (CA)](https://barnapartners.eu/bac-de-roda/): clínica dental de barri a Sant Martí, partner del club.

## Dades verificables
- Nom: CB Grup Barna
- Fundació: 1965
- Àmbit: El Clot i Sant Martí, Barcelona
- Marques: 52 (30 partners i 22 col·laboradors)
- Contacte per a partners i col·laboradors: voluntaris@cbgrupbarna.info
- WhatsApp del club: +34 698 425 153
- Pista: La Nau del Clot, Carrer de la Llacuna, 172, 08018 Barcelona
- Web principal del club: https://cbgrupbarna.com/
- Instagram: https://www.instagram.com/cbgrupbarna/
"""
    llms += "\n## Pàgines de partners\nCada partner té pàgina pròpia amb preguntes freqüents i formulari de consulta (CA, i /es/ i /en/ al final de l'adreça).\n" + "".join(
        f"- [{n}]({landing_url('ca', v['slug'])}): {v['ca'][0]}\n" for n, v in LANDINGS.items() if not v.get("noindex"))
    llms += "\n## Marques per sector\n" + "".join(f"- {s}: {', '.join(m)}\n" for s, m in marques_sector("ca") if m)
    llms += "\n## Preguntes freqüents\n" + "".join(f"\n### {q}\n{a}\n" for q, a in preguntes("ca"))
    write(ROOT / "llms.txt", llms)
    print("OK:", ", ".join(urls))


if __name__ == "__main__":
    main()
