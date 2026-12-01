"use client";

import { SurveyResultGate } from "../../components/SurveyResultGate";
import { ResultsNav } from "../../components/ResultsNav";

import React, { useState } from "react";
import { useDSS } from "../../lib/store";
import { solveTopsis } from "../../lib/engine/topsis";
import { DATA_COLORS, rankColor } from "../../lib/palette";
import { summarizeSensitivity } from "../../lib/insights";

export default function SensitivitasPage() {
  return <SurveyResultGate><SensitivitasPageContent /></SurveyResultGate>;
}

function SensitivitasPageContent() {
  const { dataset, result } = useDSS();

  const criteriaList = [
    { code: "C1", label: "C1 Kerawanan" },
    { code: "C2", label: "C2 Mobilitas malam" },
    { code: "C3", label: "C3 Penerangan" },
    { code: "C4", label: "C4 Coverage" },
    { code: "C5", label: "C5 Kepadatan" },
    { code: "C6", label: "C6 Simpul jalan" },
    { code: "C7", label: "C7 Coverage gap" },
    { code: "C8", label: "C8 POI rentan" },
  ];

  const [activeCrit, setActiveCrit] = useState<string>("C2");
  const [activeDelta, setActiveDelta] = useState<number>(0.2); // -0.2, 0, +0.2

  // Baseline weights and values
  const critCodes = criteriaList.map((c) => c.code);
  const baseWeights = result.ahp.weights;
  const X: number[][] = dataset.alternatives.map((alt) => {
    const vals = dataset.values[alt.id]?.kriteria ?? {};
    return critCodes.map((code) => vals[code] ?? 0);
  });

  // Compute scenario weights
  const wBase = baseWeights[activeCrit] ?? 0.125;
  const wPrime = activeDelta === 0 ? wBase : wBase * (1 + activeDelta);
  const remainingSum = 1 - wPrime;
  const oldRemainingSum = 1 - wBase;

  const scenarioWeights: Record<string, number> = {};
  critCodes.forEach((code) => {
    if (code === activeCrit) {
      scenarioWeights[code] = wPrime;
    } else {
      const oldW = baseWeights[code] ?? 0;
      scenarioWeights[code] = oldRemainingSum > 0 ? oldW * (remainingSum / oldRemainingSum) : 0;
    }
  });

  // Solve TOPSIS for current active scenario
  const scenarioTopsis = solveTopsis(X, scenarioWeights, critCodes);
  const scenarioTopAlt = dataset.alternatives[scenarioTopsis.sortedIndices[0]];
  const baseOrder = result.sensitivity.baseOrder;
  const scenarioOrder = scenarioTopsis.sortedIndices
    .map((i) => dataset.alternatives[i].id)
    .join(" > ");
  const isFullOrderPreserved = scenarioOrder === baseOrder;
  const insight = summarizeSensitivity(result.sensitivity);

  return (
    <div className="frame pb-14">
      <ResultsNav />
      <header className="border-b border-line pb-6 pt-8 sm:pt-10">
        <h1 className="display-2">Uji Sensitivitas Bobot</h1>
        <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-ink-soft">
          Ubah satu bobot kriteria sebesar ±20% untuk melihat dampaknya pada peringkat.
        </p>
      </header>

      <section aria-labelledby="sensitivity-insight" className="mt-5 border border-line bg-ground p-4 sm:p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <div>
            <h2 id="sensitivity-insight" className="headline text-ink">Kesimpulan ketahanan keputusan</h2>
            <p className="mt-1 text-[13px] text-ink-soft">Ringkasan ini membaca seluruh {result.sensitivity.summary.totalScenarios} skenario, bukan hanya kontrol yang sedang dipilih.</p>
          </div>
          <span className={`chip ${insight.rank1Stable ? "chip-ok" : "chip-warn"}`}>
            Peringkat 1 {insight.rank1Stable ? "stabil" : "berubah"}
          </span>
        </div>
        <div className="mt-4 grid gap-px border border-line bg-line sm:grid-cols-3">
          <div className="bg-sunken p-3"><p className="text-[10px] uppercase tracking-[0.08em] text-ink-soft">Peringkat 1 tetap</p><p className="mt-1 text-lg font-semibold tabular-nums text-ink">{result.sensitivity.summary.rank1PreservedCount}/{result.sensitivity.summary.totalScenarios}</p></div>
          <div className="bg-sunken p-3"><p className="text-[10px] uppercase tracking-[0.08em] text-ink-soft">Urutan penuh tetap</p><p className="mt-1 text-lg font-semibold tabular-nums text-ink">{result.sensitivity.summary.fullOrderPreservedCount}/{result.sensitivity.summary.totalScenarios}</p></div>
          <div className="bg-sunken p-3"><p className="text-[10px] uppercase tracking-[0.08em] text-ink-soft">Rank reversal</p><p className="mt-1 text-lg font-semibold tabular-nums text-ink">{insight.reversalCount}</p></div>
        </div>
        <p className="mt-3 text-[12px] leading-relaxed text-ink-soft">
          {insight.rank1Stable
            ? `Segmen peringkat pertama tetap sama pada seluruh skenario. Urutan lengkap berubah pada ${insight.reversalCount} skenario${insight.reversalScenarios.length ? ` (${insight.reversalScenarios.join(", ")})` : ""}.`
            : `Peringkat pertama berubah pada sebagian skenario. Periksa tabel dan bobot terkait sebelum mengambil keputusan final.`}
        </p>
      </section>

      <div className="mt-5 grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
        {/* Kontrol skenario */}
        <section className="space-y-5 border border-line bg-ground p-4 sm:p-6 lg:col-span-7">
          <h2 className="headline text-ink">Skenario</h2>

          <div className="space-y-2">
            <span className="block text-[11px] font-semibold text-ink-soft">Kriteria yang diubah</span>
            <div className="flex flex-wrap gap-1.5">
              {criteriaList.map((c) => (
                <button
                  key={c.code}
                  onClick={() => setActiveCrit(c.code)}
                  aria-pressed={activeCrit === c.code}
                  className={`map-btn ${activeCrit === c.code ? "is-active" : ""}`}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <span className="block text-[11px] font-semibold text-ink-soft">Perubahan bobot</span>
            <div className="segmented w-full" role="group" aria-label="Perubahan bobot">
              {[
                { value: -0.2, label: "−20%" },
                { value: 0, label: "0%" },
                { value: 0.2, label: "+20%" },
              ].map((option) => (
                <button
                  key={option.label}
                  onClick={() => setActiveDelta(option.value)}
                  aria-pressed={activeDelta === option.value}
                  className="flex-1"
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3 border-t border-line pt-4">
            <span className="block text-[11px] font-semibold text-ink-soft">Bobot setelah renormalisasi</span>
            <div className="space-y-2.5">
              {critCodes.map((code) => {
                const wNew = scenarioWeights[code] ?? 0;
                const wOld = baseWeights[code] ?? 0;
                const isTarget = code === activeCrit;

                return (
                  <div key={code} className="space-y-1">
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className={`font-medium ${isTarget ? "text-primary" : "text-ink"}`}>
                        {criteriaList.find((c) => c.code === code)?.label}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <span className="font-semibold tabular-nums text-ink">
                          {(wNew * 100).toFixed(1).replace(".", ",")}%
                        </span>
                        <span className="text-[10px] text-ink-soft">
                          (awal {(wOld * 100).toFixed(1).replace(".", ",")}%)
                        </span>
                      </span>
                    </div>
                    <div className="bar h-1.5">
                      <span
                        style={{
                          width: `${Math.round(wNew * 100)}%`,
                          background: isTarget ? DATA_COLORS.accentInk : DATA_COLORS.muted,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Hasil skenario */}
        <section className="flex h-full flex-col justify-between gap-5 border border-line bg-ground p-4 sm:p-6 lg:col-span-5">
          <div className="space-y-4">
            <h2 className="headline text-ink">Peringkat pada skenario ini</h2>

            <div className="flex flex-wrap items-center gap-2">
              <span className="chip chip-ok">Peringkat 1 tetap: {scenarioTopAlt.id}</span>
              <span className={`chip ${isFullOrderPreserved ? "chip-ok" : "chip-warn"}`}>
                {isFullOrderPreserved ? "Urutan penuh tetap" : "Urutan penuh berubah"}
              </span>
            </div>

            <div className="space-y-3.5 pt-1">
              {scenarioTopsis.sortedIndices.map((origIdx, newRankIdx) => {
                const alt = dataset.alternatives[origIdx];
                const newRank = newRankIdx + 1;
                const oldRank = result.topsis.rankings[origIdx];
                const cc = scenarioTopsis.CC[origIdx];
                const diff = oldRank - newRank;

                return (
                  <div key={alt.id} className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-[12px] font-semibold">
                      <div className="flex min-w-0 items-center gap-2">
                        <span
                          className="flex h-5 w-5 shrink-0 items-center justify-center text-[10px] font-semibold text-white"
                          style={{ background: rankColor() }}
                        >
                          {newRank}
                        </span>
                        <span className="truncate text-ink">{alt.id} · {alt.nama_segmen}</span>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <span className="text-[10px] text-ink-soft">awal #{oldRank}</span>
                        <span className="tnum text-ink">{cc.toFixed(4).replace(".", ",")}</span>
                        <span
                          className={`text-[11px] font-semibold ${
                            diff > 0 ? "text-ok" : diff < 0 ? "text-danger" : "text-ink-soft"
                          }`}
                        >
                          {diff > 0 ? `▲ naik ${diff}` : diff < 0 ? `▼ turun ${-diff}` : "tetap"}
                        </span>
                      </div>
                    </div>
                    <div className="bar">
                      <span style={{ width: `${Math.round(cc * 100)}%`, background: rankColor() }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="border-t border-line pt-3 text-[11px]">
            <p className="font-semibold text-ink">Urutan awal (bobot AHP agregat):</p>
            <p className="mt-0.5 text-ink-soft">{baseOrder}</p>
          </div>
        </section>
      </div>

      {/* Ringkasan 16 skenario */}
      <section className="mt-5 border border-line bg-ground p-4 sm:p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-line pb-3">
          <h2 className="headline text-ink">Ringkasan 16 skenario (8 kriteria × ±20%)</h2>
          <span className="text-[11px] text-ink-soft">
            Peringkat 1 tetap di {result.sensitivity.summary.rank1PreservedCount} dari 16 skenario ·
            urutan penuh tetap di {result.sensitivity.summary.fullOrderPreservedCount} dari 16
          </span>
        </div>

        <div className="mt-4 overflow-x-auto border border-line" tabIndex={0} role="region" aria-label="Tabel Ringkasan 16 Skenario">
          <table className="data-table w-full min-w-[520px] border-collapse text-left">
            <thead>
              <tr>
                <th className="w-48 p-3 font-semibold">Kriteria</th>
                <th className="p-3 font-semibold">Bobot −20%</th>
                <th className="p-3 font-semibold">Bobot +20%</th>
              </tr>
            </thead>
            <tbody>
              {critCodes.map((code) => {
                const scMinus = result.sensitivity.scenarios.find((s) => s.kriteria === code && s.deltaPct === -20);
                const scPlus = result.sensitivity.scenarios.find((s) => s.kriteria === code && s.deltaPct === 20);

                return (
                  <tr key={code} className="border-t border-line">
                    <th scope="row" className="p-3 text-left font-semibold text-ink">
                      {criteriaList.find((c) => c.code === code)?.label}
                    </th>
                    <td className={`p-3 ${scMinus && !scMinus.isFullOrderPreserved ? "is-changed" : "text-ink"}`}>
                      {scMinus?.rankingOrder ?? "-"}
                    </td>
                    <td className={`p-3 ${scPlus && !scPlus.isFullOrderPreserved ? "is-changed" : "text-ink"}`}>
                      {scPlus?.rankingOrder ?? "-"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <p className="mt-3 flex items-center gap-2 text-[11px] text-ink-soft">
          <span className="inline-block h-3 w-1 bg-primary" aria-hidden="true" />
          Sel bertanda garis biru dan teks tebal menandakan urutan penuh berbeda dari urutan awal.
          Sel tanpa tanda berarti urutan sama persis.
        </p>
      </section>
    </div>
  );
}
