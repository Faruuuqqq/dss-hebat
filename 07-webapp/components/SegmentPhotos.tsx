"use client";

import { useEffect, useRef, useState } from "react";
import { photoTransaction, preparePhoto, type SegmentPhoto } from "../lib/segment-photos";

function PhotoImage({ photo, full = false }: { photo: SegmentPhoto; full?: boolean }) {
  const blob = full ? photo.image : photo.thumbnail;
  const ref = useRef<HTMLImageElement>(null);
  useEffect(() => {
    const url = URL.createObjectURL(blob);
    const image = ref.current;
    if (image) image.src = url;
    return () => URL.revokeObjectURL(url);
  }, [blob]);
  // Browser-local blobs are not available to the Next image optimizer.
  // eslint-disable-next-line @next/next/no-img-element
  return <img ref={ref} alt={photo.caption || "Dokumentasi segmen"} className={full ? "max-h-[65dvh] object-contain" : "aspect-video w-full max-w-64 object-cover"} />;
}

export function SegmentPhotos({ photoKey, editable = false, hideEmpty = false }: { photoKey: string; editable?: boolean; hideEmpty?: boolean }) {
  return <PhotoSection key={photoKey} photoKey={photoKey} editable={editable} hideEmpty={hideEmpty} />;
}

function PhotoSection({ photoKey, editable, hideEmpty }: { photoKey: string; editable: boolean; hideEmpty: boolean }) {
  const [saved, setSaved] = useState<SegmentPhoto[] | null>(null);
  const [draft, setDraft] = useState<SegmentPhoto[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [preview, setPreview] = useState<SegmentPhoto[]>([]);
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let alive = true;
    photoTransaction(photoKey).then((photos) => {
      if (alive) setSaved(photos);
    }, () => {
      if (alive) setError("Dokumentasi tidak bisa dibaca dari perangkat ini.");
    });
    return () => { alive = false; };
  }, [photoKey]);

  function changePhoto(id: string, changes: Partial<SegmentPhoto>) {
    setDraft((items) => items.map((photo) => photo.id === id ? { ...photo, ...changes } : photo));
  }

  async function addPhoto(file: File) {
    setBusy(true);
    setError("");
    try {
      const media = await preparePhoto(file);
      setDraft((items) => [...items, {
        ...media, id: crypto.randomUUID(), caption: "", date: "", cover: items.length === 0,
      }]);
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Foto gagal dibaca. Pilih berkas lagi.");
    } finally {
      setBusy(false);
    }
  }

  async function save() {
    setBusy(true);
    setError("");
    try {
      await photoTransaction(photoKey, draft);
      setSaved(draft);
      setMessage("Dokumentasi tersimpan di perangkat ini.");
      dialog.current?.close();
    } catch {
      setError("Dokumentasi gagal disimpan. Draf masih tersedia. Pilih Simpan foto untuk mencoba lagi.");
    } finally {
      setBusy(false);
    }
  }

  const cover = saved?.find((photo) => photo.cover) ?? saved?.[0];
  if (hideEmpty && !cover) return null;

  return (
    <section className="mt-3 space-y-2 border-t border-line pt-3">
      <h3 className="font-semibold">Dokumentasi</h3>
      {cover && <figure>
        <PhotoImage photo={cover} />
        {(cover.caption || cover.date) && <figcaption className="mt-1 text-sm text-ink-soft">{[cover.caption, cover.date].filter(Boolean).join(" · ")}</figcaption>}
      </figure>}
      {saved && !cover && <p className="text-sm text-ink-soft">Belum ada dokumentasi.</p>}
      {!saved && <p role={error ? "alert" : "status"} className="text-sm text-ink-soft">{error || "Memuat dokumentasi…"}</p>}
      {(editable && saved || cover) && <button ref={trigger} type="button" className="btn btn-secondary" onClick={() => {
        setDraft(saved ?? []);
        setPreview(saved ?? []);
        setError("");
        setMessage("");
        dialog.current?.showModal();
      }}>{editable ? (cover ? "Kelola foto" : "Tambah foto") : "Lihat dokumentasi"}</button>}
      {message && <p role="status" className="text-sm text-ok">{message}</p>}
      <dialog ref={dialog} className="segment-dialog" aria-label="Dokumentasi segmen"
        onCancel={(event) => { if (busy) event.preventDefault(); }}
        onClose={() => trigger.current?.focus()}>
        <div className="segment-dialog-form">
          <header className="segment-dialog-header">
            <h2 className="headline">Dokumentasi segmen</h2>
            <button type="button" className="btn btn-secondary" disabled={busy} onClick={() => dialog.current?.close()}>Tutup</button>
          </header>
          <div className="segment-dialog-body space-y-4">
            {editable && <label className="block text-sm font-semibold">Pilih foto (maksimal 5)
              <input type="file" accept="image/jpeg,image/png,image/webp" disabled={busy || draft.length >= 5}
                className="mt-2 block w-full text-sm" onChange={(event) => {
                  const file = event.currentTarget.files?.[0];
                  event.currentTarget.value = "";
                  if (file) void addPhoto(file);
                }} />
            </label>}
            {(editable ? draft : preview).map((photo) => (
              <figure key={photo.id} className="space-y-2 border-t border-line pt-3">
                <PhotoImage photo={photo} full={!editable} />
                {editable ? <fieldset disabled={busy} className="space-y-2">
                  <label className="block text-sm">Keterangan
                    <input className="input mt-1 w-full" value={photo.caption} maxLength={240} placeholder="Lampu di mulut gang"
                      onChange={(event) => changePhoto(photo.id, { caption: event.target.value })} />
                  </label>
                  <label className="block text-sm">Tanggal pengambilan
                    <input className="input mt-1 block" type="date" value={photo.date}
                      onChange={(event) => changePhoto(photo.id, { date: event.target.value })} />
                  </label>
                  <label className="mr-3 inline-flex gap-2"><input type="radio" name="photo-cover" checked={photo.cover}
                    onChange={() => setDraft((items) => items.map((item) => ({ ...item, cover: item.id === photo.id })))} /> Jadikan sampul</label>
                  <button type="button" className="btn btn-quiet" onClick={() => setDraft((items) => {
                    const remaining = items.filter((item) => item.id !== photo.id);
                    return photo.cover ? remaining.map((item, index) => ({ ...item, cover: index === 0 })) : remaining;
                  })}>Hapus foto</button>
                </fieldset> : <figcaption>{[photo.caption, photo.date].filter(Boolean).join(" · ")}</figcaption>}
              </figure>
            ))}
            {error && <p role="alert" className="text-sm text-danger">{error}</p>}
          </div>
          {editable && <footer className="segment-dialog-footer">
            <button type="button" className="btn btn-primary" disabled={busy} onClick={() => void save()}>
              {busy ? "Memproses…" : "Simpan foto"}
            </button>
          </footer>}
        </div>
      </dialog>
    </section>
  );
}
