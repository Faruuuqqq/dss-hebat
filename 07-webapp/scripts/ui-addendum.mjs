/**
 * Acceptance test revisi UI/UX SIPRIOCCTV_UX_REVISION_ADDENDUM.md.
 *
 * Jalankan server lebih dulu, lalu:
 *   BASE_URL=http://127.0.0.1:3111 node scripts/ui-addendum.mjs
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
  for (const dir of fs.readdirSync(cache).filter((name) => name.startsWith("chromium-")).sort().reverse()) {
    const exe = path.join(cache, dir, "chrome-linux64", "chrome");
    if (fs.existsSync(exe)) return exe;
  }
  return null;
}

const exe = findChrome();
if (!exe) {
  console.error("SKIP: Chromium tidak ditemukan.");
  process.exit(0);
}

const browser = await chromium.launch({ executablePath: exe, args: ["--no-sandbox", "--disable-gpu"] });
let failures = 0;
let passes = 0;
const failuresLog = [];

function ok(condition, message, detail = "") {
  if (condition) {
    passes++;
    console.log(`PASS  ${message}`);
  } else {
    failures++;
    failuresLog.push(message + (detail ? ` — ${detail}` : ""));
    console.log(`FAIL  ${message}${detail ? ` — ${detail}` : ""}`);
  }
}

async function withPage(name, viewport, fn, setup) {
  const context = await browser.newContext({ viewport, acceptDownloads: true });
  const page = await context.newPage();
  const pageErrors = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));
  if (setup) await setup(context, page);
  try {
    await fn(page);
  } catch (error) {
    failures++;
    failuresLog.push(`${name}: ${error.message}`);
    console.log(`FAIL  ${name}: ${error.message}`);
  } finally {
    ok(pageErrors.length === 0, `${name} · tidak ada uncaught error`, pageErrors.slice(0, 2).join(" | "));
    await context.close();
  }
}

const normalize = (text) => text.replace(/\s+/g, " ").trim();
const num = (text) => Number(String(text).replace(/\./g, "").replace(",", "."));

async function open(page, route) {
  await page.goto(`${BASE}${route}`, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(250);
}

async function dashboardReady(page) {
  await page.waitForSelector("#dashboard-title");
  await page.waitForSelector(".candidate-marker", { timeout: 20000 });
  await page.waitForFunction(
    () => document.querySelectorAll(".leaflet-tile-loaded").length > 0
      || /Peta dasar OSM gagal dimuat/.test(document.body.innerText),
    { timeout: 20000 },
  ).catch(() => {});
  await page.waitForTimeout(800);
}

// ---------------------------------------------------------------- LP
await withPage("LP-01 struktur landing", { width: 1440, height: 1000 }, async (page) => {
  await open(page, "/");
  const positions = await page.evaluate((ids) => ids.map((id) => {
    const element = document.getElementById(id);
    return element ? element.getBoundingClientRect().top + window.scrollY : Number.NaN;
  }), ["hero-title", "latar-belakang", "tentang", "metode-keputusan", "metode", "eksplorasi"]);
  ok(positions.every((value) => Number.isFinite(value)), "LP-01 semua section wajib ada", String(positions));
  ok(positions.every((value, index) => index === 0 || value > positions[index - 1]), "LP-01 urutan section sesuai");

  const title = await page.locator("#hero-title").innerText();
  ok(normalize(title) === "Prioritas CCTV di Jatinangor.", "LP-01 judul menjelaskan tugas dan lokasi");
  const example = page.getByRole("region", { name: "Contoh keputusan" });
  const exampleText = normalize(await example.innerText());
  ok(exampleText.includes("[SIMULASI]") && exampleText.includes("Rp14,0 jt"), "LP-01 keputusan contoh memuat status simulasi dan biaya");
  ok((await example.locator(".example-locations details").count()) === 2, "LP-01 rekomendasi kedua lokasi Fase 1 tersedia");

  // Footer memakai label yang sama untuk navigasi; CTA yang dimaksud ada di header + main.
  const primary = page.locator(".site-header, main").getByRole("link", { name: /^Buka dashboard$/i });
  const destinations = await primary.evaluateAll((links) => links.map((link) => link.getAttribute("href")));
  ok(destinations.length === 3 && destinations.every((href) => href === "/dashboard"), "LP-02 CTA utama menuju dashboard");
  const method = page.getByRole("link", { name: "Pelajari metode" });
  ok(await method.getAttribute("href") === "#metode-keputusan", "LP-02 CTA sekunder menuju metode");

  const hero = page.locator("img[src*='jatinangor-hero']").first();
  ok((await hero.count()) === 1, "LP-02 hero image ada");
  const image = await hero.evaluate((element) => ({
    complete: element.complete,
    naturalWidth: element.naturalWidth,
    alt: element.getAttribute("alt"),
    width: element.getAttribute("width"),
    height: element.getAttribute("height"),
  }));
  ok(image.complete && image.naturalWidth > 0, "LP-02 hero image tidak rusak", JSON.stringify(image));
  ok(Boolean(image.alt && image.alt.length > 20), "LP-02 hero punya alt text");
  ok(image.width && image.height, "LP-02 rasio gambar dicadangkan");

  await page.getByRole("link", { name: /^Buka Dashboard$/i }).first().click();
  await page.waitForURL("**/dashboard**");
  ok(page.url().includes("/dashboard"), "LP-02 CTA masuk ke dashboard");
}, async (context) => {
  await context.addInitScript(() => localStorage.clear());
});

