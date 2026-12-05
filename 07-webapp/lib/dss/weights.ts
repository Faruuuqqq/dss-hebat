/** w'_j = w_j(1+delta); remaining weights rescaled proportionally. */
export function perturb(weights: number[], index: number, delta: number) {
  if (weights.some(w => !Number.isFinite(w) || w < 0) || Math.abs(weights.reduce((s, w) => s + w, 0) - 1) > 1e-8 || index < 0 || index >= weights.length)
    return null;
  const w = weights[index], v = w * (1 + delta);
  if (w >= 1 || v < 0 || v > 1)
    return null;
  return weights.map((x, i) => i === index ? v : x * (1 - v) / (1 - w));
}
