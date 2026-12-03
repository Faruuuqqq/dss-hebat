import { mapLegend } from "../../lib/palette";
import { useDSS } from "../../lib/store";

const CAPTION: Record<string, string> = {
  urgensi: "Nomor menunjukkan peringkat urgensi.",
  c9: "Warna = kesiapan teknis C9 (skor 1–5)",
  gap: "Warna = jarak ke CCTV terdekat (meter)",
};

export function MapLegend({ gis = false, buffer = false }: { gis?: boolean; buffer?: boolean }) {
  const { activeMapMode } = useDSS();
  return (
    <div className="border-t border-line pt-2 text-xs text-ink-soft">
      <p>{CAPTION[activeMapMode]}</p>
      <ul aria-label="Legenda peta" className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-2">
        {mapLegend(activeMapMode).map(({ color, label }) => (
          <li key={label} className="flex items-center gap-1.5">
            <span aria-hidden="true" className="size-2.5" style={{ background: color }} />{label}
          </li>
        ))}
        <li className="flex items-center gap-1.5"><span aria-hidden="true" className="size-2.5 bg-ink" />CCTV eksisting</li>
        {gis && <li className="flex items-center gap-1.5"><span aria-hidden="true" className="size-2 rotate-45 bg-rank-5" />Kampus / halte</li>}
        {buffer && <li className="flex items-center gap-1.5"><span aria-hidden="true" className="size-2.5 rounded-full border border-danger" />Radius ilustratif 75 m</li>}
      </ul>
    </div>
  );
}
