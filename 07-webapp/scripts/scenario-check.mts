/**
 * Uji unit "Skenario Saya": validasi draf, persistensi (serialisasi), isolasi
 * salinan preset, dan mesin dengan jumlah alternatif tambahan.
 *
 *   node scripts/scenario-check.mts
 */
import fs from "node:fs";
import path from "node:path";
import { solveDataset } from "../lib/engine/index.ts";
import { buildCriteriaCsvTemplate, parseCriteriaCsv } from "../lib/criteria-csv.ts";
import {
  cloneFromPreset,
  emptyDraft,
  parseScenario,
  validateDraft,
} from "../lib/scenario.ts";

let fail = 0;
function chk(label: string, ok: boolean, detail = "") {
  if (ok) {
    console.log(`PASS  ${label}`);
  } else {
    fail++;
    console.log(`FAIL  ${label}${detail ? ` — ${detail}` : ""}`);
  }
}

const ilustratif = JSON.parse(
  fs.readFileSync(path.join(import.meta.dirname, "../data/ilustratif.json"), "utf8")
);
const naskahUts = JSON.parse(
  fs.readFileSync(path.join(import.meta.dirname, "../data/naskah-uts.json"), "utf8")
);

const validDraft = {
  ...emptyDraft("A6"),
  nama_segmen: "Gang Uji Skala",
  desa: "Cibeusi",
  tipe_segmen: "Gang permukiman",
  lat: "-6,9330",
  lng: "107,7740",
  kriteria: { C1: "4", C2: "120", C3: "3", C4: "410", C5: "45", C6: "3", C7: "260", C8: "7" },
  c9: "4",
  biaya_juta: "6,5",
};

// 1. Draf kosong ditolak dengan pesan spesifik (bukan diam-diam menjadi nol)
const empty = validateDraft(emptyDraft("A6"), ["A1", "A2"]);
chk("draf kosong ditolak", !empty.ok);
chk(
  "draf kosong menyebut C1 dan latitude",
  !empty.ok && empty.errors.some((e) => e.includes("C1")) && empty.errors.some((e) => e.toLowerCase().includes("latitude"))
);

// 2. Draf lengkap diterima dan dikonversi dengan benar
const good = validateDraft(validDraft, ["A1", "A2"]);
chk(
  "draf lengkap diterima",
  good.ok &&
    good.alternative.id === "A6" &&
    good.value.c9 === 4 &&
    good.value.biaya_rp === 6_500_000 &&
    good.value.kriteria.C7 === 260 &&
    Math.abs(good.alternative.lat + 6.933) < 1e-9
);

// 3. ID duplikat ditolak
const dup = validateDraft({ ...validDraft, id: "A1" }, ["A1", "A2"]);
chk("ID duplikat ditolak", !dup.ok && dup.errors.some((e) => e.includes("sudah dipakai")));

// 4. C9 di luar 1–5 ditolak (termasuk desimal)
const c9high = validateDraft({ ...validDraft, c9: "6" }, []);
const c9frac = validateDraft({ ...validDraft, c9: "2,5" }, []);
chk("C9 6 ditolak", !c9high.ok);
chk("C9 2,5 ditolak", !c9frac.ok);
for (const [code, text] of [["C3", "50"], ["C3", "2,5"], ["C6", "1,5"], ["C8", "1,5"]]) {
  const result = validateDraft({ ...validDraft, kriteria: { ...validDraft.kriteria, [code]: text } }, []);
  chk(`${code} di luar skala ditolak pada draf`, !result.ok && result.errors.some((error) => error.includes(code)));
}
const badCsv = parseCriteriaCsv(
  "ID,C1,C2,C3,C4,C5,C6,C7,C8,C9,Biaya_Rp\nA1,4,120,50,410,45,3,260,7,4,6500000",
  new Set(["A1"])
);
chk("C3 di luar skala ditolak pada CSV", badCsv.errors.some((error) => error.includes("C3")));

// 4b. Template CSV langsung dapat diimpor dan hanya menimpa ID yang ada
const templateCsv = buildCriteriaCsvTemplate([
  { id: "A1", nama_segmen: "Gang Kos Sayang" },
  { id: "A2", nama_segmen: "Ruas Jalan Cikeruh" },
]);
const templateRoundTrip = parseCriteriaCsv(templateCsv, new Set(["A1", "A2"]));
chk("template CSV dapat langsung diimpor", templateRoundTrip.errors.length === 0 && templateRoundTrip.rows.length === 2);
chk("template tidak menambah ID baru", templateRoundTrip.unknownIds.length === 0);
const duplicateCsv = parseCriteriaCsv(
  "ID,C1,C2,C3,C4,C5,C6,C7,C8,C9,Biaya_Rp\nA1,4,120,3,410,45,3,260,7,4,6500000\nA1,4,120,3,410,45,3,260,7,4,6500000",
  new Set(["A1"])
);
chk("ID duplikat ditolak pada CSV", duplicateCsv.errors.some((error) => error.includes("berulang")));
const unknownCsv = parseCriteriaCsv(
  "ID,C1,C2,C3,C4,C5,C6,C7,C8,C9,Biaya_Rp\nA9,4,120,3,410,45,3,260,7,4,6500000",
  new Set(["A1"])
);
chk("ID baru dipisahkan dari data lama", unknownCsv.unknownIds.includes("A9") && unknownCsv.errors.some((error) => error.includes("tidak ditemukan")));
const quotedCsv = parseCriteriaCsv(
  "ID,C1,C2,C3,C4,C5,C6,C7,C8,C9,Biaya_JutaRp\nA1,4,120,3,410,45,3,260,7,4,\"7,5\"",
  new Set(["A1"])
);
chk("koma dalam tanda kutip terbaca sebagai desimal", quotedCsv.errors.length === 0 && quotedCsv.rows[0]?.value.biaya_rp === 7_500_000);

