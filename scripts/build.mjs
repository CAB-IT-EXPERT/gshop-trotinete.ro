import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DIST = path.join(ROOT, "dist");
const apacheConfig = path.join(DIST, ".htaccess");
if (!fs.existsSync(apacheConfig)) {
  fs.mkdirSync(DIST, { recursive: true });
  fs.copyFileSync(path.join(ROOT, "hosting", "apache.htaccess.example"), apacheConfig, fs.constants.COPYFILE_EXCL);
}
const config = JSON.parse(fs.readFileSync(path.join(ROOT, "config", "site.config.json"), "utf8"));
const checkedDate = "2026-09-14";

const services = [
  {
    number: "01", icon: "search", short: "Diagnoză electrică", slug: "diagnoza-trotinete-electrice",
    title: "Diagnoză trotinete electrice în București și Ilfov",
    description: "Când trotineta nu pornește, se oprește în mers sau afișează o eroare, începem prin clarificarea simptomelor și verificarea sistemelor relevante.",
    summary: "Identificăm cauza probabilă și îți explicăm opțiunile înainte de intervenție.",
    symptoms: ["Trotineta nu pornește sau pornește intermitent", "Se oprește în mers ori nu mai accelerează", "Apare un cod de eroare pe display", "Lumini, accelerație sau alte comenzi nu răspund corect"],
    checks: ["Informațiile despre marcă, model și momentul apariției problemei", "Conexiunile și componentele legate de simptom", "Codurile de eroare disponibile și comportamentul observabil", "Opțiunile de remediere care pot fi confirmate după verificare"],
    cost: "Costul depinde de cauza identificată, accesul la componenta afectată și piesele compatibile. Îți comunicăm ce presupune intervenția înainte să continuăm.",
    send: "Trimite marca, modelul, codul de eroare exact și descrie ce se întâmpla înainte ca problema să apară."
  },
  {
    number: "02", icon: "wheel", short: "Anvelope și camere", slug: "schimb-anvelope-camere-trotinete",
    title: "Schimb anvelope și camere pentru trotinete",
    description: "Pentru o roată care pierde aer, o pană sau o anvelopă uzată, verificăm tipul roții și compatibilitatea piesei înainte de montaj.",
    summary: "Verificăm roata, anvelopa și camera pentru a alege intervenția potrivită.",
    symptoms: ["Roata pierde aer sau presiunea scade repetat", "Camera este perforată ori valva pare deteriorată", "Anvelopa este crăpată, tăiată sau foarte uzată", "Roata vibrează ori nu rulează uniform"],
    checks: ["Dimensiunea și tipul anvelopei", "Starea camerei, valvei și suprafeței interioare", "Janta și poziționarea corectă a anvelopei", "Compatibilitatea piesei cu modelul trotinetei"],
    cost: "Costul variază după dimensiunea roții, tipul anvelopei, poziția motorului și piesa necesară. Confirmăm detaliile după model și verificare.",
    send: "Trimite marca, modelul, dimensiunea scrisă pe anvelopă și o descriere a felului în care pierde aer."
  },
  {
    number: "03", icon: "brake", short: "Frâne și reglaje", slug: "reparatii-frane-trotinete",
    title: "Reparații frâne și reglaje pentru trotinete",
    description: "Frânarea slabă, zgomotele sau atingerea discului pot avea cauze diferite. Verificăm componentele relevante și discutăm soluția potrivită.",
    summary: "Controlăm răspunsul frânei și componentele care influențează oprirea.",
    symptoms: ["Frâna nu ține sau maneta are cursă neobișnuită", "Se aud scârțâituri ori frecări la roată", "Discul pare să atingă sau roata se învârte greu", "Frânarea este inegală sau apar vibrații"],
    checks: ["Starea plăcuțelor, discului și etrierului, după sistem", "Cablul, maneta și reglajele accesibile", "Alinierea componentelor și comportamentul roții", "Necesitatea unei piese compatibile sau a unui reglaj"],
    cost: "Costul depinde de tipul frânei, piesele uzate și reglajele necesare. Nu începem o intervenție suplimentară fără să discutăm înainte.",
    send: "Spune marca, modelul, ce frână este afectată și descrie zgomotul sau comportamentul manetei."
  },
  {
    number: "04", icon: "battery", short: "Baterii și încărcare", slug: "baterii-incarcare-trotinete",
    title: "Probleme cu bateria și încărcarea trotinetei",
    description: "Dacă trotineta nu se încarcă, autonomia s-a schimbat sau alimentarea este instabilă, clarificăm simptomele fără recomandări riscante de desfacere acasă.",
    summary: "Verificăm simptomele de alimentare și încărcare înainte de a recomanda o soluție.",
    symptoms: ["Trotineta nu începe încărcarea", "Indicatorul încărcătorului are un comportament neobișnuit", "Autonomia a scăzut evident față de utilizarea obișnuită", "Trotineta se oprește când bateria indică încă energie"],
    checks: ["Încărcătorul și simptomele observate la conectare", "Conectorii accesibili și traseul de alimentare relevant", "Comportamentul bateriei în condiții sigure", "Compatibilitatea unei eventuale componente de înlocuire"],
    cost: "Costul poate depinde de încărcător, conectori, baterie, sistemul de management și accesul la componente. Confirmăm opțiunile numai după verificare.",
    send: "Trimite marca, modelul, ce indică display-ul și încărcătorul și de când observi problema. Nu desface bateria."
  },
  {
    number: "05", icon: "chip", short: "Controler și display", slug: "controler-display-trotinete",
    title: "Reparații controler și display pentru trotinete",
    description: "Erorile pe display, lipsa accelerației sau comenzile instabile pot implica mai multe componente. Diagnoza corectă precede orice înlocuire.",
    summary: "Corelăm mesajele de pe display cu simptomele și conexiunile relevante.",
    symptoms: ["Display-ul nu pornește sau se stinge", "Apare o eroare ori informațiile afișate sunt instabile", "Accelerația nu răspunde sau puterea dispare", "Butoanele, luminile ori comunicarea dintre componente nu funcționează normal"],
    checks: ["Codul de eroare și secvența în care apare", "Conexiunile și cablajele asociate simptomului", "Compatibilitatea dintre display, controler și model", "Dacă este necesară repararea, reglarea sau înlocuirea unei componente"],
    cost: "Costul diferă în funcție de componentă, compatibilitate și complexitatea accesului. Discutăm varianta recomandată înainte de intervenție.",
    send: "Trimite marca, modelul, o fotografie a erorii în WhatsApp și spune dacă problema apare permanent sau doar uneori."
  },
  {
    number: "06", icon: "wrench", short: "Revizie completă", slug: "revizie-trotinete-electrice",
    title: "Revizie pentru trotinete electrice",
    description: "O revizie pornește de la starea reală a trotinetei și de la problemele observate, fără intervale universale sau promisiuni standard.",
    summary: "Trecem prin elementele relevante pentru rulare, frânare și funcționare electrică.",
    symptoms: ["Au apărut jocuri, zgomote sau vibrații", "Frânarea ori rularea nu mai sunt ca înainte", "Trotineta a fost folosită intens sau a stat mult timp", "Vrei o verificare înainte de a reveni la utilizarea obișnuită"],
    checks: ["Roți, anvelope și elementele vizibile de rulare", "Frâne, direcție și sistem de pliere", "Comenzi, lumini și simptome electrice observabile", "Intervențiile care merită discutate separat"],
    cost: "Costul depinde de starea trotinetei și de intervențiile identificate. Primești explicații înainte de lucrările care depășesc verificarea convenită.",
    send: "Trimite marca, modelul, principalele simptome și spune când a fost folosită ultima dată fără probleme."
  }
];

