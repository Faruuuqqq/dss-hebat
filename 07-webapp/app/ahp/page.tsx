"use client";

import Link from "next/link";
import React, { useState } from "react";
import { useDSS } from "../../lib/store";
import { buildPairwiseMatrix, RI, solveAhpMatrix } from "../../lib/engine/ahp";
import { fmt, pct } from "../../lib/format";
import { DATA_COLORS } from "../../lib/palette";

export default function AhpPage() {
  const { dataset, result, updatePairwiseScore, project } = useDSS();
  const [activeTab, setActiveTab] = useState<"G1" | "G2" | "G3" | "Agregat">("Agregat");

  const [wizardStep, setWizardStep] = useState(0);
  const hierarchical = result.ahp.hierarchicalResult;
  const clusters = hierarchical?.cluster.clusters ?? [];
  const names: Record<string, string> = { Paparan: "Paparan Aktivitas", Spasial: "Karakteristik Spasial" };
  const questions = clusters.flatMap((a, index) => clusters.slice(index + 1).map((b) => ({
    level: "Klaster", a, b, labelA: names[a] ?? a, labelB: names[b] ?? b,
  })));
  const currentQ = questions[wizardStep] ?? questions[0];
  const codes = result.topsisCriterionCodes;
  const weights = dataset.criteria.filter(({ kode }) => codes.includes(kode))
    .sort((a, b) => (result.ahp.weights[b.kode] ?? 0) - (result.ahp.weights[a.kode] ?? 0));
  const summary = <section aria-labelledby="bobot-aktif" className="mt-5 border border-line bg-surface p-4 sm:p-6">
    <h2 id="bobot-aktif" className="headline">Bobot yang dipakai TOPSIS</h2>
    <dl className="mt-3 grid gap-x-8 sm:grid-cols-2">
      {weights.map(({ kode, nama }) => <div key={kode} className="flex justify-between gap-3 border-t border-line py-2">
        <dt>{kode} · {nama}</dt><dd className="tnum font-semibold text-primary">{pct(result.ahp.weights[kode] ?? 0)}</dd>
      </div>)}
    </dl>
  </section>;

  if (!hierarchical || !currentQ) {
    const flat = result.ahp.flatResult;
    return <div className="frame pb-14">
      <header className="border-b border-line pb-6 pt-8">
        <h1 className="display-2">Pembobotan AHP</h1>
        <p className="mt-3 text-ink-soft">Perbandingan langsung delapan kriteria dari Naskah UTS.</p>
      </header>
      {summary}
      <section className="mt-5 space-y-4 border border-line bg-surface p-4 sm:p-6">
        <h2 className="headline">Matriks perbandingan kriteria</h2>
        {flat && <p>Rasio konsistensi <strong className="tnum">{fmt(flat.CR)}</strong> · {flat.isConsistent ? "Konsisten" : "Perlu ditinjau"} (batas 0,10)</p>}
        <div role="region" aria-label="Matriks AHP datar" tabIndex={0} className="overflow-x-auto">
          <table className="data-table w-full">
            <thead><tr><th scope="col" className="p-2">Kriteria</th>{codes.map((code) => <th key={code} scope="col" className="p-2 text-right">{code}</th>)}</tr></thead>
            <tbody>{dataset.ahp_matrix_8x8?.map((row, index) => <tr key={codes[index]}>
              <th scope="row" className="p-2">{codes[index]}</th>
              {row.map((value, column) => <td key={codes[column]} className="p-2 text-right tnum">{fmt(value, 3)}</td>)}
            </tr>)}</tbody>
          </table>
        </div>
      </section>
    </div>;
  }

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

  // Slider: kiri = A lebih penting, kanan = B lebih penting (0 = sama).
  const sliderVal = currentRawVal >= 1 ? -(currentRawVal - 1) : 1 / currentRawVal - 1;

  const preference = sliderVal < 0
    ? `${currentQ.labelA} lebih penting, skala ${-sliderVal + 1}`
    : sliderVal > 0
      ? `${currentQ.labelB} lebih penting, skala ${sliderVal + 1}`
      : "Sama penting (skala 1)";

  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = Number(e.target.value);
    const newScore = v > 0 ? 1 / (v + 1) : 1 - v;
    // Pasangan disimpan pada kelompok responden; Agregat hanya menampilkan hasil gabungan.
    if (activeTab === "Agregat") setActiveTab("G1");
    updatePairwiseScore(activeKelompok, currentQ.level, currentQ.a, currentQ.b, newScore);
  };

  // Matrix display data

  let displayedMatrix: number[][];
  let displayedCR: number;
  let displayedLam: number;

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


  return (
    <div className="frame pb-14">
      <header className="border-b border-line pb-6 pt-8 sm:pt-10">
        <h1 className="display-2">Pembobotan AHP Multi-Stakeholder</h1>
        <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-ink-soft">
          {result.ahp.mode === "hierarki" ? "Bobot klaster dan kriteria dari tiga kelompok penilai." : "Perbandingan langsung delapan kriteria dari Naskah UTS."}
        </p>
        {project && <p className="mt-2 text-sm text-ink-soft">
          Bobot berlaku untuk <strong>{project.name}</strong>. Setelah mengubahnya, hitung ulang di{" "}
          <Link href="/dashboard#data-survei" className="text-primary underline">data survei</Link>.
        </p>}
      </header>
      {summary}

      <div className="mt-5 grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
        {/* Matriks klaster */}
        <section className="space-y-5 border border-line bg-ground p-4 sm:p-6 lg:col-span-7">
          <div className="space-y-3">
            <h2 className="headline text-ink">Matriks perbandingan klaster</h2>
            <p className="text-[11px] text-ink-soft">
              {activeTab === "Agregat"
                ? "Menampilkan bobot agregat (dipakai di TOPSIS dan alokasi)."
                : `Simulasi responden ${activeTab} — belum menggantikan bobot agregat G1–G3.`}
            </p>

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
                  return (
                    <tr key={c} className="border-t border-line">
                      <th scope="row" className="p-3 text-left font-semibold text-ink">
                        <span className="inline-flex items-center gap-2">
                          <span className="h-1.5 w-1.5" style={{ background: DATA_COLORS.ink }} aria-hidden="true" />
                          {c}
                        </span>
                      </th>
                      <td className="p-3 text-right tabular-nums text-ink">{displayedMatrix[i][0].toFixed(2).replace(".", ",")}</td>
                      <td className="p-3 text-right tabular-nums text-ink">{displayedMatrix[i][1].toFixed(2).replace(".", ",")}</td>
                      <td className="p-3 text-right tabular-nums text-ink">{displayedMatrix[i][2].toFixed(2).replace(".", ",")}</td>
                      <td className="p-3 text-right font-semibold tabular-nums text-ink">
                        {(localPriority[i] * 100).toFixed(1).replace(".", ",")}%
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border border-line bg-sunken px-4 py-3 text-[12px]">
            <span className={displayedCR < 0.1 ? "font-semibold text-ok" : "font-semibold text-danger"}>
              CR = {fmt(displayedCR)} · {displayedCR < 0.1 ? "Konsisten" : "Perlu ditinjau"}
            </span>
            <span className="text-ink-soft">
              λmax = {displayedLam.toFixed(4).replace(".", ",")} · RI(n=3) = 0,58
            </span>
          </div>
          <p className="text-[11px] leading-relaxed text-ink-soft">
            CR membandingkan ketidakkonsistenan penilaian ini dengan penilaian acak pada ukuran yang sama.
            Nilai di bawah 0,10 berarti perbandingan cukup konsisten untuk dipakai menghitung bobot; makin kecil makin baik.
          </p>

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
              <h2 className="headline text-ink">Simulasi responden</h2>
              <span className="text-ink-soft">Pasangan {wizardStep + 1} dari {questions.length} · {currentQ.level}</span>
            </div>
            <p className="mb-3 text-sm text-ink-soft">Kelompok yang diedit: {activeKelompok}</p>
            <p className="text-[14px] font-semibold leading-snug text-ink">
              Untuk menentukan titik pasang CCTV, mana yang lebih mendesak:{" "}
              <span className="text-primary">{currentQ.labelA}</span> atau{" "}
              <span className="text-primary">{currentQ.labelB}</span>?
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
                aria-valuetext={preference}
                className="saaty-slider w-full cursor-pointer"
                style={{ "--preference-start": `${Math.min(50, 50 + sliderVal * 6.25)}%`, "--preference-end": `${Math.max(50, 50 + sliderVal * 6.25)}%` } as React.CSSProperties}
              />
              <div className="saaty-ticks" aria-hidden="true">{Array.from({ length: 17 }, (_, i) => <span key={i} />)}</div>
              <div className="grid grid-cols-3 gap-2 text-xs font-medium text-ink-soft">
                <span>{currentQ.labelA} · Mutlak (9)</span>
                <span className="text-center">Sama (1)</span>
                <span className="text-right">{currentQ.labelB} · Mutlak (9)</span>
              </div>
            </div>

            <div className="mt-5 space-y-1 border border-line bg-sunken p-4">
              <p className="text-[13px] font-semibold text-ink">
                {preference}
              </p>
              <p className="text-[11px] tabular-nums text-ink-soft">
                a({currentQ.a}, {currentQ.b}) = {currentRawVal >= 1 ? currentRawVal.toFixed(0) : `1/${Math.round(1 / currentRawVal)}`} · a({currentQ.b}, {currentQ.a}) = {currentRawVal === 1 ? "1" : currentRawVal > 1 ? `1/${currentRawVal.toFixed(0)}` : Math.round(1 / currentRawVal)}
              </p>
            </div>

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

    </div>
  );
}
