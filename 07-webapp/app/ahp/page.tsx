"use client";

import React, { useState } from "react";
import { useDSS } from "../../lib/store";
import { buildPairwiseMatrix, RI, solveAhpMatrix } from "../../lib/engine/ahp";
import { DATA_COLORS } from "../../lib/palette";

const CLUSTER_TONE: Record<string, string> = {
  Risiko: DATA_COLORS.cluster.Risiko,
  Paparan: DATA_COLORS.cluster.Paparan,
  Spasial: DATA_COLORS.cluster.Spasial,
};

export default function AhpPage() {
  const { dataset, result, updatePairwiseScore } = useDSS();
  const [activeTab, setActiveTab] = useState<"G1" | "G2" | "G3" | "Agregat">("Agregat");

  // Wizard state for interactive Saaty questionnaire
  const [wizardStep, setWizardStep] = useState(0);
  const questions = [
    { level: "Klaster", a: "Risiko", b: "Paparan", labelA: "Risiko", labelB: "Paparan Aktivitas" },
    { level: "Klaster", a: "Risiko", b: "Spasial", labelA: "Risiko", labelB: "Karakteristik Spasial" },
    { level: "Klaster", a: "Paparan", b: "Spasial", labelA: "Paparan Aktivitas", labelB: "Karakteristik Spasial" },
  ];

  const currentQ = questions[wizardStep] ?? questions[0];

  // Find existing pair score for current question in G1/active group
  const activeKelompok = activeTab === "Agregat" ? "G1 Pemda" : `${activeTab} ${activeTab === "G1" ? "Pemda" : activeTab === "G2" ? "Kampus" : "Warga"}`;
  const existingPair = (dataset.pairwise || []).find(
    (p) =>
      p.kelompok === activeKelompok &&
      p.level === currentQ.level &&
      ((p.kriteria_a === currentQ.a && p.kriteria_b === currentQ.b) ||
        (p.kriteria_a === currentQ.b && p.kriteria_b === currentQ.a))
  );

  let currentRawVal = existingPair ? existingPair.nilai_saaty_a_vs_b : 1;
  if (existingPair && existingPair.kriteria_a === currentQ.b) {
    currentRawVal = 1 / currentRawVal;
  }

  // Convert raw value (e.g. 2 or 1/2) to slider range -8 to +8 (where 0=1)
  const sliderVal = currentRawVal >= 1 ? currentRawVal - 1 : -(1 / currentRawVal - 1);

  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = Number(e.target.value);
    const newScore = v >= 0 ? v + 1 : 1 / (-v + 1);
    updatePairwiseScore(activeKelompok, currentQ.level, currentQ.a, currentQ.b, newScore);
  };

  // Matrix display data
  const clusters = ["Risiko", "Paparan", "Spasial"];
  const clusterWeights = result.ahp.hierarchicalResult
    ? result.ahp.hierarchicalResult.cluster.weights
    : { Risiko: 0.5145, Paparan: 0.3346, Spasial: 0.1509 };

  let displayedMatrix: number[][];
  let displayedCR = 0.0009;
  let displayedLam = 3.0010;

  if (activeTab === "Agregat" && result.ahp.hierarchicalResult) {
    displayedMatrix = result.ahp.hierarchicalResult.cluster.matrix;
    displayedCR = result.ahp.hierarchicalResult.cluster.CR;
    displayedLam = result.ahp.hierarchicalResult.cluster.lam;
  } else {
    const kName = `${activeTab} ${activeTab === "G1" ? "Pemda" : activeTab === "G2" ? "Kampus" : "Warga"}`;
    const pairs = (dataset.pairwise || [])
      .filter((p) => p.kelompok === kName && p.level === "Klaster")
      .map((p) => ({ a: p.kriteria_a, b: p.kriteria_b, val: p.nilai_saaty_a_vs_b }));
    displayedMatrix = buildPairwiseMatrix(clusters, pairs);
    const solved = solveAhpMatrix(displayedMatrix);
    displayedCR = solved.CR;
    displayedLam = solved.lam;
  }

  const matrixColumnSums = displayedMatrix[0]?.map((_, column) => displayedMatrix.reduce((sum, row) => sum + (row[column] ?? 0), 0)) ?? [];
  const normalizedMatrix = displayedMatrix.map((row) => row.map((value, column) => {
    const sum = matrixColumnSums[column] ?? 0;
    return sum > 0 ? value / sum : 0;
  }));
  const localPriority = normalizedMatrix.map((row) => row.length > 0 ? row.reduce((sum, value) => sum + value, 0) / row.length : 0);
  const normalizedColumnSums = normalizedMatrix[0]?.map((_, column) => normalizedMatrix.reduce((sum, row) => sum + (row[column] ?? 0), 0)) ?? [];
  const rawColumnSums = displayedMatrix[0]?.map((_, column) => displayedMatrix.reduce((sum, row) => sum + (row[column] ?? 0), 0)) ?? [];
  const consistencyWeights = solveAhpMatrix(displayedMatrix).weights;
  const weightedSums = displayedMatrix.map((row) => row.reduce((sum, value, column) => sum + value * (consistencyWeights[column] ?? 0), 0));
  const lambdaRows = weightedSums.map((sum, index) => consistencyWeights[index] > 0 ? sum / consistencyWeights[index] : 0);
  const randomIndex = RI[displayedMatrix.length] ?? 1.49;

  // Global weights
  const gW = result.ahp.weights;

  return (
    <div className="frame pb-14">
      <header className="border-b border-line pb-6 pt-8 sm:pt-10">
        <h1 className="display-2">Pembobotan AHP Multi-Stakeholder</h1>
        <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-ink-soft">
          {result.ahp.mode === "hierarki" ? "Bobot klaster dan kriteria dari tiga kelompok penilai." : "Perbandingan langsung delapan kriteria dari Naskah UTS."}
        </p>
      </header>

      <div className="mt-5 grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
        {/* Matriks klaster */}
        <section className="space-y-5 border border-line bg-ground p-4 sm:p-6 lg:col-span-7">
          <div className="space-y-3">
            <h2 className="headline text-ink">Matriks perbandingan klaster</h2>

            <div className="segmented w-full flex-wrap" role="tablist" aria-label="Kelompok responden">
              {(["G1", "G2", "G3", "Agregat"] as const).map((tab) => (
                <button
                  key={tab}
                  role="tab"
                  aria-selected={activeTab === tab}
                  onClick={() => setActiveTab(tab)}
                  className="flex-1 basis-[40%] sm:basis-0"
                >
                  {tab === "Agregat" ? "Agregat" : `${tab} ${tab === "G1" ? "Pemda" : tab === "G2" ? "Kampus" : "Warga"}`}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto border border-line" tabIndex={0} role="region" aria-label="Tabel Matriks Perbandingan Klaster">
            <table className="data-table w-full border-collapse">
              <thead>
                <tr>
                  <th className="p-3 text-left font-semibold">Klaster</th>
                  <th className="p-3 text-right font-semibold">Risiko</th>
                  <th className="p-3 text-right font-semibold">Paparan</th>
                  <th className="p-3 text-right font-semibold">Spasial</th>
                  <th className="p-3 text-right font-semibold">Bobot lokal</th>
                </tr>
              </thead>
              <tbody>
                {clusters.map((c, i) => {
                  const w = clusterWeights[c] ?? 0;
                  return (
                    <tr key={c} className="border-t border-line">
                      <th scope="row" className="p-3 text-left font-semibold text-ink">
                        <span className="inline-flex items-center gap-2">
                          <span className="h-1.5 w-1.5" style={{ background: CLUSTER_TONE[c] }} aria-hidden="true" />
                          {c}
                        </span>
                      </th>
                      <td className="p-3 text-right tabular-nums text-ink">{displayedMatrix[i][0].toFixed(2).replace(".", ",")}</td>
                      <td className="p-3 text-right tabular-nums text-ink">{displayedMatrix[i][1].toFixed(2).replace(".", ",")}</td>
                      <td className="p-3 text-right tabular-nums text-ink">{displayedMatrix[i][2].toFixed(2).replace(".", ",")}</td>
                      <td className="p-3 text-right font-semibold tabular-nums text-ink">
                        {(w * 100).toFixed(1).replace(".", ",")}%
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border border-line bg-sunken px-4 py-3 text-[12px]">
            <span className="font-semibold text-ok">
              CR = {displayedCR.toFixed(4).replace(".", ",")} · Konsisten (&lt; 0,10)
            </span>
            <span className="text-ink-soft">
              λmax = {displayedLam.toFixed(4).replace(".", ",")} · RI(n=3) = 0,58
            </span>
          </div>

          <details className="trace-panel">
            <summary className="trace-summary">
              <span className="trace-summary-icon" aria-hidden="true">AHP</span>
              <span className="min-w-0 flex-1"><strong>Bagaimana bobot AHP terbentuk?</strong><span className="block text-[11px] font-normal text-ink-soft">Telusuri dari perbandingan sampai uji konsistensi</span></span>
              <span className="trace-summary-toggle"><span className="trace-open-label">Lihat jejak</span><span className="trace-close-label">Tutup jejak</span></span>
            </summary>
            <div className="trace-content">
              <ol className="trace-roadmap" aria-label="Tahapan perhitungan AHP">
                <li><span>01</span>Matriks</li><li><span>02</span>Normalisasi</li><li><span>03</span>Bobot</li><li><span>04</span>Konsistensi</li>
              </ol>
              <section className="trace-step">
                <div className="trace-step-heading"><span className="trace-step-number">1</span><div><h3>Susun matriks perbandingan</h3><p>Setiap angka menunjukkan pentingnya klaster pada baris dibanding klaster pada kolom. Angka 1 berarti sama penting; angka 3 berarti sedikit lebih penting.</p></div></div>
                <div className="overflow-x-auto">
                  <table className="data-table min-w-[440px] border-collapse text-[11px]">
                    <thead><tr><th className="p-2 text-left">Dibandingkan</th>{clusters.map((cluster) => <th key={cluster} className="p-2 text-right">{cluster}</th>)}</tr></thead>
                    <tbody>{displayedMatrix.map((row, index) => <tr key={clusters[index]} className="border-t border-line"><th className="p-2 text-left font-semibold text-ink">{clusters[index]}</th>{row.map((value, column) => <td key={`${index}-${column}`} className="p-2 text-right tabular-nums text-ink">{value.toFixed(4).replace(".", ",")}</td>)}</tr>)}</tbody>
                    <tfoot><tr className="border-t border-line bg-sunken"><th className="p-2 text-left font-semibold text-ink">Jumlah kolom</th>{rawColumnSums.map((value, index) => <td key={index} className="p-2 text-right font-semibold tabular-nums text-ink">{value.toFixed(4).replace(".", ",")}</td>)}</tr></tfoot>
                  </table>
                </div>
              </section>
              <section className="trace-step">
                <div className="trace-step-heading"><span className="trace-step-number">2</span><div><h3>Normalisasi setiap kolom</h3><p>Contoh: Risiko ÷ jumlah kolom Risiko = {displayedMatrix[0]?.[0]?.toFixed(4).replace(".", ",")} ÷ {rawColumnSums[0]?.toFixed(4).replace(".", ",")} = {normalizedMatrix[0]?.[0]?.toFixed(4).replace(".", ",")}.</p></div></div>
                <div className="overflow-x-auto"><table className="data-table min-w-[440px] border-collapse text-[11px]"><thead><tr><th className="p-2 text-left">Baris</th>{clusters.map((cluster) => <th key={cluster} className="p-2 text-right">{cluster}</th>)}<th className="p-2 text-right">Rata-rata</th></tr></thead><tbody>{normalizedMatrix.map((row, index) => <tr key={clusters[index]} className="border-t border-line"><th className="p-2 text-left font-semibold text-ink">{clusters[index]}</th>{row.map((value, column) => <td key={`${index}-${column}`} className="p-2 text-right tabular-nums">{value.toFixed(4).replace(".", ",")}</td>)}<td className="p-2 text-right font-semibold tabular-nums text-ink">{(localPriority[index] * 100).toFixed(1).replace(".", ",")} %</td></tr>)}</tbody><tfoot><tr className="border-t border-line bg-sunken"><th className="p-2 text-left font-semibold text-ink">Jumlah</th>{normalizedColumnSums.map((value, index) => <td key={index} className="p-2 text-right font-semibold tabular-nums text-ink">{value.toFixed(2).replace(".", ",")}</td>)}<td className="p-2 text-right font-semibold tabular-nums text-ink">100 %</td></tr></tfoot></table></div>
              </section>
              <section className="trace-step">
                <div className="trace-step-heading"><span className="trace-step-number">3</span><div><h3>Ambil rata-rata baris sebagai bobot lokal</h3><p>Bobot menunjukkan porsi kepentingan tiap klaster. Bobot ini kemudian dikalikan dengan bobot kriteria di dalam klaster untuk memperoleh bobot global.</p></div></div>
                <div className="grid gap-2 sm:grid-cols-3">{clusters.map((cluster, index) => <div key={cluster} className="border border-line bg-sunken p-3"><p className="text-[11px]">{cluster}</p><p className="mt-1 text-base font-semibold tabular-nums text-ink">{(localPriority[index] * 100).toFixed(1).replace(".", ",")} %</p></div>)}</div>
              </section>
              <section className="trace-step">
                <div className="trace-step-heading"><span className="trace-step-number">4</span><div><h3>Periksa konsistensi perbandingan</h3><p>Kalikan matriks awal dengan vektor bobot AHP untuk memperoleh λmax. Lalu hitung CI = (λmax − n) / (n − 1) dan CR = CI / RI.</p></div></div>
                <div className="overflow-x-auto"><table className="data-table min-w-[440px] border-collapse text-[11px]"><thead><tr><th className="p-2 text-left">Klaster</th><th className="p-2 text-right">Matriks × bobot</th><th className="p-2 text-right">Hasil ÷ bobot</th></tr></thead><tbody>{clusters.map((cluster, index) => <tr key={cluster} className="border-t border-line"><th className="p-2 text-left font-semibold text-ink">{cluster}</th><td className="p-2 text-right tabular-nums">{weightedSums[index]?.toFixed(4).replace(".", ",")}</td><td className="p-2 text-right tabular-nums">{lambdaRows[index]?.toFixed(4).replace(".", ",")}</td></tr>)}</tbody></table></div>
                <div className="grid grid-cols-2 gap-px border border-line bg-line sm:grid-cols-4"><div className="bg-ground p-3"><p className="text-[10px]">λmax · rata-rata kolom akhir</p><strong className="tnum text-ink">{displayedLam.toFixed(4).replace(".", ",")}</strong></div><div className="bg-ground p-3"><p className="text-[10px]">CI</p><strong className="tnum text-ink">{((displayedLam - displayedMatrix.length) / Math.max(1, displayedMatrix.length - 1)).toFixed(4).replace(".", ",")}</strong></div><div className="bg-ground p-3"><p className="text-[10px]">RI · n={displayedMatrix.length}</p><strong className="tnum text-ink">{randomIndex.toFixed(2).replace(".", ",")}</strong></div><div className="bg-ground p-3"><p className="text-[10px]">CR</p><strong className="tnum text-ink">{displayedCR.toFixed(4).replace(".", ",")}</strong></div></div>
                <p className="border-l-4 border-accent bg-primary-soft p-3 text-ink">{displayedCR < 0.1 ? "CR di bawah 0,10: penilaian cukup konsisten untuk digunakan menghitung bobot." : "CR 0,10 atau lebih: tinjau kembali perbandingan yang diberikan."}</p>
              </section>
            </div>
          </details>
        </section>

        {/* Kuesioner responden */}
        <section className="flex flex-col justify-between gap-5 border border-line bg-ground p-4 sm:p-6 lg:col-span-5">
          <div>
            <div className="mb-4 flex items-center justify-between gap-2 text-[11px]">
              <h2 className="headline text-ink">Tampilan responden</h2>
              <span className="text-ink-soft">Pasangan {wizardStep + 1} dari {questions.length} · {currentQ.level}</span>
            </div>

            <p className="text-[14px] font-semibold leading-snug text-ink">
              Untuk menentukan titik pasang CCTV, mana yang lebih mendesak:{" "}
              <span className="text-primary">{currentQ.labelA}</span> atau{" "}
              <span className="text-primary">{currentQ.labelB}</span>?
            </p>
            <p className="mt-1.5 text-[11px] text-ink-soft">
              Geser sesuai skala Saaty (1 = sama penting, 9 = mutlak lebih penting)
            </p>

            <div className="mt-6 space-y-2">
              <input
                type="range"
                min="-8"
                max="8"
                step="1"
                value={sliderVal}
                onChange={handleSliderChange}
                aria-label={`Skala perbandingan Saaty antara ${currentQ.labelA} dan ${currentQ.labelB}`}
                className="w-full cursor-pointer"
              />
              <div className="flex items-center justify-between text-[11px] font-medium text-ink-soft">
                <span>◀ {currentQ.labelA} 9</span>
                <span>1 (Sama)</span>
                <span>{currentQ.labelB} 9 ▶</span>
              </div>
            </div>

            <div className="mt-5 space-y-1 border border-line bg-sunken p-4">
              <p className="text-[13px] font-semibold text-ink">
                {sliderVal < 0
                  ? `${currentQ.labelA} lebih penting, skala ${-sliderVal + 1}`
                  : sliderVal > 0
                  ? `${currentQ.labelB} lebih penting, skala ${sliderVal + 1}`
                  : "Kedua klaster sama penting (skala 1)"}
              </p>
              <p className="text-[11px] tabular-nums text-ink-soft">
                a({currentQ.a}, {currentQ.b}) = {currentRawVal >= 1 ? currentRawVal.toFixed(0) : `1/${Math.round(1 / currentRawVal)}`} · a({currentQ.b}, {currentQ.a}) = {currentRawVal >= 1 ? `1/${currentRawVal.toFixed(0)}` : Math.round(1 / currentRawVal)}
              </p>
            </div>

            <p className="mt-3 text-[11px] italic text-ink-soft">
              Jika CR responden ≥ 0,10, sistem menolak jawaban dan meminta pengisian ulang sebelum
              diagregasi.
            </p>
          </div>

          <div className="flex items-center justify-between border-t border-line pt-4">
            <button
              onClick={() => setWizardStep((prev) => Math.max(0, prev - 1))}
              disabled={wizardStep === 0}
              className="btn btn-quiet btn-sm"
            >
              Sebelumnya
            </button>
            <button
              onClick={() => setWizardStep((prev) => Math.min(questions.length - 1, prev + 1))}
              disabled={wizardStep === questions.length - 1}
              className="btn btn-primary btn-sm"
            >
              Berikutnya
            </button>
          </div>
        </section>
      </div>

      {/* Bobot global */}
      <section className="mt-5 space-y-5 border border-line bg-ground p-4 sm:p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-line pb-3">
          <h2 className="headline text-ink">Bobot global kriteria (agregat 3 kelompok)</h2>
          <span className="text-[11px] text-ink-soft">Bobot global = bobot klaster × bobot lokal · jumlah = 100%</span>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[
            {
              name: "Risiko",
              weight: clusterWeights["Risiko"] ?? 0.5145,
              items: [
                ["C1 Riwayat kerawanan", gW["C1"] ?? 0.3156],
                ["C3 Defisiensi penerangan", gW["C3"] ?? 0.1988],
              ] as [string, number][],
            },
            {
              name: "Paparan",
              weight: clusterWeights["Paparan"] ?? 0.3346,
              items: [
                ["C2 Mobilitas malam", gW["C2"] ?? 0.1614],
                ["C5 Kepadatan penghuni", gW["C5"] ?? 0.1050],
                ["C8 Fasilitas rentan", gW["C8"] ?? 0.0683],
              ] as [string, number][],
            },
            {
              name: "Spasial",
              weight: clusterWeights["Spasial"] ?? 0.1509,
              items: [
                ["C4 Efisiensi coverage", gW["C4"] ?? 0.0681],
                ["C6 Derajat simpul", gW["C6"] ?? 0.0311],
                ["C7 Coverage gap CCTV", gW["C7"] ?? 0.0517],
              ] as [string, number][],
            },
          ].map((cluster) => (
            <div key={cluster.name} className="border border-line bg-sunken p-4">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-[13px] font-semibold text-ink">
                  <span className="h-2 w-2" style={{ background: CLUSTER_TONE[cluster.name] }} aria-hidden="true" />
                  {cluster.name}
                </span>
                <span className="text-[12px] font-semibold tabular-nums" style={{ color: CLUSTER_TONE[cluster.name] }}>
                  {(cluster.weight * 100).toFixed(1).replace(".", ",")}%
                </span>
              </div>

              <div className="mt-3 space-y-3">
                {cluster.items.map(([label, value]) => (
                  <div key={label}>
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="font-medium text-ink">{label}</span>
                      <span className="font-semibold tabular-nums text-ink">
                        {(value * 100).toFixed(1).replace(".", ",")}%
                      </span>
                    </div>
                    <div className="bar mt-1.5 h-1.5">
                      <span style={{ width: `${value * 100}%`, background: CLUSTER_TONE[cluster.name] }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
