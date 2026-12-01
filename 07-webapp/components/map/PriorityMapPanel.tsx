"use client";

import React, { useState } from "react";
import dynamic from "next/dynamic";
import { PriorityMap2D } from "./PriorityMap2D";
import { useDSS } from "../../lib/store";

export type MapViewType = "gis" | "2d";

const PriorityMapGIS = dynamic(
  () => import("./PriorityMapGIS").then((m) => m.PriorityMapGIS),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[280px] w-full items-center justify-center border border-line bg-sunken text-[12px] text-ink-soft sm:h-[340px] md:h-[380px]">
        <svg
          className="mr-2 h-5 w-5 animate-spin text-primary"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" strokeOpacity="0.25" />
          <path d="M12 2a10 10 0 0 1 10 10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
        </svg>
        Memuat peta GIS Jatinangor…
      </div>
    ),
  }
);

/**
 * Panel peta prioritas: pemilih tampilan GIS (Leaflet/OSM) dan 2D skematik (SVG).
 */
export function PriorityMapPanel({ onSelect }: { onSelect: (id: string) => void }) {
  const [viewType, setViewType] = useState<MapViewType>("gis");
  const { pickMode } = useDSS();
  const visibleView = pickMode ? "gis" : viewType;

  const switcherHeader = (
    <div className="mb-2 flex flex-wrap items-center justify-between gap-2 border-b border-line pb-2">
      <span className="text-[11px] font-medium text-ink-soft">Mode visualisasi</span>
      <div className="segmented" role="group" aria-label="Pilih Jenis Visualisasi Peta">
        <button
          type="button"
          aria-pressed={visibleView === "gis"}
          onClick={() => setViewType("gis")}
        >
          GIS (OSM)
        </button>
        <button
          type="button"
          aria-pressed={visibleView === "2d"}
          disabled={pickMode}
          onClick={() => setViewType("2d")}
        >
          2D Skematik
        </button>
      </div>
    </div>
  );

  return (
    <div className="map-shell relative w-full overflow-hidden p-3">
      {switcherHeader}
      <div hidden={visibleView !== "gis"}><PriorityMapGIS onSelect={onSelect} /></div>
      {visibleView === "2d" && <PriorityMap2D onSelect={onSelect} />}
    </div>
  );
}
