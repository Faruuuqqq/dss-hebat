'use client';
import { useEffect, useRef, useState } from 'react';
import { LocationPhoto, LocationProfile } from './imagery';
import { markerStyle, rankLegend } from '@/lib/phase36';
import { X, MapPin, Search, Maximize2 } from 'lucide-react';
import maplibregl from 'maplibre-gl';
import { eligibility, measureEvidence, type EvidencePoint } from '@/lib/decision';
import { hintFromFeatures, type PlaceHint } from '@/lib/place-hint';
import type { Candidate } from '@/lib/analysis';
type Point = {
  lat: number;
  lng: number;
};
type Props = {
  resultMode: boolean;
  masterMode: boolean;
  rows: Candidate[];
  activeIds: string[];
  recommended: string[];
  ranks: Record<string, number>;
  scores: Record<string, number>;
  minC9: number;
  onEdit: (id: string) => void;
  editableIds: string[];
  onMove: (id: string) => void;
  picking: boolean;
  onConfirmDraft: (hint: PlaceHint | null) => void;
  onCancelDraft: () => void;
  onInclude: (id: string) => void;
  draft: Point | null;
  onDraft: (p: Point) => void;
  cameras?: EvidencePoint[];
  pois?: EvidencePoint[];
};
const valid = (a: Point) => Number.isFinite(a.lat) && Number.isFinite(a.lng) && Math.abs(a.lat) <= 85 && Math.abs(a.lng) <= 180;
const styles = { light: process.env.NEXT_PUBLIC_MAP_STYLE_URL || 'https://tiles.openfreemap.org/styles/positron', street: 'https://tiles.openfreemap.org/styles/liberty' };
export default function MapView(props: Props) {
  const host = useRef<HTMLDivElement>(null), map = useRef<maplibregl.Map | null>(null), latest = useRef(props), markers = useRef<maplibregl.Marker[]>([]), draftMarker = useRef<maplibregl.Marker | null>(null);
  latest.current = props;
  const [status, setStatus] = useState('Memuat peta…'), [ready, setReady] = useState(false), [style, setStyle] = useState<'light' | 'street'>('light'), [selected, setSelected] = useState<string | null>(null), [detail, setDetail] = useState(false), [query, setQuery] = useState(''), [showCameras, setShowCameras] = useState(true), [showPois, setShowPois] = useState(true);
  const { rows, activeIds, recommended, ranks, draft, cameras, pois } = props;
  const points = rows.filter(a => a.lat !== null && a.lng !== null && valid({ lat: a.lat, lng: a.lng }));
  const signature = JSON.stringify(points.map(a => [a.lng, a.lat]));
  const matches = query.trim() ? points.filter(a => `${a.id} ${a.name} ${a.address}`.toLocaleLowerCase('id-ID').includes(query.trim().toLocaleLowerCase('id-ID'))).slice(0, 8) : [];
  function fit() {
    const m = map.current;
    if (!m || !points.length)
      return;
    const coords = points.map(a => [a.lng!, a.lat!] as [
      number,
      number
    ]);
    const b = new maplibregl.LngLatBounds(coords[0], coords[0]);
    coords.forEach(x => b.extend(x));
    m.fitBounds(b, { padding: 60, maxZoom: 16, duration: 0 });
  }
  const chosen = points.find(a => a.id === selected);
  const issue = chosen ? eligibility(chosen, props.minC9) : null;
  const money = (v: number | null) => v == null ? 'Belum tersedia' : new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(v);
  const ev = chosen ? measureEvidence({ lat: chosen.lat!, lng: chosen.lng! }, cameras ?? [], pois ?? []) : null;
  function openPopup(a: Candidate) {
    if (latest.current.picking) {
      latest.current.onDraft({ lat: a.lat!, lng: a.lng! });
      return;
    }
    setSelected(a.id);
    setDetail(false);
  }
  useEffect(() => {
    if (props.picking) {
      setSelected(null);
      setDetail(false);
    }
  }, [props.picking]);
  useEffect(() => {
    if (selected && !rows.some(a => a.id === selected)) {
      setSelected(null);
      setDetail(false);
    }
  }, [rows, selected]);
  useEffect(() => {
    if (!host.current)
      return;
    let m: maplibregl.Map;
    try {
      m = new maplibregl.Map({
        container: host.current,
        style: styles.light,
        center: [107.774, -6.934],
        zoom: 14,
        scrollZoom: false,
        maxPitch: 60,
        renderWorldCopies: false
      });
      map.current = m;
    }
    catch {
      setStatus('WebGL tidak tersedia. Gunakan tabel lokasi dan input koordinat.');
      return;
    }
    m.addControl(new maplibregl.NavigationControl(), 'top-left');
    m.addControl(new maplibregl.ScaleControl({ unit: 'metric' }), 'bottom-left');
    m.on('load', () => {
      setReady(true);
      setStatus('');
    });
    m.on('error', () => setStatus('Sebagian peta gagal dimuat. Periksa koneksi atau penyedia basemap.'));
    m.on('click', e => {
      if (latest.current.picking)
        latest.current.onDraft({ lat: e.lngLat.lat, lng: e.lngLat.lng });
      else
        setSelected(null);
    });
    const ro = new ResizeObserver(() => m.resize());
    ro.observe(host.current);
    return () => {
      ro.disconnect();
      markers.current.forEach(x => x.remove());
      draftMarker.current?.remove();
      m.remove();
      map.current = null;
    };
  }, []);
  useEffect(() => {
    if (!ready || !map.current)
      return;
    const m = map.current;
    markers.current.forEach(x => x.remove());
    markers.current = points.map(a => {
      const el = document.createElement('button');
      el.type = 'button';
      el.className = 'osm-marker' + (a.id === selected ? ' marker-selected32' : '');
      const v = markerStyle(a.id, ranks[a.id], props.resultMode, activeIds.includes(a.id));
      el.style.background = v.color;
      el.style.color = v.textColor;
      el.classList.toggle('rank-top36', v.top);
      el.textContent = v.label;
      el.setAttribute('aria-label', `${a.id} ${a.name}${ranks[a.id] ? ` peringkat ${ranks[a.id]}` : ''}`);
      el.addEventListener('click', e => {
        e.stopPropagation();
        openPopup(a);
      });
      return new maplibregl.Marker({ element: el }).setLngLat([a.lng!, a.lat!]).addTo(m);
    });
    return () => {
      markers.current.forEach(x => x.remove());
      markers.current = [];
    };
  }, [ready, rows, activeIds, recommended, ranks, selected, props.resultMode, props.minC9]);
  useEffect(() => {
    if (!ready || !map.current)
      return;
    const p = JSON.parse(signature) as [
      number,
      number
    ][];
    if (p.length) {
      const b = new maplibregl.LngLatBounds(p[0], p[0]);
      p.forEach(x => b.extend(x));
      map.current.fitBounds(b, { padding: 55, maxZoom: 17, duration: 0 });
    }
  }, [ready, signature]);
  useEffect(() => {
    if (!ready || !map.current)
      return;
    if (!draft || !valid(draft)) {
      draftMarker.current?.remove();
      draftMarker.current = null;
      return;
    }
    if (!draftMarker.current) {
      const m = new maplibregl.Marker({ draggable: true, color: '#0b1220' }).setLngLat([draft.lng, draft.lat]).addTo(map.current);
      m.on('dragend', () => {
        const p = m.getLngLat();
        latest.current.onDraft({ lat: p.lat, lng: p.lng });
      });
      draftMarker.current = m;
    }
    else
      draftMarker.current.setLngLat([draft.lng, draft.lat]);
  }, [ready, draft]);
  useEffect(() => {
    const m = map.current;
    if (!ready || !m)
      return;
    const layers = [{ id: 'evidence-cameras', points: showCameras ? (cameras ?? []) : [], color: '#0B1220' }, { id: 'evidence-pois', points: showPois ? (pois ?? []) : [], color: '#B66D16' }];
    function sync() {
      if (!m || !m.isStyleLoaded())
        return;
      for (const l of layers) {
        const data = {
          type: 'FeatureCollection' as const, features: l.points.map(p => ({
            type: 'Feature' as const,
            properties: { id: p.id },
            geometry: { type: 'Point' as const, coordinates: [p.lng, p.lat] }
          }))
        };
        const src = m.getSource(l.id) as maplibregl.GeoJSONSource | undefined;
        if (src)
          src.setData(data);
        else {
          m.addSource(l.id, { type: 'geojson', data });
          m.addLayer({
            id: l.id,
            type: 'circle',
            source: l.id,
            paint: {
              'circle-color': l.color,
              'circle-radius': 5,
              'circle-stroke-width': 1,
              'circle-stroke-color': '#fff'
            }
          });
        }
      }
    }
    sync();
    m.on('style.load', sync);
    return () => {
      m.off('style.load', sync);
    };
  }, [ready, cameras, pois, showCameras, showPois]);
  return <>
    <div className="map-tools33">
      <div className="map-search33">
        <label htmlFor="map-query33" className="map-search-label33">
          <Search size={17} />Cari kandidat</label>
        <input
          id="map-query33"
          type="search"
          placeholder="Kode, nama, atau desa"
          value={query}
          onChange={e => setQuery(e.target.value)}
          onKeyDown={e => {
            if (e.key === 'Escape')
              setQuery('');
          }}
          disabled={props.picking}
        />
        {query.trim() && <div className="map-search-results33">
          {matches.length ? matches.map(a => <button
            type="button"
            key={a.id}
            onClick={() => {
              openPopup(a);
              setQuery('');
              map.current?.easeTo({ center: [a.lng!, a.lat!], duration: 250 });
            }}
          >
            <strong>
              {a.id}
            </strong>
            <span>
              {a.name}
            </span>
            <MapPin size={15} />
          </button>) : <p>Tidak ada kandidat pada filter ini.</p>}
        </div>}
      </div>
      <div className="ws-filters map-options33">
        <label>Basemap <select value={style} onChange={e => {
          const v = e.target.value as keyof typeof styles;
          setStyle(v);
          map.current?.setStyle(styles[v]);
        }}>
          <option value="light">Positron · minimal</option>
          <option value="street">Liberty · jalan</option>
        </select>
        </label>
        <button className="ws-button ws-outline" onClick={() => map.current?.easeTo({ pitch: 0, bearing: 0, duration: 0 })}>Reset orientasi</button>
        <button
          className="ws-button ws-outline"
          disabled={!points.length || !ready}
          onClick={fit}
        >
          <Maximize2 size={15} />Lihat semua titik</button>
      </div>
    </div>
    {(!!cameras?.length || !!pois?.length) && <div className="map-layers33">
      {!!cameras?.length && <label>
        <input
          type="checkbox"
          checked={showCameras}
          onChange={e => setShowCameras(e.target.checked)}
        /> CCTV terpasang ({cameras?.length ?? 0})</label>}
      {!!pois?.length && <label>
        <input type="checkbox" checked={showPois} onChange={e => setShowPois(e.target.checked)} /> Fasilitas publik ({pois?.length ?? 0})</label>}
    </div>}
    <div className={`map-frame32 ${props.picking ? 'is-picking32' : ''}`}>
      <div className="osm-map" ref={host} />
      {props.picking && <div className="map-pick-actions32">
        <span>
          {draft ? 'Titik dipilih · geser pin untuk koreksi' : 'Klik peta untuk menentukan titik'}
        </span>
        <div className="ws-actions">
          <button className="ws-button ws-outline" onClick={props.onCancelDraft}>Batal</button>
          <button
            className="ws-button primary21"
            disabled={!draft}
            onClick={() => {
              let hint: PlaceHint | null = null;
              const m = map.current;
              if (m && draft) {
                try {
                  const p = m.project([draft.lng, draft.lat]);
                  hint = hintFromFeatures(m.queryRenderedFeatures([[p.x - 12, p.y - 12], [p.x + 12, p.y + 12]]));
                }
                catch { }
              }
              props.onConfirmDraft(hint);
            }}
          >Isi detail titik</button>
        </div>
      </div>}
      {chosen && !props.picking && <aside className="map-float32" aria-label={`Informasi ${chosen.id}`}>
        <div className="map-float-head32">
          <div>
            <p className="kicker">
              {chosen.id} · {chosen.group}
            </p>
            <h3>
              {chosen.name}
            </h3>
            <p>
              {chosen.address || 'Alamat belum tersedia'}
            </p>
          </div>
          <button
            type="button"
            className="ws-icon"
            aria-label="Tutup informasi lokasi"
            onClick={() => setSelected(null)}
          >
            <X size={20} />
          </button>
        </div>
        <LocationPhoto candidate={chosen} />
        <div className="popup-metrics31">
          {props.resultMode ? <>
            <div>
              <small>Skor preferensi</small>
              <strong>
                {props.scores[chosen.id]?.toFixed(4) ?? '—'}
              </strong>
            </div>
            <div>
              <small>Peringkat</small>
              <strong>
                {props.ranks[chosen.id] ?? '—'}
              </strong>
            </div>
          </> : <>
            <div>
              <small>Status kandidat</small>
              <strong className="map-status33">
                {activeIds.includes(chosen.id) ? 'Aktif' : 'Di luar skenario'}
              </strong>
            </div>
            <div>
              <small>Skor C9</small>
              <strong>
                {chosen.c9 ?? '—'}
              </strong>
            </div>
          </>}
        </div>
        <div className="map-float-facts32">
          <span className={issue ? 'status-warn31' : 'status-good31'}>
            {issue ?? (chosen.technical === 'assumed' ? 'Layak simulasi' : 'Layak (input)')}
          </span>
          <p>C9 {chosen.c9 ?? '—'} · {money(chosen.cost)}
          </p>
        </div>
        <div className="map-float-actions32">
          <button className="ws-button primary21" onClick={() => setDetail(true)}>Lihat detail</button>
          {props.editableIds.includes(chosen.id) && <button className="ws-button ws-outline" onClick={() => {
            setSelected(null);
            props.onEdit(chosen.id);
          }}>Edit master</button>}
          {props.editableIds.includes(chosen.id) && !activeIds.includes(chosen.id) && <button className="ws-button ws-outline include32" onClick={() => {
            props.onInclude(chosen.id);
            setSelected(null);
          }}>+ Masukkan ke skenario</button>}
        </div>
      </aside>}
    </div>
    <div className="legend31 map-legend33">
      {props.resultMode && Object.keys(ranks).length ? rankLegend(ranks).map(x => <span key={x.label}>
        <i style={{ background: x.color }} />
        {x.label}
      </span>) : <span>
        <i style={{ background: '#0062d3' }} />Kandidat aktif</span>}
      {points.some(a => !activeIds.includes(a.id)) && <span>
        <i style={{ background: '#697586' }} />Kandidat lainnya</span>}
      {showCameras && !!cameras?.length && <span>
        <i style={{ background: '#0B1220' }} />CCTV terpasang</span>}
      {showPois && !!pois?.length && <span>
        <i style={{ background: '#B66D16' }} />Fasilitas publik</span>}
    </div>
    {!points.length && <p className="ws-empty">Tidak ada titik berkoordinat untuk filter ini.</p>}
    {chosen && detail && <LocationProfile
      candidate={chosen}
      evidence={`Jarak lurus CCTV: ${ev?.nearestCamera == null ? '—' : ev.nearestCamera.toFixed(1) + ' m'} · POI 150 m: ${pois?.length ? ev?.poiCount : '—'}`}
      rank={props.ranks[chosen.id]}
      score={props.scores[chosen.id]}
      onClose={() => setDetail(false)}
      onMove={props.editableIds.includes(chosen.id) ? () => {
        setDetail(false);
        setSelected(null);
        props.onMove(chosen.id);
      } : undefined}
      onEdit={props.editableIds.includes(chosen.id) ? () => {
        setDetail(false);
        setSelected(null);
        props.onEdit(chosen.id);
      } : undefined}
    />}
    {status && <p role="status" className="ws-help">
      {status}
    </p>}
    <p className="ws-help">MapLibre / OpenFreeMap · © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap contributors</a>.</p>
    <details>
      <summary>Daftar titik (alternatif akses peta)</summary>
      {points.map(a => <button
        key={a.id}
        className="ws-button ws-outline"
        onClick={() => {
          openPopup(a);
          map.current?.easeTo({ center: [a.lng!, a.lat!], duration: 300 });
        }}
      >
        {a.id} · {a.name}
      </button>)}
    </details>
  </>;
}