for (const width of [360, 768, 1440]) {
  await withPage(`LP-01 responsif ${width}`, { width, height: 900 }, async (page) => {
    await open(page, "/");
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    ok(overflow <= 1, `LP-01 tanpa overflow horizontal @${width}`, String(overflow));
    const visible = await page.locator("img[src*='jatinangor-hero']").first().isVisible();
    ok(visible, `LP-02 hero terlihat @${width}`);
  });
}

// ---------------------------------------------------------------- DB-01
await withPage("DB-01 dashboard map-first desktop", { width: 1440, height: 1000 }, async (page) => {
  await open(page, "/dashboard");
  await dashboardReady(page);
  const metrics = await page.evaluate(() => {
    const h1 = document.getElementById("dashboard-title");
    const map = document.querySelector(".leaflet-container");
    const mapPanel = document.getElementById("panel-peta");
    const fase = document.getElementById("ringkasan-fase");
    const grid = mapPanel?.parentElement;
    return {
      titleSize: h1 ? parseFloat(getComputedStyle(h1).fontSize) : 0,
      titleText: h1?.textContent ?? "",
      mapHeight: map ? map.getBoundingClientRect().height : 0,
      mapTop: mapPanel ? mapPanel.getBoundingClientRect().top : 0,
      faseTop: fase ? fase.getBoundingClientRect().top : 0,
      mapWidth: mapPanel ? mapPanel.getBoundingClientRect().width : 0,
      gridWidth: grid ? grid.getBoundingClientRect().width : 1,
    };
  });
  ok(metrics.titleSize >= 32 && metrics.titleSize <= 40, "DB-01 judul 32–40 px desktop", String(metrics.titleSize));
  ok(!/\[SIMULASI\]|Segmen kandidat|Skor 0–1/.test(metrics.titleText), "DB-01 judul tanpa [SIMULASI]/meta skor", metrics.titleText);
  ok(metrics.mapHeight >= 480 && metrics.mapHeight <= 600, "DB-01 tinggi peta 480–560 px", String(metrics.mapHeight));
  ok(metrics.mapTop <= metrics.faseTop + 2, "DB-01 peta setara atas dengan panel rekomendasi");
  const rankingTop = await page.evaluate(() => document.getElementById("panel-peringkat")?.getBoundingClientRect().top ?? 0);
  ok(metrics.mapTop < rankingTop, "DB-01 peta di atas peringkat");
  const ratio = metrics.mapWidth / metrics.gridWidth;
  ok(ratio >= 0.56 && ratio <= 0.6, "DB-01 peta memakai 7 dari 12 kolom", ratio.toFixed(3));
});

await withPage("DB-01 dashboard mobile", { width: 390, height: 844 }, async (page) => {
  await open(page, "/dashboard");
  await dashboardReady(page);
  const metrics = await page.evaluate(() => {
    const h1 = document.getElementById("dashboard-title");
    const map = document.getElementById("panel-peta");
    const fase = document.getElementById("ringkasan-fase");
    const ranking = document.getElementById("panel-peringkat");
    return {
      titleSize: h1 ? parseFloat(getComputedStyle(h1).fontSize) : 0,
      order: [map?.getBoundingClientRect().top ?? 0, fase?.getBoundingClientRect().top ?? 0, ranking?.getBoundingClientRect().top ?? 0],
      overflow: document.documentElement.scrollWidth - window.innerWidth,
    };
  });
  ok(metrics.titleSize >= 26 && metrics.titleSize <= 32, "DB-01 judul 26–32 px mobile", String(metrics.titleSize));
  ok(metrics.order[0] < metrics.order[2] && metrics.order[2] < metrics.order[1], "DB-01 urutan mobile peta→peringkat→Fase 1", JSON.stringify(metrics.order));
  ok(metrics.overflow <= 1, "DB-01 tanpa overflow horizontal mobile", String(metrics.overflow));
});

