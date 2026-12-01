"use client";

import { useMemo, useState } from "react";
import jalanData from "../../data/jalan.sim.json";

export type AtlasPoint = {
  id: string;
  nama: string;
  lat: number;
  lng: number;
  rank: number;
  cc: number;
  fase: number | null;
};

type Props = {
  points: AtlasPoint[];
  totalCandidates: number;
  phaseOneCount: number;
};

const PAD = 0.14;

/**
 * Pratinjau geospasial memakai koordinat kandidat yang benar-benar dipakai
 * dashboard. Tidak ada titik atau nilai yang dikarang di sini.
 */
export function AtlasPreview({ points, totalCandidates, phaseOneCount }: Props) {
  const usable = useMemo(() => points.filter((point) => Number.isFinite(point.lat) && Number.isFinite(point.lng)), [points]);
  const [activeId, setActiveId] = useState<string | undefined>(
    () => [...usable].sort((a, b) => a.rank - b.rank)[0]?.id,
  );

  const projection = useMemo(() => {
    if (usable.length === 0) return null;
    const lats = usable.map((point) => point.lat);
    const lngs = usable.map((point) => point.lng);
    const minLat = Math.min(...lats);
    const maxLat = Math.max(...lats);
    const minLng = Math.min(...lngs);
    const maxLng = Math.max(...lngs);
    const spanLat = Math.max(maxLat - minLat, 0.0005);
    const spanLng = Math.max(maxLng - minLng, 0.0005);

    return {
      x: (lng: number) => (PAD + ((lng - minLng) / spanLng) * (1 - 2 * PAD)) * 100,
      y: (lat: number) => (PAD + ((maxLat - lat) / spanLat) * (1 - 2 * PAD)) * 100,
    };
  }, [usable]);

  const positions = useMemo(() => {
    if (!projection) return [];
    return usable.map((point) => ({
      point,
      left: projection.x(point.lng),
      top: projection.y(point.lat),
    }));
  }, [projection, usable]);

  const roads = useMemo(() => {
    if (!projection) return [];
    return jalanData.map((road) => ({
      id: road.id,
      nama: road.nama,
      points: road.coords.map(([lat, lng]) => `${projection.x(lng).toFixed(2)},${projection.y(lat).toFixed(2)}`).join(" "),
    }));
  }, [projection]);

  const active = usable.find((point) => point.id === activeId) ?? usable[0];

  return (
    <div className="lp-atlas">
      <div className="lp-atlas-head">
        <strong>Pratinjau peta prioritas</strong>
        <span>Preset Ilustratif · [SIMULASI]</span>
      </div>

      <div className="lp-atlas-canvas" role="group" aria-label="Pratinjau posisi kandidat CCTV pada koordinat asli">
        <svg className="lp-atlas-roads" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          {roads.map((road) => (
            <polyline key={road.id} points={road.points} vectorEffect="non-scaling-stroke">
              <title>{road.nama}</title>
            </polyline>
          ))}
        </svg>
        {positions.map(({ point, left, top }) => (
          <button
            key={point.id}
            type="button"
            className="lp-node"
            data-phase={point.fase ?? 3}
            style={{ left: `${left}%`, top: `${top}%` }}
            aria-pressed={active?.id === point.id}
            aria-label={`${point.id} ${point.nama}, peringkat ${point.rank}`}
            onMouseEnter={() => setActiveId(point.id)}
            onFocus={() => setActiveId(point.id)}
            onClick={() => setActiveId(point.id)}
          >
            {point.rank}
          </button>
        ))}
      </div>

      <div className="lp-atlas-readout">
        <div>
          <strong>{active ? `${active.id} · ${active.nama}` : "Belum ada titik"}</strong>
          <span>
            {active
              ? `Peringkat ${active.rank} · ${active.fase ? `Fase ${active.fase}` : "Belum masuk fase"} · ${phaseOneCount} dari ${totalCandidates} titik di Fase 1`
              : "Tambahkan koordinat pada skenario untuk melihat peta."}
          </span>
        </div>
        <span className="lp-score">{active ? active.cc.toFixed(4).replace(".", ",") : "—"}</span>
      </div>

      <div className="lp-atlas-legend" aria-hidden="true">
        <span><i data-phase="1" /> Fase 1 · segera</span>
        <span><i data-phase="2" /> Fase 2</span>
        <span><i data-phase="3" /> Fase 3</span>
      </div>
    </div>
  );
}