const serviceFaqs = {
  "diagnoza-trotinete-electrice": [
    ["Ce informații ajută dacă trotineta nu pornește?", "Trimite marca, modelul, ce indică display-ul și dacă problema a apărut brusc sau treptat. Menționează și comportamentul la încărcare, fără să desfaci bateria ori componentele electrice."],
    ["Pot trimite fotografia codului de eroare?", "Da. O fotografie clară a display-ului și codul exact pot fi adăugate în conversația WhatsApp, împreună cu descrierea momentului în care apare eroarea."],
    ["Diagnoza înseamnă automat că începe reparația?", "Nu. După verificare discutăm cauza probabilă, intervenția și costul. Continuăm numai după acordul tău."]
  ],
  "schimb-anvelope-camere-trotinete": [
    ["Ce trebuie să trimit dacă roata pierde aer?", "Spune marca, modelul, roata afectată și dimensiunea scrisă pe anvelopă. O fotografie cu anvelopa și valva ajută la clarificarea tipului de roată."],
    ["Puteți confirma camera sau anvelopa doar după fotografie?", "Fotografia ajută, dar compatibilitatea se confirmă după model, dimensiune și tipul ansamblului. Nu presupunem că două piese cu aspect apropiat sunt interschimbabile."],
    ["Mai pot folosi trotineta dacă anvelopa este tăiată sau deformată?", "Este mai sigur să oprești utilizarea până la verificare atunci când anvelopa este tăiată, deformată sau pierde presiune rapid."]
  ],
  "reparatii-frane-trotinete": [
    ["Ce informații ajută dacă discul de frână freacă?", "Spune ce roată este afectată, dacă zgomotul apare permanent sau doar la frânare și dacă roata se învârte greu. O scurtă înregistrare video poate fi trimisă pe WhatsApp."],
    ["Pot continua să folosesc trotineta dacă frâna nu ține?", "Nu recomandăm utilizarea când frânarea este slabă, inegală sau imprevizibilă. Oprește folosirea și solicită o verificare înainte de a reveni pe drum."],
    ["Cum se stabilește costul reparației frânei?", "Costul depinde de tipul frânei, piesele uzate și reglajele necesare. Îți comunicăm ce presupune intervenția înainte să continuăm."]
  ],
  "baterii-incarcare-trotinete": [
    ["Ajută să aduc și încărcătorul?", "Dacă problema ține de încărcare, spune-ne ce indică încărcătorul și confirmă pe WhatsApp ce trebuie adus pentru verificare. Nu conecta un încărcător incompatibil."],
    ["Pot desface bateria acasă pentru o verificare rapidă?", "Nu. Bateriile pot prezenta riscuri electrice și termice. Limitează-te la simptomele observabile și nu desface pachetul bateriei."],
    ["Autonomia scăzută înseamnă sigur că bateria trebuie înlocuită?", "Nu neapărat. Autonomia poate fi influențată de mai mulți factori, iar recomandarea corectă se face după model, simptome și verificare."]
  ],
  "controler-display-trotinete": [
    ["Ce să trimit când apare o eroare pe display?", "Trimite o fotografie clară, codul exact, marca și modelul, plus momentul în care apare: la pornire, la accelerare, în mers sau la conectarea încărcătorului."],
    ["O eroare pe display înseamnă că display-ul trebuie schimbat?", "Nu. Mesajul poate indica o problemă în altă componentă sau conexiune. Corelăm codul cu simptomele înainte de a recomanda o piesă."],
    ["Cum descriu o problemă care apare doar uneori?", "Notează cât de des apare, în ce condiții și ce comenzi nu mai răspund. Aceste detalii pot restrânge verificările necesare."]
  ],
  "revizie-trotinete-electrice": [
    ["Când este utilă o revizie?", "O revizie este utilă când apar jocuri, zgomote, vibrații, modificări ale frânării sau după o perioadă lungă în care trotineta nu a fost folosită. Nu folosim un interval universal pentru toate modelele."],
    ["Ce elemente pot fi verificate la revizie?", "Verificarea pornește de la starea reală și poate include rularea, anvelopele, frânele, direcția, sistemul de pliere, comenzile și simptomele electrice observabile."],
    ["Reparațiile identificate sunt incluse automat?", "Nu. Intervențiile suplimentare sunt explicate și discutate separat, iar lucrările încep numai după acordul tău."]
  ]
};

const relatedServiceSlugs = {
  "diagnoza-trotinete-electrice": ["baterii-incarcare-trotinete", "controler-display-trotinete"],
  "schimb-anvelope-camere-trotinete": ["reparatii-frane-trotinete", "revizie-trotinete-electrice"],
  "reparatii-frane-trotinete": ["schimb-anvelope-camere-trotinete", "revizie-trotinete-electrice"],
  "baterii-incarcare-trotinete": ["diagnoza-trotinete-electrice", "controler-display-trotinete"],
  "controler-display-trotinete": ["diagnoza-trotinete-electrice", "baterii-incarcare-trotinete"],
  "revizie-trotinete-electrice": ["reparatii-frane-trotinete", "schimb-anvelope-camere-trotinete"]
};

const homepageFaqs = [
  ["Cât durează reparația unei trotinete electrice?", "Durata depinde de problemă, model și disponibilitatea pieselor compatibile. După clarificare și verificare îți comunicăm o estimare realistă."],
  ["Cum se stabilește costul reparației?", "Costul se confirmă după ce aflăm modelul și simptomele, deoarece verificările și piesele necesare pot fi diferite. Îți explicăm ce presupune intervenția înainte să continuăm."],
  ["Reparați trotinete Xiaomi, Ninebot, KuKirin sau Kugoo?", "Verificăm solicitări pentru aceste mărci și alte modele populare, iar compatibilitatea intervenției se confirmă după marca și modelul exact al trotinetei."],
  ["În ce zone din București și Ilfov oferiți service?", "Site-ul se adresează clienților din sectoarele 1–6 și din localități precum Voluntari, Chiajna, Bragadiru, Popești-Leordeni și Pantelimon. Spune-ne localitatea pentru a primi pașii potriviți."],
  ["Ce informații să trimit pe WhatsApp?", "Trimite marca, modelul, zona, problema observată și orice cod de eroare vizibil. Fotografiile pot fi adăugate direct în conversația WhatsApp."],
  ["Ce fac dacă frâna nu ține sau anvelopa este deteriorată?", "Oprește utilizarea dacă frânarea este nesigură, anvelopa este tăiată sau roata pierde aer rapid. Descrie problema și solicită o verificare înainte să revii pe drum."]
];

