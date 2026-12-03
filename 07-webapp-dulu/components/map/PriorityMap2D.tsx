"use client";

import React, { useState } from "react";
import { useDSS } from "../../lib/store";
import { projectLatLngTo2D } from "../../lib/map-projection";
import cctvEksistingData from "../../data/cctv-eksisting.sim.json";
import jalanData from "../../data/jalan.sim.json";
import { DATA_COLORS, mapMarkerColor, rankColor } from "../../lib/palette";
import { MapLegend } from "./MapLegend";

export function PriorityMap2D({ onSelect }: { onSelect: (id: string) => void }) {
  const { dataset, result, activeMapMode, selectedAltId } = useDSS();
  const [hoveredAltId, setHoveredAltId] = useState<string | null>(null);

  const getNodeColor = (altId: string) => {
    const value = dataset.values[altId];
    return mapMarkerColor(activeMapMode, value?.c9 ?? 3, value?.kriteria.C7 ?? 200);
  };

  return (
    <div className="relative w-full overflow-hidden border border-line bg-sunken p-3">
      <svg
        viewBox="0 0 540 380"
        className="w-full h-auto select-none"
        aria-label="Peta Skematik Prioritas CCTV Jatinangor"
      >
        <defs>
          <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="2" stdDeviation="2" floodOpacity="0.18" />
          </filter>
        </defs>

        {/* Road networks */}
        {jalanData.map((j) => {
          const points = j.coords
            .map(([lat, lng]) => {
              const [x, y] = projectLatLngTo2D(lat, lng);
              return `${x},${y}`;
            })
            .join(" ");
          return (
            <polyline
              key={j.id}
              points={points}
              fill="none"
              stroke={DATA_COLORS.paper}
              strokeWidth="12"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="opacity-90"
            />
          );
        })}

        {/* Existing CCTV cameras (Black squares) */}
        {cctvEksistingData.map((c) => {
          const [cx, cy] = projectLatLngTo2D(c.lat, c.lng);
          return (
            <g key={c.id}>
              <rect
                x={cx - 7}
                y={cy - 7}
                width="14"
                height="14"
                fill={DATA_COLORS.ink}
              />
              <title>{`${c.nama} (${c.jenis})`}</title>
            </g>
          );
        })}

        {/* Candidate Segments */}
        {dataset.alternatives.map((alt, idx) => {
          if (alt.lat === null || alt.lng === null) return null;
          const [cx, cy] = projectLatLngTo2D(alt.lat, alt.lng);
          const rank = result.topsis.rankings[idx] ?? idx + 1;
          const cc = result.topsis.CC[idx] ?? 0.5;
          const radius = Math.round(16 + cc * 10);
          const color = getNodeColor(alt.id);
          const isSelected = selectedAltId === alt.id;
          const isHovered = hoveredAltId === alt.id;

          return (
            <g
              key={alt.id}
              className="cursor-pointer transition-transform"
              role="button"
              tabIndex={0}
              aria-label={`${alt.id} · ${alt.nama_segmen}`}
              aria-pressed={isSelected}
              onClick={() => onSelect(alt.id)}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  onSelect(alt.id);
                }
              }}
              onMouseEnter={() => setHoveredAltId(alt.id)}
              onMouseLeave={() => setHoveredAltId(null)}
            >
              {/* Highlight halo when selected or hovered */}
              {(isSelected || isHovered) && (
                <circle
                  cx={cx}
                  cy={cy}
                  r={radius + 6}
                  fill="none"
                  stroke={color}
                  strokeWidth="3"
                  strokeDasharray="4 2"
                />
              )}

              {/* Main Node */}
              <circle
                cx={cx}
                cy={cy}
                r={radius}
                fill={color}
                filter="url(#shadow)"
                stroke={DATA_COLORS.paperRaised}
                strokeWidth="2.5"
              />

              {/* Nomor peringkat */}
              <text
                x={cx}
                y={cy + 4}
                textAnchor="middle"
                fill={DATA_COLORS.paperRaised}
                fontSize="12"
                fontWeight="bold"
                className="pointer-events-none"
              >
                {rank}
              </text>
            </g>
          );
        })}
      </svg>

      {/* Floating Active Info Overlay */}
      {hoveredAltId && (
        <div className="pointer-events-none absolute left-4 top-4 z-10 max-w-[220px] border border-line bg-ground/95 p-3 text-[11px] backdrop-blur">
          {(() => {
            const alt = dataset.alternatives.find((a) => a.id === hoveredAltId);
            const idx = dataset.alternatives.findIndex((a) => a.id === hoveredAltId);
            const rank = result.topsis.rankings[idx] ?? 1;
            const cc = result.topsis.CC[idx] ?? 0;
            const c9 = dataset.values[hoveredAltId]?.c9 ?? 3;
            const cost = dataset.values[hoveredAltId]?.biaya_rp ?? 0;
            return (
              <div>
                <p className="text-[13px] font-semibold text-ink">{hoveredAltId} · {alt?.nama_segmen}</p>
                <p className="text-ink-soft">{alt?.desa} · {alt?.tipe_segmen}</p>
                <div className="mt-2 space-y-1 border-t border-line-soft pt-1">
                  <p>Peringkat: <span className="font-semibold" style={{ color: rankColor() }}>#{rank}</span></p>
                  <p>Closeness CC: <span className="font-mono font-medium">{cc.toFixed(4)}</span></p>
                  <p>Kelayakan C9: <span className="font-semibold">{c9}/5</span></p>
                  <p>Biaya Titik: <span className="font-medium">Rp {(cost / 1e6).toFixed(1)} Jt</span></p>
                </div>
              </div>
            );
          })()}
        </div>
      )}

      <div className="mt-3"><MapLegend /></div>
    </div>
  );
}
