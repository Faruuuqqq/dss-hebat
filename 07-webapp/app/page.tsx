"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { LandingAtlas } from "../components/map/LandingAtlas";
import { formatMillions, formatPhase, presetLabel } from "../lib/format";
import { useDSS } from "../lib/store";

export default function LandingPage() {
  const { dataset, result, scenario, project } = useDSS();
  const [choice, setChoice] = useState<{ dataset: typeof dataset; phase: number | null; id?: string }>();
  const { allocation } = result;
  const isDraft = Boolean(project && !project.ready);
  const phases = Object.keys(allocation.subtotals).map(Number).sort((a, b) => a - b);
  const hasUnallocated = allocation.excludedCount > 0;
  const current = choice?.dataset === dataset ? choice : undefined;
  const phase = current ? current.phase : phases[0] ?? null;
  const rows = allocation.items.filter((item) => item.fase === phase);
  const selectedId = current?.id ?? rows[0]?.alternatif_id;

  const atlasPoints = useMemo(() => result.topsis.sortedIndices.map((index) => ({
    alternative: dataset.alternatives[index],
    rank: result.topsis.rankings[index],
  })), [dataset.alternatives, result.topsis]);
  const phaseIds = new Set(rows.map((item) => item.alternatif_id));

  function selectPoint(id: string) {
    const item = allocation.items.find(({ alternatif_id }) => alternatif_id === id);
    if (item) setChoice({ dataset, phase: item.fase, id });
  }

  const dashboardUrl = isDraft ? "/dashboard#data-survei" : "/dashboard";

  return (
    <div className="landing">
      <div className="landing-frame">
        <section aria-labelledby="hero-title" className="landing-hero">
          <h1 id="hero-title" className="landing-title">
            <span>Prioritas CCTV di{" "}</span>
            <strong>Jatinangor</strong>
          </h1>
          <div className="landing-intro">
            <p>Bandingkan lokasi dan tentukan CCTV mana yang bisa dipasang lebih dulu sesuai anggaran.</p>
            <Link href={dashboardUrl} className="btn btn-primary">{isDraft ? "Lanjutkan draf" : "Buka dashboard"}</Link>
          </div>
        </section>

        {isDraft ? <section className="landing-draft" aria-labelledby="landing-draft-title">
          <h2 id="landing-draft-title">{project?.name}</h2>
          <p>Hitung prioritas dari data surveimu untuk melihat peta dan rencana pemasangan.</p>
        </section> : <section className="landing-board" data-ui aria-labelledby="contoh-keputusan">
          <LandingAtlas points={atlasPoints} phaseIds={phaseIds} selectedId={selectedId} onSelect={selectPoint} />
          <div className="landing-ledger">
            <header>
              <h2 id="contoh-keputusan">Rencana pemasangan</h2>
              <p className="landing-source"><span>[SIMULASI]</span> {project?.name ?? (scenario ? "Skenario Saya" : dataset.id === "ilustratif" ? "Preset Jatinangor" : presetLabel(dataset.id))}</p>
            </header>
            <div className="landing-phases" role="group" aria-label="Pilih fase pemasangan">
              {phases.map((value) => <button key={value} type="button" aria-pressed={phase === value}
                onClick={() => setChoice({ dataset, phase: value })}>Fase {value}</button>)}
              {hasUnallocated && <button type="button" aria-pressed={phase === null}
                onClick={() => setChoice({ dataset, phase: null })}>Belum teralokasi</button>}
            </div>

            {phase !== null && <dl className="landing-budget" aria-live="polite">
              <div><dt>Terpakai</dt><dd>{formatMillions(allocation.subtotals[phase] ?? 0)}</dd></div>
              <div><dt>Sisa plafon</dt><dd>{formatMillions(allocation.remainingBudget[phase] ?? allocation.plafonPerFase)}</dd></div>
            </dl>}

            <ul className="landing-sites" aria-label={formatPhase(phase)}>
              {rows.map((item) => <li key={item.alternatif_id}>
                <button type="button" aria-pressed={selectedId === item.alternatif_id} onClick={() => selectPoint(item.alternatif_id)}>
                  <span className="landing-rank" aria-label={`Peringkat ${item.ranking}`}>{item.ranking}</span>
                  <span>{item.nama_segmen}</span>
                  <span className="landing-cost">{formatMillions(item.biaya_rp)}</span>
                </button>
              </li>)}
            </ul>
            {!rows.length && <p className="text-ink-soft">Belum ada titik untuk ditampilkan.</p>}
            {selectedId && <Link className="landing-details" href={`/hasil?segmen=${encodeURIComponent(selectedId)}#alasan-prioritas`}>
              Lihat alasan lokasi terpilih
            </Link>}
          </div>
        </section>}

        <section className="landing-method" aria-labelledby="landing-method-title">
          <h2 id="landing-method-title">Dari survei ke pemasangan</h2>
          <ol>
            <li><strong>Nilai kondisi lokasi</strong><p>Catat kerawanan, mobilitas malam, penerangan, dan kondisi jalan.</p></li>
            <li><strong>Bandingkan urgensi</strong><p>AHP memberi bobot pada kriteria. TOPSIS mengurutkan lokasi.</p></li>
            <li><strong>Susun fase</strong><p>Cocokkan biaya dan kesiapan teknis dengan plafon setiap fase.</p></li>
          </ol>
        </section>
      </div>
    </div>
  );
}
