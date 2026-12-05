'use client';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { useState } from 'react';
import { ArrowRight, ArrowUpRight, Info } from 'lucide-react';
import { useWorkspace } from '@/components/workspace/store';
import { Dialog } from '@/components/workspace/dialog';
import { ReadinessOverview } from '@/components/workspace/planning-overview';
import { LocationPhoto, LocationProfile } from '@/components/workspace/imagery';
import { rupiah } from '@/lib/workspace-demo';
import { eligibility, phasePlan } from '@/lib/decision';
import { sensitivity, topsis, readiness, key, type Scenario } from '@/lib/analysis';
import { num, display, value, label, Intro, Card, Next, Table, Steps, Ranking } from '@/components/workspace/shared';
const OverviewMap = dynamic(() => import('@/components/workspace/overview-map'), { ssr: false, loading: () => <div className="mini-map-placeholder350">Memuat ringkasan spasial…</div> });
export function Dashboard() {
  const [why, setWhy] = useState(false), [photoDetail, setPhotoDetail] = useState(false);
  const { data, active: s } = useWorkspace(), r = readiness(s), t = topsis(s), stable = sensitivity(s);
  const top = t?.rows.filter(x => x.rank === 1) ?? [], next = !r.locations || !r.definitions ? '/skenario' : !r.a?.consistent ? '/ahp' : r.missing.length ? '/matriks' : !t?.discriminating ? '/topsis' : '/anggaran';
  const blocked = s.locations.filter(a => eligibility(a, s.minC9 ?? 3));
  let plan: ReturnType<typeof phasePlan> | null = null;
  if (t?.discriminating && (s.budgets?.length || s.budget !== null))
    try {
      plan = phasePlan(t.rows.filter(a => !eligibility(a, s.minC9 ?? 3)).map(a => ({ id: a.id, score: a.score, cost: a.cost! })), s.budgets?.length ? s.budgets : [s.budget ?? 0], s.strategy ?? 'optimal');
    }
    catch { }
  const first = plan?.phases[0];
  return <>
    <Intro title="Ringkasan keputusan." body="Spatial Decision Intelligence · kebutuhan, kesiapan, dan investasi keamanan Jatinangor." />
    <div className="scenario-strip31">
      <div>
        <strong>
          {s.name}
        </strong>
        <small>
          {s.locations.length} alternatif aktif dari {data.locations.length} master · {s.criteria.length} kriteria · Flat AHP · simulasi/referensi</small>
      </div>
      <Link href="/skenario" className="text-action">Ganti skenario ↗</Link>
    </div>
    <Steps current="/dashboard" />
    <div className="decision-grid31 dashboard-hero350">
      <section className="focal31">
        <p className="kicker">Prioritas tertinggi</p>
        {t?.discriminating ? <>
          <div className="hero-result31">
            <h2>
              {top.map(x => x.id).join(' / ')}.</h2>
            <div>
              <span className="mono">
                {num(top[0].score)}
              </span>
              <p>Skor preferensi</p>
            </div>
          </div>
          <h3>
            {top.length === 1 ? top[0].name : 'Peringkat pertama bersama'}
          </h3>
          <p>Peringkat 1 dari {s.locations.length} kandidat · hasil relatif</p>
          {top.length === 1 && <div className="hero-photo-wrap36">
            <LocationPhoto candidate={top[0]} variant="hero" />
          </div>}
          <div className="focal-actions33">
            <button className="ws-button" onClick={() => setWhy(true)}>Mengapa prioritas ini? <Info size={16} />
            </button>
            {top.length === 1 && <button className="focal-link33" onClick={() => setPhotoDetail(true)}>Dokumentasi lokasi <ArrowUpRight size={16} />
            </button>}
            <Link href="/topsis" className="focal-link33">Detail perhitungan <ArrowUpRight size={16} />
            </Link>
          </div>
        </> : <>
          <h2>
            {t ? 'Tidak ada pembeda.' : 'Analisis belum siap.'}
          </h2>
          <p>
            {t ? 'Seluruh alternatif memiliki skor seri.' : 'Lengkapi data dan penilaian AHP sebelum hasil ditampilkan.'}
          </p>
          <Link href={next} className="ws-button">Lanjutkan analisis <ArrowRight size={16} />
          </Link>
        </>}
      </section>
      <section className="ws-dark">
        <p className="kicker">Rekomendasi fase pertama</p>
        <h2 className="mono ws-big-number">
          {first ? rupiah(first.cost) : '—'}
        </h2>
        <p>
          {first ? `${first.ids.length} lokasi · ${first.ids.join(', ') || 'Tidak ada kandidat'}` : t?.discriminating ? 'Tetapkan plafon anggaran yang valid' : 'Menunggu ranking valid'}
        </p>
        {first && <>
          <div className="progress31">
            <span style={{ width: `${first.budget ? first.cost / first.budget * 100 : 0}%` }} />
          </div>
          <p>Plafon {rupiah(first.budget)} · sisa {rupiah(first.budget - first.cost)}
          </p>
        </>}
        <Link href="/anggaran" className="ws-button">Lihat rencana ↗</Link>
      </section>
    </div>
    <div className="dashboard-middle350">
      <Card title="Urutan prioritas lokasi" sub="Skor TOPSIS skenario aktif. Bukan probabilitas kriminalitas.">
        {t ? <Ranking s={s} compact /> : <p className="ws-empty">Menunggu data yang valid.</p>}
      </Card>
      <Card title="Sebaran spasial" sub="Kandidat pada snapshot skenario aktif.">
        <OverviewMap
          locations={s.locations}
          ranks={Object.fromEntries(t?.discriminating ? t.rows.map(a => [a.id, a.rank]) : [])}
          hasRanking={!!t?.discriminating}
        />
      </Card>
    </div>
    <div className="dashboard-support350">
      <Card title="Kesiapan analisis">
        <ReadinessOverview s={s} />
      </Card>
      <Card title="Perlu perhatian">
        <div className="attention-list32">
          <div className="attention-count32">
            <strong className="mono">
              {String(blocked.length).padStart(2, '0')}
            </strong>
            <span>
              {blocked.length ? 'Kandidat perlu ditinjau' : 'Tidak ada kendala pada simulasi'}
            </span>
          </div>
          {blocked.slice(0, 3).map(a => <div className="attention-item32" key={a.id}>
            <span className="rank31 mono">
              {a.id}
            </span>
            <div>
              <strong>
                {a.name}
              </strong>
              <p>
                {eligibility(a, s.minC9 ?? 3)} · C9 {a.c9 ?? '—'}
              </p>
            </div>
          </div>)}
          {blocked.length > 3 && <p className="ws-help">+{blocked.length - 3} kandidat lain di Perencanaan.</p>}
        </div>
        <p className="ws-help">Kebutuhan pemasangan tidak sama dengan kesiapan teknis.</p>
        <div className="card-action32">
          <Next href={next}>
            {next === '/anggaran' ? 'Evaluasi kelayakan' : 'Lengkapi analisis'}
          </Next>
        </div>
      </Card>
      <Card title="Kestabilan keputusan" sub="Uji perubahan satu bobot ±20%">
        <h3 className="mono headline31">
          {stable && stable.cases.length ? num(stable.firstStable / stable.cases.length * 100, 1) + '%' : '—'}
        </h3>
        <p>Peringkat pertama tetap{stable ? ` · ${stable.firstStable}/${stable.cases.length} skenario` : ''}
        </p>
        <div className="card-action32">
          <Next href="/sensitivitas">Lihat sensitivitas</Next>
        </div>
      </Card>
    </div>
    {photoDetail && top.length === 1 && <LocationProfile
      candidate={{ ...top[0], scores: Object.fromEntries(s.criteria.map(c => [c.id, s.scores[key(top[0].id, c.id)] ?? null])) }}
      rank={top[0].rank}
      score={top[0].score}
      onClose={() => setPhotoDetail(false)}
    />} {why && t && top.length > 0 && <WhyPriority s={s} onClose={() => setWhy(false)} />}
  </>;
}
function WhyPriority({ s, onClose }: {
  s: Scenario;
  onClose: () => void;
}) {
  const t = topsis(s);
  const r = readiness(s);
  const top = t?.rows.filter(x => x.rank === 1) ?? [];
  const [id, setId] = useState(top[0]?.id ?? '');
  if (!t || !r.a || !t.discriminating)
    return null;
  const row = top.find(a => a.id === id) ?? top[0];
  const i = s.locations.findIndex(a => a.id === row.id);
  const values = s.criteria.map((c, j) => ({
    c,
    raw: t.raw[i][j],
    w: r.a!.weights[j],
    v: t.weighted[i][j],
    best: t.best[j],
    worst: t.worst[j],
    plus: (t.weighted[i][j] - t.best[j]) ** 2,
    minus: (t.weighted[i][j] - t.worst[j]) ** 2
  }));
  return <Dialog
    title={`Mengapa ${row.id} menjadi prioritas?`}
    sub="Penjelasan berdasarkan snapshot skenario aktif"
    onClose={onClose}
  >
    {top.length > 1 && <label>Peringkat seri <select value={id} onChange={e => setId(e.target.value)}>
      {top.map(a => <option key={a.id} value={a.id}>
        {label(a)}
      </option>)}
    </select>
    </label>}
    <div className="why-summary33">
      <strong className="mono">
        {num(row.score)}
      </strong>
      <div>
        <h3>
          {row.name}
        </h3>
        <p>Rank {row.rank} · D+ {num(row.positive)} · D− {num(row.negative)}
        </p>
      </div>
    </div>
    <p>Nilai preferensi = D− / (D+ + D−). Nilai kecil pada jarak ke ideal positif dan nilai besar pada jarak ke ideal negatif mendukung preferensi relatif.</p>
    <Table>
      <thead>
        <tr>
          <th>Kriteria</th>
          <th>Nilai ({row.id})</th>
          <th>Bobot</th>
          <th>Nilai terbobot</th>
          <th>Ideal +</th>
          <th>Selisih² ke ideal +</th>
          <th>Selisih² ke ideal −</th>
        </tr>
      </thead>
      <tbody>
        {values.map(v => <tr key={v.c.id}>
          <th>
            {v.c.id} · {v.c.name}
          </th>
          <td>
            {display(v.raw, 2)}
          </td>
          <td>
            {num(v.w * 100, 2)}%</td>
          <td>
            {num(v.v, 6)}
          </td>
          <td>
            {num(v.best, 6)}
          </td>
          <td>
            {num(v.plus, 8)}
          </td>
          <td>
            {num(v.minus, 8)}
          </td>
        </tr>)}
      </tbody>
    </Table>
    <p className="ws-help">Kontribusi kuadrat jarak menjelaskan mekanisme TOPSIS, bukan hubungan sebab-akibat atau risiko kriminalitas. Kelayakan dan biaya dinilai terpisah.</p>
    <Next href="/topsis">Buka detail TOPSIS</Next>
  </Dialog>;
}
