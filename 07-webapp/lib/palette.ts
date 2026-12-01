/** Warna penanda atlas dan status data SiPrioCCTV. */
export const DATA_COLORS = {
  phase: { 1: "var(--fase-1-text)", 2: "var(--fase-2-text)", 3: "var(--fase-3-text)" },
  ok: "#457008",
  warn: "#8A5800",
  danger: "#B3261E",
  accent: "#075E58",
  accentInk: "#075E58",
  ink: "#182C2A",
  paper: "#F7F6F2",
  paperRaised: "#FFFFFF",
  muted: "#626263",
  line: "#DCDAD5",
} as const;

/** Nomor menunjukkan urutan. Warna gelap menjaga keterbacaan penanda. */
export function rankColor(): string {
  return DATA_COLORS.ink;
}

/** Warna fase anggaran; fase tak terdefinisi memakai warna netral. */
export function phaseColor(phase: number | null | undefined): string {
  if (!phase) return DATA_COLORS.muted;
  return DATA_COLORS.phase[phase as 1 | 2 | 3] ?? DATA_COLORS.muted;
}

const c9Scale = [
  { max: 2, label: "1–2", color: DATA_COLORS.danger },
  { max: 3, label: "3", color: DATA_COLORS.warn },
  { max: 4, label: "4", color: DATA_COLORS.accentInk },
  { max: 5, label: "5", color: DATA_COLORS.ok },
];
const gapScale = [
  { max: 150, label: "≤150 m", color: DATA_COLORS.ok },
  { max: 250, label: ">150–250 m", color: DATA_COLORS.warn },
  { max: 400, label: ">250–400 m", color: DATA_COLORS.warn },
  { max: Infinity, label: ">400 m", color: DATA_COLORS.danger },
];

type Mode = "urgensi" | "c9" | "gap";

export function mapMarkerColor(mode: Mode, c9: number, gap: number) {
  if (mode === "c9") return c9Scale.find(({ max }) => c9 <= max)?.color ?? DATA_COLORS.ok;
  if (mode === "gap") return gapScale.find(({ max }) => gap <= max)?.color ?? DATA_COLORS.danger;
  return rankColor();
}

export function mapLegend(mode: Mode) {
  if (mode === "c9") return c9Scale;
  if (mode === "gap") return gapScale;
  return [{ color: DATA_COLORS.ink, label: "Titik kandidat" }];
}
