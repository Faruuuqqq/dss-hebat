'use client';
import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { useWorkspace } from '@/components/workspace/store';
import { Formula, Variables, MethodTabs, Stage, AhpSummary, IterationInsight } from '@/components/workspace/explain';
import { formulas } from '@/lib/explain';
import { demoPairs, demoWeightSource, ahp, scale, key, pairList } from '@/lib/analysis';
import { num, value, ratio, label, Intro, Card, Notice, Next, Table, Steps, type Trace, precise, TraceDialog, TraceButton } from '@/components/workspace/shared';
export function AhpPage() {
  const [mode, setMode] = useState<'summary' | 'calculation'>('summary'), [stage, setStage] = useState(0);
  const { active: s, update } = useWorkspace(), a = ahp(s.criteria, s.pairs), pairs = pairList(s.criteria), count = pairs.filter(([x, y]) => s.pairs[key(x.id, y.id)] !== undefined).length;
  const [view, setView] = useState<'guided' | 'matrix'>('guided'), [index, setIndex] = useState(0), [iteration, setIteration] = useState(0), [trace, setTrace] = useState<Trace | null>(null);
  const current = Math.min(index, Math.max(0, pairs.length - 1)), pair = pairs[current], n = s.criteria.length;
  function setPair(x: string, y: string, val: string) {
    update(old => {
      const p = { ...old.pairs };
      if (val === '')
        delete p[key(x, y)];
      else
        p[key(x, y)] = Number(val);
      return {
        ...old,
        pairs: p,
        weightSource: old.weightSource?.startsWith('Simulasi') ? 'Penilaian pengguna · tinjau sumber dan validitas' : old.weightSource ?? 'Penilaian pengguna · tinjau sumber dan validitas'
      };
    });
  }
  function selectPair(x: string, y: string) {
    return <select
      aria-label={`${x} dibanding ${y}`}
      value={s.pairs[key(x, y)] ?? ''}
      onChange={e => setPair(x, y, e.target.value)}
    >
      <option value="">— belum diisi</option>
      {scale.map(v => <option key={v} value={v}>
        {ratio(v)}
      </option>)}
    </select>;
  }
  const it = a?.iterations[Math.min(iteration, Math.max(0, (a?.iterations.length ?? 1) - 1))];
  const iterIndex = Math.min(iteration, Math.max(0, (a?.iterations.length ?? 1) - 1));
  return <>
    <Intro title="Pembobotan kriteria." body={`Flat AHP · ${n} kriteria aktif · ${pairs.length} perbandingan independen. Tanpa klaster atau agregasi kelompok.`} />
    <Steps current="/ahp" />
    <div className="decision-grid31">
      <section className="focal31">
        <p className="kicker">01 / Kelengkapan penilaian</p>
        <h2 className="mono">
          {count}/{pairs.length}
        </h2>
        <p>
          {count === pairs.length ? 'Seluruh perbandingan terisi.' : 'Isi semua pasangan sebelum menghitung bobot.'}
        </p>
        <div className="progress31">
          <span style={{ width: `${pairs.length ? count / pairs.length * 100 : 0}%` }} />
        </div>
        <p>
          {s.weightSource ?? 'Sumber penilaian belum dicatat'}
        </p>
      </section>
      <section className="ws-dark">
        <p className="kicker">02 / Consistency ratio</p>
        <h2 className="mono ws-big-number">
          {a ? num(a.cr * 100, 3) + '%' : '—'}
        </h2>
        <p className={a?.consistent ? 'status-good31' : a ? 'status-warn31' : ''}>
          {a ? a.consistent ? '✓ Konsisten · CR ≤ 10%' : '! Revisi penilaian · CR > 10%' : 'Menunggu matriks lengkap'}
        </p>
        {a && <p>λ max {num(a.lambda)} · CI {num(a.ci)}
        </p>}
      </section>
    </div>
    <Notice>Preset Flat AHP adalah simulasi baru, bukan konversi bobot hierarki. Penilaian sesungguhnya harus berasal dari dasar yang terdokumentasi. Kosong tidak dianggap sama penting.</Notice>
    <MethodTabs
      mode={mode}
      setMode={setMode}
      stage={stage}
      setStage={setStage}
      stages={['Penilaian', 'Resiprokal', 'Eigenvector', 'Lambda', 'Konsistensi', 'Bobot']}
    />
    {mode === 'summary' && <AhpSummary s={s} onEdit={() => {
      setMode('calculation');
      setStage(0);
    }} />}
    <Stage show={mode === 'calculation' && stage === 0}>
      <Card title="01. Perbandingan berpasangan" sub="Skala Saaty: 1 setara, 3 cukup lebih penting, 5 kuat, 7 sangat kuat, 9 ekstrem. 2/4/6/8 adalah nilai antara; kebalikan mengutamakan kriteria kanan.">
        <div className="ws-fields">
          <label>Sumber / dasar penilaian<input
            value={s.weightSource ?? ""}
            onChange={e => update(x => ({ ...x, weightSource: e.target.value }))}
            placeholder="Referensi ahli, instrumen, atau catatan konsensus"
          />
          </label>
        </div>
        <div className="ws-actions">
          <button className={`ws-button ${view === 'guided' ? 'primary21' : 'ws-outline'}`} onClick={() => setView('guided')}>Panduan pasangan</button>
          <button className={`ws-button ${view === 'matrix' ? 'primary21' : 'ws-outline'}`} onClick={() => {
            setView('matrix');
            setStage(1);
          }}>Matriks langsung</button>
          {s.criteria.every(c => /^C[1-8]$/.test(c.id)) && <button className="ws-button ws-outline" onClick={() => {
            if (window.confirm('Ganti penilaian dengan preset simulasi Flat AHP?'))
              update(x => ({ ...x, pairs: demoPairs(x.criteria), weightSource: demoWeightSource }));
          }}>Muat preset simulasi</button>}
          <button className="ws-button ws-outline" onClick={() => {
            if (window.confirm('Isi semua perbandingan dengan 1?'))
              update(x => ({
                ...x,
                pairs: Object.fromEntries(pairs.map(([a, b]) => [key(a.id, b.id), 1])),
                weightSource: 'Simulasi · seluruh kriteria sama penting'
              }));
          }}>Isi sama penting</button>
          <button className="text-action" onClick={() => {
            if (window.confirm('Kosongkan penilaian?'))
              update(x => ({ ...x, pairs: {}, weightSource: 'Penilaian pengguna · belum diisi' }));
          }}>Kosongkan</button>
        </div>
        {view === 'guided' && pair && <div className="pair-guide31">
          <p className="kicker">Pasangan {current + 1} dari {pairs.length}
          </p>
          <h3>Mana yang lebih penting?</h3>
          <div className="pair-cards31">
            {pair.map(c => <div key={c.id}>
              <strong>
                {c.id} · {c.name}
              </strong>
              <p>
                {c.definition}
              </p>
            </div>)}
          </div>
          <div className="pair-select31">
            <label>Kriteria kiri / kanan {selectPair(pair[0].id, pair[1].id)}
            </label>
            <p>
              {s.pairs[key(pair[0].id, pair[1].id)] === undefined ? 'Belum dipilih' : s.pairs[key(pair[0].id, pair[1].id)] === 1 ? 'Sama penting' : s.pairs[key(pair[0].id, pair[1].id)] > 1 ? `${pair[0].id} lebih penting` : `${pair[1].id} lebih penting`}
            </p>
          </div>
          <div className="ws-actions">
            <button
              className="ws-button ws-outline"
              disabled={current === 0}
              onClick={() => setIndex(current - 1)}
            >Sebelumnya</button>
            <button
              className="ws-button primary21"
              disabled={current === pairs.length - 1}
              onClick={() => setIndex(current + 1)}
            >Berikutnya <ArrowRight size={16} />
            </button>
          </div>
        </div>}
      </Card>
    </Stage>
    <Stage show={mode === 'calculation' && stage === 1}>
      <Card title="02. Matriks resiprokal" sub="Biru = input; gelap = diagonal tetap; abu-abu = resiprokal otomatis. Klik nilai otomatis untuk melihat rumus.">
        <Formula tex={formulas.pair} />
        <Variables group="ahp" />
        <div className="ws-actions">
          <button className="ws-button ws-outline" onClick={() => {
            setView('guided');
            setStage(0);
          }}>Panduan pasangan</button>
          <button className="ws-button primary21" onClick={() => setView('matrix')}>Edit matriks</button>
        </div>
        <Table>
          <thead>
            <tr>
              <th>Kriteria</th>
              {s.criteria.map(c => <th key={c.id}>
                {c.id}
              </th>)}
            </tr>
          </thead>
          <tbody>
            {s.criteria.map((c, i) => <tr key={c.id}>
              <th>
                {c.id}
              </th>
              {s.criteria.map((b, j) => {
                const v = i === j ? 1 : i < j ? s.pairs[key(c.id, b.id)] : s.pairs[key(b.id, c.id)] ? 1 / s.pairs[key(b.id, c.id)] : null;
                return <td key={b.id} className={i === j ? 'diag31' : i < j ? 'input31' : 'auto31'}>
                  {i < j && view === 'matrix' ? selectPair(c.id, b.id) : v == null ? '—' : <TraceButton trace={{
                    title: `Matriks ${c.id} / ${b.id}`,
                    formula: i === j ? 'aᵢᵢ = 1' : i < j ? 'aᵢⱼ = penilaian Saaty' : 'aᵢⱼ = 1 / aⱼᵢ',
                    substitution: i > j ? `1 / ${precise(s.pairs[key(b.id, c.id)])}` : ratio(v),
                    result: ratio(v)
                  }} onClick={setTrace}>
                    {ratio(v)}
                  </TraceButton>}
                </td>;
              })}
            </tr>)}
          </tbody>
        </Table>
      </Card>
    </Stage>
    {!a && mode === 'calculation' && stage >= 2 && <Notice>Lengkapi matriks pada tahap 01 atau 02 terlebih dahulu.</Notice>}
    {a && <>
      <Stage show={mode === 'calculation' && stage === 2}>
        <Card title="03. Principal eigenvector" sub={`Power iteration · ${a.iterations.length} iterasi · toleransi perubahan maksimum 10⁻¹².`}>
          <Formula tex={formulas.power} />
          <Variables group="ahp" />
          {it && <>
            <label>Iterasi <select value={iterIndex} onChange={e => setIteration(Number(e.target.value))}>
              {a.iterations.map((_, i) => <option key={i} value={i}>
                {i + 1}
                {i === a.iterations.length - 1 ? ' · konvergen' : ''}
              </option>)}
            </select>
            </label>
            <IterationInsight
              sum={it.sum}
              error={it.error}
              index={iterIndex}
              total={a.iterations.length}
            />
            <Table>
              <thead>
                <tr>
                  <th>Kriteria</th>
                  <th>Bobot sebelumnya</th>
                  <th>A × w</th>
                  <th>Bobot baru</th>
                </tr>
              </thead>
              <tbody>
                {s.criteria.map((c, i) => <tr key={c.id}>
                  <th>
                    {c.id}
                  </th>
                  <td>
                    {num(it.input[i], 8)}
                  </td>
                  <td>
                    <TraceButton onClick={setTrace} trace={{
                      title: `Iterasi ${iterIndex + 1} · ${c.id}`,
                      formula: 'uᵢ = Σ(aᵢⱼ × wⱼ)',
                      substitution: a.matrix[i].map((v, j) => `${precise(v)} × ${precise(it.input[j])}`).join(' + '),
                      result: precise(it.product[i])
                    }}>
                      {num(it.product[i], 8)}
                    </TraceButton>
                  </td>
                  <td>
                    <TraceButton onClick={setTrace} trace={{
                      title: `Bobot iterasi ${iterIndex + 1} · ${c.id}`,
                      formula: 'wᵢ = uᵢ / Σu',
                      substitution: `${precise(it.product[i])} / ${precise(it.sum)}`,
                      result: precise(it.output[i])
                    }}>
                      {num(it.output[i], 8)}
                    </TraceButton>
                  </td>
                </tr>)}
              </tbody>
            </Table>
          </>}
        </Card>
      </Stage>
      <Stage show={mode === 'calculation' && stage === 3}>
        <Card title="04. Lambda maksimum" sub="Rata-rata rasio A × w terhadap bobot akhir.">
          <Formula tex={formulas.lambda} />
          <Variables group="ahp" />
          <Table>
            <thead>
              <tr>
                <th>Kriteria</th>
                <th>Aw</th>
                <th>w</th>
                <th>Aw/w</th>
              </tr>
            </thead>
            <tbody>
              {s.criteria.map((c, i) => <tr key={c.id}>
                <th>
                  {c.id}
                </th>
                <td>
                  {num(a.aw[i], 8)}
                </td>
                <td>
                  {num(a.weights[i], 8)}
                </td>
                <td>
                  <TraceButton onClick={setTrace} trace={{
                    title: `Rasio eigen · ${c.id}`,
                    formula: '(Aw)ᵢ / wᵢ',
                    substitution: `${precise(a.aw[i])} / ${precise(a.weights[i])}`,
                    result: precise(a.ratios[i])
                  }}>
                    {num(a.ratios[i], 8)}
                  </TraceButton>
                </td>
              </tr>)}
            </tbody>
          </Table>
          <TraceButton onClick={setTrace} trace={{
            title: 'Lambda maksimum',
            formula: 'λmax = Σ((Aw)ᵢ / wᵢ) / n',
            substitution: `(${a.ratios.map(precise).join(' + ')}) / ${n}`,
            result: precise(a.lambda)
          }}>λmax = {num(a.lambda, 8)}
          </TraceButton>
        </Card>
      </Stage>
      <Stage show={mode === 'calculation' && stage === 4}>
        <Card title="05. Uji konsistensi">
          <Variables group="ahp" />
          <div className="ws-info-grid">
            <div>
              <p>Consistency index</p>
              <Formula tex={formulas.ci} />
              <TraceButton onClick={setTrace} trace={{
                title: 'Consistency index',
                formula: 'CI = (λmax − n)/(n − 1)',
                substitution: `(${precise(a.lambda)} − ${n}) / (${n} − 1)`,
                result: precise(a.ci),
                note: 'Galat negatif sangat kecil dijepit ke nol.'
              }}>
                {num(a.ci, 8)}
              </TraceButton>
            </div>
            <div>
              <p>Random index = {a.ri}
              </p>
              <Formula tex={a.ri ? formulas.cr : String.raw`CR=0\quad(n\le2)`} />
              <TraceButton onClick={setTrace} trace={{
                title: 'Consistency ratio',
                formula: a.ri ? 'CR = CI / RI' : 'CR = 0 (n ≤ 2)',
                substitution: a.ri ? `${precise(a.ci)} / ${a.ri}` : 'RI = 0; tidak perlu uji rasio',
                result: `${num(a.cr * 100, 6)}%`,
                note: a.consistent ? 'Memenuhi ambang 10%.' : 'Tidak memenuhi ambang 10%; TOPSIS ditahan.'
              }}>
                {num(a.cr * 100, 6)}%</TraceButton>
            </div>
          </div>
        </Card>
      </Stage>
      <Stage show={mode === 'summary' || stage === 5}>
        <Card title="06. Bobot akhir" sub="Bobot hanya diteruskan ke TOPSIS jika CR memenuhi ambang.">
          <div className="ws-weight-list">
            {s.criteria.map((c, i) => <div key={c.id}>
              <div>
                <span>
                  {label(c)}
                </span>
                <span className="mono">
                  {num(a.weights[i] * 100, 2)}%</span>
              </div>
              <div className="ws-bar">
                <span style={{ width: `${a.weights[i] * 100}%` }} />
              </div>
            </div>)}
          </div>
          <Formula tex={String.raw`\sum_j w_j=1`} />
          <p className="ws-help">Σw = {num(a.weights.reduce((x, y) => x + y, 0), 8)}
          </p>
        </Card>
      </Stage>
    </>}
    {a?.consistent ? <Next href="/matriks">Lanjutkan matriks keputusan</Next> : <p className="alert31">Lengkapi atau revisi matriks sebelum pemeringkatan.</p>}
    {trace && <TraceDialog trace={trace} close={() => setTrace(null)} />}
  </>;
}
