'use client';
import { useState, useEffect } from 'react';
import { Info } from 'lucide-react';
import { useWorkspace } from '@/components/workspace/store';
import { Formula, Variables, BudgetComparison, DetailPanel } from '@/components/workspace/explain';
import { formulas } from '@/lib/explain';
import { RabAssumptions } from '@/components/workspace/planning-overview';
import { rupiah } from '@/lib/workspace-demo';
import { eligibility, phasePlan } from '@/lib/decision';
import { topsis, key, budgetSummary, type Candidate } from '@/lib/analysis';
import { num, value, label, Intro, Card, Notice, Next, Table, Steps, type Trace, precise, TraceDialog, TraceButton } from '@/components/workspace/shared';
export function Budget() {
  const { active: s, update } = useWorkspace(), r = topsis(s), [error, setError] = useState(''), [trace, setTrace] = useState<Trace | null>(null);
  const strategy = s.strategy ?? 'optimal', budgets = s.budgets?.length ? s.budgets : [s.budget ?? 0], min = s.minC9 ?? 3;
  useEffect(() => setError(''), [s.id, s.budget, s.minC9, s.strategy, JSON.stringify(s.budgets), JSON.stringify(s.locations)]);
  const eligible = (r?.discriminating ? r.rows : []).filter(a => !eligibility(a, min));
  let plan: ReturnType<typeof phasePlan> | null = null, problem = '';
  if (r?.discriminating)
    try {
      plan = phasePlan(eligible.map(a => ({ id: a.id, score: a.score, cost: a.cost! })), budgets, strategy);
    }
    catch (e) {
      problem = e instanceof Error ? e.message : 'Optimasi gagal';
    }
  ;
  return <>
    <Intro title="Perencanaan investasi." body="Pisahkan prioritas kebutuhan dari kesiapan teknis, biaya, dan keputusan pemasangan." />
    <Steps current="/anggaran" />
    <Notice>Simulasi anggaran menggunakan jumlah skor preferensi sebagai fungsi tujuan, bukan manfaat sosial absolut. Kesiapan asumsi pada preset utama bukan hasil verifikasi lapangan. Optimasi dilakukan per fase secara berurutan, bukan optimum global seluruh fase.</Notice>
    <div className="ws-split">
      <Card title="Parameter alokasi">
        <div className="ws-fields">
          <label>Minimum C9<select value={min} onChange={e => update(x => ({ ...x, minC9: Number(e.target.value), selected: [] }))}>
            {[1, 2, 3, 4, 5].map(n => <option key={n}>
              {n}
            </option>)}
          </select>
          </label>
          <label>Strategi<select value={strategy} onChange={e => {
            update(x => ({ ...x, strategy: e.target.value as typeof strategy, selected: [] }));
          }}>
            <option value="optimal">0/1 Knapsack (optimal per fase)</option>
            <option value="greedy">Priority-first (greedy)</option>
          </select>
          </label>
          {budgets.map((v, i) => <label key={i}>Plafon fase {i + 1} (Rp)<input
            type="number"
            min="0"
            step="1"
            value={v}
            onChange={e => {
              const n = Number(e.target.value);
              if (Number.isSafeInteger(n) && n >= 0)
                update(x => ({
                  ...x,
                  budgets: budgets.map((b, j) => i === j ? n : b),
                  budget: i === 0 ? n : x.budget,
                  selected: []
                }));
            }}
          />
          </label>)}
        </div>
        <div className="ws-actions">
          <button
            className="ws-button ws-outline"
            disabled={budgets.length >= 12}
            onClick={() => update(x => ({ ...x, budgets: [...budgets, budgets.at(-1)!], selected: [] }))}
          >Tambah fase</button>
          <button
            className="ws-button ws-outline"
            disabled={budgets.length <= 1}
            onClick={() => update(x => ({ ...x, budgets: budgets.slice(0, -1), selected: [] }))}
          >Hapus fase terakhir</button>
        </div>
      </Card>
      <section className="ws-dark">
        <p className="kicker">Rekomendasi fase pertama</p>
        <h2 className="mono ws-big-number">
          {plan ? plan.phases[0].ids.length : '—'}
        </h2>
        <p>
          {plan ? rupiah(plan.phases[0].cost) : 'Ranking harus valid dan membedakan alternatif.'}
        </p>
        <p>
          {plan ? `Total skor ${num(plan.phases[0].score)} · Sisa ${rupiah(plan.phases[0].budget - plan.phases[0].cost)}` : problem}
        </p>
        <button
          className="ws-button"
          disabled={!plan}
          onClick={() => {
            if (plan)
              update(x => ({ ...x, selected: plan!.phases[0].ids }));
          }}
        >Terapkan fase 1 ke peta/laporan</button>
      </section>
    </div>
    <DetailPanel title="Dasar asumsi RAB" description="Rincian biaya paket simulasi per lokasi.">
      <RabAssumptions s={s} />
    </DetailPanel>
    <Card title="Kesiapan teknis dan RAB" sub="Kandidat tidak layak atau biaya kosong tidak ikut optimasi. Tidak ada kenaikan kesiapan otomatis.">
      <Table>
        <thead>
          <tr>
            <th>Lokasi</th>
            <th>Rank</th>
            <th>C9</th>
            <th>Prasyarat teknis</th>
            <th>Biaya (Rp)</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {(r?.rows ?? s.locations).map(a => <tr key={a.id}>
            <th>
              {label(a)}
            </th>
            <td>
              {r?.rows.find(x => x.id === a.id)?.rank ?? '—'}
            </td>
            <td>
              <select
                aria-label={`C9 ${a.id}`}
                value={a.c9 ?? ''}
                onChange={e => {
                  const v = value(e.target.value);
                  update(x => ({ ...x, selected: [], locations: x.locations.map(l => l.id === a.id ? { ...l, c9: v } : l) }));
                }}
              >
                <option value="">—</option>
                {[1, 2, 3, 4, 5].map(n => <option key={n}>
                  {n}
                </option>)}
              </select>
            </td>
            <td>
              <select
                aria-label={`Kesiapan ${a.id}`}
                value={a.technical ?? 'pending'}
                onChange={e => {
                  const v = e.target.value as Candidate['technical'];
                  update(x => ({
                    ...x,
                    selected: [],
                    locations: x.locations.map(l => l.id === a.id ? { ...l, technical: v } : l)
                  }));
                }}
              >
                <option value="pending">Belum dikonfirmasi</option>
                <option value="assumed">Asumsi simulasi</option>
                <option value="ready">Dikonfirmasi pengguna</option>
              </select>
            </td>
            <td>
              <input
                className="matrix21 cost21"
                aria-label={`Biaya ${a.id}`}
                type="number"
                min="1"
                step="1"
                value={a.cost ?? ''}
                onChange={e => {
                  const v = value(e.target.value);
                  if (v === null || Number.isSafeInteger(v) && v >= 0)
                    update(x => ({ ...x, selected: [], locations: x.locations.map(l => l.id === a.id ? { ...l, cost: v } : l) }));
                }}
              />
            </td>
            <td>
              {eligibility(a, min) ?? (a.technical === 'assumed' ? 'Layak simulasi' : 'Layak (input pengguna)')}
            </td>
          </tr>)}
        </tbody>
      </Table>
      <p className="ws-help">Konfirmasi teknis hanya jika listrik, jaringan, tiang, izin, dan akses pemeliharaan telah ditinjau. C9 merupakan constraint, bukan kriteria TOPSIS.</p>
    </Card>
    {plan && <Card title="Rencana per fase" sub="Optimasi berurutan per fase. Greedy adalah heuristik; hanya Knapsack menjamin optimum tiap fase. Klik nilai biaya atau total CC untuk melihat penjumlahan.">
      {strategy === 'optimal' ? <Formula tex={formulas.objective} /> : <p>Priority-first: urutkan CC menurun dan pilih jika masih terjangkau.</p>}
      <Formula tex={formulas.constraint} />
      <Variables group="budget" />
      {plan.phases.map((p, i) => <div key={i} className="ws-report-row">
        <strong>Fase {i + 1}
        </strong>
        <span>
          {p.ids.join(', ') || 'Tidak ada pilihan'}
        </span>
        <TraceButton onClick={setTrace} trace={{
          title: `Biaya fase ${i + 1}`,
          formula: "Σ(bᵢ × xᵢ) ≤ B",
          substitution: `${p.ids.map(id => r?.rows.find(a => a.id === id)?.cost ?? 0).join(" + ") || "0"} ≤ ${p.budget}`,
          result: rupiah(p.cost),
          note: `Sisa plafon ${rupiah(p.budget - p.cost)}`
        }}>
          {rupiah(p.cost)}
        </TraceButton>
        <TraceButton onClick={setTrace} trace={{
          title: `Tujuan fase ${i + 1}`,
          formula: "Σ(CCᵢ × xᵢ)",
          substitution: p.ids.map(id => precise(r?.rows.find(a => a.id === id)?.score ?? 0)).join(" + ") || "0",
          result: precise(p.score)
        }}>ΣCC {num(p.score)}
        </TraceButton>
      </div>)}
      <p>Belum teralokasi (layak): {plan.remaining.map(x => x.id).join(', ') || '—'}
      </p>
      <p>Ditahan: {s.locations.filter(a => eligibility(a, min)).map(a => a.id).join(', ') || '—'}
      </p>
    </Card>}
    {plan && <DetailPanel title="Bandingkan strategi dan kombinasi" description="Knapsack, priority-first, dan kombinasi layak per fase.">
      <BudgetComparison s={s} budgets={budgets} />
    </DetailPanel>}
    <Card title="Pilihan manual fase 1" sub="Pilih kandidat layak untuk menggantikan rekomendasi otomatis. Keputusan akhir memerlukan verifikasi lapangan.">
      <div className="manual342">
        <div className="manual-summary342">
          <div>
            <small>Terpilih</small>
            <strong>
              {s.selected.length} lokasi</strong>
          </div>
          <div>
            <small>Estimasi biaya</small>
            <strong>
              {rupiah(budgetSummary(s).total)}
            </strong>
          </div>
          <div>
            <small>Sisa plafon fase 1</small>
            <strong>
              {rupiah(budgets[0] - budgetSummary(s).total)}
            </strong>
          </div>
          <div
            className="manual-meter342"
            role="progressbar"
            aria-label="Penggunaan anggaran fase pertama"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={budgets[0] > 0 ? Math.min(100, Math.round(budgetSummary(s).total / budgets[0] * 100)) : 0}
          >
            <span style={{ width: `${budgets[0] > 0 ? Math.min(100, budgetSummary(s).total / budgets[0] * 100) : 0}%` }} />
          </div>
        </div>
        <div className="manual-list342">
          {eligible.map(a => {
            const checked = s.selected.includes(a.id), remaining = budgets[0] - budgetSummary(s).total, over = !checked && a.cost! > remaining;
            return <label key={a.id} className={`manual-option342${checked ? ' selected342' : ''}`}>
              <input
                type="checkbox"
                checked={checked}
                onChange={e => {
                  const next = e.target.checked;
                  if (next && over) {
                    setError(`${a.id} tidak dapat ditambahkan: biaya melebihi sisa plafon ${rupiah(remaining)}.`);
                    return;
                  }
                  setError('');
                  update(x => ({ ...x, selected: next ? [...x.selected, a.id] : x.selected.filter(id => id !== a.id) }));
                }}
              />
              <span>
                <strong>
                  {a.id} · {a.name}
                </strong>
                <small>Rank {a.rank} · CC {num(a.score)}
                  {over ? ' · Melebihi sisa plafon' : ''}
                </small>
              </span>
              <b className="mono">
                {rupiah(a.cost!)}
              </b>
            </label>;
          })}
          {!eligible.length && <p className="ws-empty">Belum ada kandidat yang memenuhi syarat.</p>}
        </div>
        {error && <div className="manual-warning342" role="alert">
          <Info size={18} />
          <span>
            {error}
          </span>
          <button type="button" className="text-action" onClick={() => setError('')}>Tutup</button>
        </div>}
        <div className="ws-actions">
          <button
            className="ws-button primary21"
            disabled={!plan}
            onClick={() => {
              if (plan) {
                update(x => ({ ...x, selected: plan!.phases[0].ids }));
                setError('');
              }
            }}
          >Gunakan rekomendasi</button>
          <button
            className="ws-button ws-outline"
            disabled={!s.selected.length}
            onClick={() => {
              update(x => ({ ...x, selected: [] }));
              setError('');
            }}
          >Kosongkan pilihan</button>
        </div>
      </div>
    </Card>
    <Next href="/laporan">Lihat laporan</Next>
    {trace && <TraceDialog trace={trace} close={() => setTrace(null)} />}
  </>;
}
