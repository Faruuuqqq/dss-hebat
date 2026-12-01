"use client";

import React, { useState } from "react";
import { useDSS } from "../../lib/store";
import type { AlternativeValue } from "../../lib/engine/index";
import { CriteriaCsvImport } from "../../components/CriteriaCsvImport";
import { NumberCell } from "../../components/NumberCell";
import { SegmentEvidence } from "../../components/SegmentEvidence";
import { DATA_COLORS } from "../../lib/palette";
import { criterionBounds } from "../../lib/scenario";

const CLUSTERS = [
  { label: "Risiko", span: 2, tone: DATA_COLORS.cluster.Risiko },
  { label: "Paparan Aktivitas", span: 3, tone: DATA_COLORS.cluster.Paparan },
  { label: "Karakteristik Spasial", span: 3, tone: DATA_COLORS.cluster.Spasial },
  { label: "Kendala", span: 2, tone: DATA_COLORS.cluster.Kendala },
];

export default function KriteriaPage() {
  const {
    dataset,
    selectedAltId,
    setSelectedAltId,
    updateCriterionValue,
    updateC9Value,
    updateCostValue,
    scenario,
    persistScenarioValues,
    removeAlternative,
    storageError,
  } = useDSS();

  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [showImport, setShowImport] = useState(false);

  const selectedAlt =
    dataset.alternatives.find((a) => a.id === selectedAltId) ??
    dataset.alternatives[0];
  const selectedValues = dataset.values[selectedAlt.id] ?? {
    kriteria: {},
    c9: 3,
    biaya_rp: 0,
  };

  const saveLabel = scenario ? "Simpan skenario" : "Simpan sebagai skenario";
  const handleSave = (updates?: Record<string, AlternativeValue>) => {
    const saved = persistScenarioValues(updates);
    setSaveMessage(saved ? "Skenario Saya tersimpan di browser." : null);
    return saved;
  };

  return (
    <div className="frame pb-14">
      {/* Hero */}
      <header className="border-b border-line pb-6 pt-8 sm:pt-10">
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <h1 className="display-2">Edit Nilai Kriteria</h1>
            <p className="mt-3 text-[15px] leading-relaxed text-ink-soft">
              Pilih segmen, ubah nilai input, lalu lihat dampaknya pada peringkat. C1–C8 masuk ke TOPSIS; C9 dan biaya dipakai untuk menentukan kelayakan serta fase anggaran.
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
      </header>

      {storageError && (
        <p role="alert" className="mt-5 border border-line bg-sunken p-3.5 text-[12px] text-danger">
          {storageError}
        </p>
      )}
      {scenario && !storageError && (
        <div role="status" className="mt-5 border border-line bg-sunken px-4 py-3 text-[12px] font-medium text-ink">
          {saveMessage ?? "Skenario Saya aktif. Perubahan disimpan otomatis di browser."}
        </div>
      )}

      <section aria-label="Panduan pengisian nilai" className="mt-5 grid gap-px border border-line bg-line sm:grid-cols-3">
        <div className="bg-sunken p-4"><p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-soft">1 · Pilih segmen</p><p className="mt-1 text-[12px] text-ink-soft">Klik baris pada matriks untuk memuat form edit di bawah.</p></div>
        <div className="bg-sunken p-4"><p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-soft">2 · Ubah nilai</p><p className="mt-1 text-[12px] text-ink-soft">Gunakan satuan yang tertulis di setiap kolom. Nilai lebih tinggi berarti urgensi lebih tinggi untuk C1–C8.</p></div>
        <div className="bg-sunken p-4"><p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-soft">3 · Simpan skenario</p><p className="mt-1 text-[12px] text-ink-soft">Simpan sebagai skenario agar perubahan tidak hilang saat halaman dimuat ulang.</p></div>
      </section>

      {showImport && (
        <div className="mt-5">
          <CriteriaCsvImport
            key={dataset.id}
            alternatives={dataset.alternatives}
            onApply={handleSave}
            onClose={() => setShowImport(false)}
          />
        </div>
      )}

      {/* Matriks keputusan */}
      <section className="mt-5 border border-line bg-ground p-4 sm:p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-line pb-3">
          <h2 className="headline text-ink">
            Matriks keputusan ({dataset.alternatives.length} alternatif × 8 kriteria + kendala)
          </h2>
          <span className="text-[11px] text-ink-soft">Klik baris untuk mengedit</span>
        </div>

        <div className="mt-4 overflow-x-auto border border-line" tabIndex={0} role="region" aria-label="Tabel Matriks Keputusan">
          <table className="data-table w-full min-w-[760px] border-collapse text-left">
            <thead>
              <tr>
                <th className="border-0 bg-transparent">
                  <span className="sr-only">Klaster</span>
                </th>
                {CLUSTERS.map((cluster) => (
                  <th
                    key={cluster.label}
                    colSpan={cluster.span}
                    className="border-b border-line bg-sunken px-2 py-2 text-[10px] font-semibold uppercase tracking-[0.08em] text-ink-soft"
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-1.5 w-1.5" style={{ background: cluster.tone }} aria-hidden="true" />
                      {cluster.label}
                    </span>
                  </th>
                ))}
              </tr>
              <tr className="bg-sunken text-[10px] uppercase tracking-[0.05em] text-ink-soft">
                <th className="px-3 py-2.5 font-semibold">Segmen</th>
                <th className="px-3 py-2.5 text-right font-semibold">C1<span className="block text-[10px] font-normal">insiden</span></th>
                <th className="px-3 py-2.5 text-right font-semibold">C3<span className="block text-[10px] font-normal">skor 1–5</span></th>
                <th className="px-3 py-2.5 text-right font-semibold">C2<span className="block text-[10px] font-normal">org/jam</span></th>
                <th className="px-3 py-2.5 text-right font-semibold">C5<span className="block text-[10px] font-normal">kmr/km</span></th>
                <th className="px-3 py-2.5 text-right font-semibold">C8<span className="block text-[10px] font-normal">POI/150m</span></th>
                <th className="px-3 py-2.5 text-right font-semibold">C4<span className="block text-[10px] font-normal">m²/ttk</span></th>
                <th className="px-3 py-2.5 text-right font-semibold">C6<span className="block text-[10px] font-normal">simpul</span></th>
                <th className="px-3 py-2.5 text-right font-semibold">C7<span className="block text-[10px] font-normal">gap (m)</span></th>
                <th className="data-key-column px-3 py-2.5 text-right font-semibold">C9<span className="block text-[11px] font-normal">skor 1–5</span></th>
                <th className="data-key-column px-3 py-2.5 text-right font-semibold">Biaya<span className="block text-[11px] font-normal">Rp jt</span></th>
              </tr>
            </thead>
            <tbody>
              {dataset.alternatives.map((alt) => {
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
                    <td className="px-3 py-3 text-right tabular-nums">{val.kriteria["C1"] ?? "-"}</td>
                    <td className="px-3 py-3 text-right tabular-nums">{val.kriteria["C3"] ?? "-"}</td>
                    <td className="px-3 py-3 text-right tabular-nums">{val.kriteria["C2"] ?? "-"}</td>
                    <td className="px-3 py-3 text-right tabular-nums">{val.kriteria["C5"] ?? "-"}</td>
                    <td className="px-3 py-3 text-right tabular-nums">{val.kriteria["C8"] ?? "-"}</td>
                    <td className="px-3 py-3 text-right tabular-nums">{val.kriteria["C4"] ?? "-"}</td>
                    <td className="px-3 py-3 text-right tabular-nums">{val.kriteria["C6"] ?? "-"}</td>
                    <td className="px-3 py-3 text-right tabular-nums">{val.kriteria["C7"] ?? "-"}</td>
                    <td className="data-key-column px-3 py-3 text-right tabular-nums">{val.c9}</td>
                    <td className="data-key-column px-3 py-3 text-right tabular-nums">{(val.biaya_rp / 1e6).toFixed(1).replace(".", ",")}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

      </section>

      {/* Form + bukti */}
      <div className="mt-5 grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
        <section className="space-y-5 border border-line bg-ground p-4 sm:p-6 lg:sticky lg:top-[118px] lg:col-span-7">
          <div>
            <h2 className="headline text-ink">
              Edit nilai · {selectedAlt.id} {selectedAlt.nama_segmen}
            </h2>
            <p className="mt-1 text-[12px] leading-relaxed text-ink-soft">
              C1–C8 menentukan skor urgensi. C9 dan biaya tidak menaikkan ranking; keduanya menentukan apakah titik dapat masuk fase pemasangan.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 md:grid-cols-3">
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
                  <label htmlFor={id} className="mb-1 block text-[11px] font-medium text-ink-soft">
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
                </div>
              );
            })}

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
            </div>
          </div>

          <div>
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
          </div>

          <div className="flex flex-col justify-between gap-3 border-t border-line-soft pt-4 sm:flex-row sm:items-center">
            <span className="max-w-md text-[11px] leading-relaxed text-ink-soft">
              {scenario
                ? "Perubahan disimpan otomatis di Skenario Saya."
                : "Perubahan langsung dihitung. Simpan sebagai skenario agar tetap ada setelah muat ulang."}
            </span>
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

        <div className="lg:col-span-5">
          <SegmentEvidence
            alternativeId={selectedAlt.id}
            namaSegmen={selectedAlt.nama_segmen}
            nilai={selectedValues}
          />
        </div>

      </div>
    </div>
  );
}
