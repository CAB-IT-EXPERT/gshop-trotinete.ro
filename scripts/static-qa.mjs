import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dist = path.join(root, "dist");
const htmlFiles = [];

function walk(directory) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const target = path.join(directory, entry.name);
    if (entry.isDirectory()) walk(target);
    else if (entry.name.endsWith(".html")) htmlFiles.push(target);
  }
}
walk(dist);

const failures = [];
const titles = new Map();
const descriptions = new Map();
const checkedLinks = new Set();

const fail = message => failures.push(message);
const resolveLocal = url => {
  const clean = url.split(/[?#]/)[0];
  if (!clean || !clean.startsWith("/") || clean.startsWith("//")) return null;
  let target = path.join(dist, ...clean.split("/").filter(Boolean));
  if (clean.endsWith("/")) target = path.join(target, "index.html");
  return target;
};

for (const file of htmlFiles) {
  const html = fs.readFileSync(file, "utf8");
  const relative = path.relative(dist, file).replaceAll("\\", "/");
  const title = html.match(/<title>([^<]+)<\/title>/)?.[1];
  const description = html.match(/<meta name="description" content="([^"]+)">/)?.[1];
  if (!title) fail(`${relative}: title lipsește`);
  if (!description) fail(`${relative}: meta description lipsește`);
  if (title && !relative.endsWith("404.html") && titles.has(title)) fail(`${relative}: title duplicat cu ${titles.get(title)}`);
  if (description && !relative.endsWith("404.html") && descriptions.has(description)) fail(`${relative}: descriere duplicată cu ${descriptions.get(description)}`);
  if (title) titles.set(title, relative);
  if (description) descriptions.set(description, relative);
  const h1Count = (html.match(/<h1[\s>]/g) || []).length;
  if (h1Count !== 1) fail(`${relative}: ${h1Count} elemente H1`);
  if (!html.includes('<link rel="canonical"')) fail(`${relative}: canonical lipsește`);
  if (html.includes('href="#"')) fail(`${relative}: link gol href="#"`);

  for (const match of html.matchAll(/<(?:a|link|script|img|use)[^>]+(?:href|src)="([^"]+)"/g)) {
    const target = resolveLocal(match[1]);
    if (!target || checkedLinks.has(target)) continue;
    checkedLinks.add(target);
    if (!fs.existsSync(target)) fail(`${relative}: asset/link local inexistent ${match[1]}`);
  }
  for (const match of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try { JSON.parse(match[1]); } catch (error) { fail(`${relative}: JSON-LD invalid (${error.message})`); }
  }
}

const homepage = fs.readFileSync(path.join(dist, "index.html"), "utf8");
const homepageH1 = homepage.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1].replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
const faqPosition = homepage.indexOf("faq-section");
const formPosition = homepage.indexOf("contact-section");
const ctaPosition = homepage.indexOf("final-cta");
if (!(faqPosition > 0 && formPosition > faqPosition && ctaPosition > formPosition)) fail("Homepage: formularul nu este imediat după FAQ și înainte de CTA");
if (!homepage.includes("0735 046 534") || !homepage.includes("tel:+40735046534") || !homepage.includes("wa.me/40735046534")) fail("Homepage: contactul unic nu este generat corect");
if (/facebook|instagram|tiktok|youtube|testimonial|aggregateRating|reviewRating/i.test(homepage)) fail("Homepage: conținut social/testimonial interzis detectat");
if (!homepage.includes("data-whatsapp-form") || !homepage.includes("Copiază mesajul")) fail("Homepage: formularul WhatsApp este incomplet");
if (homepageH1 !== "Reparații trotinete electrice în București și Ilfov") fail(`Homepage: H1 SEO neașteptat (${homepageH1 || "lipsește"})`);
if (!homepage.includes("data-type-effect") || !homepage.includes('aria-label="Reparații trotinete electrice în București și Ilfov"')) fail("Homepage: efectul typewriter accesibil lipsește");
if (!homepage.includes('"@type":"Organization"') || !homepage.includes('"@type":"Service"') || !homepage.includes('"@type":"FAQPage"')) fail("Homepage: graful schema.org este incomplet");

const mainJs = fs.readFileSync(path.join(dist, "assets", "js", "main.js"), "utf8");
if (!mainJs.includes("[data-type-effect]") || !mainJs.includes("3000")) fail("JavaScript: ciclul typewriter sau pauza de 3 secunde lipsește");

for (const requiredFile of [".htaccess", "llms.txt", "llms-full.txt", "site.webmanifest", "assets/images/favicon-192.png", "assets/images/icon-512.png"]) {
  if (!fs.existsSync(path.join(dist, ...requiredFile.split("/")))) fail(`Producție: ${requiredFile} lipsește`);
}

const privacy = fs.readFileSync(path.join(dist, "confidentialitate", "index.html"), "utf8");
if (!privacy.includes('<meta name="robots" content="noindex,follow">')) fail("Confidențialitate: marcajul noindex lipsește");

const sitemap = fs.readFileSync(path.join(dist, "sitemap.xml"), "utf8");
if (sitemap.includes("confidentialitate") || sitemap.includes("404")) fail("Sitemap: include pagini noindex");
for (const file of ["robots.txt", "sitemap.xml", "404.html"]) if (!fs.existsSync(path.join(dist, file))) fail(`${file} lipsește`);

const result = { checkedAt: new Date().toISOString(), htmlFiles: htmlFiles.length, localTargets: checkedLinks.size, failures };
fs.writeFileSync(path.join(root, "reports", "static-qa.json"), JSON.stringify(result, null, 2));
console.log(JSON.stringify(result, null, 2));
if (failures.length) process.exitCode = 1;
