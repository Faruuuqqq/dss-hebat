/**
 * Palet data SiPrioCCTV.
 *
 * Semua nilai diambil dari `artcraft-design/DESIGN.md`:
 * - §3.1: `--danger` #B3261E, `--accent-ink` #1659C4, `--muted` 62% tinta.
 * - §3.3 (app-ink light): PdfCraft #B70228, VectorCraft #B83A24,
 *   LightCraft #8A5800, DesignCraft #457008.
 *
 * `#626263` adalah komposit `--muted` (62% #101014) di atas permukaan sunken
 * #E9E8E4, dipakai saat warna solid diperlukan (marker peta). Tidak ada hue
 * di luar palet DESIGN.md.
 */

export const DATA_COLORS = {
  rank: ["#B70228", "#B83A24", "#8A5800", "#1659C4", "#626263"],
  phase: { 1: "#B70228", 2: "#8A5800", 3: "#1659C4" },
  cluster: {
    Risiko: "#B70228",
    Paparan: "#1659C4",
    Spasial: "#626263",
    Kendala: "#8A5800",
  },
  ok: "#457008",
  warn: "#8A5800",
  danger: "#B3261E",
  accent: "#2D81FF",
  accentInk: "#1659C4",
  ink: "#101014",
  paper: "#F2F1EE",
  paperRaised: "#FAF9F7",
  muted: "#626263",
  line: "#DCDAD5",
} as const;

/** Warna peringkat 1–5; peringkat di luar 1–5 memakai warna netral. */
export function rankColor(rank: number): string {
  return DATA_COLORS.rank[Math.min(Math.max(rank, 1), 5) - 1];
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
  { max: 400, label: ">250–400 m", color: DATA_COLORS.rank[1] },
  { max: Infinity, label: ">400 m", color: DATA_COLORS.danger },
];

type Mode = "urgensi" | "c9" | "gap";

export function mapMarkerColor(mode: Mode, rank: number, c9: number, gap: number) {
  if (mode === "c9") return c9Scale.find(({ max }) => c9 <= max)?.color ?? DATA_COLORS.ok;
  if (mode === "gap") return gapScale.find(({ max }) => gap <= max)?.color ?? DATA_COLORS.danger;
  return rankColor(rank);
}

export function mapLegend(mode: Mode, count: number) {
  if (mode === "c9") return c9Scale;
  if (mode === "gap") return gapScale;
  return DATA_COLORS.rank.slice(0, count).map((color, index) => ({
    color,
    label: index === 4 && count > 5 ? "#5+" : `#${index + 1}`,
  }));
}
