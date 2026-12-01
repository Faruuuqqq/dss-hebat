"use client";

import { useEffect, useId, useRef, useState, type ChangeEvent } from "react";
import { usePathname, useRouter } from "next/navigation";
import { fmt, formatMillions, presetLabel } from "../../lib/format";
import { parseScenario, type ScenarioState } from "../../lib/scenario";
import { useDSS } from "../../lib/store";

interface ScenarioDialogProps {
  open: boolean;
  onClose: () => void;
  illustrativeHref?: string;
}

export function ScenarioDialog({ open, onClose, illustrativeHref }: ScenarioDialogProps) {
  const router = useRouter();
  const pathname = usePathname();
  const titleId = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const stayOnResults = pathname === "/hasil" || pathname === "/perbandingan" || pathname === "/sensitivitas";
  const fileInputRef = useRef<HTMLInputElement>(null);
  const busyRef = useRef(false);

  const {
    project,
    savedProjects,
    legacyAvailable,
    scenario,
    createProject,
    openProject,
    openLegacy,
    returnToPreset,
    importScenario,
  } = useDSS();

  const [importError, setImportError] = useState<string | null>(null);
  const [importPreview, setImportPreview] = useState<{
    fileName: string;
    scenario: ScenarioState;
  } | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      busyRef.current = false;
      setImportError(null);
      setImportPreview(null);
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  function confirmDiscardIfNeeded(): boolean {
    if (project && !project.saved) {
      return window.confirm("Draf saat ini belum disimpan. Tinggalkan dan ganti skenario?");
    }
    return true;
  }

  function runAction(action: () => void, targetRoute: string) {
    if (busyRef.current) return;
    if (!confirmDiscardIfNeeded()) return;
    busyRef.current = true;
    action();
    onClose();
    // Saat tetap di halaman hasil, pertahankan parameter panel/segmen yang valid.
    if (stayOnResults) router.replace(`${pathname}${window.location.search}`);
    else router.push(targetRoute);
  }

  async function handleFileSelect(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setImportError(null);
    setImportPreview(null);

    const raw = await file.text().catch(() => null);
    if (raw === null) {
      setImportError("Berkas skenario tidak dapat dibaca.");
      return;
    }
    const parsed = parseScenario(raw);
    if ("error" in parsed) {
      setImportError(parsed.error);
      return;
    }
    setImportPreview({ fileName: file.name, scenario: parsed.scenario });
  }

  function applyImported() {
    if (!importPreview || busyRef.current) return;
    if (scenario && !window.confirm("Ganti Skenario Saya yang ada dengan isi berkas JSON ini?")) return;
    if (!confirmDiscardIfNeeded()) return;
    busyRef.current = true;
    if (importScenario(importPreview.scenario)) {
      onClose();
      if (stayOnResults) router.replace(`${pathname}${window.location.search}`);
      else router.push("/kriteria");
    } else {
      busyRef.current = false;
      setImportError("Gagal menyimpan skenario ke penyimpanan browser.");
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className="segment-dialog"
      aria-labelledby={titleId}
      onClose={onClose}
    >
      <div className="segment-dialog-form">
        <header className="segment-dialog-header">
          <div>
            <h2 id={titleId} className="headline">Mulai atau pilih skenario</h2>
            <p className="mt-1 text-[12px] text-ink-soft">
              Data acuan tetap utuh. Salin contoh atau mulai dari data kosong untuk membuat analisis Anda.
            </p>
          </div>
          <button type="button" className="btn btn-quiet btn-sm" onClick={onClose}>
            Tutup
          </button>
        </header>

        <div className="segment-dialog-body space-y-5">
          <section aria-labelledby="sec-new-draft">
            <h3 id="sec-new-draft" className="hud-faint mb-2">Buat analisis baru (dapat diedit)</h3>
            <div className="grid gap-2 sm:grid-cols-2">
              <button
                type="button"
                className="survey-start-option"
                onClick={() => runAction(() => createProject(true, "ilustratif"), "/kriteria")}
              >
                <strong>Salin contoh Jatinangor</strong>
                <span>5 segmen · AHP hierarki 3 klaster · Plafon Rp 15 Jt/fase · [SIMULASI]</span>
              </button>
              <button
                type="button"
                className="survey-start-option"
                onClick={() => runAction(() => createProject(true, "naskah_uts"), "/kriteria")}
              >
                <strong>Salin simulasi paper UTS</strong>
                <span>5 segmen · AHP datar 8×8 · Plafon Rp 15 Jt/fase · [SIMULASI]</span>
              </button>
              <button
                type="button"
                className="survey-start-option"
                onClick={() => runAction(() => createProject(false, "ilustratif"), "/kriteria")}
              >
                <strong>Mulai data kosong</strong>
                <span>0 segmen · Bobot acuan tersedia · Isi titik lokasi dan plafon sendiri</span>
              </button>
              <button
                type="button"
                className="survey-start-option"
                onClick={() => fileInputRef.current?.click()}
              >
                <strong>Impor skenario JSON</strong>
                <span>Validasi dan pratinjau berkas cadangan sebelum mengganti skenario aktif</span>
              </button>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              className="sr-only"
              aria-label="Pilih berkas skenario JSON"
              onChange={handleFileSelect}
            />
          </section>

          {importError && (
            <p role="alert" className="border border-line bg-sunken p-3 text-[12px] text-danger">
              {importError}
            </p>
          )}

          {importPreview && (
            <div className="border border-line bg-surface p-3.5 text-[13px]">
              <p className="font-semibold text-ink">Pratinjau impor: {importPreview.fileName}</p>
              <p className="mt-1 text-ink-soft">
                Preset dasar: {presetLabel(importPreview.scenario.preset)} ·{" "}
                {importPreview.scenario.alternatives.length} segmen · Plafon{" "}
                {formatMillions(importPreview.scenario.plafonPerFase)}/fase · Ambang C9 ≥{" "}
                {fmt(importPreview.scenario.c9MinFase1, 0)}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button type="button" className="btn btn-primary btn-sm" onClick={applyImported}>
                  Terapkan skenario ini
                </button>
                <button
                  type="button"
                  className="btn btn-quiet btn-sm"
                  onClick={() => setImportPreview(null)}
                >
                  Batal
                </button>
              </div>
            </div>
          )}

          <section aria-labelledby="sec-ref-presets">
            <h3 id="sec-ref-presets" className="hud-faint mb-2">Lihat data acuan (baca-saja)</h3>
            <div className="grid gap-2 sm:grid-cols-2">
              <button
                type="button"
                className="survey-start-option"
                onClick={() => runAction(() => returnToPreset("ilustratif"), illustrativeHref ?? "/dashboard")}
              >
                <strong>Simulasi Jatinangor</strong>
                <span>AHP hierarki 3 klaster · A3 (0,7674) &gt; A1 (0,5650) · [SIMULASI]</span>
              </button>
              <button
                type="button"
                className="survey-start-option"
                onClick={() => runAction(() => returnToPreset("naskah_uts"), "/dashboard")}
              >
                <strong>Simulasi Naskah UTS</strong>
                <span>AHP datar 8×8 · CR 0,0104 · A3 (0,6445) &gt; A1 (0,5774) · [SIMULASI]</span>
              </button>
            </div>
          </section>

          {(savedProjects.length > 0 || (legacyAvailable && (!scenario || project))) && (
            <section aria-labelledby="sec-saved-scenarios">
              <h3 id="sec-saved-scenarios" className="hud-faint mb-2">Skenario tersimpan di browser ini</h3>
              <div className="grid gap-2">
                {savedProjects.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className="survey-start-option"
                    onClick={() => runAction(() => openProject(item.id), stayOnResults ? pathname : "/dashboard")}
                  >
                    <strong>{item.name}</strong>
                    <span>
                      {item.scenario.alternatives.length} titik ·{" "}
                      {presetLabel(item.scenario.preset)}
                    </span>
                  </button>
                ))}
                {legacyAvailable && (!scenario || project) && (
                  <button
                    type="button"
                    className="survey-start-option"
                    onClick={() => runAction(openLegacy, stayOnResults ? pathname : "/dashboard")}
                  >
                    <strong>Skenario Saya (tersimpan otomatis)</strong>
                    <span>Pulihkan data skenario sebelum proyek bernama</span>
                  </button>
                )}
              </div>
            </section>
          )}
        </div>
      </div>
    </dialog>
  );
}
