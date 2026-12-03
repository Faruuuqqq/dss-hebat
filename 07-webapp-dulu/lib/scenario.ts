import type { Alternative, AlternativeValue, PairwiseItem, SolveDatasetInput } from "./engine/index.ts";
import ilustratif from "../data/ilustratif.json" with { type: "json" };
import { parseNumber } from "./format.ts";

export const SCENARIO_VERSION = 1;
export const SCENARIO_KEY = "dss-jatinangor-scenario-v1";

export interface ScenarioState {
  version: number;
  preset: string;
  alternatives: Alternative[];
  values: Record<string, AlternativeValue>;
  pairwise: PairwiseItem[];
  plafonPerFase: number;
  c9MinFase1: number;
}

export function cloneFromPreset(
  base: SolveDatasetInput,
  values: Record<string, AlternativeValue>,
  pairwise: PairwiseItem[],
  plafonPerFase: number,
  c9MinFase1: number
): ScenarioState {
  return {
    version: SCENARIO_VERSION,
    preset: base.id,
    alternatives: JSON.parse(JSON.stringify(base.alternatives)),
    values: JSON.parse(JSON.stringify(values)),
    pairwise: JSON.parse(JSON.stringify(pairwise)),
    plafonPerFase,
    c9MinFase1,
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function validSegmentId(id: unknown): id is string {
  return typeof id === "string" && /^[A-Za-z0-9_-]{1,12}$/.test(id) && !Object.hasOwn(Object.prototype, id);
}

function isAlternative(value: unknown): value is Alternative {
  return isRecord(value) && validSegmentId(value.id)
    && typeof value.nama_segmen === "string" && value.nama_segmen.trim().length >= 3
    && typeof value.desa === "string" && value.desa.trim().length > 0
    && typeof value.tipe_segmen === "string" && typeof value.karakteristik === "string"
    && ((value.lat === null && value.lng === null)
      || (typeof value.lat === "number" && Math.abs(value.lat) <= 90
      && typeof value.lng === "number" && Math.abs(value.lng) <= 180));
}

function comparisonKey(group: string, level: string, a: string, b: string): string {
  return JSON.stringify([group, level, ...[a, b].sort()]);
}

function parsePairwise(value: unknown, isHierarchical: boolean): PairwiseItem[] | null {
  if (!isHierarchical && value === undefined) return [];
  if (!Array.isArray(value)) return null;

  const remaining = new Set(ilustratif.pairwise.map(({ kelompok, level, kriteria_a, kriteria_b }) =>
    comparisonKey(kelompok, level, kriteria_a, kriteria_b)
  ));
  const pairs: PairwiseItem[] = [];
  for (const item of value as unknown[]) {
    if (!isRecord(item)) return null;
    const { kelompok, level, kriteria_a, kriteria_b, nilai_saaty_a_vs_b } = item;
    if (typeof kelompok !== "string" || typeof level !== "string" || typeof kriteria_a !== "string" || typeof kriteria_b !== "string"
      || typeof nilai_saaty_a_vs_b !== "number" || !Number.isFinite(nilai_saaty_a_vs_b)
      || nilai_saaty_a_vs_b < 1 / 9 || nilai_saaty_a_vs_b > 9
      || !remaining.delete(comparisonKey(kelompok, level, kriteria_a, kriteria_b))) return null;
    pairs.push({ kelompok, level, kriteria_a, kriteria_b, nilai_saaty_a_vs_b });
  }
  // Cadangan UTS lama dapat membawa catatan kuesioner hierarki yang pernah diedit.
  return !isHierarchical || remaining.size === 0 ? pairs : null;
}

type ScenarioRead = { scenario: ScenarioState } | { error: string };

export function parseScenario(raw: string): ScenarioRead {
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return { error: "Berkas bukan JSON yang valid." };
  }
  if (!isRecord(data) || data.version !== SCENARIO_VERSION) return { error: "Versi skenario tidak didukung." };
  const { preset, alternatives, values, plafonPerFase, c9MinFase1 } = data;
  if (preset !== "ilustratif" && preset !== "naskah_uts") return { error: "Preset skenario tidak dikenal." };
  if (!Array.isArray(alternatives) || alternatives.length === 0 || !alternatives.every(isAlternative)) {
    return { error: "Periksa nama, ID, dan koordinat pada daftar segmen." };
  }
  const ids = new Set(alternatives.map(({ id }) => id));
  if (ids.size !== alternatives.length) return { error: "ID segmen dalam skenario harus unik." };
  if (!isRecord(values) || Object.keys(values).some((id) => !ids.has(id))) {
    return { error: "Daftar nilai kriteria tidak sesuai dengan daftar segmen." };
  }

  const validValues: Record<string, AlternativeValue> = {};
  for (const { id } of alternatives) {
    const row = values[id];
    if (!isRecord(row) || !isRecord(row.kriteria)) return { error: `${id} belum memiliki matriks C1–C8.` };
    const kriteria: Record<string, number> = {};
    for (const code of KRITERIA_URGENSI) {
      const value = row.kriteria[code];
      if (!validCriterionValue(code, value)) return { error: `${id} ${code} ${criterionRule(code)}.` };
      kriteria[code] = value;
    }
    if (!validCriterionValue("C9", row.c9)) return { error: `${id} C9 ${criterionRule("C9")}.` };
    if (!validCriterionValue("RAB", row.biaya_rp)) return { error: `${id} RAB ${criterionRule("RAB")}.` };

    const value: AlternativeValue = { kriteria, c9: row.c9, biaya_rp: row.biaya_rp };
    if (row.inputEvidence !== undefined) {
      if (!isRecord(row.inputEvidence)) return { error: `Catatan sumber ${id} tidak valid.` };
      const evidence: NonNullable<AlternativeValue["inputEvidence"]> = {};
      for (const [code, record] of Object.entries(row.inputEvidence)) {
        if (![...KRITERIA_URGENSI, "C9", "RAB"].some((key) => key === code)
          || !isRecord(record) || (record.method !== "manual" && record.method !== "csv")
          || typeof record.recordedAt !== "string" || !Number.isFinite(Date.parse(record.recordedAt))) {
          return { error: `Catatan sumber ${id} ${code} tidak valid.` };
        }
        evidence[code] = { method: record.method, recordedAt: record.recordedAt };
      }
      value.inputEvidence = evidence;
    }
    validValues[id] = value;
  }

  const pairwise = parsePairwise(data.pairwise, preset === "ilustratif");
  if (!pairwise) return { error: "Matriks perbandingan AHP tidak lengkap atau tidak valid." };
  if (!validCriterionValue("RAB", plafonPerFase)) return { error: `Plafon ${criterionRule("RAB")}.` };
  if (!validCriterionValue("C9", c9MinFase1)) return { error: `Ambang C9 ${criterionRule("C9")}.` };
  return { scenario: { version: SCENARIO_VERSION, preset, alternatives, values: validValues, pairwise, plafonPerFase, c9MinFase1 } };
}

export function loadScenario(): ScenarioRead | null {
  try {
    const raw = window.localStorage.getItem(SCENARIO_KEY);
    return raw === null ? null : parseScenario(raw);
  } catch {
    return { error: "Penyimpanan browser tidak bisa dibaca." };
  }
}

export function saveScenario(s: ScenarioState): boolean {
  try {
    window.localStorage.setItem(SCENARIO_KEY, JSON.stringify(s));
    return true;
  } catch {
    return false;
  }
}

export function clearScenario(): boolean {
  try {
    window.localStorage.removeItem(SCENARIO_KEY);
    return true;
  } catch {
    return false;
  }
}

export const KRITERIA_URGENSI = ["C1", "C2", "C3", "C4", "C5", "C6", "C7", "C8"] as const;

export function criterionBounds(code: string) {
  if (code === "C3" || code === "C9") return { min: 1, max: 5, integer: true };
  return { min: 0, max: Number.MAX_SAFE_INTEGER, integer: ["C6", "C8", "RAB"].includes(code) };
}

export function validCriterionValue(code: string, value: unknown): value is number {
  const { min, max, integer } = criterionBounds(code);
  return typeof value === "number" && value >= min && value <= max && (!integer || Number.isInteger(value));
}

export function criterionRule(code: string): string {
  const { min, max, integer } = criterionBounds(code);
  if (min === 1) return `harus bilangan bulat ${min}–${max}`;
  if (code === "RAB") return "harus berupa rupiah utuh nonnegatif dalam batas angka aman";
  return integer ? "harus bilangan bulat nonnegatif" : "harus berupa angka nonnegatif dalam batas angka aman";
}

export interface SegmentDraft {
  id: string;
  nama_segmen: string;
  desa: string;
  tipe_segmen: string;
  lat: string;
  lng: string;
  kriteria: Record<string, string>;
  c9: string;
  biaya_juta: string;
}

export function emptyDraft(nextId: string): SegmentDraft {
  return {
    id: nextId,
    nama_segmen: "",
    desa: "",
    tipe_segmen: "Gang permukiman",
    lat: "",
    lng: "",
    kriteria: Object.fromEntries(KRITERIA_URGENSI.map((k) => [k, ""])),
    c9: "3",
    biaya_juta: "",
  };
}

export type DraftValidation =
  | { ok: true; alternative: Alternative; value: AlternativeValue; warnings: string[] }
  | { ok: false; errors: string[] };

export function validateDraftLocation(draft: SegmentDraft, existingIds: string[], optionalCoordinates = false) {
  const errors: string[] = [];

  if (!validSegmentId(draft.id.trim())) {
    errors.push("Gunakan ID seperti A6. ID maksimal 12 karakter dengan huruf, angka, garis bawah, atau tanda hubung.");
  } else if (existingIds.includes(draft.id.trim())) {
    errors.push(`ID ${draft.id.trim()} sudah dipakai.`);
  }
  if (draft.nama_segmen.trim().length < 3) errors.push("Nama segmen minimal 3 karakter.");
  if (draft.desa.trim().length === 0) errors.push("Desa wajib diisi.");

  const noCoordinates = optionalCoordinates && !draft.lat.trim() && !draft.lng.trim();
  if (noCoordinates) return { errors, lat: null, lng: null, outsideStudy: false };

  const lat = parseNumber(draft.lat);
  const lng = parseNumber(draft.lng);
  if (lat === null) errors.push("Latitude harus angka.");
  else if (Math.abs(lat) > 90) errors.push("Latitude di luar rentang -90..90.");
  if (lng === null) errors.push("Longitude harus angka.");
  else if (Math.abs(lng) > 180) errors.push("Longitude di luar rentang -180..180.");

  const outsideStudy = lat !== null && lng !== null &&
    (lat > -6.9455 || lat < -6.908 || lng < 107.7585 || lng > 107.7825);
  return { errors, lat, lng, outsideStudy };
}

export function validateDraft(draft: SegmentDraft, existingIds: string[], optionalCoordinates = false): DraftValidation {
  const { errors, lat, lng, outsideStudy } = validateDraftLocation(draft, existingIds, optionalCoordinates);
  const warnings: string[] = [];
  const kriteria: Record<string, number> = {};
  for (const code of KRITERIA_URGENSI) {
    const value = parseNumber(draft.kriteria[code] ?? "");
    if (validCriterionValue(code, value)) kriteria[code] = value;
    else errors.push(`${code} ${criterionRule(code)}.`);
  }

  const c9 = parseNumber(draft.c9);
  const biayaJuta = parseNumber(draft.biaya_juta);
  const biayaRp = biayaJuta === null || biayaJuta < 0 ? null : Math.round(biayaJuta * 1_000_000);
  const validC9 = validCriterionValue("C9", c9);
  const validCost = validCriterionValue("RAB", biayaRp);
  if (!validC9) errors.push(`C9 ${criterionRule("C9")}.`);
  if (!validCost) errors.push("Biaya harus angka nonnegatif (Rp juta) yang bisa dikonversi ke rupiah utuh.");
  if (errors.length > 0 || !validC9 || !validCost) return { ok: false, errors };

  if (outsideStudy) {
    warnings.push("Koordinat di luar batas peta studi Jatinangor; pastikan titik memang di area kajian.");
  }

  return {
    ok: true,
    warnings,
    alternative: {
      id: draft.id.trim(),
      nama_segmen: draft.nama_segmen.trim(),
      tipe_segmen: draft.tipe_segmen.trim() || "Gang permukiman",
      desa: draft.desa.trim(),
      lat,
      lng,
      karakteristik: "Segmen tambahan skenario pengguna [SIMULASI]",
    },
    value: {
      kriteria,
      c9,
      biaya_rp: biayaRp,
    },
  };
}