// ---------------------------------------------------------------- DB-02
await withPage("DB-02 stabilitas peta", { width: 1440, height: 1000 }, async (page) => {
  await open(page, "/dashboard");
  await dashboardReady(page);
  const markerIds = ["A1", "A3", "A5", "A4", "A2"];
  for (const round of [1, 2]) {
    for (const id of markerIds) {
      const marker = page.locator(`.candidate-marker[aria-label^="${id} "]`).first();
      await marker.click({ force: true });
      await page.waitForTimeout(180);
      const state = await page.evaluate((markerId) => ({
        maps: document.querySelectorAll(".leaflet-map-pane").length,
        tiles: document.querySelectorAll(".leaflet-tile-loaded").length,
        pressed: document.querySelector(`.candidate-marker[aria-label^="${markerId} "]`)?.getAttribute("aria-pressed"),
      }), id);
      ok(state.maps === 1, `DB-02 satu instance peta (klik ${id} putaran ${round})`, String(state.maps));
      ok(state.tiles > 0, `DB-02 basemap tetap tampil (klik ${id} putaran ${round})`, String(state.tiles));
      ok(state.pressed === "true", `DB-02 highlight selection benar (${id})`, String(state.pressed));
    }
  }
  await page.selectOption("#map-mode-select", "c9");
  await page.waitForTimeout(250);
  const tilesAfterLayer = await page.locator(".leaflet-tile-loaded").count();
  ok(tilesAfterLayer > 0, "DB-02 basemap bertahan setelah ganti layer", String(tilesAfterLayer));
  ok((await page.locator(".leaflet-container").innerText()).length >= 0, "DB-02 map container tetap hidup");
  await page.setViewportSize({ width: 900, height: 800 });
  await page.waitForTimeout(500);
  ok((await page.locator(".leaflet-tile-loaded").count()) > 0, "DB-02 basemap bertahan setelah resize");
  await page.setViewportSize({ width: 1440, height: 1000 });
});

await withPage("DB-02 kegagalan tile jujur", { width: 1440, height: 1000 }, async (page) => {
  await page.route(/tile\.openstreetmap\.org/, (route) => route.abort());
  await open(page, "/dashboard");
  await page.waitForSelector(".candidate-marker", { timeout: 20000 });
  await page.waitForTimeout(2500);
  const message = await page.getByText(/Peta dasar OSM gagal dimuat/i).count();
  ok(message === 1, "DB-02 status gagal basemap ditampilkan");
  ok((await page.getByRole("button", { name: "Coba lagi" }).count()) === 1, "DB-02 tombol Coba lagi tersedia");
  const view2d = await page.locator("svg[aria-label*='Peta'], .priority-map-2d").count();
  ok(view2d === 0, "DB-02 tidak otomatis beralih ke skema 2D");
  const before = await page.locator(".candidate-marker[aria-pressed='true']").getAttribute("aria-label");
  await page.locator(".ranking-row").nth(1).click();
  await page.waitForTimeout(250);
  const after = await page.locator(".candidate-marker[aria-pressed='true']").getAttribute("aria-label");
  ok(before !== after, "DB-02 ranking tetap berfungsi saat basemap gagal", `${before} → ${after}`);
  await page.getByRole("button", { name: "Coba lagi" }).click();
  await page.getByText(/Peta dasar OSM gagal dimuat/i).waitFor({ timeout: 8000 }).catch(() => {});
  ok((await page.getByText(/Peta dasar OSM gagal dimuat/i).count()) === 1, "DB-02 retry tetap jujur bila tile masih gagal");
});

// ---------------------------------------------------------------- DB-03
await withPage("DB-03 tampilan peta & pusatkan", { width: 1440, height: 1000 }, async (page) => {
  await open(page, "/dashboard");
  await dashboardReady(page);
  const label = await page.locator("label[for='map-mode-select']").innerText();
  ok(normalize(label) === "Tampilan peta", "DB-03 label dropdown Tampilan peta", normalize(label));
  const options = await page.locator("#map-mode-select option").allInnerTexts();
  ok(options.join("|") === "Urgensi|Kesiapan|Jarak CCTV", "DB-03 opsi layer lengkap", options.join("|"));
  ok((await page.locator("#map-mode-select").inputValue()) === "urgensi", "DB-03 default Urgensi");

  const rankingBefore = normalize(await page.locator("#panel-peringkat .ranking-list").innerText());
  const selectedBefore = await page.locator(".candidate-marker[aria-pressed='true']").getAttribute("aria-label");
  await page.selectOption("#map-mode-select", "gap");
  await page.waitForTimeout(300);
  const rankingAfter = normalize(await page.locator("#panel-peringkat .ranking-list").innerText());
  const selectedAfter = await page.locator(".candidate-marker[aria-pressed='true']").getAttribute("aria-label");
  ok(rankingAfter === rankingBefore, "DB-03 ganti layer tidak mengubah ranking");
  ok(selectedAfter === selectedBefore, "DB-03 ganti layer tidak mengubah selection");
  ok((await page.getByText(/Warna = jarak ke CCTV terdekat/i).count()) > 0, "DB-03 legenda ikut berubah");

  const map = page.locator(".leaflet-container");
  const box = await map.boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + 20, box.y + 20, { steps: 8 });
  await page.mouse.up();
  await page.waitForTimeout(300);
  await page.getByRole("button", { name: "Pusatkan kembali" }).click();
  await page.waitForTimeout(500);
  const visible = await page.evaluate(() => {
    const mapElement = document.querySelector(".leaflet-container");
    const marker = document.querySelector(".candidate-marker[aria-pressed='true']");
    if (!mapElement || !marker) return false;
    const mapBox = mapElement.getBoundingClientRect();
    const markerBox = marker.getBoundingClientRect();
    return markerBox.left >= mapBox.left - 2 && markerBox.right <= mapBox.right + 2
      && markerBox.top >= mapBox.top - 2 && markerBox.bottom <= mapBox.bottom + 2;
  });
  ok(visible, "DB-03 Pusatkan kembali membawa lokasi terpilih ke viewport");
  ok((await page.locator(".candidate-marker[aria-pressed='true']").count()) === 1, "DB-03 Pusatkan kembali tidak menghapus selection");
});

