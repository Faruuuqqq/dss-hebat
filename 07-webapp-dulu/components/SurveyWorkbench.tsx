"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { emptyDraft, KRITERIA_URGENSI, validCriterionValue, type SegmentDraft } from "../lib/scenario";
import { fmt, parseNumber } from "../lib/format";
import { useDSS } from "../lib/store";
import type { Alternative } from "../lib/engine/types";
import { toPointDraft } from "../lib/survey-project";
import { CriteriaCsvImport } from "./CriteriaCsvImport";
import { SurveyPointForm } from "./SurveyPointForm";

export function SurveyWorkbench({ criteriaPage = false }: { criteriaPage?: boolean }) {
  const router = useRouter();
  const { project, dataset, savedProjects, setProjectBudget, putProjectPoint, removeProjectPoint, calculateProject, saveProject, storageError, result } = useDSS();
  const [editing, setEditing] = useState<SegmentDraft | null>(null);
  const [errors, setErrors] = useState<string[]>([]);
  const [name, setName] = useState(project?.name ?? "");
  const [showImport, setShowImport] = useState(false);
  const opener = useRef<HTMLElement | null>(null);
  const add = useRef<HTMLButtonElement>(null);
  const errorHeading = useRef<HTMLHeadingElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const hasReadSegment = useRef(false);

  useEffect(() => {
    if (!criteriaPage || !project || hasReadSegment.current) return;
    const id = new URLSearchParams(window.location.search).get("segmen");
    const point = project.points.find((item) => item.id === id);
    if (!point) return;
    const frame = requestAnimationFrame(() => {
      hasReadSegment.current = true;
      setEditing(point);
    });
    return () => cancelAnimationFrame(frame);
  }, [criteriaPage, project]);

  if (!project) return null;
  const activeProject = project;
  const hasSavedVersion = savedProjects.some((entry) => entry.id === activeProject.id);
  const allocations = new Map(result.allocation.items.map((item) => [item.alternatif_id, item]));
  const csvAlternatives: Alternative[] = activeProject.points.map((point) => {
    const lat = Number(point.lat);
    const lng = Number(point.lng);
    return {
      id: point.id,
      nama_segmen: point.nama_segmen,
      tipe_segmen: point.tipe_segmen,
      desa: point.desa,
      lat: point.lat.trim() && Number.isFinite(lat) ? lat : null,
      lng: point.lng.trim() && Number.isFinite(lng) ? lng : null,
      karakteristik: "",
    };
  });

  function applyCsv(values: Record<string, { kriteria: Record<string, number>; c9: number; biaya_rp: number }>) {
    let applied = false;
    for (const [id, value] of Object.entries(values)) {
      const alt = csvAlternatives.find((item) => item.id === id);
      if (!alt) continue;
      putProjectPoint(toPointDraft(alt, value));
      applied = true;
    }
    return applied;
  }

  function addPoint(event: MouseEvent<HTMLButtonElement>) {
    opener.current = event.currentTarget;
    // Avoid reusing an ID when a removed point has local photo attachments.
    setEditing({ ...emptyDraft(`S${crypto.randomUUID().slice(0, 5).toUpperCase()}`), c9: "", tipe_segmen: "Jalan lingkungan" });
  }

  function calculate() {
    const messages = calculateProject();
    setErrors(messages);
    if (messages.length) {
      requestAnimationFrame(() => errorHeading.current?.focus());
    } else if (criteriaPage) {
      router.push("/dashboard#ringkasan-fase");
    } else {
      requestAnimationFrame(() => {
        const summary = document.getElementById("ringkasan-fase");
        summary?.focus({ preventScroll: true });
        summary?.scrollIntoView({ block: "start" });
      });
    }
  }

  return (
    <section id="data-survei" className="survey-workbench mt-4" aria-labelledby="survey-workbench-title">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 ref={heading} tabIndex={-1} id="survey-workbench-title" className="headline">Data titik survei</h2>
          <p role="status" className="mt-1 text-sm font-medium text-ink-soft">
            {activeProject.saved ? "Tersimpan di perangkat ini" : activeProject.ready ? "Hasil siap · Belum disimpan" :
              activeProject.calculated ? "Data berubah · Hitung ulang" : "Draf · Belum dihitung"}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {criteriaPage && activeProject.points.length > 0 && (
            <button type="button" className="btn btn-quiet" aria-expanded={showImport} onClick={() => setShowImport((open) => !open)}>
              {showImport ? "Tutup impor CSV" : "Impor CSV"}
            </button>
          )}
          <button ref={add} type="button" className="btn btn-secondary" aria-haspopup="dialog" onClick={addPoint}>Tambah titik</button>
        </div>
      </div>

      {criteriaPage && showImport && (
        <div className="mt-4">
          <CriteriaCsvImport
            key={activeProject.id}
            alternatives={csvAlternatives}
            criteria={dataset.criteria}
            onApply={applyCsv}
            onClose={() => setShowImport(false)}
          />
        </div>
      )}

      {activeProject.points.length === 0 ? <div className="survey-empty">
        <p className="font-semibold">Belum ada titik survei</p>
        <p className="mt-1 text-sm text-ink-soft">Tambahkan minimal dua titik untuk membandingkan urgensinya. Koordinat dapat diisi belakangan.</p>
      </div> : <>
      <div className="survey-point-row survey-column-labels mt-4 text-sm font-medium text-ink-soft" aria-hidden="true">
        <span>Lokasi</span><span>{activeProject.ready ? "Peringkat dan fase" : "Kelengkapan data"}</span><span>Tindakan</span>
      </div>
      <ul className="divide-y divide-line border-y border-line" aria-label="Daftar titik survei">
        {activeProject.points.map((point) => {
          const count = [...KRITERIA_URGENSI, "C9"].filter((code) =>
            validCriterionValue(code, parseNumber(code === "C9" ? point.c9 : point.kriteria[code] ?? ""))).length;
          const outcome = activeProject.ready ? allocations.get(point.id) : undefined;
          return <li key={point.id} className="survey-point-row">
            <div className="min-w-0 break-words">
              <strong>{point.nama_segmen}</strong>
              <p className="text-sm text-ink-soft">{point.desa}{!point.lat && !point.lng && " · Koordinat belum diisi"}</p>
            </div>
            <p className="text-sm text-ink-soft">{outcome ? `Peringkat ${outcome.ranking} · ${outcome.fase === null ? "Tidak dialokasikan" : `Fase ${outcome.fase}`}` :
              `${count} dari 9 kriteria terisi${point.biaya_juta.trim() ? "" : " · Biaya belum diisi"}`}</p>
            <button type="button" className="btn btn-quiet justify-self-end" aria-label={`Edit ${point.nama_segmen}`} aria-haspopup="dialog"
              onClick={(event) => { opener.current = event.currentTarget; setEditing(point); }}>Edit</button>
          </li>;
        })}
      </ul></>}

      <div className="mt-4 flex flex-wrap items-end gap-3">
        <label className="block w-full max-w-64 text-sm font-semibold">Plafon per fase (Rp)
          <input className="input mt-1 tnum" inputMode="numeric" placeholder="Contoh: 15000000" value={activeProject.budget}
            onChange={(event) => { setProjectBudget(event.target.value); setErrors([]); }} />
        </label>
        <Link href="/ahp" className="btn btn-quiet">Ubah bobot</Link>
        <button type="button" className={activeProject.ready ? "btn btn-secondary" : "btn btn-primary"} onClick={calculate}
          disabled={activeProject.ready}>{activeProject.calculated && !activeProject.ready ? "Hitung ulang" : "Hitung prioritas"}</button>
      </div>

      {errors.length > 0 && <section className="segment-form-errors mt-4" role="alert">
        <h3 ref={errorHeading} tabIndex={-1} className="font-semibold">{activeProject.ready ? "Periksa nama skenario" : "Lengkapi data untuk menghitung prioritas"}</h3>
        <ul className="mt-1 list-disc space-y-1 pl-5">{errors.map((error) => <li key={error}>{error}</li>)}</ul>
      </section>}

      {activeProject.ready && <form className="mt-5 flex flex-wrap items-end gap-3 border-t border-line pt-4" onSubmit={(event) => {
        event.preventDefault();
        if (!name.trim()) return;
        if (savedProjects.some((entry) => entry.id !== activeProject.id && entry.name === name.trim())) {
          setErrors(["Nama skenario sudah dipakai. Pilih nama lain."]);
          requestAnimationFrame(() => errorHeading.current?.focus());
          return;
        }
        setErrors([]);
        const submitter = (event.nativeEvent as SubmitEvent).submitter;
        saveProject(name, submitter instanceof HTMLButtonElement && submitter.value === "copy");
      }}>
        <label className="block w-full max-w-80 text-sm font-semibold">Nama skenario
          <input className="input mt-1" value={name} onChange={(event) => setName(event.target.value)} required maxLength={80} />
        </label>
        <button className="btn btn-primary" type="submit" disabled={!name.trim() || (activeProject.saved && name.trim() === activeProject.name)}>Simpan skenario</button>
        {hasSavedVersion && <button className="btn btn-secondary" type="submit" value="copy"
          disabled={!name.trim() || name.trim() === activeProject.name}>Simpan sebagai skenario baru</button>}
      </form>}
      {activeProject.ready && criteriaPage && <Link href="/dashboard#ringkasan-fase" className="mt-4 inline-block text-primary underline">Lihat hasil di Dashboard</Link>}
      {activeProject.ready && !criteriaPage && <p className="mt-3 text-sm text-ink-soft">Hasil dihitung dengan plafon Rp{fmt(result.allocation.plafonPerFase, 0)} per fase.</p>}
      {storageError && <p role="alert" className="mt-2 text-sm text-danger">{storageError}</p>}

      {editing && <SurveyPointForm key={editing.id} initial={editing} existing={activeProject.points.some(({ id }) => id === editing.id)}
        onSave={(point) => { putProjectPoint(point); setErrors([]); }}
        onRemove={() => { removeProjectPoint(editing.id); setErrors([]); }}
        onClose={() => {
          setEditing(null);
          requestAnimationFrame(() => {
            if (opener.current?.isConnected) opener.current.focus();
            else (add.current ?? heading.current)?.focus();
          });
        }} />}
    </section>
  );
}
