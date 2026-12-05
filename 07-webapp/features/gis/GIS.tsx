'use client';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { useState, useEffect } from 'react';
import { Plus, Download, MapPin, CheckCircle2 } from 'lucide-react';
import { useWorkspace } from '@/components/workspace/store';
import { Dialog } from '@/components/workspace/dialog';
import { LocationEditor } from '@/components/workspace/location-editor';
import { rupiah } from '@/lib/workspace-demo';
import { eligibility, readPointEvidence, type EvidencePoint } from '@/lib/decision';
import { addCandidateSnapshot, topsis, key, emptyCandidate, geojson, type Candidate, type Scenario } from '@/lib/analysis';
import { display, value, label, download, Intro, Card, Notice, Next, Metric, Steps } from '@/components/workspace/shared';
const MapView = dynamic(() => import('@/components/workspace/map-view'), { ssr: false, loading: () => <div className="osm-map ws-empty">Memuat peta…</div> });
export function GIS() {
  const { data, active: s, setData } = useWorkspace(), [mode, setMode] = useState<'explore' | 'results'>('explore'), [filter, setFilter] = useState('active'), [compare, setCompare] = useState(false), [draft, setDraft] = useState<{
    lat: number;
    lng: number;
  } | null>(null), [picking, setPicking] = useState(false), [edit, setEdit] = useState<Candidate | null>(null), [moveId, setMoveId] = useState<string | null>(null), [cameras, setCameras] = useState<EvidencePoint[]>([]), [pois, setPois] = useState<EvidencePoint[]>([]), [evidenceError, setEvidenceError] = useState('');
  async function importEvidence(file: File | undefined, kind: 'camera' | 'poi') {
    if (!file)
      return;
    try {
      if (file.size > 5000000)
        throw new Error('Maksimal 5 MB.');
      const points = readPointEvidence(JSON.parse(await file.text()));
      if (kind === 'camera')
        setCameras(points);
      else
        setPois(points);
      setEvidenceError('');
    }
    catch (e) {
      setEvidenceError(e instanceof Error ? e.message : 'File tidak valid');
    }
  }
  const t = topsis(s), ranks = Object.fromEntries(t?.discriminating ? t.rows.map(a => [a.id, a.rank]) : []), scores = Object.fromEntries(t?.discriminating ? t.rows.map(a => [a.id, a.score]) : []), activeIds = s.locations.map(a => a.id), blocked = s.locations.filter(a => eligibility(a, s.minC9 ?? 3));
  const masterMode = filter === 'all' || filter === 'reserve';
  const visible = filter === 'all' ? data.locations : filter === 'reserve' ? data.locations.filter(a => !activeIds.includes(a.id)) : filter === 'selected' ? s.locations.filter(a => s.selected.includes(a.id)) : filter === 'attention' ? blocked : s.locations;
  const rows = masterMode ? visible : visible.map(a => ({ ...a, scores: Object.fromEntries(s.criteria.map(c => [c.id, s.scores[key(a.id, c.id)] ?? null])) }));
  const top = t?.discriminating ? t.rows.filter(a => a.rank === 1).map(a => a.id).join(' / ') : '—';
  function changeMode(next: 'explore' | 'results') {
    setMode(next);
    setFilter('active');
    setDraft(null);
    setMoveId(null);
    setPicking(false);
  }
  useEffect(() => {
    const sync = () => {
      if (window.location.hash === '#hasil')
        changeMode('results');
    };
    sync();
    window.addEventListener('hashchange', sync);
    return () => window.removeEventListener('hashchange', sync);
  }, []);
  function save(clean: Candidate) {
    setData(d => ({
      ...d,
      locations: d.locations.some(a => a.id === clean.id) ? d.locations.map(a => a.id === clean.id ? clean : a) : [...d.locations, clean],
      nextA: Math.max(d.nextA, Number(clean.id.slice(1)) + 1)
    }));
    if (!data.locations.some(a => a.id === clean.id) && window.confirm(`Lokasi ${clean.id} disimpan ke master. Masukkan juga ke skenario baru berdasarkan skenario aktif?`)) {
      const fresh = addCandidateSnapshot(s, clean, crypto.randomUUID());
      setData(d => ({ ...d, active: fresh.id, scenarios: [...d.scenarios, fresh] }));
      setFilter("active");
    }
    setEdit(null);
    setDraft(null);
    setMoveId(null);
    setPicking(false);
  }
  return <>
    <Intro
      title="Peta kandidat CCTV."
      body="MapLibre + OpenFreeMap · eksplorasi prioritas dan bukti spasial Jatinangor."
      action={<button className="ws-button ws-outline" onClick={() => download('siprio-lokasi.geojson', JSON.stringify(geojson(rows, masterMode || mode === 'explore' ? {} : ranks, masterMode || mode === 'explore' ? [] : s.selected), null, 2))}>
        <Download size={16} />GeoJSON</button>}
    />
    <Steps current="/peta" />
    <div className="map-mode33" aria-label="Mode peta">
      <button
        type="button"
        aria-pressed={mode === 'explore'}
        onClick={() => changeMode('explore')}
      >
        <MapPin size={19} />
        <span>
          <strong>Eksplorasi lokasi</strong>
          <small>Sebelum analisis · pilih dan kelola kandidat</small>
        </span>
      </button>
      <button
        type="button"
        aria-pressed={mode === 'results'}
        onClick={() => changeMode('results')}
      >
        <CheckCircle2 size={19} />
        <span>
          <strong>Hasil analisis</strong>
          <small>Setelah TOPSIS · evaluasi prioritas spasial</small>
        </span>
      </button>
    </div>
    <div className="map-stats33">
      <Metric title="Kandidat aktif" n={s.locations.length} sub={s.name} />
      <Metric title="Total kandidat" n={data.locations.length} sub="Seluruh kandidat" />
      <Metric title="Perlu perhatian" n={blocked.length} sub="C9, teknis atau RAB" />
      <Metric
        title="Prioritas tertinggi"
        n={top}
        sub={t?.discriminating ? 'Hasil skenario aktif' : 'Menunggu hasil valid'}
      />
    </div>
    <Card title={mode === 'explore' ? 'Jelajahi kandidat.' : 'Tinjau hasil prioritas.'} sub={`${rows.filter(a => a.lat !== null && a.lng !== null).length} titik memiliki koordinat referensi · Pilih marker untuk ringkasan.`}>
      <div className="map-toolbar33">
        <label> Tampilkan <select
          aria-label="Filter peta"
          value={filter}
          onChange={e => {
            setFilter(e.target.value);
            setDraft(null);
            setPicking(false);
            setMoveId(null);
          }}
        >
          <option value="active">Kandidat aktif</option>
          {mode === 'explore' && <>
            <option value="all">Semua kandidat</option>
            <option value="reserve">Di luar skenario</option>
          </>}
          <option value="attention">Perlu perhatian</option>
          {mode === 'results' && <option value="selected">Pilihan anggaran tersimpan</option>}
        </select>
        </label>
        <div className="ws-actions">
          {mode === 'explore' && <button className="ws-button primary21" onClick={() => {
            setFilter('all');
            setMoveId(null);
            setDraft(null);
            setPicking(true);
          }}>
            <Plus size={16} />Tambah titik</button>}
          <button
            className="ws-button ws-outline"
            disabled={s.locations.length < 2}
            onClick={() => setCompare(true)}
          >Bandingkan 2 titik</button>
        </div>
      </div>
      {picking && <div className="pick-instruction32">
        <MapPin size={20} />
        <div>
          <strong>
            {draft ? "Titik dipilih" : "Klik lokasi yang ingin ditambahkan"}
          </strong>
          <p>
            {draft ? "Geser pin untuk koreksi, lalu pilih Isi detail titik." : "Koordinat akan terisi otomatis dari peta."}
          </p>
        </div>
      </div>}
      {mode === 'results' && !t?.discriminating && <Notice>Ranking belum tersedia atau tidak memiliki pembeda. Lengkapi penilaian terlebih dahulu. <Link href="/topsis" className="text-action">Buka TOPSIS ↗</Link>
      </Notice>}
      <MapView
        rows={rows}
        activeIds={activeIds}
        recommended={mode === 'results' && !masterMode ? s.selected : []}
        ranks={mode === 'results' && !masterMode ? ranks : {}}
        scores={mode === 'results' && !masterMode ? scores : {}}
        resultMode={mode === 'results'}
        masterMode={masterMode}
        minC9={s.minC9 ?? 3}
        onEdit={id => {
          const a = data.locations.find(x => x.id === id);
          if (a) {
            setDraft(null);
            setEdit(structuredClone(a));
          }
        }}
        editableIds={data.locations.map(a => a.id)}
        onMove={id => {
          const a = data.locations.find(x => x.id === id);
          if (a?.lat != null && a.lng != null) {
            setMode('explore');
            setFilter("all");
            setMoveId(id);
            setPicking(true);
            setDraft({ lat: a.lat, lng: a.lng });
          }
        }}
        picking={picking}
        draft={draft}
        onDraft={setDraft}
        onConfirmDraft={(hint) => {
          if (!draft)
            return;
          const base = moveId ? data.locations.find(a => a.id === moveId) : null;
          setEdit({
            ...base ?? emptyCandidate(`A${data.nextA}`),
            ...draft,
            ...(!base && hint ? {
              name: hint.name,
              address: hint.address,
              notes: "Saran nama dari label peta OpenStreetMap; periksa sebelum menyimpan."
            } : {})
          });
          setPicking(false);
        }}
        onCancelDraft={() => {
          setDraft(null);
          setPicking(false);
          setMoveId(null);
        }}
        onInclude={id => {
          const a = data.locations.find(x => x.id === id);
          if (!a || activeIds.includes(id))
            return;
          if (!window.confirm(`Buat skenario baru dari ${s.name} dengan tambahan ${id}? Hasil lama tetap tersimpan; ranking dihitung ulang.`))
            return;
          const fresh = addCandidateSnapshot(s, a, crypto.randomUUID());
          setData(d => ({ ...d, active: fresh.id, scenarios: [...d.scenarios, fresh] }));
          setFilter('active');
        }}
        cameras={cameras}
        pois={pois}
      />
    </Card>
    <div className="map-next33">
      <div>
        <strong>
          {mode === 'explore' ? 'Sudah meninjau kandidat?' : 'Siap menyusun rencana pemasangan?'}
        </strong>
        <p>
          {mode === 'explore' ? 'Lengkapi data dan bobot sebelum menghitung prioritas.' : 'Gunakan hasil prioritas bersama kelayakan teknis dan plafon anggaran.'}
        </p>
      </div>
      <Next href={mode === 'explore' ? '/ahp' : '/anggaran'}>
        {mode === 'explore' ? 'Lanjutkan AHP' : 'Rencanakan anggaran'}
      </Next>
    </div>
    <Card title="Bukti spasial tambahan" sub="Impor titik GeoJSON WGS84 secara lokal; data hanya untuk sesi halaman ini.">
      <Notice>Gunakan data yang boleh dianalisis. Pengukuran jarak dan POI di popup tidak otomatis menggantikan C7 atau C8.</Notice>
      <div className="ws-actions">
        <label className="ws-button ws-outline file21">Impor CCTV eksisting ({cameras.length})<input
          type="file"
          accept=".json,.geojson,application/json"
          onChange={e => {
            void importEvidence(e.target.files?.[0], 'camera');
            e.target.value = '';
          }}
        />
        </label>
        <label className="ws-button ws-outline file21">Impor fasilitas ({pois.length})<input
          type="file"
          accept=".json,.geojson,application/json"
          onChange={e => {
            void importEvidence(e.target.files?.[0], 'poi');
            e.target.value = '';
          }}
        />
        </label>
        <button className="ws-button ws-outline" onClick={() => {
          setCameras([]);
          setPois([]);
          setEvidenceError('');
        }}>Bersihkan layer</button>
      </div>
      {evidenceError && <p role="alert">
        {evidenceError}
      </p>}
    </Card>
    {compare && <CompareLocations s={s} onClose={() => setCompare(false)} />}
    {edit && <LocationEditor
      key={edit.id}
      candidate={edit}
      criteria={data.criteria}
      onSave={save}
      onClose={() => {
        setEdit(null);
        setDraft(null);
        setPicking(false);
        setMoveId(null);
      }}
    />}
  </>;
}
function CompareLocations({ s, onClose }: {
  s: Scenario;
  onClose: () => void;
}) {
  const [left, setLeft] = useState(s.locations[0]?.id ?? ''), [right, setRight] = useState(s.locations[1]?.id ?? ''), [tab, setTab] = useState<'summary' | 'criteria'>('summary'), [page, setPage] = useState(0);
  const a = s.locations.find(x => x.id === left), b = s.locations.find(x => x.id === right), t = topsis(s), rank = (id: string) => t?.discriminating ? t.rows.find(x => x.id === id) : undefined;
  const metrics = (l: Candidate) => [display(rank(l.id)?.score), String(rank(l.id)?.rank ?? '—'), String(l.c9 ?? '—'), l.cost === null ? '—' : rupiah(l.cost), eligibility(l, s.minC9 ?? 3) ?? 'Lolos syarat input'];
  const ma = a ? metrics(a) : [], mb = b ? metrics(b) : [], pages = Math.max(1, Math.ceil(s.criteria.length / 8));
  return <Dialog
    title="Bandingkan dua titik."
    sub="Perbandingan dalam skenario aktif"
    onClose={onClose}
    variant="compare"
  >
    <div className="compare-select33">
      {[{ id: left, set: setLeft, other: right, label: 'Lokasi pertama' }, { id: right, set: setRight, other: left, label: 'Lokasi kedua' }].map(x => <label key={x.label}>
        {x.label}
        <select value={x.id} onChange={e => x.set(e.target.value)}>
          {s.locations.filter(l => l.id !== x.other).map(l => <option key={l.id} value={l.id}>
            {label(l)}
          </option>)}
        </select>
      </label>)}
    </div>
    <div className="compare-tabs351" role="group" aria-label="Tampilan perbandingan">
      <button type="button" aria-pressed={tab === 'summary'} onClick={() => setTab('summary')}>Ringkasan</button>
      <button
        type="button"
        aria-pressed={tab === 'criteria'}
        onClick={() => {
          setTab('criteria');
          setPage(0);
        }}
      >Nilai kriteria ({s.criteria.length})</button>
    </div>
    {a && b && <table className="compare-table351">
      <thead>
        <tr>
          <th scope="col">Indikator</th>
          <th scope="col">
            {a.id}
            <small>
              {a.name}
            </small>
          </th>
          <th scope="col">
            {b.id}
            <small>
              {b.name}
            </small>
          </th>
        </tr>
      </thead>
      <tbody>
        {tab === 'summary' ? ['Skor TOPSIS', 'Peringkat', 'Kelayakan C9', 'Estimasi biaya', 'Status'].map((n, i) => <tr key={n} className={i === 0 ? 'compare-score351' : ''}>
          <th scope="row">
            {n}
          </th>
          <td>
            {ma[i]}
          </td>
          <td>
            {mb[i]}
          </td>
        </tr>) : s.criteria.slice(page * 8, page * 8 + 8).map(c => <tr key={c.id}>
          <th scope="row">
            {c.id} · {c.name}
            <small>
              {c.unit}
            </small>
          </th>
          <td>
            {display(s.scores[key(a.id, c.id)], 2)}
          </td>
          <td>
            {display(s.scores[key(b.id, c.id)], 2)}
          </td>
        </tr>)}
      </tbody>
    </table>}
    {tab === 'criteria' && pages > 1 && <div className="compare-pages351">
      <button
        className="ws-button ws-outline"
        disabled={page === 0}
        onClick={() => setPage(p => p - 1)}
      >Sebelumnya</button>
      <span>
        {page + 1} / {pages}
      </span>
      <button
        className="ws-button ws-outline"
        disabled={page === pages - 1}
        onClick={() => setPage(p => p + 1)}
      >Berikutnya</button>
    </div>}
    <p className="ws-help">C9 dan biaya dinilai terpisah dari skor TOPSIS.</p>
  </Dialog>;
}