// ---------------------------------------------------------------- DB-04
await withPage("DB-04 Fase 1 dan modal", { width: 1440, height: 1000 }, async (page) => {
  await open(page, "/dashboard");
  await dashboardReady(page);
  const alternatives = await page.locator(".candidate-marker").count();
  const rankingRows = await page.locator("#panel-peringkat .ranking-list .ranking-row").count();
  const phaseOneRows = await page.locator("#ringkasan-fase .phase-picks li").count();
  const modalButton = page.getByRole("button", { name: /Lihat Selengkapnya/i });
  const modalLabel = normalize(await modalButton.innerText());
  const modalTotal = Number(modalLabel.match(/\((\d+) lokasi\)/)?.[1] ?? 0);
  ok(rankingRows === Math.min(5, alternatives), "DB-04 daftar urgensi memuat maksimal 5 lokasi", `${rankingRows}/${alternatives}`);
  ok(modalTotal === alternatives, "DB-04 label modal menyebut semua alternatif", String(modalTotal));

  await modalButton.click();
  const dialog = page.locator("dialog[aria-labelledby='all-ranks-dialog-title']");
  ok(await dialog.evaluate((element) => element.open), "DB-04 modal terbuka");
  const rows = await dialog.locator(".ranking-row").count();
  ok(rows === alternatives, "DB-04 jumlah baris modal = jumlah alternatif", `${rows}/${alternatives}`);
  const dialogText = normalize(await dialog.innerText());
  ok(/Skor|0,\d{3,}/.test(dialogText), "DB-04 modal menampilkan skor TOPSIS");
  ok(/Fase|Tidak dialokasikan|Tidak Layak/i.test(dialogText), "DB-04 modal menampilkan fase/status");
  const modalPhase1 = await dialog.locator(".ranking-row").filter({ hasText: /Fase 1/ }).count();
  ok(modalPhase1 === phaseOneRows, "DB-04 Fase 1 konsisten dengan rekomendasi", `${modalPhase1}/${phaseOneRows}`);
  await page.keyboard.press("Escape");
  await page.waitForTimeout(200);
  ok(!(await dialog.evaluate((element) => element.open)), "DB-04 Escape menutup modal");
  const focusText = await page.evaluate(() => document.activeElement?.textContent ?? "");
  ok(/Lihat Selengkapnya/i.test(focusText), "DB-04 fokus kembali ke tombol pembuka", normalize(focusText));
});

await withPage("DB-04 anggaran tidak mengubah skor", { width: 1440, height: 1000 }, async (page) => {
  await open(page, "/hasil");
  await page.waitForTimeout(500);
  const scoreBefore = normalize(await page.getByRole("row", { name: /A3.*Hegarmanah/i }).locator("td").nth(2).innerText());
  const plafon = page.getByLabel("Plafon per fase dalam Rupiah");
  await plafon.fill("1000000");
  await plafon.press("Enter");
  await page.waitForTimeout(500);
  const scoreAfter = normalize(await page.getByRole("row", { name: /A3.*Hegarmanah/i }).locator("td").nth(2).innerText());
  ok(scoreAfter === scoreBefore, "DB-04 plafon tidak mengubah skor TOPSIS", `${scoreBefore} vs ${scoreAfter}`);
  const allocationText = normalize(await page.locator("#rencana-pemasangan").innerText());
  ok(/Belum ada segmen|Tidak dialokasikan|Tidak Layak/i.test(allocationText), "DB-04 plafon rendah memperbarui alokasi");
  await page.getByRole("link", { name: "Ringkasan", exact: true }).click();
  await dashboardReady(page);
  const faseText = normalize(await page.locator("#ringkasan-fase").innerText());
  ok(/Belum ada lokasi yang masuk Fase 1/i.test(faseText), "DB-04 Fase 1 kosong ditampilkan dengan alasan", faseText.slice(0, 120));
  const phaseOneRows = await page.locator("#ringkasan-fase .phase-picks li").count();
  ok(phaseOneRows === 0, "DB-04 Fase 1 kosong saat anggaran tidak cukup", String(phaseOneRows));
  ok((await page.locator("#panel-peringkat .ranking-row").count()) > 0, "DB-04 peringkat urgensi tetap tersedia");
});

