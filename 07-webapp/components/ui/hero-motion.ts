/** Conceptual traffic lanes in local GLB metres-like coordinates, NOT geographic data. */
export type Point = readonly [
  number,
  number
];
export type HeroMode = 'environment' | 'analysis' | 'planning';
export const HERO_MODES = [
  {
    id: 'environment',
    number: '01',
    label: 'Lingkungan',
    title: 'Kenali karakter lingkungan.',
    description: 'Permukiman, warung, mobilitas, dan jaringan jalan dalam satu perspektif.',
    camera: [29, 27, 34],
    target: [0, 1.1, 0],
    zoom: 1
  },
  {
    id: 'analysis',
    number: '02',
    label: 'Analisis',
    title: 'Baca prioritas secara spasial.',
    description: 'Tiga penanda ilustratif menjelaskan urutan prioritas, bukan hasil TOPSIS atau koordinat aktual.',
    camera: [12, 34, 39],
    target: [0, 1.0, .3],
    zoom: 1.06
  },
  {
    id: 'planning',
    number: '03',
    label: 'Perencanaan',
    title: 'Pertimbangkan lokasi pemasangan.',
    description: 'Dua simbol menunjukkan contoh rencana pemasangan, bukan kamera terpasang atau cakupan aktual.',
    camera: [36, 23, 26],
    target: [0, 1.4, .3],
    zoom: 1.05
  },
] as const;
export const CONCEPT_PINS = [
  { position: [-3.2, 4.7, -3.95], rank: 1, planned: true },
  { position: [4.75, 4.7, 3.95], rank: 2, planned: true },
  { position: [-6.2, 1.2, 4.0], rank: 3, planned: false },
] as const;
const east: Point[] = [[-17, -1.22], [17, -1.22]], west: Point[] = [[17, 1.26], [-17, 1.26]];
const eastMotor: Point[] = [[-17, -2.25], [17, -2.25]], westMotor: Point[] = [[17, 2.28], [-17, 2.28]];
function cubic(a: Point, b: Point, c: Point, d: Point): Point[] {
  return Array.from({ length: 33 }, (_, i) => {
    const t = i / 32, u = 1 - t;
    return [u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0], u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]];
  });
}
const turnWest: Point[] = [[.52, 13.5], [-1.1, 5.1], ...cubic([-1.1, 5.1], [-1.55, 2.0], [-3.6, 2.28], [-5.1, 2.28]).slice(1), [-17, 2.28]];
const turnEast: Point[] = [[-17, -2.25], [-2.5, -2.25], ...cubic([-2.5, -2.25], [1.5, -2.25], [1.2, 1.7], [2.0, 5.1]).slice(1), [3.7, 13.5]];
export type Route = {
  points: Point[];
  lengths: number[];
  total: number;
  speed: number;
};
export function routeFor(name: string): Route | undefined {
  let points: Point[] | undefined;
  let speed = 1.20;
  if (name.startsWith('traffic_east_'))
    points = east;
  else if (name.startsWith('traffic_west_'))
    points = west;
  else if (name === 'traffic_motor_0') {
    points = eastMotor;
    speed = 1.4;
  }
  else if (name === 'traffic_motor_1') {
    points = westMotor;
    speed = 1.4;
  }
  else if (name.startsWith('traffic_turnwest_')) {
    points = turnWest;
    speed = 1.0;
  }
  else if (name.startsWith('traffic_turneast_')) {
    points = turnEast;
    speed = 1.0;
  }
  if (!points)
    return;
  const lengths = [0];
  for (let i = 1; i < points.length; i++)
    lengths.push(lengths[i - 1] + Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]));
  return { points, lengths, total: lengths[lengths.length - 1], speed };
}
export function nearestDistance(route: Route, x: number, z: number) {
  let best = Infinity, offset = 0;
  for (let i = 1; i < route.points.length; i++) {
    const a = route.points[i - 1], b = route.points[i], dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz)));
    const distance = (x - a[0] - t * dx) ** 2 + (z - a[1] - t * dz) ** 2;
    if (distance < best) {
      best = distance;
      offset = route.lengths[i - 1] + t * (route.lengths[i] - route.lengths[i - 1]);
    }
  }
  return offset;
}
export function poseAt(route: Route, offset: number, seconds: number) {
  const d = ((offset + seconds * route.speed) % route.total + route.total) % route.total;
  let i = 1;
  while (i < route.lengths.length - 1 && d > route.lengths[i])
    i++;
  const a = route.points[i - 1], b = route.points[i], t = (d - route.lengths[i - 1]) / (route.lengths[i] - route.lengths[i - 1]), x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t;
  return { x, z, yaw: Math.atan2(b[0] - a[0], b[1] - a[1]), visible: Math.abs(x) <= 15.7 && z <= 12.15 };
}
