'use client';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { Camera, ImagePlus, Search, ExternalLink } from 'lucide-react';
import type { Candidate } from '@/lib/analysis';
import { photoKey, isPhoto, type Photo, searchRadius } from '@/lib/imagery';
import { Dialog } from './dialog';
type Library = Record<string, Photo[]>;
const storageKey = 'siprio-imagery-v36';
const Context = createContext<{
  library: Library;
  change: (key: string, photos: Photo[]) => boolean;
} | null>(null);
export function ImageryProvider({ children }: {
  children: ReactNode;
}) {
  const [library, setLibrary] = useState<Library>({});
  useEffect(() => {
    try {
      const r = JSON.parse(localStorage.getItem(storageKey) ?? '{}');
      if (r && typeof r === 'object' && !Array.isArray(r)) {
        const clean: Library = {};
        for (const [k, v] of Object.entries(r))
          if (Array.isArray(v) && v.every(isPhoto))
            clean[k] = v;
        setLibrary(clean);
      }
    }
    catch { }
  }, []);
  function change(key: string, photos: Photo[]) {
    const next = { ...library, [key]: photos };
    try {
      const raw = JSON.stringify(next);
      if (raw.length > 2400000)
        return false;
      localStorage.setItem(storageKey, raw);
      setLibrary(next);
      return true;
    }
    catch {
      return false;
    }
  }
  return <Context.Provider value={{ library, change }}>
    {children}
  </Context.Provider>;
}
function useImagery(a: Candidate) {
  const c = useContext(Context);
  if (!c)
    throw new Error('ImageryProvider required');
  const k = photoKey(a);
  return { photos: c.library[k] ?? [], save: (p: Photo[]) => c.change(k, p) };
}
const date = (v: string | null) => v && Number.isFinite(Date.parse(v)) ? new Date(v).toLocaleDateString('id-ID') : 'Tanggal tidak diketahui';
function Attribution({ photo: p }: {
  photo: Photo;
}) {
  return <small className="photo-attribution36">
    {p.source === 'mapillary' ? <>
      <a href={p.sourceUrl} target="_blank" rel="noreferrer">Foto Mapillary</a> · {p.author} · <a
        href="https://creativecommons.org/licenses/by-sa/4.0/"
        target="_blank"
        rel="noreferrer"
      >
        {p.license}
      </a>
    </> : <>Unggahan · {p.author} · {p.license}
    </>} · {date(p.capturedAt)}
    {p.distance !== undefined && ` · ${Math.round(p.distance)} m dari titik`}
  </small>;
}
function PhotoImage({ photo: p }: {
  photo: Photo;
}) {
  const [failed, setFailed] = useState(false);
  return p.url && !failed ? <img
    src={p.url}
    alt="Foto referensi jalan sekitar lokasi"
    loading="lazy"
    referrerPolicy="no-referrer"
    onError={() => setFailed(true)}
  /> : <div className="photo-empty36">
    <Camera size={20} />
    <span>Pratinjau tidak tersedia.</span>
    {p.sourceUrl && <a href={p.sourceUrl} target="_blank" rel="noreferrer">Buka foto di Mapillary ↗</a>}
  </div>;
}
export function LocationPhoto({ candidate, variant = 'compact' }: {
  candidate: Candidate;
  variant?: 'compact' | 'hero' | 'table';
}) {
  const { photos } = useImagery(candidate);
  const p = photos[0];
  if (!p)
    return variant === 'table' ? <span className="photo-table-empty36" aria-label="Belum ada foto">
      <Camera size={18} />
    </span> : null;
  return <figure className={`location-photo36 ${variant}`}>
    <PhotoImage key={p.id + p.url} photo={p} />
    <figcaption>
      <Attribution photo={p} />
    </figcaption>
  </figure>;
}
async function compress(file: File) {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 10000000)
    throw new Error('Gunakan JPG, PNG atau WebP maksimal 10 MB.');
  const bitmap = await createImageBitmap(file);
  try {
    const canvas = document.createElement('canvas'), scale = Math.min(1, 1000 / Math.max(bitmap.width, bitmap.height));
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const ctx = canvas.getContext('2d');
    if (!ctx)
      throw new Error('Gagal memproses foto.');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    for (const quality of [.78, .62, .45, .3]) {
      const u = canvas.toDataURL('image/jpeg', quality);
      if (u.length <= 180000)
        return u;
    }
    throw new Error('Foto terlalu besar setelah kompresi. Gunakan gambar lebih kecil.');
  }
  finally {
    bitmap.close();
  }
}
export function PhotoGallery({ candidate: a }: {
  candidate: Candidate;
}) {
  const { photos, save } = useImagery(a), [found, setFound] = useState<Photo[]>([]), [status, setStatus] = useState(''), [busy, setBusy] = useState(false), [file, setFile] = useState<File | null>(null), [author, setAuthor] = useState(''), [license, setLicense] = useState(''), [captured, setCaptured] = useState(''), [consent, setConsent] = useState(false);
  function commit(p: Photo[]) {
    if (p.length > 3) {
      setStatus('Maksimal tiga foto tersimpan per lokasi.');
      return false;
    }
    if (!save(p)) {
      setStatus('Penyimpanan foto penuh atau tidak tersedia. Hapus foto yang tidak diperlukan.');
      return false;
    }
    setStatus('Dokumentasi disimpan lokal.');
    return true;
  }
  async function search() {
    if (a.lat === null || a.lng === null || busy)
      return;
    setBusy(true);
    setStatus('');
    setFound([]);
    try {
      const r = await fetch('/api/street-imagery', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lat: a.lat, lng: a.lng })
      });
      const data = await r.json();
      if (!r.ok) {
        setStatus(data.message ?? 'Pencarian gagal.');
        return;
      }
      const list = Array.isArray(data.photos) ? data.photos.filter(isPhoto) : [];
      setFound(list);
      setStatus(list.length ? 'Pilih foto setelah memeriksa kesesuaian lokasi.' : 'Tidak ditemukan foto dalam radius 100 m pada hasil pencarian ini.');
    }
    catch {
      setStatus('Pencarian tidak tersedia.');
    }
    finally {
      setBusy(false);
    }
  }
  async function upload() {
    if (!file || !author.trim() || !license.trim() || !consent || busy)
      return;
    setBusy(true);
    try {
      const url = await compress(file);
      if (commit([...photos, {
        id: 'upload:' + crypto.randomUUID(),
        source: 'upload',
        url,
        author: author.trim(),
        license: license.trim(),
        capturedAt: captured || null
      }])) {
        setFile(null);
        setConsent(false);
      }
    }
    catch (e) {
      setStatus(e instanceof Error ? e.message : 'Gagal memproses foto.');
    }
    finally {
      setBusy(false);
    }
  }
  return <div className="photo-gallery36">
    <p className="ws-help">Foto hanya konteks visual; tidak mengubah C1–C9 atau ranking. Foto sekitar lokasi bukan bukti titik pemasangan.</p>
    {photos.length ? <div className="photo-grid36">
      {photos.map((p, i) => <article key={p.id}>
        <PhotoImage key={p.url} photo={p} />
        <Attribution photo={p} />
        <div className="ws-actions">
          {i > 0 && <button className="text-action" onClick={() => commit([p, ...photos.filter(x => x.id !== p.id)])}>Jadikan utama</button>}
          {i === 0 && <small>Foto utama</small>}
          <button className="text-action" onClick={() => commit(photos.filter(x => x.id !== p.id))}>Hapus</button>
        </div>
      </article>)}
    </div> : <div className="photo-empty36">
      <Camera size={26} />
      <strong>Belum ada foto lokasi</strong>
      <span>Cari foto jalanan atau unggah dokumentasi yang sesuai.</span>
    </div>}
    <div className="ws-actions">
      <button
        className="ws-button primary21"
        disabled={busy || a.lat === null || a.lng === null}
        onClick={() => void search()}
      >
        <Search size={16} /> {busy ? 'Memproses…' : `Cari Mapillary (${searchRadius} m)`}
      </button>
      {a.lat !== null && a.lng !== null && <a
        className="ws-button ws-outline"
        href={`https://www.mapillary.com/app/?lat=${a.lat}&lng=${a.lng}&z=17`}
        target="_blank"
        rel="noreferrer"
      >Buka Mapillary <ExternalLink size={15} />
      </a>}
    </div>
    {found.length > 0 && <div className="photo-grid36">
      {found.map(p => <article key={p.id}>
        <PhotoImage photo={p} />
        <Attribution photo={p} />
        <button
          className="ws-button ws-outline"
          disabled={busy}
          onClick={() => commit(photos.some(x => x.id === p.id) ? photos.map(x => x.id === p.id ? p : x) : [...photos, p])}
        >
          {photos.some(x => x.id === p.id) ? 'Perbarui pratinjau' : 'Gunakan foto'}
        </button>
      </article>)}
    </div>}
    <details className="photo-upload36">
      <summary>
        <ImagePlus size={17} /> Unggah foto sendiri</summary>
      <div className="ws-form-grid">
        <label>Foto (JPG, PNG, WebP)<input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={e => setFile(e.target.files?.[0] ?? null)}
        />
        </label>
        <label>Pemilik / sumber<input
          value={author}
          onChange={e => setAuthor(e.target.value)}
          placeholder="Nama fotografer atau sumber"
        />
        </label>
        <label>Lisensi / izin<input
          value={license}
          onChange={e => setLicense(e.target.value)}
          placeholder="Misalnya: izin pemilik"
        />
        </label>
        <label>Tanggal pengambilan (opsional)<input type="date" value={captured} onChange={e => setCaptured(e.target.value)} />
        </label>
        <label className="photo-consent36">
          <input type="checkbox" checked={consent} onChange={e => setConsent(e.target.checked)} /> Saya berhak menggunakan foto ini dan telah melindungi privasi orang yang terlihat.</label>
        <button
          className="ws-button primary21"
          disabled={!file || !author.trim() || !license.trim() || !consent || busy}
          onClick={() => void upload()}
        >Simpan foto</button>
      </div>
    </details>
    {status && <p role="status" className="ws-help">
      {status}
    </p>}
    {a.photo && /^https?:\/\//i.test(a.photo) && <p className="ws-help">
      <a href={a.photo} target="_blank" rel="noreferrer">Buka URL dokumentasi lama ↗</a> (sumber/lisensi belum dicatat)</p>}
    <small>Foto tersimpan di browser ini, terpisah dari snapshot analisis. Tautan thumbnail Mapillary dapat kedaluwarsa; cari kembali atau buka sumber.</small>
  </div>;
}
export function LocationProfile({ candidate: a, onClose, onEdit, onMove, rank, score, evidence }: {
  candidate: Candidate;
  onClose: () => void;
  onEdit?: () => void;
  onMove?: () => void;
  rank?: number;
  score?: number;
  evidence?: string;
}) {
  const [tab, setTab] = useState<'photo' | 'criteria' | 'planning'>('photo');
  return <Dialog title={`${a.id} · ${a.name}`} sub={a.address || 'Jatinangor'} onClose={onClose}>
    <div className="dialog-tabs" role="group" aria-label="Detail lokasi">
      {([['photo', 'Dokumentasi'], ['criteria', 'Kriteria'], ['planning', 'Perencanaan']] as const).map(([id, n]) => <button type="button" key={id} aria-pressed={tab === id} onClick={() => setTab(id)}>
        {n}
      </button>)}
    </div>
    {tab === 'photo' ? <PhotoGallery candidate={a} /> : tab === 'criteria' ? <div className="photo-profile36">
      <p>Koordinat referensi: {a.lat ?? '—'}, {a.lng ?? '—'}
      </p>
      {Object.entries(a.scores).map(([k, v]) => <div key={k}>
        <strong>
          {k}
        </strong>
        <span>
          {v ?? '—'}
        </span>
      </div>)}
      <p>
        {a.notes}
      </p>
      {evidence && <p>
        {evidence}
      </p>}
    </div> : <div className="photo-profile36">
      <div>
        <strong>Peringkat</strong>
        <span>
          {rank ?? '—'}
        </span>
      </div>
      <div>
        <strong>Skor TOPSIS</strong>
        <span>
          {score?.toFixed(4) ?? '—'}
        </span>
      </div>
      <div>
        <strong>C9</strong>
        <span>
          {a.c9 ?? '—'}
        </span>
      </div>
      <div>
        <strong>RAB simulasi</strong>
        <span>
          {a.cost == null ? '—' : a.cost.toLocaleString('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 })}
        </span>
      </div>
      <p>
        {a.technical ?? 'Belum dikonfirmasi'}
      </p>
    </div>}
    <div className="dialog-actions">
      {onMove && <button className="ws-button ws-outline" onClick={onMove}>Koreksi posisi</button>}
      {onEdit && <button className="ws-button primary21" onClick={onEdit}>Edit master</button>}
    </div>
  </Dialog>;
}
