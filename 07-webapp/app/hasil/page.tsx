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
import { StepActions } from "../../components/workflow/StepActions";
import { ScenarioDialog } from "../../components/workflow/ScenarioDialog";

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
    selectedAltId,
    setSelectedAltId,
    scenario, project,
  } = useDSS();
  const [backPanel, setBackPanel] = useState<string>();
  const [notice, setNotice] = useState<string | null>(null);
  const [scenarioOpen, setScenarioOpen] = useState(false);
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

  // Jaga URL tetap menunjuk segmen yang benar setelah skenario diganti.
  useEffect(() => {
    if (!hydrated) return;
    const id = dataset.alternatives.find((alternative) => alternative.id === selectedAltId)?.id
      ?? dataset.alternatives[0]?.id;
    if (!id) return;
    const url = new URL(window.location.href);
    if (url.searchParams.get("segmen") === id) return;
    url.searchParams.set("segmen", id);
    window.history.replaceState(null, "", url);
  }, [dataset.alternatives, hydrated, selectedAltId]);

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

  const topIdx = result.topsis.sortedIndices[0];
  const secondIdx = result.topsis.sortedIndices[1];
  const topAlt = topIdx !== undefined ? dataset.alternatives[topIdx] : undefined;
  const topCC = topIdx !== undefined ? result.topsis.CC[topIdx] : undefined;
  const secondCC = secondIdx !== undefined ? result.topsis.CC[secondIdx] : undefined;
  const hasTopTie = topCC !== undefined && secondCC !== undefined && Math.abs(topCC - secondCC) < 1e-9;

  return (
    <div className="decision-page frame pb-14">
      <ResultsNav />
      <header className="border-b border-line pb-6 pt-8 sm:pt-10">
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <h1 className="display-2">Peringkat kebutuhan &amp; rencana pemasangan</h1>
            <p className="mt-2 text-[14px] leading-relaxed text-ink-soft">
              {hasTopTie
                ? "Kandidat teratas memiliki skor sama; data saat ini belum membedakan prioritasnya."
                : topAlt
                  ? `${topAlt.nama_segmen} (${topAlt.id}) berada di peringkat 1 berdasarkan data dan bobot skenario aktif.`
                  : "Hasil perhitungan prioritas skenario aktif."}
            </p>
            <p className="mt-2 flex flex-wrap items-center gap-2 text-sm text-ink-soft">
              <strong className="result-simulation">[SIMULASI]</strong>
              <span>{project?.name ?? (scenario ? "Skenario Saya" : presetLabel(dataset.id))}</span>
              <span aria-hidden="true">·</span>
              <span>{result.ahp.mode === "datar" ? "AHP datar 8×8" : "AHP hierarki 3 klaster"}</span>
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" onClick={() => setScenarioOpen(true)} className="btn btn-secondary" aria-haspopup="dialog">
              Buka Skenario Saya
            </button>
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

      {/* Langkah 3: Peringkat urgensi */}
      <section id="peringkat-urgensi" tabIndex={-1} aria-labelledby="heading-peringkat-urgensi" className="mt-6 scroll-mt-24 border border-line bg-ground p-4 sm:p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-line pb-3">
          <div>
            <p className="hud-faint">Langkah 3 · Peringkat urgensi</p>
            <h2 id="heading-peringkat-urgensi" className="headline mt-0.5 text-ink">Peringkat kebutuhan CCTV (TOPSIS)</h2>
          </div>
          <p className="text-[12px] text-ink-soft">
            Skor kedekatan 0–1 (bukan persentase risiko kejahatan). Kesiapan C9 tidak mengubah peringkat.
          </p>
        </div>

        <ol aria-label="Ringkasan peringkat TOPSIS" className="mt-3 divide-y divide-line md:hidden">
          {result.allocation.items.map((item) => {
            const index = dataset.alternatives.findIndex((alt) => alt.id === item.alternatif_id);
            return (
              <li key={item.alternatif_id} className="space-y-2 py-3 first:pt-2">
                <a
                  href={`/hasil?segmen=${item.alternatif_id}`}
                  aria-label={`Lihat alasan ${item.alternatif_id} ${item.nama_segmen}`}
                  onClick={(event) => { event.preventDefault(); revealSegment(item.alternatif_id); }}
                  className="inline-block text-[13px] font-semibold text-ink hover:text-primary hover:underline"
                >
                  {item.ranking}. {item.alternatif_id} · {item.nama_segmen}
                  <span className="block text-[11px] font-normal text-primary">Lihat alasan</span>
                </a>
                <p className="text-[12px] text-ink-soft">
                  <strong className="data-score">Skor {fmt(item.cc)}</strong> · {formatPhase(item.fase)}{item.warning ? " (Bersyarat)" : ""} · Rp{fmt(item.biaya_rp / 1e6, 1)} jt
                </p>
                <TopsisTraceDetails trace={buildTopsisTrace(traceMatrix, result.ahp.weights, index, result.topsisCriterionCodes)} codes={result.topsisCriterionCodes} labels={traceLabels} weights={result.ahp.weights} />
              </li>
            );
          })}
        </ol>

        <div className="table-scroll-wrap mt-4 hidden overflow-x-auto border border-line md:block" tabIndex={0} role="region" aria-label="Tabel Hasil TOPSIS">
          <table className="result-table w-full min-w-[760px] border-collapse text-left">
            <thead>
              <tr>
                <th className="w-12 text-center font-semibold">#</th>
                <th className="sticky-col font-semibold">Segmen</th>
                <th className="w-48 font-semibold">Skor urgensi (0–1)</th>
                <th className="text-center font-semibold">Kesiapan teknis (C9)</th>
                <th className="text-right font-semibold">Biaya (Rp Jt)</th>
                <th className="text-center font-semibold">Rencana fase</th>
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
                  <React.Fragment key={alt.id}>
                  <tr className="border-t border-line hover:bg-sunken/60">
                    <td className="text-center">
                      <span
                        className="inline-flex h-5 w-5 items-center justify-center text-[10px] font-semibold text-white"
                        style={{ background: rankColor() }}
                      >
                        {rank}
                      </span>
                    </td>
                    <td className="sticky-col font-semibold text-ink">
                      <a
                        href={`/hasil?segmen=${alt.id}`}
                        aria-label={`Lihat alasan ${alt.id} ${alt.nama_segmen}`}
                        onClick={(event) => { event.preventDefault(); revealSegment(alt.id); }}
                        className="text-ink hover:text-primary hover:underline"
                      >
                        {alt.id} {alt.nama_segmen}
                      </a>
                    </td>
                    <td className="data-score">
                      <div className="flex items-center gap-2">
                        <div className="bar h-1.5 flex-1">
                          <span style={{ width: `${Math.round(cc * 100)}%`, background: rankColor() }} />
                        </div>
                        <span className="w-14 text-right">{fmt(cc)}</span>
                      </div>
                    </td>
                    <td className={`text-center font-semibold tabular-nums ${isC9Low ? "text-danger" : "text-ink"}`}>
                      {c9Status(val.c9, c9MinFase1)}
                    </td>
                    <td className="text-right tabular-nums text-ink">{(val.biaya_rp / 1e6).toFixed(1).replace(".", ",")}</td>
                    <td className="text-center">
                      <span className={phaseChipClass(alloc?.fase)}>
                        {alloc?.fase ? `Fase ${alloc.fase}${alloc.warning ? " · Bersyarat" : ""}` : "Tidak Dialokasikan"}
                      </span>
                    </td>
                  </tr>
                  <tr className="border-t border-line-soft bg-ground/60">
                    <td colSpan={6} className="!p-0">
                      <div className="px-3 pb-2">
                        <TopsisTraceDetails trace={buildTopsisTrace(traceMatrix, result.ahp.weights, origIdx, result.topsisCriterionCodes)} codes={result.topsisCriterionCodes} labels={traceLabels} weights={result.ahp.weights} />
                      </div>
                    </td>
                  </tr>
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="table-scroll-hint mt-1.5 text-[11px] text-ink-soft">
          Tabel dapat digeser ke samping. Kolom Segmen tetap terlihat.
        </p>

        {/* Alasan titik terpilih */}
        <div className="mt-5 space-y-5">
          <SegmentDecision backPanel={backPanel} />
        </div>

        <StepActions
          current="ranking"
          backHref="/ahp"
          backLabel="Bobot kriteria"
          nextStep="plan"
          nextHref="#rencana-pemasangan"
          nextLabel="Susun rencana pemasangan"
        />
      </section>

      {/* Langkah 4: Rencana pemasangan & anggaran */}
      <section id="rencana-pemasangan" tabIndex={-1} aria-labelledby="heading-rencana-pemasangan" className="mt-6 scroll-mt-24">
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <p className="hud-faint">Langkah 4 · Rencana pemasangan</p>
            <h2 id="heading-rencana-pemasangan" className="headline mt-0.5 text-ink">Alokasi fase berdasarkan kesiapan &amp; anggaran</h2>
          </div>
          <div className="flex flex-wrap gap-3 text-[13px]">
            <Link href="/perbandingan" className="font-semibold text-primary underline underline-offset-4">
              Bandingkan anggaran
            </Link>
            <Link href="/sensitivitas" className="font-semibold text-primary underline underline-offset-4">
              Uji sensitivitas bobot
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(16rem,21rem)]">
          <AllocationSummary allocation={result.allocation} title="Alokasi bertahap" />

          {project ? <section className="space-y-3 border border-line bg-surface p-4">
            <h3 className="headline">Atur anggaran</h3>
            <Link href="/dashboard#data-survei" className="btn btn-secondary">Ubah plafon di data survei</Link>
          </section> : <section className="space-y-5 border border-line bg-ground p-4 sm:p-6">
            <div>
              <h3 className="headline text-ink">Atur anggaran</h3>
              <p className="mt-1 text-[12px] text-ink-soft">
                Perubahan plafon mengubah pembagian fase, tidak mengubah peringkat urgensi.
              </p>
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
              <p className="mt-1.5 text-[11px] text-ink-soft">
                Ambang C9 ≥ 3 adalah kebijakan operasional aplikasi, bukan nilai dari naskah paper.
              </p>
            </div>
          </section>}
        </div>

        <StepActions
          current="plan"
          backHref="#peringkat-urgensi"
          backLabel="Peringkat urgensi"
          nextHref="/dashboard"
          nextLabel="Selesai & lihat ringkasan"
        />
      </section>

      <DecisionReport
        allocation={result.allocation}
        preset={dataset.id}
        scenario={Boolean(scenario)}
        c9Minimum={c9MinFase1}
      />
      <ScenarioDialog open={scenarioOpen} onClose={() => setScenarioOpen(false)} />
    </div>
  );
}
