'use client';
import Link from 'next/link';
import { useState } from 'react';
import { MapPin } from 'lucide-react';
import { useWorkspace } from '@/components/workspace/store';
import { LocationPhoto, LocationProfile } from '@/components/workspace/imagery';
import { LocationEditor } from '@/components/workspace/location-editor';
import { rupiah } from '@/lib/workspace-demo';
import { withReserveEstimate, key, emptyCandidate, validScore, type Candidate } from '@/lib/analysis';
import { value, label, Intro, Card, Next, Table } from '@/components/workspace/shared';
export function MasterLocations() {
  const { data, setData } = useWorkspace();
  const [q, setQ] = useState(''), [group, setGroup] = useState('all'), [edit, setEdit] = useState<Candidate | null>(null), [profile, setProfile] = useState<Candidate | null>(null);
  const rows = data.locations.filter(a => (group === 'all' || a.group === group) && `${a.id} ${a.name} ${a.address}`.toLowerCase().includes(q.toLowerCase()));
  function save(clean: Candidate) {
    setData(d => ({
      ...d,
      locations: d.locations.some(a => a.id === clean.id) ? d.locations.map(a => a.id === clean.id ? clean : a) : [...d.locations, clean],
      nextA: Math.max(d.nextA, Number(clean.id.slice(1)) + 1)
    }));
    setEdit(null);
  }
  return <>
    <Intro
      title="Kandidat lokasi."
      body="A1–A5 adalah kandidat utama, A6–A13 cadangan. Tambahkan lokasi baru sesuai kebutuhan Jatinangor."
      action={<div className="ws-actions">
        <Link href="/peta" className="ws-button primary21">
          <MapPin size={17} />Tambah lewat peta</Link>
        <button className="ws-button ws-outline" onClick={() => setEdit(emptyCandidate(`A${data.nextA}`))}>Input manual</button>
      </div>}
    />
    {edit && <LocationEditor
      key={edit.id}
      candidate={edit}
      criteria={data.criteria}
      onSave={save}
      onClose={() => setEdit(null)}
    />}
    <section className="focal31">
      <p className="kicker">Inventaris Jatinangor</p>
      <h2>
        {data.locations.length} kandidat lokasi.</h2>
      <p>
        {data.locations.filter(a => a.lat !== null && a.lng !== null).length} memiliki koordinat referensi · {data.locations.filter(a => data.criteria.every(c => validScore(a.scores[c.id], c))).length} memiliki nilai kriteria lengkap.</p>
    </section>
    {data.locations.some(a => withReserveEstimate(a) !== a) && <div className="ws-notice">
      <div>
        <strong>Estimasi biaya cadangan tersedia</strong>
        <p>Isi biaya kosong A6–A13 sebagai asumsi simulasi. Snapshot lama tetap utuh.</p>
        <button className="ws-button ws-outline" onClick={() => {
          if (window.confirm("Isi estimasi simulasi pada master referensi yang masih kosong?"))
            setData(d => ({ ...d, locations: d.locations.map(withReserveEstimate) }));
        }}>Isi estimasi simulasi</button>
      </div>
    </div>}
    <Card title="Inventaris alternatif" sub={`${rows.length} lokasi · biaya awal merupakan estimasi simulasi`}>
      <div className="ws-filters">
        <label className="ws-search">
          <input
            aria-label="Cari lokasi"
            placeholder="Cari kode, nama atau alamat…"
            value={q}
            onChange={e => setQ(e.target.value)}
          />
        </label>
        <select aria-label="Kategori" value={group} onChange={e => setGroup(e.target.value)}>
          {[['all', 'Semua kategori'], ['Utama', 'Utama'], ['Cadangan', 'Cadangan'], ['Custom', 'Custom']].map(([v, n]) => <option key={v} value={v}>
            {n}
          </option>)}
        </select>
      </div>
      <Table>
        <thead>
          <tr>
            <th>Kode</th>
            <th>Nama lokasi</th>
            <th>Kategori</th>
            <th>Koordinat</th>
            <th>Biaya</th>
            <th>Aksi</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(a => <tr key={a.id}>
            <th className="mono">
              {a.id}
            </th>
            <td>
              <div className="location-cell36">
                <div className="photo-table-button36">
                  <LocationPhoto candidate={a} variant="table" />
                </div>
                <button type="button" className="location-name36" onClick={() => setProfile(a)}>
                  {a.name || 'Belum diisi'}
                </button>
              </div>
            </td>
            <td>
              <span className="category342">
                {a.group}
              </span>
            </td>
            <td>
              {a.lat === null ? '—' : `${a.lat.toFixed(5)}, ${a.lng?.toFixed(5)}`}
            </td>
            <td>
              {a.cost === null ? '—' : rupiah(a.cost)}
            </td>
            <td>
              <div className="ws-actions">
                <button className="text-action" onClick={() => {
                  setEdit(structuredClone(a));
                }}>Edit</button>
                {Number(a.id.slice(1)) > 13 && <button className="text-action" onClick={() => {
                  if (window.confirm(`Hapus ${a.id} dari master? Snapshot skenario tetap tersimpan.`))
                    setData(d => ({ ...d, locations: d.locations.filter(x => x.id !== a.id) }));
                }}>Hapus</button>}
              </div>
            </td>
          </tr>)}
        </tbody>
      </Table>
      {!rows.length && <p className="ws-empty">Tidak ada lokasi yang cocok.</p>}
    </Card>
    {profile && <LocationProfile
      candidate={profile}
      onClose={() => setProfile(null)}
      onEdit={() => {
        setEdit(profile);
        setProfile(null);
      }}
    />}
    <Next href="/kriteria">Kelola kriteria</Next>
  </>;
}
