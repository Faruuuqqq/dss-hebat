import { distanceMeters } from './haversine';
export type EvidencePoint = {
  id: string;
  name: string;
  lat: number;
  lng: number;
};
export function readPointEvidence(input: unknown): EvidencePoint[] {
  if (!input || typeof input !== 'object' || !('type' in input) || input.type !== 'FeatureCollection' || !('features' in input) || !Array.isArray(input.features) || input.features.length > 5000)
    throw new Error('Gunakan GeoJSON FeatureCollection maksimal 5.000 titik.');
  return input.features.map((f, i) => {
    const c = f?.geometry?.coordinates;
    if (f?.type !== 'Feature' || f.geometry?.type !== 'Point' || !Array.isArray(c) || c.length < 2 || typeof c[0] !== 'number' || typeof c[1] !== 'number' || !Number.isFinite(c[0]) || !Number.isFinite(c[1]) || Math.abs(c[0]) > 180 || Math.abs(c[1]) > 85)
      throw new Error(`Geometri titik ${i + 1} tidak valid.`);
    return {
      id: `p${i + 1}`,
      name: typeof f.properties?.name === 'string' ? f.properties.name.slice(0, 200) : `Titik ${i + 1}`,
      lng: c[0],
      lat: c[1]
    };
  });
}
export function measureEvidence(origin: {
  lat: number;
  lng: number;
}, cameras: EvidencePoint[], pois: EvidencePoint[], radius = 150) {
  return { nearestCamera: cameras.length ? Math.min(...cameras.map(p => distanceMeters(origin, p))) : null, poiCount: pois.filter(p => distanceMeters(origin, p) <= radius).length };
}
