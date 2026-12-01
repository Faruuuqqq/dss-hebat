"use client";

import React, { useCallback, useEffect, useEffectEvent, useRef, useState } from "react";
import L from "leaflet";
import { useDSS } from "../../lib/store";
import { MAP_BOUNDS } from "../../lib/map-projection";
import cctvEksistingData from "../../data/cctv-eksisting.sim.json";
import jalanData from "../../data/jalan.sim.json";
import referensiRiilData from "../../data/referensi.riil.json";
import { c9Status, fmt, formatMillions, formatPhase } from "../../lib/format";
import { DATA_COLORS, mapMarkerColor } from "../../lib/palette";
import { MapLegend } from "./MapLegend";

export type BasemapStyle = "minimalis" | "osm" | "offline";

// Data URI tidak dapat membaca CSS variable, jadi warnanya ditulis literal.
// Nilainya sama dengan token --bg-sunken (#e9e8e4) dan komposit --line (#dcdad5).
const FALLBACK_TILE_SVG =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 256 256">
      <rect width="256" height="256" fill="#e9e8e4"/>
      <path d="M 64 0 L 64 256 M 128 0 L 128 256 M 192 0 L 192 256 M 0 64 L 256 64 M 0 128 L 256 128 M 0 192 L 256 192" stroke="#dcdad5" stroke-width="0.75" stroke-dasharray="3 3"/>
      <rect width="256" height="256" fill="none" stroke="#dcdad5" stroke-width="1"/>
    </svg>`
  );

const BASEMAP_CONFIG: Record<
  BasemapStyle,
  { url: string; attribution: string; maxZoom: number }
> = {
  minimalis: {
    url: "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors',
    maxZoom: 19,
  },
  osm: {
    url: "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors',
    maxZoom: 19,
  },
  offline: {
    url: FALLBACK_TILE_SVG,
    attribution: "Grid Spasial Lokal Jatinangor (WGS84)",
    maxZoom: 19,
  },
};

const JATINANGOR_BOUNDS: L.LatLngBoundsExpression = [
  [MAP_BOUNDS.minLat, MAP_BOUNDS.minLng],
  [MAP_BOUNDS.maxLat, MAP_BOUNDS.maxLng],
];

const CAMPUS_CORE_BOUNDS: L.LatLngBoundsExpression = [
  [-6.9372, 107.7715],
  [-6.9315, 107.7798],
];

export function PriorityMapGIS({ onSelect, onOpenSchematic }: { onSelect: (id: string) => void; onOpenSchematic: () => void }) {
  const {
    dataset,
    result,
    activeMapMode,
    selectedAltId,
    pickMode,
    setPickMode,
    setDraftLatLng,
    draftLatLng,
  } = useDSS();
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const overlayGroupRef = useRef<L.LayerGroup | null>(null);
  const candidates = useRef(new Map<string, { marker: L.Marker; rank: number }>());
  const pendingPan = useRef(false);
  const tileStats = useRef({ loaded: 0, failed: 0 });

  const [basemap, setBasemap] = useState<BasemapStyle>("minimalis");
  const [showBuffer, setShowBuffer] = useState<boolean>(true);
  const [tileUnavailable, setTileUnavailable] = useState(false);
  const [tileRetry, setTileRetry] = useState(0);

  const validAlternatives = dataset.alternatives.filter(
    (alt) => alt.lat !== null && alt.lng !== null && Number.isFinite(alt.lat) && Number.isFinite(alt.lng),
  );
  const hasValidCoordinates = validAlternatives.length > 0;

  const revealSelection = useEffectEvent(() => {
    const map = mapRef.current;
    const alt = dataset.alternatives.find((item) => item.id === selectedAltId);
    if (!map || !alt || alt.lat === null || alt.lng === null) return;
    if (!Number.isFinite(alt.lat) || !Number.isFinite(alt.lng)) return;
    if (!map.getContainer().clientWidth) {
      pendingPan.current = true;
      return;
    }
    pendingPan.current = false;
    map.invalidateSize({ pan: false });
    const target = L.latLng(alt.lat, alt.lng);
    if (!map.getBounds().contains(target)) map.panTo(target, { animate: false });
  });

  const activateMarker = useEffectEvent((id: string, latLng: L.LatLng) => {
    if (pickMode) {
      setDraftLatLng([latLng.lat, latLng.lng]);
      setPickMode(false);
    } else {
      onSelect(id);
    }
  });

  const getNodeColor = useCallback((altId: string) => {
    const value = dataset.values[altId];
    return mapMarkerColor(activeMapMode, value?.c9 ?? 3, value?.kriteria.C7 ?? 200);
  }, [activeMapMode, dataset.values]);

  function handleResetBounds() {
    const map = mapRef.current;
    if (!map) return;
    map.invalidateSize({ pan: false });
    map.fitBounds(JATINANGOR_BOUNDS, { padding: [28, 28], animate: false });
  }

  /**
   * Kembalikan kamera ke lokasi terpilih, atau ke seluruh kandidat bila tidak
   * ada pilihan. Tidak pernah mengubah selection maupun skenario.
   */
  function handleRecenter() {
    const map = mapRef.current;
    if (!map || !hasValidCoordinates) return;
    map.invalidateSize({ pan: false });
    const selected = validAlternatives.find((alt) => alt.id === selectedAltId);
    if (selected && selected.lat !== null && selected.lng !== null) {
      map.setView([selected.lat, selected.lng], Math.max(map.getZoom(), 16), { animate: false });
      return;
    }
    const bounds = L.latLngBounds(validAlternatives.map((alt) => [alt.lat as number, alt.lng as number]));
    map.fitBounds(bounds, { padding: [48, 48], maxZoom: 17, animate: false });
  }

  function handleFocusCampus() {
    const map = mapRef.current;
    if (!map) return;
    map.invalidateSize({ pan: false });
    map.fitBounds(CAMPUS_CORE_BOUNDS, { padding: [28, 28], animate: false });
  }

  // Effect #1: Initialize Leaflet map instance once on mount and clean up on unmount
  useEffect(() => {
    const container = mapContainerRef.current;
    if (!container || mapRef.current) return;

    const map = L.map(container, {
      center: [-6.9285, 107.7745],
      zoom: 15,
      zoomControl: false,
      keyboard: true,
      scrollWheelZoom: false,
      inertia: false,
      zoomAnimation: false,
      fadeAnimation: false,
      markerZoomAnimation: false,
      attributionControl: true,
    });

    L.control
      .zoom({
        position: "bottomright",
        zoomInTitle: "Perbesar peta",
        zoomOutTitle: "Perkecil peta",
      })
      .addTo(map);

    const overlayGroup = L.layerGroup().addTo(map);

    map.fitBounds(JATINANGOR_BOUNDS, { padding: [32, 32], animate: false });

    mapRef.current = map;
    overlayGroupRef.current = overlayGroup;
    const observer = new ResizeObserver(() => {
      if (!container.clientWidth) return;
      map.invalidateSize({ pan: false });
      if (pendingPan.current) revealSelection();
    });
    observer.observe(container);

    return () => {
      observer.disconnect();
      map.remove();
      mapRef.current = null;
      tileLayerRef.current = null;
      overlayGroupRef.current = null;
    };
  }, []);

  // Effect #1b: Mode pilih lokasi — klik peta mengisi koordinat draf segmen baru
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !pickMode) return;
    const handlePick = (e: L.LeafletMouseEvent) => {
      setDraftLatLng([e.latlng.lat, e.latlng.lng]);
      setPickMode(false);
    };
    map.on("click", handlePick);
    return () => {
      map.off("click", handlePick);
    };
  }, [pickMode, setDraftLatLng, setPickMode]);

  // Effect #2: Update Basemap Tile URL without re-creating map instance
  useEffect(() => {
    const map = mapRef.current;
    const oldTile = tileLayerRef.current;
    if (!map) return;

    setTileUnavailable(false);
    tileStats.current = { loaded: 0, failed: 0 };
    if (oldTile) {
      map.removeLayer(oldTile);
    }

    const cfg = BASEMAP_CONFIG[basemap];
    const nextTile = L.tileLayer(cfg.url, {
      attribution: cfg.attribution,
      maxZoom: cfg.maxZoom,
      errorTileUrl: FALLBACK_TILE_SVG,
    });
    nextTile.on("tileerror", () => {
      tileStats.current.failed += 1;
      setTileUnavailable(true);
    });
    nextTile.on("tileload", (event) => {
      // Tile fallback juga memicu load; jangan anggap basemap pulih karenanya.
      if (event.tile.currentSrc.startsWith("data:")) return;
      tileStats.current.loaded += 1;
      if (tileStats.current.loaded > tileStats.current.failed) setTileUnavailable(false);
    });
    nextTile.addTo(map).bringToBack();
    tileLayerRef.current = nextTile;
  }, [basemap, tileRetry]);

  // Effect #3: Re-render Vector Overlays (Roads, Coverage Buffers, Existing CCTV, Candidate Markers)
  useEffect(() => {
    const group = overlayGroupRef.current;
    const map = mapRef.current;
    if (!group || !map) return;

    group.clearLayers();
    candidates.current.clear();

    // 1) Study Corridor Road Network (jalan.sim.json)
    jalanData.forEach((j) => {
      const latlngs = j.coords.map(([lat, lng]) => [lat, lng] as [number, number]);

      // Outer road casing for contrast on any basemap
      L.polyline(latlngs, {
        color: DATA_COLORS.accentInk,
        weight: 6,
        opacity: 0.22,
        lineCap: "round",
        lineJoin: "round",
        interactive: false,
      }).addTo(group);

      // Inner corridor highlight
      L.polyline(latlngs, {
        color: DATA_COLORS.paper,
        weight: 3,
        opacity: 0.9,
        lineCap: "round",
        lineJoin: "round",
        interactive: false,
      }).addTo(group);
    });

    // 2) Existing CCTV Cameras + 100m Reference Coverage Ring
    cctvEksistingData.forEach((c) => {
      if (showBuffer) {
        L.circle([c.lat, c.lng], {
          radius: 100,
          color: DATA_COLORS.ink,
          weight: 1.5,
          dashArray: "5 5",
          fillColor: DATA_COLORS.ink,
          fillOpacity: 0.06,
          interactive: false,
        }).addTo(group);
      }

      const existingIcon = L.divIcon({
        className: "dss-gis-marker",
        iconSize: [24, 24],
        iconAnchor: [12, 12],
        popupAnchor: [0, -12],
        html: `
          <div style="width:24px;height:24px;display:flex;align-items:center;justify-content:center;" title="${c.nama} (${c.jenis})">
            <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
              <rect x="2" y="2" width="16" height="16" rx="0" fill="${DATA_COLORS.ink}" stroke="${DATA_COLORS.paperRaised}" stroke-width="2" />
              <circle cx="10" cy="10" r="3" fill="${DATA_COLORS.paperRaised}" />
            </svg>
          </div>
        `,
      });

      const exMarker = L.marker([c.lat, c.lng], {
        icon: existingIcon,
        keyboard: false,
        zIndexOffset: -1000,
        bubblingMouseEvents: true,
      });

      exMarker.on("add", () => {
        const el = exMarker.getElement();
        if (el) el.removeAttribute("tabindex");
      });

      const sumberLink = c.sumber_url
        ? `<a href="${c.sumber_url}" target="_blank" rel="noopener noreferrer" style="color:${DATA_COLORS.accentInk};text-decoration:underline;">${c.sumber}</a>`
        : c.sumber;

      exMarker.bindPopup(`
        <div style="min-width:205px;font-size:12px;color:${DATA_COLORS.ink};">
          <div style="display:flex;align-items:center;gap:6px;margin-bottom:4px;">
            <span style="display:inline-block;width:10px;height:10px;background:${DATA_COLORS.ink};"></span>
            <strong style="font-size:12px;">${c.nama}</strong>
          </div>
          <div style="color:${DATA_COLORS.muted};font-size:11px;margin-bottom:6px;">${c.catatan}</div>
          <div style="border-top:1px solid ${DATA_COLORS.line};padding-top:4px;font-size:11px;">Jenis: <strong>${c.jenis}</strong></div>
          <div style="border-top:1px solid ${DATA_COLORS.line};margin-top:4px;padding-top:4px;font-size:10px;color:${DATA_COLORS.muted};line-height:1.5;">
            <div>Keberadaan: <strong>${c.keberadaan}</strong></div>
            <div>Koordinat: <strong>${c.koordinat_status}</strong></div>
            <div>Operasional: <strong>${c.operasional}</strong></div>
            <div style="margin-top:2px;">Sumber: ${sumberLink}</div>
          </div>
        </div>
      `);

      exMarker.addTo(group);
    });

    // 2b) Real reference landmarks (campuses, gates, halte) for spatial context
    referensiRiilData.forEach((r) => {
      const refIcon = L.divIcon({
        className: "dss-gis-marker",
        iconSize: [16, 16],
        iconAnchor: [8, 8],
        popupAnchor: [0, -8],
        html: `
          <div style="width:16px;height:16px;display:flex;align-items:center;justify-content:center;" title="${r.nama}">
            <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
              <rect x="2.5" y="2.5" width="9" height="9" transform="rotate(45 7 7)" fill="${DATA_COLORS.muted}" stroke="${DATA_COLORS.paperRaised}" stroke-width="1.5" />
            </svg>
          </div>
        `,
      });

      const refMarker = L.marker([r.lat, r.lng], {
        icon: refIcon,
        keyboard: false,
        zIndexOffset: -1000,
        bubblingMouseEvents: true,
      });

      refMarker.on("add", () => {
        const el = refMarker.getElement();
        if (el) el.removeAttribute("tabindex");
      });

      refMarker.bindPopup(`
        <div style="min-width:170px;font-size:12px;color:${DATA_COLORS.ink};">
          <strong style="font-size:12px;">${r.nama}</strong>
          <div style="color:${DATA_COLORS.muted};font-size:11px;margin:2px 0 6px;">${r.jenis}</div>
          <div style="border-top:1px solid ${DATA_COLORS.line};padding-top:4px;font-size:10px;color:${DATA_COLORS.muted};">
            Referensi riil · ${r.sumber}
          </div>
        </div>
      `);

      refMarker.addTo(group);
    });

    // Penanda kandidat bertahan saat pilihan berubah, termasuk ketika sedang difokuskan.
    dataset.alternatives.forEach((alt, idx) => {
      if (alt.lat === null || alt.lng === null) return;
      if (!Number.isFinite(alt.lat) || !Number.isFinite(alt.lng)) return;
      const rank = result.topsis.rankings[idx];
      const cc = result.topsis.CC[idx];
      const value = dataset.values[alt.id];
      const c9 = value?.c9 ?? 3;
      const gap = value?.kriteria?.C7 ?? 200;
      const cost = value?.biaya_rp ?? 0;
      const item = result.allocation.items.find((entry) => entry.alternatif_id === alt.id);
      const color = getNodeColor(alt.id);

      if (showBuffer) {
        L.circle([alt.lat, alt.lng], {
          radius: 75,
          color,
          weight: 1.4,
          fillColor: color,
          fillOpacity: 0.12,
          interactive: false,
        }).addTo(group);
      }

      const icon = L.divIcon({
        className: "dss-gis-marker candidate-marker",
        iconSize: [44, 44],
        iconAnchor: [22, 22],
        popupAnchor: [0, -22],
        html: `
          <svg width="44" height="44" viewBox="0 0 44 44" class="candidate-pin" aria-hidden="true">
            <line x1="22" y1="22" x2="22" y2="22" stroke="${DATA_COLORS.ink}" stroke-width="1.5"/>
            <circle class="candidate-selection-ring" cx="22" cy="22" r="19" fill="none" stroke="${color}" stroke-width="2" stroke-dasharray="4 2"/>
            <circle cx="22" cy="22" r="14.5" fill="${color}" stroke="${DATA_COLORS.paperRaised}" stroke-width="2.5"/>
            <text x="22" y="26" text-anchor="middle" fill="${DATA_COLORS.paperRaised}" font-size="13" font-weight="800">${rank}</text>
          </svg>`,
      });
      const name = alt.id + " · " + alt.nama_segmen;
      const marker = L.marker([alt.lat, alt.lng], { icon, title: name, alt: name, keyboard: true });
      const popup = document.createElement("div");
      popup.className = "candidate-popup";
      const heading = document.createElement("strong");
      heading.textContent = name;
      const info = document.createElement("p");
      info.textContent = `Peringkat ${rank} · CC ${fmt(cc)} · ${formatPhase(item?.fase ?? null)}`;
      const technical = document.createElement("p");
      technical.textContent = `Kesiapan C9 ${c9Status(c9)} · Jarak CCTV ${gap} m · ${formatMillions(cost)}`;
      popup.append(heading, info, technical);

      marker.on("click", () => activateMarker(alt.id, marker.getLatLng()));
      marker.bindTooltip(popup, { className: "candidate-tooltip", direction: "top", offset: L.point(0, -14) });
      marker.on("add", () => {
        const element = marker.getElement();
        element?.setAttribute("aria-label", name);
        element?.addEventListener("keydown", (event) => {
          if (event.key !== " " && event.key !== "Enter") return;
          event.preventDefault();
          event.stopPropagation();
          if (!event.repeat) activateMarker(alt.id, marker.getLatLng());
        });
        element?.addEventListener("keypress", (event) => {
          if (event.key === "Enter") event.stopPropagation();
        });
      });
      marker.addTo(group);
      candidates.current.set(alt.id, { marker, rank });
    });

    function separateCandidates() {
      if (!map) return;
      const occupied: L.Point[] = [];
      const size = map.getSize();
      const margin = 26;
      const clampOffset = (point: L.Point, offset: L.Point) => {
        const target = point.add(offset);
        const x = Math.min(Math.max(target.x, margin), Math.max(margin, size.x - margin));
        const y = Math.min(Math.max(target.y, margin), Math.max(margin, size.y - margin));
        return L.point(x - point.x, y - point.y);
      };
      const ranked = [...candidates.current.values()].sort((a, b) => a.rank - b.rank);
      for (const { marker } of ranked) {
        const element = marker.getElement();
        if (!element) continue;
        const point = map.latLngToLayerPoint(marker.getLatLng());
        let offset = L.point(0, 0);
        const free = (position: L.Point) => occupied.every((other) => position.distanceTo(other) >= 42);
        if (!free(point)) {
          for (let step = 0; step < 16; step += 1) {
            const angle = (step % 8) * Math.PI / 4;
            const radius = Math.min(84, (Math.floor(step / 8) + 1) * 42);
            const trial = clampOffset(point, L.point(Math.round(Math.cos(angle) * radius), Math.round(Math.sin(angle) * radius)));
            if (free(point.add(trial))) {
              offset = trial;
              break;
            }
          }
        }
        offset = clampOffset(point, offset);
        occupied.push(point.add(offset));
        element.style.setProperty("--pin-x", `${offset.x}px`);
        element.style.setProperty("--pin-y", `${offset.y}px`);
        const line = element.querySelector(".candidate-pin line");
        line?.setAttribute("x2", String(22 - offset.x));
        line?.setAttribute("y2", String(22 - offset.y));
      }
    }

    separateCandidates();
    map.on("zoomend", separateCandidates);

    // 4) Pin draf segmen baru (hasil klik peta)
    if (draftLatLng) {
      L.circleMarker(draftLatLng, {
        radius: 7,
        color: DATA_COLORS.ink,
        weight: 2,
        fillColor: DATA_COLORS.accentInk,
        fillOpacity: 0.9,
        interactive: false,
      }).addTo(group);
    }
    return () => { map.off("zoomend", separateCandidates); };
  }, [dataset, result, showBuffer, getNodeColor, draftLatLng]);

  useEffect(() => {
    for (const [id, { marker, rank }] of candidates.current) {
      const selected = id === selectedAltId;
      marker.getElement()?.setAttribute("aria-pressed", String(selected));
      const order = (dataset.alternatives.length - rank + 1) * 64;
      marker.setZIndexOffset(selected ? order + 1000 : order);
    }
  }, [selectedAltId, dataset, result, showBuffer, getNodeColor, draftLatLng]);

  useEffect(() => {
    revealSelection();
  }, [selectedAltId]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    requestAnimationFrame(() => map.invalidateSize({ pan: false }));
  }, [pickMode, dataset.alternatives.length]);

  return (
      <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={handleRecenter}
            disabled={!hasValidCoordinates}
            aria-describedby="recenter-hint"
            title={hasValidCoordinates
              ? "Arahkan kamera ke lokasi terpilih atau seluruh kandidat"
              : "Belum ada kandidat dengan koordinat valid"}
          >
            <svg viewBox="0 0 20 20" className="mr-1.5 h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
              <circle cx="10" cy="10" r="3.2" />
              <path d="M10 1.8v3M10 15.2v3M1.8 10h3M15.2 10h3" strokeLinecap="round" />
            </svg>
            Pusatkan kembali
          </button>
        </div>
        {pickMode && (
          <span className="text-[11px] font-medium text-primary">
            Mode pilih lokasi aktif — klik peta
          </span>
        )}
      </div>
      <p id="recenter-hint" className={hasValidCoordinates ? "sr-only" : "text-sm text-ink-soft"}>
        {hasValidCoordinates
          ? "Memusatkan ke titik terpilih, atau menampilkan seluruh kandidat bila belum ada pilihan."
          : "Pusatkan kembali nonaktif karena belum ada kandidat dengan koordinat valid."}
      </p>

      {/* Kanvas peta */}
      <div
        className={`relative w-full overflow-hidden border border-line ${
          basemap === "minimalis" ? "dss-map-muted" : ""
        }`}
      >
        <div
          ref={mapContainerRef}
          className={`h-[320px] w-full sm:h-[380px] lg:h-[560px] ${pickMode ? "cursor-crosshair" : ""}`}
          role="region"
          aria-label="Peta GIS Interaktif Prioritas CCTV Jatinangor"
        />

        {pickMode && (
          <div className="pointer-events-none absolute bottom-3 left-3 right-3 z-20 border border-line bg-ink px-4 py-2 text-[11px] font-medium text-ground sm:right-auto">
            Klik peta untuk menaruh koordinat segmen baru.
          </div>
        )}

      </div>
      {tileUnavailable && basemap !== "offline" && (
        <div className="flex flex-wrap items-center gap-2 border border-line bg-sunken p-2.5" role="status">
          <p className="text-sm text-ink-soft">
            Peta dasar OSM gagal dimuat. Titik dan peringkat tetap berfungsi.
          </p>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => setTileRetry((value) => value + 1)}>
            Coba lagi
          </button>
          <button type="button" className="btn btn-quiet btn-sm" onClick={onOpenSchematic}>Buka peta skematik</button>
        </div>
      )}

      <details className="map-options">
        <summary>Lapisan peta</summary>
        <div className="flex flex-wrap gap-2 py-2">
          {([
            ["minimalis", "OSM DSS"],
            ["osm", "OSM Warna"],
            ["offline", "Grid"],
          ] as const).map(([value, label]) => (
            <button key={value} type="button" onClick={() => setBasemap(value)} aria-pressed={basemap === value}
              className={`map-btn ${basemap === value ? "is-active" : ""}`}>{label}</button>
          ))}
          <button type="button" aria-pressed={showBuffer} onClick={() => setShowBuffer((previous) => !previous)}
            className={`map-btn ${showBuffer ? "is-active" : ""}`}>Buffer 75 m</button>
          <button type="button" className="map-btn" onClick={handleFocusCampus}>Kampus</button>
          <button type="button" className="map-btn" onClick={handleResetBounds}>Koridor</button>
        </div>
      </details>

      <MapLegend gis buffer={showBuffer} />

      <div className="border-t border-line pt-2">
        <p className="text-[11px] font-medium text-ink-soft">Cari titik di peta</p>
        <div className="mt-1.5 flex flex-wrap gap-1.5">
          {dataset.alternatives.map((alt) => (
            <button key={alt.id} type="button" className={`map-btn ${alt.id === selectedAltId ? "is-active" : ""}`}
              aria-pressed={alt.id === selectedAltId} onClick={() => onSelect(alt.id)}>
              {alt.id} · {alt.nama_segmen}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