const serviceHeadings = {
  "diagnoza-trotinete-electrice": ["Semne că trotineta are nevoie de diagnoză", "Ce verificăm când trotineta nu pornește", "Ce influențează costul diagnozei", "Detalii care ne ajută să identificăm problema"],
  "schimb-anvelope-camere-trotinete": ["Pană, pierdere de aer sau anvelopă uzată?", "Ce verificăm la roată, cameră și anvelopă", "Ce influențează costul schimbului", "Ce informații să trimiți despre roată"],
  "reparatii-frane-trotinete": ["Semne că frânele trebuie verificate", "Ce verificăm la sistemul de frânare", "Ce influențează costul intervenției", "Cum să descrii problema frânei"],
  "baterii-incarcare-trotinete": ["Semne ale unei probleme de alimentare", "Ce verificăm la baterie și încărcare", "Ce influențează costul verificării", "Ce să ne spui despre încărcare"],
  "controler-display-trotinete": ["Erori și comenzi care nu răspund", "Ce verificăm la display și controler", "Ce influențează costul electronicii", "Detalii utile despre codul de eroare"],
  "revizie-trotinete-electrice": ["Când este utilă o revizie", "Ce poate include verificarea trotinetei", "Cum se stabilesc intervențiile necesare", "Ce simptome să menționezi înainte de revizie"]
};

const genericMessage = "Bună! Am nevoie de ajutor cu o trotinetă electrică. Vă contactez de pe gshop-trotinete.ro.";
const wa = (message = genericMessage) => `https://wa.me/${config.whatsappNumber}?text=${encodeURIComponent(message)}`;
const tel = `tel:${config.phoneE164}`;
const icon = (name, className = "icon") => `<svg class="${className}${name === "whatsapp" ? " icon-whatsapp" : ""}" aria-hidden="true" focusable="false"><use href="/assets/icons/icons.svg#${name}"></use></svg>`;

