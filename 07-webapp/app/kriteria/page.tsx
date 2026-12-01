"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { SurveyWorkbench } from "../../components/SurveyWorkbench";
import { useDSS } from "../../lib/store";
import { solveDataset, type AlternativeValue } from "../../lib/engine/index";
import { CriteriaCsvImport } from "../../components/CriteriaCsvImport";
import { NumberCell } from "../../components/NumberCell";
import { SegmentPhotos } from "../../components/SegmentPhotos";
import { segmentPhotoKey } from "../../lib/segment-photos";
import { criterionBounds, KRITERIA_URGENSI, validCriterionValue } from "../../lib/scenario";
import { compact, fmt } from "../../lib/format";
import { StepActions } from "../../components/workflow/StepActions";

const CRITERIA_SHORT: Record<string, string> = {
  C1: "Kerawanan",
  C2: "Mobilitas",
  C3: "Penerangan",
  C4: "Coverage",
  C5: "Kepadatan",
  C6: "Simpul",
  C7: "Gap CCTV",
  C8: "Fasilitas",
  C9: "Kesiapan",
};

export default function KriteriaPage() {
  const { project, hydrated } = useDSS();
  if (!hydrated) {
    return (
      <div className="frame pb-14 pt-8">
        <h1 className="display-2">Masukkan data lokasi</h1>
        <p role="status" className="mt-4 text-sm text-ink-soft">Memuat data lokasi…</p>
      </div>
    );
  }
  if (project) return <div className="frame pb-14 pt-8"><h1 className="display-2">{project.name}</h1>
    <SurveyWorkbench key={project.id} criteriaPage />
    <StepActions current="data" backHref="/dashboard" backLabel="Ringkasan" nextStep="weights" nextLabel="Lanjut ke bobot kriteria" />
  </div>;
  return <LegacyCriteria />;
}

