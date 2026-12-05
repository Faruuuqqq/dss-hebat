import { distanceMeters } from './decision';
import type { Candidate } from './analysis';
export type Photo = {
  id: string;
  source: 'mapillary' | 'upload';
  url: string;
  author: string;
  license: string;
  capturedAt: string | null;
  sourceUrl?: string;
  distance?: number;
  lat?: number;
  lng?: number;
};
export const photoKey = (a: Candidate) => `${a.referenceId ? 'ref:' + a.referenceId : 'local:' + a.id}:${a.lat ?? ''}:${a.lng ?? ''}`;
export const searchRadius = 100;
const object = (x: unknown): x is Record<string, unknown> => !!x && typeof x === 'object' && !Array.isArray(x);
const str = (x: unknown) => typeof x === 'string' ? x.slice(0, 300) : '';
const https = (x: unknown) => typeof x === 'string' && /^https:\/\//i.test(x) ? x : '';
export function parseMapillary(input: unknown, origin: {
  lat: number;
  lng: number;
}): Photo[] {
  if (!object(input) || !Array.isArray(input.data))
    return [];
  const photos: Photo[] = [];
  for (const row of input.data) {
    if (!object(row))
      continue;
    const id = String(row.id ?? '');
    if (!/^\d+$/.test(id))
      continue;
    const g = row.computed_geometry ?? row.geometry;
    if (!object(g) || g.type !== 'Point' || !Array.isArray(g.coordinates))
      continue;
    const [lng, lat] = g.coordinates;
    if (typeof lng !== 'number' || typeof lat !== 'number' || !Number.isFinite(lng) || !Number.isFinite(lat) || Math.abs(lat) > 90 || Math.abs(lng) > 180)
      continue;
    const distance = distanceMeters(origin, { lat, lng });
    if (distance > searchRadius)
      continue;
    const author = object(row.creator) ? str(row.creator.username) : '';
    const t = typeof row.captured_at === 'number' ? new Date(row.captured_at) : typeof row.captured_at === 'string' ? new Date(row.captured_at) : null;
    photos.push({
      id: 'mapillary:' + id,
      source: 'mapillary',
      url: https(row.thumb_1024_url) || https(row.thumb_256_url),
      author: author || 'Kontributor Mapillary (nama tidak tersedia)',
      license: 'CC BY-SA 4.0',
      capturedAt: t && Number.isFinite(t.getTime()) ? t.toISOString() : null,
      sourceUrl: `https://www.mapillary.com/app/?pKey=${id}`,
      distance,
      lat,
      lng
    });
  }
  return [...new Map(photos.map(p => [p.id, p])).values()].sort((a, b) => a.distance! - b.distance!).slice(0, 8);
}
export function isPhoto(p: unknown): p is Photo {
  return object(p) && typeof p.id === 'string' && ['mapillary', 'upload'].includes(String(p.source)) && typeof p.url === 'string' && (p.source === 'mapillary' ? (p.url === '' || /^https:\/\//i.test(p.url)) : /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(p.url)) && typeof p.author === 'string' && typeof p.license === 'string' && (p.capturedAt === null || typeof p.capturedAt === 'string') && (p.sourceUrl === undefined || typeof p.sourceUrl === 'string' && /^https:\/\/www\.mapillary\.com\/app\/\?pKey=\d+$/.test(p.sourceUrl));
}
