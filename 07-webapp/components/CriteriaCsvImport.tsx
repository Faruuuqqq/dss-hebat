"use client";

import { useState } from "react";
import type { Alternative, AlternativeValue } from "../lib/engine/index";
import { parseCriteriaCsv, type CriteriaCsvRow } from "../lib/criteria-csv";
import { fmt } from "../lib/format";
import { KRITERIA_URGENSI } from "../lib/scenario";

export function CriteriaCsvImport({
  alternatives,
  onApply,
  onClose,
}: {
  alternatives: Alternative[];
  onApply: (values: Record<string, AlternativeValue>) => boolean;
  onClose: () => void;
}) {
  const [rows, setRows] = useState<CriteriaCsvRow[]>([]);
  const [error, setError] = useState("");
  const [reading, setReading] = useState(false);
  const existingIds = new Set(alternatives.map((segment) => segment.id));
  const previewStillValid = rows.every(({ id }) => existingIds.has(id));

  async function readFile(file: File | undefined) {
    if (!file) return;
    setRows([]);
    setError("");
    setReading(true);
    try {
      const result = parseCriteriaCsv(await file.text(), existingIds);
      if ("error" in result) setError(result.error);
      else setRows(result.rows);
    } catch {
      setError("Berkas CSV gagal dibaca. Pilih ulang berkasnya.");
    } finally {
      setReading(false);
    }
  }

  return (
    <section id="criteria-csv-import" className="card card-pad space-y-4">
      <div>
        <h2 className="headline text-ink">Impor nilai kriteria</h2>
        <p id="criteria-csv-format" className="mt-1 text-[12px] leading-relaxed text-ink-soft">
          Gunakan kolom ID atau Kode, C1 sampai C9, dan Biaya_Rp atau Biaya_JutaRp. Pemisah kolom
          bisa koma atau titik koma. Cantumkan ID segmen yang sudah ada.
        </p>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="criteria-csv-file" className="block text-[12px] font-semibold text-ink">
          Berkas matriks CSV
        </label>
        <input
          id="criteria-csv-file"
          type="file"
          accept=".csv,text/csv"
          aria-describedby="criteria-csv-format"
          disabled={reading}
          className="block max-w-full text-[12px] text-ink-soft"
          onChange={(event) => {
            void readFile(event.currentTarget.files?.[0]);
            event.currentTarget.value = "";
          }}
        />
      </div>

      {error && <p role="alert" className="text-[13px] text-danger">{error}</p>}
      {reading && <p role="status" className="text-[12px] text-ink-soft">Membaca berkas…</p>}

      {rows.length > 0 && (
        <>
          <p className="text-[12px] text-ink-soft">
            {rows.length} segmen akan diperbarui di Skenario Saya. Segmen lainnya tetap memakai nilai saat ini.
          </p>
          <div tabIndex={0} role="region" aria-label="Gulir pratinjau CSV" className="overflow-x-auto border border-line">
            <table className="w-full whitespace-nowrap text-right text-[12px] tabular-nums">
              <caption className="sr-only">Pratinjau impor CSV</caption>
              <thead className="bg-sunken text-[10px] uppercase tracking-[0.08em] text-ink-soft">
                <tr>
                  <th scope="col" className="p-2.5 text-left font-semibold">ID</th>
                  {[...KRITERIA_URGENSI, "C9", "Biaya (Rp)"].map((code) => (
                    <th key={code} scope="col" className="p-2.5 font-semibold">{code}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map(({ id, value }) => (
                  <tr key={id} className="border-t border-line-soft">
                    <th scope="row" className="p-2.5 text-left font-semibold text-ink">{id}</th>
                    {KRITERIA_URGENSI.map((code) => <td key={code} className="p-2.5 text-ink">{value.kriteria[code]}</td>)}
                    <td className="p-2.5 text-ink">{value.c9}</td>
                    <td className="p-2.5 text-ink">{fmt(value.biaya_rp, 0)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {!previewStillValid && (
            <p role="alert" className="text-[13px] text-danger">
              Daftar segmen berubah. Pilih ulang berkas CSV.
            </p>
          )}
        </>
      )}

      <div className="flex flex-wrap gap-2">
        {rows.length > 0 && (
          <button
            type="button"
            disabled={!previewStillValid}
            className="btn btn-primary btn-sm"
            onClick={() => {
              if (onApply(Object.fromEntries(rows.map(({ id, value }) => [id, value])))) onClose();
            }}
          >
            Terapkan ke skenario
          </button>
        )}
        <button type="button" onClick={onClose} className="btn btn-quiet btn-sm">
          Batal
        </button>
      </div>
    </section>
  );
}
