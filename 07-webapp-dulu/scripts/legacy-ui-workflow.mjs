/**
 * SKRIP LAMA (arsip): menargetkan UI sebelum revisi addendum.
 * Tidak dijalankan oleh `npm run test:workflow` / `test:scenario`.
 * Acceptance aktif ada di scripts/ui-addendum.mjs, ui-guided-flow.mjs,
 * workflow-check.mts, dan scenario-check.mts.
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { after, test } from "node:test";
import { chromium } from "playwright-core";

const base = process.env.BASE_URL ?? "http://127.0.0.1:3111";
const browser = await chromium.launch({ executablePath: process.env.CHROME });
after(() => browser.close());

async function openPage(t, path) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  page.setDefaultTimeout(15000);
  t.after(() => page.close());
  await page.goto(base + path, { waitUntil: "domcontentloaded" });
  return page;
}

const preset = JSON.parse(readFileSync(new URL("../data/ilustratif.json", import.meta.url), "utf8"));
function scenarioFile(overrides = {}) {
  return {
    name: "skenario.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify({
      version: 1, preset: preset.id, alternatives: preset.alternatives, values: preset.values,
      pairwise: preset.pairwise, plafonPerFase: 15_000_000, c9MinFase1: 3, ...overrides,
    })),
  };
}

test("Beranda menunjukkan contoh simulasi dan navbar memuat empat tujuan", async (t) => {
  const page = await openPage(t, "/");
  const mainNav = page.getByRole("navigation", { name: "Navigasi utama" });
  assert.deepEqual(await mainNav.getByRole("link").allTextContents(), ["Dashboard", "Data Kriteria", "Pembobotan", "Hasil"]);
  assert.match(await page.getByRole("region", { name: "Rencana pemasangan" }).innerText(), /Preset Jatinangor[\s\S]*14,0[\s\S]*Hegarmanah[\s\S]*Gang Kos Sayang/);
  await page.getByRole("link", { name: "Buka Dashboard" }).first().click();
  await page.waitForURL("**/dashboard");
  assert.match(await page.getByRole("region", { name: "Ringkasan keputusan" }).innerText(), /Fase 1[\s\S]*A3[\s\S]*A1[\s\S]*14,0[\s\S]*15,0/);
  await page.locator(".leaflet-container").waitFor();
  assert.ok((await page.locator(".leaflet-container").boundingBox()).y < 700);
  const third = await page.locator(".ranking-list li").nth(2).boundingBox();
  assert.ok(third.y + third.height < 900);
});

test("navigasi Hasil mempertahankan URL dan plafon aktif", async (t) => {
  const page = await openPage(t, "/hasil");
  const nav = page.getByRole("navigation", { name: "Bagian hasil" });
  assert.equal(await nav.getByRole("link", {name: "Prioritas & anggaran"}).getAttribute("aria-current"), "page");
  await page.getByLabel("Plafon per fase dalam Rupiah").fill("8000000");
  await nav.getByRole("link", {name: "Bandingkan skenario"}).click();
  await page.waitForURL("**/perbandingan");
  await nav.getByRole("link", {name: "Uji sensitivitas"}).click();
  await page.waitForURL("**/sensitivitas");
  await page.goBack();
  assert.equal(await nav.getByRole("link", {name: "Bandingkan skenario"}).getAttribute("aria-current"), "page");
  await nav.getByRole("link", {name: "Prioritas & anggaran"}).click();
  assert.equal(await page.getByLabel("Plafon per fase dalam Rupiah").inputValue(), "8000000");
});

