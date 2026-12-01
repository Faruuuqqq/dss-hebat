import type { TopsisTrace } from "../lib/engine/index";
import { fmt } from "../lib/format";

export function TopsisTraceDetails({
  trace,
  codes,
  labels,
  weights,
}: {
  trace: TopsisTrace;
  codes: string[];
  labels: Record<string, string>;
  weights: Record<string, number>;
}) {
  return (
    <details className="mt-2 text-[11px] text-ink-soft">
      <summary className="w-fit cursor-pointer py-1 font-medium text-primary">Lihat jejak TOPSIS</summary>
      <div className="mt-2 space-y-3 border-l-2 border-line pl-3">
        <p><strong className="text-ink">1 · Matriks keputusan</strong> — nilai C1–C8 dari segmen ini.</p>
        <div className="overflow-x-auto">
          <table className="data-table min-w-[620px] border-collapse">
            <thead><tr>
              {codes.map((code) => <th key={code} className="p-2 text-right font-semibold">{code}<span className="block font-normal text-[10px]">{labels[code] ?? ""}</span></th>)}
            </tr></thead>
            <tbody><tr className="border-t border-line">
              {trace.source.map((value, index) => <td key={codes[index]} className="p-2 text-right tabular-nums text-ink">{fmt(value, 2)}</td>)}
            </tr></tbody>
          </table>
        </div>
        <p><strong className="text-ink">2 · Normalisasi</strong> — setiap nilai dibagi norma kolom.</p>
        <div className="overflow-x-auto"><table className="data-table min-w-[620px] border-collapse"><tbody><tr>
          {trace.normalized.map((value, index) => <td key={codes[index]} className="p-2 text-right tabular-nums">{fmt(value)}</td>)}
        </tr></tbody></table></div>
        <p><strong className="text-ink">3 · Pembobotan</strong> — nilai normalisasi dikalikan bobot AHP.</p>
        <div className="overflow-x-auto"><table className="data-table min-w-[620px] border-collapse"><tbody><tr>
          {trace.weighted.map((value, index) => <td key={codes[index]} className="p-2 text-right tabular-nums">{fmt(value)}</td>)}
        </tr></tbody></table></div>
        <p className="text-[10px]">Bobot: {codes.map((code) => `${code} ${fmt(weights[code] ?? 0, 4)}`).join(" · ")}</p>
        <div className="grid gap-1 sm:grid-cols-2">
          <p><strong className="text-ink">4 · Jarak ke ideal positif (D⁺)</strong> {fmt(trace.distancePositive)}</p>
          <p><strong className="text-ink">Jarak ke ideal negatif (D⁻)</strong> {fmt(trace.distanceNegative)}</p>
          <p><strong className="text-ink">5 · CC</strong> {fmt(trace.closenessCoefficient)}</p>
          <p><strong className="text-ink">6 · Ranking</strong> #{trace.rank}</p>
        </div>
      </div>
    </details>
  );
}
