import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const base = (process.env.GSHOP_BASE_URL || "https://gshop-trotinete.ro").replace(/\/$/, "");
const failures = [];
const routes = [];
const fail = message => failures.push(message);
const request = (url, options = {}) => fetch(url, { redirect: "manual", ...options });
const textContent = html => html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();

const sitemapResponse = await request(`${base}/sitemap.xml`);
const sitemap = await sitemapResponse.text();
if (sitemapResponse.status !== 200) fail(`sitemap.xml status ${sitemapResponse.status}`);
const sitemapUrls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]);
if (!sitemapUrls.length) fail("Sitemap has no URLs");

const titles = new Map();
const descriptions = new Map();

for (const url of sitemapUrls) {
  const response = await request(url);
  const html = await response.text();
  const route = new URL(url).pathname;
  const title = html.match(/<title>([^<]+)<\/title>/)?.[1];
  const description = html.match(/<meta name="description" content="([^"]+)">/)?.[1];
  const canonical = html.match(/<link rel="canonical" href="([^"]+)">/)?.[1];
  const h1Matches = [...html.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/g)];
  const schemaBlocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  const schemaTypes = [];

  for (const block of schemaBlocks) {
    try {
      const data = JSON.parse(block[1]);
      schemaTypes.push(...(data["@graph"] || [data]).map(item => item["@type"]));
    } catch (error) {
      fail(`${route}: invalid JSON-LD (${error.message})`);
    }
  }

  if (response.status !== 200) fail(`${route}: status ${response.status}`);
  if (!title || !description) fail(`${route}: title or description missing`);
  if (canonical !== url) fail(`${route}: canonical ${canonical || "missing"} does not match sitemap URL ${url}`);
  if (h1Matches.length !== 1) fail(`${route}: expected one H1, found ${h1Matches.length}`);
  if (!schemaTypes.length) fail(`${route}: structured data missing`);
  if (title && titles.has(title)) fail(`${route}: duplicate title with ${titles.get(title)}`);
  if (description && descriptions.has(description)) fail(`${route}: duplicate description with ${descriptions.get(description)}`);
  if (title) titles.set(title, route);
  if (description) descriptions.set(description, route);

  routes.push({ route, status: response.status, title, h1: textContent(h1Matches[0]?.[1] || ""), canonical, schemaTypes });
}

const redirectCases = [
  ["http://gshop-trotinete.ro/", `${base}/`],
  ["https://www.gshop-trotinete.ro/", `${base}/`],
  [`${base}/index.html`, `${base}/`]
];
for (const [url, expectedLocation] of redirectCases) {
  const response = await request(url);
  if (response.status !== 301 || response.headers.get("location") !== expectedLocation) {
    fail(`Redirect ${url}: expected 301 to ${expectedLocation}, got ${response.status} to ${response.headers.get("location")}`);
  }
}

const missing = await request(`${base}/qa-route-that-does-not-exist/`);
if (missing.status !== 404) fail(`Unknown route: expected 404, got ${missing.status}`);

const homepage = await request(`${base}/`);
const homepageHeaders = {
  cacheControl: homepage.headers.get("cache-control"),
  contentEncoding: homepage.headers.get("content-encoding"),
  contentSecurityPolicy: homepage.headers.get("content-security-policy"),
  hsts: homepage.headers.get("strict-transport-security"),
  contentTypeOptions: homepage.headers.get("x-content-type-options")
};
if (!homepageHeaders.cacheControl?.includes("no-cache")) fail("Homepage cache policy is not revalidation-based");
if (!homepageHeaders.contentSecurityPolicy?.includes("default-src 'self'")) fail("Content-Security-Policy missing");
if (!homepageHeaders.hsts) fail("HSTS missing");
if (homepageHeaders.contentTypeOptions !== "nosniff") fail("X-Content-Type-Options missing");

const css = await request(`${base}/assets/css/styles.css?v=20260914e`);
if (css.status !== 200 || !css.headers.get("cache-control")?.includes("immutable")) fail("Versioned CSS cache policy is incorrect");

const publicFiles = [
  ["/robots.txt", "text/plain"],
  ["/sitemap.xml", "application/xml"],
  ["/llms.txt", "text/plain"],
  ["/llms-full.txt", "text/plain"],
  ["/site.webmanifest", "application/manifest+json"],
  ["/assets/images/favicon-192.png", "image/png"]
];
for (const [pathname, expectedType] of publicFiles) {
  const response = await request(`${base}${pathname}`);
  if (response.status !== 200) fail(`${pathname}: status ${response.status}`);
  if (!response.headers.get("content-type")?.includes(expectedType)) fail(`${pathname}: unexpected content type ${response.headers.get("content-type")}`);
}

const privacyResponse = await request(`${base}/confidentialitate/`);
const privacy = await privacyResponse.text();
if (privacyResponse.status !== 200 || !privacy.includes('<meta name="robots" content="noindex,follow">')) fail("Privacy page is missing or indexable");

const result = {
  checkedAt: new Date().toISOString(),
  base,
  sitemapUrls: sitemapUrls.length,
  routes,
  homepageHeaders,
  failures
};
fs.writeFileSync(path.join(root, "reports", "production-qa.json"), JSON.stringify(result, null, 2));
console.log(JSON.stringify(result, null, 2));
if (failures.length) process.exitCode = 1;