test("ponsel membuka panel dan titik dari URL lalu menyinkronkan alasan", async (t) => {
  const page = await openPage(t, "/dashboard?segmen=A1&panel=peringkat");
  await page.setViewportSize({ width: 390, height: 844 });
  const rankTab = page.getByRole("tab", { name: "Peringkat" });
  await page.getByRole("tab", { name: "Peringkat", selected: true }).waitFor();
  assert.equal(await rankTab.getAttribute("aria-selected"), "true");
  await page.getByRole("button", {name: /A4 Gang Cipacing/}).click();
  assert.match(page.url(), /segmen=A4/);
  assert.match(await page.getByRole("status", { name: "Titik terpilih" }).innerText(), /A4/);
  await rankTab.focus();
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("Enter");
  await page.locator(".leaflet-container").waitFor();
  assert.equal(await page.getByRole("tab", {name: "Peta"}).getAttribute("aria-selected"), "true");
  assert.match(await page.getByRole("status", {name: "Titik terpilih"}).innerText(), /A4/);
});

test("menu ponsel mengelola fokus saat dibuka, ditutup, dan memilih rute", async (t) => {
  const page = await openPage(t, "/dashboard");
  await page.setViewportSize({ width: 390, height: 844 });
  const trigger = page.getByRole("button", { name: "Buka menu navigasi" });
  await trigger.click();
  const menu = page.getByRole("dialog", { name: "Navigasi SiPrioCCTV" });
  assert.equal(await menu.getByRole("button", { name: "Tutup menu" }).evaluate((el) => document.activeElement === el), true);
  await page.keyboard.press("Escape");
  await menu.waitFor({ state: "hidden" });
  assert.equal(await trigger.evaluate((el) => document.activeElement === el), true);
  await trigger.click();
  await menu.getByRole("link", { name: "Data Kriteria" }).click();
  await page.waitForURL("**/kriteria");
  await page.waitForFunction(() => document.activeElement?.id === "konten");
  await menu.waitFor({ state: "hidden" });
});

test("tambah titik membuka pop-up tanpa menggeser peta dan mengembalikan fokus", async (t) => {
  const page = await openPage(t, "/dashboard");
  await page.setViewportSize({ width: 390, height: 844 });
  const map = page.locator(".leaflet-container");
  await map.waitFor();
  const before = await map.boundingBox();
  const trigger = page.getByRole("button", { name: "+ Tambah titik" });
  await trigger.click();
  const dialog = page.getByRole("dialog", { name: "Tambah titik" });
  await dialog.waitFor({ timeout: 2500 });
  assert.ok(await dialog.getByLabel("Nama segmen").getAttribute("placeholder"));
  assert.ok(Math.abs((await map.boundingBox()).y - before.y) <= 1);
  await page.keyboard.press("Escape");
  await dialog.waitFor({ state: "hidden" });
  assert.equal(await trigger.evaluate(el => document.activeElement === el), true);
});