function head({ title, description, pathname = "/", noindex = false, schema = [], hasContactForm = false }) {
  const canonical = `${config.domain}${pathname}`;
  const robots = noindex ? `<meta name="robots" content="noindex,follow">` : `<meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1">`;
  const tagManagerHead = config.analytics?.provider === "google-tag-manager" && config.analytics?.containerId
    ? `<!-- Google Tag Manager -->
  <script src="/assets/js/gtm-loader.js"></script>
  <!-- End Google Tag Manager -->`
    : "";
  return `<!doctype html>
<html lang="ro" class="no-js">
<head>
  ${tagManagerHead}
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
  <title>${title}</title>
  <meta name="description" content="${description}">
  ${robots}
  <link rel="canonical" href="${canonical}">
  <meta property="og:locale" content="ro_RO">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="G-Shop">
  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${description}">
  <meta property="og:url" content="${canonical}">
  <meta name="theme-color" content="#07183f">
  <link rel="icon" type="image/png" sizes="192x192" href="/assets/images/favicon-192.png">
  <link rel="apple-touch-icon" href="/assets/images/favicon-192.png">
  <link rel="manifest" href="/site.webmanifest">
  <link rel="preload" href="/assets/fonts/manrope-latin.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="/assets/fonts/sora-latin.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="/assets/css/styles.css?v=20260925b">
  <script>document.documentElement.className='js';</script>
  <script src="/assets/js/main.js?v=20260915b" defer></script>
  ${hasContactForm ? `<script src="/assets/js/contact.js?v=20260913b" defer></script>` : ""}
  ${schema.length ? `<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@graph": schema })}</script>` : ""}
</head>`;
}

function header(onHomepage = false) {
  const servicesHref = onHomepage ? "/#servicii" : "/servicii/";
  const zonesHref = onHomepage ? "/#zone" : "/zone-acoperite/";
  const contactHref = onHomepage ? "/#contact" : "/contact/";
  const tagManagerBody = config.analytics?.provider === "google-tag-manager" && config.analytics?.containerId
    ? `<!-- Google Tag Manager (noscript) -->
  <noscript><iframe src="https://www.googletagmanager.com/ns.html?id=${config.analytics.containerId}" height="0" width="0" style="display:none;visibility:hidden" title="Google Tag Manager"></iframe></noscript>
  <!-- End Google Tag Manager (noscript) -->`
    : "";
  return `<body>
  ${tagManagerBody}
  <a class="skip-link" href="#continut">Sari la conținut</a>
  <header class="site-header" data-header>
    <div class="header-inner">
      <a class="brand" href="/" aria-label="G-Shop, pagina principală"><img src="/assets/images/logo.webp" alt="G-Shop" width="520" height="160"><span>Service trotinete</span></a>
      <nav class="desktop-nav" aria-label="Navigație principală">
        <a href="${servicesHref}">Servicii</a><a href="/#cum-lucram">Cum lucrăm</a><a href="${zonesHref}">Zone acoperite</a><a href="${contactHref}">Contact</a>
      </nav>
      <a class="button button-primary header-call track-phone" data-cta="header" href="${tel}" aria-label="Sună G-Shop la ${config.phoneDisplay}">${icon("phone")}<span>Sună acum</span></a>
      <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="mobile-menu" aria-label="Deschide meniul" data-menu-toggle>${icon("menu")}<span class="sr-only">Meniu</span></button>
    </div>
    <nav id="mobile-menu" class="mobile-nav" aria-label="Navigație mobilă" hidden data-mobile-menu>
      <a href="${servicesHref}">Servicii</a><a href="/#cum-lucram">Cum lucrăm</a><a href="${zonesHref}">Zone acoperite</a><a href="${contactHref}">Contact</a>
      <a href="${tel}" class="mobile-phone track-phone" data-cta="mobile-menu">${icon("phone")} ${config.phoneDisplay}</a>
    </nav>
    <span class="scroll-progress" aria-hidden="true"></span>
  </header>`;
}

function footer() {
  return `<footer class="site-footer">
    <div class="footer-inner">
      <div class="footer-proof reveal" aria-label="Principiile service-ului"><span>${icon("search")}<strong>Diagnostic explicat clar</strong></span><span>${icon("cost")}<strong>Cost discutat înainte</strong></span><span>${icon("shield")}<strong>Intervenție doar cu acord</strong></span></div>
      <div class="footer-main">
        <div class="footer-brand reveal" style="--delay:0ms">
          <a class="footer-logo" href="/" aria-label="G-Shop, pagina principală"><img src="/assets/images/logo-icon.webp" alt="" width="204" height="256"><span class="footer-wordmark"><strong><b>G-</b>Shop</strong><small>Service trotinete</small></span></a>
          <p>Reparații pentru trotinete electrice în București și Ilfov, cu explicații clare înainte de intervenție.</p>
          <a class="footer-credit" href="https://cab-it.ro/" target="_blank" rel="noopener noreferrer" aria-label="Designed by cab-it.ro — deschide site-ul într-o filă nouă"><span class="footer-credit-mark"><img src="/assets/images/cab-it-logo.png" alt="" width="512" height="512"></span><span class="footer-credit-copy"><small>Designed by</small><strong>cab-it.ro</strong></span><span class="footer-credit-arrow" aria-hidden="true">↗</span></a>
        </div>
        <nav class="footer-links reveal" style="--delay:70ms" aria-label="Linkuri utile">
          <div class="footer-column"><p>Explorează</p><a href="/servicii/">Servicii</a><a href="/zone-acoperite/">Zone acoperite</a></div>
          <div class="footer-column"><p>Informații</p><a href="/contact/">Contact</a><a href="/confidentialitate/">Confidențialitate</a></div>
        </nav>
        <div class="footer-contact reveal" style="--delay:140ms">
          <p class="footer-kicker">CONTACT RAPID</p><h2>Spune-ne ce s‑a întâmplat.</h2>
          <a class="footer-phone track-phone" data-cta="footer" href="${tel}"><span class="footer-action-icon">${icon("phone")}</span><span><small>Sună acum</small><strong>${config.phoneDisplay}</strong></span></a>
          <a class="footer-whatsapp track-whatsapp" data-cta="footer" href="${wa()}">${icon("whatsapp")}<span>Scrie pe WhatsApp</span>${icon("arrow")}</a>
        </div>
      </div>
      <div class="footer-bottom reveal"><p>© ${new Date().getFullYear()} G-Shop. Toate drepturile rezervate.</p><p class="footer-location">Service trotinete electrice <span aria-hidden="true">•</span> București și Ilfov</p></div>
    </div>
  </footer>
  <a class="whatsapp-float track-whatsapp" data-cta="floating" href="${wa()}" aria-label="Scrie pe WhatsApp la G-Shop" data-tooltip="Scrie pe WhatsApp">${icon("whatsapp")}</a>
</body>
</html>`;
}

function buttons(section, message = genericMessage) {
  return `<div class="button-row">
    <a class="button button-primary track-phone" data-cta="${section}" href="${tel}">${icon("phone")}Sună acum</a>
    <a class="button button-whatsapp track-whatsapp" data-cta="${section}" href="${wa(message)}">${icon("whatsapp")}Scrie pe WhatsApp</a>
  </div>`;
}

function cta() {
  return `<section class="final-cta section-shell reveal" aria-labelledby="final-cta-title" data-final-cta>
    <div class="final-cta-copy"><p class="eyebrow eyebrow-light">CONTACT</p><h2 id="final-cta-title">Hai să o punem din nou în mișcare.</h2><p>Spune-ne modelul trotinetei și problema observată.</p>${buttons("final-cta")}</div>
    <img src="/assets/images/logo-icon.webp" width="204" height="256" alt="" aria-hidden="true">
  </section>`;
}

function contactForm(prefix = "contact") {
  const options = (values) => `<option value="">Alege o opțiune</option>${values.map(value => `<option value="${value}">${value}</option>`).join("")}`;
  return `<section id="contact" class="contact-section section-shell reveal" aria-labelledby="${prefix}-title">
    <div class="contact-intro"><div class="section-heading"><p class="eyebrow">CONTACT</p><h2 id="${prefix}-title">Descrie problema.<span>Îți spunem ce urmează.</span></h2><p>Trimite detaliile pe care le știi. Mesajul se deschide în WhatsApp și îl verifici înainte de trimitere.</p></div><ul class="contact-trust-list"><li>${icon("search")}<span><strong>Clarificăm problema</strong><small>Începem de la simptomele observate.</small></span></li><li>${icon("shield")}<span><strong>Discutăm costul înainte</strong><small>Continui numai după ce știi ce implică.</small></span></li><li>${icon("check")}<span><strong>Intervenim doar cu acordul tău</strong><small>Nu pornim lucrări suplimentare neconfirmate.</small></span></li></ul><a class="contact-direct track-phone" data-cta="form-intro" href="${tel}">${icon("phone")}<span><small>Preferi să vorbești direct?</small><strong>${config.phoneDisplay}</strong></span>${icon("arrow")}</a></div>
    <form class="contact-form" data-whatsapp-form novalidate>
      <div class="form-heading"><span class="form-heading-icon">${icon("message")}</span><div class="form-heading-copy"><strong>Detalii pentru diagnostic</strong><span>Completează cât știi despre trotinetă.</span></div><span class="form-channel">${icon("whatsapp")} WhatsApp</span></div>
      <div class="field"><label for="${prefix}-brand">Marca trotinetei</label><select id="${prefix}-brand" name="brand" required aria-describedby="${prefix}-brand-error">${options(["Xiaomi","Ninebot / Segway","KuKirin","Kugoo","Altă marcă","Nu știu"])}</select><p class="field-error" id="${prefix}-brand-error" data-error-for="brand"></p></div>
      <div class="field"><label for="${prefix}-model">Model <span>opțional</span></label><input id="${prefix}-model" name="model" type="text" maxlength="80" placeholder="G2, M365, Max G30" aria-describedby="${prefix}-model-help ${prefix}-model-error"><small id="${prefix}-model-help">Îl poți găsi, de obicei, pe eticheta trotinetei.</small><p class="field-error" id="${prefix}-model-error" data-error-for="model"></p></div>
      <div class="field"><label for="${prefix}-name">Nume <span>opțional</span></label><input id="${prefix}-name" name="name" type="text" autocomplete="name" maxlength="60" aria-describedby="${prefix}-name-help ${prefix}-name-error"><small id="${prefix}-name-help">Cum vrei să ne adresăm.</small><p class="field-error" id="${prefix}-name-error" data-error-for="name"></p></div>
      <div class="field"><label for="${prefix}-area">Zona</label><select id="${prefix}-area" name="area" required aria-describedby="${prefix}-area-error">${options(config.areas)}</select><p class="field-error" id="${prefix}-area-error" data-error-for="area"></p></div>
      <div class="field"><label for="${prefix}-problem">Ce problemă are trotineta?</label><textarea id="${prefix}-problem" name="problem" rows="5" minlength="10" maxlength="1000" required aria-describedby="${prefix}-problem-help ${prefix}-problem-error"></textarea><small id="${prefix}-problem-help">De exemplu: roata pierde aer, nu mai pornește sau apare o eroare pe display.</small><p class="field-error" id="${prefix}-problem-error" data-error-for="problem"></p></div>
      <div class="form-footer"><p class="form-note">Se deschide WhatsApp cu mesajul completat. Îl poți verifica și trimite de acolo. <a href="/confidentialitate/">Cum sunt folosite datele</a>.</p><div class="form-actions"><button class="button button-whatsapp" type="submit" disabled data-submit>${icon("whatsapp")}Continuă în WhatsApp</button><button class="button button-quiet" type="button" disabled data-copy>${icon("copy")}Copiază mesajul</button></div><p class="copy-status" role="status" aria-live="polite" data-copy-status></p></div>
    </form>
    <noscript><p class="noscript-note">Formularul are nevoie de JavaScript pentru a compune mesajul fără să salveze datele. Poți folosi <a href="${wa()}">mesajul WhatsApp generic</a> sau poți suna la <a href="${tel}">${config.phoneDisplay}</a>.</p></noscript>
  </section>`;
}

function homepage() {
  const title = "Reparații trotinete electrice București și Ilfov | G-Shop";
  const description = "Reparații trotinete electrice în București și Ilfov: diagnoză, frâne, anvelope, baterii și electronică. Sună sau scrie-ne pe WhatsApp.";
  const serviceCatalog = services.map(service => ({
    "@type": "Offer",
    itemOffered: {
      "@type": "Service",
      name: service.title,
      url: `${config.domain}/servicii/${service.slug}/`
    }
  }));
  const schema = [
    { "@type": "Organization", "@id": `${config.domain}/#organization`, name: config.name, url: `${config.domain}/`, telephone: config.phoneE164, logo: `${config.domain}/assets/images/logo-icon.webp`, areaServed: [{ "@type": "City", name: "București" }, { "@type": "AdministrativeArea", name: "Ilfov" }], contactPoint: { "@type": "ContactPoint", telephone: config.phoneE164, contactType: "customer service", areaServed: ["București", "Ilfov"], availableLanguage: "ro-RO" } },
    { "@type": "WebSite", "@id": `${config.domain}/#website`, url: `${config.domain}/`, name: config.name, publisher: { "@id": `${config.domain}/#organization` }, inLanguage: "ro-RO" },
    { "@type": "WebPage", "@id": `${config.domain}/#webpage`, url: `${config.domain}/`, name: title, description, isPartOf: { "@id": `${config.domain}/#website` }, about: { "@id": `${config.domain}/#service` }, dateModified: checkedDate, inLanguage: "ro-RO" },
    { "@type": "Service", "@id": `${config.domain}/#service`, name: "Reparații trotinete electrice în București și Ilfov", serviceType: "Diagnoză, reparații și revizii pentru trotinete electrice", provider: { "@id": `${config.domain}/#organization` }, areaServed: [{ "@type": "City", name: "București" }, { "@type": "AdministrativeArea", name: "Ilfov" }], url: `${config.domain}/servicii/`, hasOfferCatalog: { "@type": "OfferCatalog", name: "Servicii pentru trotinete electrice", itemListElement: serviceCatalog } },
    { "@type": "FAQPage", "@id": `${config.domain}/#faq`, mainEntity: homepageFaqs.map(faq => ({ "@type": "Question", name: faq[0], acceptedAnswer: { "@type": "Answer", text: faq[1] } })) }
  ];
  const serviceRows = services.map((service, index) => `<details class="accordion-row reveal" ${index === 0 ? "open" : ""} style="--delay:${index * 45}ms"><summary><span class="row-number">${service.number}</span><span class="round-icon">${icon(service.icon)}</span><span class="row-title">${service.short}</span><span class="plus" aria-hidden="true"></span></summary><div class="accordion-content"><div><p>${service.description}</p><div class="inline-actions"><a class="service-detail-link" href="/servicii/${service.slug}/">Detalii despre ${service.short.toLowerCase()} ${icon("arrow", "icon icon-small")}</a><a class="inline-whatsapp track-whatsapp" data-cta="service-${service.slug}" href="${wa(`Bună! Am o întrebare despre serviciul „${service.short}” pentru trotineta mea. Vă contactez de pe gshop-trotinete.ro.`)}">${icon("whatsapp")}Întreabă pe WhatsApp</a></div></div></div></details>`).join("");
  return `${head({ title, description, schema, hasContactForm: true })}${header(true)}
  <main id="continut">
    <section class="hero section-shell" aria-labelledby="hero-title">
      <div class="hero-copy"><p class="eyebrow">SERVICE TROTINETE · BUCUREȘTI ȘI ILFOV</p><h1 id="hero-title" aria-label="Reparații trotinete electrice în București și Ilfov"><span class="hero-title-service">Reparații trotinete <b>electrice</b></span> <span class="hero-title-location"><span class="type-copy" aria-hidden="true" data-type-effect data-type-text="în București și Ilfov">în București și Ilfov</span><span class="type-cursor" aria-hidden="true"></span></span></h1><p class="hero-lead">Diagnoză și reparații pentru frâne, anvelope, camere, baterii, încărcare, controler și display. Discutăm intervenția și costul înainte să începem.</p>${buttons("hero")}</div>
      <div class="hero-visual"><span class="hero-g" aria-hidden="true">G</span><picture><source media="(max-width:600px)" srcset="/assets/images/hero-scooter-520.webp"><img src="/assets/images/hero-scooter-820.webp" srcset="/assets/images/hero-scooter-520.webp 520w, /assets/images/hero-scooter-820.webp 820w, /assets/images/hero-scooter-1120.webp 1120w" sizes="(max-width:720px) 82vw, 48vw" width="820" height="820" alt="Trotinetă electrică pregătită pentru verificare la G-Shop" fetchpriority="high"></picture><span class="hero-status" aria-hidden="true"><b>Service electric</b><em>București + Ilfov</em></span></div>
      <ul class="hero-benefits" aria-label="Beneficii"><li>${icon("search")}<strong>Diagnoză clară</strong><span>Îți explicăm cauza și opțiunile potrivite.</span></li><li>${icon("shield")}<strong>Cost discutat înainte</strong><span>Continui după ce știi ce presupune.</span></li><li>${icon("message")}<strong>Contact simplu</strong><span>Ne scrii sau ne suni direct.</span></li></ul>
    </section>
    <div class="service-ticker" aria-hidden="true"><div class="ticker-track"><span>Diagnoză electrică</span><i></i><span>Anvelope &amp; camere</span><i></i><span>Frâne &amp; reglaje</span><i></i><span>Baterii &amp; încărcare</span><i></i><span>Controler &amp; display</span><i></i><span>Revizie completă</span><i></i><span>Diagnoză electrică</span><i></i><span>Anvelope &amp; camere</span><i></i><span>Frâne &amp; reglaje</span><i></i><span>Baterii &amp; încărcare</span><i></i><span>Controler &amp; display</span><i></i><span>Revizie completă</span><i></i></div></div>
    <section id="servicii" class="services-section section-shell section-space" aria-labelledby="services-title">
      <div class="section-heading split-heading reveal"><div><p class="eyebrow">CE REPARĂM</p><h2 id="services-title">Ce reparăm la trotinetele electrice.</h2></div><p>Spune-ne ce ai observat. Începem cu problema reală și îți explicăm pașii următori.</p></div>
      <div class="accordion-list">${serviceRows}</div>
      <div class="service-finder reveal" aria-labelledby="symptom-title">
        <div class="service-finder-heading"><div><p class="eyebrow">ALEGE DUPĂ SIMPTOM</p><h3 id="symptom-title">Ce face trotineta?</h3></div><a class="text-link" href="/servicii/">Vezi toate serviciile ${icon("arrow", "icon icon-small")}</a></div>
        <div class="symptom-grid">
          <a class="symptom-link" href="/servicii/diagnoza-trotinete-electrice/"><span class="symptom-icon">${icon("search")}</span><span><small>PORNIRE ȘI PUTERE</small><strong>Nu pornește sau se oprește în mers</strong></span>${icon("arrow", "icon icon-small")}</a>
          <a class="symptom-link" href="/servicii/baterii-incarcare-trotinete/"><span class="symptom-icon">${icon("battery")}</span><span><small>ALIMENTARE</small><strong>Nu se încarcă sau autonomia a scăzut</strong></span>${icon("arrow", "icon icon-small")}</a>
          <a class="symptom-link" href="/servicii/controler-display-trotinete/"><span class="symptom-icon">${icon("chip")}</span><span><small>ELECTRONICĂ</small><strong>Apare o eroare pe display</strong></span>${icon("arrow", "icon icon-small")}</a>
          <a class="symptom-link" href="/servicii/schimb-anvelope-camere-trotinete/"><span class="symptom-icon">${icon("wheel")}</span><span><small>ROATĂ</small><strong>Are pană sau pierde aer</strong></span>${icon("arrow", "icon icon-small")}</a>
          <a class="symptom-link" href="/servicii/reparatii-frane-trotinete/"><span class="symptom-icon">${icon("brake")}</span><span><small>FRÂNARE</small><strong>Frâna nu ține sau discul freacă</strong></span>${icon("arrow", "icon icon-small")}</a>
          <a class="symptom-link" href="/servicii/revizie-trotinete-electrice/"><span class="symptom-icon">${icon("wrench")}</span><span><small>RULARE</small><strong>Are jocuri, zgomote sau vibrații</strong></span>${icon("arrow", "icon icon-small")}</a>
        </div>
        <p class="service-finder-note">${icon("shield")} Dacă frâna nu ține, anvelopa este deteriorată sau direcția are joc, oprește utilizarea până la verificare.</p>
      </div>
    </section>
    <section id="cum-lucram" class="process-section section-shell section-space" aria-labelledby="process-title"><div class="section-heading reveal"><p class="eyebrow">CUM LUCRĂM</p><h2 id="process-title">Cum decurge reparația trotinetei, în 3 pași.</h2><p>Știi ce verificăm și ce presupune intervenția înainte să continuăm.</p></div><ol class="process-list"><li class="reveal" style="--delay:0ms"><div class="step-top"><span class="round-icon">${icon("message")}</span><span class="step-number">01</span></div><h3>Descrii problema</h3><p>Trimite marca, modelul și ce ai observat, prin formular, telefon sau WhatsApp.</p></li><li class="reveal" style="--delay:70ms"><div class="step-top"><span class="round-icon">${icon("search")}</span><span class="step-number">02</span></div><h3>Verificăm și discutăm costul</h3><p>Clarificăm intervenția și costul înainte de a începe. Lucrăm doar după acordul tău.</p></li><li class="reveal" style="--delay:140ms"><div class="step-top"><span class="round-icon">${icon("check")}</span><span class="step-number">03</span></div><h3>Reparăm și testăm</h3><p>Efectuăm intervenția agreată și verificările finale potrivite problemei identificate.</p></li></ol><div class="process-note reveal">${icon("shield")}<p><strong>Decizia rămâne la tine.</strong> Nu începem intervenția înainte să discutăm ce implică.</p></div></section>
    <section id="zone" class="area-panel section-shell reveal" aria-labelledby="areas-title"><div class="area-copy"><p class="eyebrow">ZONE ACOPERITE</p><h2 id="areas-title">Service trotinete electrice<br><span>în București și Ilfov.</span></h2><p>Preluăm solicitări de la clienți din sectoarele 1–6 și din localități din Ilfov. Spune-ne zona și problema, iar noi îți comunicăm pașii următori.</p><ul class="area-pills"><li>Sectoarele 1–6</li><li>Voluntari</li><li>Chiajna</li><li>Bragadiru</li><li>Popești-Leordeni</li><li>Pantelimon</li></ul><a class="text-link" href="/zone-acoperite/">Vezi zonele deservite ${icon("arrow", "icon icon-small")}</a></div><div class="area-map"><img src="/assets/images/map-bucharest-ilfov.svg" width="560" height="430" loading="lazy" alt="Hartă stilizată pentru service trotinete în București și Ilfov"></div></section>
    <section class="brands-section section-shell section-space" aria-labelledby="brands-title"><div class="section-heading split-heading reveal"><div><p class="eyebrow">MĂRCI ȘI MODELE</p><h2 id="brands-title">Mărci pentru care verificăm compatibilitatea.</h2></div><p>Trimite-ne marca și modelul exact. Confirmăm intervenția și piesele compatibile înainte de lucru.</p></div><div class="brand-pills reveal"><a href="#contact" data-brand="Xiaomi">Xiaomi</a><a href="#contact" data-brand="Ninebot / Segway">Ninebot / Segway</a><a href="#contact" data-brand="KuKirin">KuKirin</a><a href="#contact" data-brand="Kugoo">Kugoo</a><a href="#contact" data-brand="Altă marcă">Alte modele</a></div></section>
    <section class="faq-section section-shell section-space surface-panel" aria-labelledby="faq-title"><div class="section-heading split-heading reveal"><div><p class="eyebrow">ÎNTREBĂRI FRECVENTE</p><h2 id="faq-title">Întrebări despre reparațiile de trotinete.</h2></div><p>Nu ai găsit răspunsul? <a href="#contact">Spune-ne problema.</a></p></div><div class="accordion-list faq-list">${homepageFaqs.map((faq, index) => `<details class="accordion-row reveal" ${index === 0 ? "open" : ""} style="--delay:${index * 45}ms"><summary><span class="round-icon">${icon(index === 0 ? "clock" : "message")}</span><span class="row-title">${faq[0]}</span><span class="plus" aria-hidden="true"></span></summary><div class="accordion-content"><div><p>${faq[1]}</p></div></div></details>`).join("")}</div></section>
    ${contactForm("home-contact")}
    ${cta()}
  </main>${footer()}`;
}

