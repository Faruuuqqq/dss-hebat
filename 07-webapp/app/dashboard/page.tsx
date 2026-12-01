"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type ChangeEvent, type KeyboardEvent } from "react";
import Link from "next/link";
import { AllocationSummary } from "../../components/AllocationSummary";
import { SegmentDecision } from "../../components/SegmentDecision";
import { SurveyScenarioControls } from "../../components/SurveyScenarioControls";
import { SurveyWorkbench } from "../../components/SurveyWorkbench";
import { SegmentForm } from "../../components/SegmentForm";
import { MapModeToggle } from "../../components/map/MapModeToggle";
import { PriorityMapPanel } from "../../components/map/PriorityMapPanel";
import { download, fmt, formatMillions, formatPhase } from "../../lib/format";
import { rankColor } from "../../lib/palette";
import { parseScenario } from "../../lib/scenario";
import { useDSS } from "../../lib/store";

const panels = [
  { id: "peta", label: "Peta" },
  { id: "peringkat", label: "Peringkat" },
] as const;

type Panel = (typeof panels)[number]["id"];

const compactMedia = "(max-width: 1023px)";
function subscribeToLayout(callback: () => void) {
  const media = window.matchMedia(compactMedia);
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
}

function setViewParam(key: string, value: string) {
  const url = new URL(window.location.href);
  if (url.searchParams.get(key) === value) return;
  url.searchParams.set(key, value);
  window.history.replaceState(null, "", url);
}

