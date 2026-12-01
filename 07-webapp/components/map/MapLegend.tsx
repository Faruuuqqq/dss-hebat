import { mapLegend } from "../../lib/palette";
import { useDSS } from "../../lib/store";

export function MapLegend({ gis = false, buffer = false }: { gis?: boolean; buffer?: boolean }) {
  const { activeMapMode, dataset } = useDSS();
  return (
    <ul aria-label="Legenda peta" className="flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-line pt-2 text-xs text-ink-soft">
      {mapLegend(activeMapMode, dataset.alternatives.length).map(({ color, label }) => (
        <li key={label} className="flex items-center gap-1.5">
          <span aria-hidden="true" className="size-2.5" style={{ background: color }} />{label}
        </li>
      ))}
      <li className="flex items-center gap-1.5"><span aria-hidden="true" className="size-2.5 bg-ink" />CCTV eksisting</li>
      {gis && <li className="flex items-center gap-1.5"><span aria-hidden="true" className="size-2 rotate-45 bg-rank-5" />Kampus / halte</li>}
      {buffer && <li className="flex items-center gap-1.5"><span aria-hidden="true" className="size-2.5 rounded-full border border-danger" />Radius ilustratif 75 m</li>}
    </ul>
  );
}