function breadcrumb(items) {
  return `<nav class="breadcrumbs" aria-label="Breadcrumb"><ol>${items.map((item, index) => `<li>${index === items.length - 1 ? `<span aria-current="page">${item.label}</span>` : `<a href="${item.url}">${item.label}</a>`}</li>`).join("")}</ol></nav>`;
}

function innerHero(eyebrow, title, lead, actions = true) {
  return `<section class="inner-hero section-shell reveal"><p class="eyebrow">${eyebrow}</p><h1>${title}</h1><p>${lead}</p>${actions ? buttons("inner-hero") : ""}</section>`;
}

function servicePage(service) {
  const pathname = `/servicii/${service.slug}/`;
  const title = `${service.title} | G-Shop`;
  const description = `${service.summary} Service pentru clienți din București și Ilfov. Contact: ${config.phoneDisplay}.`;
  const faqs = serviceFaqs[service.slug];
  const headings = serviceHeadings[service.slug];
  const related = relatedServiceSlugs[service.slug].map(slug => services.find(item => item.slug === slug));
  const schema = [
    { "@type": "WebPage", "@id": `${config.domain}${pathname}#webpage`, url: `${config.domain}${pathname}`, name: title, description, isPartOf: { "@id": `${config.domain}/#website` }, about: { "@id": `${config.domain}${pathname}#service` }, dateModified: checkedDate, inLanguage: "ro-RO" },
    { "@type": "Service", "@id": `${config.domain}${pathname}#service`, name: service.title, description: service.description, serviceType: service.short, provider: { "@type": "Organization", "@id": `${config.domain}/#organization`, name: config.name, telephone: config.phoneE164 }, areaServed: ["București", "Ilfov"], url: `${config.domain}${pathname}` },
    { "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Acasă", item: `${config.domain}/` }, { "@type": "ListItem", position: 2, name: "Servicii", item: `${config.domain}/servicii/` }, { "@type": "ListItem", position: 3, name: service.short, item: `${config.domain}${pathname}` }] },
    { "@type": "FAQPage", "@id": `${config.domain}${pathname}#faq`, mainEntity: faqs.map(faq => ({ "@type": "Question", name: faq[0], acceptedAnswer: { "@type": "Answer", text: faq[1] } })) }
  ];
  const contextualMessage = `Bună! Am nevoie de ajutor pentru „${service.short}”. Marca/modelul trotinetei: . Problema observată: . Vă contactez de pe gshop-trotinete.ro.`;
  return `${head({ title, description, pathname, schema })}${header()}<main id="continut">${breadcrumb([{label:"Acasă",url:"/"},{label:"Servicii",url:"/servicii/"},{label:service.short}])}${innerHero("SERVICE G-SHOP", service.title, service.description)}
  <section class="detail-section section-shell section-space"><div class="content-block reveal"><p class="eyebrow">SEMNE FRECVENTE</p><h2>${headings[0]}</h2><ul class="check-list">${service.symptoms.map(item => `<li>${icon("check")}<span>${item}</span></li>`).join("")}</ul></div><div class="content-block reveal"><p class="eyebrow">CE CLARIFICĂM</p><h2>${headings[1]}</h2><p>${service.summary}</p><ul class="check-list">${service.checks.map(item => `<li>${icon("search")}<span>${item}</span></li>`).join("")}</ul></div><div class="content-block reveal"><p class="eyebrow">COST ȘI CONFIRMARE</p><h2>${headings[2]}</h2><p>${service.cost}</p></div><div class="content-block callout reveal"><p class="eyebrow">PENTRU UN MESAJ UTIL</p><h2>${headings[3]}</h2><p>${service.send}</p>${buttons(`service-page-${service.slug}`, contextualMessage)}</div></section>
  <section class="related-services section-shell section-space" aria-labelledby="related-${service.number}"><div class="section-heading split-heading reveal"><div><p class="eyebrow">SERVICII CONEXE</p><h2 id="related-${service.number}">Alte verificări care pot fi relevante.</h2></div><p>Simptomele se pot suprapune. Alege serviciul apropiat de ce observi sau descrie direct problema.</p></div><div class="related-grid">${related.map(item => `<a class="related-link reveal" href="/servicii/${item.slug}/"><span class="round-icon">${icon(item.icon)}</span><span><small>${item.number}</small><strong>${item.short}</strong><em>${item.summary}</em></span>${icon("arrow", "icon icon-small")}</a>`).join("")}</div></section>
  <section class="faq-section section-shell section-space surface-panel" aria-labelledby="service-faq-${service.number}"><div class="section-heading"><p class="eyebrow">ÎNTREBĂRI</p><h2 id="service-faq-${service.number}">Întrebări despre ${service.short.toLowerCase()}.</h2></div><div class="accordion-list faq-list">${faqs.map((faq, index) => `<details class="accordion-row" ${index === 0 ? "open" : ""}><summary><span class="round-icon">${icon(index === 0 ? "clock" : "message")}</span><span class="row-title">${faq[0]}</span><span class="plus" aria-hidden="true"></span></summary><div class="accordion-content"><div><p>${faq[1]}</p></div></div></details>`).join("")}</div></section>${cta()}</main>${footer()}`;
}

