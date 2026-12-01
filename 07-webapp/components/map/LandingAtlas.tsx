"use client";

import { useEffect, useMemo, useRef } from "react";
import type { Alternative } from "../../lib/engine/types";
import { projectLatLngTo2D } from "../../lib/map-projection";
import roads from "../../data/jalan.sim.json";

const WIDTH = 660;
const HEIGHT = 380;
const project = (lat: number, lng: number) => projectLatLngTo2D(lat, lng, WIDTH, HEIGHT, 54);

type AtlasPoint = { alternative: Alternative; rank: number };

export function LandingAtlas({ points, phaseIds, selectedId, onSelect }: {
  points: AtlasPoint[];
  phaseIds: ReadonlySet<string>;
  selectedId?: string;
  onSelect: (id: string) => void;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);

  const markers = useMemo(() => {
    const placed: { x: number; y: number }[] = [];
    return points.flatMap(({ alternative, rank }) => {
      if (alternative.lat === null || alternative.lng === null) return [];
      const [mapX, mapY] = project(alternative.lat, alternative.lng);
      if (mapX < 0 || mapX > WIDTH || mapY < 0 || mapY > HEIGHT) return [];
      let x = Math.min(WIDTH - 30, Math.max(30, mapX));
      let y = Math.min(HEIGHT - 44, Math.max(44, mapY));
      if (placed.some((point) => Math.hypot(point.x - x, point.y - y) < 66)) {
        for (let step = 0; step < 16; step += 1) {
          const angle = (step % 8) * Math.PI / 4;
          const radius = 68 + Math.floor(step / 8) * 36;
          const nearby = { x: x + Math.cos(angle) * radius, y: y + Math.sin(angle) * radius };
          if (nearby.x < 30 || nearby.x > WIDTH - 30 || nearby.y < 44 || nearby.y > HEIGHT - 44) continue;
          if (placed.every((point) => Math.hypot(point.x - nearby.x, point.y - nearby.y) >= 66)) {
            x = nearby.x;
            y = nearby.y;
            break;
          }
        }
      }
      placed.push({ x, y });
      return [{ alternative, rank, mapX, mapY, x, y }];
    });
  }, [points]);

  useEffect(() => {
    const element = canvas.current;
    const ctx = element?.getContext("2d");
    if (!element || !ctx) return;

    const computed = getComputedStyle(element);
    const ink = (token: string) => computed.getPropertyValue(token).trim();
    ctx.setTransform(2, 0, 0, 2, 0, 0);
    ctx.clearRect(0, 0, WIDTH, HEIGHT);

    ctx.strokeStyle = ink("--atlas-grid");
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 30; x < WIDTH; x += 50) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, HEIGHT);
    }
    for (let y = 30; y < HEIGHT; y += 50) {
      ctx.moveTo(0, y);
      ctx.lineTo(WIDTH, y);
    }
    ctx.stroke();

    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    for (const [index, road] of roads.entries()) {
      ctx.beginPath();
      road.coords.forEach(([lat, lng], vertex) => {
        const [x, y] = project(lat, lng);
        if (vertex === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.strokeStyle = ink("--atlas-road-bed");
      ctx.lineWidth = index === 0 ? 14 : 8;
      ctx.stroke();
      ctx.strokeStyle = ink(index === 0 ? "--atlas-main-road" : "--atlas-road");
      ctx.lineWidth = index === 0 ? 2.5 : 1.5;
      ctx.stroke();
    }

    for (const { alternative, mapX, mapY, x, y } of markers) {
      ctx.strokeStyle = ink(phaseIds.has(alternative.id) ? "--atlas-active" : "--atlas-road");
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(mapX, mapY);
      ctx.lineTo(x, y);
      ctx.stroke();
    }
  }, [markers, phaseIds]);

  return (
    <div className="landing-atlas">
      <canvas ref={canvas} width={WIDTH * 2} height={HEIGHT * 2} aria-hidden="true" />
      <span className="landing-atlas-road">Jl. Raya Jatinangor</span>
      <div className="landing-atlas-caption">
        <span>Peta skematik Jatinangor</span>
        <span className="landing-atlas-legend" aria-hidden="true">
          <span><i className="is-phase" />Fase aktif</span>
          <span><i className="is-selected" />Terpilih</span>
          <span>1–5 Urutan urgensi</span>
        </span>
      </div>
      <span className="landing-atlas-north" aria-hidden="true">↑ U</span>
      {markers.map(({ alternative, rank, x, y }) => (
        <button
          key={alternative.id}
          type="button"
          className="landing-pin"
          aria-label={`${alternative.nama_segmen}, peringkat ${rank}`}
          aria-pressed={alternative.id === selectedId}
          data-in-phase={phaseIds.has(alternative.id)}
          onClick={() => onSelect(alternative.id)}
          style={{ left: `${x / WIDTH * 100}%`, top: `${y / HEIGHT * 100}%` }}
        >{rank}</button>
      ))}
    </div>
  );
}
