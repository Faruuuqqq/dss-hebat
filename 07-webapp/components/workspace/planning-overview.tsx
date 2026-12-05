'use client';
import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, CheckCircle2, Circle, Info } from 'lucide-react';
import { decisionReadiness, rabBreakdown } from '@/lib/planning-overview';
import { rupiah } from '@/lib/workspace-demo';
import type { Scenario } from '@/lib/analysis';
export function ReadinessOverview({ s }: {
  s: Scenario;
}) {
  const d = decisionReadiness(s);
  const rows = [{
    name: 'Alternatif & kriteria',
    v: `${s.locations.length} · ${s.criteria.length}`,
    ok: !!(d.r.locations && d.r.definitions),
    href: '/skenario'
  }, {
    name: 'Koordinat referensi',
    v: `${d.geo}/${s.locations.length}`,
    ok: s.locations.length > 0 && d.geo === s.locations.length,
    href: '/peta'
  }, {
    name: 'Penilaian AHP',
    v: `${d.pairCount}/${d.pairTotal}`,
    ok: d.pairTotal > 0 && d.pairCount === d.pairTotal,
    href: '/ahp'
  }, {
    name: 'Konsistensi AHP',
    v: d.r.a ? `${(d.r.a.cr * 100).toLocaleString('id-ID', { maximumFractionDigits: 4 })}%` : 'Belum tersedia',
    ok: !!d.r.a?.consistent,
    href: '/ahp'
  }, {
    name: 'Matriks keputusan',
    v: `${d.filled}/${d.values}`,
    ok: d.values > 0 && d.filled === d.values,
    href: '/matriks'
  }, {
    name: 'Ranking TOPSIS',
    v: d.t?.discriminating ? 'Tersedia' : d.t ? 'Tidak ada pembeda' : 'Belum tersedia',
    ok: !!d.t?.discriminating,
    href: '/topsis'
  }, {
    name: 'Pilihan pemasangan',
    v: d.selectedValid ? `${d.chosen} lokasi` : 'Belum ditetapkan / perlu ditinjau',
    ok: d.selectedValid,
    href: '/anggaran'
  }];
  return <div className="readiness350">
    <div className={'readiness-head350 ' + (d.t?.discriminating ? 'ready350' : '')}>
      <Info size={19} />
      <div>
        <strong>
          {d.t?.discriminating ? 'Hasil prioritas tersedia' : 'Analisis perlu dilengkapi'}
        </strong>
        <p>
          {d.t?.discriminating ? 'Kesiapan komputasi, bukan validasi lapangan.' : 'Lengkapi tahapan yang belum siap.'}
        </p>
      </div>
    </div>
    {rows.map(x => <Link href={x.href} className="readiness-row350" key={x.name}>
      {x.ok ? <CheckCircle2 size={17} className="ready-icon350" /> : <Circle size={17} />}
      <span>
        {x.name}
      </span>
      <strong>
        {x.v}
      </strong>
      <ArrowRight size={14} className="readiness-arrow350" />
    </Link>)}
  </div>;
}
export function RabAssumptions({ s }: {
  s?: Scenario;
}) {
  const [chosen, setChosen] = useState('');
  const selected = s?.locations.find(a => a.id === chosen) ?? s?.locations[0];
  const total = s ? selected?.cost ?? null : 7000000;
  const breakdown = rabBreakdown(total);
  return <section className="rab350">
    <p>Asumsi satu paket infrastruktur CCTV outdoor. Total biaya simulasi dipertahankan; rincian dialokasikan secara proporsional terhadap paket referensi Rp7 juta. Bukan harga vendor, volume pekerjaan, atau RAB survei.</p>
    {s && <label>Pilih alternatif <select value={selected?.id ?? ''} onChange={e => setChosen(e.target.value)}>
      {s.locations.map(a => <option key={a.id} value={a.id}>
        {a.id} · {a.name}
      </option>)}
    </select>
    </label>}
    <div className="rab-total350">
      <small>
        {s ? 'Estimasi paket kandidat' : 'Paket referensi'}
      </small>
      <strong className="mono">
        {total === null ? 'Belum diisi' : rupiah(total)}
      </strong>
    </div>
    {breakdown ? <>
      <div className="rab-meter350" aria-hidden="true">
        {breakdown.map((x, i) => <span key={x.name} style={{ width: `${x.amount / total! * 100}%`, background: ['#0062d3', '#00479c', '#648ab8', '#92acc9', '#bbcbde', '#0b1220', '#a2a9b5'][i] }} />)}
      </div>
      <dl>
        {breakdown.map(x => <div key={x.name}>
          <dt>
            {x.name}
          </dt>
          <dd className="mono">
            {rupiah(x.amount)}
          </dd>
        </div>)}
      </dl>
    </> : <p>Rincian belum tersedia untuk biaya kosong atau tidak valid.</p>}
    <small>Biaya operasional berulang, pajak, dan pekerjaan khusus belum dimodelkan terpisah. Cadangan menerima selisih pembulatan rupiah.</small>
  </section>;
}
