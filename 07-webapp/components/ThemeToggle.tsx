"use client";

import { useEffect, useSyncExternalStore } from "react";

export const THEME_STORAGE_KEY = "siprio-theme";
const THEME_EVENT = "siprio-theme-change";

type ThemePref = "system" | "light" | "dark";

const ORDER: ThemePref[] = ["system", "light", "dark"];

const LABELS: Record<ThemePref, { label: string; hint: string }> = {
  system: { label: "Sistem", hint: "mengikuti tema perangkat" },
  light: { label: "Terang", hint: "mode terang" },
  dark: { label: "Gelap", hint: "mode gelap" },
};

function parsePref(value: string | null): ThemePref {
  return value === "light" || value === "dark" || value === "system" ? value : "system";
}

function resolve(pref: ThemePref): "light" | "dark" {
  if (pref !== "system") return pref;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function applyTheme(pref: ThemePref) {
  const resolved = resolve(pref);
  const root = document.documentElement;
  root.dataset.theme = resolved;
  root.dataset.themePref = pref;
  root.style.colorScheme = resolved;
  const color = resolved === "dark" ? "#0a1119" : "#f7f9fb";
  document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]').forEach((meta) => {
    meta.content = color;
  });
}

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(THEME_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(THEME_EVENT, callback);
  };
}

function readPref(): ThemePref {
  try {
    return parsePref(window.localStorage.getItem(THEME_STORAGE_KEY));
  } catch {
    return "system";
  }
}

function ThemeIcon({ pref }: { pref: ThemePref }) {
  if (pref === "dark") {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M20.2 14.4A8.5 8.5 0 0 1 9.6 3.8 8.5 8.5 0 1 0 20.2 14.4Z" />
      </svg>
    );
  }
  if (pref === "light") {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="4" width="18" height="12" rx="2" />
      <path d="M8 20h8M12 16v4" />
    </svg>
  );
}

export function ThemeToggle() {
  const pref = useSyncExternalStore<ThemePref>(subscribe, readPref, () => "system");

  useEffect(() => {
    applyTheme(pref);
    if (pref !== "system") return;
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => applyTheme("system");
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, [pref]);

  function setPref(next: ThemePref) {
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // Mode privat dapat menolak localStorage; tema tetap berlaku di sesi ini.
    }
    window.dispatchEvent(new Event(THEME_EVENT));
  }

  const label = LABELS[pref];

  return (
    <button
      type="button"
      className="theme-toggle"
      onClick={() => setPref(ORDER[(ORDER.indexOf(pref) + 1) % ORDER.length])}
      aria-label={`Tema ${label.label} (${label.hint}). Klik untuk mengganti tema.`}
      title={`Tema: ${label.label} — ${label.hint}`}
    >
      <ThemeIcon pref={pref} />
      <span className="theme-toggle-label" aria-hidden="true">Tema: {label.label}</span>
    </button>
  );
}
