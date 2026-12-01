"use client";

import { useState } from "react";
import Link from "next/link";
import { fmt, formatPhase, pct } from "../lib/format";
import { useDSS } from "../lib/store";

export function SegmentDecision({ compact = false }: { compact?: boolean }) {
  const { dataset, result, selectedAltId, c9MinFase1 } = useDSS();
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
  const strongestDifference = peer
    ? topsisCriterionCodes.map((code, index) => ({
        code,
        difference: topsis.V[selectedIndex][index] - topsis.V[peerIndex][index],
      })).reduce(
        (largest, current) => Math.abs(current.difference) > Math.abs(largest.difference) ? current : largest,
        { code: "", difference: 0 },
      )
    : null;

  if (compact) {
    return (
      <section aria-labelledby="titik-terpilih" className="selection-summary">
        <h2 id="titik-terpilih" className="text-[13px] font-semibold text-ink-soft">Titik terpilih</h2>
        <div role="status" aria-label="Titik terpilih" aria-atomic="true">
          <p className="mt-1 font-semibold break-words">{selected.id} · {selected.nama_segmen}</p>
          <p className="mt-0.5 text-[13px] text-ink-soft">
            Peringkat {topsis.rankings[selectedIndex]} · CC {fmt(topsis.CC[selectedIndex])}
            {allocation && ` · ${formatPhase(allocation.fase)}`}
          </p>
          {allocation?.warning ? <p className="mt-2 text-[13px] text-ink-soft">{allocation.warning}</p> :
            strongestDifference && strongestDifference.difference !== 0 && peer && (
              <p className="mt-2 text-[13px] text-ink-soft">
                Selisih terbobot terbesar dengan {peer.id} pada {strongestDifference.code} · {criteria.get(strongestDifference.code)?.nama}.
              </p>
            )}
        </div>
        <Link href="/hasil"
          className="inline-flex min-h-11 items-center text-sm font-semibold text-primary underline underline-offset-4">
          Lihat rincian alasan
        </Link>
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
          <h2 id="alasan-prioritas-title" className="headline text-ink">
            Mengapa titik ini diprioritaskan?
          </h2>
          <p className="mt-1 text-[13px] text-ink-soft">
            {selected.id} · {selected.nama_segmen}
          </p>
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

      <div className="grid gap-px border border-line bg-line sm:grid-cols-2">
        <div className="bg-sunken p-4 text-[13px]">
          <p className="font-semibold text-ink">
            Peringkat {topsis.rankings[selectedIndex]} · CC {fmt(topsis.CC[selectedIndex])}
            {peer && " · " + peer.id + " peringkat " + topsis.rankings[peerIndex] + " (CC " + fmt(topsis.CC[peerIndex]) + ")"}
          </p>
          <p className="mt-1 text-[12px] leading-relaxed text-ink-soft">
            D⁺ {fmt(topsis.Dp[selectedIndex])} ke solusi ideal dan D⁻ {fmt(topsis.Dm[selectedIndex])} ke
            solusi terendah. CC dihitung dari kedua jarak itu.
          </p>
        </div>
        {allocation && (
          <div className="bg-sunken p-4 text-[13px]">
            <p className="font-semibold text-ink">
              {formatPhase(allocation.fase)} · C9 {allocation.skor_c9}/5 · Rp{fmt(allocation.biaya_rp, 0)}
            </p>
            <p className="mt-1 text-[12px] leading-relaxed text-ink-soft">
              {allocation.warning ?? "Biaya muat dalam sisa plafon fase ini saat segmen diproses menurut urutan urgensi."}
              {" "}Ambang C9 {c9MinFase1}/5 berlaku untuk {dataset.id === "naskah_uts" ? "semua fase" : "Fase 1"}.
            </p>
          </div>
        )}
      </div>

      <div className="border-l-4 border-accent bg-primary-soft p-4">
        <p className="hud-faint">Alasan utama prioritas</p>
        <p className="mt-1 text-[13px] leading-relaxed text-ink">
          {strongestDifference && strongestDifference.difference !== 0
            ? <>Selisih terbobot terbesar ada pada <strong>{strongestDifference.code} · {criteria.get(strongestDifference.code)?.nama}</strong>. Nilainya lebih tinggi pada <strong>{strongestDifference.difference > 0 ? selected.id : peer?.id}</strong> dibanding pembanding.</>
            : "Nilai segmen dan pembanding saat ini sama pada seluruh kriteria yang dihitung."}
        </p>
      </div>

      <div
        tabIndex={0}
        role="region"
        aria-label="Perbandingan nilai kriteria"
        className="overflow-x-auto border border-line"
      >
        <table className="data-table w-full min-w-[620px] border-collapse text-left text-[12px] tabular-nums">
          <thead className="bg-sunken text-[10px] uppercase tracking-[0.08em] text-ink-soft">
            <tr>
              <th scope="col" className="p-3 text-left font-semibold">Kriteria</th>
              <th scope="col" className="p-3 text-right font-semibold">Bobot AHP</th>
              <th scope="col" className="data-key-column p-3 text-right font-semibold">{selected.id}</th>
              {peer && <th scope="col" className="p-3 text-right font-semibold">{peer.id}</th>}
            </tr>
          </thead>
          <tbody>
            {topsisCriterionCodes.map((code) => {
              const criterion = criteria.get(code);
              const raw = values[selected.id]?.kriteria[code];
              const other = peer && values[peer.id]?.kriteria[code];
              return (
                <tr key={code} className="border-t border-line-soft">
                  <th scope="row" className="p-3 text-left font-medium text-ink">
                    {code} · {criterion?.nama}
                    {criterion?.satuan && <span className="block text-[11px] font-normal text-ink-soft">{criterion.satuan}</span>}
                  </th>
                  <td className="p-3 text-right text-ink-soft">{pct(result.ahp.weights[code] ?? 0, 1)}</td>
                  <td className="data-key-column p-3 text-right font-semibold text-ink">{raw ?? "—"}</td>
                  {peer && <td className="p-3 text-right text-ink-soft">{other ?? "—"}</td>}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

    </section>
  );
}
