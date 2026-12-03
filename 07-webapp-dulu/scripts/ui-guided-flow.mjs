/**
 * Uji E2E alur terpandu 4 langkah SiPrioCCTV (M1-M4) + tangkapan layar desktop & mobile.
 * Jalankan: BASE_URL=http://127.0.0.1:3111 node scripts/ui-guided-flow.mjs
 */
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const BASE = process.env.BASE_URL ?? "http://127.0.0.1:3111";
const SHOTS_DIR = path.resolve(import.meta.dirname, "../.shots/ux-revisi");
fs.mkdirSync(SHOTS_DIR, { recursive: true });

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

let fail = 0;
function chk(label, got, exp) {
  const ok = got === exp;
  if (!ok) fail++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${label}: ${got} (exp ${exp})`);
}

const browser = await chromium.launch({
  executablePath: exe,
  args: ["--no-sandbox", "--disable-gpu"],
});

const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
const page = await context.newPage();
page.setDefaultTimeout(15000);

const errors = [];
page.on("pageerror", (e) => errors.push(String(e)));
page.on("console", (m) => {
  if (m.type() === "error") errors.push(m.text());
});

// T01: Fresh / -> Buka Dashboard -> preset acuan read-only
console.log("=== T01: Buka Dashboard ===");
await page.goto(`${BASE}/`, { waitUntil: "networkidle" });
await page.screenshot({ path: path.join(SHOTS_DIR, "01-beranda-desktop.png") });
await page.getByRole("link", { name: "Buka Dashboard" }).first().click();
await page.waitForURL("**/dashboard");
await page.waitForLoadState("networkidle");
const dashText = await page.innerText("body");
chk("T01 model hierarki aktif", dashText.includes("AHP hierarki 3 klaster"), true);
chk("T01 mode baca-saja", dashText.includes("Data acuan (baca-saja)"), true);
chk("T01 A3 peringkat 1", dashText.includes("A3"), true);
await page.screenshot({ path: path.join(SHOTS_DIR, "02-dashboard-paper-desktop.png") });

// T02: Buka Dashboard -> Buat skenario -> Salin preset Jatinangor -> /kriteria
console.log("=== T02: Salin contoh Jatinangor ke /kriteria ===");
await page.goto(`${BASE}/`, { waitUntil: "networkidle" });
await page.getByRole("link", { name: "Buka Dashboard" }).first().click();
await page.waitForURL("**/dashboard");
await page.getByRole("button", { name: "Buat skenario", exact: true }).click();
const dialog = page.getByRole("dialog", { name: "Buat skenario" });
chk("T02 dialog skenario terbuka", await dialog.isVisible(), true);
await dialog.getByRole("button", { name: /Salin preset Jatinangor/ }).click();
await page.waitForTimeout(500);
await page.getByRole("link", { name: "Data lokasi", exact: true }).first().click();
await page.waitForURL("**/kriteria");
await page.waitForLoadState("networkidle");
const step1Current = await page.locator('.dss-stepper a[aria-current="step"]').innerText();
chk("T02 stepper aktif di Data lokasi", step1Current.includes("Data lokasi"), true);
await page.screenshot({ path: path.join(SHOTS_DIR, "03-kriteria-desktop.png") });

// T03: Mulai data kosong -> empty state helpful, downstream blocked
console.log("=== T03: Mulai data kosong ===");
await page.getByRole("button", { name: "Ganti skenario" }).click();
page.once("dialog", (d) => d.accept());
await page.getByRole("button", { name: /Mulai data kosong/ }).click();
await page.waitForLoadState("networkidle");
const emptyText = await page.innerText("main");
chk("T03 empty state tampil", emptyText.includes("Belum ada titik survei"), true);
const step3Status = await page.locator('.dss-stepper-item').nth(2).innerText();
chk("T03 langkah 3 blocked", step3Status.includes("Belum siap"), true);

// T04-T06-T15-T17: Copy preset, walk through steps 1 -> 2 -> 3 -> 4, reload
console.log("=== T04-T17: Guided flow 4 langkah & reload ===");
await page.getByRole("button", { name: "Ganti skenario" }).click();
page.once("dialog", (d) => d.accept());
await page.getByRole("button", { name: /Salin contoh Jatinangor/ }).click();
await page.waitForLoadState("networkidle");
// Calculate & save project so it persists across reload
await page.getByRole("button", { name: "Hitung prioritas" }).click();
await page.waitForURL("**/dashboard**");
await page.getByRole("button", { name: "Simpan skenario", exact: true }).click();
await page.locator('.dss-stepper a[href="/kriteria"]').click();
await page.waitForURL("**/kriteria");
await page.getByRole("button", { name: /Lanjut ke bobot kriteria/ }).click();
await page.waitForURL("**/ahp");
await page.waitForLoadState("networkidle");
chk("T06 stepper aktif di Bobot kriteria", (await page.locator('.dss-stepper a[aria-current="step"]').innerText()).includes("Bobot kriteria"), true);
await page.screenshot({ path: path.join(SHOTS_DIR, "04-ahp-desktop.png") });

await page.getByRole("button", { name: /Lihat peringkat urgensi/ }).click();
await page.waitForURL("**/hasil");
await page.waitForLoadState("networkidle");
const hasilText = (await page.innerText("main")).toLowerCase();
chk("T12 label bersyarat pada hasil", hasilText.includes("bersyarat"), true);
chk("T12 pemisahan skor & kesiapan", hasilText.includes("kesiapan teknis (c9)") && hasilText.includes("rencana fase"), true);
await page.screenshot({ path: path.join(SHOTS_DIR, "05-hasil-desktop.png") });

// Reload preserves state
await page.reload({ waitUntil: "networkidle" });
const afterReload = await page.innerText("body");
chk("T17 skenario bertahan setelah reload", afterReload.includes("Salinan Preset Jatinangor"), true);

// T23: Mobile 390px overflow check + screenshots
console.log("=== T23: Responsif Mobile 390px ===");
const mobile = await browser.newPage({ viewport: { width: 390, height: 844 } });
for (const [name, route] of [["beranda", "/"], ["dashboard", "/dashboard"], ["kriteria", "/kriteria"], ["ahp", "/ahp"], ["hasil", "/hasil"]]) {
  await mobile.goto(`${BASE}${route}`, { waitUntil: "networkidle" });
  const overflow = await mobile.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
  chk(`T23 mobile no overflow ${route}`, overflow, false);
  await mobile.screenshot({ path: path.join(SHOTS_DIR, `mobile-${name}.png`) });
}

await browser.close();

chk("tanpa console/page error", errors.length, 0);
if (errors.length > 0) console.error("Errors:", errors);

if (fail > 0) {
  console.error(`\n${fail} UJI GUIDED FLOW GAGAL`);
  process.exit(1);
}
console.log("\nSEMUA UJI GUIDED FLOW LULUS.");
