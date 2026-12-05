import { readiness, topsis, scale, pairList, key, type Scenario, type Candidate } from './analysis';
import { eligibility } from './decision';
export const rabBasis = [{ name: 'IP camera outdoor', base: 1500000 }, { name: 'Tiang dan mounting', base: 1750000 }, { name: 'Jaringan dan kabel', base: 1000000 }, { name: 'Instalasi listrik', base: 750000 }, { name: 'Alokasi perekaman', base: 750000 }, { name: 'Jasa pemasangan', base: 750000 }, { name: 'Cadangan biaya', base: 500000 }] as const;
// Proportional allocation of a simulated total, not a vendor quote or measured bill of quantities.
export function rabBreakdown(total: number | null) {
  if (total === null || !Number.isSafeInteger(total) || total <= 0)
    return null;
  const base = 7000000;
  let remaining = total;
  return rabBasis.map((r, i) => {
    const amount = i === rabBasis.length - 1 ? remaining : Math.floor(total * (r.base / base));
    remaining -= amount;
    return { name: r.name, amount };
  });
}
export function hasMapPoint(a: Candidate): a is Candidate & {
  lat: number;
  lng: number;
} {
  return a.lat !== null && a.lng !== null && Number.isFinite(a.lat) && Number.isFinite(a.lng) && Math.abs(a.lat) <= 85 && Math.abs(a.lng) <= 180;
}
export function decisionReadiness(s: Scenario) {
  const r = readiness(s), t = topsis(s), pairs = pairList(s.criteria), pairCount = pairs.filter(([a, b]) => scale.includes(s.pairs[key(a.id, b.id)])).length;
  const values = s.locations.length * s.criteria.length, geo = s.locations.filter(hasMapPoint).length, eligible = s.locations.filter(a => !eligibility(a, s.minC9 ?? 3));
  const budget = s.budgets?.[0] ?? s.budget;
  const chosen = s.locations.filter(a => s.selected.includes(a.id));
  const total = chosen.reduce((sum, a) => sum + (a.cost ?? 0), 0);
  const selectedValid = !!t?.discriminating && budget !== null && Number.isSafeInteger(budget) && budget >= 0 && chosen.length > 0 && chosen.length === s.selected.length && new Set(s.selected).size === s.selected.length && chosen.every(a => !eligibility(a, s.minC9 ?? 3)) && total <= budget;
  return {
    r,
    t,
    geo,
    values,
    filled: values - r.missing.length,
    pairCount,
    pairTotal: pairs.length,
    eligible: eligible.length,
    budget,
    selectedValid,
    chosen: chosen.length,
    total
  };
}