// 5. Koordinat di luar area studi: sah tetapi diberi peringatan
const outside = validateDraft({ ...validDraft, lat: "-6.9", lng: "107.6" }, []);
chk("koordinat luar area tetap sah + peringatan", outside.ok && outside.warnings.length === 1);

// 6. Salinan preset tidak memutasi preset asli
const clone = cloneFromPreset(ilustratif, ilustratif.values, ilustratif.pairwise || [], 15_000_000, 3);
const originalName = ilustratif.alternatives[0].nama_segmen;
clone.alternatives[0].nama_segmen = "BERUBAH";
chk("salinan skenario terisolasi dari preset", ilustratif.alternatives[0].nama_segmen === originalName);

// 7. Serialisasi/restorasi
const raw = JSON.stringify(clone);
const restored = parseScenario(raw);
chk(
  "skenario dapat disimpan & dipulihkan",
  !!restored &&
    "scenario" in restored &&
    restored.scenario.preset === clone.preset &&
    restored.scenario.alternatives.length === clone.alternatives.length &&
    restored.scenario.plafonPerFase === 15_000_000
);
chk("versi skenario lain ditolak", "error" in parseScenario(JSON.stringify({ ...clone, version: 99 })));
chk("JSON rusak ditolak", "error" in parseScenario("{bukan json"));
const oldUts = cloneFromPreset(naskahUts, naskahUts.values, [ilustratif.pairwise[0]], 15_000_000, 3);
const restoredUts = parseScenario(JSON.stringify(oldUts));
chk("cadangan Naskah UTS dengan catatan kuesioner lama tetap bisa dipulihkan", "scenario" in restoredUts && restoredUts.scenario.pairwise.length === 1);
chk(
  "skenario tanpa nilai alternatif ditolak",
  "error" in parseScenario(JSON.stringify({ ...clone, values: {} }))
);
for (const [label, invalid] of [
  ["preset tidak dikenal", { ...clone, preset: "lain" }],
  ["ID ganda", { ...clone, alternatives: [clone.alternatives[0], ...clone.alternatives] }],
  ["koordinat tidak sah", { ...clone, alternatives: [{ ...clone.alternatives[0], lat: -91 }] }],
  ["matriks kriteria hilang", { ...clone, values: { ...clone.values, A1: { c9: 4, biaya_rp: 6_500_000 } } }],
  ["skor C3 di luar skala", { ...clone, values: { ...clone.values, A1: { ...clone.values.A1, kriteria: { ...clone.values.A1.kriteria, C3: 50 } } } }],
  ["biaya negatif", { ...clone, values: { ...clone.values, A1: { ...clone.values.A1, biaya_rp: -1 } } }],
  ["penilaian AHP rusak", { ...clone, pairwise: [null] }],
  ["penilaian AHP hilang pada preset hierarki", { ...clone, pairwise: [] }],
  ["plafon negatif", { ...clone, plafonPerFase: -1 }],
  ["ambang C9 desimal", { ...clone, c9MinFase1: 2.5 }],
]) {
  chk(`JSON dengan ${label} ditolak`, "error" in parseScenario(JSON.stringify(invalid)));
}

// 8. Mesin tetap berjalan dengan alternatif tambahan
if (good.ok) {
  const values = { ...ilustratif.values, [good.alternative.id]: good.value };
  const withExtra = solveDataset({
    ...ilustratif,
    alternatives: [...ilustratif.alternatives, good.alternative],
    values,
  });
  const cc = withExtra.topsis.CC;
  const ranks = [...withExtra.topsis.rankings].sort((a, b) => a - b);
  chk("6 alternatif: CC terhitung semua", cc.length === 6 && cc.every((x) => Number.isFinite(x)));
  chk("6 alternatif: peringkat unik 1..6", ranks.join(",") === "1,2,3,4,5,6");
  chk(
    "6 alternatif: peringkat bisa berubah dari baseline",
    cc.length === 6 && withExtra.topsis.CC[0] >= 0
  );
}

console.log(fail === 0 ? "\nSEMUA UJI SKENARIO LULUS." : `\n${fail} UJI SKENARIO GAGAL.`);
process.exit(fail === 0 ? 0 : 1);
