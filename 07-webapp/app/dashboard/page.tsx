"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type ChangeEvent } from "react";
import Link from "next/link";
import { AllocationSummary } from "../../components/AllocationSummary";
import { SegmentDecision } from "../../components/SegmentDecision";
import { SurveyScenarioControls } from "../../components/SurveyScenarioControls";
import { SurveyWorkbench } from "../../components/SurveyWorkbench";
import { SegmentForm } from "../../components/SegmentForm";
import { MapModeToggle } from "../../components/map/MapModeToggle";
import { PriorityMapPanel } from "../../components/map/PriorityMapPanel";
import { c9Status, download, fmt, formatMillions, formatPhase } from "../../lib/format";
import { rankColor } from "../../lib/palette";
import { parseScenario } from "../../lib/scenario";
import { useDSS } from "../../lib/store";
import { STEP_META } from "../../lib/workflow-status";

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
    c9MinFase1, workflow,
  } = useDSS();
  const compact = useSyncExternalStore(subscribeToLayout, () => window.matchMedia(compactMedia).matches, () => false);
  const [panel, setPanel] = useState<Panel>("peta");
  const [showForm, setShowForm] = useState(false);
  const [showAllRanks, setShowAllRanks] = useState(false);
  const [addedName, setAddedName] = useState("");
  const [notice, setNotice] = useState<{ message: string; error: boolean } | null>(null);
  const addButton = useRef<HTMLButtonElement>(null);
  const allRanksDialog = useRef<HTMLDialogElement>(null);
  const allRanksOpener = useRef<HTMLElement | null>(null);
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
    requestAnimationFrame(() => {
      const target = next === "peta" ? document.getElementById("panel-peta") : document.getElementById("panel-peringkat");
      target?.scrollIntoView({ block: "start", behavior: "smooth" });
    });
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

  useEffect(() => {
    const dialog = allRanksDialog.current;
    if (!dialog) return;
    if (showAllRanks && !dialog.open) dialog.showModal();
    else if (!showAllRanks && dialog.open) dialog.close();
  }, [showAllRanks]);

  const { allocation } = result;
  const phaseOne = allocation.items.filter(({ fase }) => fase === 1);
  const phaseOneIds = new Set(phaseOne.map((item) => item.alternatif_id));
  const phaseOneSpend = allocation.subtotals[1] ?? 0;
  const cr = result.ahp.hierarchicalResult?.cluster.CR ?? result.ahp.flatResult?.CR;
  const visiblePanel = pickMode ? "peta" : panel;
  const allocations = new Map(allocation.items.map((item) => [item.alternatif_id, item]));
  // Hanya lokasi yang benar-benar masuk Fase 1. Jangan menebak dua teratas.
  const featuredIndices = result.topsis.sortedIndices.filter((index) => phaseOneIds.has(alternatives[index].id));

  return (
    <div className="frame dashboard-workspace pb-12">
      <header className="flex flex-wrap items-baseline justify-between gap-2 pt-5 sm:pt-7">
        <h1 id="dashboard-title" className="display-2 text-[clamp(1.625rem,3.2vw,2.5rem)] leading-tight text-balance">
          Prioritas CCTV Jatinangor
        </h1>
      </header>
      <SurveyScenarioControls />

      {!hydrated ? (
        <section aria-busy="true" aria-label="Memuat skenario" className="mt-4 border border-line bg-surface p-4 text-sm text-ink-soft">
          Memuat skenario tersimpan…
        </section>
      ) : null}

      {(!project || project.ready) && <>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        <div role="group" aria-label="Tampilan Dashboard" className="segmented dashboard-tabs lg:hidden">
          {panels.map(({ id, label }) => (
            <button key={id} type="button" id={`tab-${id}`} aria-pressed={visiblePanel === id}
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

      <div className="mt-4 grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
        {/* Peta diperbesar dan dinaikkan di kolom utama kiri */}
        <section id="panel-peta" aria-labelledby="heading-peta"
          className={`${visiblePanel === "peta" ? "" : "hidden lg:block"} workspace-map lg:col-span-8`}>
          <div className="workspace-heading">
            <h2 id="heading-peta" tabIndex={-1} className="headline">Peta prioritas segmen</h2>
            <MapModeToggle mode={activeMapMode} onChange={setActiveMapMode} />
          </div>
          {project && alternatives.some((alt) => alt.lat === null) && <p className="px-3 pt-2 text-sm text-ink-soft">
            Titik tanpa koordinat tetap ikut dihitung dan dapat dipilih dari Peringkat.
          </p>}
          <PriorityMapPanel onSelect={selectSegment} />
        </section>

        {/* Kolom kanan sebelah maps: Rekomendasi Fase 1 di atas Peringkat Urgensi */}
        <div className="space-y-5 lg:col-span-4">
          <section id="ringkasan-fase" tabIndex={-1} aria-label="Rekomendasi Fase 1" className="border border-line bg-surface p-4 sm:p-5">
            <h2 className="headline">Rekomendasi Fase 1</h2>
            {phaseOne.length > 0 ? (
              <ul className="phase-picks mt-2">
                {phaseOne.map(({ alternatif_id, nama_segmen, biaya_rp, skor_c9, warning }) => (
                  <li key={alternatif_id}>
                    <button type="button" onClick={() => openSegment(alternatif_id)} className="items-start">
                      <span className="tnum pt-0.5 text-ink-soft">{alternatif_id}</span>
                      <span className="min-w-0">
                        <span className="block font-semibold text-ink">{nama_segmen}</span>
                        <span className="mt-0.5 block text-[12px] text-ink-soft">
                          {formatMillions(biaya_rp)} · Kesiapan C9 {c9Status(skor_c9, c9MinFase1)}
                        </span>
                        {warning && <span className="mt-1 block text-[11px] text-warn">Bersyarat: kesiapan teknis belum terpenuhi.</span>}
                      </span>
                      <span className="pt-0.5 text-primary" aria-hidden="true">↘</span>
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="mt-2 space-y-2 text-sm text-ink-soft">
                <p>Belum ada lokasi yang masuk Fase 1 dengan plafon dan ambang kesiapan saat ini.</p>
                <p className="text-[12px]">
                  Penyebab umum: biaya satu titik melebihi plafon, atau skor C9 di bawah ambang. Ubah plafon/kesiapan di Hasil, atau lihat seluruh status di peringkat lengkap.
                </p>
                <div className="flex flex-wrap gap-2">
                  <Link href="/hasil#rencana-pemasangan" className="btn btn-secondary btn-sm">Atur plafon di Hasil</Link>
                  <button type="button" className="btn btn-quiet btn-sm" onClick={(event) => {
                    allRanksOpener.current = event.currentTarget;
                    setShowAllRanks(true);
                  }}>
                    Lihat status semua lokasi
                  </button>
                </div>
              </div>
            )}

            <dl className="decision-budget mt-4 border-t border-line pt-3 tnum">
              <div><dt>Terpakai</dt><dd className="decision-amount">{formatMillions(phaseOneSpend)}</dd></div>
              <div><dt>Plafon</dt><dd>{formatMillions(allocation.plafonPerFase)}</dd></div>
              <div><dt>Sisa plafon</dt><dd>{formatMillions(allocation.remainingBudget[1] ?? allocation.plafonPerFase)}</dd></div>
            </dl>
            <div className="mt-3 flex flex-wrap gap-2">
              <a href="#rencana-pemasangan" className="btn btn-primary btn-sm">Lihat rencana pemasangan</a>
              {project && <a href="#data-survei" className="btn btn-secondary btn-sm">Edit data dan plafon</a>}
              <Link href="/perbandingan" className="btn btn-secondary btn-sm">Coba anggaran lain</Link>
            </div>
          </section>

          <section id="panel-peringkat" aria-labelledby="heading-peringkat" className="workspace-ranking">
            <div className="workspace-heading">
              <div>
                <h2 id="heading-peringkat" className="headline">Peringkat urgensi</h2>
                <p className="text-xs text-ink-soft">Urgensi teratas (Fase 1)</p>
              </div>
              {project ? <a href="#data-survei" className="btn btn-quiet btn-sm">Data survei</a> :
                <button ref={addButton} type="button" className="btn btn-secondary btn-sm" aria-haspopup="dialog"
                  onClick={() => { setAddedName(""); setShowForm(true); }}>Tambah titik</button>}
            </div>
            {featuredIndices.length > 0 ? <ol className="ranking-list" aria-label="Peringkat segmen TOPSIS Fase 1">
              {featuredIndices.map((index) => {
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
                      <span className="ranking-score tnum" title={fmt(cc)}>{fmt(cc, 4)}</span>
                    </button>
                  </li>
                );
              })}
            </ol> : (
              <p className="px-4 py-3 text-sm text-ink-soft">
                Tidak ada lokasi yang masuk Fase 1. Lihat status semua lokasi atau sesuaikan plafon dan kesiapan.
              </p>
            )}
            <div className="border-t border-line px-4 py-2.5 text-right">
              <button
                type="button"
                className="text-sm font-semibold text-primary underline underline-offset-4"
                aria-haspopup="dialog"
                onClick={(event) => {
                  allRanksOpener.current = event.currentTarget;
                  setShowAllRanks(true);
                }}
              >
                Lihat Selengkapnya ({alternatives.length} lokasi)
              </button>
            </div>
          </section>
        </div>

        <div className="lg:col-span-12">
          <SegmentDecision compact panel={visiblePanel} />
        </div>
      </div>

      {hydrated && (
        <section aria-label="Status alur keputusan" className="mt-5 flex flex-wrap items-center justify-between gap-3 border border-line bg-surface p-4">
          <div className="min-w-0">
            {workflow.next ? (
              <>
                <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-ink-soft">
                  Langkah berikutnya
                </p>
                <h2 className="headline mt-0.5 text-ink">
                  Lanjutkan analisis: {STEP_META[workflow.next].label}
                </h2>
                {workflow.reasons[workflow.next] && (
                  <p className="mt-1 text-[13px] text-ink-soft">{workflow.reasons[workflow.next]}</p>
                )}
              </>
            ) : (
              <>
                <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-ok">
                  Alur selesai
                </p>
                <h2 className="headline mt-0.5 text-ink">
                  {workflow.mode === "reference"
                    ? "Contoh keputusan siap ditinjau"
                    : "Semua tahap telah ditinjau"}
                </h2>
              </>
            )}
          </div>
          <Link
            href={workflow.next ? STEP_META[workflow.next].href : "/hasil"}
            className="btn btn-primary"
          >
            {workflow.next ? `Lanjut: ${STEP_META[workflow.next].shortLabel} →` : "Lihat hasil lengkap →"}
          </Link>
        </section>
      )}

      <dialog
        ref={allRanksDialog}
        className="segment-dialog"
        aria-labelledby="all-ranks-dialog-title"
        aria-describedby="all-ranks-dialog-desc"
        onClose={() => {
          setShowAllRanks(false);
          allRanksOpener.current?.focus();
        }}
      >
        <div className="segment-dialog-form">
          <header className="segment-dialog-header">
            <div>
              <h2 id="all-ranks-dialog-title" className="headline">Peringkat urgensi lengkap</h2>
              <p id="all-ranks-dialog-desc" className="mt-1 text-[12px] text-ink-soft">
                Seluruh kandidat dari peringkat teratas hingga fase terakhir.
              </p>
            </div>
            <button type="button" className="btn btn-quiet btn-sm" onClick={() => setShowAllRanks(false)}>
              Tutup
            </button>
          </header>
          <div className="segment-dialog-body">
            <ol className="ranking-list border border-line" aria-label="Daftar lengkap peringkat urgensi">
              {result.topsis.sortedIndices.map((index) => {
                const alt = alternatives[index];
                const rank = result.topsis.rankings[index];
                const cc = result.topsis.CC[index];
                const item = allocations.get(alt.id);
                const selected = alt.id === selectedAltId;
                return (
                  <li key={alt.id}>
                    <button type="button" className={`ranking-row ${selected ? "row-selected" : ""}`}
                      onClick={() => {
                        setShowAllRanks(false);
                        openSegment(alt.id);
                      }}>
                      <span className="ranking-position" style={{ color: rankColor() }}>{rank}</span>
                      <span className="min-w-0 break-words text-left">
                        <strong>{alt.id} · {alt.nama_segmen}</strong>
                        <span className="block text-xs text-ink-soft">
                          {formatPhase(item?.fase ?? null)}
                          {item?.warning ? ` · ${item.warning}` : ""}
                        </span>
                        <span className="block text-xs text-ink-soft">
                          Kesiapan C9 {c9Status(dataset.values[alt.id]?.c9 ?? 3, c9MinFase1)} · Biaya {formatMillions(dataset.values[alt.id]?.biaya_rp ?? 0)}
                        </span>
                      </span>
                      <span className="ranking-score tnum" title={fmt(cc)}>{fmt(cc, 4)}</span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      </dialog>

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
