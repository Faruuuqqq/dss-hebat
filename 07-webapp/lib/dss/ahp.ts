import type { Criterion } from './types';
import { pairList, key, scale } from './pairwise';
// RI reference table (Saaty standard values); support up to 15 criteria.
const ri = [0, 0, 0, .58, .90, 1.12, 1.24, 1.32, 1.41, 1.45, 1.49, 1.51, 1.48, 1.56, 1.57, 1.59];
/** Flat AHP: principal eigenvector via power iteration. CR <= 0.10. */
export function ahp(criteria: Criterion[], pairs: Record<string, number>) {
  const n = criteria.length;
  if (n === 1)
    return {
      matrix: [[1]],
      weights: [1],
      lambda: 1,
      ci: 0,
      cr: 0,
      consistent: true,
      ri: 0,
      iterations: [],
      aw: [1],
      ratios: [1]
    };
  if (n < 2 || n > 15)
    return null;
  const requiredPairs = pairList(criteria);
  if (requiredPairs.some(([left, right]) => !scale.includes(pairs[key(left.id, right.id)])))
    return null;
  // 1. Reciprocal matrix: a_ji = 1 / a_ij; diagonal = 1.
  const matrix = Array.from({ length: n }, () => Array(n).fill(1) as number[]);
  for (let row = 0; row < n; row++) {
    for (let column = row + 1; column < n; column++) {
      matrix[row][column] = pairs[key(criteria[row].id, criteria[column].id)];
      matrix[column][row] = 1 / matrix[row][column];
    }
  }
  // 2. Power iteration: w_next = A w / sum(A w).
  let weights = Array(n).fill(1 / n) as number[];
  let converged = false;
  const iterations: {
    input: number[];
    product: number[];
    sum: number;
    output: number[];
    error: number;
  }[] = [];
  for (let iteration = 0; iteration < 1000; iteration++) {
    const product = matrix.map(row => row.reduce((sum, entry, column) => sum + entry * weights[column], 0));
    const sum = product.reduce((total, entry) => total + entry, 0);
    const nextWeights = product.map(entry => entry / sum);
    const done = nextWeights.every((entry, column) => Math.abs(entry - weights[column]) < 1e-12);
    iterations.push({
      input: weights,
      product,
      sum,
      output: nextWeights,
      error: Math.max(...nextWeights.map((entry, column) => Math.abs(entry - weights[column])))
    });
    weights = nextWeights;
    if (done) {
      converged = true;
      break;
    }
  }
  if (!converged)
    return null;
  // 3. Consistency: lambda = mean((Aw)_i / w_i), CI=(lambda-n)/(n-1), CR=CI/RI.
  const lambda = matrix.reduce((sum, row, index) => sum + row.reduce((total, entry, column) => total + entry * weights[column], 0) / weights[index], 0) / n;
  const ci = Math.max(0, (lambda - n) / (n - 1));
  const cr = n === 2 ? 0 : ci / ri[n];
  const aw = matrix.map(row => row.reduce((sum, entry, column) => sum + entry * weights[column], 0));
  return {
    matrix,
    weights,
    lambda,
    ci,
    cr,
    ri: ri[n],
    iterations,
    aw,
    ratios: aw.map((entry, index) => entry / weights[index]),
    consistent: cr <= .1
  };
}