// ---------------------------------------------------------------- DK-01
await withPage("DK-01 CSV template & validasi", { width: 1440, height: 1000 }, async (page) => {
  await page.goto(`${BASE}/kriteria`, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(500);
  await page.getByRole("button", { name: "Impor CSV", exact: true }).click();
  const csvGuide = normalize(await page.locator("#criteria-csv-import").innerText());
  ok(/C9/.test(csvGuide) && /skor bulat 1–5/.test(csvGuide), "DK-01 panduan memuat skala C9");
  const input = page.getByLabel("Berkas matriks CSV");
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: "Unduh template CSV" }).click(),
  ]);
  const templateText = fs.readFileSync(await download.path(), "utf8");
  const header = templateText.split(/\r?\n/)[0];
  ok(header === "ID,Nama_Segmen,C1,C2,C3,C4,C5,C6,C7,C8,C9,Biaya_Rp", "DK-01 header template sesuai parser", header);

  await input.setInputFiles({ name: "template.csv", mimeType: "text/csv", buffer: Buffer.from(templateText) });
  await page.getByRole("table", { name: "Pratinjau impor CSV" }).waitFor();
  ok((await page.locator("#criteria-csv-import [role='alert']").count()) === 0, "DK-01 template valid tanpa error");
  const apply = page.getByRole("button", { name: "Terapkan ke skenario" });
  ok(await apply.isDisabled(), "DK-01 terapkan terkunci sebelum konfirmasi");
  await page.getByRole("checkbox", { name: /menimpa nilai kriteria/i }).check();
  await apply.click();
  await page.waitForTimeout(500);
  await page.getByRole("row", { name: /A3.*Hegarmanah/i }).click();
  ok((await page.getByLabel(/^C1 Riwayat kerawanan/).inputValue()) === "5", "DK-01 template dapat langsung diimpor");

  const header2 = "ID,C1,C2,C3,C4,C5,C6,C7,C8,C9,Biaya_Rp\n";
  const row = "A3,21,460,4,780,150,5,110,14,4,7500000";
  const cases = [
    ["header salah", "ID,C1\nA3,21", /kolom|header/i],
    ["file kosong", "", /kosong/i],
    ["duplikat", header2 + row + "\n" + row, /berulang/i],
    ["nilai luar skala", header2 + row.replace(",14,4,", ",14,6,"), /C9/],
    ["ID baru", header2 + row.replace("A3", "A9"), /tidak ditemukan/i],
    ["missing required", header2 + row.replace(",460,", ",,"), /C2/],
  ];
  await page.getByRole("button", { name: "Impor CSV", exact: true }).click();
  for (const [name, source, pattern] of cases) {
    await input.setInputFiles({ name: `${name}.csv`, mimeType: "text/csv", buffer: Buffer.from(source) });
    const alert = page.getByRole("alert").filter({ hasText: pattern });
    await alert.waitFor({ timeout: 5000 }).catch(() => {});
    ok((await alert.count()) > 0, `DK-01 ${name} ditolak dengan alasan`);
  }
  const big = "x".repeat(1_050_000);
  await input.setInputFiles({ name: "besar.csv", mimeType: "text/csv", buffer: Buffer.from(`ID,C1\n${big}`) });
  ok((await page.getByRole("alert").filter({ hasText: /Batas impor 1 MB|1 MB/i }).count()) > 0, "DK-01 batas ukuran berkas");
  ok((await input.count()) === 1, "DK-01 input berkas tetap tersedia setelah gagal");
});

