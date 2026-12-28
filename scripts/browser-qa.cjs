const fs = require("node:fs");
const path = require("node:path");
const { chromium } = require("playwright");

const base = process.env.GSHOP_BASE_URL || "http://127.0.0.1:4173";
const root = path.resolve(__dirname, "..");
const screenshots = path.join(root, "reports", "screenshots");
fs.mkdirSync(screenshots, { recursive: true });

async function triggerReveals(page) {
  const total = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < total; y += 520) {
    await page.evaluate(position => window.scrollTo(0, position), y);
    await page.waitForTimeout(45);
  }
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(120);
}

(async () => {
  const failures = [];
  const consoleErrors = [];
  const failedRequests = [];
  const widths = [320, 360, 375, 390, 414, 768, 1024, 1440];
  const results = [];
  const browser = await chromium.launch({ executablePath: "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe", headless: true });
  const context = await browser.newContext({ permissions: ["clipboard-read", "clipboard-write"] });
  const page = await context.newPage();
  page.on("console", message => { if (message.type() === "error") consoleErrors.push(message.text()); });
  page.on("pageerror", error => consoleErrors.push(error.message));
  page.on("requestfailed", request => {
    if (!request.url().startsWith("https://wa.me/")) failedRequests.push(`${request.url()} — ${request.failure()?.errorText}`);
  });

  for (const width of widths) {
    const height = width <= 414 ? 844 : width === 768 ? 1024 : 900;
    await page.setViewportSize({ width, height });
    const response = await page.goto(`${base}/`, { waitUntil: "networkidle" });
    const snapshot = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
      h1Visible: Boolean(document.querySelector("h1")?.getBoundingClientRect().height),
      formBeforeCta: document.querySelector(".contact-section")?.compareDocumentPosition(document.querySelector(".final-cta")) === Node.DOCUMENT_POSITION_FOLLOWING,
      floatingVisible: getComputedStyle(document.querySelector(".whatsapp-float")).position === "fixed"
    }));
    results.push({ width, status: response?.status(), ...snapshot });
    if (response?.status() !== 200) failures.push(`${width}px: status ${response?.status()}`);
    if (snapshot.scrollWidth > snapshot.clientWidth + 1) failures.push(`${width}px: scroll orizontal ${snapshot.scrollWidth}/${snapshot.clientWidth}`);
    if (!snapshot.h1Visible || !snapshot.formBeforeCta || !snapshot.floatingVisible) failures.push(`${width}px: element esențial lipsă`);
  }

  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto(`${base}/`, { waitUntil: "networkidle" });
  await triggerReveals(page);
  await page.screenshot({ path: path.join(screenshots, "homepage-desktop-1440.png"), fullPage: true });
  for (const [selector, filename] of [[".hero", "hero-desktop.png"], [".services-section", "services-desktop.png"], [".process-section", "process-desktop.png"], [".contact-section", "contact-desktop.png"], [".site-footer", "footer-desktop.png"]]) {
    const target = page.locator(selector);
    const hideStickyChrome = selector === ".contact-section" || selector === ".site-footer";
    if (selector === ".site-footer") {
      await target.scrollIntoViewIfNeeded();
      await page.waitForTimeout(120);
    }
    if (hideStickyChrome) await page.locator(".site-header, .skip-link").evaluateAll(nodes => nodes.forEach(node => { node.dataset.qaVisibility = node.style.visibility; node.style.visibility = "hidden"; }));
    await target.screenshot({ path: path.join(screenshots, filename) });
    if (hideStickyChrome) await page.locator(".site-header, .skip-link").evaluateAll(nodes => nodes.forEach(node => { node.style.visibility = node.dataset.qaVisibility || ""; delete node.dataset.qaVisibility; }));
  }

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`${base}/`, { waitUntil: "networkidle" });
  await triggerReveals(page);
  await page.screenshot({ path: path.join(screenshots, "homepage-mobile-390.png"), fullPage: true });
  for (const [selector, filename] of [[".hero", "hero-mobile.png"], [".process-section", "process-mobile.png"], [".contact-section", "contact-mobile.png"], [".site-footer", "footer-mobile.png"]]) {
    const target = page.locator(selector);
    const hideStickyChrome = selector === ".contact-section" || selector === ".site-footer";
    if (selector === ".site-footer") {
      await target.scrollIntoViewIfNeeded();
      await page.waitForTimeout(120);
    }
    if (hideStickyChrome) await page.locator(".site-header, .skip-link").evaluateAll(nodes => nodes.forEach(node => { node.dataset.qaVisibility = node.style.visibility; node.style.visibility = "hidden"; }));
    await target.screenshot({ path: path.join(screenshots, filename) });
    if (hideStickyChrome) await page.locator(".site-header, .skip-link").evaluateAll(nodes => nodes.forEach(node => { node.style.visibility = node.dataset.qaVisibility || ""; delete node.dataset.qaVisibility; }));
  }
  if (!(await page.locator(".whatsapp-float").evaluate(node => node.classList.contains("is-footer-visible")))) failures.push("Butonul WhatsApp plutitor nu se retrage peste footer");
  await page.locator("[data-menu-toggle]").click();
  if (await page.locator("[data-mobile-menu]").isHidden()) failures.push("Meniul mobil nu se deschide");
  await page.keyboard.press("Escape");
  if (!(await page.locator("[data-mobile-menu]").isHidden())) failures.push("Meniul mobil nu se închide la Escape");
  const focusedAfterEscape = await page.evaluate(() => document.activeElement?.matches("[data-menu-toggle]"));
  if (!focusedAfterEscape) failures.push("Focusul nu revine pe butonul meniului după Escape");

  const firstForm = page.locator("[data-whatsapp-form]").first();
  await firstForm.locator("[data-submit]").click();
  const focusedName = await page.evaluate(() => document.activeElement?.getAttribute("name"));
  if (focusedName !== "brand") failures.push(`Validarea nu mută focusul la marcă (focus=${focusedName})`);
  await firstForm.locator('[name="name"]').fill("Alex & O'Neil +");
  await firstForm.locator('[name="brand"]').selectOption("Xiaomi");
  await firstForm.locator('[name="model"]').fill("M365 + test");
  await firstForm.locator('[name="area"]').selectOption("București · Sector 3");
  await firstForm.locator('[name="problem"]').fill("Roata pierde aer & apare eroarea +1 după câțiva metri.");
  await firstForm.locator("[data-copy]").click();
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  for (const expected of ["Alex & O'Neil +", "M365 + test", "Roata pierde aer & apare eroarea +1", "Vă contactez de pe gshop-trotinete.ro."]) {
    if (!copied.includes(expected)) failures.push(`Mesajul copiat nu păstrează: ${expected}`);
  }
  if (copied.includes("undefined") || copied.includes("Nume: \n")) failures.push("Mesajul conține valori goale/undefined");
  const generated = await page.evaluate(() => window.GShopContact.buildMessage({ name: "", brand: "KuKirin", model: "", area: "Voluntari", problem: "Nu mai pornește deloc." }));
  if (generated.includes("Nume:") || !generated.includes("Model: Nu cunosc modelul") || !generated.includes("\n\n")) failures.push("Mesajul fără câmpuri opționale este incorect");

  let capturedWhatsApp = "";
  await page.route("https://wa.me/**", async route => { capturedWhatsApp = route.request().url(); await route.abort(); });
  await firstForm.locator("[data-submit]").click();
  await page.waitForTimeout(500);
  if (!capturedWhatsApp.includes("40735046534?text=")) failures.push("Submitul nu construiește URL-ul WhatsApp");
  if (capturedWhatsApp && decodeURIComponent(capturedWhatsApp).includes("undefined")) failures.push("URL-ul WhatsApp conține undefined");

  const reducedPage = await context.newPage();
  await reducedPage.emulateMedia({ reducedMotion: "reduce" });
  await reducedPage.goto(`${base}/`, { waitUntil: "networkidle" });
  const reducedVisible = await reducedPage.locator(".reveal").first().evaluate(node => getComputedStyle(node).opacity === "1");
  if (!reducedVisible) failures.push("Conținut ascuns cu prefers-reduced-motion");
  await reducedPage.close();

  const noJsContext = await browser.newContext({ javaScriptEnabled: false });
  const noJsPage = await noJsContext.newPage();
  await noJsPage.goto(`${base}/`, { waitUntil: "networkidle" });
  if (!(await noJsPage.locator("noscript").isVisible())) failures.push("Fallback-ul noscript nu este vizibil");
  if (!(await noJsPage.locator('a[href^="tel:+40735046534"]').first().isVisible())) failures.push("Telefonul nu este disponibil fără JavaScript");
  await noJsContext.close();

  const missingImagePage = await context.newPage();
  await missingImagePage.route("**/hero-scooter-*.webp", route => route.abort());
  await missingImagePage.goto(`${base}/`, { waitUntil: "domcontentloaded" });
  if (!(await missingImagePage.locator("h1").isVisible()) || !(await missingImagePage.locator(".hero .button").first().isVisible())) failures.push("Hero-ul nu rămâne utilizabil fără imagine");
  await missingImagePage.close();

  await page.setViewportSize({ width: 844, height: 390 });
  await page.goto(`${base}/`, { waitUntil: "networkidle" });
  const landscapeOverflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1);
  if (landscapeOverflow) failures.push("Scroll orizontal în landscape 844×390");

  const zoomPage = await context.newPage();
  await zoomPage.setViewportSize({ width: 800, height: 900 });
  const cdp = await context.newCDPSession(zoomPage);
  await zoomPage.goto(`${base}/`, { waitUntil: "networkidle" });
  await cdp.send("Emulation.setPageScaleFactor", { pageScaleFactor: 2 });
  const zoomState = await zoomPage.evaluate(() => ({
    h1Visible: Boolean(document.querySelector("h1")?.getBoundingClientRect().height),
    controlsVisible: [...document.querySelectorAll(".hero .button")].every(node => node.getBoundingClientRect().width > 0),
    viewportScale: window.visualViewport?.scale || null
  }));
  if (!zoomState.h1Visible || !zoomState.controlsVisible || (zoomState.viewportScale && zoomState.viewportScale < 1.9)) failures.push(`Zoom 200% neconfirmat: ${JSON.stringify(zoomState)}`);
  results.push({ zoom: "200%", ...zoomState });
  await zoomPage.close();

  await page.goto(`${base}/servicii/diagnoza-trotinete-electrice/`, { waitUntil: "networkidle" });
  if (!(await page.locator("h1").isVisible()) || !(await page.locator(".breadcrumbs").isVisible())) failures.push("Pagina de serviciu nu se afișează corect");
  await page.goto(`${base}/contact/`, { waitUntil: "networkidle" });
  if (!(await page.locator("[data-whatsapp-form]").isVisible())) failures.push("Pagina de contact nu afișează formularul");

  await browser.close();
  const report = { checkedAt: new Date().toISOString(), widths: results, screenshots: ["homepage-desktop-1440.png", "homepage-mobile-390.png", "hero-desktop.png", "services-desktop.png", "process-desktop.png", "contact-desktop.png", "footer-desktop.png", "hero-mobile.png", "process-mobile.png", "contact-mobile.png", "footer-mobile.png"], consoleErrors, failedRequests, failures };
  fs.writeFileSync(path.join(root, "reports", "browser-qa.json"), JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report, null, 2));
  if (consoleErrors.length || failedRequests.length || failures.length) process.exitCode = 1;
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
