import { hintFromGeoapify } from '../../../lib/place-hint';
// Explicit user action only; no public Nominatim endpoint, no bulk lookups.
// Rate limit and cache are per process; add shared rate limiting/auth for public deployment.
const cache = new Map<string, {
  expires: number;
  value: ReturnType<typeof hintFromGeoapify>;
}>();
let last = 0;
export async function POST(req: Request) {
  const key = process.env.GEOAPIFY_API_KEY;
  if (!key)
    return Response.json({ message: 'Pencarian alamat lengkap belum dikonfigurasi. Gunakan saran label peta atau isi manual.' }, { status: 503 });
  let body: unknown;
  try {
    body = await req.json();
  }
  catch {
    return Response.json({ message: 'Input tidak valid.' }, { status: 400 });
  }
  if (!body || typeof body !== 'object' || !('lat' in body) || !('lng' in body) || typeof body.lat !== 'number' || typeof body.lng !== 'number' || !Number.isFinite(body.lat) || !Number.isFinite(body.lng) || Math.abs(body.lat) > 85 || Math.abs(body.lng) > 180)
    return Response.json({ message: 'Koordinat tidak valid.' }, { status: 400 });
  const id = `${body.lat.toFixed(6)},${body.lng.toFixed(6)}`, now = Date.now(), hit = cache.get(id);
  if (hit && hit.expires > now)
    return hit.value ? Response.json(hit.value) : Response.json({ message: 'Alamat tidak ditemukan.' }, { status: 404 });
  if (now - last < 1000)
    return Response.json({ message: 'Tunggu sebentar sebelum mencari lagi.' }, { status: 429 });
  last = now;
  const url = new URL('https://api.geoapify.com/v1/geocode/reverse');
  url.search = new URLSearchParams({
    lat: String(body.lat),
    lon: String(body.lng),
    format: 'json',
    lang: 'id',
    limit: '1',
    apiKey: key
  }).toString();
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(8000), cache: 'no-store' });
    if (!response.ok)
      throw new Error('provider');
    const value = hintFromGeoapify(await response.json());
    if (cache.size >= 256)
      cache.delete(cache.keys().next().value!);
    cache.set(id, { expires: now + 86400000, value });
    return value ? Response.json(value) : Response.json({ message: 'Alamat tidak ditemukan.' }, { status: 404 });
  }
  catch {
    return Response.json({ message: 'Layanan alamat belum dapat diakses. Isi manual.' }, { status: 502 });
  }
}
