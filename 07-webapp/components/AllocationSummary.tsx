import type { PhaseAllocationResult } from "../lib/engine/index";
import { formatMillions } from "../lib/format";
import { phaseColor } from "../lib/palette";

export function AllocationSummary({ allocation, title }: { allocation: PhaseAllocationResult; title: string }) {
  const { items, subtotals, remainingBudget, plafonPerFase } = allocation;
  const phases = Object.keys(subtotals).map(Number).sort((a, b) => a - b);
  const excluded = items.filter((item) => item.fase === null);

  return (
    <section className="border border-line bg-ground p-4 sm:p-6">
      <h2 className="headline flex flex-wrap items-baseline justify-between gap-2 border-b border-line pb-3 text-ink">
        <span>{title}</span>
        <span className="hud-faint">Plafon {formatMillions(plafonPerFase)} per fase</span>
      </h2>

      {phases.length === 0 && (
        <p className="mt-3 text-[14px] text-ink-soft">Belum ada segmen yang dapat dialokasikan.</p>
      )}

      <div className="mt-4 grid gap-3 sm:grid-cols-[repeat(auto-fit,minmax(min(100%,15rem),1fr))]">
        {phases.map((phase) => {
          const tone = phaseColor(phase);
          const spent = subtotals[phase];
          const usedPercent = plafonPerFase > 0 ? Math.min(100, (spent / plafonPerFase) * 100) : 0;
          return (
            <div
              key={phase}
              className="space-y-2.5 border border-line bg-surface p-4"
              style={{ borderTop: `2px solid ${tone}` }}
            >
              <h3 className="display-face text-[15px] font-semibold" style={{ color: tone }}>
                Fase {phase}
                {phase === 1 && " · Segera"}
              </h3>
              <p className="flex flex-wrap items-baseline gap-x-2 text-sm tabular-nums">
                <strong className="data-score">{formatMillions(spent)}</strong>
                <span className="text-ink-soft">Sisa {formatMillions(remainingBudget[phase])}</span>
              </p>
              <div className="bar" aria-hidden="true">
                <div style={{ width: usedPercent + "%", background: tone, height: "100%" }} />
              </div>
              <ul className="space-y-2 border-t border-line-soft pt-2 text-[12px] text-ink">
                {items.filter((item) => item.fase === phase).map((item) => (
                  <li key={item.alternatif_id}>
                    {item.alternatif_id} · {item.nama_segmen} · {formatMillions(item.biaya_rp)}
                    {item.warning && <p className="mt-1 text-[11px] text-warn">{item.warning}</p>}
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>

      {excluded.length > 0 && (
        <div className="mt-4 space-y-2 border border-line bg-sunken p-4 text-ink">
          <h3 className="hud text-danger">Tidak dialokasikan</h3>
          <ul className="space-y-2 text-[12px]">
            {excluded.map((item) => (
              <li key={item.alternatif_id}>
                <strong>{item.alternatif_id} · {item.nama_segmen}</strong>
                <p className="text-ink-soft">{item.warning ?? item.keterangan}</p>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
