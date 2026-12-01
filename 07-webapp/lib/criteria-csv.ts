import type { AlternativeValue } from "./engine/types.ts";
import { encodeCsv, parseNumber } from "./format.ts";
import { criterionRule, KRITERIA_URGENSI, validCriterionValue } from "./scenario.ts";

export interface CriteriaCsvRow {
  id: string;
  value: AlternativeValue;
}

export interface CriteriaCsvParseResult {
  /** Baris valid yang akan menimpa ID yang sudah ada. */
  rows: CriteriaCsvRow[];
  /** ID pada berkas yang belum ada di skenario aktif (tidak diimpor). */
  unknownIds: string[];
  /** Kesalahan yang memblokir impor. Kosong berarti berkas sah. */
  errors: string[];
}

/** Batas ukuran berkas impor (1 MB) agar browser tidak membeku. */
export const CSV_MAX_BYTES = 1_000_000;

const MAX_ERRORS = 25;

function readRows(source: string): string[][] | null {
  const text = source.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n").trimEnd() + "\n";
  const header = text.trimStart().split("\n", 1)[0];
  const hasSemicolon = header.match(/"(?:""|[^"])*"|[;,]/g)?.some((token) => token === ";");
  const cell = hasSemicolon
    ? /(?:"((?:[^"]|"")*)"|([^";\n]*))([;\n])/gy
    : /(?:"((?:[^"]|"")*)"|([^",\n]*))([,\n])/gy;
  const rows: string[][] = [];
  let row: string[] = [];
  while (cell.lastIndex < text.length) {
    const match = cell.exec(text);
    if (!match) return null;
    const [, quoted, plain, delimiter] = match;
    row.push((quoted === undefined ? plain : quoted.replace(/""/g, '"')).trim());
    if (delimiter === "\n") {
      if (row.length > 1 || row[0]) rows.push(row);
      row = [];
    }
  }
  return rows;
}

/**
 * Parse CSV nilai kriteria dan cocokkan dengan ID skenario aktif.
 *
 * Parser tidak menambahkan segmen baru: baris dengan ID yang belum ada
 * dilaporkan terpisah sebagai `unknownIds` agar pengguna bisa membedakan
 * data baru dari data yang akan menimpa ID lama. Semua kesalahan
 * dikumpulkan (hingga 25) sehingga satu perbaikan tidak menutupi yang lain.
 */
