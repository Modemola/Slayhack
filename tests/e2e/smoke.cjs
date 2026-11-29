/* eslint-disable @typescript-eslint/no-require-imports -- standalone Node script */
// End-to-end UI smoke test with AI responses replaced by TEST FIXTURES.
// Usage: start the app (npm run build && npx next start -p 3100), then
//   BASE=http://localhost:3100 node tests/e2e/smoke.cjs
// Exits non-zero on failure. Screenshots go to evidence/screenshots/e2e-*.png
const { chromium } = require("playwright");
const fs = require("node:fs");
const path = require("node:path");
const fx = require("./fixtures.cjs");

const BASE = process.env.BASE || "http://localhost:3100";
const SHOTS = path.resolve(__dirname, "../../evidence/screenshots");
const results = [];
const check = (name, cond) => {
  results.push({ name, ok: !!cond });
  console.log(`${cond ? "PASS" : "FAIL"}  ${name}`);
};

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, acceptDownloads: true });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("dialog", (d) => d.accept());

  const counts = { extract: 0, analyze: 0, hearing: 0, debrief: 0 };
  const json = (route, body) => route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(body) });
  await page.route("**/api/status", (r) => json(r, { configured: true, provider: "gemini", label: "TEST FIXTURE", models: { fast: "fixture" }, dataNote: "Test run." }));
  await page.route("**/api/extract", (r) => { counts.extract++; json(r, fx.extract(r.request().postDataJSON())); });
  await page.route("**/api/analyze", (r) => { counts.analyze++; json(r, fx.analyze); });
  await page.route("**/api/hearing", (r) => { counts.hearing++; json(r, fx.hearing(r.request().postDataJSON())); });
  await page.route("**/api/debrief", (r) => { counts.debrief++; json(r, fx.debrief); });

  try {
    await page.goto(`${BASE}/prepare`, { waitUntil: "networkidle" });
    await page.click("text=Run it live with the sample evidence");
    await page.waitForSelector("text=Check the facts", { timeout: 30000 });
    check("5 sample exhibits read in ONE batched request", counts.extract === 1);
    check("facts listed with verified quotes", (await page.locator("text=✓ quote found").count()) >= 7);
    await page.screenshot({ path: `${SHOTS}/e2e-1-evidence.png`, fullPage: true });

    await page.click("text=Build my case file");
    await page.waitForSelector("text=What you need to prove", { timeout: 30000 });
    check("deadline computed by code and shown MISSED", await page.locator("text=/2026-09-21 — MISSED/").isVisible());
    check("blocked hallucination shown struck through", (await page.locator("text=blocked: no verifiable source").count()) >= 1);
    check("grounding badge shown", await page.locator("text=/claims verified/").first().isVisible());
    check("claim amount shown", (await page.locator("text=$1,800.00").count()) >= 1);
    await page.screenshot({ path: `${SHOTS}/e2e-2-case-file.png`, fullPage: true });

    // citation popover
    await page.locator('button:has-text("§ 1950.5(g)(1)")').first().click();
    check("citation popover shows verified statute text", await page.locator("text=Open official source").first().isVisible());
    await page.keyboard.press("Escape");

    await page.click("text=Enter the practice courtroom");
    await page.getByRole("checkbox", { name: /Read questions aloud/ }).uncheck().catch(() => {});
    await page.waitForSelector("text=/why you are here/", { timeout: 20000 });
    const answers = [
      "I'm claiming my $1,800 deposit.",
      "I moved out on August 31 and texted my new address that day.",
      "The move-in checklist already recorded the stain.",
      "The stain was there before I moved in.",
    ];
    for (const a of answers) {
      if (await page.locator("text=The hearing is over.").isVisible()) break;
      if (a.includes("checklist")) await page.locator("aside button:has-text('Exhibit 3')").click();
      await page.fill('textarea[aria-label="Your answer"]', a);
      await page.click("button:has-text('Answer')");
      await page.waitForTimeout(400);
    }
    await page.waitForSelector("text=The hearing is over.", { timeout: 20000 });
    check("landlord spoke during the hearing", (await page.locator("text=/carpet had to be replaced/").count()) === 1);
    check("exhibit presented mid-hearing", await page.locator("text=/Presented Exhibit 3/").isVisible());
    check("hearing closed by the judge", await page.locator("text=/send a written decision/").isVisible());
    await page.screenshot({ path: `${SHOTS}/e2e-3-hearing.png`, fullPage: true });

    await page.click("text=See my debrief");
    await page.waitForSelector("text=Make these answers stronger", { timeout: 20000 });
    check("readiness score shown", await page.locator('svg[aria-label="Readiness 72 out of 100"]').isVisible());
    await page.screenshot({ path: `${SHOTS}/e2e-4-debrief.png`, fullPage: true });

    const [dl] = await Promise.all([page.waitForEvent("download", { timeout: 30000 }), page.click("text=Download binder")]);
    const pdfPath = `${SHOTS}/../e2e-binder.pdf`;
    await dl.saveAs(pdfPath);
    const head = fs.readFileSync(pdfPath).subarray(0, 5).toString();
    check("binder PDF generated in the browser", head === "%PDF-" && fs.statSync(pdfPath).size > 50_000);

    await page.click("text=Delete everything");
    await page.waitForSelector("text=Let's set up your case", { timeout: 10000 });
    check("delete everything resets the app", true);

    check("no browser errors", errors.length === 0);
    if (errors.length) console.log(errors.slice(0, 5).join("\n"));
  } catch (e) {
    console.log("ERROR", e.message);
    await page.screenshot({ path: `${SHOTS}/e2e-failure.png`, fullPage: true }).catch(() => {});
    results.push({ name: "run completed", ok: false });
  }
  await browser.close();
  const failed = results.filter((r) => !r.ok).length;
  console.log(`\n${results.length - failed}/${results.length} checks passed`);
  process.exit(failed ? 1 : 0);
})();