test("katalog A6–A15 mengisi identitas dan estimasi penilaian", async (t) => {
  const page = await openPage(t, "/dashboard");
  await page.getByRole("button", { name: "+ Tambah titik" }).click();
  const dialog = page.getByRole("dialog", { name: "Tambah titik" });
  await dialog.waitFor({ timeout: 2500 });
  const candidate = dialog.getByLabel("Sumber lokasi");
  assert.deepEqual(await candidate.locator("option").evaluateAll(options => options.map(option => option.value)), ["", "A6", "A7", "A8", "A9", "A10", "A11", "A12", "A13", "A14", "A15"]);
  await candidate.selectOption("A9");
  assert.equal(await dialog.getByLabel("Latitude").inputValue(), "-6.9358193");
  assert.equal(await dialog.getByLabel("Longitude").inputValue(), "107.7651070");
  for (const [id, latitude, longitude] of [
    ["A7", "-6.9402", "107.7686"],
    ["A8", "-6.9413093", "107.7646555"],
    ["A10", "-6.9306", "107.7801"],
    ["A11", "-6.9411753", "107.7764118"],
    ["A12", "-6.9318", "107.7809"],
    ["A13", "-6.9395", "107.7896"],
    ["A14", "-6.9452", "107.7675"],
    ["A15", "-6.931553", "107.77583"],
  ]) {
    await candidate.selectOption(id);
    assert.equal(await dialog.getByLabel("Latitude").inputValue(), latitude);
    assert.equal(await dialog.getByLabel("Longitude").inputValue(), longitude);
  }
  await candidate.selectOption("A6");
  assert.equal(await dialog.getByLabel("Nama segmen").inputValue(), "Jalan Ciseke RW 03");
  assert.equal(await dialog.getByLabel("Desa").inputValue(), "Cikeruh");
  assert.equal(await dialog.getByLabel("Latitude").inputValue(), "-6.9338893");
  await dialog.getByRole("link", { name: /RKPD Sumedang/ }).waitFor();
  await dialog.getByText(/tumpang tindih dengan A2/i).waitFor();
  await dialog.getByLabel("Latitude").fill("-6.93388");
  await dialog.getByLabel("Longitude").fill("107.77571");
  await dialog.getByRole("button", { name: "Lanjut ke penilaian" }).click();
  for (const [id, expected] of Object.entries({ c1: "3.2", c2: "95", c3: "4", c4: "360", c5: "38", c6: "2", c7: "420", c8: "5", c9: "3", biaya: "6.5" })) {
    assert.equal(await dialog.locator(`#seg-${id}`).inputValue(), expected);
  }
  const values = [4, 120, 3, 410, 45, 3, 260, 7, 4, 6.5];
  for (const [index, id] of ["c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "biaya"].entries()) {
    await dialog.locator(`#seg-${id}`).fill(String(values[index]));
  }
  await dialog.getByRole("button", { name: "Simpan segmen" }).click();
  await dialog.waitFor({ state: "hidden" });
  assert.match(await page.getByRole("status", { name: "Titik terpilih" }).innerText(), /A6 · Jalan Ciseke RW 03/);
  await page.getByRole("button", { name: "+ Tambah titik" }).click();
  assert.equal(await candidate.locator('option[value="A6"]').isDisabled(), true);
  assert.equal(await dialog.getByLabel("ID segmen").inputValue(), "A16");
});

test("peta skematik dapat memilih titik dari keyboard ketika tile GIS gagal", async (t) => {
  const page = await openPage(t, "/");
  await page.route("https://tile.openstreetmap.org/**", (route) => route.abort());
  await page.goto(base + "/dashboard?segmen=tidak-ada", { waitUntil: "domcontentloaded" });
  await page.waitForURL(/segmen=A3/);
  await page.getByText("Peta dasar belum tersedia.", { exact: false }).waitFor();
  await page.getByRole("button", { name: "2D Skematik", exact: true }).click();
  const pin = page.getByRole("button", { name: "A2 · Ruas Jalan Cikeruh", exact: true });
  await pin.focus();
  await page.keyboard.press("Space");
  assert.match(page.url(), /segmen=A2/);
  assert.equal(await pin.getAttribute("aria-pressed"), "true");
  assert.match(await page.getByRole("status", { name: "Titik terpilih" }).innerText(), /A2/);
});

test("cadangan JSON bisa dipulihkan pada browser baru dan data rusak tidak menimpa skenario", async (t) => {
  const page = await openPage(t, "/dashboard");
  const importer = page.locator('input[accept*=".json"]');
  assert.equal(await importer.count(), 1);
  await importer.setInputFiles(scenarioFile({ plafonPerFase: 8_000_000 }));
  await page.getByText("Skenario dipulihkan dari berkas.", { exact: true }).waitFor();
  await importer.setInputFiles(scenarioFile({ pairwise: [null] }));
  await page.getByRole("alert").filter({ hasText: /AHP/ }).waitFor();
  await page.reload();
  await page.getByRole("link", { name: "Hasil", exact: true }).click();
  assert.equal(await page.getByLabel("Plafon per fase dalam Rupiah").inputValue(), "8000000");
});

test("membatalkan hapus skenario menjaga skenario yang tersimpan", async (t) => {
  const page = await openPage(t, "/kriteria");
  await page.getByRole("button", { name: "Simpan sebagai skenario" }).click();
  await page.getByRole("link", { name: "Dashboard", exact: true }).click();
  await page.waitForURL("**/dashboard");
  let confirmed = false;
  page.once("dialog", async (dialog) => { confirmed = true; await dialog.dismiss(); });
  await page.getByRole("button", { name: "Hapus skenario" }).click();
  assert.equal(confirmed, true);
  await page.reload();
  await page.locator("main").getByRole("status").filter({ hasText: /Skenario Saya aktif/i }).waitFor();
});

test("ekspor CSV mempertahankan nama segmen dengan kutip, koma, dan pagar", async (t) => {
  const page = await openPage(t, "/kriteria");
  await page.getByRole("button", { name: "Simpan sebagai skenario" }).click();
  await page.getByRole("link", { name: "Dashboard", exact: true }).click();
  page.once("dialog", (dialog) => dialog.accept());
  const alternatives = preset.alternatives.map((alt) => alt.id === "A3" ? { ...alt, nama_segmen: 'Gang "Utara", #1' } : alt);
  await page.locator('input[accept*=".json"]').setInputFiles(scenarioFile({ alternatives }));
  await page.getByText("Skenario dipulihkan dari berkas.", { exact: true }).waitFor();
  await page.getByRole("link", { name: "Hasil", exact: true }).click();
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: "Unduh hasil (CSV)" }).click(),
  ]);
  const text = readFileSync(await download.path(), "utf8");
  assert.match(text, /"Gang ""Utara"", #1"/);
  assert.equal(text.trimEnd().split("\n").length, 6);
});

