/** Exact per-phase knapsack with sparse Pareto frontier; optional priority-first greedy. */
export type Choice = {
  id: string;
  score: number;
  cost: number;
};
// Exact sparse Pareto-frontier 0/1 knapsack, with explicit complexity guard.
export function optimize(items: Choice[], budget: number, strategy: 'optimal' | 'greedy' = 'optimal') {
  if (!Number.isSafeInteger(budget) || budget < 0 || items.some(x => !Number.isSafeInteger(x.cost) || x.cost <= 0 || !Number.isFinite(x.score) || x.score < 0 || x.score > 1) || new Set(items.map(x => x.id)).size !== items.length)
    throw new Error('Input optimasi tidak valid');
  const order = items.slice().sort((a, b) => b.score - a.score || a.cost - b.cost || a.id.localeCompare(b.id));
  type State = {
    ids: string[];
    cost: number;
    score: number;
  };
  const empty: State = { ids: [], cost: 0, score: 0 };
  if (strategy === 'greedy')
    return order.reduce((r, x) => r.cost + x.cost <= budget && x.score > 0 ? { ids: [...r.ids, x.id], cost: r.cost + x.cost, score: r.score + x.score } : r, empty);
  let frontier: State[] = [empty];
  for (const x of order) {
    const next = [...frontier, ...frontier.filter(r => r.cost <= budget - x.cost).map(r => ({ ids: [...r.ids, x.id], cost: r.cost + x.cost, score: r.score + x.score }))].sort((a, b) => a.cost - b.cost || b.score - a.score);
    let max = -Infinity;
    frontier = next.filter(r => {
      if (r.score <= max)
        return false;
      max = r.score;
      return true;
    });
    if (frontier.length > 100000)
      throw new Error('Ukuran optimasi melampaui batas; gunakan strategi prioritas atau solver server.');
  }
  return frontier[frontier.length - 1];
}
export function phasePlan(items: Choice[], budgets: number[], strategy: 'optimal' | 'greedy' = 'optimal') {
  let remaining = items.slice();
  const phases = budgets.map(budget => {
    const result = optimize(remaining, budget, strategy);
    remaining = remaining.filter(x => !result.ids.includes(x.id));
    return { ...result, budget };
  });
  return { phases, remaining };
}
import type { Scenario } from './types';
export function budgetSummary(s: Scenario) {
  const rows = s.locations.filter(l => s.selected.includes(l.id));
  const complete = rows.every(l => l.cost !== null);
  const total = rows.reduce((n, l) => n + (l.cost ?? 0), 0);
  return { rows, complete, total, remaining: complete && s.budget !== null ? s.budget - total : null };
}
