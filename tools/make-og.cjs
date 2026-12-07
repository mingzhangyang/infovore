/* Renders tools/og.html to og.jpg (the link-preview image). Needs Playwright:
 *   node tools/make-og.cjs */
const path = require("path");
const { chromium } = require("playwright");
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.goto("file://" + path.join(__dirname, "og.html"));
  await page.waitForLoadState("networkidle");
  await page.screenshot({ path: path.join(__dirname, "..", "og.jpg"), type: "jpeg", quality: 86 });
  await browser.close();
})();
