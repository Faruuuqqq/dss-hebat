import type { Alternative, AlternativeValue } from "./engine/types.ts";
import { parseScenario, type ScenarioState, type SegmentDraft } from "./scenario.ts";

const STORAGE_KEY = "siprio-survey-projects-v1";

export interface SurveyProject {
  id: string;
  name: string;
  photoScope: string;
  points: SegmentDraft[];
  budget: string;
  ready: boolean;
  calculated: boolean;
  saved: boolean;
}

export interface SavedSurvey {
  id: string;
  name: string;
  photoScope: string;
  scenario: ScenarioState;
}

const draftNumber = new Intl.NumberFormat("en-US", { useGrouping: false, maximumSignificantDigits: 21 });

export function toPointDraft(alt: Alternative, value: AlternativeValue): SegmentDraft {
  return {
    id: alt.id,
    nama_segmen: alt.nama_segmen,
    desa: alt.desa,
    tipe_segmen: alt.tipe_segmen,
    lat: alt.lat === null ? "" : String(alt.lat),
    lng: alt.lng === null ? "" : String(alt.lng),
    kriteria: Object.fromEntries(Object.entries(value.kriteria).map(([code, score]) => [code, draftNumber.format(score)])),
    c9: String(value.c9),
    biaya_juta: draftNumber.format(value.biaya_rp / 1_000_000),
  };
}

export function readSurveyLibrary(): { projects: SavedSurvey[]; active?: string | null } {
  const data: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}");
  if (!data || typeof data !== "object") return { projects: [] };
  const library = data as { projects?: unknown; active?: unknown };
  const projects: SavedSurvey[] = [];
  if (Array.isArray(library.projects)) {
    for (const entry of library.projects) {
      if (!entry || typeof entry.id !== "string" || typeof entry.name !== "string" || !entry.name.trim()) continue;
      const parsed = parseScenario(JSON.stringify(entry.scenario ?? null));
      if ("scenario" in parsed && !projects.some(({ id }) => id === entry.id)) {
        projects.push({ id: entry.id, name: entry.name, photoScope: typeof entry.photoScope === "string" ? entry.photoScope : entry.id, scenario: parsed.scenario });
      }
    }
  }
  return { projects, active: typeof library.active === "string" || library.active === null ? library.active : undefined };
}

export function writeSurveyLibrary(projects: SavedSurvey[], active?: string | null) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ projects, active }));
    return true;
  } catch {
    return false;
  }
}
