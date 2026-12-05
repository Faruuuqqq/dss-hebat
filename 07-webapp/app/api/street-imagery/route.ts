import { parseMapillary, searchRadius, type Photo } from '../../../lib/imagery';
// User-initiated search; server-side credentials. Process-local throttling for prototype only.
const cache = new Map<string, {
  expires: number;
  photos: Photo[];
}>();
let last = 0;
export async function POST(req: Request) {
  const token = process.env.MAPILLARY_ACCESS_TOKEN;
  if (!token)
    return Response.json({ message: 'Mapillary belum dikonfigurasi. Tambahkan access token atau unggah foto sendiri.' }, { status: 503 });
  let b: unknown;
  try {
    b = await req.json();
  }
  catch {
    return Response.json({ message: 'Input tidak valid.' }, { status: 400 });
  }
  if (!b || typeof b !== 'object' || !('lat' in b) || !('lng' in b) || typeof b.lat !== 'number' || typeof b.lng !== 'number' || !Number.isFinite(b.lat) || !Number.isFinite(b.lng) || Math.abs(b.lat) > 85 || Math.abs(b.lng) > 180)
    return Response.json({ message: 'Koordinat tidak valid.' }, { status: 400 });
  const { lat, lng } = b;
  const id = `${lat},${lng}`, now = Date.now(), hit = cache.get(id);
  if (hit && hit.expires > now)
    return Response.json({ photos: hit.photos });
  if (now - last < 1000)
    return Response.json({ message: 'Coba lagi sebentar.' }, { status: 429 });
  last = now;
  const dy = searchRadius / 111000, dx = dy / Math.cos(lat * Math.PI / 180);
  const url = new URL('https://graph.mapillary.com/images');
  url.search = new URLSearchParams({
    access_token: token,
    bbox: [lng - dx, lat - dy, lng + dx, lat + dy].join(','),
    fields: 'id,computed_geometry,geometry,captured_at,creator,thumb_256_url,thumb_1024_url',
    limit: '100'
  }).toString();
  try {
    const r = await fetch(url, { cache: 'no-store', signal: AbortSignal.timeout(10000) });
    if (!r.ok)
      throw new Error('provider');
    const photos = parseMapillary(await r.json(), { lat, lng });
    if (cache.size >= 100)
      cache.delete(cache.keys().next().value!);
    cache.set(id, { expires: now + 300000, photos });
    return Response.json({ photos });
  }
  catch {
    return Response.json({ message: 'Mapillary tidak dapat diakses. Coba lagi atau unggah foto manual.' }, { status: 502 });
  }
}
