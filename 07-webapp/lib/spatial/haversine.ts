/** Great-circle distance in meters and spherical buffer ring. */
export function distanceMeters(a: {
  lat: number;
  lng: number;
}, b: {
  lat: number;
  lng: number;
}) {
  const rad = Math.PI / 180, dlat = (b.lat - a.lat) * rad, dlng = (b.lng - a.lng) * rad;
  const h = Math.sin(dlat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dlng / 2) ** 2;
  return 6371008.8 * 2 * Math.asin(Math.sqrt(Math.min(1, Math.max(0, h))));
}
export function bufferRing(lng: number, lat: number, radius: number) {
  const r = radius / 6371008.8, phi = lat * Math.PI / 180, lam = lng * Math.PI / 180;
  return Array.from({ length: 65 }, (_, i) => {
    const theta = i / 64 * 2 * Math.PI, p = Math.asin(Math.sin(phi) * Math.cos(r) + Math.cos(phi) * Math.sin(r) * Math.cos(theta)), l = lam + Math.atan2(Math.sin(theta) * Math.sin(r) * Math.cos(phi), Math.cos(r) - Math.sin(phi) * Math.sin(p));
    return [l * 180 / Math.PI, p * 180 / Math.PI];
  });
}
