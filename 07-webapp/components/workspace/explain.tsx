'use client';
import { useState, useMemo, type ReactNode } from 'react';
import katex from 'katex';
import { formulas, glossary, precision, numericExpression, alternativeTrace, eligibleChoices, compareCombinations } from '@/lib/explain';
import { readiness, topsis, sensitivity, type Scenario } from '@/lib/analysis';
import { perturb, optimize } from '@/lib/decision';
import { rupiah } from '@/lib/workspace-demo';
import { Dialog } from './dialog';
export function Formula({ tex }: {
  tex: string;
}) {
  return <div
    className="math34"
    tabIndex={0}
    aria-label="Rumus matematika, dapat digulir horizontal"
    dangerouslySetInnerHTML={{
      __html: katex.renderToString(tex, {
        displayMode: true,
        output: 'htmlAndMathml',
        throwOnError: false,
        trust: false,
        strict: 'ignore'
      })
    }}
  />;
}
export function Substitution({ value }: {
  value: string;
}) {
  const tex = numericExpression(value);
  return tex ? <Formula tex={tex} /> : <p className="math34 text-sub34">
    {value}
  </p>;
}
export function Variables({ group }: {
  group: keyof typeof glossary;
}) {
  return <details className="variables34">
    <summary>Arti simbol dan variabel</summary>
    <dl>
      {glossary[group].map(([symbol, meaning]) => <div key={symbol}>
        <dt>
          {symbol}
        </dt>
        <dd>
          {meaning}
        </dd>
      </div>)}
    </dl>
  </details>;
}
export function MethodTabs({ mode, setMode, stage, setStage, stages }: {
  mode: 'summary' | 'calculation';
  setMode: (v: 'summary' | 'calculation') => void;
  stage: number;
  setStage: (v: number) => void;
  stages: string[];
}) {
  return <section className="method-tabs34" aria-label="Tampilan analisis">
    <div className="view-toggle34">
      <button
        type="button"
        aria-pressed={mode === 'summary'}
        onClick={() => setMode('summary')}
      >Ringkasan hasil</button>
      <button
        type="button"
        aria-pressed={mode === 'calculation'}
        onClick={() => setMode('calculation')}
      >Detail perhitungan</button>
    </div>
    {mode === 'calculation' && <>
      <nav className="stage-nav34" aria-label="Tahapan perhitungan">
        {stages.map((name, i) => <button
          type="button"
          key={name}
          aria-current={stage === i ? 'step' : undefined}
          onClick={() => setStage(i)}
        >
          <span className="mono">
            {String(i + 1).padStart(2, '0')}
          </span> {name}
        </button>)}
      </nav>
      <div className="stage-progress34">
        <span>Tahap {stage + 1} dari {stages.length}
        </span>
        <div className="ws-actions">
          <button
            className="ws-button ws-outline"
            disabled={stage === 0}
            onClick={() => setStage(stage - 1)}
          >← Sebelumnya</button>
          <button
            className="ws-button primary21"
            disabled={stage === stages.length - 1}
            onClick={() => setStage(stage + 1)}
          >Berikutnya →</button>
        </div>
      </div>
    </>}
  </section>;
}
export function Stage({ show, children }: {
  show: boolean;
  children: ReactNode;
}) {
  return show ? <div className="stage34">
    {children}
  </div> : null;
}
// Progressive disclosure: only secondary technical material is collapsed.
export function DetailPanel({ title, description, children }: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return <details className="detail-panel35">
    <summary>
      <span className="detail-heading342">
        <strong>
          {title}
        </strong>
        <small>
          {description}
        </small>
      </span>
      <span className="detail-toggle35" aria-hidden="true" />
    </summary>
    <div className="detail-content35">
      {children}
    </div>
  </details>;
}
export function IterationInsight({ sum, error, index, total }: {
  sum: number;
  error: number;
  index: number;
  total: number;
}) {
  const converged = error < 1e-12;
  return <aside className="iteration-insight35" aria-label="Ringkasan iterasi">
    <div className="iteration-head35">
      <strong>Iterasi {index + 1} / {total}
      </strong>
      <span className={converged ? 'iteration-ok35' : 'iteration-progress35'}>
        {converged ? '✓ Toleransi terpenuhi' : 'Belum mencapai toleransi'}
      </span>
    </div>
    <div className="iteration-values35">
      <div>
        <small>Jumlah produk (Σu)</small>
        <strong className="mono">
          {sum.toFixed(6)}
        </strong>
      </div>
      <div>
        <small>Perubahan maksimum</small>
        <strong className="mono">
          {error.toExponential(3)}
        </strong>
      </div>
    </div>
    <p>
      {converged ? 'Bobot telah stabil pada toleransi 10⁻¹².' : 'Iterasi berikutnya diperlukan sampai perubahan maksimum di bawah 10⁻¹².'} Konvergensi berbeda dari uji konsistensi CR.</p>
    <details className="variables34">
      <summary>Presisi angka dan arti indikator</summary>
      <p>Σu adalah pembagi normalisasi bobot baru. Perubahan maksimum adalah selisih absolut terbesar antara bobot lama dan baru.</p>
      <dl>
        <div>
          <dt>Σu</dt>
          <dd className="mono">
            {precision(sum)}
          </dd>
        </div>
        <div>
          <dt>Galat maksimum</dt>
          <dd className="mono">
            {precision(error)}
          </dd>
        </div>
      </dl>
      <p>Angka dibulatkan hanya untuk tampilan; mesin tidak berubah.</p>
    </details>
  </aside>;
}
const f = precision;
export function AhpSummary({ s, onEdit }: {
  s: Scenario;
  onEdit: () => void;
}) {
  const a = readiness(s).a;
  const lead = a ? Math.max(...a.weights) : 0;
  const winners = a ? s.criteria.filter((_, i) => Math.abs(a.weights[i] - lead) < 1e-10).map(c => c.id) : [];
  return <section className="ws-card explain-summary34">
    <h2>Makna hasil pembobotan.</h2>
    {a ? <>
      <p>
        {winners.join(', ')} {winners.length > 1 ? 'memiliki bobot tertinggi bersama' : 'memiliki bobot tertinggi'} ({(lead * 100).toFixed(2)}%). {a.consistent ? 'CR memenuhi batas 10%; bobot siap digunakan untuk TOPSIS jika data alternatif lengkap.' : 'CR melebihi ambang 10%; revisi penilaian sebelum TOPSIS.'}
      </p>
      <p>CR mengukur konsistensi internal, bukan kebenaran penilaian ahli.</p>
    </> : <p>Bobot belum tersedia. Lengkapi seluruh penilaian berpasangan.</p>}
    <button className="ws-button primary21" onClick={onEdit}>Buka penilaian AHP →</button>
    <Variables group="ahp" />
  </section>;
}
export function IdealConcept({ s }: {
  s: Scenario;
}) {
  const t = topsis(s);
  const [id, setId] = useState('');
  if (!t)
    return null;
  const a = t.rows.find(x => x.id === id) ?? t.rows[0];
  return <section className="ws-card">
    <div className="ws-card-heading">
      <h2>Memahami jarak ideal.</h2>
      <p>Semakin kecil D+ dan semakin besar D−, semakin tinggi skor relatif. Diagram menunjukkan skala CC, bukan proyeksi geometris ruang multikriteria.</p>
    </div>
    <label className="explorer-select34">Alternatif <select value={a.id} onChange={e => setId(e.target.value)}>
      {t.rows.map(x => <option key={x.id} value={x.id}>
        {x.id} · {x.name}
      </option>)}
    </select>
    </label>
    <div
      className="ideal-scale34"
      role="img"
      aria-label={`Skor ${a.id} ${f(a.score)} pada skala 0 hingga 1`}
    >
      <div className="ideal-track34">
        <span style={{ left: `${a.score * 100}%` }}>
          <strong>
            {a.id}
          </strong>
        </span>
      </div>
      <div className="ideal-label34">
        <span>0 · Ideal negatif</span>
        <span>1 · Ideal positif</span>
      </div>
    </div>
    <div className="explain-kpis34">
      <div>
        <small>Jarak positif D+</small>
        <strong className="mono">
          {a.positive.toFixed(6)}
        </strong>
      </div>
      <div>
        <small>Jarak negatif D−</small>
        <strong className="mono">
          {a.negative.toFixed(6)}
        </strong>
      </div>
      <div>
        <small>Skor CC</small>
        <strong className="mono">
          {a.score.toFixed(6)}
        </strong>
      </div>
    </div>
    <Formula tex={a.positive + a.negative === 0 ? String.raw`CC_i=0.5\quad\text{(seri; kedua jarak nol)}` : `CC_i=\\frac{${f(a.negative)}}{${f(a.positive)}+${f(a.negative)}}\\approx${f(a.score)}`} />
    <p className="ws-help">
      {!t.discriminating ? 'Tidak ada variasi yang membedakan alternatif; 0,5 merupakan konvensi seri.' : `Peringkat ${a.rank} dari ${t.rows.length} alternatif. Skor bukan peluang terjadinya kriminalitas.`}
    </p>
    <Variables group="topsis" />
  </section>;
}
export function AlternativeExplorer({ s }: {
  s: Scenario;
}) {
  const [id, setId] = useState(''), [criterion, setCriterion] = useState(''), [open, setOpen] = useState(false);
  const chosen = s.locations.find(x => x.id === id) ?? s.locations[0], c = s.criteria.find(x => x.id === criterion) ?? s.criteria[0];
  if (!chosen || !c)
    return null;
  const tr = alternativeTrace(s, chosen.id, c.id);
  if (!tr)
    return null;
  const rows = [['Nilai mentah', String.raw`x_{ij}`, `${f(tr.raw)}`, tr.raw], ['Norma kolom', formulas.denominator, `\\sqrt{${tr.column.map(v => `(${f(v)})^2`).join('+')}}`, tr.denom], ['Normalisasi', formulas.norm, tr.denom === 0 ? '0\\quad(\\text{kolom nol})' : `\\frac{${f(tr.raw)}}{${f(tr.denom)}}`, tr.normalized], ['Nilai terbobot', formulas.weighted, `${f(tr.normalized)}\\times${f(tr.weight)}`, tr.weighted]] as const;
  return <section className="ws-card">
    <div className="ws-card-heading">
      <h2>Calculation explorer.</h2>
      <p>Telusuri satu nilai dari data mentah hingga skor akhir seluruh kriteria.</p>
    </div>
    <div className="explorer-controls34">
      <label>Alternatif<select value={chosen.id} onChange={e => setId(e.target.value)}>
        {s.locations.map(a => <option key={a.id} value={a.id}>
          {a.id} · {a.name}
        </option>)}
      </select>
      </label>
      <label>Kriteria<select value={c.id} onChange={e => setCriterion(e.target.value)}>
        {s.criteria.map(a => <option key={a.id} value={a.id}>
          {a.id} · {a.name}
        </option>)}
      </select>
      </label>
    </div>
    <div className="explain-kpis34">
      <div>
        <small>Input ({c.unit || 'nilai'})</small>
        <strong>
          {f(tr.raw)}
        </strong>
      </div>
      <div>
        <small>Bobot AHP</small>
        <strong>
          {(tr.weight * 100).toFixed(2)}%</strong>
      </div>
      <div>
        <small>Skor akhir {chosen.id}
        </small>
        <strong>
          {tr.row.score.toFixed(4)}
        </strong>
      </div>
    </div>
    <button className="ws-button primary21" onClick={() => setOpen(true)}>Telusuri perhitungan →</button>
    {open && <Dialog
      title={`${chosen.id} / ${c.id} · Jejak lengkap`}
      sub="Substitusi dari snapshot aktif; angka tampilan dibulatkan."
      onClose={() => setOpen(false)}
    >
      {rows.map(([name, formula, sub, result], i) => <section className="trace-block" key={name}>
        <p className="kicker">
          {String(i + 1).padStart(2, '0')} / {name}
        </p>
        <Formula tex={formula} />
        <Formula tex={sub} />
        <strong className="mono">≈ {f(result)}
        </strong>
      </section>)}
      <h3>Kontribusi semua kriteria terhadap jarak ideal</h3>
      <div className="ws-table-scroll" tabIndex={0} aria-label="Tabel dapat digulir">
        <table className="ws-table">
          <thead>
            <tr>
              <th>Kriteria</th>
              <th>(v − A+)²</th>
              <th>(v − A−)²</th>
            </tr>
          </thead>
          <tbody>
            {tr.contributions.map(x => <tr key={x.id}>
              <th>
                {x.id}
              </th>
              <td className="mono">
                {f(x.positive)}
              </td>
              <td className="mono">
                {f(x.negative)}
              </td>
            </tr>)}
          </tbody>
        </table>
      </div>
      {(['positive', 'negative'] as const).map((k, i) => <div key={k}>
        <Formula tex={`D_i^{${i === 0 ? '+' : '-'}}=\\sqrt{${tr.contributions.map(x => f(x[k])).join('+')}}\\approx${f(tr.row[k])}`} />
      </div>)}
      <Formula tex={tr.row.positive + tr.row.negative === 0 ? String.raw`CC_i=0.5\quad\text{(seri)}` : `CC_i=\\frac{${f(tr.row.negative)}}{${f(tr.row.positive)}+${f(tr.row.negative)}}\\approx${f(tr.row.score)}`} />
      <section className="focal31">
        <p className="kicker">Hasil seluruh kriteria</p>
        <h2 className="mono">
          {tr.row.score.toFixed(6)}
        </h2>
        <p>Peringkat {tr.row.rank} · bukan hasil satu kriteria saja.</p>
      </section>
      <Variables group="topsis" />
    </Dialog>}
  </section>;
}
export function SensitivityVisual({ s, range }: {
  s: Scenario;
  range: number;
}) {
  const r = useMemo(() => sensitivity(s, [-range / 100, range / 100]), [s, range]), a = readiness(s).a;
  const [index, setIndex] = useState(0);
  if (!r || !a)
    return null;
  const sc = r.cases[Math.min(index, Math.max(0, r.cases.length - 1))];
  const changed = sc ? perturb(a.weights, s.criteria.findIndex(c => c.id === sc.criterion), sc.delta) : null;
  const maxRank = r.base.rows.length;
  return <section className="ws-card">
    <div className="ws-card-heading">
      <h2>Perubahan ranking.</h2>
      <p>Sel hijau berarti posisi naik, kuning turun, abu-abu tetap. Angka menunjukkan selisih posisi dari baseline.</p>
    </div>
    <div className="ws-table-scroll" tabIndex={0} aria-label="Tabel dapat digulir">
      <table className="ws-table heat34">
        <thead>
          <tr>
            <th>Alternatif / awal</th>
            {r.cases.map((c, i) => <th key={i}>
              <button className="heat-select34" aria-pressed={index === i} onClick={() => setIndex(i)}>
                {c.criterion}
                <br />
                {c.delta > 0 ? '+' : ''}
                {Math.round(c.delta * 100)}%</button>
            </th>)}
          </tr>
        </thead>
        <tbody>
          {r.base.rows.map(b => <tr key={b.id}>
            <th>
              {b.id} / {b.rank}
            </th>
            {r.cases.map((c, i) => {
              const v = c.rows.find(x => x.id === b.id)!.rank, d = b.rank - v;
              return <td key={i} className={d > 0 ? 'rank-up34' : d < 0 ? 'rank-down34' : 'rank-same34'}>
                <button
                  className="heat-select34 mono"
                  title={`Peringkat ${b.rank} menjadi ${v}`}
                  onClick={() => setIndex(i)}
                >
                  {d > 0 ? '+' : ''}
                  {d}
                </button>
              </td>;
            })}
          </tr>)}
        </tbody>
      </table>
    </div>
    {sc && <>
      <h3>Bandingkan baseline dengan {sc.criterion} {sc.delta > 0 ? '+' : ''}
        {Math.round(sc.delta * 100)}%</h3>
      <div className="rank-chart34">
        <div className="rank-axis34">
          <span>1 · Teratas</span>
          <span>
            {maxRank} · Terbawah</span>
        </div>
        {r.base.rows.map(b => {
          const n = sc.rows.find(x => x.id === b.id)!.rank;
          const x = (k: number) => (k - 1) / Math.max(1, maxRank - 1) * 100;
          return <div className="rank-chart-row34" key={b.id}>
            <span className="mono">
              {b.id}
            </span>
            <div className="rank-lane34">
              <i className="rank-line34" style={{ left: `${Math.min(x(b.rank), x(n))}%`, width: `${Math.abs(x(b.rank) - x(n))}%` }} />
              <i className="rank-base34" style={{ left: `${x(b.rank)}%` }} />
              <i className="rank-new34" style={{ left: `${x(n)}%` }} />
            </div>
            <span className="mono">
              {b.rank} → {n}
            </span>
          </div>;
        })}
        <p className="ws-help">○ Baseline · ● Setelah perturbasi</p>
      </div>
      <Formula tex={formulas.sensitivity} />
      {changed && <div className="ws-table-scroll" tabIndex={0} aria-label="Tabel dapat digulir">
        <table className="ws-table">
          <thead>
            <tr>
              <th>Kriteria</th>
              <th>Bobot awal</th>
              <th>Bobot baru</th>
            </tr>
          </thead>
          <tbody>
            {s.criteria.map((c, j) => <tr key={c.id} className={c.id === sc.criterion ? 'summary-row31' : undefined}>
              <th>
                {c.id}
              </th>
              <td>
                {f(a.weights[j])}
              </td>
              <td>
                {f(changed[j])}
              </td>
            </tr>)}
          </tbody>
        </table>
      </div>}
      <p>
        {sc.firstStable ? 'Himpunan peringkat pertama tetap.' : 'Himpunan peringkat pertama berubah.'} {sc.orderStable ? 'Seluruh ranking tetap.' : 'Sebagian ranking berubah.'}
      </p>
    </>}
    <Variables group="sensitivity" />
  </section>;
}
export function BudgetComparison({ s, budgets }: {
  s: Scenario;
  budgets: number[];
}) {
  const [phase, setPhase] = useState(0);
  const comparison = useMemo(() => {
    const t = topsis(s);
    if (!t?.discriminating)
      return null;
    try {
      let items = eligibleChoices(s);
      const idx = Math.min(phase, budgets.length - 1);
      for (let i = 0; i < idx; i++) {
        const chosen = optimize(items, budgets[i], s.strategy ?? 'optimal');
        items = items.filter(a => !chosen.ids.includes(a.id));
      }
      return { result: compareCombinations(items, budgets[idx]), idx, budget: budgets[idx], items };
    }
    catch (e) {
      return { error: e instanceof Error ? e.message : 'Perbandingan gagal' };
    }
  }, [s, budgets, phase]);
  if (!comparison)
    return null;
  if ('error' in comparison)
    return <p role="alert">
      {comparison.error}
    </p>;
  const { result, idx, budget, items } = comparison;
  return <section className="ws-card">
    <div className="ws-card-heading">
      <h2>Mengapa kombinasi ini?</h2>
      <p>Bandingkan strategi pada kandidat layak yang tersisa setelah fase sebelumnya, dengan plafon yang sama.</p>
    </div>
    <label className="explorer-select34">Fase <select value={idx} onChange={e => setPhase(Number(e.target.value))}>
      {budgets.map((_, i) => <option key={i} value={i}>
        {i + 1}
      </option>)}
    </select>
    </label>
    <div className="decision-grid31">
      <section className="focal31">
        <p className="kicker">Knapsack · optimum fase</p>
        <h3>
          {result.optimal.ids.join(' + ') || 'Tidak ada'}
        </h3>
        <p>
          {rupiah(result.optimal.cost)} · ΣCC {f(result.optimal.score)}
        </p>
      </section>
      <section className="ws-dark">
        <p className="kicker">Priority-first · heuristik</p>
        <h3>
          {result.greedy.ids.join(' + ') || 'Tidak ada'}
        </h3>
        <p>
          {rupiah(result.greedy.cost)} · ΣCC {f(result.greedy.score)}
        </p>
      </section>
    </div>
    <p className="budget-interpret34">
      {Math.abs(result.optimal.score - result.greedy.score) < 1e-10 ? 'Kedua strategi mencapai jumlah skor yang sama pada fase ini.' : `Knapsack memperoleh tambahan jumlah skor ${f(result.optimal.score - result.greedy.score)} dibanding priority-first.`} Jumlah skor adalah asumsi fungsi tujuan, bukan manfaat keamanan absolut.</p>
    <Formula tex={formulas.objective} />
    <Formula tex={formulas.constraint} />
    <Formula tex={`${result.optimal.ids.map(id => f(items.find(x => x.id === id)!.score)).join('+') || '0'}\\approx${f(result.optimal.score)}`} />
    <Formula tex={`${result.optimal.ids.map(id => items.find(x => x.id === id)!.cost).join('+') || '0'}\\le ${budget}`} />
    <div className="ws-table-scroll" tabIndex={0} aria-label="Tabel dapat digulir">
      <table className="ws-table">
        <thead>
          <tr>
            <th>Kombinasi</th>
            <th>Biaya</th>
            <th>Σ CC</th>
            <th>Sisa</th>
          </tr>
        </thead>
        <tbody>
          {result.rows.map((r, i) => <tr key={i} className={i === 0 ? 'top-rank31' : undefined}>
            <th>
              {r.ids.join(' + ') || 'Tidak memilih'}
            </th>
            <td>
              {rupiah(r.cost)}
            </td>
            <td className="mono">
              {f(r.score)}
            </td>
            <td>
              {rupiah(budget - r.cost)}
            </td>
          </tr>)}
        </tbody>
      </table>
    </div>
    <p className="ws-help">
      {result.exhaustive ? `${result.count} kombinasi layak diperiksa (termasuk pilihan kosong); ditampilkan hingga enam terbaik.` : 'Lebih dari 18 kandidat; hanya hasil dua strategi ditampilkan, tanpa enumerasi seluruh kombinasi.'} Optimasi dilakukan per fase, bukan global.</p>
    <Variables group="budget" />
  </section>;
}