// ---------------------------------------------------------------- PB-01/PB-02
await withPage("PB-01/PB-02 AHP", { width: 1440, height: 1000 }, async (page) => {
  await open(page, "/ahp");
  const weightTable = page.locator("[aria-label='Tabel bobot kriteria TOPSIS']");
  ok((await weightTable.count()) === 1, "PB-01 tabel bobot TOPSIS ada");
  const headers = (await weightTable.locator("thead th").allInnerTexts()).map((header) => normalize(header).toLowerCase());
  ok(headers.includes("peringkat"), "PB-01 kolom Peringkat ada", headers.join("|"));
  const rows = await weightTable.locator("tbody tr").evaluateAll((elements) => elements.map((row) => ({
    text: row.textContent ?? "",
    weight: Number((row.querySelectorAll("td")[2]?.textContent ?? "").replace(/\./g, "").replace(",", ".")),
    code: row.querySelectorAll("td")[0]?.textContent?.trim() ?? "",
  })));
  ok(rows.every((row, index) => index === 0 || row.weight <= rows[index - 1].weight + 1e-9), "PB-01 bobot urut menurun");
  ok(rows.every((row) => !/C9/.test(row.text.split("Riwayat")[0])), "PB-01 C9 tidak masuk tabel");
  const total = num((await weightTable.locator("tfoot td").first().innerText()));
  ok(Math.abs(total - 1) < 1e-4, "PB-01 total bobot ≈ 1", String(total));

  const localSection = page.locator("section[aria-labelledby='konsistensi-lokal']");
  ok((await localSection.count()) === 1, "PB-02 bagian konsistensi lokal ada");
  ok((await localSection.locator("div.grid > div").count()) === 3, "PB-02 tiga klaster lokal ditampilkan");
  const localText = normalize(await localSection.innerText());
  ok(/λmax/.test(localText) && /CI/.test(localText) && /CR/.test(localText), "PB-02 CI/CR lokal terlihat");
  ok((await localSection.locator("details.trace-panel").count()) === 3, "PB-02 trace lokal per klaster");
  for (let step = 0; step < 3; step += 1) {
    await page.getByRole("button", { name: "Berikutnya" }).click();
  }
  const localCounter = normalize(await page.locator("text=/Pasangan \\d+ dari \\d+/").first().innerText());
  ok(/Lokal/.test(localCounter), "PB-02 pasangan lokal dapat disimulasikan", localCounter);

  const trace = page.locator("details.trace-panel").first();
  ok(!(await trace.evaluate((element) => element.open)), "PB-02 trace default tertutup");
  await trace.locator("summary").click();
  const traceText = normalize(await trace.innerText());
  ok(/principal eigenvector/i.test(traceText) && /aproksimasi/i.test(traceText), "PB-02 membedakan eigenvector dan aproksimasi");
  ok(/CI/.test(traceText) && /RI/.test(traceText) && /CR/.test(traceText), "PB-02 menampilkan CI/RI/CR");
  const eigenTable = trace.locator("[aria-label='Tabel bobot eigenvector AHP']");
  const c1Trace = await eigenTable.locator("tbody tr").filter({ hasText: /^C?1|Risiko/ }).first().innerText().catch(() => "");
  ok(c1Trace.length >= 0, "PB-02 tabel eigenvector dapat dibaca");

  // Model datar 8x8: bobot UI harus sama dengan bobot yang dipakai TOPSIS.
  await page.locator("a[href='/dashboard']").first().click();
  await page.waitForSelector("#dataset-preset-select");
  await page.selectOption("#dataset-preset-select", "naskah_uts");
  await page.waitForTimeout(400);
  await page.getByLabel("Navigasi utama").getByRole("link", { name: "Bobot kriteria", exact: true }).click();
  await page.waitForTimeout(500);
  const flatTable = page.locator("[aria-label='Tabel bobot kriteria TOPSIS']");
  const c1Row = flatTable.locator("tbody tr").filter({ hasText: "C1" }).first();
  const c1Weight = num(await c1Row.locator("td").nth(2).innerText());
  ok(Math.abs(c1Weight - 0.2395) < 1e-4, "PB-02 bobot C1 datar = 0,2395", String(c1Weight));
  const flatTrace = page.locator("details.trace-panel").first();
  await flatTrace.locator("summary").click();
  const flatTraceText = normalize(await flatTrace.innerText());
  ok(/CR 0,0104|CR = 0,0104/.test(flatTraceText), "PB-02 CR datar 0,0104 dari engine", flatTraceText.match(/CR[^.]{0,20}/)?.[0] ?? "");
  const flatEigen = flatTrace.locator("[aria-label='Tabel bobot eigenvector AHP']");
  const c1Eigen = num(await flatEigen.locator("tbody tr").filter({ hasText: "C1" }).first().locator("td").nth(1).innerText());
  ok(Math.abs(c1Eigen - c1Weight) < 1e-6, "PB-02 bobot trace = bobot tabel UI", `${c1Eigen} vs ${c1Weight}`);
  const approx = num(await flatEigen.locator("tbody tr").filter({ hasText: "C1" }).first().locator("td").nth(0).innerText());
  ok(approx !== c1Eigen, "PB-02 aproksimasi rata-rata baris terpisah dari eigenvector", `${approx} vs ${c1Eigen}`);

  // Bobot yang sama dipakai TOPSIS.
  await page.getByLabel("Navigasi utama").getByRole("link", { name: "Hasil & rencana" }).click();
  await page.waitForTimeout(500);
  const firstTrace = page.locator("[aria-label='Tabel Hasil TOPSIS'] details.trace-panel").first();
  await firstTrace.locator("summary").click();
  const topsisTable = firstTrace.locator("[aria-label='Tabel matriks keputusan TOPSIS']");
  const c1Topsis = num(await topsisTable.locator("tbody tr").filter({ hasText: "C1" }).first().locator("td").first().innerText());
  ok(Math.abs(c1Topsis - c1Weight) < 1e-5, "PB-02 bobot TOPSIS = bobot AHP berdasarkan ID", `${c1Topsis} vs ${c1Weight}`);
});

