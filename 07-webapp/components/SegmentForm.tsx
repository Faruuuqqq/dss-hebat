"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { surveyCandidates } from "../data/survey-candidates";
import { criterionBounds, emptyDraft, KRITERIA_URGENSI, type SegmentDraft, validateDraft, validateDraftLocation } from "../lib/scenario";
import { useDSS } from "../lib/store";

const examples = { C1: "4", C2: "120", C3: "1–5", C4: "410", C5: "45", C6: "3", C7: "260", C8: "7" };

function Field({ id, label, value, placeholder, onChange, mode = "text", hint, optional = false }: {
  id: string;
  label: string;
  value: string;
  placeholder?: string;
  onChange?: (value: string) => void;
  mode?: "text" | "decimal" | "numeric";
  hint?: string;
  optional?: boolean;
}) {
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="mb-1 block text-sm font-semibold">{label}</label>
      <input
        id={id}
        type="text"
        inputMode={mode}
        value={value}
        placeholder={placeholder}
        readOnly={!onChange}
        autoComplete="off"
        spellCheck={mode === "text"}
        aria-required={onChange && !optional ? true : undefined}
        aria-describedby={hint ? id + "-help" : undefined}
        onChange={(event) => onChange?.(event.target.value)}
        className={`input ${mode === "text" ? "" : "tnum"}`}
      />
      {hint && <p id={id + "-help"} className="mt-1 text-xs text-ink-soft">{hint}</p>}
    </div>
  );
}

