'use client';
import { useState, useEffect, useRef, type FormEvent } from 'react';
import { Dialog } from './dialog';
import { validScore, type Candidate, type Criterion } from '@/lib/analysis';
const val = (s: string) => s.trim() === '' ? null : Number(s);
export function LocationEditor({ candidate, criteria, onSave, onClose }: {
  candidate: Candidate;
  criteria: Criterion[];
  onSave: (a: Candidate) => void;
  onClose: () => void;
}) {
  const [draft, setDraft] = useState(() => structuredClone(candidate)), [tab, setTab] = useState<'info' | 'scores' | 'technical'>('info'), [error, setError] = useState(''), [lookup, setLookup] = useState(''), [loading, setLoading] = useState(false);
  async function lookupAddress() {
    if (draft.lat === null || draft.lng === null || loading)
      return;
    const lat = draft.lat, lng = draft.lng;
    setLoading(true);
    setLookup('');
    try {
      const res = await fetch('/api/reverse-geocode', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lat, lng })
      });
      const payload = await res.json();
      if (!res.ok) {
        setLookup(payload.message || 'Alamat tidak ditemukan. Isi manual.');
        return;
      }
      setDraft(current => current.lat === lat && current.lng === lng ? {
        ...current,
        name: current.name === draft.name ? (payload.name || current.name) : current.name,
        address: current.address === draft.address ? (payload.address || current.address) : current.address,
        notes: [current.notes, 'Saran alamat Geoapify / OpenStreetMap; belum diverifikasi.'].filter(Boolean).join(' · ')
      } : current);
      setLookup('Saran alamat ditemukan. Periksa nama dan alamat sebelum menyimpan.');
    }
    catch {
      setLookup('Pencarian gagal. Isi atau koreksi alamat secara manual.');
    }
    finally {
      setLoading(false);
    }
  }
  const auto = useRef(false);
  useEffect(() => {
    if (!auto.current && !candidate.source && candidate.lat !== null && candidate.lng !== null) {
      auto.current = true;
      void lookupAddress();
    }
  }, []);
  const dirty = JSON.stringify(candidate) !== JSON.stringify(draft);
  function close() {
    if (!dirty || window.confirm('Buang perubahan yang belum disimpan?'))
      onClose();
  }
  function save(e: FormEvent) {
    e.preventDefault();
    if (!draft.name.trim()) {
      setError('Nama lokasi wajib diisi.');
      setTab('info');
      return;
    }
    if ((draft.lat === null) !== (draft.lng === null) || draft.lat !== null && (!Number.isFinite(draft.lat) || Math.abs(draft.lat) > 85) || draft.lng !== null && (!Number.isFinite(draft.lng) || Math.abs(draft.lng) > 180)) {
      setError('Koordinat harus lengkap dan valid (latitude ±85°, longitude ±180°).');
      setTab('info');
      return;
    }
    if (draft.photo && !/^https?:\/\//i.test(draft.photo)) {
      setError('URL foto harus http atau https.');
      setTab('info');
      return;
    }
    if (draft.c9 != null && (!Number.isInteger(draft.c9) || draft.c9 < 1 || draft.c9 > 5) || draft.cost !== null && (!Number.isSafeInteger(draft.cost) || draft.cost <= 0)) {
      setError('C9 harus 1–5; biaya harus bilangan bulat positif atau kosong.');
      setTab('technical');
      return;
    }
    if (criteria.some(c => draft.scores[c.id] != null && !validScore(draft.scores[c.id], c))) {
      setError('Periksa nilai kriteria sesuai satuan dan skala.');
      setTab('scores');
      return;
    }
    onSave({
      ...draft,
      name: draft.name.trim(),
      source: 'Input pengguna · belum diverifikasi',
      costSource: draft.cost === candidate.cost ? candidate.costSource : 'Estimasi / RAB input pengguna · belum diverifikasi'
    });
  }
  return <Dialog
    title={`${candidate.source ? 'Edit' : 'Tambah'} lokasi · ${candidate.id}`}
    onClose={onClose}
    dirty={dirty}
  >
    <form className="ws-fields" onSubmit={save} noValidate>
      <details className="variables34 provenance342">
        <summary>Sumber data dan status verifikasi</summary>
        <p>
          {candidate.source ?? 'Input baru · belum diverifikasi'}
        </p>
        <p>Biaya: {candidate.costSource ?? 'Belum ada sumber RAB terverifikasi'}
        </p>
        <p>Koordinat dan skor referensi perlu diperiksa terhadap survei sebelum digunakan sebagai rekomendasi lapangan.</p>
      </details>
      <div className="dialog-tabs" role="group" aria-label="Bagian form">
        {([['info', 'Informasi'], ['scores', 'Kriteria'], ['technical', 'Kelayakan & RAB']] as const).map(([id, n]) => <button type="button" key={id} aria-pressed={tab === id} onClick={() => setTab(id)}>
          {n}
        </button>)}
      </div>
      {tab === 'info' ? <div className="ws-form-grid">
        <div className="address-lookup351">
          <button
            className="ws-button ws-outline"
            type="button"
            disabled={loading || draft.lat === null || draft.lng === null}
            onClick={() => void lookupAddress()}
          >
            {loading ? 'Mencari alamat…' : 'Cari alamat dari koordinat'}
          </button>
          <small>Label jalan dari peta adalah saran. Pencarian alamat lengkap opsional melalui Geoapify (<a href="https://www.geoapify.com/" target="_blank" rel="noreferrer">© Geoapify</a> / <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">© OpenStreetMap</a>).</small>
          {lookup && <p role="status">
            {lookup}
          </p>}
        </div>
        <label>Nama lokasi<input value={draft.name} onChange={e => setDraft({ ...draft, name: e.target.value })} />
        </label>
        <label>Kategori<select
          disabled={Number(draft.id.slice(1)) <= 13}
          value={draft.group}
          onChange={e => setDraft({ ...draft, group: e.target.value as Candidate['group'] })}
        >
          {['Utama', 'Cadangan', 'Custom'].map(x => <option key={x}>
            {x}
          </option>)}
        </select>
        </label>
        <label>Desa / alamat<input value={draft.address} onChange={e => setDraft({ ...draft, address: e.target.value })} />
        </label>
        <label>Latitude<input
          type="number"
          step="any"
          value={draft.lat ?? ''}
          onChange={e => setDraft({ ...draft, lat: val(e.target.value) })}
        />
        </label>
        <label>Longitude<input
          type="number"
          step="any"
          value={draft.lng ?? ''}
          onChange={e => setDraft({ ...draft, lng: val(e.target.value) })}
        />
        </label>
        <label>URL dokumentasi<input value={draft.photo} onChange={e => setDraft({ ...draft, photo: e.target.value })} />
        </label>
        <label>Catatan survei<textarea value={draft.notes} onChange={e => setDraft({ ...draft, notes: e.target.value })} />
        </label>
      </div> : tab === 'scores' ? <div className="editor-scores">
        <p className="ws-help">Kosong berarti belum diketahui, bukan nol.</p>
        {criteria.map(c => <label key={c.id}>
          <span>
            <strong>
              {c.id} · {c.name}
            </strong>
            <small>
              {c.unit} · {c.min ?? '—'} sampai {c.max ?? 'tanpa batas'}
            </small>
          </span>
          <input
            aria-label={c.id + ' ' + c.name}
            type="number"
            step={c.ordinal ? '1' : 'any'}
            value={draft.scores[c.id] ?? ''}
            onChange={e => setDraft({ ...draft, scores: { ...draft.scores, [c.id]: val(e.target.value) } })}
          />
        </label>)}
      </div> : <div className="ws-form-grid">
        <label>C9 kelayakan (1–5)<select value={draft.c9 ?? ''} onChange={e => setDraft({ ...draft, c9: val(e.target.value) })}>
          <option value="">Belum diketahui</option>
          {[1, 2, 3, 4, 5].map(n => <option key={n}>
            {n}
          </option>)}
        </select>
        </label>
        <label>RAB / estimasi (Rp)<input
          type="number"
          step="1"
          min="1"
          value={draft.cost ?? ''}
          onChange={e => setDraft({ ...draft, cost: val(e.target.value) })}
        />
        </label>
        {draft.costSource && <p className="ws-help">
          {draft.costSource}
        </p>}
        <label>Prasyarat teknis<select value={draft.technical ?? 'pending'} onChange={e => setDraft({ ...draft, technical: e.target.value as Candidate['technical'] })}>
          <option value="pending">Belum dikonfirmasi</option>
          <option value="assumed">Asumsi simulasi</option>
          <option value="ready">Dikonfirmasi pengguna</option>
        </select>
        </label>
        <p className="ws-help">C9 tidak masuk TOPSIS. Pastikan listrik, izin, jaringan, tiang dan pemeliharaan ditinjau.</p>
      </div>}
      {error && <p className="alert31" role="alert">
        {error}
      </p>}
      <div className="dialog-actions">
        <button type="button" className="ws-button ws-outline" onClick={close}>Batal</button>
        <button type="submit" className="ws-button primary21">Simpan lokasi</button>
      </div>
    </form>
  </Dialog>;
}
