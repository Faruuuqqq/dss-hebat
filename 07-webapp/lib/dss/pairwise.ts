import type { Criterion } from './types';
export const scale = [1 / 9, 1 / 8, 1 / 7, 1 / 6, 1 / 5, 1 / 4, 1 / 3, 1 / 2, 1, 2, 3, 4, 5, 6, 7, 8, 9];
export const key = (a: string, b: string) => `${a}:${b}`;
export function pairList(cs: Criterion[]) {
  return cs.flatMap((a, i) => cs.slice(i + 1).map(b => [a, b] as const));
}
