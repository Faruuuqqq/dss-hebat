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
        <p className="mt-3 text-[14px] text-ink-soft">
          Belum ada segmen yang dapat dialokasikan dengan plafon dan ambang kesiapan saat ini. Naikkan plafon per fase atau tinjau kesiapan teknis (C9).
        </p>
      )}
      {phases.length > 0 && !phases.includes(1) && (
        <p className="mt-3 border border-line bg-sunken p-3 text-[13px] text-ink-soft">
          Fase 1 kosong karena belum ada lokasi yang memenuhi ambang kesiapan C9 dan plafon fase pertama.
        </p>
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
                <span className="text-ink-soft">dari plafon {formatMillions(plafonPerFase)}</span>
              </p>
              <p className="text-[12px] text-ink-soft">Sisa anggaran fase ini: {formatMillions(remainingBudget[phase])}</p>
              <div className="bar" aria-hidden="true">
                <div style={{ width: usedPercent + "%", background: tone, height: "100%" }} />
              </div>
              <ul className="divide-y divide-line-soft border-t border-line-soft pt-1 text-[13px] text-ink">
                {items.filter((item) => item.fase === phase).map((item) => (
                  <li key={item.alternatif_id} className="py-2.5">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                      <span className="font-medium text-ink">{item.alternatif_id} · {item.nama_segmen}</span>
                      <span className="tnum font-semibold text-ink">{formatMillions(item.biaya_rp)}</span>
                    </div>
                    {item.warning && (
                      <div className="mt-2 flex flex-wrap items-start gap-2 border-l-2 border-warn bg-sunken px-2.5 py-1.5">
                        <span className="chip chip-warn shrink-0">Bersyarat</span>
                        <p className="text-[12px] leading-relaxed text-ink-soft">
                          {item.warning} Kesiapan teknis perlu dipenuhi sebelum pemasangan.
                        </p>
                      </div>
                    )}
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
