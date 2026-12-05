import type { Candidate } from '../dss/types';
export function geojson(rows: Candidate[], ranks: Record<string, number> = {}, selected: string[] = []) {
  return {
    type: 'FeatureCollection', features: rows.filter(a => a.lat !== null && a.lng !== null).map(a => ({
      type: 'Feature',
      geometry: { type: 'Point', coordinates: [a.lng, a.lat] },
      properties: {
        id: a.id,
        name: a.name,
        group: a.group,
        rank: ranks[a.id] ?? null,
        selected: selected.includes(a.id)
      }
    }))
  };
}
