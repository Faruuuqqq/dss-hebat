"use client";

import { useState } from "react";
import Link from "next/link";
import { c9Status, compact as compactNumber, fmt, formatPhase, pct } from "../lib/format";
import { useDSS } from "../lib/store";

import { SegmentPhotos } from "./SegmentPhotos";
import { segmentPhotoKey } from "../lib/segment-photos";

export function SegmentDecision({ compact = false, panel, backPanel }: {
  compact?: boolean;
  panel?: string;
  backPanel?: string;
}) {
  const { dataset, result, selectedAltId, c9MinFase1, project } = useDSS();
  const [compareId, setCompareId] = useState("");
  const { alternatives, values } = dataset;
  const { topsis, topsisCriterionCodes } = result;
  const selected = alternatives.find((alt) => alt.id === selectedAltId) ?? alternatives[0];
  const peers = topsis.sortedIndices.map((index) => alternatives[index]).filter((alt) => alt.id !== selected.id);
  const peer = peers.find((alt) => alt.id === compareId) ?? peers[0];
  const selectedIndex = alternatives.indexOf(selected);
  const peerIndex = peer ? alternatives.indexOf(peer) : -1;
  const allocation = result.allocation.items.find((item) => item.alternatif_id === selected.id);
  const criteria = new Map(dataset.criteria.map((criterion) => [criterion.kode, criterion]));
  const rank = topsis.rankings[selectedIndex];
  const selectedRaw = (code: string) => values[selected.id]?.kriteria[code];
  const peerRaw = (code: string) => (peer ? values[peer.id]?.kriteria[code] : undefined);
  const strongestDifference = peer
    ? topsisCriterionCodes.map((code, index) => ({
        code,
        difference: topsis.V[selectedIndex][index] - topsis.V[peerIndex][index],
      })).reduce(
        (largest, current) => Math.abs(current.difference) > Math.abs(largest.difference) ? current : largest,
        { code: "", difference: 0 },
      )
    : null;
  const topCriterion = strongestDifference ? criteria.get(strongestDifference.code) : undefined;
  const rawText = (value?: number) =>
    value === undefined ? "belum tercatat" : `${compactNumber(value)} ${topCriterion?.satuan ?? ""}`.trim();

  if (compact) {
    return (
      <section aria-labelledby="titik-terpilih" className="selection-summary">
        <h2 id="titik-terpilih" tabIndex={-1} className="selection-focus text-sm font-semibold text-ink-soft">Sedang dilihat</h2>
        <div role="status" aria-label="Titik terpilih" aria-atomic="true">
          <p className="mt-1 font-semibold break-words">{selected.id} · {selected.nama_segmen}</p>
          <p className="mt-0.5 text-[13px] text-ink-soft">
            Peringkat {rank} · Skor {fmt(topsis.CC[selectedIndex])}
            {allocation && ` · ${formatPhase(allocation.fase)}`}
          </p>
          {allocation?.warning && <p className="mt-2 text-sm text-warn">{allocation.warning}</p>}
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <Link id="lihat-alasan-lokasi" href={`/hasil?segmen=${encodeURIComponent(selected.id)}&panel=${panel ?? "peta"}#alasan-prioritas`}
            className="btn btn-primary">
            Mengapa lokasi ini dipilih?
          </Link>
          <Link href={`/kriteria?segmen=${encodeURIComponent(selected.id)}#form-edit-title`} className="btn btn-quiet">Edit lokasi</Link>
        </div>
        <SegmentPhotos photoKey={segmentPhotoKey(dataset.id, selected, project?.photoScope)} hideEmpty />
      </section>
    );
  }

  return (
    <section
      id="alasan-prioritas"
      tabIndex={-1}
      aria-labelledby="alasan-prioritas-title"
      className="scroll-mt-32 space-y-5 border border-line bg-ground p-4 sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id="alasan-prioritas-title" tabIndex={-1} className="headline text-ink">
            Mengapa {selected.id} ada di peringkat {rank}?
          </h2>
          <p className="mt-1 text-[13px] text-ink-soft">
            {selected.id} · {selected.nama_segmen}
          </p>
          <Link href={`/dashboard?segmen=${encodeURIComponent(selected.id)}&panel=${backPanel === "peringkat" ? "peringkat" : "peta"}#lihat-alasan-lokasi`}
            className="inline-flex min-h-11 items-center text-sm font-semibold text-primary underline underline-offset-4">
            Kembali ke dashboard ({selected.id})
          </Link>
        </div>
        {peer && (
          <div>
            <label htmlFor="segment-comparison" className="mb-1 block text-[11px] font-medium text-ink-soft">
              Bandingkan dengan
            </label>
            <select
              id="segment-comparison"
              value={peer.id}
              onChange={(event) => setCompareId(event.target.value)}
              className="input max-w-full py-2 text-[13px]"
              style={{ width: "auto" }}
            >
              {peers.map((alt) => <option key={alt.id} value={alt.id}>{alt.id} · {alt.nama_segmen}</option>)}
            </select>
          </div>
        )}
      </div>

      <div className="border-l-4 border-accent bg-primary-soft p-4">
        <h3 className="font-semibold">Kriteria yang paling membedakan</h3>
        <p className="mt-1 text-sm leading-relaxed text-ink">
          {!peer
            ? "Belum ada segmen pembanding di skenario ini."
            : strongestDifference && strongestDifference.difference !== 0
              ? <>Dalam simulasi ini, <strong>{topCriterion?.nama.toLowerCase()}</strong> di {selected.nama_segmen} tercatat <strong>{rawText(selectedRaw(strongestDifference.code))}</strong>. Di {peer.nama_segmen}, angkanya <strong>{rawText(peerRaw(strongestDifference.code))}</strong>. Setelah bobot diterapkan, selisih pada kriteria ini paling besar di antara keduanya.</>
              : <>{selected.id} dan {peer.id} sama pada seluruh kriteria yang dihitung, sehingga tidak ada selisih terbobot di antara keduanya.</>}
        </p>
      </div>

      <div className="grid gap-px border border-line bg-line sm:grid-cols-2">
        <div className="bg-sunken p-4 text-[13px]">
          <p className="font-semibold text-ink">
            Peringkat {topsis.rankings[selectedIndex]} · Skor {fmt(topsis.CC[selectedIndex])}
            {peer && " · " + peer.id + " peringkat " + topsis.rankings[peerIndex] + " (skor " + fmt(topsis.CC[peerIndex]) + ")"}
          </p>
        </div>
        {allocation && (
          <div className="bg-sunken p-4 text-[13px]">
            <p className="font-semibold text-ink">
              {formatPhase(allocation.fase)} · Kesiapan C9 {c9Status(allocation.skor_c9, c9MinFase1)} · Rp{fmt(allocation.biaya_rp, 0)}
            </p>
            <p className="mt-1 text-[12px] leading-relaxed text-ink-soft">
              {allocation.warning ?? "Biaya muat dalam sisa plafon fase ini saat segmen diproses menurut urutan urgensi."}
              {" "}Ambang C9 {c9MinFase1}/5 berlaku untuk {dataset.id === "naskah_uts" ? "semua fase" : "Fase 1"}.
            </p>
          </div>
        )}
      </div>

      <details className="reason-details">
        <summary>Nilai kriteria dan rincian skor</summary>
        <p className="px-3 pb-3 text-sm text-ink-soft">
          Skor TOPSIS dihitung dari D⁺ {fmt(topsis.Dp[selectedIndex])} (jarak ke kondisi ideal)
          dan D⁻ {fmt(topsis.Dm[selectedIndex])} (jarak ke kondisi terendah).
        </p>
        <div
          tabIndex={0}
          role="region"
          aria-label="Perbandingan nilai kriteria"
          className="overflow-x-auto border border-line"
        >
          <table className="data-table w-full min-w-[360px] border-collapse text-left text-[12px] tabular-nums">
            <thead className="bg-sunken text-[10px] uppercase tracking-[0.08em] text-ink-soft">
              <tr>
                <th scope="col" className="p-3 text-left font-semibold">Kriteria</th>
                <th scope="col" className="p-3 text-right font-semibold">Bobot AHP</th>
                <th scope="col" className="p-3 text-right font-semibold">{selected.id}</th>
                {peer && <><th scope="col" className="p-3 text-right font-semibold">{peer.id}</th><th scope="col" className="p-3 text-right font-semibold">Selisih terbobot<br />{selected.id} − {peer.id}</th></>}
              </tr>
            </thead>
            <tbody>
              {topsisCriterionCodes.map((code, column) => {
                const criterion = criteria.get(code);
                const raw = values[selected.id]?.kriteria[code];
                const other = peer && values[peer.id]?.kriteria[code];
                const featured = code === strongestDifference?.code;
                const difference = peer ? topsis.V[selectedIndex][column] - topsis.V[peerIndex][column] : 0;
                return (
                  <tr key={code} className={`border-t border-line-soft ${featured ? "row-selected" : ""}`}>
                    <th scope="row" className="p-3 text-left font-medium text-ink">
                      {code} · {criterion?.nama}
                      {featured && <span className="block text-xs font-semibold text-primary">Selisih terbesar</span>}
                      {criterion?.satuan && <span className="block text-[11px] font-normal text-ink-soft">{criterion.satuan}</span>}
                    </th>
                    <td className="p-3 text-right text-ink-soft">{pct(result.ahp.weights[code] ?? 0, 1)}</td>
                    <td className={`p-3 text-right ${raw !== undefined && other !== undefined && raw > other ? "font-bold text-ink" : "text-ink-soft"}`}>{raw ?? "—"}</td>
                    {peer && <>
                    <td className={`p-3 text-right ${raw !== undefined && other !== undefined && other > raw ? "font-bold text-ink" : "text-ink-soft"}`}>{other ?? "—"}</td>
                    <td className={`p-3 text-right ${featured ? "font-bold" : "text-ink-soft"}`}>{difference > 0 ? "+" : ""}{fmt(difference)}</td>
                  </>}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </details>
      <SegmentPhotos photoKey={segmentPhotoKey(dataset.id, selected, project?.photoScope)} />

    </section>
  );
}
