/**
 * Tangkap layar dokumentasi revisi addendum UX.
 *
 * Pemakaian:
 *   BASE_URL=http://127.0.0.1:3111 PHASE=before node scripts/ui-addendum-shots.mjs
 *
 * Hasil disimpan ke <repo>/docs/ux-addendum/screenshots/<phase>/.
 */
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const BASE = process.env.BASE_URL ?? "http://127.0.0.1:3111";
const PHASE = process.env.PHASE ?? "before";
const OUT = path.resolve(import.meta.dirname, "../../docs/ux-addendum/screenshots", PHASE);

function findChrome() {
  if (process.env.CHROME) return process.env.CHROME;
  const cache = path.join(os.homedir(), ".cache", "ms-playwright");
  if (!fs.existsSync(cache)) return null;
  for (const dir of fs.readdirSync(cache).filter((name) => name.startsWith("chromium-")).sort().reverse()) {
    const exe = path.join(cache, dir, "chrome-linux64", "chrome");
    if (fs.existsSync(exe)) return exe;
  }
  return null;
}

const exe = findChrome();
if (!exe) {
  console.error("SKIP: Chromium tidak ditemukan. Set CHROME=/path/to/chrome.");
  process.exit(1);
}

fs.mkdirSync(OUT, { recursive: true });

const routes = [
  ["beranda", "/"],
  ["dashboard", "/dashboard"],
  ["kriteria", "/kriteria"],
  ["ahp", "/ahp"],
  ["hasil", "/hasil"],
  ["perbandingan", "/perbandingan"],
  ["sensitivitas", "/sensitivitas"],
];

const browser = await chromium.launch({ executablePath: exe, args: ["--no-sandbox", "--disable-gpu"] });

async function capture(viewport, suffix) {
  const context = await browser.newContext({ viewport, deviceScaleFactor: 1 });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });

  for (const [name, route] of routes) {
    await page.goto(`${BASE}${route}`, { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(route === "/dashboard" ? 2200 : 900);
    await page.screenshot({ path: path.join(OUT, `${name}-${suffix}.png`), fullPage: true });
  }

  await page.goto(`${BASE}/dashboard`, { waitUntil: "domcontentloaded" });
  await page.waitForSelector(".candidate-marker", { timeout: 15000 }).catch(() => {});
  await page.waitForTimeout(1500);
  const marker = page.locator(".candidate-marker").first();
  if (await marker.count()) {
    await marker.click({ force: true });
    await page.waitForTimeout(900);
    await page.screenshot({ path: path.join(OUT, `dashboard-pilih-lokasi-${suffix}.png`), fullPage: true });
  }
  const allRanks = page.getByRole("button", { name: /Lihat Selengkapnya/i }).first();
  if (await allRanks.count()) {
    await allRanks.click();
    await page.waitForTimeout(400);
    await page.screenshot({ path: path.join(OUT, `dashboard-modal-peringkat-${suffix}.png`) });
    await page.keyboard.press("Escape");
    await page.waitForTimeout(200);
  }

  await page.goto(`${BASE}/ahp`, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(900);
  const trace = page.locator("details.trace-panel:visible summary").first();
  if (await trace.count()) {
    await trace.click().catch(() => {});
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(OUT, `ahp-trace-${suffix}.png`), fullPage: true });
  }

  await page.goto(`${BASE}/hasil`, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(900);
  const topsis = page.locator("[aria-label='Tabel Hasil TOPSIS'] details summary", { hasText: "Lihat jejak TOPSIS" }).first();
  if (await topsis.count()) {
    await topsis.click().catch(() => {});
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(OUT, `hasil-trace-${suffix}.png`), fullPage: true });
  }

  if (errors.length) {
    console.log(`${suffix}: ${errors.length} error konsol`, errors.slice(0, 5));
  }
  await context.close();
}

await capture({ width: 1440, height: 1000 }, "desktop");
await capture({ width: 390, height: 844 }, "mobile");
await browser.close();
console.log(`Screenshot ${PHASE} tersimpan di ${OUT}`);