export function SegmentForm({ onClose, onSave, onPickStart }: {
  onClose: () => void;
  onSave: (id: string, name: string) => void;
  onPickStart: () => void;
}) {
  const { dataset, addAlternative, draftLatLng, setDraftLatLng, pickMode } = useDSS();
  const ids = dataset.alternatives.map(({ id }) => id);
  const nextNumber = Math.max(15, ...ids.map((id) => Number(/^A(\d+)$/.exec(id)?.[1] ?? 0))) + 1;
  const customId = `A${nextNumber}`;
  const dialog = useRef<HTMLDialogElement>(null);
  const stepHeading = useRef<HTMLHeadingElement>(null);
  const errorSummary = useRef<HTMLDivElement>(null);
  const [draft, setDraft] = useState<SegmentDraft>(() => ({ ...emptyDraft(customId), c9: "" }));
  const [candidateId, setCandidateId] = useState("");
  const [step, setStep] = useState<"location" | "values">("location");
  const [errors, setErrors] = useState<string[]>([]);
  const candidate = surveyCandidates.find(({ id }) => id === candidateId);
  const current = draftLatLng
    ? { ...draft, lat: draftLatLng[0].toFixed(6), lng: draftLatLng[1].toFixed(6) }
    : draft;
  const { lat, lng } = current;
  const location = validateDraftLocation(current, ids);

  useEffect(() => {
    const element = dialog.current;
    if (!element || pickMode) return;
    if (!element.open) element.showModal();
    stepHeading.current?.focus();
  }, [pickMode, step]);

  useEffect(() => {
    if (errors.length > 0) errorSummary.current?.focus();
  }, [errors]);

  function close() {
    dialog.current?.close();
    onClose();
  }

  function update(patch: Partial<SegmentDraft>) {
    setDraft({ ...current, ...patch });
    if (draftLatLng) setDraftLatLng(null);
  }

  function changeCandidate(id: string) {
    const switchingCatalogCandidate = Boolean(candidateId && id);
    if (!switchingCatalogCandidate && (Object.values(draft.kriteria).some(Boolean) || draft.c9 || draft.biaya_juta) &&
      !window.confirm("Ganti lokasi dan kosongkan nilai penilaian yang telah diisi?")) return;
    const next = surveyCandidates.find((entry) => entry.id === id);
    setCandidateId(id);
    setDraft({
      ...emptyDraft(next?.id ?? customId),
      c9: next?.assessment?.c9 ?? "3",
      nama_segmen: next?.nama_segmen ?? "",
      desa: next?.desa ?? "",
      tipe_segmen: next?.tipe_segmen ?? "Gang permukiman",
      ...(next && "coordinates" in next ? next.coordinates : { lat: "", lng: "" }),
      ...(next?.assessment ? { kriteria: { ...next.assessment.kriteria }, biaya_juta: next.assessment.biaya_juta } : {}),
    });
    setDraftLatLng(null);
    setErrors([]);
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (step === "location") {
      setErrors(location.errors);
      if (location.errors.length === 0) setStep("values");
      return;
    }
    const result = validateDraft(current, ids);
    if (!result.ok) {
      setErrors(result.errors);
      return;
    }
    const { alternative, value } = result;
    if (candidate) alternative.karakteristik = `Kandidat survei ${candidate.id} dari ${candidate.source.label} [SIMULASI]`;
    addAlternative(alternative, value);
    onSave(alternative.id, alternative.nama_segmen);
    close();
  }

  return (
    <dialog ref={dialog} id="form-segmen" className="segment-dialog" aria-labelledby="segment-dialog-title"
      onCancel={(event) => { event.preventDefault(); close(); }}>
      <form onSubmit={submit} className="segment-dialog-form">
        <header className="segment-dialog-header">
          <div>
            <h2 id="segment-dialog-title" className="headline">Tambah titik</h2>
            <p className="mt-1 text-sm text-ink-soft">Disimpan ke Skenario Saya</p>
          </div>
          <button type="button" className="btn btn-quiet" aria-label="Tutup form" onClick={close}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" className="size-5">
              <path d="m6 6 12 12M18 6 6 18" />
            </svg>
          </button>
        </header>

        <div className="segment-dialog-body">
          <h3 ref={stepHeading} tabIndex={-1} className="text-base font-semibold">
            {step === "location" ? "1 dari 2 · Lokasi" : "2 dari 2 · Penilaian"}
          </h3>
          {errors.length > 0 && (
            <div ref={errorSummary} tabIndex={-1} className="segment-form-errors" role="alert">
              <p className="font-semibold">Periksa isian berikut</p>
              <ul className="list-disc pl-5">{errors.map(error => <li key={error}>{error}</li>)}</ul>
            </div>
          )}
          {step === "location" ? <>
            <div>
              <label htmlFor="seg-source" className="mb-1 block text-sm font-semibold">Sumber lokasi</label>
              <select id="seg-source" className="input" value={candidateId} onChange={(event) => changeCandidate(event.target.value)}>
                <option value="">Isi lokasi sendiri</option>
                <optgroup label="Kandidat survei">
                  {surveyCandidates.map(({ id, nama_segmen }) => (
                    <option key={id} value={id} disabled={ids.includes(id)}>
                      {id} · {nama_segmen}{ids.includes(id) ? " (ID terpakai)" : ""}
                    </option>
                  ))}
                </optgroup>
              </select>
            </div>
            {candidate && (
              <div className="segment-location-source text-[13px]">
                <p>{candidate.context}</p>
                {candidate.id !== "A9" && <p className="mt-1 text-ink-soft">Geser ke titik pemasangan setelah survei.</p>}
                <div className="flex flex-wrap gap-x-4">
                  <a href={candidate.source.url} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center text-primary underline">
                    {candidate.source.label}
                  </a>
                  <a href={candidate.map} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center text-primary underline">
                    Lihat patokan peta
                  </a>
                </div>
              </div>
            )}
            <div className="segment-fields">
              <Field id="seg-nama" label="Nama segmen" value={current.nama_segmen} placeholder="Contoh: Gang Melati" onChange={(nama_segmen) => update({ nama_segmen })} />
              <Field id="seg-id" label="ID segmen" value={current.id} />
              <Field id="seg-desa" label="Desa" value={current.desa} placeholder="Contoh: Cibeusi" onChange={(desa) => update({ desa })} />
              <Field id="seg-tipe" label="Tipe segmen" value={current.tipe_segmen} placeholder="Contoh: Jalan lingkungan" optional onChange={(tipe_segmen) => update({ tipe_segmen })} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Field id="seg-lat" label="Latitude" value={lat} placeholder="-6.9335" mode="decimal" onChange={(lat) => update({ lat })} />
              <Field id="seg-lng" label="Longitude" value={lng} placeholder="107.7733" mode="decimal" onChange={(lng) => update({ lng })} />
            </div>
            <button type="button" className="btn btn-secondary justify-self-start" onClick={() => {
              update({});
              dialog.current?.close();
              onPickStart();
            }}>Pilih lokasi dari peta</button>
          </> : <>
            <p className="text-sm text-ink-soft">{current.id} · {current.nama_segmen} <span className="font-semibold">· [SIMULASI]</span> Nilai awal dapat diedit sebelum disimpan.</p>
            {location.outsideStudy && <p className="text-sm text-warn">Koordinat di luar area peta studi. Periksa kembali lokasi.</p>}
            <div className="segment-fields">
              {KRITERIA_URGENSI.map((code) => {
                const criterion = dataset.criteria.find(({ kode }) => kode === code);
                return <Field key={code} id={`seg-${code.toLowerCase()}`} label={`${code} · ${criterion?.nama ?? code}`}
                  value={draft.kriteria[code]} mode={criterionBounds(code).integer ? "numeric" : "decimal"}
                  placeholder={code === "C3" ? examples[code] : `Contoh: ${examples[code]}`} hint={criterion?.satuan}
                  onChange={(value) => update({ kriteria: { ...draft.kriteria, [code]: value } })} />;
              })}
              <Field id="seg-c9" label="C9 · Kelayakan teknis" value={draft.c9} mode="numeric" placeholder="1–5" hint="Skor 1–5"
                onChange={(c9) => update({ c9 })} />
              <Field id="seg-biaya" label="Biaya pemasangan" value={draft.biaya_juta} mode="decimal" placeholder="Contoh: 6,5" hint="Dalam juta rupiah"
                onChange={(biaya_juta) => update({ biaya_juta })} />
            </div>
          </>}
        </div>

        <footer className="segment-dialog-footer">
          {step === "location"
            ? <button type="button" className="btn btn-quiet" onClick={close}>Batal</button>
            : <button type="button" className="btn btn-quiet" onClick={() => { setErrors([]); setStep("location"); }}>Kembali</button>}
          <button type="submit" className="btn btn-primary">
            {step === "location" ? "Lanjut ke penilaian" : "Simpan segmen"}
          </button>
        </footer>
      </form>
    </dialog>
  );
}
