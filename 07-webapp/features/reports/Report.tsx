'use client';
import Link from 'next/link';
import { useState } from 'react';
import { ArrowRight, Download, Info } from 'lucide-react';
import { useWorkspace } from '@/components/workspace/store';
import { exportCalculationReport } from '@/lib/calculation-report';
import { rupiah } from '@/lib/workspace-demo';
import { eligibility, phasePlan } from '@/lib/decision';
import { migrateCurrentWorkspace } from '@/lib/location-review';
import { sensitivity, ahp, topsis, readiness, scenario, budgetSummary, csv, isWorkspace } from '@/lib/analysis';
import { num, value, label, download, Intro, Card, Steps, Ranking } from '@/components/workspace/shared';
export function Report() {
  const { data, active: s, setData } = useWorkspace(), t = topsis(s), a = readiness(s).a, b = budgetSummary(s), [msg, setMsg] = useState('');
  return <>
    <Intro
      title="Laporan analisis."
      body="Ekspor snapshot dan ringkasan hasil. Simpan cadangan lokal sebelum mengganti perangkat."
      action={<button className="ws-button ws-outline" onClick={() => window.print()}>Cetak laporan</button>}
    />
    <Steps current="/laporan" />
    <section className="focal31">
      <p className="kicker">Ringkasan rekomendasi</p>
      <h2>
        {t?.discriminating ? t.rows.filter(a => a.rank === 1).map(a => a.id).join(" / ") : "Belum ada prioritas"}
      </h2>
      <p>
        {s.selected.length ? `Pilihan fase pertama: ${s.selected.join(", ")}` : "Pilihan anggaran belum diterapkan."}
      </p>
    </section>
    <Card title={s.name} sub={`Jatinangor · ${s.locations.length} alternatif · ${s.criteria.length} kriteria`}>
      <div className="report-summary342">
        <div>
          <small>Konsistensi AHP</small>
          <strong>
            {a ? num(a.cr * 100, 2) + '%' : '—'}
          </strong>
          <span className={a?.consistent ? 'status-good31' : 'status-warn31'}>
            {a ? a.consistent ? 'Konsisten' : 'Perlu revisi' : 'Belum lengkap'}
          </span>
        </div>
        <div>
          <small>Ranking TOPSIS</small>
          <strong>
            {t?.discriminating ? `${t.rows.length} lokasi` : t ? 'Seri' : '—'}
          </strong>
          <span>
            {t?.discriminating ? 'Hasil tersedia' : t ? 'Tidak membedakan lokasi' : 'Belum tersedia'}
          </span>
        </div>
        <div>
          <small>Plafon fase 1</small>
          <strong>
            {(s.budgets?.[0] ?? s.budget) === null ? 'Belum diatur' : rupiah((s.budgets?.[0] ?? s.budget)!)}
          </strong>
          <span>Parameter alokasi</span>
        </div>
        <div>
          <small>Pilihan pemasangan</small>
          <strong>
            {s.selected.length ? b.complete ? rupiah(b.total) : 'Biaya belum lengkap' : 'Belum dipilih'}
          </strong>
          <span>
            {s.selected.length ? `${s.selected.length} lokasi · ${s.selected.join(', ')}` : 'Terapkan rencana atau pilih manual'}
          </span>
        </div>
      </div>
      {!s.selected.length && <div className="report-next342">
        <Info size={18} />
        <span>Ranking dan rekomendasi belum berarti keputusan pemasangan telah dipilih.</span>
        <Link className="text-action" href="/anggaran">Atur anggaran <ArrowRight size={16} />
        </Link>
      </div>}
      <Ranking s={s} />
      <p className="ws-help">Hasil simulasi/referensi. Snapshot menyimpan metode, penilaian dan parameter; tidak menggantikan survei atau persetujuan pemasangan.</p>
      <div className="ws-actions">
        <button
          disabled={!t}
          className="ws-button primary21"
          onClick={() => {
            if (t)
              download('siprio-ranking.csv', csv([['Kode', 'Nama', 'Rank', 'Skor', 'Biaya', 'Dipilih'], ...t.rows.map(l => [l.id, l.name, l.rank, l.score, l.cost ?? '', s.selected.includes(l.id) ? 'Ya' : 'Tidak'])]), 'text/csv;charset=utf-8');
          }}
        >
          <Download size={16} />Ranking CSV</button>
        <button className="ws-button primary21" onClick={() => download('siprio-perhitungan.html', exportCalculationReport(s), 'text/html;charset=utf-8')}>
          <Download size={16} />Laporan langkah demi langkah (HTML)</button>
        <button className="ws-button ws-outline" onClick={() => download('siprio-skenario.json', JSON.stringify({
          engine: '3.4.0',
          status: 'SIMULASI/REFERENSI',
          scenario: s,
          ahp: a,
          topsis: t,
          sensitivity: sensitivity(s),
          allocation: t?.discriminating ? (() => {
            try {
              return phasePlan(t.rows.filter(x => !eligibility(x, s.minC9 ?? 3)).map(x => ({ id: x.id, score: x.score, cost: x.cost! })), s.budgets?.length ? s.budgets : [s.budget ?? 0], s.strategy ?? 'optimal');
            }
            catch {
              return null;
            }
          })() : null
        }, null, 2))}>Snapshot + audit JSON</button>
      </div>
    </Card>
    <Card title="Cadangan workspace" sub="Seluruh master data dan riwayat skenario. Impor menggantikan workspace lokal.">
      <div className="ws-actions">
        <button className="ws-button" onClick={() => download('siprio-workspace.json', JSON.stringify(data, null, 2))}>Ekspor cadangan</button>
        <label className="ws-button ws-outline file21">Impor cadangan<input
          type="file"
          accept="application/json,.json"
          onChange={async (e) => {
            const f = e.target.files?.[0];
            e.target.value = '';
            if (!f)
              return;
            try {
              const parsed: unknown = JSON.parse(await f.text());
              if (!isWorkspace(parsed))
                throw new Error('Format workspace 3.1 tidak valid (arsip versi lama tidak dapat diimpor langsung)');
              if (window.confirm('Ganti seluruh workspace dengan cadangan ini?')) {
                setData(migrateCurrentWorkspace(parsed));
                setMsg('Cadangan berhasil dimuat.');
              }
            }
            catch {
              setMsg('Gagal membaca cadangan: gunakan backup versi 3.1. Arsip lama tidak dikonversi otomatis.');
            }
          }}
        />
        </label>
      </div>
      {msg && <p role="status">
        {msg}
      </p>}
    </Card>
  </>;
}
