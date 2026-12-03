import type { TopsisTrace } from "../lib/engine/index";
import { fmt } from "../lib/format";

const STEPS = ["Matriks", "Normalisasi", "Terbobot", "Solusi ideal", "Jarak", "Preferensi"];

export function TopsisTraceDetails({
  trace,
  codes,
  labels,
  weights,
}: {
  trace: TopsisTrace;
  codes: string[];
  labels: Record<string, string>;
  weights: Record<string, number>;
}) {
  return (
    <details className="trace-panel mt-2.5">
      <summary className="trace-summary">
        <span className="trace-summary-icon" aria-hidden="true">TOPSIS</span>
        <span className="min-w-0 flex-1">
          <strong>Lihat jejak TOPSIS</strong>
          <span className="block text-[11px] font-normal text-ink-soft">
            Ringkasan skor {fmt(trace.closenessCoefficient)} · peringkat #{trace.rank}
          </span>
        </span>
        <span className="trace-summary-toggle">
          <span className="trace-open-label">Lihat jejak</span>
          <span className="trace-close-label">Tutup jejak</span>
        </span>
      </summary>
      <div className="trace-content">
        <p className="text-[13px] leading-relaxed text-ink-soft">
          Enam langkah dari nilai awal C1–C8 sampai skor kedekatan. C1–C8 diperlakukan sebagai benefit
          (semakin tinggi semakin mendesak); C9 dan biaya tidak masuk skor ini.
        </p>
        <ol className="trace-roadmap trace-roadmap-6" aria-label="Tahapan perhitungan TOPSIS">
          {STEPS.map((step, index) => (
            <li key={step}><span>{String(index + 1).padStart(2, "0")}</span>{step}</li>
          ))}
        </ol>

        <section className="trace-step">
          <div className="trace-step-heading">
            <span className="trace-step-number">1</span>
            <div>
              <h3>Matriks keputusan</h3>
              <p>Nilai asli setiap kriteria untuk alternatif ini.</p>
            </div>
          </div>
          <div className="overflow-x-auto border border-line" tabIndex={0} role="region" aria-label="Tabel matriks keputusan TOPSIS">
            <table className="result-table w-full min-w-[520px] text-left">
              <thead>
                <tr>
                  <th scope="col">Kriteria</th>
                  <th scope="col" className="text-right">Bobot</th>
                  <th scope="col" className="text-right">Nilai awal</th>
                </tr>
              </thead>
              <tbody>
                {codes.map((code, index) => (
                  <tr key={code}>
                    <th scope="row" className="font-semibold text-ink">
                      {code} <span className="font-normal text-ink-soft">· {labels[code] ?? ""}</span>
                    </th>
                    <td className="text-right text-ink-soft">{fmt(weights[code] ?? 0, 5)}</td>
                    <td className="text-right text-ink">{fmt(trace.source[index] ?? 0, 2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="trace-step">
          <div className="trace-step-heading">
            <span className="trace-step-number">2</span>
            <div>
              <h3>Normalisasi vektor (R)</h3>
              <p>Setiap nilai dibagi panjang vektor kolomnya: r<sub>ij</sub> = x<sub>ij</sub> ÷ √Σx<sub>ij</sub>².</p>
            </div>
          </div>
          <div className="overflow-x-auto border border-line" tabIndex={0} role="region" aria-label="Tabel normalisasi TOPSIS">
            <table className="result-table w-full min-w-[420px] text-left">
              <thead>
                <tr><th scope="col">Kriteria</th><th scope="col" className="text-right">Normalisasi (R)</th></tr>
              </thead>
              <tbody>
                {codes.map((code, index) => (
                  <tr key={code}>
                    <th scope="row" className="font-semibold text-ink" title={labels[code]}>
                      {code}<span className="sr-only">: {labels[code]}</span>
                    </th>
                    <td className="text-right text-ink">{fmt(trace.normalized[index] ?? 0, 5)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="trace-step">
          <div className="trace-step-heading">
            <span className="trace-step-number">3</span>
            <div>
              <h3>Matriks terbobot (V)</h3>
              <p>Normalisasi dikalikan bobot kriteria: v<sub>ij</sub> = w<sub>j</sub> × r<sub>ij</sub>.</p>
            </div>
          </div>
          <div className="overflow-x-auto border border-line" tabIndex={0} role="region" aria-label="Tabel matriks terbobot TOPSIS">
            <table className="result-table w-full min-w-[420px] text-left">
              <thead>
                <tr><th scope="col">Kriteria</th><th scope="col" className="text-right">Terbobot (V)</th></tr>
              </thead>
              <tbody>
                {codes.map((code, index) => (
                  <tr key={code}>
                    <th scope="row" className="font-semibold text-ink" title={labels[code]}>
                      {code}<span className="sr-only">: {labels[code]}</span>
                    </th>
                    <td className="text-right text-ink">{fmt(trace.weighted[index] ?? 0, 5)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="trace-step">
          <div className="trace-step-heading">
            <span className="trace-step-number">4</span>
            <div>
              <h3>Solusi ideal positif dan negatif</h3>
              <p>Karena semua kriteria benefit, A⁺ adalah nilai terbobot terbesar per kolom dan A⁻ yang terkecil.</p>
            </div>
          </div>
          <div className="overflow-x-auto border border-line" tabIndex={0} role="region" aria-label="Tabel solusi ideal TOPSIS">
            <table className="result-table w-full min-w-[520px] text-left">
              <thead>
                <tr>
                  <th scope="col">Kriteria</th>
                  <th scope="col" className="text-right">A⁺ (ideal positif)</th>
                  <th scope="col" className="text-right">A⁻ (ideal negatif)</th>
                </tr>
              </thead>
              <tbody>
                {codes.map((code, index) => (
                  <tr key={code}>
                    <th scope="row" className="font-semibold text-ink" title={labels[code]}>
                      {code}<span className="sr-only">: {labels[code]}</span>
                    </th>
                    <td className="text-right text-ink">{fmt(trace.idealPositive[index] ?? 0, 5)}</td>
                    <td className="text-right text-ink">{fmt(trace.idealNegative[index] ?? 0, 5)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="trace-step">
          <div className="trace-step-heading">
            <span className="trace-step-number">5</span>
            <div>
              <h3>Jarak ke solusi ideal</h3>
              <p>D⁺ dan D⁻ adalah jarak Euclidean terbobot dari alternatif ini ke A⁺ dan A⁻.</p>
            </div>
          </div>
          <dl className="grid grid-cols-2 gap-px border border-line bg-line">
            <div className="bg-ground p-3">
              <dt className="text-[11px] uppercase tracking-[0.06em] text-ink-soft">Jarak ideal + (D⁺)</dt>
              <dd className="mt-1 font-mono text-[15px] font-semibold tabular-nums text-ink">{fmt(trace.distancePositive, 6)}</dd>
            </div>
            <div className="bg-ground p-3">
              <dt className="text-[11px] uppercase tracking-[0.06em] text-ink-soft">Jarak ideal − (D⁻)</dt>
              <dd className="mt-1 font-mono text-[15px] font-semibold tabular-nums text-ink">{fmt(trace.distanceNegative, 6)}</dd>
            </div>
          </dl>
        </section>

        <section className="trace-step">
          <div className="trace-step-heading">
            <span className="trace-step-number">6</span>
            <div>
              <h3>Skor preferensi (CC)</h3>
              <p>CC = D⁻ ÷ (D⁺ + D⁻). Nilai 0–1; makin dekat 1, makin dekat ke solusi ideal.</p>
            </div>
          </div>
          <dl className="grid grid-cols-2 gap-px border border-line bg-line">
            <div className="bg-ground p-3">
              <dt className="text-[11px] uppercase tracking-[0.06em] text-ink-soft">Skor CC</dt>
              <dd className="mt-1 font-mono text-[15px] font-semibold tabular-nums text-primary">{fmt(trace.closenessCoefficient, 6)}</dd>
            </div>
            <div className="bg-ground p-3">
              <dt className="text-[11px] uppercase tracking-[0.06em] text-ink-soft">Peringkat</dt>
              <dd className="mt-1 font-mono text-[15px] font-semibold tabular-nums text-ink">#{trace.rank}</dd>
            </div>
          </dl>
        </section>
      </div>
    </details>
  );
}
