"use client";

import React from "react";
import { MapMode } from "../../lib/store";

interface MapModeToggleProps {
  mode: MapMode;
  onChange: (mode: MapMode) => void;
}

const MODES: { value: MapMode; label: string; short?: string }[] = [
  { value: "urgensi", label: "Urgensi" },
  { value: "c9", label: "Kesiapan teknis (C9)", short: "Kesiapan" },
  { value: "gap", label: "Jarak ke CCTV terdekat", short: "Jarak CCTV" },
];

export function MapModeToggle({ mode, onChange }: MapModeToggleProps) {
  return (
    <div className="segmented flex-wrap" role="group" aria-label="Mode tampilan peta">
      {MODES.map((item) => (
        <button
          key={item.value}
          type="button"
          aria-label={item.label}
          aria-pressed={mode === item.value}
          onClick={() => onChange(item.value)}
        >
          {item.short ?? item.label}
        </button>
      ))}
    </div>
  );
}
