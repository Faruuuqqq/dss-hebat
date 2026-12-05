import type { Scenario } from './types';
import { readiness } from './validation';
import { key } from './pairwise';
/** Classical TOPSIS. Preserve all intermediate matrices for Calculation Explorer. */
export function topsis(scenario: Scenario, override?: number[]) {
  // 0. Validate inputs and AHP consistency before ranking.
  const status = readiness(scenario);
  if (!status.ready || !status.a)
    return null;
  const { criteria, locations: alternatives } = scenario;
  const weights = override ?? status.a.weights;
  if (weights.length !== criteria.length || weights.some(weight => !Number.isFinite(weight) || weight < 0) || Math.abs(weights.reduce((sum, weight) => sum + weight, 0) - 1) > 1e-8)
    return null;
  // 1. Decision matrix x_ij: one row per alternative, one column per criterion.
  const decisionMatrix = alternatives.map(alternative => criteria.map(criterion => scenario.scores[key(alternative.id, criterion.id)] as number));
  // 2. Vector normalization: r_ij = x_ij / sqrt(sum_i x_ij^2).
  const denominators = criteria.map((_, column) => Math.hypot(...decisionMatrix.map(row => row[column])));
  const normalizedMatrix = decisionMatrix.map(row => row.map((entry, column) => denominators[column] === 0 ? 0 : entry / denominators[column]));
  // 3. Apply criterion weights: v_ij = w_j r_ij.
  const weightedMatrix = normalizedMatrix.map(row => row.map((entry, column) => entry * weights[column]));
  // 4. Positive and negative ideals; cost reverses benefit direction.
  const positiveIdeal = criteria.map((criterion, column) => (criterion.kind === 'benefit' ? Math.max : Math.min)(...weightedMatrix.map(row => row[column])));
  const negativeIdeal = criteria.map((criterion, column) => (criterion.kind === 'benefit' ? Math.min : Math.max)(...weightedMatrix.map(row => row[column])));
  const results = alternatives.map((alternative, row) => {
    // 5. Euclidean distances to the two ideals.
    const positive = Math.hypot(...weightedMatrix[row].map((entry, column) => entry - positiveIdeal[column]));
    const negative = Math.hypot(...weightedMatrix[row].map((entry, column) => entry - negativeIdeal[column]));
    // 6. CC = D- / (D+ + D-). Neutral if both distances vanish.
    return {
      ...alternative,
      positive,
      negative,
      score: positive + negative === 0 ? .5 : negative / (positive + negative)
    };
  }).sort((left, right) => right.score - left.score || left.id.localeCompare(right.id, undefined, { numeric: true }));
  // 7. Keep the original public result contract, including tie tolerance.
  return {
    raw: decisionMatrix,
    normalized: normalizedMatrix,
    weighted: weightedMatrix,
    best: positiveIdeal,
    worst: negativeIdeal,
    denom: denominators,
    discriminating: results.some(row => row.positive + row.negative > 1e-12),
    rows: results.map(row => ({ ...row, rank: results.findIndex(other => Math.abs(other.score - row.score) < 1e-10) + 1 }))
  };
}
