"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type ChangeEvent, type KeyboardEvent } from "react";
import Link from "next/link";
import { AllocationSummary } from "../../components/AllocationSummary";
import { SegmentDecision } from "../../components/SegmentDecision";
import { SegmentForm } from "../../components/SegmentForm";
import { MapModeToggle } from "../../components/map/MapModeToggle";
import { PriorityMapPanel } from "../../components/map/PriorityMapPanel";
import { download, fmt, formatMillions, formatPhase, presetLabel } from "../../lib/format";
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
    scenario, discardScenario, importScenario, storageError, hydrated, pickMode, setPickMode, setDraftLatLng,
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
    addButton.current?.focus();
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
        <div className="flex flex-wrap items-center justify-end gap-2 text-[13px]">
          <span className="chip chip-neutral"><strong className="tnum text-ink">{alternatives.length}</strong> segmen kandidat</span>
          {cr !== undefined && <Link href="/ahp" className="chip chip-primary" aria-label={`Konsistensi AHP ${fmt(cr)}`}>
            <span>{result.ahp.mode === "hierarki" ? "CR klaster" : "CR AHP"}</span> <strong className="tnum">{fmt(cr)}</strong>
          </Link>}
        </div>
      </header>

      <section aria-label="Ringkasan keputusan" className="decision-strip mt-3">
        <div className="min-w-0">
          <p className="text-[13px] font-semibold text-ink-soft">
            [SIMULASI] <span className="font-normal">· {scenario ? "Skenario Saya" : presetLabel(dataset.id)}</span>
          </p>
          <h2 className="mt-1.5 text-lg font-semibold text-pretty">
            {phaseOne.length > 0
              ? <>Fase 1 · {phaseOne.map(({ alternatif_id }) => alternatif_id).join(", ")}</>
              : "Belum ada segmen untuk Fase 1"}
          </h2>
          <p className="mt-1 text-sm tnum text-ink-soft"><strong className="decision-amount">{formatMillions(phaseOneSpend)}</strong> dari plafon {formatMillions(allocation.plafonPerFase)} per fase</p>
        </div>
        <Link href="/hasil" className="btn btn-secondary">{phaseOne.length > 0 ? "Buka Anggaran" : "Tinjau alokasi"}</Link>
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
        <button ref={addButton} type="button" className="btn btn-primary ml-auto" aria-haspopup="dialog"
          onClick={() => {
            setAddedName("");
            if (pickMode) setPickMode(false);
            else setShowForm(true);
          }}>
          {showForm && pickMode ? "Kembali ke form" : "+ Tambah titik"}
        </button>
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
          <PriorityMapPanel onSelect={selectSegment} />
        </section>

        <section id="panel-peringkat" role={compact ? "tabpanel" : undefined} aria-labelledby={compact ? "tab-peringkat" : "heading-peringkat"}
          className={`${visiblePanel === "peringkat" ? "" : "hidden lg:block"} workspace-ranking`}>
          <div className="workspace-heading">
            <h2 id="heading-peringkat" className="headline">Peringkat urgensi</h2>
            <span className="score-column-label">Skor TOPSIS</span>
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
                    aria-pressed={selected} onClick={() => selectSegment(alt.id)}>
                    <span className="ranking-position" style={{ color: rankColor(rank) }}>{rank}</span>
                    <span className="min-w-0 break-words text-left">
                      <strong>{alt.id} · {alt.nama_segmen}</strong>
                      <span className="block text-xs text-ink-soft">{formatPhase(item?.fase ?? null)}{selected ? " · Terpilih" : ""}</span>
                    </span>
                    <span className="ranking-score tnum">{fmt(cc)}</span>
                  </button>
                </li>
              );
            })}
          </ol>
        </section>

        <div className="workspace-selection">
          <SegmentDecision compact />
        </div>
      </div>

      <div className="mt-5">
        <AllocationSummary allocation={result.allocation} title="Rencana pemasangan bertahap" />
      </div>

      <section aria-labelledby="kelola-skenario" className="mt-5 border border-line bg-ground p-4 sm:p-6">
        <h2 id="kelola-skenario" className="headline">Kelola skenario</h2>
        <p role="status" className="mt-1 text-sm font-semibold">
          {scenario ? `Skenario Saya aktif · ${alternatives.length} segmen kandidat` : "Preset acuan terkunci"}
        </p>
        <p className="mt-1 text-sm text-ink-soft">
          {scenario ? "Hasil skenario dihitung dari nilai aktif, sehingga tidak identik dengan angka acuan paper." :
            "Menambah titik hanya mengubah salinan skenario; angka acuan paper tetap utuh."}
        </p>
        {!scenario ? <div className="mt-4 border-t border-line pt-4">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0">
              <label htmlFor="dataset-preset-select" className="text-sm font-semibold">Dataset acuan</label>
              <p className="mt-1 max-w-2xl text-xs text-ink-soft">Pilih basis angka sebelum membuat Skenario Saya. Pilihan ini hanya mengganti dataset acuan; tidak mengubah paper atau data sumber.</p>
            </div>
            <select id="dataset-preset-select" aria-label="Dataset acuan" value={datasetId}
              onChange={(event) => setDatasetId(event.target.value)} className="input preset-select">
              <option value="ilustratif">Ilustratif · hierarki</option>
              <option value="naskah_uts">Acuan Naskah UTS · datar 8×8</option>
            </select>
          </div>
          <div className="mt-3 grid gap-2 text-xs text-ink-soft sm:grid-cols-2">
            <p><strong className="text-ink">Ilustratif</strong> · contoh aplikasi dengan AHP hierarki dan data demo dari spreadsheet.</p>
            <p><strong className="text-ink">Acuan Naskah UTS</strong> · model AHP datar 8×8 untuk mencocokkan angka paper.</p>
          </div>
        </div> : <p className="mt-3 text-xs text-ink-soft">Preset tidak ditampilkan di header karena Skenario Saya sedang aktif. Hapus skenario untuk memilih dataset acuan lain.</p>}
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
      </section>
    </div>
  );
}
