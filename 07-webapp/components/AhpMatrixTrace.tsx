import type { AhpMatrixResult } from "../lib/engine/index";
import { RI } from "../lib/engine/ahp";
import { fmt } from "../lib/format";

const STEPS = ["Matriks", "Normalisasi", "Bobot", "Konsistensi"];

/**
 * Jejak perhitungan AHP untuk satu matriks.
 *
 * Semua angka final (bobot, λmax, CI, CR) berasal dari `solved`, yaitu keluaran
 * engine yang sama dengan yang diteruskan ke TOPSIS. Rata-rata baris matriks
 * ternormalisasi ditampilkan terpisah sebagai aproksimasi pembanding, bukan
 * sebagai bobot final.
 */
export function AhpMatrixTrace({
  matrix,
  labels,
  solved,
  itemLabel,
  title,
  description,
}: {
  matrix: number[][];
  labels: string[];
  solved: AhpMatrixResult;
  itemLabel: string;
  title: string;
  description: string;
}) {
  const n = matrix.length;
  const columnSums = matrix[0]?.map((_, column) => matrix.reduce((sum, row) => sum + (row[column] ?? 0), 0)) ?? [];
  const normalized = matrix.map((row) => row.map((value, column) => {
    const sum = columnSums[column] ?? 0;
    return sum > 0 ? value / sum : 0;
  }));
  const rowAverages = normalized.map((row) => row.reduce((sum, value) => sum + value, 0) / Math.max(1, n));
  const weightedSums = matrix.map((row) => row.reduce((sum, value, column) => sum + value * (solved.weights[column] ?? 0), 0));
  const lambdaRows = weightedSums.map((sum, index) => (solved.weights[index] > 0 ? sum / solved.weights[index] : 0));
  const weightSum = solved.weights.reduce((sum, weight) => sum + weight, 0);
  const maxApproximationGap = Math.max(...rowAverages.map((value, index) => Math.abs(value - (solved.weights[index] ?? 0))));
  const randomIndex = RI[n] ?? 1.49;

  return (
    <details className="trace-panel">
      <summary className="trace-summary">
        <span className="trace-summary-icon" aria-hidden="true">AHP</span>
        <span className="min-w-0 flex-1">
          <strong>{title}</strong>
          <span className="block text-[11px] font-normal text-ink-soft">{description}</span>
        </span>
        <span className="trace-summary-toggle">
          <span className="trace-open-label">Lihat jejak</span>
          <span className="trace-close-label">Tutup jejak</span>
        </span>
      </summary>
      <div className="trace-content">
        <p className="border-l-2 border-accent bg-primary-soft p-3 text-[12px] leading-relaxed text-ink">
          Bobot final memakai <strong>principal eigenvector</strong> (power iteration). Rata-rata baris matriks
          ternormalisasi hanya <strong>aproksimasi</strong> pembanding; selisihnya ditampilkan agar tidak dikira
          bobot final. Semua nilai λmax, CI, dan CR di bawah berasal dari keluaran engine yang sama.
        </p>
        <ol className="trace-roadmap" aria-label="Tahapan perhitungan AHP">
          {STEPS.map((step, index) => (
            <li key={step}><span>{String(index + 1).padStart(2, "0")}</span>{step}</li>
          ))}
        </ol>

        <section className="trace-step">
          <div className="trace-step-heading">
            <span className="trace-step-number">1</span>
            <div>
              <h3>Matriks perbandingan berpasangan</h3>
              <p>a<sub>ij</sub> menyatakan seberapa penting {itemLabel} baris dibanding kolom. Kebalikannya 1/a<sub>ij</sub>.</p>
            </div>
          </div>
          <div className="overflow-x-auto border border-line" tabIndex={0} role="region" aria-label="Tabel matriks AHP">
            <table className="result-table w-full min-w-[480px] text-left">
              <thead>
                <tr>
                  <th scope="col">{itemLabel}</th>
                  {labels.map((label) => <th key={label} scope="col" className="text-right">{label}</th>)}
                </tr>
              </thead>
              <tbody>
                {matrix.map((row, index) => (
                  <tr key={labels[index]}>
                    <th scope="row" className="font-semibold text-ink">{labels[index]}</th>
                    {row.map((value, column) => (
                      <td key={labels[column]} className="text-right text-ink">{fmt(value, 4)}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <th scope="row">Jumlah kolom</th>
                  {columnSums.map((sum, index) => <td key={index} className="text-right">{fmt(sum, 4)}</td>)}
                </tr>
              </tfoot>
            </table>
          </div>
        </section>

        <section className="trace-step">
          <div className="trace-step-heading">
            <span className="trace-step-number">2</span>
            <div>
              <h3>Normalisasi kolom dan aproksimasi rata-rata baris</h3>
              <p>Setiap sel dibagi jumlah kolomnya. Kolom “Rata-rata baris” adalah aproksimasi; bobot final ada di langkah 3.</p>
            </div>
          </div>
          <div className="overflow-x-auto border border-line" tabIndex={0} role="region" aria-label="Tabel normalisasi AHP">
            <table className="result-table w-full min-w-[560px] text-left">
              <thead>
                <tr>
                  <th scope="col">Baris</th>
                  {labels.map((label) => <th key={label} scope="col" className="text-right">{label}</th>)}
                  <th scope="col" className="text-right">Rata-rata baris<br /><span className="font-normal normal-case tracking-normal">(aproksimasi)</span></th>
                </tr>
              </thead>
              <tbody>
                {normalized.map((row, index) => (
                  <tr key={labels[index]}>
                    <th scope="row" className="font-semibold text-ink">{labels[index]}</th>
                    {row.map((value, column) => <td key={column} className="text-right text-ink-soft">{fmt(value, 5)}</td>)}
                    <td className="text-right text-ink">{fmt(rowAverages[index], 5)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <th scope="row">Jumlah</th>
                  {columnSums.map((_, column) => (
                    <td key={column} className="text-right">{fmt(normalized.reduce((sum, row) => sum + row[column], 0), 4)}</td>
                  ))}
                  <td className="text-right">{fmt(1, 4)}</td>
                </tr>
              </tfoot>
            </table>
          </div>
          <p className="text-[11px] text-ink-soft">
            Selisih terbesar aproksimasi terhadap eigenvector: <strong className="tnum text-ink">{fmt(maxApproximationGap, 5)}</strong>.
            Angka ini wajar; jangan memakai kolom aproksimasi sebagai bobot final.
          </p>
        </section>

        <section className="trace-step">
          <div className="trace-step-heading">
            <span className="trace-step-number">3</span>
            <div>
              <h3>Bobot prioritas final (principal eigenvector)</h3>
              <p>Vektor eigen utama dihitung dengan power iteration. Nilai inilah yang diteruskan ke TOPSIS berdasarkan kode {itemLabel.toLowerCase()}.</p>
            </div>
          </div>
          <div className="overflow-x-auto border border-line" tabIndex={0} role="region" aria-label="Tabel bobot eigenvector AHP">
            <table className="result-table w-full min-w-[520px] text-left">
              <thead>
                <tr>
                  <th scope="col">{itemLabel}</th>
                  <th scope="col" className="text-right">Aproksimasi rata-rata baris</th>
                  <th scope="col" className="text-right">Bobot final (eigenvector)</th>
                  <th scope="col" className="text-right">Persentase</th>
                </tr>
              </thead>
              <tbody>
                {labels.map((label, index) => (
                  <tr key={label}>
                    <th scope="row" className="font-semibold text-ink">{label}</th>
                    <td className="text-right text-ink-soft">{fmt(rowAverages[index], 5)}</td>
                    <td className="text-right font-semibold text-ink">{fmt(solved.weights[index] ?? 0, 6)}</td>
                    <td className="text-right text-ink">{(solved.weights[index] * 100).toFixed(2).replace(".", ",")}%</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <th scope="row" colSpan={2}>Total bobot</th>
                  <td className="text-right">{fmt(weightSum, 6)}</td>
                  <td className="text-right">{(weightSum * 100).toFixed(2).replace(".", ",")}%</td>
                </tr>
              </tfoot>
            </table>
          </div>
          <p className="text-[11px] text-ink-soft">
            Total bobot {fmt(weightSum, 6)} (mendekati 1). Presisi internal penuh; pembulatan hanya pada tampilan.
          </p>
        </section>

        <section className="trace-step">
          <div className="trace-step-heading">
            <span className="trace-step-number">4</span>
            <div>
              <h3>Uji konsistensi</h3>
              <p>λmax = rata-rata (matriks × bobot)<sub>i</sub> ÷ bobot<sub>i</sub>. CI = (λmax − n) ÷ (n − 1); CR = CI ÷ RI.</p>
            </div>
          </div>
          <div className="overflow-x-auto border border-line" tabIndex={0} role="region" aria-label="Tabel konsistensi AHP">
            <table className="result-table w-full min-w-[420px] text-left">
              <thead>
                <tr>
                  <th scope="col">{itemLabel}</th>
                  <th scope="col" className="text-right">Matriks × bobot</th>
                  <th scope="col" className="text-right">÷ bobot</th>
                </tr>
              </thead>
              <tbody>
                {labels.map((label, index) => (
                  <tr key={label}>
                    <th scope="row" className="font-semibold text-ink">{label}</th>
                    <td className="text-right text-ink">{fmt(weightedSums[index], 6)}</td>
                    <td className="text-right text-ink">{fmt(lambdaRows[index], 6)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <dl className="grid grid-cols-2 gap-px border border-line bg-line sm:grid-cols-4">
            <div className="bg-ground p-3">
              <dt className="text-[10px] uppercase tracking-[0.06em] text-ink-soft">λmax</dt>
              <dd className="mt-1 font-mono text-[15px] font-semibold tabular-nums text-ink">{fmt(solved.lam, 6)}</dd>
            </div>
            <div className="bg-ground p-3">
              <dt className="text-[10px] uppercase tracking-[0.06em] text-ink-soft">CI</dt>
              <dd className="mt-1 font-mono text-[15px] font-semibold tabular-nums text-ink">{fmt(solved.CI, 6)}</dd>
            </div>
            <div className="bg-ground p-3">
              <dt className="text-[10px] uppercase tracking-[0.06em] text-ink-soft">RI · n={n}</dt>
              <dd className="mt-1 font-mono text-[15px] font-semibold tabular-nums text-ink">{fmt(randomIndex, 2)}</dd>
            </div>
            <div className="bg-ground p-3">
              <dt className="text-[10px] uppercase tracking-[0.06em] text-ink-soft">CR</dt>
              <dd className="mt-1 font-mono text-[15px] font-semibold tabular-nums text-ink">{fmt(solved.CR, 6)}</dd>
            </div>
          </dl>
          <p className={`p-3 text-[12px] font-medium ${solved.isConsistent ? "bg-primary-soft text-ink" : "bg-sunken text-danger"}`}>
            {solved.isConsistent
              ? `CR ${fmt(solved.CR)} < 0,10: penilaian cukup konsisten untuk dipakai.`
              : `CR ${fmt(solved.CR)} ≥ 0,10: tinjau kembali pasangan yang paling tidak konsisten.`}
          </p>
          <p className="text-[11px] text-ink-soft">
            RI mengikuti ukuran matriks (n={n}). Matriks n=1 dan n=2 ditangani khusus oleh engine dan selalu dianggap konsisten.
          </p>
        </section>
      </div>
    </details>
  );
}
