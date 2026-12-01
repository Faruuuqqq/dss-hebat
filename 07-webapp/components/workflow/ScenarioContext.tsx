"use client";

import { useState } from "react";
import { useDSS } from "../../lib/store";
import { ScenarioDialog } from "./ScenarioDialog";

export function ScenarioContext({ compact = false }: { compact?: boolean }) {
  const {
    hydrated,
    datasetId,
    result,
    project,
    scenario,
    storageError,
    workflow,
  } = useDSS();
  const [dialogOpen, setDialogOpen] = useState(false);

  const scenarioName = project?.name
    ?? (scenario
      ? "Skenario Saya"
      : datasetId === "naskah_uts"
        ? "Simulasi Naskah UTS"
        : "Simulasi Jatinangor");

  const modelLabel = result.ahp.mode === "datar"
    ? "AHP datar 8×8"
    : "AHP hierarki 3 klaster";

  const persistenceText = !hydrated
    ? "Memuat status…"
    : storageError
      ? "Gagal menyimpan di browser"
      : workflow.mode === "reference"
        ? "Data acuan (baca-saja)"
        : project && !project.saved
          ? "Draf belum disimpan"
          : "Tersimpan di browser ini";

  return (
    <div className="scenario-context border-b border-line bg-surface">
      <div className="frame flex flex-wrap items-center justify-between gap-x-4 gap-y-2 py-2.5 text-[12px]">
        <div className="scenario-meta flex min-w-0 flex-wrap items-center">
          <span className="scenario-name font-semibold text-ink">{scenarioName}</span>
          <span className="font-mono text-[11px] text-ink-soft">{modelLabel}</span>
          <span className="chip chip-neutral">[SIMULASI]</span>
          <span
            role={storageError ? "alert" : "status"}
            className={`scenario-persistence ${storageError ? "font-medium text-danger" : "text-ink-soft"}`}
          >
            {persistenceText}
          </span>
        </div>

        {!compact && (
          <button
            type="button"
            className="btn btn-quiet btn-sm"
            disabled={!hydrated}
            aria-haspopup="dialog"
            onClick={() => setDialogOpen(true)}
          >
            Ganti skenario
          </button>
        )}
      </div>
      <ScenarioDialog open={dialogOpen} onClose={() => setDialogOpen(false)} />
    </div>
  );
}
