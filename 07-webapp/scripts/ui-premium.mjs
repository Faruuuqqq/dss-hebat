/**
 * QA visual premium: overflow, tema, dan tangkapan layar multi-lebar.
 *
 * Menjalankan:
 *   BASE_URL=http://127.0.0.1:3111 node scripts/ui-premium.mjs
 */
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const BASE = process.env.BASE_URL ?? "http://127.0.0.1:3111";
const SHOTS = path.join(process.cwd(), ".shots", "premium");

function findChrome() {
  if (process.env.CHROME) return process.env.CHROME;
  const cache = path.join(os.homedir(), ".cache", "ms-playwright");
  if (!fs.existsSync(cache)) return null;
  for (const d of fs.readdirSync(cache).filter((x) => x.startsWith("chromium-")).sort().reverse()) {
    const p = path.join(cache, d, "chrome-linux64", "chrome");
    if (fs.existsSync(p)) return p;
  }
  return null;
}

const exe = findChrome();
if (!exe) {
  console.error("SKIP: Chromium tidak ditemukan.");
  process.exit(0);
}

const ROUTES = [
  ["beranda", "/"],
  ["dashboard", "/dashboard"],
  ["kriteria", "/kriteria"],
  ["ahp", "/ahp"],
  ["hasil", "/hasil"],
  ["perbandingan", "/perbandingan"],
  ["sensitivitas", "/sensitivitas"],
];

const WIDTHS = [320, 375, 768, 1024, 1440, 1920];
const SHOT_WIDTHS = new Set([375, 1440]);

fs.mkdirSync(SHOTS, { recursive: true });

let fail = 0;
function ok(condition, label, detail = "") {
  console.log(`${condition ? "PASS" : "FAIL"}  ${label}${detail ? `: ${detail}` : ""}`);
  if (!condition) fail++;
}

const browser = await chromium.launch({ executablePath: exe, args: ["--no-sandbox", "--disable-gpu"] });

async function open(width, route, theme = "light") {
  const context = await browser.newContext({ viewport: { width, height: 1000 } });
  await context.addInitScript((value) => {
    try { localStorage.setItem("siprio-theme", value); } catch { /* ignore */ }
  }, theme);
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (error) => errors.push(String(error)));
  page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
  await page.goto(`${BASE}${route}`, { waitUntil: "networkidle" });
  return { context, page, errors };
}

console.log("=== Overflow & error konsol, light ===");
for (const width of WIDTHS) {
  for (const [name, route] of ROUTES) {
    const { context, page, errors } = await open(width, route);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    ok(overflow <= 1, `${name} @${width}px tanpa overflow`, String(overflow));
    if (errors.length > 0) ok(false, `${name} @${width}px konsol bersih`, errors.join(" | ").slice(0, 200));
    if (SHOT_WIDTHS.has(width)) {
      await page.screenshot({ path: path.join(SHOTS, `${name}-${width}-light.png`), fullPage: true });
    }
    await context.close();
  }
}

console.log("\n=== Tema gelap & tangkapan layar ===");
for (const width of SHOT_WIDTHS) {
  for (const [name, route] of ROUTES) {
    const { context, page, errors } = await open(width, route, "dark");
    const theme = await page.evaluate(() => document.documentElement.dataset.theme);
    ok(theme === "dark", `${name} @${width}px tema gelap aktif`, String(theme));
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    ok(overflow <= 1, `${name} @${width}px gelap tanpa overflow`, String(overflow));
    if (errors.length > 0) ok(false, `${name} @${width}px gelap konsol bersih`, errors.join(" | ").slice(0, 200));
    await page.screenshot({ path: path.join(SHOTS, `${name}-${width}-dark.png`), fullPage: true });
    await context.close();
  }
}

console.log("\n=== Kontrol tema: siklus, persistensi, tanpa flash ===");
{
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
  const page = await context.newPage();
  await page.goto(`${BASE}/`, { waitUntil: "networkidle" });

  const initial = await page.evaluate(() => document.documentElement.dataset.themePref);
  ok(initial === "system", "preferensi awal mengikuti sistem", String(initial));

  await page.locator(".theme-toggle").click();
  await page.waitForFunction(() => document.documentElement.dataset.themePref === "light");
  const lightPref = await page.evaluate(() => document.documentElement.dataset.themePref);
  ok(lightPref === "light", "klik pertama ke mode terang", String(lightPref));

  await page.locator(".theme-toggle").click();
  await page.waitForFunction(() => document.documentElement.dataset.themePref === "dark");
  const darkPref = await page.evaluate(() => document.documentElement.dataset.themePref);
  ok(darkPref === "dark", "klik kedua ke mode gelap", String(darkPref));

  await page.reload({ waitUntil: "domcontentloaded" });
  const beforePaint = await page.evaluate(() => document.documentElement.dataset.theme);
  ok(beforePaint === "dark", "tema gelap diterapkan sebelum paint setelah reload", String(beforePaint));

  const stored = await page.evaluate(() => localStorage.getItem("siprio-theme"));
  ok(stored === "dark", "preferensi tema tersimpan", String(stored));

  await context.close();
}

await browser.close();

if (fail > 0) {
  console.log(`\n${fail} UJI PREMIUM GAGAL`);
  process.exit(1);
}
console.log("\nSEMUA UJI PREMIUM LULUS (OVERFLOW, TEMA, TANGKAPAN LAYAR) ✅");
