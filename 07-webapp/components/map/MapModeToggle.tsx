"use client";

import React from "react";
import { MapMode } from "../../lib/store";

interface MapModeToggleProps {
  mode: MapMode;
  onChange: (mode: MapMode) => void;
}

const MODES: { value: MapMode; label: string }[] = [
  { value: "urgensi", label: "Urgensi" },
  { value: "c9", label: "Kelayakan C9" },
  { value: "gap", label: "Coverage gap" },
];

export function MapModeToggle({ mode, onChange }: MapModeToggleProps) {
  return (
    <div className="segmented" role="group" aria-label="Mode tampilan peta">
      {MODES.map((item) => (
        <button
          key={item.value}
          type="button"
          aria-pressed={mode === item.value}
          onClick={() => onChange(item.value)}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}
