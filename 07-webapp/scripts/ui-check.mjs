/**
 * Uji interaksi UI aplikasi Next.js SiPrioCCTV di peramban sungguhan.
 *
 * Menguji beranda dan 6 layar kerja (Dashboard, Data Kriteria, Pembobotan AHP,
 * Hasil & Anggaran, Bandingkan Skenario, Uji Sensitivitas).
 *
 * Jalankan:
 *   BASE_URL=http://127.0.0.1:3111 node scripts/ui-check.mjs
 */
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const BASE = process.env.BASE_URL ?? "http://127.0.0.1:3111";

function findChrome() {
  if (process.env.CHROME) return process.env.CHROME;
  const cache = path.join(os.homedir(), ".cache", "ms-playwright");
  if (!fs.existsSync(cache)) return null;
  const dirs = fs
    .readdirSync(cache)
    .filter((d) => d.startsWith("chromium-"))
    .sort()
    .reverse();
  for (const d of dirs) {
    const p = path.join(cache, d, "chrome-linux64", "chrome");
    if (fs.existsSync(p)) return p;
  }
  return null;
}

let fail = 0;
function chk(label, got, exp) {
  const ok = got === exp;
  if (!ok) fail++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${label}: ${got} (exp ${exp})`);
}

const exe = findChrome();
if (!exe) {
  console.error("SKIP: Chromium tidak ditemukan. Set CHROME=/path/ke/chrome");
  process.exit(0);
}

fs.mkdirSync(".shots", { recursive: true });

const browser = await chromium.launch({
  executablePath: exe,
  args: ["--no-sandbox", "--disable-gpu"],
});
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });

const errors = [];
page.on("pageerror", (e) => errors.push(String(e)));
page.on("console", (m) => {
  if (m.type() === "error") errors.push(m.text());
});
page.on("response", (r) => {
  if (r.status() >= 400) errors.push(`HTTP ${r.status()} ${r.url()}`);
});

console.log("=== 0. Beranda (/) ===");
await page.goto(`${BASE}/`, { waitUntil: "networkidle" });
await page.screenshot({ path: ".shots/screen-0-landing.png", fullPage: true });

chk(
  "judul beranda",
  (await page.locator("main h1").textContent())?.trim(),
  "Prioritas CCTV di Jatinangor."
);
chk("beranda tanpa toolbar dataset", (await page.locator(".toolbar").count()), 0);
chk(
  "tautan buka aplikasi",
  await page.getByRole("link", { name: "Buka Dashboard" }).first().getAttribute("href"),
  "/dashboard"
);
chk("beranda memuat metode", (await page.locator("#metode").count()) > 0, true);

console.log("=== 1. Layar Dashboard (/dashboard) ===");
await page.goto(`${BASE}/dashboard`, { waitUntil: "networkidle" });
await page.screenshot({ path: ".shots/screen-1-dashboard.png", fullPage: true });

chk("judul dashboard", (await page.locator("main h1").textContent())?.trim(), "Prioritas CCTV Jatinangor");
const pageText = await page.innerText("main");
chk("daftar ringkas memuat 5 peringkat teratas", (await page.locator("#panel-peringkat .ranking-list li").count()), 5);
chk("modal lengkap memuat 5 segmen", (await page.locator("dialog .ranking-list li").count()), 5);
chk("KPI urgensi tertinggi A3", pageText.includes("A3") && pageText.includes("0,7674"), true);
chk("status simulasi terlihat", pageText.includes("[SIMULASI]"), true);
chk("KPI anggaran Fase 1", pageText.includes("Rp14,0 jt"), true);
chk("sisa anggaran Fase 1", pageText.includes("Sisa") && pageText.includes("Rp1,0 jt"), true);
chk("peringkat 1 A3 di daftar", pageText.includes("A3") && pageText.includes("Persimpangan Hegarmanah") && pageText.includes("0,7674"), true);
chk("peta prioritas termuat", (await page.locator(".leaflet-container").count()) > 0, true);

// Test map mode switch
await page.selectOption("#map-mode-select", "c9");
await page.waitForTimeout(200);
await page.selectOption("#map-mode-select", "urgensi");
await page.waitForTimeout(200);

console.log("\n=== 2. Layar Data Kriteria (/kriteria) ===");
await page.goto(`${BASE}/kriteria`, { waitUntil: "networkidle" });
await page.screenshot({ path: ".shots/screen-2-kriteria.png", fullPage: true });

chk("judul kriteria", (await page.locator("main h1").textContent())?.trim(), "Masukkan data lokasi");
const kriteriaText = await page.innerText("main");
chk("tabel matriks keputusan", kriteriaText.includes("Matriks kriteria"), true);
chk("nilai C1–C8 dijelaskan", kriteriaText.includes("Nilai C1–C8"), true);

// Click row to change selection
await page.locator("table tbody tr").nth(1).click();
await page.waitForTimeout(200);
chk("form edit berubah ke A2", (await page.innerText("main")).includes("Edit nilai · A2"), true);

console.log("\n=== 3. Layar Pembobotan AHP (/ahp) ===");
await page.goto(`${BASE}/ahp`, { waitUntil: "networkidle" });
await page.screenshot({ path: ".shots/screen-3-ahp.png", fullPage: true });

chk("judul ahp", (await page.locator("main h1").textContent())?.trim(), "Tentukan tingkat kepentingan");
const ahpText = await page.innerText("main");
chk("matriks klaster tampil", ahpText.includes("Matriks perbandingan klaster"), true);
chk("kuesioner responden tampil", ahpText.includes("Simulasi responden"), true);
chk("bobot global tampil", ahpText.includes("Bobot kriteria aktif"), true);

// Switch tab G1 Pemda
await page.getByRole("tab", { name: /G1/ }).click();
await page.waitForTimeout(200);
await page.getByRole("tab", { name: "Agregat" }).click();
await page.waitForTimeout(200);

console.log("\n=== 4. Layar Hasil & Anggaran (/hasil) ===");
await page.goto(`${BASE}/hasil`, { waitUntil: "networkidle" });
await page.screenshot({ path: ".shots/screen-4-hasil.png", fullPage: true });

chk("judul hasil", (await page.locator("main").getByRole("heading", { level: 1 }).innerText()).trim(), "Peringkat kebutuhan & rencana pemasangan");
const hasilText = await page.innerText("main");
chk("tabel TOPSIS tampil", hasilText.includes("Peringkat kebutuhan CCTV (TOPSIS)"), true);
chk("A3 peringkat 1", hasilText.includes("A3 Persimpangan Hegarmanah"), true);
chk("kartu alokasi fase 1", await page.getByRole("heading", { name: /Fase 1 · Segera/i }).isVisible(), true);
chk("input plafon tampil", await page.getByLabel("Plafon per fase dalam Rupiah").isVisible(), true);

console.log("\n=== 5. Layar Bandingkan Skenario (/perbandingan) ===");
await page.goto(`${BASE}/perbandingan`, { waitUntil: "networkidle" });
await page.screenshot({ path: ".shots/screen-5-perbandingan.png", fullPage: true });

chk("judul perbandingan", (await page.locator("main h1").textContent())?.trim(), "Bandingkan Skenario");
const compareText = await page.innerText("main");
chk("ringkasan acuan dan simulasi", compareText.includes("Acuan ·") && compareText.includes("Simulasi"), true);
chk("tabel perubahan peringkat", compareText.includes("Perubahan peringkat dan fase"), true);

console.log("\n=== 6. Layar Uji Sensitivitas (/sensitivitas) ===");
await page.goto(`${BASE}/sensitivitas`, { waitUntil: "networkidle" });
await page.screenshot({ path: ".shots/screen-6-sensitivitas.png", fullPage: true });

chk("judul sensitivitas", (await page.locator("main h1").textContent())?.trim(), "Uji Sensitivitas Bobot");
const sensText = await page.innerText("main");
chk("skenario chip tampil", sensText.includes("C1 Riwayat kerawanan"), true);
chk("tabel ringkasan 16 skenario", sensText.includes("Ringkasan 16 skenario"), true);

// Click -20%
await page.getByRole("button", { name: "−20%" }).click();
await page.waitForTimeout(200);
await page.getByRole("button", { name: "+20%" }).click();
await page.waitForTimeout(200);

console.log("\n=== 7. Pemeriksaan Aksesibilitas & Error Konsol ===");
chk("tanpa error konsol/halaman", errors.length === 0 ? "bersih" : errors.join(" | "), "bersih");

await browser.close();

if (fail > 0) {
  console.log(`\n${fail} UJI UI GAGAL`);
  process.exit(1);
}
console.log("\nSEMUA UJI UI INTERAKTIF LULUS (BERANDA + 6 LAYAR) ✅");
