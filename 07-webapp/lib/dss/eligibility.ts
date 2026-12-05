import type { Candidate } from './types';
/** C9, technical readiness and positive integer cost are planning constraints, not TOPSIS criteria. */
export function eligibility(a: Candidate, min: number) {
  if (a.c9 == null || !Number.isInteger(a.c9) || a.c9 < 1 || a.c9 > 5)
    return 'C9 belum valid';
  if (a.c9 < min)
    return 'Kesiapan belum memenuhi ambang';
  if (a.technical !== 'ready' && a.technical !== 'assumed')
    return 'Prasyarat teknis belum dikonfirmasi';
  if (a.cost == null || !Number.isSafeInteger(a.cost) || a.cost <= 0)
    return 'RAB belum valid';
  return null;
}
