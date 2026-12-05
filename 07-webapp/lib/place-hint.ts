export type PlaceHint = {
  name: string;
  address: string;
  source: 'map' | 'geoapify';
};
type FeatureHint = {
  sourceLayer?: string;
  geometry?: {
    type: string;
  };
  properties?: Record<string, unknown>;
};
const str = (v: unknown) => typeof v === 'string' ? v.trim().slice(0, 300) : '';
// Only use actual named road geometry or place features near the selected point, not invented street names.
export function hintFromFeatures(features: FeatureHint[]): PlaceHint | null {
  const names = (f: FeatureHint) => str(f.properties?.['name:id']) || str(f.properties?.name) || str(f.properties?.['name:latin']);
  const road = features.find(f => f.sourceLayer === 'transportation' && ['LineString', 'MultiLineString'].includes(f.geometry?.type ?? '') && names(f)) ?? features.find(f => f.sourceLayer === 'transportation_name' && names(f));
  const place = features.find(f => f.sourceLayer === 'place' && names(f));
  const name = road ? names(road) : place ? names(place) : '';
  return name ? { name, address: place ? names(place) : '', source: 'map' } : null;
}
export function hintFromGeoapify(payload: unknown): PlaceHint | null {
  if (!payload || typeof payload !== 'object' || !('results' in payload) || !Array.isArray(payload.results))
    return null;
  const r = payload.results[0];
  if (!r || typeof r !== 'object')
    return null;
  const name = str(r.street) || str(r.name) || str(r.address_line1) || str(r.suburb) || str(r.village);
  const address = str(r.formatted) || [r.suburb, r.village, r.city, r.county, r.state].map(str).filter(Boolean).join(', ');
  return name || address ? { name, address, source: 'geoapify' } : null;
}
