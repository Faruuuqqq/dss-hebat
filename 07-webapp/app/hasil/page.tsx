"use client";

/* eslint-disable react-hooks/set-state-in-effect -- segmen dari URL disinkronkan sekali setelah hidrasi */

import { SurveyResultGate } from "../../components/SurveyResultGate";
import { ResultsNav } from "../../components/ResultsNav";

import Link from "next/link";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { AllocationSummary } from "../../components/AllocationSummary";
import { DecisionReport } from "../../components/DecisionReport";
import { SegmentDecision } from "../../components/SegmentDecision";
import { c9Status, download, encodeCsv, fmt, formatPhase, presetLabel } from "../../lib/format";
import { NumberCell } from "../../components/NumberCell";
import { useDSS } from "../../lib/store";
import { rankColor } from "../../lib/palette";
import { buildTopsisTrace } from "../../lib/engine/index";
import { TopsisTraceDetails } from "../../components/TopsisTraceDetails";

export default function HasilPage() {
  return <SurveyResultGate><HasilPageContent /></SurveyResultGate>;
}

function HasilPageContent() {
  const {
    dataset,
    hydrated,
    result,
    plafonPerFase,
    setPlafonPerFase,
    c9MinFase1,
    setC9MinFase1,
    setSelectedAltId,
    scenario, project,
  } = useDSS();
  const [backPanel, setBackPanel] = useState<string>();
  const [notice, setNotice] = useState<string | null>(null);
  const hasReadSegment = useRef(false);

  const revealSegment = useCallback((id: string) => {
    setSelectedAltId(id);
    const url = new URL(window.location.href);
    url.searchParams.set("segmen", id);
    window.history.replaceState(null, "", url);
    setNotice(null);
    requestAnimationFrame(() => {
      document.getElementById("alasan-prioritas-title")?.focus({ preventScroll: true });
      document.getElementById("alasan-prioritas")?.scrollIntoView({ block: "start" });
    });
  }, [setSelectedAltId]);

  useEffect(() => {
    if (!hydrated || hasReadSegment.current) return;
    hasReadSegment.current = true;
    const query = new URLSearchParams(window.location.search);
    setBackPanel(query.get("panel") ?? undefined);
    const id = query.get("segmen");
    if (!id) return;
    if (dataset.alternatives.some((alternative) => alternative.id === id)) {
      revealSegment(id);
      return;
    }
    setNotice(`Segmen ${id} tidak ditemukan di skenario ini. Pilih segmen lain dari daftar.`);
    const topId = dataset.alternatives[result.topsis.sortedIndices[0]]?.id;
    if (topId) setSelectedAltId(topId);
  }, [dataset.alternatives, hydrated, result.topsis.sortedIndices, revealSegment, setSelectedAltId]);

  const c9Label = dataset.id === "naskah_uts" ? "Skor C9 minimum untuk alokasi" : "Skor C9 minimum untuk Fase 1";

  // CSV download function
  const handleDownloadCSV = () => {
    const headers = [
      "Peringkat",
      "ID",
      "Nama_Segmen",
      "Desa",
      "D_Plus",
      "D_Minus",
      "Closeness_CC",
      "C9",
      "Biaya_Rp",
      "CC_per_Juta_Rp",
      "Fase",
      "Keterangan",
    ];

    const rows = result.topsis.sortedIndices.map((origIdx, rankIdx) => {
      const alt = dataset.alternatives[origIdx];
      const rank = rankIdx + 1;
      const dp = result.topsis.Dp[origIdx] ?? 0;
      const dm = result.topsis.Dm[origIdx] ?? 0;
      const cc = result.topsis.CC[origIdx] ?? 0;
      const val = dataset.values[alt.id] ?? { kriteria: {}, c9: 3, biaya_rp: 0 };
      const alloc = result.allocation.items.find((i) => i.alternatif_id === alt.id);
      const ccPerJuta = alloc?.cc_per_juta_rp ?? 0;

      return [
        rank,
        alt.id,
        alt.nama_segmen,
        alt.desa,
        dp.toFixed(4),
        dm.toFixed(4),
        cc.toFixed(6),
        val.c9,
        val.biaya_rp,
        ccPerJuta.toFixed(4),
        alloc?.fase ?? "Tidak Dialokasikan",
        alloc?.keterangan ?? "",
      ];
    });

    download(`Hasil_DSS_CCTV_Jatinangor_${dataset.id}.csv`, encodeCsv([headers, ...rows]));
  };

  const phaseChipClass = (fase: number | null | undefined) =>
    fase === 1 ? "chip chip-fase-1" : fase === 2 ? "chip chip-fase-2" : fase === 3 ? "chip chip-fase-3" : "chip chip-neutral";

  const traceMatrix = dataset.alternatives.map((alternative) =>
    result.topsisCriterionCodes.map((code) => dataset.values[alternative.id]?.kriteria[code] ?? 0)
  );
  const traceLabels = Object.fromEntries(dataset.criteria.map((criterion) => [criterion.kode, criterion.nama]));

  return (
    <div className="decision-page frame pb-14">
      <ResultsNav />
      <header className="border-b border-line pb-6 pt-8 sm:pt-10">
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <h1 className="display-2">Prioritas dan alokasi anggaran</h1>
            <p className="mt-3 flex flex-wrap items-center gap-2 text-sm text-ink-soft"><strong className="result-simulation">[SIMULASI]</strong>{project?.name ?? (scenario ? "Skenario Saya" : presetLabel(dataset.id))}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" onClick={handleDownloadCSV} className="btn btn-quiet">
              Unduh hasil (CSV)
            </button>
            <button type="button" onClick={() => window.print()} className="btn btn-primary">
              Cetak / simpan PDF
            </button>
          </div>
        </div>
      </header>

      {notice && <p role="alert" className="mt-4 border border-line bg-sunken p-3.5 text-[13px] text-danger">{notice}</p>}

      <div className="mt-5 grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(16rem,21rem)]">
        <AllocationSummary allocation={result.allocation} title="Alokasi bertahap" />

        {project ? <section className="space-y-3 border border-line bg-surface p-4">
          <h2 className="headline">Atur anggaran</h2>
          <Link href="/dashboard#data-survei" className="btn btn-secondary">Ubah plafon di data survei</Link>
        </section> :         <section className="space-y-5 border border-line bg-ground p-4 sm:p-6">
          <div>
            <h2 className="headline text-ink">Atur anggaran</h2>
          </div>

          <div>
            <label htmlFor="plafon-input" className="mb-1 block text-[11px] font-medium text-ink-soft">
              Plafon per fase (Rp)
            </label>
            <NumberCell
              id="plafon-input"
              label="Plafon per fase dalam Rupiah"
              min={0}
              max={Number.MAX_SAFE_INTEGER}
              groupThousands
              integer
              value={plafonPerFase}
              onCommit={(value) => setPlafonPerFase(Math.round(value))}
              className="tnum"
            />
          </div>

          <div>
            <label htmlFor="c9min-input" className="mb-1 block text-[11px] font-medium text-ink-soft">
              {c9Label}
            </label>
            <NumberCell
              id="c9min-input"
              label={c9Label}
              min={1}
              max={5}
              value={c9MinFase1}
              onCommit={(value) => setC9MinFase1(Math.round(value))}
              className="tnum"
            />
          </div>

        </section>}
      </div>

      {/* Alasan titik terpilih */}
      <div className="mt-5 space-y-5">
        <SegmentDecision backPanel={backPanel} />
      </div>

      {/* Peringkat */}
      <section className="mt-5 border border-line bg-ground p-4 sm:p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-line pb-3">
          <h2 className="headline text-ink">Peringkat urgensi dan fase</h2>
        </div>

        <ol aria-label="Ringkasan peringkat TOPSIS" className="mt-3 divide-y divide-line md:hidden">
          {result.allocation.items.map((item) => {
            const index = dataset.alternatives.findIndex((alt) => alt.id === item.alternatif_id);
            return (
              <li key={item.alternatif_id} className="space-y-2 py-3 first:pt-2">
                <a
                  href={`/hasil?segmen=${item.alternatif_id}`}
                  aria-label={"Lihat alasan " + item.alternatif_id}
                  onClick={(event) => { event.preventDefault(); revealSegment(item.alternatif_id); }}
                  className="inline-block text-[13px] font-semibold text-ink hover:text-primary hover:underline"
                >
                  {item.ranking}. {item.alternatif_id} · {item.nama_segmen}
                  <span className="block text-[11px] font-normal text-primary">Lihat alasan</span>
                </a>
                <p className="text-[12px] text-ink-soft">
                  <strong className="data-score">Skor {fmt(item.cc)}</strong> · {formatPhase(item.fase)} · Rp{fmt(item.biaya_rp / 1e6, 1)} jt
                </p>
                  <TopsisTraceDetails trace={buildTopsisTrace(traceMatrix, result.ahp.weights, index, result.topsisCriterionCodes)} codes={result.topsisCriterionCodes} labels={traceLabels} weights={result.ahp.weights} />
              </li>
            );
          })}
        </ol>

        <div className="mt-4 hidden overflow-x-auto border border-line md:block" tabIndex={0} role="region" aria-label="Tabel Hasil TOPSIS">
          <table className="data-table w-full min-w-[760px] border-collapse text-left">
            <thead>
              <tr>
                <th className="w-10 p-3 text-center font-semibold">#</th>
                <th className="p-3 font-semibold">Segmen</th>
                <th className="w-48 p-3 font-semibold">Skor urgensi</th>
                <th className="p-3 text-center font-semibold">Kesiapan C9</th>
                <th className="p-3 text-right font-semibold">Biaya (Rp Jt)</th>
                <th className="p-3 text-center font-semibold">Fase</th>
              </tr>
            </thead>
            <tbody>
              {result.topsis.sortedIndices.map((origIdx, rankIdx) => {
                const alt = dataset.alternatives[origIdx];
                const rank = rankIdx + 1;
                const cc = result.topsis.CC[origIdx] ?? 0;
                const val = dataset.values[alt.id] ?? { kriteria: {}, c9: 3, biaya_rp: 0 };
                const alloc = result.allocation.items.find((i) => i.alternatif_id === alt.id);
                const isC9Low = val.c9 < c9MinFase1;

                return (
                  <tr key={alt.id} className="border-t border-line hover:bg-sunken/60">
                    <td className="p-3 text-center">
                      <span
                        className="inline-flex h-5 w-5 items-center justify-center text-[10px] font-semibold text-white"
                        style={{ background: rankColor() }}
                      >
                        {rank}
                      </span>
                    </td>
                    <td className="p-3 font-semibold text-ink">
                      <a
                        href={`/hasil?segmen=${alt.id}`}
                        aria-label={"Lihat alasan " + alt.id}
                        onClick={(event) => { event.preventDefault(); revealSegment(alt.id); }}
                        className="text-ink hover:text-primary hover:underline"
                      >
                        {alt.id} {alt.nama_segmen}
                      </a>
                      <TopsisTraceDetails trace={buildTopsisTrace(traceMatrix, result.ahp.weights, origIdx, result.topsisCriterionCodes)} codes={result.topsisCriterionCodes} labels={traceLabels} weights={result.ahp.weights} />
                    </td>
                    <td className="data-score p-3">
                      <div className="flex items-center gap-2">
                        <div className="bar h-1.5 flex-1">
                          <span style={{ width: `${Math.round(cc * 100)}%`, background: rankColor() }} />
                        </div>
                        <span className="w-14 text-right">{fmt(cc)}</span>
                      </div>
                    </td>
                    <td className={`p-3 text-center font-semibold tabular-nums ${isC9Low ? "text-danger" : "text-ink"}`}>
                      {c9Status(val.c9, c9MinFase1)}
                    </td>
                    <td className="p-3 text-right tabular-nums text-ink">{(val.biaya_rp / 1e6).toFixed(1).replace(".", ",")}</td>
                    <td className="p-3 text-center">
                      <span className={phaseChipClass(alloc?.fase)}>
                        {alloc?.fase ? `Fase ${alloc.fase}` : "Tidak Dialokasikan"}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

      </section>

      <DecisionReport
        allocation={result.allocation}
        preset={dataset.id}
        scenario={Boolean(scenario)}
        c9Minimum={c9MinFase1}
      />
    </div>
  );
}
