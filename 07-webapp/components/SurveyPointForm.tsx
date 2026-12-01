"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useDSS } from "../lib/store";
import { criterionBounds, KRITERIA_URGENSI, validateDraftLocation, type SegmentDraft } from "../lib/scenario";
import { PriorityMapPanel } from "./map/PriorityMapPanel";
import { segmentPhotoKey } from "../lib/segment-photos";
import { SegmentPhotos } from "./SegmentPhotos";

const guidance: Record<string, string> = {
  C1: "Bagi jumlah kejadian dalam setahun dengan panjang segmen dalam km.",
  C2: "Hitung orang yang lewat pada malam hari, lalu bagi dengan lama pengamatan dalam jam.",
  C3: "Amati sebaran dan kondisi lampu jalan pada malam hari.",
  C4: "Perkirakan luas yang bisa terlihat oleh satu kamera setelah memperhitungkan penghalang.",
  C5: "Bagi jumlah kamar hunian dengan panjang segmen dalam km.",
  C6: "Hitung cabang jalan yang terhubung pada simpul yang diamati.",
  C7: "Ukur jarak ke kamera terdekat dari titik yang diusulkan.",
  C8: "Hitung fasilitas dalam radius 150 m, misalnya sekolah atau titik tunggu angkutan.",
  C9: "Periksa tiang, listrik, dan jaringan di lokasi. Gunakan skala operasional di bawah.",
};
const scale = {
  C3: ["Terang merata", "Terang sebagian", "Redup, ada bayangan", "Gelap, sedikit lampu", "Hampir tanpa lampu"],
  C9: ["Belum layak", "Perlu pekerjaan besar", "Layak dengan persiapan", "Hampir siap", "Siap dipasang"],
};

export function SurveyPointForm({ initial, existing, onClose, onSave, onRemove }: {
  initial: SegmentDraft;
  existing: boolean;
  onClose: () => void;
  onSave: (point: SegmentDraft) => void;
  onRemove: () => void;
}) {
  const { dataset, project, pickMode, setPickMode, draftLatLng, setDraftLatLng } = useDSS();
  const dialog = useRef<HTMLDialogElement>(null);
  const alert = useRef<HTMLParagraphElement>(null);
  const [draft, setDraft] = useState(initial);
  const [errors, setErrors] = useState<string[]>([]);
  const point = draftLatLng ? { ...draft, lat: draftLatLng[0].toFixed(6), lng: draftLatLng[1].toFixed(6) } : draft;

  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);

  function update(next: Partial<SegmentDraft>) {
    setDraft({ ...point, ...next });
    if (draftLatLng) setDraftLatLng(null);
  }

  function close() {
    setPickMode(false);
    setDraftLatLng(null);
    dialog.current?.close();
    onClose();
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const { errors: locationErrors } = validateDraftLocation(point, [], true);
    if (locationErrors.length) {
      setErrors(locationErrors);
      requestAnimationFrame(() => alert.current?.focus());
      return;
    }
    onSave(point);
    close();
  }

  return (
    <dialog ref={dialog} className="segment-dialog" aria-labelledby="survey-point-title"
      onCancel={(event) => { event.preventDefault(); close(); }}>
      <form className="segment-dialog-form" onSubmit={submit} noValidate>
        <header className="segment-dialog-header">
          <h2 id="survey-point-title" className="headline">{existing ? "Edit titik" : "Tambah titik survei"}</h2>
          <button type="button" className="btn btn-quiet" onClick={close}>Tutup</button>
        </header>
        <div className="segment-dialog-body">
          {errors.length > 0 && <p ref={alert} tabIndex={-1} role="alert" className="segment-form-errors">{errors.join(" ")}</p>}
          <fieldset className="segment-fields">
            <legend className="mb-2 font-semibold">Lokasi</legend>
            <label>Nama lokasi<input className="input mt-1" value={point.nama_segmen} required
              onChange={(event) => update({ nama_segmen: event.target.value })} placeholder="Contoh: Gang Melati" /></label>
            <label>Desa atau kelurahan<input className="input mt-1" value={point.desa} required
              onChange={(event) => update({ desa: event.target.value })} /></label>
            <label>Latitude (opsional)<input className="input mt-1" inputMode="decimal" value={point.lat}
              onChange={(event) => update({ lat: event.target.value })} /></label>
            <label>Longitude (opsional)<input className="input mt-1" inputMode="decimal" value={point.lng}
              onChange={(event) => update({ lng: event.target.value })} /></label>
          </fieldset>
          <div>
            <button type="button" className="btn btn-secondary" aria-expanded={pickMode} onClick={() => setPickMode(!pickMode)}>
              {pickMode ? "Tutup pemilih peta" : "Pilih koordinat dari peta"}
            </button>
            {pickMode && <PriorityMapPanel onSelect={() => {}} />}
          </div>

          <fieldset className="segment-fields">
            <legend className="mb-2 font-semibold">Nilai survei</legend>
            {[...KRITERIA_URGENSI, "C9"].map((code) => {
              const criterion = dataset.criteria.find(({ kode }) => kode === code);
              const value = code === "C9" ? point.c9 : point.kriteria[code] ?? "";
              const label = code === "C9" ? "Kesiapan teknis" : criterion?.nama ?? code;
              const options = code === "C3" || code === "C9" ? scale[code] : undefined;
              const change = (next: string) => update(code === "C9" ? { c9: next } : { kriteria: { ...point.kriteria, [code]: next } });
              return <div key={code} className="min-w-0">
                <label htmlFor={`survey-${code}`} className="block font-medium">{label} ({code})</label>
                {options ? <select id={`survey-${code}`} className="input mt-1" aria-describedby={`survey-help-${code}`}
                  value={value} onChange={(event) => change(event.target.value)}>
                  <option value="">Belum diisi</option>
                  {options.map((text, index) => <option key={text} value={index + 1}>{index + 1} · {text}</option>)}
                </select> : <input id={`survey-${code}`} className="input mt-1 tnum" aria-describedby={`survey-help-${code}`}
                  inputMode={criterionBounds(code).integer ? "numeric" : "decimal"} value={value} onChange={(event) => change(event.target.value)} />}
                <p id={`survey-help-${code}`} className="mt-1 text-sm text-ink-soft">{criterion?.satuan} · {guidance[code]}</p>
              </div>;
            })}
          </fieldset>
          <label className="block font-medium">Estimasi biaya pemasangan (Rp juta)
            <input className="input mt-1 tnum" inputMode="decimal" value={point.biaya_juta}
              onChange={(event) => update({ biaya_juta: event.target.value })} placeholder="Contoh: 6,5" />
          </label>
          {existing && project && <SegmentPhotos editable photoKey={segmentPhotoKey(dataset.id, { id: point.id, lat: null, lng: null }, project.photoScope)} />}
        </div>
        <footer className="segment-dialog-footer">
          {existing && <button type="button" className="btn btn-danger" onClick={() => {
            if (window.confirm(`Hapus titik ${point.nama_segmen} dari draf?`)) {
              onRemove();
              close();
            }
          }}>Hapus titik</button>}
          <button type="submit" className="btn btn-primary ml-auto">Simpan titik ke draf</button>
        </footer>
      </form>
    </dialog>
  );
}
