'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import maplibregl from 'maplibre-gl';
import { MapPin, ArrowUpRight } from 'lucide-react';
import { markerStyle, rankLegend } from '@/lib/phase36';
import type { Candidate } from '@/lib/analysis';
import { hasMapPoint } from '@/lib/planning-overview';
type Props = {
  locations: Candidate[];
  ranks: Record<string, number>;
  hasRanking: boolean;
};
export default function OverviewMap({ locations, ranks, hasRanking }: Props) {
  const host = useRef<HTMLDivElement>(null), [status, setStatus] = useState<'loading' | 'ready' | 'fallback'>('loading');
  const pts = locations.filter(hasMapPoint);
  const signature = JSON.stringify(pts.map(a => [a.id, a.lng, a.lat, ranks[a.id] ?? null]));
  useEffect(() => {
    if (!host.current)
      return;
    const points = JSON.parse(signature) as [
      string,
      number,
      number,
      number | null
    ][];
    setStatus('loading');
    if (!points.length) {
      setStatus('fallback');
      return;
    }
    let m: maplibregl.Map | undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let observer: ResizeObserver | undefined;
    let disposed = false;
    const markers: maplibregl.Marker[] = [];
    try {
      m = new maplibregl.Map({
        container: host.current,
        style: process.env.NEXT_PUBLIC_MAP_STYLE_URL || 'https://tiles.openfreemap.org/styles/positron',
        center: [points[0][1], points[0][2]],
        zoom: 14,
        interactive: false,
        attributionControl: false
      });
      m.addControl(new maplibregl.AttributionControl({ compact: false }), 'bottom-right');
      const instance = m;
      function fit() {
        const bounds = new maplibregl.LngLatBounds([points[0][1], points[0][2]], [points[0][1], points[0][2]]);
        points.forEach(p => bounds.extend([p[1], p[2]]));
        instance.fitBounds(bounds, { padding: 30, maxZoom: 15.5, duration: 0 });
      }
      instance.on('load', () => {
        if (disposed)
          return;
        fit();
        setStatus('ready');
        if (timer)
          clearTimeout(timer);
      });
      for (const [id, lng, lat, rank] of points) {
        const el = document.createElement('span');
        const v = markerStyle(id, rank ?? undefined, hasRanking, true);
        el.className = 'mini-marker350' + (v.top ? ' rank-top36' : '');
        el.style.background = v.color;
        el.style.color = v.textColor;
        el.textContent = v.label;
        el.setAttribute('aria-hidden', 'true');
        markers.push(new maplibregl.Marker({ element: el }).setLngLat([lng, lat]).addTo(instance));
      }
      timer = setTimeout(() => {
        if (!disposed)
          setStatus(x => x === 'loading' ? 'fallback' : x);
      }, 12000);
      observer = new ResizeObserver(() => {
        instance.resize();
        if (instance.loaded())
          fit();
      });
      observer.observe(host.current);
    }
    catch {
      setStatus('fallback');
    }
    return () => {
      disposed = true;
      if (timer)
        clearTimeout(timer);
      observer?.disconnect();
      markers.forEach(x => x.remove());
      m?.remove();
    };
  }, [signature, hasRanking]);
  return <>
    <div className="mini-map350">
      <div className="mini-map-canvas350" ref={host} aria-label="Peta ringkas kandidat aktif" />
      {status !== 'ready' && <div className="mini-map-state350">
        <MapPin size={28} />
        <strong>
          {!pts.length ? 'Belum ada koordinat' : status === 'loading' ? 'Memuat peta referensi…' : 'Basemap belum tersedia'}
        </strong>
        <p>
          {!pts.length ? 'Lengkapi koordinat di halaman Spasial.' : 'Buka peta lengkap untuk meninjau lokasi.'}
        </p>
      </div>}
    </div>
    <div className="mini-map-legend350">
      {hasRanking ? rankLegend(ranks).map(x => <span key={x.label}>
        <i style={{ background: x.color }} />
        {x.label}
      </span>) : <span>
        <i />Kandidat aktif ({pts.length}/{locations.length})</span>}
    </div>
    <div className="mini-map-footer350">
      <small>Koordinat referensi, bukan titik pemasangan terverifikasi.</small>
      <Link className="text-action" href={hasRanking ? '/peta#hasil' : '/peta'}>Buka peta <ArrowUpRight size={15} />
      </Link>
    </div>
    <details className="mini-map-list350">
      <summary>Daftar titik pada peta</summary>
      {pts.map(a => <p key={a.id}>
        {a.id} · {a.name}
        {ranks[a.id] ? ` · peringkat ${ranks[a.id]}` : ''}
      </p>)}
    </details>
  </>;
}
