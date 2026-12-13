/* =====================================================================
   CONFIGURACIÓ DE LA LANDING MOV × CB GRUP BARNA  (v2 · 29/11/2026)
   L'ÚNIC fitxer que cal tocar per:
   1) canviar l'oferta (VENTAJA)   2) activar el formulari (SF_CONFIG)
   Instruccions pas a pas: ../LEADS.md

   IDIOMES: ca (per defecte) · es · en · fr · it · ru
   ⚠️ Traduccions automàtiques (EN/FR/IT/RU i part de l'ES): revisar per nativa/natiu abans de publicar.
   ===================================================================== */

/* ---------------------------------------------------------------------
   1 · VENTAJA — avantatge per a famílies i jugadors/es del Barna
   ESTAT: segons proposta, PENDENT DE CONFIRMAR CONDICIONS.
   Cap preu, % ni codi és definitiu fins que Ana (i MOV) ho aprovin.
   Quan estigui aprovat: `aprovada: true` → les etiquetes "pendent"
   desapareixen i l'oferta entra al JSON-LD.
   Aquí només hi van condicions públiques de l'avantatge (res de dades internes).
   --------------------------------------------------------------------- */
window.VENTAJA = {
  aprovada: false,          // <- true quan Ana + MOV confirmin condicions
  exclusivo: true,          // Partner oficial I EXCLUSIU (confirmat verbalment per Ana el 29/11/2026)
  codi: 'BARNA-MOV',        // pendent d'aprovar per l'Ana
  caducitat: '',            // 'AAAA-MM-DD' quan es fixi. Buit = "pendent". Passada la data, el bloc s'amaga sol.
  enllac: 'https://www.movbcn.com/es',

  // Famílies (pares, mares i tutors vinculats al club)
  families: { descompte: 10 },

  // Jugadors/es del club: preus de sessió individual (€)
  jugadors: [
    { id: 'ses1',  abans: 60,  ara: 50,  perSessio: null },
    { id: 'bo5',   abans: null, ara: 235, perSessio: 47 },
    { id: 'bo10',  abans: 550, ara: 450, perSessio: 45 }
  ],

  // Extres per al club (els textos són a i18n.js → OFFER_TXT.extres)
  extres: ['masterclass', 'valoracions', 'prepFisica', 'prevencio', 'coordinacio']
};

/* ---------------------------------------------------------------------
   2 · SF_CONFIG — formulari Web-to-Lead de Salesforce
   Mentre `enabled` sigui false, el formulari NO envia res: valida,
   mostra el missatge de gràcies i un avís de "mode demostració".
   Els camps personalitzats es posen pel seu ID de Web-to-Lead (00N…),
   que dona Salesforce a Configuració > Web-to-Lead > Crear formulari.
   Un camp a '' no s'envia (la info va igualment a "description").
   --------------------------------------------------------------------- */
window.SF_CONFIG = {
  enabled: false,           // <- true per enviar de veritat a Salesforce
  action: 'https://webto.salesforce.com/servlet/servlet.WebToLead?encoding=UTF-8',
  // ⚠️ CONFIRMAR ORG AMB ANA:
  //   alias cbgb  → oid 00Dd100000FAQVG  (podria ser l'org de PROVA)
  //   alias cbgb2 → oid 00Dd100000FNKrv  (podria ser la DEFINITIVA)
  // Els IDs 00N dels camps són propis de cada org: si es canvia d'org, cal canviar-los tots.
  oid: '00Dd100000FAQVG',
  leadSource: 'Agencia Barna', // ha d'existir com a valor del picklist LeadSource
  partner: 'mov',
  debug: false,             // true = Salesforce envia un correu de depuració a debugEmail
  debugEmail: '',

  // name="" de cada camp personalitzat. Substituir pels 00N… reals.
  fields: {
    partner:          'Partner__c',        // mov
    codigo:           'Codigo__c',         // BARNA-MOV (o el que escrigui)
    idioma:           'Idioma__c',         // ca / es / en / fr / it / ru
    interes:          'Interes__c',        // Classes en grup / Entrenament personal / Preparació física jugador/a / Nutrició / Empresa
    relacio:          'Relacion_Barna__c', // Família del club / Jugador/a del club / Seguidor/a / Cap
    franja:           'Franja__c',         // Matí / Tarda / Dissabte
    truquem:          'Quiere_llamada__c', // 1 si vol trucada
    consentiment:     'Consentimiento_texto__c',
    consentimentData: 'Consentimiento_fecha__c',
    ofertes:          'Acepta_ofertas_partners__c',
    utm_source:       'utm_source__c',
    utm_medium:       'utm_medium__c',
    utm_campaign:     'utm_campaign__c',
    utm_content:      'utm_content__c',
    utm_term:         'utm_term__c'
  }
};

/* ---------------------------------------------------------------------
   3 · KPI — medició (estàndard ../../ESTANDAR-RESENAS-KPIS.md)
   websiteId: el dona Umami Cloud en crear el "website" de la landing.
   Mentre estigui buit NO s'envia res. Prova: obre la landing amb
   ?kpi=debug i mira la consola del navegador.
   Enllaç de ressenya Google (Place ID verificat 01/12/2026):
   https://search.google.com/local/writereview?placeid=ChIJ_V-d0fKjpBIRScXXsgaOqAQ
   --------------------------------------------------------------------- */
window.KPI = {
  websiteId: '',            // <- PENDENT: crear a cloud.umami.is (Ana)
  partner: 'mov',
  partnerHost: 'movbcn.com'
};
