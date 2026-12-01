"use client";

import Link from "next/link";
import React, { useState } from "react";
import { useDSS } from "../../lib/store";
import { buildPairwiseMatrix, RI, solveAhpMatrix } from "../../lib/engine/ahp";
import type { AhpMatrixResult } from "../../lib/engine/index";
import { fmt, pct } from "../../lib/format";
import { DATA_COLORS } from "../../lib/palette";
import { AhpMatrixTrace } from "../../components/AhpMatrixTrace";
import { StepActions } from "../../components/workflow/StepActions";

const WEIGHT_TIE_TOLERANCE = 1e-6;

export default function AhpPage() {
  const { dataset, result, updatePairwiseScore, project } = useDSS();
  const [activeTab, setActiveTab] = useState<"G1" | "G2" | "G3" | "Agregat">("Agregat");
  const [wizardStep, setWizardStep] = useState(0);
  const hierarchical = result.ahp.hierarchicalResult;
  const clusters = hierarchical?.cluster.clusters ?? [];
  const names: Record<string, string> = { Paparan: "Paparan Aktivitas", Spasial: "Karakteristik Spasial" };
  const criterionName = (code: string) => dataset.criteria.find(({ kode }) => kode === code)?.nama ?? code;
  const clusterQuestions = clusters.flatMap((a, index) => clusters.slice(index + 1).map((b) => ({
    level: "Klaster", a, b, labelA: names[a] ?? a, labelB: names[b] ?? b, scope: "Klaster",
  })));
  const localQuestions = clusters.flatMap((cluster) => {
    const local = hierarchical?.local[cluster];
    if (!local) return [];
    return local.items.flatMap((a, index) => local.items.slice(index + 1).map((b) => ({
      level: cluster, a, b, labelA: criterionName(a), labelB: criterionName(b), scope: `Lokal ${cluster}`,
    })));
  });
  const questions = [...clusterQuestions, ...localQuestions];
  const currentQ = questions[wizardStep] ?? questions[0];
  const codes = result.topsisCriterionCodes;

  const weightItems = codes.map((code) => {
    const criterion = dataset.criteria.find(({ kode }) => kode === code);
    return {
      kode: code,
      nama: criterion?.nama ?? code,
      weight: result.ahp.weights[code] ?? 0,
    };
  }).sort((a, b) => b.weight - a.weight || a.kode.localeCompare(b.kode));

  // Peringkat hanya untuk tampilan. Seri memakai toleransi terdokumentasi.
  const weightRows = weightItems.reduce<Array<(typeof weightItems)[number] & { rank: number }>>(
    (rows, item, index, all) => {
      const previous = all[index - 1];
      const rank = !previous || previous.weight - item.weight > WEIGHT_TIE_TOLERANCE
        ? index + 1
        : rows[index - 1].rank;
      rows.push({ ...item, rank });
      return rows;
    },
    [],
  );
  const weightTotal = weightRows.reduce((sum, row) => sum + row.weight, 0);
  const topThree = weightRows.slice(0, 3);

  const summary = <section aria-labelledby="bobot-aktif" className="mt-5 border border-line bg-surface p-4 sm:p-6">
    <div className="flex flex-wrap items-baseline justify-between gap-2">
      <div>
        <h2 id="bobot-aktif" className="headline">Bobot kriteria aktif</h2>
        <p className="mt-1 text-[12px] text-ink-soft">
          Tiga faktor paling berpengaruh:{" "}
          <strong className="text-ink">{topThree.map(({ kode, nama, weight }) => `${kode} ${nama} (${pct(weight)})`).join(" · ")}</strong>
        </p>
      </div>
      <span className="chip chip-neutral">
        {result.ahp.mode === "datar" ? "Model datar 8×8" : "Model hierarki 3 klaster"}
      </span>
    </div>

    <div className="table-scroll-wrap mt-4 overflow-x-auto border border-line" tabIndex={0} role="region" aria-label="Tabel bobot kriteria TOPSIS">
      <table className="result-table w-full min-w-[560px] text-left">
        <thead>
          <tr>
            <th scope="col" className="w-24">Peringkat</th>
            <th scope="col" className="w-16">Kode</th>
            <th scope="col">Kriteria</th>
            <th scope="col" className="text-right">Bobot</th>
            <th scope="col" className="text-right">Persentase</th>
          </tr>
        </thead>
        <tbody>
          {weightRows.map(({ kode, nama, weight, rank }) => (
            <tr key={kode}>
              <th scope="row" className="text-left">
                <span className="inline-flex items-center gap-1.5">
                  <span className="inline-flex h-5 w-5 items-center justify-center bg-ink text-[10px] font-semibold text-ground">{rank}</span>
                  {rank <= 3 && <span className="font-mono text-[10px] uppercase tracking-[0.06em] text-primary">utama</span>}
                </span>
              </th>
              <td className="font-mono font-semibold text-ink">{kode}</td>
              <td className="text-ink">{nama}</td>
              <td className="text-right font-semibold tabular-nums text-ink">{fmt(weight, 6)}</td>
              <td className="text-right tabular-nums text-ink">{pct(weight)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <th scope="row" colSpan={3} className="text-left">Total bobot C1–C8</th>
            <td className="text-right tabular-nums">{fmt(weightTotal, 6)}</td>
            <td className="text-right tabular-nums">{pct(weightTotal)}</td>
          </tr>
        </tfoot>
      </table>
    </div>
    <p className="table-scroll-hint text-[11px] text-ink-soft">Tabel dapat digeser ke samping.</p>
    <p className="mt-2 text-[11px] leading-relaxed text-ink-soft">
      Urutan hanya untuk tampilan; urutan matriks dan output engine tidak berubah. Seri diberi peringkat sama bila
      selisih bobot &lt; {fmt(WEIGHT_TIE_TOLERANCE, 6)}. C9 dan RAB adalah kendala perencanaan sehingga tidak masuk tabel ini.
    </p>
  </section>;

  if (!hierarchical || !currentQ) {
    const flat = result.ahp.flatResult;
    const flatMatrix = dataset.ahp_matrix_8x8 ?? [];
    const flatLabels = codes;
    return <div className="frame pb-14">
      <header className="border-b border-line pb-6 pt-8 sm:pt-10">
        <h1 className="display-2">Tentukan tingkat kepentingan</h1>
        <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-ink-soft">
          Bobot menentukan seberapa besar setiap faktor memengaruhi peringkat, bukan nilai risiko lokasi. Model Naskah UTS memakai perbandingan langsung 8×8 (28 pasangan).
        </p>
      </header>
      {summary}
      <section className="mt-5 space-y-4 border border-line bg-surface p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="headline">Konsistensi penilaian</h2>
          {flat && (
            <span className={`chip ${flat.isConsistent ? "chip-ok" : "chip-warn"}`}>
              CR = {fmt(flat.CR)} · {flat.isConsistent ? "Konsisten (< 0,10)" : "Perlu ditinjau (≥ 0,10)"}
            </span>
          )}
        </div>
        <p className="text-[12px] text-ink-soft">
          CR rendah menunjukkan konsistensi penilaian perbandingan berpasangan, bukan keakuratan kondisi lapangan.
        </p>
        {flat && flatMatrix.length > 0 ? (
          <AhpMatrixTrace
            matrix={flatMatrix}
            labels={flatLabels}
            solved={flat}
            itemLabel="Kriteria"
            title="Jejak AHP datar 8×8 (Naskah UTS)"
            description={`λmax = ${fmt(flat.lam)} · RI (n=8) = 1,41 · CR = ${fmt(flat.CR)}`}
          />
        ) : (
          <p className="border border-line bg-sunken p-3 text-[13px] text-ink-soft">
            Matriks 8×8 belum tersedia untuk dataset ini.
          </p>
        )}
      </section>
      <StepActions current="weights" backHref="/kriteria" backLabel="Data lokasi" nextStep="ranking" nextLabel="Lihat peringkat urgensi" />
    </div>;
  }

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

  const aggregatedSolved: AhpMatrixResult = {
    weights: clusters.map((cluster) => hierarchical.cluster.weights[cluster] ?? 0),
    lam: hierarchical.cluster.lam,
    CI: hierarchical.cluster.CI,
    CR: hierarchical.cluster.CR,
    isConsistent: hierarchical.cluster.isConsistent,
  };

  let displayedMatrix: number[][];
  let displayedSolved: AhpMatrixResult;
  if (activeTab === "Agregat") {
    displayedMatrix = hierarchical.cluster.matrix;
    displayedSolved = aggregatedSolved;
  } else {
    const kName = activeKelompok;
    const pairs = (dataset.pairwise || [])
      .filter((p) => p.kelompok === kName && p.level === "Klaster")
      .map((p) => ({ a: p.kriteria_a, b: p.kriteria_b, val: p.nilai_saaty_a_vs_b }));
    displayedMatrix = buildPairwiseMatrix(clusters, pairs);
    displayedSolved = solveAhpMatrix(displayedMatrix);
  }
  const randomIndex = RI[displayedMatrix.length] ?? 1.49;
  const inconsistentLocal = clusters.filter((cluster) => !hierarchical.local[cluster]?.isConsistent);

  return (
    <div className="frame pb-14">
      <header className="border-b border-line pb-6 pt-8 sm:pt-10">
        <h1 className="display-2">Tentukan tingkat kepentingan</h1>
        <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-ink-soft">
          Bobot menentukan seberapa besar setiap faktor memengaruhi peringkat, bukan nilai risiko lokasi. Gunakan bobot acuan untuk demo, atau sesuaikan penilaian di panel kanan.
        </p>
        {project && <p className="mt-2 text-sm text-ink-soft">
          Bobot berlaku untuk <strong>{project.name}</strong>. Setelah mengubahnya, hitung ulang di{" "}
          <Link href="/dashboard#data-survei" className="text-primary underline">data survei</Link>.
        </p>}
      </header>
      {summary}

      {!hierarchical.cluster.isConsistent && (
        <p role="alert" className="mt-4 border border-line bg-sunken p-3.5 text-[13px] text-danger">
          Penilaian klaster agregat belum konsisten (CR = {fmt(hierarchical.cluster.CR)} ≥ 0,10). Tinjau kembali perbandingan klaster sebelum memfinalkan peringkat.
        </p>
      )}
      {inconsistentLocal.length > 0 && (
        <p role="alert" className="mt-4 border border-line bg-sunken p-3.5 text-[13px] text-danger">
          Penilaian lokal belum konsisten pada {inconsistentLocal.join(", ")} (CR{" "}
          {inconsistentLocal.map((cluster) => `${cluster} = ${fmt(hierarchical.local[cluster]?.CR ?? 0)}`).join(" · ")}).
          Tinjau pasangan lokal di panel simulasi responden.
        </p>
      )}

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
            <table className="result-table w-full min-w-[420px] text-left">
              <thead>
                <tr>
                  <th>Klaster</th>
                  <th className="text-right">Risiko</th>
                  <th className="text-right">Paparan</th>
                  <th className="text-right">Spasial</th>
                  <th className="text-right">Bobot final</th>
                </tr>
              </thead>
              <tbody>
                {clusters.map((cluster, index) => (
                  <tr key={cluster}>
                    <th scope="row" className="font-semibold text-ink">
                      <span className="inline-flex items-center gap-2">
                        <span className="h-1.5 w-1.5" style={{ background: DATA_COLORS.ink }} aria-hidden="true" />
                        {cluster}
                      </span>
                    </th>
                    <td className="text-right text-ink">{fmt(displayedMatrix[index]?.[0] ?? 0, 3)}</td>
                    <td className="text-right text-ink">{fmt(displayedMatrix[index]?.[1] ?? 0, 3)}</td>
                    <td className="text-right text-ink">{fmt(displayedMatrix[index]?.[2] ?? 0, 3)}</td>
                    <td className="text-right font-semibold tabular-nums text-ink">{(displayedSolved.weights[index] * 100).toFixed(1).replace(".", ",")}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border border-line bg-sunken px-4 py-3 text-[12px]">
            <span className={displayedSolved.isConsistent ? "font-semibold text-ok" : "font-semibold text-danger"}>
              CR = {fmt(displayedSolved.CR)} · {displayedSolved.isConsistent ? "Konsisten" : "Perlu ditinjau"}
            </span>
            <span className="text-ink-soft">
              λmax = {fmt(displayedSolved.lam)} · CI = {fmt(displayedSolved.CI)} · RI(n=3) = {fmt(randomIndex, 2)}
            </span>
          </div>
          <p className="text-[11px] leading-relaxed text-ink-soft">
            CR membandingkan ketidakkonsistenan penilaian ini dengan penilaian acak pada ukuran yang sama.
            Nilai di bawah 0,10 berarti perbandingan cukup konsisten untuk dipakai menghitung bobot; makin kecil makin baik.
          </p>

          <AhpMatrixTrace
            matrix={displayedMatrix}
            labels={clusters}
            solved={displayedSolved}
            itemLabel="Klaster"
            title={activeTab === "Agregat" ? "Jejak AHP agregat klaster" : `Jejak simulasi responden ${activeTab}`}
            description={activeTab === "Agregat"
              ? "Matriks agregat geomean G1–G3 yang dipakai engine"
              : "Matriks responden ini hanya simulasi; bobot agregat tidak berubah"}
          />

          <section aria-labelledby="konsistensi-lokal" className="space-y-3 border-t border-line pt-5">
            <h2 id="konsistensi-lokal" className="headline text-ink">Konsistensi lokal tiap klaster</h2>
            <p className="text-[11px] leading-relaxed text-ink-soft">
              Bobot global adalah bobot klaster dikali bobot lokal. CR lokal di bawah berasal dari matriks
              agregat tiap klaster, bukan dari CR klaster. Workflow memblokir langkah bobot bila salah satunya ≥ 0,10.
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              {clusters.map((cluster) => {
                const local = hierarchical.local[cluster];
                if (!local) return null;
                const labels = local.items.map(criterionName);
                const localSolved: AhpMatrixResult = {
                  weights: local.items.map((code) => local.weights[code] ?? 0),
                  lam: local.lam,
                  CI: local.CI,
                  CR: local.CR,
                  isConsistent: local.isConsistent,
                };
                return (
                  <div key={cluster} className="border border-line bg-surface p-3">
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <h3 className="text-[13px] font-semibold text-ink">{cluster}</h3>
                      <span className={`chip ${local.isConsistent ? "chip-ok" : "chip-warn"}`}>
                        CR {fmt(local.CR)}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] tabular-nums text-ink-soft">
                      λmax {fmt(local.lam)} · CI {fmt(local.CI)} · RI(n={local.items.length}) {fmt(RI[local.items.length] ?? 1.49, 2)}
                    </p>
                    <ul className="mt-2 space-y-1 text-[12px]">
                      {local.items.map((code) => (
                        <li key={code} className="flex justify-between gap-3">
                          <span className="text-ink">{code} {criterionName(code)}</span>
                          <span className="shrink-0 tabular-nums text-ink-soft">{pct(local.weights[code] ?? 0)}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="mt-3">
                      <AhpMatrixTrace
                        matrix={local.matrix}
                        labels={labels}
                        solved={localSolved}
                        itemLabel="Kriteria"
                        title={`Jejak lokal ${cluster}`}
                        description={`λmax = ${fmt(local.lam)} · CI = ${fmt(local.CI)} · CR = ${fmt(local.CR)}`}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </section>

        {/* Kuesioner responden */}
        <section className="flex flex-col justify-between gap-5 border border-line bg-ground p-4 sm:p-6 lg:col-span-5">
          <div>
            <div className="mb-4 flex items-center justify-between gap-2 text-[11px]">
              <h2 className="headline text-ink">Simulasi responden</h2>
              <span className="text-ink-soft">Pasangan {wizardStep + 1} dari {questions.length} · {currentQ.scope}</span>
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

      <StepActions
        current="weights"
        backHref="/kriteria"
        backLabel="Data lokasi"
        nextStep="ranking"
        nextLabel="Lihat peringkat urgensi"
      />
    </div>
  );
}
