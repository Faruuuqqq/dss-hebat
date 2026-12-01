"use client";

import React from "react";
import { MapMode } from "../../lib/store";

interface MapModeToggleProps {
  mode: MapMode;
  onChange: (mode: MapMode) => void;
}

const MODES: { value: MapMode; label: string }[] = [
  { value: "urgensi", label: "Urgensi" },
  { value: "c9", label: "Kesiapan" },
  { value: "gap", label: "Jarak CCTV" },
];

export function MapModeToggle({ mode, onChange }: MapModeToggleProps) {
  return (
    <div className="flex items-center gap-2">
      <label htmlFor="map-mode-select" className="whitespace-nowrap text-[12px] font-medium text-ink-soft">
        Tampilan peta
      </label>
      <select
        id="map-mode-select"
        aria-label="Tampilan peta"
        value={mode}
        onChange={(event) => onChange(event.target.value as MapMode)}
        className="input h-9 min-w-[140px] py-1 text-[13px]"
      >
        {MODES.map((item) => (
          <option key={item.value} value={item.value}>
            {item.label}
          </option>
        ))}
      </select>
    </div>
  );
}