export default function DashboardPage() {
  const {
    dataset, datasetId, setDatasetId, result, selectedAltId, setSelectedAltId, activeMapMode, setActiveMapMode,
    scenario, project, discardScenario, importScenario, storageError, hydrated, pickMode, setPickMode, setDraftLatLng,
  } = useDSS();
  const compact = useSyncExternalStore(subscribeToLayout, () => window.matchMedia(compactMedia).matches, () => false);
  const [panel, setPanel] = useState<Panel>("peta");
  const [showForm, setShowForm] = useState(false);
  const [addedName, setAddedName] = useState("");
  const [notice, setNotice] = useState<{ message: string; error: boolean } | null>(null);
  const addButton = useRef<HTMLButtonElement>(null);
  const tabRefs = useRef<Record<Panel, HTMLButtonElement | null>>({ peta: null, peringkat: null });
  const hasReadLocation = useRef(false);
  const alternatives = dataset.alternatives;
  const topId = alternatives[result.topsis.sortedIndices[0]]?.id;

  const selectSegment = useCallback((id: string) => {
    setSelectedAltId(id);
    setViewParam("segmen", id);
  }, [setSelectedAltId]);

  useEffect(() => {
    if (!hydrated) return;
    function restoreView() {
      const query = new URLSearchParams(window.location.search);
      setPanel(query.get("panel") === "peringkat" ? "peringkat" : "peta");
      const id = query.get("segmen");
      if (id && alternatives.some((alternative) => alternative.id === id)) setSelectedAltId(id);
      else if (id && topId) selectSegment(topId);
    }
    if (!hasReadLocation.current) {
      hasReadLocation.current = true;
      restoreView();
      if (window.location.hash === "#ringkasan-fase") {
        document.getElementById("ringkasan-fase")?.focus();
      }
      if (window.location.hash === "#lihat-alasan-lokasi") {
        document.getElementById("lihat-alasan-lokasi")?.focus();
      }
    }
    window.addEventListener("popstate", restoreView);
    return () => window.removeEventListener("popstate", restoreView);
  }, [hydrated, alternatives, topId, setSelectedAltId, selectSegment]);

  useEffect(() => {
    if (!hydrated || !topId) return;
    const id = new URLSearchParams(window.location.search).get("segmen");
    if (!id) return;
    if (alternatives.some((alternative) => alternative.id === id)) setSelectedAltId(id);
    else selectSegment(topId);
  }, [alternatives, hydrated, selectSegment, setSelectedAltId, topId]);

  function openSegment(id: string) {
    selectSegment(id);
    requestAnimationFrame(() => {
      const heading = document.getElementById("titik-terpilih");
      heading?.focus({ preventScroll: true });
      heading?.scrollIntoView({ block: "start" });
    });
  }

  function activatePanel(next: Panel) {
    setPanel(next);
    setViewParam("panel", next);
  }

  function handleTabKeys(event: KeyboardEvent<HTMLButtonElement>, id: Panel) {
    const next = id === "peta" ? "peringkat" : "peta";
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      tabRefs.current[next]?.focus();
    } else if (event.key === "Home" || event.key === "End") {
      event.preventDefault();
      tabRefs.current[event.key === "Home" ? "peta" : "peringkat"]?.focus();
    }
  }

  function closeForm() {
    setShowForm(false);
    setPickMode(false);
    setDraftLatLng(null);
    if (panel === "peringkat" || !compact) addButton.current?.focus();
    else tabRefs.current.peta?.focus();
  }

  async function handleImport(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setNotice(null);
    const raw = await file.text().catch(() => null);
    if (raw === null) {
      setNotice({ message: "Berkas skenario tidak bisa dibaca.", error: true });
      return;
    }
    const parsed = parseScenario(raw);
    if ("error" in parsed) {
      setNotice({ message: parsed.error, error: true });
      return;
    }
    if (scenario && !window.confirm("Ganti Skenario Saya dengan isi berkas JSON?")) return;
    if (importScenario(parsed.scenario)) setNotice({ message: "Skenario dipulihkan dari berkas.", error: false });
  }

  const { allocation } = result;
  const phaseOne = allocation.items.filter(({ fase }) => fase === 1);
  const phaseOneSpend = allocation.subtotals[1] ?? 0;
  const cr = result.ahp.hierarchicalResult?.cluster.CR ?? result.ahp.flatResult?.CR;
  const visiblePanel = pickMode ? "peta" : panel;
  const allocations = new Map(allocation.items.map((item) => [item.alternatif_id, item]));

  return (
    <div className="frame dashboard-workspace pb-12">
      <header className="flex flex-wrap items-baseline justify-between gap-2 pt-5 sm:pt-7">
        <h1 id="dashboard-title" className="dashboard-title text-balance">Prioritas CCTV Jatinangor</h1>
      </header>
      <SurveyScenarioControls />

      {(!project || project.ready) && <>
      <section id="ringkasan-fase" tabIndex={-1} aria-label="Ringkasan keputusan" className="decision-strip mt-4">
        <div className="min-w-0">
          <h2 className="headline">Rekomendasi Fase 1</h2>
          {phaseOne.length > 0 ? (
            <ul className="phase-picks mt-2">
              {phaseOne.map(({ alternatif_id, nama_segmen }) => (
                <li key={alternatif_id}>
                  <button type="button" onClick={() => openSegment(alternatif_id)}>
                    <span className="tnum text-ink-soft">{alternatif_id}</span>
                    <span>{nama_segmen}</span>
                    <span className="text-primary" aria-hidden="true">↘</span>
                  </button>
                </li>
              ))}
            </ul>
          ) : <p className="mt-2 text-ink-soft">Belum ada lokasi yang masuk fase pertama dengan plafon dan ambang kesiapan saat ini.</p>}
        </div>
        <div className="min-w-0">
          <dl className="decision-budget tnum">
            <div><dt>Terpakai</dt><dd className="decision-amount">{formatMillions(phaseOneSpend)}</dd></div>
            <div><dt>Plafon</dt><dd>{formatMillions(allocation.plafonPerFase)}</dd></div>
            <div><dt>Sisa plafon</dt><dd>{formatMillions(allocation.remainingBudget[1] ?? allocation.plafonPerFase)}</dd></div>
          </dl>
          <div className="mt-3 flex flex-wrap gap-2">
            <a href="#rencana-pemasangan" className="btn btn-primary">Lihat rencana pemasangan</a>
            {project && <a href="#data-survei" className="btn btn-secondary">Edit data dan plafon</a>}
            <Link href="/perbandingan" className="btn btn-secondary">Coba anggaran lain</Link>
          </div>
        </div>
      </section>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        <div role="tablist" aria-label="Tampilan Dashboard" className="segmented dashboard-tabs lg:hidden">
          {panels.map(({ id, label }) => (
            <button key={id} ref={(node) => { tabRefs.current[id] = node; }} type="button" role="tab"
              id={`tab-${id}`} aria-controls={`panel-${id}`} aria-selected={visiblePanel === id}
              tabIndex={visiblePanel === id ? 0 : -1} onKeyDown={(event) => handleTabKeys(event, id)}
              onClick={() => { if (id === "peringkat" && pickMode) setPickMode(false); activatePanel(id); }}>
              {label}
            </button>
          ))}
        </div>
        {addedName && <p role="status" className="text-sm font-semibold text-ok">{addedName} ditambahkan.</p>}
        {pickMode && <button type="button" className="btn btn-secondary ml-auto" onClick={() => setPickMode(false)}>Kembali ke form</button>}
      </div>
      {showForm && (
        <SegmentForm onClose={closeForm} onSave={(id, name) => {
          selectSegment(id);
          setAddedName(name);
        }} onPickStart={() => {
          setPickMode(true);
          activatePanel("peta");
          requestAnimationFrame(() => {
            document.getElementById("heading-peta")?.focus({ preventScroll: true });
            document.getElementById("panel-peta")?.scrollIntoView({ block: "start" });
          });
        }} />
      )}

      <div className="decision-workspace mt-3">
        <section id="panel-peta" role={compact ? "tabpanel" : undefined} aria-labelledby={compact ? "tab-peta" : "heading-peta"}
          className={`${visiblePanel === "peta" ? "" : "hidden lg:block"} workspace-map`}>
          <div className="workspace-heading">
            <h2 id="heading-peta" tabIndex={-1} className="headline">Peta prioritas segmen</h2>
            <MapModeToggle mode={activeMapMode} onChange={setActiveMapMode} />
          </div>
          {project && alternatives.some((alt) => alt.lat === null) && <p className="px-3 pt-2 text-sm text-ink-soft">
            Titik tanpa koordinat tetap ikut dihitung dan dapat dipilih dari Peringkat.
          </p>}
          <PriorityMapPanel onSelect={selectSegment} />
        </section>

        <section id="panel-peringkat" role={compact ? "tabpanel" : undefined} aria-labelledby={compact ? "tab-peringkat" : "heading-peringkat"}
          className={`${visiblePanel === "peringkat" ? "" : "hidden lg:block"} workspace-ranking`}>
          <div className="workspace-heading">
            <div><h2 id="heading-peringkat" className="headline">Peringkat urgensi</h2><p className="text-sm text-ink-soft">{alternatives.length} segmen kandidat · Skor 0–1</p></div>
            {project ? <a href="#data-survei" className="btn btn-quiet">Data survei</a> :
              <button ref={addButton} type="button" className="btn btn-secondary" aria-haspopup="dialog"
                onClick={() => { setAddedName(""); setShowForm(true); }}>Tambah titik</button>}
          </div>
          <ol className="ranking-list" aria-label="Peringkat segmen TOPSIS">
            {result.topsis.sortedIndices.map((index) => {
              const alt = alternatives[index];
              const rank = result.topsis.rankings[index];
              const cc = result.topsis.CC[index];
              const item = allocations.get(alt.id);
              const selected = alt.id === selectedAltId;
              return (
                <li key={alt.id}>
                  <button type="button" className={`ranking-row ${selected ? "row-selected" : ""}`}
                    aria-label={`${alt.id} ${alt.nama_segmen}, peringkat ${rank}, ${formatPhase(item?.fase ?? null)}`}
                    aria-pressed={selected} onClick={() => compact ? openSegment(alt.id) : selectSegment(alt.id)}>
                    <span className="ranking-position" style={{ color: rankColor() }}>{rank}</span>
                    <span className="min-w-0 break-words text-left">
                      <strong>{alt.id} · {alt.nama_segmen}</strong>
                      <span className="block text-xs text-ink-soft">{item?.fase === 1 ? "Masuk fase 1" : formatPhase(item?.fase ?? null)}{selected ? " · Sedang dilihat" : ""}</span>
                    </span>
                    <span className="ranking-score tnum" title={fmt(cc)}>{fmt(cc, 3)}</span>
                  </button>
                </li>
              );
            })}
          </ol>
        </section>

        <div className="workspace-selection">
          <SegmentDecision compact panel={visiblePanel} />
        </div>
      </div>

      <div className="mt-5" id="rencana-pemasangan">
        <AllocationSummary allocation={result.allocation} title="Rencana pemasangan bertahap" />
      </div>

      </>}
      {project && <SurveyWorkbench key={project.id} />}
      {!project && <section aria-labelledby="kelola-skenario" className="mt-5 border border-line bg-ground p-4 sm:p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="kelola-skenario" className="headline">Kelola skenario</h2>
          {cr !== undefined && <Link href="/ahp" className="text-sm text-primary underline underline-offset-4" aria-label={`Konsistensi AHP ${fmt(cr)}`}>
            Konsistensi AHP · <span className="tnum">{fmt(cr)}</span>
          </Link>}
        </div>
        {!scenario ? <div className="mt-4 border-t border-line pt-4">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0">
              <label htmlFor="dataset-preset-select" className="text-sm font-semibold">Dataset acuan</label>
            </div>
            <select id="dataset-preset-select" aria-label="Dataset acuan" value={datasetId}
              onChange={(event) => setDatasetId(event.target.value)} className="input preset-select">
              <option value="ilustratif">Ilustratif · hierarki</option>
              <option value="naskah_uts">Acuan Naskah UTS · datar 8×8</option>
            </select>
          </div>
        </div> : null}
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <label className="btn btn-quiet focus-within:outline focus-within:outline-2 focus-within:outline-accent">
            Impor JSON
            <input type="file" accept="application/json,.json" onChange={handleImport} className="sr-only" />
          </label>
          {scenario && <>
            <button type="button" className="btn btn-quiet" onClick={() =>
              download(`skenario-sipriocctv-${scenario.preset}.json`, JSON.stringify(scenario, null, 2), "application/json")}>
              Ekspor JSON
            </button>
            <button type="button" className="btn btn-danger" onClick={() => {
              if (window.confirm("Hapus Skenario Saya dan kembali ke preset?")) discardScenario();
            }}>Hapus skenario</button>
          </>}
        </div>
        {notice && <p role={notice.error ? "alert" : "status"} className="mt-3 text-sm">{notice.message}</p>}
        {storageError && <p role="alert" className="mt-3 text-sm text-danger">{storageError}</p>}
      </section>}
    </div>
  );
}