test("editor kriteria menjaga rentang C3 sebelum skenario disimpan", async (t) => {
  const page = await openPage(t, "/kriteria");
  const c3 = page.getByLabel(/^C3 Defisiensi penerangan/);
  await c3.fill("50");
  await page.getByRole("button", { name: "Simpan sebagai skenario" }).click();
  assert.equal(await c3.inputValue(), "5");
});

test("tile dan marker GIS terpasang pada panel saat pan dan zoom", async (t) => {
  const page = await openPage(t, "/dashboard");
  const map = page.locator(".leaflet-container");
  await map.locator(".leaflet-tile-loaded").first().waitFor();
  const positions = await map.evaluate((el) => [".leaflet-tile-loaded", ".dss-gis-marker"]
    .map((selector) => getComputedStyle(el.querySelector(selector)).position));
  assert.deepEqual(positions, ["absolute", "absolute"]);
  await map.locator(".leaflet-tile").first().evaluate(() =>
    Promise.all([...document.querySelectorAll(".leaflet-tile")].map((tile) => tile.decode().catch(() => {})))
  );
  assert.equal(await map.evaluate((el) => {
    const bounds = el.getBoundingClientRect();
    const tiles = [...el.querySelectorAll(".leaflet-tile-loaded")];
    return [0.1, 0.5, 0.9].every((x) => [0.1, 0.5, 0.9].every((y) =>
      tiles.some((tile) => {
        const rect = tile.getBoundingClientRect();
        const px = bounds.left + bounds.width * x;
        const py = bounds.top + bounds.height * y;
        return px >= rect.left && px <= rect.right && py >= rect.top && py <= rect.bottom;
      })
    ));
  }), true);

  await map.scrollIntoViewIfNeeded();
  const bounds = await map.boundingBox();
  const marker = map.locator(".dss-gis-marker").first();
  const before = await marker.boundingBox();
  await page.mouse.move(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2);
  await page.mouse.down();
  await page.mouse.move(bounds.x + bounds.width / 2 + 45, bounds.y + bounds.height / 2, { steps: 5 });
  await page.mouse.up();
  assert.ok((await marker.boundingBox()).x > before.x + 25);
  const markerSpacing = () => map.locator(".dss-gis-marker").evaluateAll(([first, second]) =>
    Math.abs(first.getBoundingClientRect().x - second.getBoundingClientRect().x));
  const spacing = await markerSpacing();
  const zoom = await map.locator(".leaflet-tile-loaded").first().evaluate((tile) => Number(tile.src.split("/").at(-3)));
  await map.locator(".leaflet-control-zoom-in").click();
  await page.waitForFunction((previousZoom) => [...document.querySelectorAll(".leaflet-tile-loaded")]
    .some((tile) => Number(tile.src.split("/").at(-3)) === previousZoom + 1), zoom);
  await map.locator(".leaflet-zoom-anim").waitFor({ state: "detached" });
  assert.ok(Math.abs((await markerSpacing()) - spacing * 2) <= 3);
});

