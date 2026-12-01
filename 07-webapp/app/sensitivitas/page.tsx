"use client";

import { SurveyResultGate } from "../../components/SurveyResultGate";
import { ResultsNav } from "../../components/ResultsNav";

import React, { useState } from "react";
import { useDSS } from "../../lib/store";
import { solveTopsis } from "../../lib/engine/topsis";
import { rankColor } from "../../lib/palette";
import { summarizeSensitivity } from "../../lib/insights";

const CC_TIE_TOLERANCE = 1e-9;

export default function SensitivitasPage() {
  return <SurveyResultGate><SensitivitasPageContent /></SurveyResultGate>;
}

function SensitivitasPageContent() {
  const { dataset, result } = useDSS();

  const criteriaList = dataset.criteria
    .filter(({ kode }) => /^C[1-8]$/.test(kode))
    .sort((a, b) => a.kode.localeCompare(b.kode))
    .map(({ kode, nama }) => ({ code: kode, label: `${kode} ${nama}` }));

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
  const baseTopAlt = dataset.alternatives[result.topsis.sortedIndices[0]];
  const topTied = scenarioTopsis.sortedIndices.length > 1
    && Math.abs(
      scenarioTopsis.CC[scenarioTopsis.sortedIndices[0]]
      - scenarioTopsis.CC[scenarioTopsis.sortedIndices[1]],
    ) <= CC_TIE_TOLERANCE;
  const topPreserved = !topTied && baseTopAlt?.id === scenarioTopAlt?.id;
  const scenarioTopMargin = scenarioTopsis.sortedIndices.length > 1
    ? scenarioTopsis.CC[scenarioTopsis.sortedIndices[0]] - scenarioTopsis.CC[scenarioTopsis.sortedIndices[1]]
    : 0;
  const totalScenarios = result.sensitivity.summary.totalScenarios;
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
            <span className="block text-[12px] font-semibold text-ink-soft">Skenario bobot setelah ternormalisasi</span>
            <p className="text-[11px] leading-relaxed text-ink-soft">
              ±20% adalah perubahan <strong>relatif</strong> terhadap bobot awal, bukan ±20 poin persentase.
              Bobot lain disesuaikan proporsional agar total tetap 1.
            </p>
            <div className="table-scroll-wrap overflow-x-auto border border-line" tabIndex={0} role="region" aria-label="Tabel bobot skenario sensitivitas">
              <table className="result-table w-full min-w-[560px] text-left">
                <thead>
                  <tr>
                    <th scope="col">Kriteria</th>
                    <th scope="col" className="text-right">Bobot awal</th>
                    <th scope="col" className="text-right">Bobot baru</th>
                    <th scope="col" className="text-right">Selisih (poin persentase)</th>
                  </tr>
                </thead>
                <tbody>
                  {critCodes.map((code) => {
                    const wNew = scenarioWeights[code] ?? 0;
                    const wOld = baseWeights[code] ?? 0;
                    const isTarget = code === activeCrit;
                    const deltaPp = (wNew - wOld) * 100;
                    return (
                      <tr key={code} className={isTarget ? "font-semibold" : undefined}>
                        <th scope="row" className="whitespace-normal text-left font-semibold text-ink">
                          {criteriaList.find((c) => c.code === code)?.label}
                          {isTarget && <span className="ml-1.5 font-mono text-[10px] uppercase text-primary">diubah</span>}
                        </th>
                        <td className="text-right tabular-nums text-ink">{(wOld * 100).toFixed(2).replace(".", ",")}%</td>
                        <td className="text-right tabular-nums text-ink">{(wNew * 100).toFixed(2).replace(".", ",")}%</td>
                        <td className={`text-right tabular-nums ${deltaPp > 0 ? "text-ok" : deltaPp < 0 ? "text-danger" : "text-ink-soft"}`}>
                          {deltaPp > 0 ? "+" : ""}{deltaPp.toFixed(2).replace(".", ",")} pp
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
                <tfoot>
                  <tr>
                    <th scope="row" className="text-left">Total bobot</th>
                    <td className="text-right tabular-nums">{(critCodes.reduce((sum, code) => sum + (baseWeights[code] ?? 0), 0) * 100).toFixed(2).replace(".", ",")}%</td>
                    <td className="text-right tabular-nums">{(critCodes.reduce((sum, code) => sum + (scenarioWeights[code] ?? 0), 0) * 100).toFixed(2).replace(".", ",")}%</td>
                    <td className="text-right">—</td>
                  </tr>
                </tfoot>
              </table>
            </div>
            <p className="table-scroll-hint text-[11px] text-ink-soft">Tabel dapat digeser ke samping.</p>
          </div>
        </section>

        {/* Hasil skenario */}
        <section className="flex h-full flex-col justify-between gap-5 border border-line bg-ground p-4 sm:p-6 lg:col-span-5">
          <div className="space-y-4">
            <h2 className="headline text-ink">Peringkat pada skenario ini</h2>

            <div className="flex flex-wrap items-center gap-2">
              <span className={`chip ${topPreserved ? "chip-ok" : topTied ? "chip-neutral" : "chip-warn"}`}>
                {topTied ? "Peringkat 1 seri" : `Peringkat 1 ${topPreserved ? "tetap" : "berubah"}`}: {scenarioTopAlt.id}
              </span>
              <span className={`chip ${isFullOrderPreserved ? "chip-ok" : "chip-warn"}`}>
                {isFullOrderPreserved ? "Urutan penuh tetap" : "Urutan penuh berubah"}
              </span>
            </div>

            <ol className="space-y-2.5 pt-1">
              {scenarioTopsis.sortedIndices.map((origIdx, newRankIdx) => {
                const alt = dataset.alternatives[origIdx];
                const newRank = newRankIdx + 1;
                const oldRank = result.topsis.rankings[origIdx];
                const oldCC = result.topsis.CC[origIdx];
                const cc = scenarioTopsis.CC[origIdx];
                const diff = oldRank - newRank;
                const tiedOld = result.topsis.CC
                  .map((value, index) => ({ value, id: dataset.alternatives[index]?.id }))
                  .filter(({ value, id }) => id !== alt.id && Math.abs(value - oldCC) <= CC_TIE_TOLERANCE)
                  .map(({ id }) => id);
                const tiedNew = scenarioTopsis.CC
                  .map((value, index) => ({ value, id: dataset.alternatives[index]?.id }))
                  .filter(({ value, id }) => id !== alt.id && Math.abs(value - cc) <= CC_TIE_TOLERANCE)
                  .map(({ id }) => id);
                const deltaPp = ((scenarioWeights[activeCrit] ?? 0) - (baseWeights[activeCrit] ?? 0)) * 100;
                const crossed = scenarioTopsis.sortedIndices
                  .filter((other, otherNewRank) => {
                    if (other === origIdx) return false;
                    const otherOldRank = result.topsis.rankings[other];
                    const oldGap = otherOldRank - oldRank;
                    const newGap = otherNewRank + 1 - newRank;
                    // Urutan dua alternatif bertukar bila selisih peringkat berubah tanda.
                    return oldGap * newGap < 0;
                  })
                  .map((other) => dataset.alternatives[other].id);
                const direction = diff > 0 ? "naik" : diff < 0 ? "turun" : "tetap";

                return (
                  <li key={alt.id} className="border border-line bg-surface p-2.5">
                    <div className="flex items-center justify-between gap-2 text-[13px] font-semibold">
                      <div className="flex min-w-0 items-center gap-2">
                        <span
                          className="flex h-5 w-5 shrink-0 items-center justify-center text-[10px] font-semibold text-white"
                          style={{ background: rankColor() }}
                        >
                          {newRank}
                        </span>
                        <span className="min-w-0 break-words text-ink">{alt.id} · {alt.nama_segmen}</span>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <span className="text-[10px] text-ink-soft">awal #{oldRank}</span>
                        <span className="tnum text-ink">{cc.toFixed(4).replace(".", ",")}</span>
                        <span className={`text-[11px] font-semibold ${diff > 0 ? "text-ok" : diff < 0 ? "text-danger" : "text-ink-soft"}`}>
                          {diff > 0 ? `▲ naik ${diff}` : diff < 0 ? `▼ turun ${-diff}` : "tetap"}
                        </span>
                      </div>
                    </div>
                    <div className="bar mt-1.5">
                      <span style={{ width: `${Math.round(cc * 100)}%`, background: rankColor() }} />
                    </div>
                    <details className="mt-2 text-[12px]">
                      <summary className="cursor-pointer font-semibold text-primary hover:underline">
                        Mengapa peringkat berubah?
                      </summary>
                      <div className="mt-2 space-y-2 border-l-2 border-line pl-3 leading-relaxed text-ink-soft">
                        <p>
                          Peringkat <strong className="text-ink">{oldRank} → {newRank}</strong>; skor{" "}
                          <strong className="text-ink tnum">{oldCC.toFixed(4).replace(".", ",")} → {cc.toFixed(4).replace(".", ",")}</strong>.
                          {(tiedOld.length > 0 || tiedNew.length > 0) && (
                            <> Skor CC seri dengan <strong className="text-ink">{[...new Set([...tiedOld, ...tiedNew])].join(", ")}</strong>; urutan pada skor seri tidak bermakna.</>
                          )}
                          {activeDelta === 0
                            ? " Bobot tidak diubah (0%), sehingga peringkat idealnya sama; perubahan kecil hanya pembulatan tampilan."
                            : ` Setelah bobot ${activeCrit} ${activeDelta > 0 ? "dinaikkan +20%" : "diturunkan −20%"} relatif (${deltaPp > 0 ? "+" : ""}${deltaPp.toFixed(2).replace(".", ",")} poin persentase), posisi relatif alternatif ini ${direction} dibandingkan kandidat lain.`}
                        </p>
                        <p>
                          {diff === 0
                            ? "Posisi tidak berubah walau skor dapat berubah."
                            : crossed.length > 0
                              ? `Pergeseran ini terjadi karena posisinya bertukar dengan ${crossed.join(", ")}.`
                              : "Tidak ada pasangan yang bertukar langsung; pergeseran berasal dari perubahan skor relatif seluruh kandidat."}
                        </p>
                        <table className="result-table w-full min-w-0 text-left">
                          <thead>
                            <tr>
                              <th scope="col">Ukuran</th>
                              <th scope="col" className="text-right">Awal</th>
                              <th scope="col" className="text-right">Skenario</th>
                            </tr>
                          </thead>
                          <tbody>
                            <tr>
                              <th scope="row" className="font-semibold text-ink">Jarak ke ideal positif (D⁺)</th>
                              <td className="text-right tabular-nums">{result.topsis.Dp[origIdx].toFixed(5).replace(".", ",")}</td>
                              <td className="text-right tabular-nums">{scenarioTopsis.Dp[origIdx].toFixed(5).replace(".", ",")}</td>
                            </tr>
                            <tr>
                              <th scope="row" className="font-semibold text-ink">Jarak ke ideal negatif (D⁻)</th>
                              <td className="text-right tabular-nums">{result.topsis.Dm[origIdx].toFixed(5).replace(".", ",")}</td>
                              <td className="text-right tabular-nums">{scenarioTopsis.Dm[origIdx].toFixed(5).replace(".", ",")}</td>
                            </tr>
                            <tr>
                              <th scope="row" className="font-semibold text-ink">Skor CC</th>
                              <td className="text-right tabular-nums">{oldCC.toFixed(5).replace(".", ",")}</td>
                              <td className="text-right tabular-nums">{cc.toFixed(5).replace(".", ",")}</td>
                            </tr>
                          </tbody>
                        </table>
                        <p className="text-[11px]">
                          CC = D⁻ ÷ (D⁺ + D⁻). Jarak adalah jarak kuadrat terbobot; kontribusinya tidak linear
                          terhadap skor, jadi kenaikan bobot tidak otomatis menaikkan alternatif.
                        </p>
                      </div>
                    </details>
                  </li>
                );
              })}
            </ol>
          </div>

          <div className="space-y-3 border-t border-line pt-3 text-[12px]">
            <div>
              <p className="font-semibold text-ink">Urutan awal (bobot AHP agregat):</p>
              <p className="mt-0.5 text-ink-soft">{baseOrder}</p>
            </div>

            <details className="border border-line bg-surface p-3">
              <summary className="cursor-pointer font-semibold text-primary">
                Penjelasan perubahan peringkat pada skenario ini
              </summary>
              <div className="mt-2.5 space-y-2 text-[12px] leading-relaxed text-ink-soft">
                {(() => {
                  const moved = scenarioTopsis.sortedIndices
                    .map((origIdx, newRankIdx) => {
                      const oldRank = result.topsis.rankings[origIdx];
                      const newRank = newRankIdx + 1;
                      return {
                        alt: dataset.alternatives[origIdx],
                        diff: oldRank - newRank,
                        oldRank,
                        newRank,
                        critVal: dataset.values[dataset.alternatives[origIdx].id]?.kriteria[activeCrit] ?? 0,
                      };
                    })
                    .filter((item) => item.diff !== 0);

                  if (activeDelta === 0) {
                    return <p>Bobot tidak diubah (0%), sehingga seluruh peringkat sama dengan kondisi awal.</p>;
                  }
                  if (moved.length === 0) {
                    return (
                      <p>
                        Mengubah bobot {activeCrit} sebesar {activeDelta > 0 ? "+20%" : "−20%"} tidak mengubah posisi
                        mana pun. Selisih skor peringkat 1–2 pada skenario ini{" "}
                        <strong className="text-ink tnum">{scenarioTopMargin.toFixed(4).replace(".", ",")}</strong>;
                        perubahan bobot tersebut belum cukup mengubah urutan relatif.
                      </p>
                    );
                  }
                  return (
                    <>
                      <p>
                        Ketika bobot <strong className="text-ink">{activeCrit}</strong>{" "}
                        {activeDelta > 0 ? "dinaikkan +20%" : "diturunkan −20%"} (dan bobot lain disesuaikan
                        proporsional), jarak terbobot setiap lokasi berubah. Dampaknya pada skor bergantung pada
                        nilai dan bobot seluruh kriteria, bukan hanya {activeCrit}. Lokasi yang bergeser:
                      </p>
                      <ul className="list-disc space-y-1 pl-4">
                        {moved.map((m) => (
                          <li key={m.alt.id}>
                            <strong className="text-ink">{m.alt.id} · {m.alt.nama_segmen}</strong>{" "}
                            {m.diff > 0 ? `naik ${m.diff}` : `turun ${-m.diff}`} (#{m.oldRank} → #{m.newRank}) · nilai{" "}
                            {activeCrit} = {m.critVal}.
                          </li>
                        ))}
                      </ul>
                    </>
                  );
                })()}
              </div>
            </details>
          </div>
        </section>
      </div>

      {/* Ringkasan seluruh skenario */}
      <section className="mt-5 border border-line bg-ground p-4 sm:p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-line pb-3">
          <h2 className="headline text-ink">Ringkasan {totalScenarios} skenario (8 kriteria × ±20%)</h2>
          <span className="text-[11px] text-ink-soft">
            Peringkat 1 tetap di {result.sensitivity.summary.rank1PreservedCount} dari {totalScenarios} skenario ·
            urutan penuh tetap di {result.sensitivity.summary.fullOrderPreservedCount} dari {totalScenarios}
          </span>
        </div>

        <div className="table-scroll-wrap mt-4 overflow-x-auto border border-line" tabIndex={0} role="region" aria-label={`Tabel Ringkasan ${totalScenarios} Skenario`}>
          <table className="result-table w-full min-w-[520px] border-collapse text-left">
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
        <p className="table-scroll-hint mt-1.5 text-[11px] text-ink-soft">Tabel dapat digeser ke samping.</p>

        <p className="mt-3 flex items-center gap-2 text-[11px] text-ink-soft">
          <span className="inline-block h-3 w-1 bg-primary" aria-hidden="true" />
          Sel bertanda garis biru dan teks tebal menandakan urutan penuh berbeda dari urutan awal.
          Sel tanpa tanda berarti urutan sama persis.
        </p>
      </section>
    </div>
  );
}