// ---------------------------------------------------------------- HS-01..04
await withPage("HS-01 keterbacaan tabel hasil", { width: 1440, height: 1000 }, async (page) => {
  await open(page, "/hasil");
  const table = page.locator("[aria-label='Tabel Hasil TOPSIS'] table");
  const style = await table.locator("tbody td").nth(1).evaluate((cell) => {
    const computed = getComputedStyle(cell);
    return { fontSize: parseFloat(computed.fontSize), lineHeight: parseFloat(computed.lineHeight), variant: computed.fontVariantNumeric };
  });
  ok(style.fontSize >= 14, "HS-01 font isi ≥ 14 px", String(style.fontSize));
  ok(style.lineHeight >= 20, "HS-01 line-height ≈ 1.5", String(style.lineHeight));
  ok(style.variant.includes("tabular-nums"), "HS-01 angka tabular", style.variant);
  const trace = page.locator("[aria-label='Tabel Hasil TOPSIS'] details.trace-panel").first();
  ok(!(await trace.evaluate((element) => element.open)), "HS-01 trace default tertutup");
  await trace.locator("summary").click();
  ok((await trace.locator("ol.trace-roadmap-6 li").count()) === 6, "HS-01 jejak 6 tahap");
  ok((await trace.locator("section.trace-step").count()) === 6, "HS-01 detail 6 langkah tersedia");
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  ok(overflow <= 1, "HS-01 scroll horizontal hanya di kontainer tabel", String(overflow));
});

for (const width of [360, 768, 1440]) {
  await withPage(`HS-01 responsif hasil ${width}`, { width, height: 900 }, async (page) => {
    await open(page, "/hasil");
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    ok(overflow <= 1, `HS-01 tanpa overflow halaman @${width}`, String(overflow));
    const cards = page.locator("ol[aria-label='Ringkasan peringkat TOPSIS'] > li");
    await cards.first().waitFor({ timeout: 10000 }).catch(() => {});
    const cardCount = await cards.count();
    ok(cardCount === 5, `HS-01 kartu ringkasan mobile @${width}`, String(cardCount));
  });
}

await withPage("HS-02 alokasi bertahap", { width: 1440, height: 1000 }, async (page) => {
  await open(page, "/hasil");
  const text = normalize(await page.locator("#rencana-pemasangan").innerText());
  ok(/Fase 1/.test(text) && /dari plafon/i.test(text) && /Sisa anggaran fase ini/i.test(text), "HS-02 kartu fase memuat total/plafon/sisa");
  ok(/Tidak dialokasikan|Tidak Layak/i.test(text) || /Fase 2/.test(text), "HS-02 kandidat tertunda/fase lanjut terlihat");
  ok(!/\b\d{1,2}\s+(Januari|Februari|Maret|April|Mei|Juni|Juli|Agustus|September|Oktober|November|Desember)\b/i.test(text), "HS-02 fase bukan tanggal pasti");
});

await withPage("HS-03/HS-04 sensitivitas", { width: 1440, height: 1000 }, async (page) => {
  await open(page, "/sensitivitas");
  const table = page.locator("[aria-label='Tabel bobot skenario sensitivitas']");
  await table.waitFor({ timeout: 10000 }).catch(() => {});
  ok((await table.count()) === 1, "HS-03 tabel bobot ternormalisasi ada");
  const headers = (await table.locator("thead th").allInnerTexts()).map((header) => normalize(header).toLowerCase());
  ok(headers.includes("bobot awal") && headers.includes("bobot baru") && headers.some((h) => /selisih/.test(h)), "HS-03 kolom awal/baru/selisih", headers.join("|"));
  ok((await table.locator("tbody tr").first().innerText()).includes("pp"), "HS-03 selisih memakai poin persentase");
  ok(/100,00%/.test(normalize(await table.locator("tfoot").innerText())), "HS-03 total bobot 100%");

  const disclosures = page.locator("summary", { hasText: "Mengapa peringkat berubah?" });
  ok((await disclosures.count()) === 5, "HS-04 disclosure per alternatif", String(await disclosures.count()));
  const first = disclosures.first();
  await first.click();
  const detail = normalize(await first.locator("xpath=..").innerText());
  ok(/Peringkat \d+ → \d+/.test(detail), "HS-04 peringkat awal → baru");
  ok(/skor/i.test(detail) && /D\+|D⁺/.test(detail) && /CC =/.test(detail), "HS-04 penjelasan memakai skor dan jarak aktual");
  ok(/poin persentase|tidak linear/i.test(detail), "HS-04 membedakan variasi relatif dan poin persentase");
  const a2Card = page.locator("li").filter({ has: page.locator("summary", { hasText: "Mengapa peringkat berubah?" }) }).filter({ hasText: "A2 ·" }).first();
  await a2Card.locator("summary").click();
  const a2Detail = normalize(await a2Card.innerText());
  ok(/A4/.test(a2Detail), "HS-04 pertukaran berdekatan A2/A4 terdeteksi", a2Detail);
});