function servicesIndex() {
  const pathname = "/servicii/";
  const title = "Servicii reparații trotinete electrice | G-Shop";
  const description = "Diagnoză, anvelope și camere, frâne, baterii, controler, display și revizii pentru trotinete electrice în București și Ilfov.";
  const schema = [{ "@type": "CollectionPage", "@id": `${config.domain}${pathname}#webpage`, url: `${config.domain}${pathname}`, name: title, description, isPartOf: { "@id": `${config.domain}/#website` }, mainEntity: { "@id": `${config.domain}${pathname}#list` }, dateModified: checkedDate, inLanguage: "ro-RO" }, { "@type": "ItemList", "@id": `${config.domain}${pathname}#list`, name: "Servicii de reparații pentru trotinete electrice", itemListElement: services.map((service, index) => ({ "@type": "ListItem", position: index + 1, name: service.short, url: `${config.domain}/servicii/${service.slug}/` })) }, { "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Acasă", item: `${config.domain}/` }, { "@type": "ListItem", position: 2, name: "Servicii", item: `${config.domain}${pathname}` }] }];
  return `${head({ title, description, pathname, schema })}${header()}<main id="continut">${breadcrumb([{label:"Acasă",url:"/"},{label:"Servicii"}])}${innerHero("SERVICII", "Servicii de reparații pentru trotinete electrice", "Diagnoză, frâne, anvelope, camere, baterii, încărcare, controler, display și revizii pentru clienți din București și Ilfov. Alege problema apropiată de ce observi.")}
  <section class="service-directory section-shell section-space" aria-label="Lista serviciilor">${services.map(service => `<article class="service-link-row reveal"><span class="row-number">${service.number}</span><span class="round-icon">${icon(service.icon)}</span><div><h2>${service.short}</h2><p>${service.summary}</p></div><a href="/servicii/${service.slug}/" aria-label="Vezi ${service.short}">${icon("arrow")}</a></article>`).join("")}</section>${cta()}</main>${footer()}`;
}

