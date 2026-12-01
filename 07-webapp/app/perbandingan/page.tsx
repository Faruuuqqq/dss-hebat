"use client";

import { SurveyResultGate } from "../../components/SurveyResultGate";
import { ResultsNav } from "../../components/ResultsNav";

import Link from "next/link";
import { useMemo, useState } from "react";
import { NumberCell } from "../../components/NumberCell";
import { solveDataset, type AllocationItem, type PhaseAllocationResult } from "../../lib/engine/index";
import { fmt, formatPhase, presetLabel } from "../../lib/format";
import { criterionBounds } from "../../lib/scenario";
import { useDSS } from "../../lib/store";
import { compareAllocationItems, type AllocationDelta } from "../../lib/insights";

function ComparisonTotals({ title, allocation }: { title: string; allocation: PhaseAllocationResult }) {
  return (
    <section className="work-panel p-4">
      <h2 className="text-[13px] font-semibold text-ink">{title}</h2>
      <p className="mt-1 font-mono text-[11px] tabular-nums text-ink-soft">Plafon Rp{fmt(allocation.plafonPerFase, 0)} per fase</p>
      <p className="text-[12px] text-ink-soft">
        {Object.keys(allocation.subtotals).length} fase · {allocation.items.length - allocation.excludedCount} segmen dialokasikan
      </p>
    </section>
  );
}

function ComparisonCell({ item }: { item?: AllocationItem }) {
  if (!item) return <span className="text-ink-soft">Segmen tidak ada</span>;
  return (
    <>
      <span className="block tabular-nums text-ink">#{item.ranking} · CC {fmt(item.cc)}</span>
      <span className="block font-medium text-ink">{formatPhase(item.fase)}</span>
      <span className="block text-ink-soft">Rp{fmt(item.biaya_rp, 0)}</span>
      {item.warning && <span className="mt-1 block text-[11px] text-warn">{item.warning}</span>}
    </>
  );
}

function DeltaCell({ delta }: { delta: AllocationDelta }) {
  if (delta.status === "added") return <span className="text-ok">Segmen baru</span>;
  if (delta.status === "removed") return <span className="text-danger">Tidak ada di simulasi</span>;
  return <span className="space-y-0.5 text-[11px]">
    <span className={delta.rankDelta && delta.rankDelta > 0 ? "text-ok" : delta.rankDelta && delta.rankDelta < 0 ? "text-danger" : "text-ink-soft"}>
      Ranking {delta.rankDelta === null || delta.rankDelta === 0 ? "tetap" : delta.rankDelta > 0 ? `naik ${delta.rankDelta}` : `turun ${Math.abs(delta.rankDelta)}`}
    </span>
    <span className="block text-ink-soft">CC {delta.ccDelta === null ? "—" : `${delta.ccDelta >= 0 ? "+" : ""}${fmt(delta.ccDelta)}`}</span>
    <span className="block text-ink-soft">{delta.phaseChanged ? `${formatPhase(delta.phaseBefore ?? null)} → ${formatPhase(delta.phaseAfter ?? null)}` : "Fase tetap"}</span>
  </span>;
}

export default function ComparisonPage() {
  return <SurveyResultGate title="Bandingkan Skenario"><ComparisonPageContent /></SurveyResultGate>;
}

