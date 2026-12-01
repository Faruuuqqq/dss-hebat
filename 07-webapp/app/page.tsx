"use client";

import Link from "next/link";
import { PriorityMap2D } from "../components/map/PriorityMap2D";
import { formatMillions, presetLabel } from "../lib/format";
import { useDSS } from "../lib/store";

export default function LandingPage() {
  const { dataset, result, scenario, project, setSelectedAltId } = useDSS();
  const { allocation } = result;
  const phaseOne = allocation.items.filter(({ fase }) => fase === 1);

  return (
    <div className="frame landing pb-12">
      <section aria-labelledby="hero-title" className="grid items-center gap-6 border-b border-line py-8 md:grid-cols-2 md:gap-12 md:py-14">
        <div>
          <h1 id="hero-title" className="display-1 max-w-xl text-balance">Prioritas CCTV untuk Jatinangor</h1>
          <p className="mt-4 max-w-lg text-ink-soft">Bandingkan calon lokasi CCTV dan susun rencana pemasangan sesuai anggaran.</p>
          <Link href="/dashboard" className="btn btn-primary mt-6">{project && !project.ready ? "Lanjutkan draf di Dashboard" : "Buka dashboard"}</Link>
        </div>
        <div className="min-w-0">
          {(!project || project.ready) && <PriorityMap2D onSelect={setSelectedAltId} />}
        </div>
      </section>

      {(!project || project.ready) && <section aria-labelledby="contoh-keputusan" className="mt-6 grid gap-4 bg-surface p-4 sm:p-6 md:grid-cols-2">
        <div>
          <p className="text-sm text-ink-soft">[SIMULASI] · {project ? `${project.name} · ` : scenario && "Skenario Saya · "}{presetLabel(dataset.id)}</p>
          <h2 id="contoh-keputusan" className="headline mt-2">Contoh keputusan</h2>
          <p className="mt-2">
            Fase 1 · <strong>{formatMillions(allocation.subtotals[1] ?? 0)}</strong> dari {formatMillions(allocation.plafonPerFase)}
            {" · "}Sisa <strong>{formatMillions(allocation.remainingBudget[1] ?? allocation.plafonPerFase)}</strong>
          </p>
        </div>
        {phaseOne.length ? <ul className="divide-y divide-line border-y border-line">
          {phaseOne.map((item) => <li key={item.alternatif_id} className="flex flex-wrap justify-between gap-2 py-2">
            <strong>{item.nama_segmen} ({item.alternatif_id})</strong>
            <span className="tnum">{formatMillions(item.biaya_rp)}</span>
          </li>)}
        </ul> : <p>Belum ada lokasi untuk fase pertama.</p>}
      </section>}
    </div>
  );
}
