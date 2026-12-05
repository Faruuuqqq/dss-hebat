'use client';
import { useState } from 'react';
import { useWorkspace } from '@/components/workspace/store';
import { Formula, SensitivityVisual, DetailPanel } from '@/components/workspace/explain';
import { formulas } from '@/lib/explain';
import { sensitivity, readiness, key } from '@/lib/analysis';
import { num, value, label, Intro, Card, Notice, Next, Table, Metric, type Trace, precise, TraceDialog, TraceButton } from '@/components/workspace/shared';
export function SensitivityPage() {
  const { active: s } = useWorkspace(), [range, setRange] = useState(20), [trace, setTrace] = useState<Trace | null>(null), result = sensitivity(s, [-range / 100, range / 100]);
  return <>
    <Intro title="Kestabilan keputusan." body="Uji perubahan relatif satu bobot, dengan bobot lainnya dinormalisasi secara proporsional." />
    <Card title="Parameter uji">
      <label>Variasi bobot <select value={range} onChange={e => setRange(Number(e.target.value))}>
        {[10, 20, 30].map(x => <option key={x} value={x}>±{x}%</option>)}
      </select>
      </label>
      <p className="ws-help">Proporsi skenario bukan probabilitas statistik. Uji tidak membuktikan validitas data.</p>
    </Card>
    {!result ? <Notice>Ranking belum valid atau tidak memiliki variasi.</Notice> : <>
      <section className="focal31">
        <p className="kicker">Stabilitas pemenang</p>
        <h2 className="mono">
          {result.cases.length ? num(result.firstStable / result.cases.length * 100, 1) + "%" : "—"}
        </h2>
        <p>
          {result.firstStable} dari {result.cases.length} skenario mempertahankan himpunan peringkat pertama.</p>
      </section>
      <div className="ws-metrics">
        <Metric title="Skenario" n={result.cases.length} sub="Perubahan satu bobot" />
        <Metric
          title="Peringkat pertama tetap"
          n={result.cases.length ? num(result.firstStable / result.cases.length * 100, 1) + '%' : '—'}
          sub="Himpunan pemenang tetap"
        />
        <Metric
          title="Urutan tetap"
          n={result.cases.length ? num(result.orderStable / result.cases.length * 100, 1) + '%' : '—'}
          sub="Termasuk ranking seri"
        />
      </div>
      <DetailPanel title="Heatmap dan perubahan ranking" description="Detail setiap perubahan bobot dan posisi alternatif.">
        <SensitivityVisual s={s} range={range} />
      </DetailPanel>
      <Card title="Rentang ranking">
        <Table>
          <thead>
            <tr>
              <th>Lokasi</th>
              <th>Rank awal</th>
              <th>Terbaik</th>
              <th>Terburuk</th>
            </tr>
          </thead>
          <tbody>
            {result.base.rows.map(a => {
              const ranks = [a.rank, ...result.cases.map(c => c.rows.find(r => r.id === a.id)!.rank)];
              return <tr key={a.id}>
                <th>
                  {label(a)}
                </th>
                <td>
                  {a.rank}
                </td>
                <td>
                  {Math.min(...ranks)}
                </td>
                <td>
                  {Math.max(...ranks)}
                </td>
              </tr>;
            })}
          </tbody>
        </Table>
      </Card>
      <Card title="Jejak skenario sensitivitas">
        <Formula tex={formulas.sensitivity} />
        <Table>
          <thead>
            <tr>
              <th>Kriteria</th>
              <th>Perubahan</th>
              <th>Urutan peringkat</th>
              <th>Pemenang tetap</th>
            </tr>
          </thead>
          <tbody>
            {result.cases.map(c => <tr key={c.criterion + c.delta}>
              <th>
                {c.criterion}
              </th>
              <td>
                <TraceButton onClick={setTrace} trace={{
                  title: `Perturbasi ${c.criterion}`,
                  formula: "w′ⱼ = wⱼ × (1 + δ)",
                  substitution: `${precise(readiness(s).a!.weights[s.criteria.findIndex(x => x.id === c.criterion)])} × (1 + ${c.delta})`,
                  result: precise(readiness(s).a!.weights[s.criteria.findIndex(x => x.id === c.criterion)] * (1 + c.delta)),
                  note: "Bobot lain disesuaikan proporsional; TOPSIS dihitung ulang."
                }}>
                  {c.delta > 0 ? '+' : ''}
                  {Math.round(c.delta * 100)}%</TraceButton>
              </td>
              <td>
                {c.rows.map(a => `${a.id} (${a.rank})`).join(' · ')}
              </td>
              <td>
                {c.firstStable ? 'Ya' : 'Tidak'}
              </td>
            </tr>)}
          </tbody>
        </Table>
      </Card>
    </>}
    <Next href="/anggaran">Rencanakan anggaran</Next>
    {trace && <TraceDialog trace={trace} close={() => setTrace(null)} />}
  </>;
}