test("semua fase dan alasan tidak dialokasikan tampil di Hasil dan Dashboard", async (t) => {
  const page = await openPage(t, "/hasil");
  const budget = page.getByLabel("Plafon per fase dalam Rupiah");
  await budget.fill("8000000");
  const hasil = page.getByRole("heading", { name: /Alokasi bertahap/ }).locator("..");
  assert.match(await hasil.innerText(), /Fase 5[\s\S]*A5/i);
  await page.getByRole("link", { name: "Dashboard", exact: true }).click();
  const dashboard = page.getByRole("heading", { name: /Rencana pemasangan bertahap/i }).locator("..");
  assert.match(await dashboard.innerText(), /Fase 5[\s\S]*A5/i);
  await page.getByRole("link", { name: "Hasil", exact: true }).click();
  await budget.fill("6000000");
  assert.match(await hasil.innerText(), /Tidak dialokasikan[\s\S]*A3[\s\S]*melebihi plafon/i);
});

test("AHP menulis arah perbandingan sesuai label slider", async (t) => {
  const page = await openPage(t, "/ahp");
  await page.getByRole("tab", { name: /G1/ }).click();
  const slider = page.getByRole("slider", { name: /Saaty antara Risiko dan Paparan Aktivitas/i });
  // Nilai 1 pada slider berarti Paparan dua kali lebih penting daripada Risiko.
  await slider.focus();
  await page.keyboard.press("Home");
  for (let i = 0; i < 9; i++) await page.keyboard.press("ArrowRight");
  await page.getByText("Paparan Aktivitas lebih penting, skala 2").waitFor();
  const paparan = page.getByRole("row", { name: /^Paparan/ });
  const risiko = page.getByRole("row", { name: /^Risiko/ });
  assert.equal((await paparan.getByRole("cell").nth(0).innerText()).trim(), "2,00");
  assert.equal((await risiko.getByRole("cell").nth(1).innerText()).trim(), "0,50");
});

test("perubahan kriteria dapat disimpan sebagai skenario dan pulih setelah muat ulang", async (t) => {
  const page = await openPage(t, "/kriteria");
  const field = page.getByLabel(/^C1 Riwayat kerawanan/);
  await field.fill("17");
  const save = page.getByRole("button", { name: "Simpan sebagai skenario", exact: true });
  assert.equal(await save.count(), 1);
  await save.click();
  await page.getByRole("status").filter({ hasText: /tersimpan di browser/i }).waitFor();
  await page.reload();
  await page.locator("main").getByRole("status").filter({ hasText: /Skenario Saya aktif/i }).waitFor();
  await page.getByRole("row", { name: /A3.*Hegarmanah/i }).click();
  assert.equal(await field.inputValue(), "17");
});