export function parseCriteriaCsv(
  source: string,
  existingIds: ReadonlySet<string>
): CriteriaCsvParseResult {
  const fail = (error: string): CriteriaCsvParseResult => ({ rows: [], unknownIds: [], errors: [error] });
  const parsed = readRows(source);
  if (!parsed) return fail("Format CSV rusak. Periksa pemisah kolom dan tanda kutip ganda.");
  const [header, ...records] = parsed;
  if (!header) return fail("Berkas CSV kosong. Unduh template untuk melihat kolom yang benar.");
  if (!records.length) return fail("CSV harus berisi setidaknya satu baris data.");

  const columns = header.map((col) => col.trim().toUpperCase());
  if (columns.includes("") || new Set(columns).size !== columns.length) {
    return fail("Nama kolom CSV harus terisi dan unik. Periksa baris header.");
  }
  const ids = columns.filter((col) => col === "ID" || col === "KODE");
  const costs = columns.filter((col) => col === "BIAYA_RP" || col === "BIAYA_JUTARP");
  const missing = [...KRITERIA_URGENSI, "C9"].filter((col) => !columns.includes(col));
  if (ids.length !== 1 || costs.length !== 1 || missing.length > 0) {
    const parts: string[] = [];
    if (ids.length !== 1) parts.push("satu kolom ID atau Kode");
    if (costs.length !== 1) parts.push("satu kolom Biaya_Rp atau Biaya_JutaRp");
    if (missing.length) parts.push(`kolom ${missing.join(", ")}`);
    return fail(`Header tidak lengkap: butuh ${parts.join(", ")}. Unduh template CSV untuk format pasti.`);
  }

  const errors: string[] = [];
  const rows: CriteriaCsvRow[] = [];
  const unknownIds: string[] = [];
  const seen = new Set<string>();
  const idColumn = ids[0];
  const costColumn = costs[0];

  for (const [index, record] of records.entries()) {
    const rowNumber = index + 2; // baris 1 = header
    if (errors.length >= MAX_ERRORS) break;
    if (record.every((cell) => cell === "")) continue;
    if (record.length !== columns.length) {
      errors.push(`Baris ${rowNumber}: jumlah kolom ${record.length}, seharusnya ${columns.length}. Periksa pemisah atau tanda kutip.`);
      continue;
    }
    const raw = Object.fromEntries(columns.map((col, i) => [col, record[i]]));
    const id = raw[idColumn];
    if (!id) {
      errors.push(`Baris ${rowNumber}: kolom ${idColumn} kosong. Isi ID segmen yang sudah ada.`);
      continue;
    }
    if (!existingIds.has(id)) {
      if (!unknownIds.includes(id)) unknownIds.push(id);
      errors.push(`Baris ${rowNumber}: ID ${id} tidak ditemukan pada skenario aktif. Data baru tidak dapat ditambahkan dari impor CSV; tambahkan titik lewat Data lokasi.`);
      continue;
    }
    if (seen.has(id)) {
      errors.push(`Baris ${rowNumber}: ID ${id} berulang. Setiap ID hanya boleh muncul satu kali.`);
      continue;
    }
    seen.add(id);

    const kriteria: Record<string, number> = {};
    let rowValid = true;
    for (const code of KRITERIA_URGENSI) {
      const value = parseNumber(raw[code]);
      if (!validCriterionValue(code, value)) {
        errors.push(`Baris ${rowNumber} (${id}): kolom ${code} ${criterionRule(code)}. Nilai terbaca: "${raw[code] ?? ""}".`);
        rowValid = false;
      } else {
        kriteria[code] = value;
      }
    }

    const c9 = parseNumber(raw.C9);
    if (!validCriterionValue("C9", c9)) {
      errors.push(`Baris ${rowNumber} (${id}): kolom C9 ${criterionRule("C9")}. Nilai terbaca: "${raw.C9 ?? ""}".`);
      rowValid = false;
    }

    const cost = parseNumber(raw[costColumn]);
    const rupiah = costColumn === "BIAYA_JUTARP" && cost !== null ? Math.round(cost * 1e6) : cost;
    if (cost === null || cost < 0 || !validCriterionValue("RAB", rupiah)) {
      errors.push(`Baris ${rowNumber} (${id}): kolom ${costColumn} harus angka nonnegatif (${costColumn === "BIAYA_JUTARP" ? "Rp juta" : "rupiah utuh"}). Nilai terbaca: "${raw[costColumn] ?? ""}".`);
      rowValid = false;
    }

    if (rowValid && validCriterionValue("C9", c9) && rupiah !== null) {
      rows.push({ id, value: { kriteria, c9, biaya_rp: rupiah } });
    }
  }

  if (errors.length === 0 && rows.length === 0) {
    errors.push("Tidak ada baris data yang dapat diimpor.");
  }
  if (errors.length > MAX_ERRORS) {
    errors.splice(MAX_ERRORS, errors.length - MAX_ERRORS, `… dan ${errors.length - MAX_ERRORS} kesalahan lain.`);
  }

  return { rows, unknownIds, errors };
}

/**
 * Template CSV yang dihasilkan dari header parser aktual.
 *
 * Nilai contoh sengaja sintetis dan valid agar berkas dapat langsung diimpor.
 * Template hanya memuat ID yang sudah ada di skenario aktif.
 */
export function buildCriteriaCsvTemplate(alternatives: { id: string; nama_segmen: string }[]): string {
  const headers = ["ID", "Nama_Segmen", ...KRITERIA_URGENSI, "C9", "Biaya_Rp"];
  const synthetic = ["5", "120", "3", "400", "40", "2", "200", "4", "4", "7000000"];
  return encodeCsv([
    headers,
    ...alternatives.map((alt) => [alt.id, alt.nama_segmen, ...synthetic]),
  ]);
}
