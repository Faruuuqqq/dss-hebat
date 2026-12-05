import type { Candidate, Criterion, Scenario, Workspace } from './types';
import { key } from './pairwise';
export const emptyCandidate = (id: string, group: Candidate['group'] = 'Custom'): Candidate => ({
  id,
  name: '',
  group,
  address: '',
  lat: null,
  lng: null,
  cost: null,
  notes: '',
  photo: '',
  scores: {}
});
export const emptyCriterion = (id: string): Criterion => ({ id, name: '', kind: null, unit: '', definition: '', min: null, max: null });
export function scenario(name: string, id: string, locations: Candidate[], criteria: Criterion[]): Scenario {
  return {
    id,
    name,
    locations: structuredClone(locations),
    criteria: structuredClone(criteria),
    pairs: {},
    scores: Object.fromEntries(locations.flatMap(a => criteria.map(c => [key(a.id, c.id), a.scores[c.id] ?? null]))),
    budget: null,
    selected: [],
    updated: new Date().toISOString(),
    weightSource: 'Penilaian pengguna · belum diisi',
    minC9: 3,
    budgets: [],
    strategy: 'optimal'
  };
}
export function addCandidateSnapshot(s: Scenario, a: Candidate, id: string): Scenario {
  if (s.locations.some(x => x.id === a.id))
    throw new Error('Alternatif sudah aktif');
  return {
    ...structuredClone(s),
    id,
    name: s.name + ' + ' + a.id,
    locations: [...structuredClone(s.locations), structuredClone(a)],
    scores: { ...s.scores, ...Object.fromEntries(s.criteria.map(c => [key(a.id, c.id), a.scores[c.id] ?? null])) },
    selected: [],
    updated: new Date().toISOString()
  };
}