function ComparisonPageContent() {
  const { baselineDataset, dataset, result, scenario, plafonPerFase, persistScenarioValues, hydrated, project } = useDSS();
  const [testBudget, setTestBudget] = useState<{ preset: string; rupiah: number }>();
  const [savedBudget, setSavedBudget] = useState<number>();
  const [saveFailed, setSaveFailed] = useState(false);
  const budget = testBudget?.preset === dataset.id ? testBudget.rupiah : plafonPerFase;
  const baseline = useMemo(() => solveDataset(baselineDataset), [baselineDataset]);
  const simulation = useMemo(() => budget === plafonPerFase ? result : solveDataset({
    ...dataset,
    overrides: { ...dataset.overrides, plafonPerFase: budget },
  }), [budget, dataset, plafonPerFase, result]);
  const phaseChanges = compareAllocationItems(result.allocation.items, simulation.allocation.items).filter((delta) => delta.phaseChanged);
  const baselineItems = new Map(baseline.allocation.items.map((item) => [item.alternatif_id, item]));
  const simulationItems = new Map(simulation.allocation.items.map((item) => [item.alternatif_id, item]));
  const ids = new Set([...simulationItems.keys(), ...baselineItems.keys()]);
  const baselineLocations = new Map(baselineDataset.alternatives.map((alt) => [alt.id, alt]));
  const changedLocations = new Set(dataset.alternatives.filter((alt) => {
    const reference = baselineLocations.get(alt.id);
    return reference && (reference.lat !== alt.lat || reference.lng !== alt.lng);
  }).map((alt) => alt.id));
  const commonItems = simulation.allocation.items.filter((item) =>
    baselineItems.has(item.alternatif_id) && !changedLocations.has(item.alternatif_id),
  );
  const sameSegments = commonItems.length === ids.size;
  const sameRanks = sameSegments && commonItems.every((item) => baselineItems.get(item.alternatif_id)?.ranking === item.ranking);
  const changedPhases = commonItems.filter((item) => baselineItems.get(item.alternatif_id)?.fase !== item.fase).length;
  const deltas = compareAllocationItems(baseline.allocation.items, simulation.allocation.items);
  const changedDeltas = deltas.filter((delta) => delta.status !== "unchanged");
  const rankChanges = deltas.filter((delta) => delta.rankDelta !== null && delta.rankDelta !== 0).length;
  const ccChanges = deltas.filter((delta) => delta.ccDelta !== null && Math.abs(delta.ccDelta) > 1e-9).length;
  const baselineName = presetLabel(baselineDataset.id);

  return (
    <div className="frame pb-14">
      <ResultsNav />
      <header className="work-page-header border-b border-line pb-6 pt-8 sm:pt-10">
        <h1 className="display-2">Bandingkan Skenario</h1>
        <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-ink-soft">
          Bandingkan preset {baselineName} dengan nilai aktif dan coba plafon berbeda.
        </p>
      </header>

      <section className="work-panel mt-5 space-y-3 p-4 sm:p-6">
        <div className="flex flex-wrap items-end gap-3">
          <div>
            <label htmlFor="comparison-budget" className="mb-1 block text-[11px] font-medium text-ink-soft">
              Plafon simulasi per fase (Rp)
            </label>
            <NumberCell
              id="comparison-budget"
              label="Plafon simulasi per fase (Rp)"
              {...criterionBounds("RAB")}
              value={budget}
              onCommit={(value) => setTestBudget({ preset: dataset.id, rupiah: Math.round(value) })}
              className="tnum"
            />
          </div>
          {budget !== plafonPerFase && (
            <button
              type="button"
              onClick={() => setTestBudget(undefined)}
              className="btn btn-quiet btn-sm"
            >
              Pakai plafon aktif
            </button>
          )}
        </div>
        <p className="text-sm text-ink-soft">Plafon aktif Rp{fmt(plafonPerFase, 0)} · Percobaan Rp{fmt(budget, 0)}</p>
        {phaseChanges.length > 0 ? <ul aria-label="Perpindahan fase dari skenario aktif" className="divide-y divide-line border-y border-line">
          {phaseChanges.map((delta) => <li key={delta.alternatifId} className="py-2 text-sm">
            <strong>{delta.namaSegmen}</strong> · {formatPhase(delta.phaseBefore ?? null)} → {formatPhase(delta.phaseAfter ?? null)}
          </li>)}
        </ul> : <p className="text-sm">Tidak ada perpindahan fase dari rencana aktif.</p>}
        <div className="flex flex-wrap gap-2">
          {project ? <Link href="/dashboard#data-survei" className="btn btn-secondary">Ubah plafon di data survei</Link> : <>
          <button type="button" className="btn btn-primary" disabled={!hydrated || (Boolean(scenario) && budget === plafonPerFase)}
            onClick={() => {
              const saved = persistScenarioValues({}, budget);
              setSaveFailed(!saved);
              setSavedBudget(saved ? budget : undefined);
            }}>{saveFailed ? "Coba simpan lagi" : scenario ? "Perbarui Skenario Saya" : "Simpan sebagai skenario"}</button>
          {scenario && <Link href="/dashboard" className="btn btn-secondary">Buka Skenario Saya</Link>}
          </>}
        </div>
        {saveFailed && <p role="alert" className="text-danger">Gagal menyimpan di perangkat ini. Percobaan masih tersedia.</p>}
        {savedBudget === budget && savedBudget === plafonPerFase && <p role="status" className="text-ok">Tersimpan di perangkat ini.</p>}
      </section>

      <div className="mt-5 grid gap-px border border-line bg-line sm:grid-cols-2">
        <ComparisonTotals title={"Acuan · " + baselineName} allocation={baseline.allocation} />
        <ComparisonTotals title={project ? `Simulasi · ${project.name}` : scenario ? "Simulasi · Skenario Saya" : "Simulasi · Data aktif"} allocation={simulation.allocation} />
      </div>

      <section aria-labelledby="comparison-results" className="mt-5 border border-line bg-ground p-4 sm:p-6">
        <h2 id="comparison-results" className="headline text-ink">Perubahan peringkat dan fase</h2>
        <p className="mt-1 text-[13px] leading-relaxed text-ink-soft">
          {sameRanks ? "Urutan urgensi tetap." : sameSegments ? "Urutan urgensi berubah."
            : "Daftar segmen berbeda. TOPSIS menormalisasi masing-masing daftar secara terpisah."}
          {" "}{changedPhases === 0 ? "Tidak ada segmen yang berpindah fase." : `${changedPhases} segmen berpindah fase.`}
        </p>
        <p className="mt-1 text-[11px] text-ink-soft">
          Dasar: plafon Rp{fmt(baseline.allocation.plafonPerFase, 0)} per fase · Percobaan: plafon Rp{fmt(simulation.allocation.plafonPerFase, 0)} per fase
        </p>

        <div className="mt-4 grid gap-px border border-line bg-line sm:grid-cols-4">
          <div className="bg-sunken p-3"><p className="text-[10px] uppercase tracking-[0.08em] text-ink-soft">Perubahan ranking</p><p className="mt-1 text-lg font-semibold tabular-nums text-ink">{rankChanges}</p></div>
          <div className="bg-sunken p-3"><p className="text-[10px] uppercase tracking-[0.08em] text-ink-soft">Perubahan CC</p><p className="mt-1 text-lg font-semibold tabular-nums text-ink">{ccChanges}</p></div>
          <div className="bg-sunken p-3"><p className="text-[10px] uppercase tracking-[0.08em] text-ink-soft">Perubahan fase</p><p className="mt-1 text-lg font-semibold tabular-nums text-ink">{changedPhases}</p></div>
          <div className="bg-sunken p-3"><p className="text-[10px] uppercase tracking-[0.08em] text-ink-soft">Segmen baru/hilang</p><p className="mt-1 text-lg font-semibold tabular-nums text-ink">{changedDeltas.filter((delta) => delta.status === "added" || delta.status === "removed").length}</p></div>
        </div>

        <details className="mt-4" open={changedDeltas.length > 0}>
          <summary className="cursor-pointer text-[12px] font-semibold text-primary">Lihat rincian per segmen</summary>
          <div className="mt-2 overflow-hidden border border-line">
          <table className="data-table w-full table-fixed border-collapse text-left">
            <thead>
              <tr>
                <th scope="col" className="w-[34%] p-3 font-semibold">Segmen</th>
                <th scope="col" className="p-3 font-semibold">Acuan</th>
                <th scope="col" className="p-3 font-semibold">Simulasi</th>
                <th scope="col" className="p-3 font-semibold">Delta</th>
              </tr>
            </thead>
            <tbody>
              {[...ids].map((id) => {
                const before = baselineItems.get(id);
                const after = simulationItems.get(id);
                return (
                  <tr key={id} className="align-top border-t border-line">
                    <th scope="row" className="break-words p-3 font-semibold text-ink">
                      {id} · {after?.nama_segmen ?? before?.nama_segmen}
                      {before && after && before.nama_segmen !== after.nama_segmen && (
                        <span className="block text-[11px] font-normal text-ink-soft">Acuan · {before.nama_segmen}</span>
                      )}
                      {changedLocations.has(id) && (
                        <span className="block text-[11px] font-normal text-ink-soft">Lokasi berbeda dari acuan</span>
                      )}
                    </th>
                    <td className="break-words p-3"><ComparisonCell item={before} /></td>
                    <td className="break-words p-3"><ComparisonCell item={after} /></td>
                    <td className="break-words p-3"><DeltaCell delta={deltas.find((delta) => delta.alternatifId === id)!} /></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          </div>
        </details>
      </section>

      <Link href="/hasil" className="btn btn-ghost btn-sm mt-4 -ml-2">
        Kembali ke Hasil &amp; Anggaran
      </Link>
    </div>
  );
}