function areasPage() {
  const pathname = "/zone-acoperite/";
  const title = "Service trotinete București și Ilfov | Zone acoperite";
  const description = "G-Shop deservește clienți din sectoarele 1–6 și localități din Ilfov. Trimite zona și problema pentru a afla pașii următori.";
  const schema = [{ "@type": "WebPage", "@id": `${config.domain}${pathname}#webpage`, url: `${config.domain}${pathname}`, name: title, description, isPartOf: { "@id": `${config.domain}/#website` }, about: { "@id": `${config.domain}${pathname}#service-area` }, dateModified: checkedDate, inLanguage: "ro-RO" }, { "@type": "Service", "@id": `${config.domain}${pathname}#service-area`, name: "Service trotinete electrice București și Ilfov", provider: { "@type": "Organization", "@id": `${config.domain}/#organization`, name: config.name }, areaServed: config.areas.filter(area => !area.includes("Nu sunt") && !area.includes("Altă")), url: `${config.domain}${pathname}` }, { "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Acasă", item: `${config.domain}/` }, { "@type": "ListItem", position: 2, name: "Zone acoperite", item: `${config.domain}${pathname}` }] }];
  return `${head({ title, description, pathname, schema, hasContactForm: true })}${header()}<main id="continut">${breadcrumb([{label:"Acasă",url:"/"},{label:"Zone acoperite"}])}${innerHero("BUCUREȘTI ȘI ILFOV", "Zone service trotinete: București și localități din Ilfov", "Acoperirea unei zone înseamnă că putem discuta solicitări de la clienții de acolo; nu reprezintă automat o promisiune de deplasare sau ridicare.")}
  <section class="area-panel section-shell reveal"><div class="area-copy"><p class="eyebrow">ARIE DESERVITĂ</p><h2>București · sectoarele 1–6</h2><p>Poți selecta sectorul direct în formular. Pentru Ilfov sunt afișate localitățile confirmate în brief și o opțiune pentru alte localități.</p><ul class="area-pills"><li>Sectoarele 1–6</li><li>Voluntari</li><li>Chiajna</li><li>Bragadiru</li><li>Popești-Leordeni</li><li>Pantelimon</li><li>Alte localități din Ilfov</li></ul></div><div class="area-map"><img src="/assets/images/map-bucharest-ilfov.svg" width="560" height="430" alt="Ilustrație stilizată a zonei București și Ilfov"></div></section>
  <section class="detail-section section-shell section-space"><div class="content-block reveal"><p class="eyebrow">PASUL 1</p><h2>Spune-ne unde ești.</h2><p>Trimite sectorul sau localitatea împreună cu marca și modelul trotinetei.</p></div><div class="content-block reveal"><p class="eyebrow">PASUL 2</p><h2>Descrie problema.</h2><p>Menționează simptomele, eventualul cod de eroare și momentul în care a apărut problema.</p></div><div class="content-block reveal"><p class="eyebrow">PASUL 3</p><h2>Primești pașii potriviți.</h2><p>Îți comunicăm ce informații mai sunt necesare și cum poate continua solicitarea.</p></div></section>${contactForm("areas-contact")}${cta()}</main>${footer()}`;
}

