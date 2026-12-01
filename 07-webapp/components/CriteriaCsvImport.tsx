"use client";

import { useState } from "react";
import type { Alternative, AlternativeValue, Criterion } from "../lib/engine/index";
import {
  buildCriteriaCsvTemplate,
  CSV_MAX_BYTES,
  parseCriteriaCsv,
  type CriteriaCsvRow,
} from "../lib/criteria-csv";
import { download, fmt } from "../lib/format";
import { criterionBounds, KRITERIA_URGENSI } from "../lib/scenario";

export function CriteriaCsvImport({
  alternatives,
  criteria,
  onApply,
  onClose,
}: {
  alternatives: Alternative[];
  criteria: Criterion[];
  onApply: (values: Record<string, AlternativeValue>) => boolean;
  onClose: () => void;
}) {
  const [rows, setRows] = useState<CriteriaCsvRow[]>([]);
  const [unknownIds, setUnknownIds] = useState<string[]>([]);
  const [errors, setErrors] = useState<string[]>([]);
  const [fileName, setFileName] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [reading, setReading] = useState(false);
  const existingIds = new Set(alternatives.map((segment) => segment.id));
  const previewStillValid = rows.every(({ id }) => existingIds.has(id));
  const canApply = rows.length > 0 && errors.length === 0 && confirmed && previewStillValid;

  const criteriaByCode = new Map(criteria.map((item) => [item.kode, item]));
  const unitFor = (code: string) => {
    if (code === "C9") return "skor bulat 1–5 (kendala kesiapan)";
    const bounds = criterionBounds(code);
    const scale = bounds.integer ? "bilangan bulat" : "angka";
    return `${criteriaByCode.get(code)?.satuan ?? scale} · ${scale} ≥ ${bounds.min}`;
  };

  async function readFile(file: File | undefined) {
    if (!file) return;
    setRows([]);
    setUnknownIds([]);
    setErrors([]);
    setFileName(file.name);
    setConfirmed(false);
    if (file.size > CSV_MAX_BYTES) {
      setErrors([`Berkas ${file.name} berukuran ${(file.size / 1024).toFixed(0)} KB. Batas impor 1 MB.`]);
      return;
    }
    setReading(true);
    try {
      const result = parseCriteriaCsv(await file.text(), existingIds);
      setRows(result.rows);
      setUnknownIds(result.unknownIds);
      setErrors(result.errors);
      if (result.errors.length === 0) setConfirmed(false);
    } catch {
      setErrors(["Berkas CSV gagal dibaca. Pastikan berkas teks UTF-8 dan pilih ulang."]);
    } finally {
      setReading(false);
    }
  }

  function downloadTemplate() {
    download("template-kriteria-sipriocctv.csv", buildCriteriaCsvTemplate(alternatives));
  }

  return (
    <section id="criteria-csv-import" className="card card-pad space-y-4" aria-labelledby="csv-import-title">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id="csv-import-title" className="headline text-ink">Impor nilai kriteria (CSV)</h2>
          <p className="mt-1 text-[13px] leading-relaxed text-ink-soft">
            Tempelkan hasil survei ke template. Nilai hanya menimpa ID yang sudah ada di skenario aktif.
          </p>
        </div>
        <button type="button" onClick={downloadTemplate} className="btn btn-secondary btn-sm">
          Unduh template CSV
        </button>
      </div>

      <div className="border border-line bg-ground p-3.5 text-[12px] leading-relaxed text-ink-soft">
        <p className="font-semibold text-ink">Panduan format</p>
        <ul className="mt-2 grid list-disc gap-1 pl-4 sm:grid-cols-2">
          <li>Kolom wajib: <code>ID</code> (atau <code>Kode</code>), <code>C1</code>–<code>C8</code>, <code>C9</code>, dan <code>Biaya_Rp</code> (atau <code>Biaya_JutaRp</code>).</li>
          <li><code>Nama_Segmen</code> opsional dan tidak mengubah nama tersimpan.</li>
          <li>Pemisah kolom koma atau titik koma. Encoding UTF-8 (UTF-8 CSV dari Excel).</li>
          <li>Desimal boleh titik atau koma. Sel berisi koma wajib diapit tanda kutip ganda.</li>
          <li>ID harus unik dan sudah ada; data baru ditambahkan lewat Data lokasi.</li>
          <li>Batas ukuran 1 MB. Baris pertama selalu header.</li>
        </ul>
        <dl className="mt-3 grid gap-x-4 gap-y-1 border-t border-line pt-2 sm:grid-cols-2">
          {KRITERIA_URGENSI.map((code) => (
            <div key={code} className="flex gap-1.5">
              <dt className="font-mono font-semibold text-ink">{code}</dt>
              <dd>{unitFor(code)}</dd>
            </div>
          ))}
          <div className="flex gap-1.5"><dt className="font-mono font-semibold text-ink">C9</dt><dd>{unitFor("C9")}</dd></div>
          <div className="flex gap-1.5"><dt className="font-mono font-semibold text-ink">RAB</dt><dd>rupiah utuh atau Rp juta, nonnegatif</dd></div>
        </dl>
        <p className="mt-2 text-[11px] italic">Contoh pada template adalah nilai sintetis untuk uji format, bukan hasil survei.</p>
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
        <p id="criteria-csv-format" className="text-[11px] text-ink-soft">
          Pilih berkas, periksa pratinjau, lalu konfirmasi. Belum ada data yang berubah sampai tombol Terapkan ditekan.
        </p>
      </div>

      {reading && <p role="status" className="text-[12px] text-ink-soft">Membaca dan memvalidasi {fileName}…</p>}

      {errors.length > 0 && (
        <div role="alert" className="border border-line bg-sunken p-3.5 text-[13px] text-danger">
          <p className="font-semibold">Impor diblokir. Perbaiki {errors.length === 1 ? "kesalahan" : `${errors.length} kesalahan`} berikut:</p>
          <ul className="mt-2 list-disc space-y-1 pl-4">
            {errors.map((error) => <li key={error}>{error}</li>)}
          </ul>
          <p className="mt-2 text-ink-soft">Data dan skenario aktif tidak berubah.</p>
        </div>
      )}

      {rows.length > 0 && (
        <>
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-[12px] text-ink-soft">
            {errors.length === 0 ? (
              <p><strong className="text-ink">{rows.length} baris siap diterapkan</strong> dan akan menimpa ID: {rows.map(({ id }) => id).join(", ")}.</p>
            ) : (
              <p><strong className="text-ink">0 baris dapat diterapkan</strong> sampai error di atas diperbaiki. Pratinjau {rows.length} baris valid tetap ditampilkan.</p>
            )}
            {unknownIds.length > 0 && (
              <p className="text-danger">{unknownIds.length} ID baru ditolak: {unknownIds.join(", ")}.</p>
            )}
          </div>
          <div tabIndex={0} role="region" aria-label="Gulir pratinjau CSV" className="overflow-x-auto border border-line">
            <table className="result-table w-full whitespace-nowrap text-right" aria-label="Pratinjau impor CSV">
              <caption className="sr-only">Pratinjau impor CSV</caption>
              <thead>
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
          <label className="flex items-start gap-2.5 border border-line bg-ground p-3 text-[13px] text-ink">
            <input
              type="checkbox"
              className="mt-0.5"
              checked={confirmed}
              onChange={(event) => setConfirmed(event.target.checked)}
            />
            <span>Saya memahami {rows.length} ID di atas akan <strong>menimpa</strong> nilai kriteria yang tersimpan.</span>
          </label>
        </>
      )}

      <div className="flex flex-wrap gap-2">
        {rows.length > 0 && (
          <button
            type="button"
            disabled={!canApply}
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
