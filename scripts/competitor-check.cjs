const fs = require("node:fs");
const path = require("node:path");
const { chromium } = require("playwright");

const targets = [
  ["BooMag", "https://www.boomag.ro/service-trotinete-electrice/"],
  ["PiwiShop", "https://www.piwishop.ro/service-trotinete-bucuresti/"],
  ["Dakor", "https://www.dakor.ro/service-trotinete-electrice/"],
  ["ZERO", "https://zeroscooter.ro/service-trotinete/"],
  ["evoMAG", "https://www.evomag.ro/blog/service-trotinete-electrice-la-evomag-bucuresti/"],
  ["G-Trots", "https://g-trots.ro/"]
];

(async () => {
  const browser = await chromium.launch({ executablePath: "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe", headless: true });
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: "ro-RO" });
  await context.route("**/*", route => ["image", "media", "font"].includes(route.request().resourceType()) ? route.abort() : route.continue());
  const rows = [];
  for (const [name, url] of targets) {
    const page = await context.newPage();
    const consoleErrors = [];
    page.on("console", message => { if (message.type() === "error") consoleErrors.push(message.text().slice(0, 300)); });
    try {
      const response = await page.goto(url, { waitUntil: "domcontentloaded", timeout: 30000 });
      await page.waitForTimeout(1800);
      rows.push(await page.evaluate(({ name, url, status, consoleErrors }) => ({
        name, url, status, finalUrl: location.href, title: document.title.trim(),
        h1: [...document.querySelectorAll("h1")].map(node => node.textContent.replace(/\s+/g, " ").trim()).filter(Boolean).slice(0, 4),
        h2: [...document.querySelectorAll("h2")].map(node => node.textContent.replace(/\s+/g, " ").trim()).filter(Boolean).slice(0, 12),
        links: document.querySelectorAll("a").length,
        forms: document.querySelectorAll("form").length,
        textCharacters: document.body?.innerText.replace(/\s+/g, " ").trim().length || 0,
        horizontalOverflow: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
        viewportWidth: document.documentElement.clientWidth,
        scrollWidth: document.documentElement.scrollWidth,
        consoleErrors: consoleErrors.length
      }), { name, url, status: response?.status() || null, consoleErrors }));
    } catch (error) {
      rows.push({ name, url, error: error.message });
    }
    await page.close();
  }
  await browser.close();
  const output = { checkedAt: new Date().toISOString(), conditions: "Chrome headless, viewport 390×844, ro-RO; images/fonts/media blocked for structural inspection; no local Google Maps or ad-pack positions measured.", rows };
  fs.writeFileSync(path.join(__dirname, "..", "reports", "competitor-snapshot.json"), JSON.stringify(output, null, 2));
  console.log(JSON.stringify(output, null, 2));
})().catch(error => { console.error(error); process.exitCode = 1; });
