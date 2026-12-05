'use client';
import { useWorkspace } from '@/components/workspace/store';
import { readiness, key, validScore } from '@/lib/analysis';
import { value, label, Intro, Card, Notice, Next, Table, Steps } from '@/components/workspace/shared';
export function MatrixPage() {
  const { active: s, update } = useWorkspace(), r = readiness(s);
  return <>
    <Intro title="Matriks keputusan." body="Masukkan nilai numerik sesuai satuan dan aturan konversi kriteria yang telah disepakati." />
    <Steps current="/matriks" />
    {!r.definitions && <Notice>Definisi kriteria belum lengkap. Lengkapi master lalu perbarui snapshot atau buat use case baru.</Notice>}
    <section className="focal31">
      <p className="kicker">Kelengkapan matriks</p>
      <h2 className="mono">
        {s.locations.length * s.criteria.length - r.missing.length}/{s.locations.length * s.criteria.length}
      </h2>
      <p>
        {r.missing.length ? `${r.missing.length} nilai perlu diperiksa.` : "Semua nilai memenuhi skala yang ditetapkan."}
      </p>
    </section>
    <Card title={`${s.locations.length} × ${s.criteria.length} nilai`} sub={`${r.missing.length} nilai kosong atau di luar skala.`}>
      <Table>
        <thead>
          <tr>
            <th>Alternatif</th>
            {s.criteria.map(c => <th key={c.id}>
              {c.id}
              <small className="ws-id">
                {c.name || 'Belum diisi'} · {c.unit || '—'}
              </small>
            </th>)}
          </tr>
        </thead>
        <tbody>
          {s.locations.map(l => <tr key={l.id}>
            <th>
              {label(l)}
            </th>
            {s.criteria.map(c => <td key={c.id}>
              <input
                className="matrix21"
                aria-label={`${l.id} ${c.id}`}
                aria-invalid={!validScore(s.scores[key(l.id, c.id)], c)}
                type="number"
                min={Math.max(0, c.min ?? 0)}
                max={c.max ?? undefined}
                step="any"
                value={s.scores[key(l.id, c.id)] ?? ''}
                onChange={e => {
                  const v = value(e.target.value);
                  update(x => ({ ...x, scores: { ...x.scores, [key(l.id, c.id)]: v } }));
                }}
              />
            </td>)}
          </tr>)}
        </tbody>
      </Table>
      <p className="ws-help">Nilai kosong berbeda dengan nol. Nilai negatif tidak didukung oleh mesin generik ini. Perhitungan berubah otomatis jika input berubah.</p>
    </Card>
    <Next href="/topsis">Lanjutkan TOPSIS</Next>
  </>;
}