function LegacyCriteria() {
  const {
    dataset,
    baselineDataset,
    result,
    selectedAltId,
    setSelectedAltId,
    updateCriterionValue,
    updateC9Value,
    updateCostValue,
    scenario,
    persistScenarioValues,
    removeAlternative,
    storageError,
    hydrated,
    workflow,
  } = useDSS();

  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [showImport, setShowImport] = useState(false);
  const [showMatrix, setShowMatrix] = useState(false);
  const [query, setQuery] = useState("");
  const [onlyIncomplete, setOnlyIncomplete] = useState(false);
  const formHeading = useRef<HTMLHeadingElement>(null);

  const selectedAlt =
    dataset.alternatives.find((a) => a.id === selectedAltId) ??
    dataset.alternatives[0];
  const selectedValues = dataset.values[selectedAlt.id] ?? {
    kriteria: {},
    c9: 3,
    biaya_rp: 0,
  };
  const reference = useMemo(() => solveDataset(baselineDataset), [baselineDataset]);
  const columns = dataset.criteria.filter(({ kode }) => /^C[1-9]$/.test(kode)).sort((a, b) => a.kode.localeCompare(b.kode));
  const baselineValues = baselineDataset.values[selectedAlt.id];

  useEffect(() => {
    if (!hydrated) return;
    const id = new URLSearchParams(window.location.search).get("segmen");
    if (id && dataset.alternatives.some((alt) => alt.id === id)) {
      setSelectedAltId(id);
      formHeading.current?.focus();
    }
  }, [hydrated, dataset.alternatives, setSelectedAltId]);

  function editSegment(id: string) {
    const url = new URL(window.location.href);
    url.searchParams.set("segmen", id);
    window.history.replaceState(null, "", url);
    setSelectedAltId(id);
    requestAnimationFrame(() => {
      formHeading.current?.focus({ preventScroll: true });
      formHeading.current?.scrollIntoView({ block: "start" });
    });
  }

  function baselineNote(code: string, current: number) {
    const previous = code === "C9" ? baselineValues?.c9
      : code === "RAB" ? baselineValues && baselineValues.biaya_rp / 1e6
      : baselineValues?.kriteria[code];
    if (previous === undefined || Math.abs(previous - current) < 1e-9) return null;
    return <p className="mt-1 text-[10px] text-ink-soft">Acuan {compact(previous)}</p>;
  }

  const saveLabel = scenario ? "Simpan skenario" : "Simpan sebagai skenario";
  const handleSave = (updates?: Record<string, AlternativeValue>) => {
    const saved = persistScenarioValues(updates);
    setSaveMessage(saved ? "Skenario Saya tersimpan di browser." : null);
    return saved;
  };

  function isComplete(id: string) {
    const v = dataset.values[id];
    if (!v) return false;
    return KRITERIA_URGENSI.every((code) => validCriterionValue(code, v.kriteria[code]))
      && validCriterionValue("C9", v.c9)
      && validCriterionValue("RAB", v.biaya_rp);
  }

  const completeCount = dataset.alternatives.filter((alt) => isComplete(alt.id)).length;
  const incompleteCount = dataset.alternatives.length - completeCount;
  const needle = query.trim().toLowerCase();
  const visibleAlternatives = dataset.alternatives.filter((alt) => {
    if (onlyIncomplete && isComplete(alt.id)) return false;
    if (!needle) return true;
    return `${alt.id} ${alt.nama_segmen} ${alt.desa ?? ""}`.toLowerCase().includes(needle);
  });

  return (
    <div className="frame pb-14">
      {/* Hero */}
      <header className="work-page-header border-b border-line pb-6 pt-8 sm:pt-10">
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <h1 className="display-2">Masukkan data lokasi</h1>
            <p className="mt-3 text-[15px] leading-relaxed text-ink-soft">
              Nilai C1–C8 menentukan urgensi. Kesiapan teknis (C9) dan biaya (RAB) digunakan saat menyusun rencana.
            </p>
            <p className="mt-2 font-mono text-[12px] text-ink-soft">
              <strong className="text-ink">{completeCount} dari {dataset.alternatives.length}</strong> lokasi lengkap
              {incompleteCount > 0 ? ` · ${incompleteCount} perlu diperbaiki` : " · siap dihitung"}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              aria-expanded={showImport}
              aria-controls={showImport ? "criteria-csv-import" : undefined}
              onClick={() => setShowImport(!showImport)}
              className="btn btn-quiet"
            >
              Impor CSV
            </button>
          </div>
        </div>
        <div className="mt-5 flex flex-wrap items-center gap-2 border-y border-line-soft py-3">
          <div className="relative min-w-0 flex-1 sm:max-w-xs">
            <label htmlFor="criteria-search" className="sr-only">Cari lokasi berdasarkan ID, nama segmen, atau desa</label>
            <input
              id="criteria-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Cari ID, segmen, atau desa…"
              className="input w-full pl-9"
            />
            <svg viewBox="0 0 24 24" aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft" fill="none" stroke="currentColor" strokeWidth="1.8">
              <circle cx="11" cy="11" r="6.5" />
              <path d="m16 16 4.5 4.5" strokeLinecap="round" />
            </svg>
          </div>
          <label className="flex min-h-10 cursor-pointer items-center gap-2 rounded-lg border border-line bg-surface px-3 text-[13px] font-medium text-ink">
            <input
              type="checkbox"
              checked={onlyIncomplete}
              onChange={(event) => setOnlyIncomplete(event.target.checked)}
              className="h-4 w-4 accent-[var(--accent)]"
            />
            Hanya belum lengkap
          </label>
          <p role="status" className="text-[12px] text-ink-soft">
            Menampilkan {visibleAlternatives.length} dari {dataset.alternatives.length} lokasi
          </p>
        </div>
        {workflow.mode === "reference" && (
          <p className="mt-4 border border-line bg-surface px-3.5 py-2.5 text-[12px] text-ink-soft">
            Ini data contoh (baca-saja). Mengubah nilai lalu menekan <strong>Simpan sebagai skenario</strong> akan menyalin ke Skenario Saya tanpa mengubah data acuan.
          </p>
        )}
      </header>

      {storageError && (
        <p role="alert" className="mt-5 border border-line bg-sunken p-3.5 text-[12px] text-danger">
          {storageError}
        </p>
      )}
      {saveMessage && !storageError && (
        <div role="status" className="mt-5 border border-line bg-sunken px-4 py-3 text-[12px] font-medium text-ink">
          {saveMessage}
        </div>
      )}

      {showImport && (
        <div className="mt-5">
          <CriteriaCsvImport
            key={dataset.id}
            alternatives={dataset.alternatives}
            criteria={dataset.criteria}
            onApply={handleSave}
            onClose={() => setShowImport(false)}
          />
        </div>
      )}

      {/* Daftar segmen untuk HP: mulai dari sini, matriks lengkap di bawah */}
      <section aria-labelledby="daftar-edit" className="work-panel mt-5 p-4 md:hidden">
        <h2 id="daftar-edit" className="headline text-ink">Pilih segmen untuk diedit</h2>
        <ul className="mt-2 divide-y divide-line">
          {visibleAlternatives.map((alt) => (
            <li key={alt.id} className="flex items-center justify-between gap-3 py-2.5">
              <span className="min-w-0 text-[13px]"><strong>{alt.id}</strong> · {alt.nama_segmen}</span>
              <button type="button" className="btn btn-quiet btn-sm"
                aria-label={`Edit ${alt.id} ${alt.nama_segmen}`} onClick={() => editSegment(alt.id)}>
                Edit
              </button>
            </li>
          ))}
          {visibleAlternatives.length === 0 && (
            <li className="py-4 text-[13px] text-ink-soft">Tidak ada lokasi yang cocok dengan pencarian.</li>
          )}
        </ul>
      </section>

      <button type="button" className="btn btn-secondary mt-4 md:hidden" aria-expanded={showMatrix}
        aria-controls="matriks-kriteria" onClick={() => setShowMatrix(!showMatrix)}>
        {showMatrix ? "Sembunyikan matriks" : "Lihat matriks lengkap"}
      </button>
      <section id="matriks-kriteria" className={`work-panel mt-5 p-4 sm:p-6 ${showMatrix ? "" : "hidden md:block"}`}>
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-line pb-3">
          <h2 className="headline text-ink">
            Matriks kriteria
          </h2>
        </div>

        <div className="relative mt-4 overflow-x-auto border border-line" tabIndex={0} role="region" aria-label="Tabel Matriks Keputusan">
          <table className="data-table w-full min-w-[760px] table-fixed border-collapse text-left">
            <colgroup>
              <col style={{ width: "14%" }} />
              {columns.map(({ kode }) => <col key={kode} style={{ width: "8%" }} />)}
              <col style={{ width: "8%" }} />
              <col style={{ width: "6%" }} />
            </colgroup>
            <thead>
              <tr>
                <th scope="col" className="px-3 py-2.5">Segmen</th>
                {columns.map(({ kode, nama, satuan }) => <th key={kode} scope="col" title={nama} className="criteria-column px-3 py-2.5 text-right">
                  <span aria-hidden="true">{CRITERIA_SHORT[kode] ?? nama} ({kode})</span>
                  <span className="sr-only">{nama} ({kode})</span>
                  <span className="block font-normal text-ink-soft">{satuan}</span>
                </th>)}
                <th scope="col" className="px-3 py-2.5 text-right">Biaya (Rp jt)</th>
                <th scope="col" className="px-3 py-2.5 text-right"><span className="sr-only">Aksi</span></th>
              </tr>
            </thead>
            <tbody>
              {visibleAlternatives.map((alt) => {
                const val = dataset.values[alt.id] ?? { kriteria: {}, c9: 3, biaya_rp: 0 };
                const isSelected = alt.id === selectedAltId;

                return (
                  <tr
                    key={alt.id}
                    onClick={() => setSelectedAltId(alt.id)}
                    className={`cursor-pointer border-t border-line transition-colors ${
                      isSelected ? "row-selected" : "hover:bg-sunken/60"
                    }`}
                  >
                    <td className={`px-3 py-3 ${isSelected ? "font-semibold text-ink" : "text-ink"}`}>
                      <span className="font-semibold">{alt.id}</span> · {alt.nama_segmen}
                    </td>
                    {columns.map(({ kode }) => <td key={kode} className="px-3 py-3 text-right tabular-nums">
                      {kode === "C9" ? val.c9 : val.kriteria[kode] ?? "—"}
                    </td>)}
                    <td className="data-key-column px-3 py-3 text-right tabular-nums">{(val.biaya_rp / 1e6).toFixed(1).replace(".", ",")}</td>
                    <td className="px-3 py-3 text-right">
                      <button type="button" className="btn btn-quiet btn-sm"
                        aria-label={`Edit ${alt.id} ${alt.nama_segmen}`}
                        onClick={(event) => { event.stopPropagation(); editSegment(alt.id); }}>
                        Edit
                      </button>
                    </td>
                  </tr>
                );
              })}
              {visibleAlternatives.length === 0 && (
                <tr>
                  <td colSpan={columns.length + 3} className="px-3 py-8 text-center text-[13px] text-ink-soft">
                    Tidak ada lokasi yang cocok. Ubah kata kunci atau matikan filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

      </section>

      {/* Form + bukti */}
      <div className="mt-5 grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
        <section className="work-panel space-y-5 p-4 sm:p-6 lg:sticky lg:top-[118px] lg:col-span-7">
          <div>
            <h2 id="form-edit-title" ref={formHeading} tabIndex={-1} className="headline scroll-mt-32 text-ink">
              Edit nilai · {selectedAlt.id} {selectedAlt.nama_segmen}
            </h2>
            <p className="mt-1 text-[12px] leading-relaxed text-ink-soft">
              C1–C8 menentukan skor urgensi. C9 dan biaya tidak menaikkan ranking; keduanya menentukan apakah titik dapat masuk fase pemasangan.
            </p>
          </div>

          <fieldset className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 md:grid-cols-3">
            <legend className="mb-2 font-semibold">Urgensi</legend>
              {[
              ["input-c1", "C1 Riwayat kerawanan · kejadian/km/th", "C1"],
              ["input-c2", "C2 Mobilitas malam · orang/jam", "C2"],
              ["input-c3", "C3 Defisiensi penerangan · skor 1–5", "C3"],
              ["input-c4", "C4 Efisiensi coverage · m²/titik", "C4"],
              ["input-c5", "C5 Kepadatan penghuni · kamar/km", "C5"],
              ["input-c6", "C6 Derajat simpul · cabang", "C6"],
              ["input-c7", "C7 Coverage gap CCTV · meter", "C7"],
              ["input-c8", "C8 Fasilitas rentan · unit POI/150 m", "C8"],
            ].map(([id, label, code]) => {
              const { min, max, integer } = criterionBounds(code);
              return (
                <div key={id}>
                  <label htmlFor={id} className="criteria-input-label mb-1 block text-sm font-medium text-ink-soft">
                    {label}
                  </label>
                  <NumberCell
                    id={id}
                    label={label}
                    min={min}
                    max={max}
                    integer={integer}
                    value={selectedValues.kriteria[code] ?? min}
                    onCommit={(value) => updateCriterionValue(selectedAlt.id, code, value)}
                    className="tnum"
                  />
                  {baselineNote(code, selectedValues.kriteria[code] ?? min)}
                </div>
              );
            })}

          </fieldset>
          <fieldset>
            <legend className="mb-2 font-semibold">Kesiapan teknis</legend>
            <div>
              <label htmlFor="input-c9" className="mb-1 block text-[11px] font-medium text-ink-soft">
                C9 Kelayakan (kendala)
              </label>
              <NumberCell
                id="input-c9"
                label="C9 Kelayakan (kendala)"
                {...criterionBounds("C9")}
                value={selectedValues.c9}
                onCommit={(value) => updateC9Value(selectedAlt.id, value)}
                className="tnum font-semibold"
              />
              {baselineNote("C9", selectedValues.c9)}
            </div>
          </fieldset>

          <fieldset className="max-w-56">
            <legend className="mb-2 font-semibold">Biaya</legend>
            <label htmlFor="input-biaya" className="mb-1 block text-[11px] font-medium text-ink-soft">
              Biaya estimasi (Rp juta)
            </label>
            <NumberCell
              id="input-biaya"
              label="Biaya estimasi (Rp juta)"
              min={0}
              value={selectedValues.biaya_rp / 1e6}
              max={criterionBounds("RAB").max / 1_000_000}
              onCommit={(value) => updateCostValue(selectedAlt.id, Math.round(value * 1_000_000))}
              className="tnum"
            />
            {baselineNote("RAB", selectedValues.biaya_rp / 1e6)}
          </fieldset>

          <SegmentPhotos editable photoKey={segmentPhotoKey(dataset.id, selectedAlt)} />

          <div className="flex flex-col justify-between gap-3 border-t border-line-soft pt-4 sm:flex-row sm:items-center">
            <div className="flex flex-wrap items-center gap-2">
              {scenario && (
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm(`Hapus ${selectedAlt.id} dari Skenario Saya?`)) {
                      removeAlternative(selectedAlt.id);
                    }
                  }}
                  className="btn btn-danger btn-sm"
                >
                  Hapus dari skenario
                </button>
              )}
              <button type="button" onClick={() => handleSave()} className="btn btn-primary btn-sm w-full sm:w-auto">
                {saveLabel}
              </button>
            </div>
          </div>
        </section>

        <section className="work-panel p-4 sm:p-6 lg:col-span-5" aria-labelledby="criteria-preview">
          <h2 id="criteria-preview" className="headline">Pratinjau peringkat</h2>
          <ol className="mt-3 divide-y divide-line border-y border-line">
            {result.allocation.items.map((item) => {
              const before = reference.allocation.items.find((entry) => entry.alternatif_id === item.alternatif_id);
              const delta = before ? before.ranking - item.ranking : 0;
              return <li key={item.alternatif_id} className={`grid grid-cols-[auto_1fr_auto] items-baseline gap-2 px-2 py-2.5 text-sm ${item.alternatif_id === selectedAlt.id ? "bg-primary-soft font-semibold" : ""}`}>
                <span className="tnum">{item.ranking}.</span>
                <span>{item.nama_segmen}{delta !== 0 && <span className="block text-xs text-ink-soft">{delta > 0 ? "Naik" : "Turun"} {Math.abs(delta)} dari acuan</span>}</span>
                <span className="tnum">{fmt(item.cc, 3)}</span>
              </li>;
            })}
          </ol>
          <Link href="/hasil" className="mt-3 inline-flex min-h-11 items-center text-sm font-semibold text-primary underline">Lihat hasil lengkap</Link>
        </section>

      </div>
      <StepActions
        current="data"
        backHref="/dashboard"
        backLabel="Ringkasan"
        nextStep="weights"
        nextLabel="Lanjut ke bobot kriteria"
      />
    </div>
  );
}