test("impor CSV memvalidasi berkas dan baru mengubah skenario setelah konfirmasi", async (t) => {
  const page = await openPage(t, "/kriteria");
  const field = page.getByLabel(/^C1 Riwayat kerawanan/);
  page.on("dialog", (dialog) => dialog.dismiss());
  await page.getByRole("button", { name: "Impor CSV", exact: true }).click();
  const input = page.getByLabel("Berkas matriks CSV");
  assert.equal(await input.count(), 1);
  const upload = (text) => input.setInputFiles({ name: "matriks.csv", mimeType: "text/csv", buffer: Buffer.from(text) });
  await upload("ID,C1\nA3,21");
  await page.getByRole("alert").filter({ hasText: /kolom/i }).waitFor();
  assert.equal(await field.inputValue(), "15");

  const header = "ID,C1,C2,C3,C4,C5,C6,C7,C8,C9,Biaya_Rp\n";
  const row = "A3,21,460,4,780,150,5,110,14,4,7500000";
  for (const [text, error] of [
    [row + "\n" + row, /berulang/i],
    [row.replace("A3", "A9"), /tidak ditemukan/i],
    [row.replace(",14,4,", ",14,6,"), /C9/],
    [row.replace(",460,", ",,"), /C2/],
    [row.replace("7500000", "-1"), /biaya/i],
  ]) {
    await upload(header + text);
    await page.getByRole("alert").filter({ hasText: error }).waitFor();
    assert.equal(await field.inputValue(), "15");
  }

  await upload("\uFEFFKode;C1;C2;C3;C4;C5;C6;C7;C8;C9;Biaya_JutaRp\r\nA3;21;460;4;780;150;5;110;14;4;\"7,5\"\r\n");
  const preview = page.getByRole("table", { name: "Pratinjau impor CSV" });
  await preview.waitFor();
  assert.match(await preview.innerText(), /A3[\s\S]*21[\s\S]*7\.500\.000/);
  assert.equal(await field.inputValue(), "15");
  const apply = page.getByRole("button", { name: "Terapkan ke skenario" });
  assert.equal(await apply.isDisabled(), true);
  await page.getByRole("checkbox", { name: /menimpa nilai kriteria/i }).check();
  await page.getByRole("button", { name: "Terapkan ke skenario" }).click();
  assert.equal(await field.inputValue(), "21");
  assert.match(await page.getByRole("region", { name: "Sumber data & status" }).innerText(), /Impor CSV[\s\S]+Tanggal input/i);
  await page.reload();
  await page.locator("main").getByRole("status").filter({ hasText: /Skenario Saya aktif/i }).waitFor();
  await page.getByRole("row", { name: /A3.*Hegarmanah/i }).click();
  assert.equal(await field.inputValue(), "21");
});

test("alasan prioritas mengikuti titik peta dan pilihan hasil", async (t) => {
  const page = await openPage(t, "/dashboard");
  const map = page.locator(".leaflet-container");
  await map.getByTitle("A1 · Gang Kos Sayang", { exact: true }).click();
  const compact = page.getByRole("status", { name: "Titik terpilih" });
  assert.match(await compact.innerText(), /A1 · Gang Kos Sayang/);
  assert.match(await compact.innerText(), /Selisih terbobot terbesar/);
  const marker = map.getByRole("button", { name: "A4 · Gang Cipacing", exact: true });
  await marker.focus();
  await page.keyboard.press("Enter");
  assert.equal(await marker.getAttribute("aria-pressed"), "true");
  assert.equal(await marker.evaluate((el) => document.activeElement === el), true);
  assert.equal(await page.getByRole("button", { name: /A4 Gang Cipacing/ }).getAttribute("aria-pressed"), "true");

  await page.getByRole("link", { name: "Lihat rincian alasan" }).click();
  await page.waitForURL("**/hasil?segmen=A4");
  const detail = page.getByRole("region", { name: /Mengapa A4 ada di peringkat/ });
  assert.match(await detail.innerText(), /A4 · Gang Cipacing/);
  assert.match(await detail.innerText(), /C1[\s\S]+Bobot|Bobot[\s\S]+C1/i);
  assert.equal(await page.evaluate(() => document.activeElement?.id), "alasan-prioritas-title");
  await page.getByRole("link", { name: "Lihat alasan A4" }).click();
  assert.match(await detail.innerText(), /A4 · Gang Cipacing[\s\S]+Fase 2[\s\S]+C9/i);
});

