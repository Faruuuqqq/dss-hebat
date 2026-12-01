"use client";

import { useRef, useState } from "react";
import { useDSS } from "../lib/store";

export function SurveyScenarioControls() {
  const { project, savedProjects, createProject, openProject, returnToPreset, hydrated, datasetId, scenario, legacyAvailable, openLegacy } = useDSS();
  const dialog = useRef<HTMLDialogElement>(null);
  const [tab, setTab] = useState<"create" | "open">("create");

  function show(mode: typeof tab) {
    setTab(mode);
    dialog.current?.showModal();
  }

  function switchScenario(action: () => void, focusId = "ringkasan-fase") {
    if (project && !project.saved && !window.confirm("Draf belum disimpan. Tinggalkan draf ini?")) return;
    dialog.current?.close();
    action();
    requestAnimationFrame(() => document.getElementById(focusId)?.focus());
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line py-3">
      <p className="text-sm text-ink-soft">Skenario aktif · <strong className="text-ink">{project?.name ??
        (scenario ? "Skenario Saya" : datasetId === "naskah_uts" ? "Acuan Naskah UTS" : "Preset Jatinangor")}</strong>{!project && " · [SIMULASI]"}</p>
      <div className="flex flex-wrap gap-2">
        <button type="button" className="btn btn-secondary" disabled={!hydrated} aria-haspopup="dialog"
          onClick={() => show("create")}>Buat skenario</button>
        {(savedProjects.length > 0 || (legacyAvailable && (!scenario || project))) && <button type="button" className="btn btn-quiet" aria-haspopup="dialog"
          onClick={() => show("open")}>Buka skenario</button>}
        {project && <button type="button" className="btn btn-quiet"
          onClick={() => switchScenario(returnToPreset)}>Kembali ke preset</button>}
      </div>

      <dialog ref={dialog} className="segment-dialog" aria-labelledby="survey-scenario-title">
        <div className="segment-dialog-form">
          <header className="segment-dialog-header">
            <h2 id="survey-scenario-title" className="headline">{tab === "create" ? "Buat skenario" : "Buka skenario"}</h2>
            <button type="button" className="btn btn-quiet" onClick={() => dialog.current?.close()}>Tutup</button>
          </header>
          <div className="segment-dialog-body">
            {tab === "create" ? <>
              <button type="button" className="survey-start-option" onClick={() => switchScenario(() => createProject(true), "survey-workbench-title")}>
                <strong>Salin preset Jatinangor</strong>
                <span>Titik, nilai, bobot tim, dan plafon sudah terisi. Edit salinannya untuk melihat dampak perubahan.</span>
              </button>
              <button type="button" className="survey-start-option" onClick={() => switchScenario(() => createProject(false), "survey-workbench-title")}>
                <strong>Mulai dengan titik sendiri</strong>
                <span>Daftar titik kosong. Kriteria, satuan, dan bobot standar tim sudah tersedia.</span>
              </button>
            </> : <>
            {savedProjects.map((item) => (
              <button key={item.id} type="button" className="survey-start-option" onClick={() => switchScenario(() => openProject(item.id))}>
                <strong>{item.name}</strong><span>{item.scenario.alternatives.length} titik</span>
              </button>
            ))}
            {legacyAvailable && (!scenario || project) && <button type="button" className="survey-start-option" onClick={() => switchScenario(openLegacy)}>
              <strong>Skenario Saya lama</strong><span>Buka data yang disimpan sebelum skenario bernama tersedia.</span>
            </button>}
            </>}
          </div>
        </div>
      </dialog>
    </div>
  );
}
