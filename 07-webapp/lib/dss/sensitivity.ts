import type { Scenario } from './types';
import { topsis } from './topsis';
import { readiness } from './validation';
import { perturb } from './weights';
/** OAT: perturb one weight and compare rank signatures and winner sets. */
export function sensitivity(s: Scenario, deltas: number[] = [-.2, .2]) {
  const base = topsis(s), r = readiness(s);
  if (!base || !r.a || !base.discriminating)
    return null;
  const signature = (t: typeof base) => t.rows.map(x => `${x.id}:${x.rank}`).sort().join('|');
  const first = (t: typeof base) => t.rows.filter(x => x.rank === 1).map(x => x.id).sort().join('|');
  const cases = s.criteria.flatMap((c, i) => deltas.flatMap(delta => {
    const w = perturb(r.a!.weights, i, delta);
    const t = w ? topsis(s, w) : null;
    return t ? [{
      criterion: c.id,
      delta,
      rows: t.rows,
      firstStable: first(t) === first(base),
      orderStable: signature(t) === signature(base)
    }] : [];
  }));
  return {
    base,
    cases,
    firstStable: cases.filter(x => x.firstStable).length,
    orderStable: cases.filter(x => x.orderStable).length
  };
}