test("bandingkan skenario menguji plafon tanpa mengubah data aktif", async (t) => {
  const page = await openPage(t, "/dashboard");
  await page.getByRole("link", { name: "Hasil", exact: true }).click();
  const compare = page.getByRole("navigation", { name: "Bagian hasil" }).getByRole("link", { name: "Bandingkan skenario" });
  await compare.click();
  await page.getByLabel("Plafon simulasi per fase (Rp)").fill("8000000");
  const row = page.getByRole("row", { name: /A5.*Cileles/i });
  assert.match(await row.innerText(), /0,1397[\s\S]+Fase 3[\s\S]+0,1397[\s\S]+Fase 5/i);
  assert.match(await page.locator("main").innerText(), /Urutan urgensi tetap/i);
  await page.getByRole("navigation", { name: "Bagian hasil" }).getByRole("link", { name: "Prioritas & anggaran" }).click();
  assert.equal(await page.getByLabel("Plafon per fase dalam Rupiah").inputValue(), "15000000");
});

test("bukti sumber mencatat perubahan nilai dan tetap ada setelah muat ulang", async (t) => {
  const page = await openPage(t, "/kriteria");
  const evidence = page.getByRole("region", { name: "Sumber data & status" });
  assert.match(await evidence.innerText(), /Tanggal pengukuran belum tercatat/i);
  const field = page.getByLabel(/^C1 Riwayat kerawanan/);
  await field.fill("19");
  await page.getByRole("button", { name: "Simpan sebagai skenario", exact: true }).click();
  await page.reload();
  await page.locator("main").getByRole("status").filter({ hasText: /Skenario Saya aktif/i }).waitFor();
  await page.getByRole("row", { name: /A3.*Hegarmanah/i }).click();
  const c1 = evidence.getByRole("listitem").filter({ hasText: /C1 · / });
  assert.match(await c1.innerText(), /Input manual[\s\S]+Tanggal input/i);
  assert.equal(await c1.locator("time[datetime]").count(), 1);
  assert.match(await evidence.innerText(), /Checklist survei A3/i);
});

test("ringkasan cetak berisi fase dan alasan sesuai hasil aktif", async (t) => {
  const page = await openPage(t, "/hasil");
  const printAction = page.getByRole("button", { name: "Cetak / simpan PDF", exact: true });
  assert.equal(await printAction.count(), 1);
  await page.getByLabel("Plafon per fase dalam Rupiah").fill("6000000");
  await page.emulateMedia({ media: "print" });
  const report = page.getByRole("heading", { name: "Ringkasan keputusan CCTV" }).locator("..");
  assert.match(await report.innerText(), /Ilustratif[\s\S]+Rp6\.000\.000[\s\S]+Tidak dialokasikan[\s\S]+melebihi plafon/i);
  assert.equal(await page.getByRole("navigation").count(), 0);
});

test("ponsel menampilkan keputusan utama dan rincian TOPSIS tanpa geser mendatar", async (t) => {
  const page = await openPage(t, "/dashboard");
  await page.setViewportSize({ width: 390, height: 844 });
  const keyDecision = page.getByRole("region", { name: "Ringkasan keputusan" });
  assert.match(await keyDecision.innerText(), /Fase 1[\s\S]+A3[\s\S]+A1[\s\S]+Rp14,0 jt/i);
  assert.ok((await page.getByRole("heading", { name: "Peta prioritas segmen" }).boundingBox()).y < 844);
  await page.locator(".leaflet-container").waitFor();
  assert.ok((await page.locator(".leaflet-container").boundingBox()).y < 844);
  await page.goto(base + "/hasil");
  const mobile = page.getByRole("list", { name: "Ringkasan peringkat TOPSIS" });
  assert.match(await mobile.innerText(), /A3[\s\S]+0,7674[\s\S]+Fase 1[\s\S]+Rp7,0 jt/i);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 390);
});
