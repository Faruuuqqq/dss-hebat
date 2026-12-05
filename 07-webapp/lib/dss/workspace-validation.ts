import type { Candidate, Criterion, Scenario, Workspace } from './types';
import { scale } from './pairwise';
const finite = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const optional = (v: unknown) => v === null || finite(v);
const obj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const text = (v: unknown) => typeof v === 'string';
const recordNums = (v: unknown, nullable: boolean) => obj(v) && Object.values(v).every(n => finite(n) || (nullable && n === null));
function candidate(v: unknown): v is Candidate {
  return obj(v) && typeof v.id === 'string' && /^A[1-9]\d*$/.test(v.id) && ['Utama', 'Cadangan', 'Custom'].includes(v.group as string) && [v.name, v.address, v.notes, v.photo].every(text) && optional(v.lat) && optional(v.lng) && (v.lat === null) === (v.lng === null) && (v.lat === null || Math.abs(v.lat as number) <= 90) && (v.lng === null || Math.abs(v.lng as number) <= 180) && optional(v.cost) && (v.cost === null || (v.cost as number) >= 0) && recordNums(v.scores, true) && (v.c9 === undefined || v.c9 === null || finite(v.c9) && Number.isInteger(v.c9) && v.c9 >= 1 && v.c9 <= 5) && (v.technical === undefined || ["ready", "assumed", "pending"].includes(String(v.technical))) && (v.source === undefined || text(v.source));
}
function criterion(v: unknown): v is Criterion {
  return obj(v) && typeof v.id === 'string' && /^C[1-9]\d*$/.test(v.id) && v.id !== 'C9' && [v.name, v.unit, v.definition].every(text) && [null, 'benefit', 'cost'].includes(v.kind as null | 'benefit' | 'cost') && optional(v.min) && optional(v.max) && (v.ordinal === undefined || typeof v.ordinal === "boolean") && (v.source === undefined || text(v.source));
}
function unique<T extends {
  id: string;
}>(a: T[]) {
  return new Set(a.map(x => x.id)).size === a.length;
}
function scenarioValid(v: unknown): v is Scenario {
  return obj(v) && text(v.id) && text(v.name) && text(v.updated) && Array.isArray(v.locations) && v.locations.every(candidate) && unique(v.locations) && Array.isArray(v.criteria) && v.criteria.every(criterion) && unique(v.criteria) && v.criteria.length >= 2 && v.criteria.length <= 15 && recordNums(v.pairs, false) && Object.values(v.pairs as Record<string, number>).every(x => scale.includes(x)) && recordNums(v.scores, true) && optional(v.budget) && (v.budget === null || (v.budget as number) >= 0) && Array.isArray(v.selected) && v.selected.every(x => typeof x === 'string' && (v.locations as Candidate[]).some(a => a.id === x)) && new Set(v.selected).size === v.selected.length && (v.weightSource === undefined || text(v.weightSource)) && v.mode === undefined && v.judgments === undefined && (v.minC9 === undefined || finite(v.minC9) && Number.isInteger(v.minC9) && v.minC9 >= 1 && v.minC9 <= 5) && (v.strategy === undefined || v.strategy === 'optimal' || v.strategy === 'greedy') && (v.budgets === undefined || Array.isArray(v.budgets) && v.budgets.length <= 12 && v.budgets.every(x => finite(x) && Number.isSafeInteger(x) && x >= 0));
}
export function isWorkspace(v: unknown): v is Workspace {
  return obj(v) && v.version === 31 && Array.isArray(v.locations) && v.locations.every(candidate) && unique(v.locations) && Array.isArray(v.criteria) && v.criteria.every(criterion) && unique(v.criteria) && Array.isArray(v.scenarios) && v.scenarios.every(scenarioValid) && unique(v.scenarios) && v.scenarios.some(s => s.id === v.active) && finite(v.nextA) && Number.isSafeInteger(v.nextA) && v.nextA > Math.max(0, ...v.locations.map(a => Number(a.id.slice(1)))) && finite(v.nextC) && Number.isSafeInteger(v.nextC) && v.nextC > Math.max(0, ...v.criteria.map(c => Number(c.id.slice(1))));
}
