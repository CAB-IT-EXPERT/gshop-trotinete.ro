# G-Shop — gshop-trotinete.ro

Website static de prezentare și generare de solicitări pentru reparații de trotinete electrice în București și Ilfov.

## Rulare locală

La prima compilare, dacă lipsește `dist/.htaccess`, scriptul îl creează din `hosting/apache.htaccess.example`. Configurația specifică serverului, backupurile și rapoartele interne rămân locale. Înainte de publicare, păstrează directivele cPanel ale serverului în fișierul local.

Din rădăcina proiectului:

```powershell
node .\scripts\build.mjs
python -m http.server 4173 --directory .\dist
```

Apoi deschide `http://127.0.0.1:4173/`.

Producția nu necesită Node, Python, framework sau bază de date. Directorul `dist/` conține fișierele finale deja generate.

## Structură

- `config/site.config.json` — domeniu, telefon, WhatsApp, zone și configurația Analytics dezactivată;
- `scripts/build.mjs` — generator HTML fără dependențe;
- `dist/` — website-ul publicabil;
- `dist/assets/css/styles.css` — design responsive și microinteracțiuni;
- `dist/assets/js/main.js` — meniu, reveal, ripple, pills, buton flotant și evenimente opționale;
- `dist/assets/js/contact.js` — validare, compunere și copiere mesaj WhatsApp;
- `dist/llms.txt` și `dist/llms-full.txt` — rezumate factuale pentru sisteme AI;
- `dist/.htaccess` — redirecturi canonice, 404, compresie, cache și headere de securitate;
- `AGENTS.md` — reguli de mentenanță pentru agenți de cod, păstrat numai în repository;
- `reports/` — cercetare, strategie, QA, checklist și capturi;
- `scripts/deploy_ftps.py` — upload FTPS cu parolă cerută interactiv și verificare prin certificate pin;
- `hosting/apache.htaccess.example` — exemplul inițial de configurare Apache;
- `.brief-source/` — brief și referințe locale, în afara directorului public.

## Editarea configurației

Modifică `config/site.config.json`, apoi rulează:

```powershell
node .\scripts\build.mjs
```

Numărul curent confirmat este 0735 046 534 / `+40735046534`. Generatorul scrie valorile reale direct în HTML, astfel încât linkurile de contact nu depind de JavaScript.

Conținutul și structura paginilor sunt în `scripts/build.mjs`. După orice schimbare, regenerează `dist/` și rulează verificările.

## Formularul WhatsApp

Formularul procesează datele numai în browser. La submit validează câmpurile, normalizează spațiile și navighează spre `wa.me` cu un mesaj precompletat. Mesajul nu este trimis automat și nu există backend.

Butonul de copiere folosește clipboardul browserului. Cu JavaScript dezactivat, formularul rămâne inert și este afișat un link WhatsApp generic, astfel încât datele nu ajung accidental în query string-ul site-ului.

## Analytics

Nu se încarcă GA4/GTM în configurația implicită. Codul trimite evenimente numai dacă `window.gtag` există deja. Parametrii sunt limitați la identificator CTA, secțiune, tip de pagină și cale fără query; nu includ date din formular.

Înainte de activare sunt necesare ID-ul real, decizia GA4 versus GTM și validarea mecanismului de consimțământ. Nu încărca simultan două implementări.

## Verificări

```powershell
node --check .\scripts\build.mjs
node --check .\dist\assets\js\main.js
node --check .\dist\assets\js\contact.js
node .\scripts\static-qa.mjs
```

Suita de browser folosește Playwright și Chrome disponibile în mediul Codex:

```powershell
$env:NODE_PATH = 'CALE_CĂTRE_NODE_MODULES_CU_PLAYWRIGHT'
node .\scripts\browser-qa.cjs
```

Pentru a verifica direct producția:

```powershell
$env:GSHOP_BASE_URL = 'https://gshop-trotinete.ro'
node .\scripts\browser-qa.cjs
node .\scripts\production-qa.mjs
```

Rezultatele măsurate sunt documentate în `reports/qa-report.md`.

## Publicare

Site-ul a fost publicat prin explicit FTPS pe `https://gshop-trotinete.ro/` în 14 septembrie 2026. Se publică numai conținutul directorului `dist/`, nu repository-ul.

Scriptul `scripts/deploy_ftps.py` nu păstrează acreditări. Hostul și utilizatorul pot fi cerute interactiv, parola este citită fără echo, iar certificatul este verificat prin trust store și fingerprint SHA-256 înainte de transmiterea acreditărilor. Fingerprintul trebuie reverificat după orice schimbare sau reînnoire de certificat.

Configurația activă `dist/.htaccess` impune HTTPS și hostul canonic fără `www`, normalizează `/index.html`, oprește listarea directoarelor, configurează pagina 404, Brotli/Gzip, cache și headere de securitate. Backupul configurației cPanel găsite înainte de prima publicare este în `hosting/remote.htaccess.pre-gshop-20260914`.

Pentru alte platforme configurează echivalent:

- redirect permanent HTTPS și `www` → non-`www`;
- 404 cu status 404, nu fallback SPA;
- Brotli/Gzip pentru HTML, CSS, JS, JSON, XML și SVG;
- cache lung pentru asseturi versionate și revalidare pentru HTML;
- MIME corect pentru WebP, SVG, WOFF2 și manifest.

Identitatea juridică și politica finală de confidențialitate trebuie încă validate și completate; pagina rămâne `noindex` până atunci. Nu adăuga date juridice, adresă, program, tarife, garanții sau recenzii neverificate.

## Asset generat

Trotineta din hero este un asset original generat cu instrumentul ImageGen, folosind conceptul furnizat numai ca referință de compoziție. Promptul final a cerut o trotinetă urbană generică, fotorealistă, complet vizibilă, fără marcă, text sau watermark, pe fundal transparent. Fișierele optimizate sunt `hero-scooter-520.webp`, `hero-scooter-820.webp` și `hero-scooter-1120.webp`.
