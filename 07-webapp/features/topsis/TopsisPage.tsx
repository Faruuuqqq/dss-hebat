'use client';
import { useState } from 'react';
import { useWorkspace } from '@/components/workspace/store';
import { Formula, Variables, MethodTabs, Stage, IdealConcept, AlternativeExplorer, DetailPanel } from '@/components/workspace/explain';
import { formulas } from '@/lib/explain';
import { topsis, readiness, key } from '@/lib/analysis';
import { num, label, Intro, Card, Notice, Next, Table, Steps, type Trace, precise, TraceDialog, TraceButton, Ranking } from '@/components/workspace/shared';
export function TopsisPage() {
  const [mode, setMode] = useState<'summary' | 'calculation'>('summary'), [stage, setStage] = useState(0);
  const { active: s } = useWorkspace(), r = readiness(s), t = topsis(s), [trace, setTrace] = useState<Trace | null>(null);
  const top = t?.rows.filter(x => x.rank === 1) ?? [];
  const weights = r.a?.weights ?? [];
  return <>
    <Intro title="Pemeringkatan alternatif." body="TOPSIS klasik · hasil prioritas dengan rumus dan jejak perhitungan yang dapat diperiksa." />
    <Steps current="/topsis" />
    {!t && <Notice>Perhitungan ditahan: {(!r.locations ? 'nama alternatif belum lengkap; ' : '') + (!r.definitions ? 'definisi kriteria belum lengkap; ' : '') + (!r.a?.consistent ? 'AHP belum lengkap atau tidak konsisten; ' : '') + (r.missing.length ? `${r.missing.length} nilai belum valid.` : '')}
    </Notice>}
    {t && <section className="focal31">
      <p className="kicker">Hasil prioritas · simulasi/referensi</p>
      <h2>
        {!t.discriminating ? 'Seluruh alternatif seri.' : top.length > 1 ? `Peringkat pertama bersama · ${top.map(x => x.id).join(', ')}` : `${top[0].id} · ${top[0].name}`}
      </h2>
      <p>
        {t.discriminating ? `CC ${num(top[0].score)} · ${s.locations.length} alternatif aktif` : 'Data tidak membedakan prioritas. Optimasi otomatis ditahan.'}
      </p>
    </section>}
    <MethodTabs
      mode={mode}
      setMode={setMode}
      stage={stage}
      setStage={setStage}
      stages={['Matriks', 'Normalisasi', 'Terbobot', 'Solusi ideal', 'Jarak', 'Preferensi', 'Ranking']}
    />
    <Stage show={mode === 'summary'}>
      <Card title="Hasil prioritas" sub="Klik skor untuk melihat substitusi D+ dan D−. Peringkat seri dipertahankan.">
        <Ranking s={s} onTrace={setTrace} />
      </Card>
      {t && <>
        <DetailPanel title="Pahami solusi ideal" description="Arti D+, D−, dan skor preferensi.">
          <IdealConcept s={s} />
        </DetailPanel>
        <DetailPanel title="Calculation explorer" description="Telusuri satu alternatif dan kriteria, dari input hingga ranking.">
          <AlternativeExplorer s={s} />
        </DetailPanel>
      </>}
    </Stage>
    {t && <>
      <Stage show={mode === 'calculation' && stage === 0}>
        <Card title="01. Matriks keputusan" sub="Nilai xᵢⱼ dari snapshot. C9 tidak masuk matriks.">
          <Variables group="topsis" />
          <Table>
            <thead>
              <tr>
                <th>Alternatif</th>
                {s.criteria.map(c => <th key={c.id}>
                  {c.id}
                  <small className="ws-id">
                    {c.unit}
                  </small>
                </th>)}
              </tr>
            </thead>
            <tbody>
              {t.raw.map((row, i) => <tr key={s.locations[i].id}>
                <th>
                  {s.locations[i].id}
                </th>
                {row.map((v, j) => <td key={j} className="mono">
                  {v}
                </td>)}
              </tr>)}
            </tbody>
          </Table>
        </Card>
      </Stage>
      <Stage show={mode === 'calculation' && stage === 1}>
        <Card title="02. Normalisasi vektor" sub="Klik nilai sel atau pembagi kolom untuk melihat angka yang digunakan.">
          <Formula tex={formulas.norm} />
          <Variables group="topsis" />
          <Table>
            <thead>
              <tr>
                <th>Alternatif</th>
                {s.criteria.map(c => <th key={c.id}>
                  {c.id}
                </th>)}
              </tr>
            </thead>
            <tbody>
              <tr className="summary-row31">
                <th>√Σ x²</th>
                {t.denom.map((v, j) => <td key={j}>
                  <TraceButton onClick={setTrace} trace={{
                    title: `Pembagi ${s.criteria[j].id}`,
                    formula: '√Σᵢ xᵢⱼ²',
                    substitution: `√(${t.raw.map(row => `${precise(row[j])}²`).join(' + ')})`,
                    result: precise(v)
                  }}>
                    {num(v)}
                  </TraceButton>
                </td>)}
              </tr>
              {t.normalized.map((row, i) => <tr key={s.locations[i].id}>
                <th>
                  {s.locations[i].id}
                </th>
                {row.map((v, j) => <td key={j}>
                  <TraceButton onClick={setTrace} trace={{
                    title: `Normalisasi ${s.locations[i].id} · ${s.criteria[j].id}`,
                    formula: 'rᵢⱼ = xᵢⱼ / √Σᵢ xᵢⱼ²',
                    substitution: t.denom[j] === 0 ? 'Kolom nol: normalisasi ditetapkan 0, bukan pembagian 0/0.' : `${t.raw[i][j]} / √(${t.raw.map(x => `${precise(x[j])}²`).join(' + ')})`,
                    result: precise(v),
                    note: t.denom[j] === 0 ? 'Kolom nol: tidak membedakan alternatif, hasil normalisasi ditetapkan 0.' : undefined
                  }}>
                    {num(v)}
                  </TraceButton>
                </td>)}
              </tr>)}
            </tbody>
          </Table>
        </Card>
      </Stage>
      <Stage show={mode === 'calculation' && stage === 2}>
        <Card title="03. Matriks terbobot">
          <Formula tex={formulas.weighted} />
          <Variables group="topsis" />
          <Table>
            <thead>
              <tr>
                <th>Alternatif</th>
                {s.criteria.map(c => <th key={c.id}>
                  {c.id}
                </th>)}
              </tr>
            </thead>
            <tbody>
              <tr className="summary-row31">
                <th>Bobot w</th>
                {weights.map((w, j) => <td key={j}>
                  {num(w, 6)}
                </td>)}
              </tr>
              {t.weighted.map((row, i) => <tr key={s.locations[i].id}>
                <th>
                  {s.locations[i].id}
                </th>
                {row.map((v, j) => <td key={j}>
                  <TraceButton onClick={setTrace} trace={{
                    title: `Terbobot ${s.locations[i].id} · ${s.criteria[j].id}`,
                    formula: 'vᵢⱼ = rᵢⱼ × wⱼ',
                    substitution: `${precise(t.normalized[i][j])} × ${precise(weights[j])}`,
                    result: precise(v)
                  }}>
                    {num(v)}
                  </TraceButton>
                </td>)}
              </tr>)}
            </tbody>
          </Table>
        </Card>
      </Stage>
      <Stage show={mode === 'calculation' && stage === 3}>
        <Card title="04. Solusi ideal" sub="Benefit: maksimum untuk A+, minimum untuk A−. Cost: sebaliknya.">
          <Formula tex={formulas.ideal} />
          <Variables group="topsis" />
          <Table>
            <thead>
              <tr>
                <th>Kriteria</th>
                <th>Jenis</th>
                <th>A+ · ideal positif</th>
                <th>A− · ideal negatif</th>
              </tr>
            </thead>
            <tbody>
              {s.criteria.map((c, j) => <tr key={c.id}>
                <th>
                  {label(c)}
                </th>
                <td>
                  <span className="type31">
                    {c.kind}
                  </span>
                </td>
                {[true, false].map(p => {
                  const op = (c.kind === 'benefit') === p ? 'max' : 'min';
                  return <td key={String(p)} className={p ? 'ideal-good31' : 'ideal-bad31'}>
                    <TraceButton onClick={setTrace} trace={{
                      title: `Ideal ${p ? '+' : '−'} · ${c.id}`,
                      formula: `Aⱼ${p ? '+' : '−'} = ${op}ᵢ(vᵢⱼ)`,
                      substitution: `${op}(${t.weighted.map(x => precise(x[j])).join(', ')})`,
                      result: precise(p ? t.best[j] : t.worst[j])
                    }}>
                      {num(p ? t.best[j] : t.worst[j])}
                    </TraceButton>
                  </td>;
                })}
              </tr>)}
            </tbody>
          </Table>
        </Card>
      </Stage>
      <Stage show={mode === 'calculation' && stage === 4}>
        <Card title="05. Jarak solusi ideal">
          <Formula tex={formulas.distance} />
          <Variables group="topsis" />
          <Table>
            <thead>
              <tr>
                <th>Alternatif</th>
                <th>D+</th>
                <th>D−</th>
              </tr>
            </thead>
            <tbody>
              {s.locations.map((l, i) => {
                const row = t.rows.find(x => x.id === l.id)!;
                return <tr key={l.id}>
                  <th>
                    {l.id}
                  </th>
                  {[true, false].map(p => <td key={String(p)}>
                    <TraceButton onClick={setTrace} trace={{
                      title: `Jarak ${p ? '+' : '−'} · ${l.id}`,
                      formula: `Dᵢ${p ? '+' : '−'} = √Σⱼ(vᵢⱼ − Aⱼ${p ? '+' : '−'})²`,
                      substitution: `√(${t.weighted[i].map((v, j) => `(${precise(v)} − ${precise((p ? t.best : t.worst)[j])})²`).join(' + ')})`,
                      result: precise(p ? row.positive : row.negative)
                    }}>
                      {num(p ? row.positive : row.negative, 6)}
                    </TraceButton>
                  </td>)}
                </tr>;
              })}
            </tbody>
          </Table>
        </Card>
      </Stage>
      <Stage show={mode === 'calculation' && stage === 5}>
        <Card title="06. Nilai preferensi" sub="Urutkan CC menurun. Nilai yang setara dalam toleransi 10⁻¹⁰ mendapat peringkat sama.">
          <Formula tex={formulas.score} />
          <Variables group="topsis" />
          <Ranking s={s} onTrace={setTrace} />
        </Card>
      </Stage>
      <Stage show={mode === 'calculation' && stage === 6}>
        <Card title="07. Ranking akhir" sub="Skor diurutkan menurun; skor sama dalam toleransi mendapat peringkat seri.">
          <Ranking s={s} onTrace={setTrace} />
        </Card>
      </Stage>
      <div className="ws-actions">
        <Next href="/sensitivitas">Uji sensitivitas</Next>
        <Next href="/peta#hasil">Lihat hasil di peta</Next>
        <Next href="/anggaran">Rencanakan anggaran</Next>
      </div>
    </>}
    {trace && <TraceDialog trace={trace} close={() => setTrace(null)} />}
  </>;
}