function contactPage() {
  const pathname = "/contact/";
  const title = "Contact service trotinete G-Shop | București și Ilfov";
  const description = `Sună la ${config.phoneDisplay} sau completează detaliile trotinetei pentru a continua pe WhatsApp cu G-Shop.`;
  const schema = [{ "@type": "ContactPage", "@id": `${config.domain}${pathname}#webpage`, url: `${config.domain}${pathname}`, name: title, description, isPartOf: { "@id": `${config.domain}/#website` }, about: { "@id": `${config.domain}/#organization` }, dateModified: checkedDate, inLanguage: "ro-RO" }, { "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Acasă", item: `${config.domain}/` }, { "@type": "ListItem", position: 2, name: "Contact", item: `${config.domain}${pathname}` }] }];
  return `${head({ title, description, pathname, schema, hasContactForm: true })}${header()}<main id="continut">${breadcrumb([{label:"Acasă",url:"/"},{label:"Contact"}])}${innerHero("CONTACT G-SHOP", "Contact service trotinete electrice G-Shop", `Spune-ne ce problemă are trotineta. Poți suna la ${config.phoneDisplay} sau poți compune un mesaj clar pentru WhatsApp.`, false)}<section class="contact-options section-shell"><a class="contact-option track-phone" data-cta="contact-page-card" href="${tel}">${icon("phone")}<span><small>TELEFON</small><strong>${config.phoneDisplay}</strong></span></a><a class="contact-option whatsapp-option track-whatsapp" data-cta="contact-page-card" href="${wa()}">${icon("whatsapp")}<span><small>MESAJ</small><strong>WhatsApp</strong></span></a></section>${contactForm("page-contact")}${cta()}</main>${footer()}`;
}

function privacyPage() {
  const pathname = "/confidentialitate/";
  const title = "Confidențialitate | G-Shop";
  const description = "Informații despre modul în care formularul G-Shop compune mesajul pentru WhatsApp în browser.";
  return `${head({ title, description, pathname, noindex: true })}${header()}<main id="continut">${breadcrumb([{label:"Acasă",url:"/"},{label:"Confidențialitate"}])}${innerHero("CONFIDENȚIALITATE", "Cum funcționează formularul de contact.", "Aici explicăm ce date introduci, cum este pregătit mesajul și când ajunge informația în WhatsApp.", false)}<article class="legal-content section-shell section-space"><p><strong>Ultima actualizare:</strong> 15 septembrie 2026.</p><h2>Date introduse în formular</h2><p>Numele este opțional. Marca și zona sunt selectate, iar modelul și descrierea problemei sunt introduse de tine. Nu cerem în formular email, parolă, adresă exactă sau încărcare de fișiere.</p><h2>Cum este compus mesajul</h2><p>Datele din formular sunt prelucrate în browserul tău pentru a forma un mesaj. Site-ul nu le salvează într-o bază de date și nu le transmite către Google Analytics.</p><h2>Deschiderea WhatsApp</h2><p>Mesajul este transferat către WhatsApp numai când alegi „Continuă în WhatsApp”. Mesajul este precompletat, nu trimis automat. Îl poți verifica înainte de trimitere, iar după deschiderea aplicației se aplică termenii și practicile WhatsApp.</p><h2>Google Analytics și cookies</h2><p>Site-ul folosește Google Tag Manager (<strong>${config.analytics.containerId}</strong>) pentru a transmite către Google Analytics 4 (<strong>${config.analytics.measurementId}</strong>) statistici despre utilizarea paginilor și interacțiunile cu butoanele de telefon și WhatsApp. Serviciul poate prelucra informații tehnice despre dispozitiv, browser, pagina vizitată și poziția butonului accesat și poate utiliza cookies. Poți limita sau șterge cookies din setările browserului. Pentru detalii despre prelucrarea realizată de Google, consultă <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">Politica de confidențialitate Google</a>.</p><h2>Solicitări privind datele</h2><p>Pentru întrebări despre informațiile transmise prin contact, sună la <a href="${tel}">${config.phoneDisplay}</a> sau folosește <a href="${wa()}">WhatsApp</a>. Datele de identificare juridică ale operatorului trebuie completate aici imediat ce sunt confirmate.</p></article></main>${footer()}`;
}

function notFoundPage() {
  const title = "Pagina nu a fost găsită | G-Shop";
  const description = "Pagina solicitată nu există.";
  return `${head({ title, description, pathname: "/404.html", noindex: true })}${header()}<main id="continut"><section class="not-found section-shell"><img src="/assets/images/logo-icon.webp" alt="" width="204" height="256"><p class="eyebrow">EROARE 404</p><h1>Pagina nu a fost găsită.</h1><p>Poți reveni la servicii sau ne poți contacta direct.</p><div class="button-row"><a class="button button-primary" href="/">Înapoi acasă</a><a class="button button-secondary" href="/servicii/">Vezi serviciile</a></div></section></main>${footer()}`;
}

function write(relativePath, contents) {
  const output = path.join(DIST, ...relativePath.split("/"));
  fs.mkdirSync(path.dirname(output), { recursive: true });
  fs.writeFileSync(output, contents, "utf8");
}

write("index.html", homepage());
write("servicii/index.html", servicesIndex());
for (const service of services) write(`servicii/${service.slug}/index.html`, servicePage(service));
write("zone-acoperite/index.html", areasPage());
write("contact/index.html", contactPage());
write("confidentialitate/index.html", privacyPage());
write("404.html", notFoundPage());
write("assets/js/gtm-loader.js", `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${config.analytics.containerId}');\n`);
write("robots.txt", `User-agent: *\nAllow: /\n\nSitemap: ${config.domain}/sitemap.xml\n`);
const publicPaths = ["/", "/servicii/", ...services.map(service => `/servicii/${service.slug}/`), "/zone-acoperite/", "/contact/"];
write("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${publicPaths.map(url => `  <url><loc>${config.domain}${url}</loc><lastmod>${checkedDate}</lastmod></url>`).join("\n")}\n</urlset>\n`);
console.log(`Generated ${publicPaths.length + 2} HTML/XML routes in ${DIST}`);