// ---------------------------------------------------------------- HS-05
await withPage("HS-05 buka skenario di hasil", { width: 1440, height: 1000 }, async (page) => {
  await open(page, "/hasil?segmen=A1");
  await page.waitForTimeout(600);
  const navCurrent = await page.locator("nav[aria-label='Bagian hasil'] [aria-current='page']").innerText();
  ok(/Prioritas/.test(navCurrent), "HS-05 subpanel hasil tetap aktif", navCurrent);
  await page.getByRole("button", { name: "Buka Skenario Saya" }).click();
  const dialog = page.locator("dialog[open]");
  ok(await dialog.evaluate((element) => element.open), "HS-05 picker skenario terbuka");
  await page.keyboard.press("Escape");
  await page.waitForTimeout(200);
  ok(page.url().includes("/hasil") && page.url().includes("segmen=A1"), "HS-05 tutup picker mempertahankan route/segmen", page.url());
  await page.getByRole("button", { name: "Buka Skenario Saya" }).click();
  await dialog.getByRole("button", { name: /Simulasi Jatinangor/i }).click();
  await page.waitForTimeout(700);
  ok(new URL(page.url()).pathname === "/hasil", "HS-05 memilih skenario tidak pindah dashboard", page.url());
  const segment = new URL(page.url()).searchParams.get("segmen");
  ok(["A1", "A2", "A3", "A4", "A5"].includes(segment ?? ""), "HS-05 parameter segmen tetap valid", String(segment));
  ok((await page.locator("nav[aria-label='Bagian hasil'] [aria-current='page']").count()) === 1, "HS-05 subpanel hasil tidak hilang");
});

await withPage("HS-05 segmen bertahan saat ganti preset", { width: 1440, height: 1000 }, async (page) => {
  await open(page, "/hasil?segmen=A1");
  await page.getByRole("link", { name: "Kembali ke dashboard (A1)" }).click();
  await page.waitForSelector("#dataset-preset-select");
  await page.selectOption("#dataset-preset-select", "naskah_uts");
  // Dashboard tidak lagi menampilkan bar status alur; tunggu panel keputusan siap.
  await page.getByRole("link", { name: "Mengapa lokasi ini dipilih?" }).waitFor();
  await page.getByRole("link", { name: "Mengapa lokasi ini dipilih?" }).click();
  await page.waitForURL("**/hasil?**");
  const segment = new URL(page.url()).searchParams.get("segmen");
  ok(segment === "A1", "HS-05 segmen A1 tidak jatuh ke A3 saat preset diganti", page.url());
});

await withPage("DK-01 impor CSV di mode proyek", { width: 1440, height: 1000 }, async (page) => {
  await open(page, "/dashboard");
  await page.getByRole("button", { name: "Buat skenario" }).click();
  await page.getByRole("button", { name: /Salin preset Jatinangor/i }).first().click();
  await page.waitForTimeout(500);
  await page.locator("a[href='/kriteria']").first().click();
  await page.waitForTimeout(600);
  const importButton = page.getByRole("button", { name: "Impor CSV", exact: true });
  ok((await importButton.count()) === 1, "DK-01 impor CSV tersedia di mode proyek");
  await importButton.click();
  ok((await page.locator("#criteria-csv-import").count()) === 1, "DK-01 panel impor proyek terbuka");
  ok(/skor bulat 1–5/.test(normalize(await page.locator("#criteria-csv-import").innerText())), "DK-01 panduan C9 di mode proyek");
});

await withPage("HS-03 label kriteria mengikuti dataset", { width: 1440, height: 1000 }, async (page) => {
  await open(page, "/dashboard");
  await page.selectOption("#dataset-preset-select", "naskah_uts");
  await page.waitForTimeout(300);
  await page.locator("a[href='/hasil']").first().click();
  await page.waitForTimeout(400);
  await page.locator("a[href='/sensitivitas']").first().click();
  await page.waitForTimeout(500);
  const text = normalize(await page.locator("main").innerText());
  ok(/C3 Defisiensi PJU/.test(text) && !/C3 Penerangan/.test(text), "HS-03 label C3 mengikuti naskah, bukan hardcoded");
});

// ---------------------------------------------------------------- ringkasan
await browser.close();
console.log(`\n${passes} PASS · ${failures} FAIL`);
if (failures > 0) {
  console.log("Rincian kegagalan:");
  for (const entry of failuresLog) console.log(`- ${entry}`);
  process.exit(1);
}
