import demo from '../datasets/ilustratif.json';
import candidates from '../datasets/kandidat-a1-a15.json';
import { refineReference, removeRetiredCandidates } from '../location-review';
import { renumberWorkspace } from '../phase36';
import type { Candidate, Criterion, Workspace } from './types';
import { emptyCandidate, scenario } from './scenario';
import { pairList, scale, key } from './pairwise';
// Synthetic direct comparisons, NOT stakeholder judgments or migrated hierarchical weights.
export const demoWeightSource = 'Simulasi Flat AHP · rasio prioritas contoh 6:3:4:2:2:1:1:1, dibulatkan ke skala Saaty terdekat';
export function demoPairs(cs: Criterion[]) {
  const priorities: Record<string, number> = { C1: 6, C2: 3, C3: 4, C4: 2, C5: 2, C6: 1, C7: 1, C8: 1 };
  if (cs.some(c => !priorities[c.id]))
    return {};
  return Object.fromEntries(pairList(cs).map(([a, b]) => {
    const r = priorities[a.id] / priorities[b.id], v = scale.reduce((best, x) => Math.abs(Math.log(x / r)) < Math.abs(Math.log(best / r)) - 1e-12 ? x : best, 1);
    return [key(a.id, b.id), v];
  }));
}
// Scenario-only planning assumptions, not field quotations or a detailed RAB.
export const reserveCosts: Record<string, number> = {
  A6: 6500000,
  A7: 7000000,
  A8: 7000000,
  A9: 6500000,
  A10: 7500000,
  A11: 7000000,
  A12: 6500000,
  A13: 7500000,
  A14: 8000000,
  A15: 7000000
};
export function withReserveEstimate(a: Candidate): Candidate {
  return a.cost === null && reserveCosts[a.referenceId ?? a.id] && a.source === 'kandidat-a1-a15.json · referensi/simulasi' ? {
    ...a,
    cost: reserveCosts[a.referenceId ?? a.id],
    costSource: 'Estimasi simulasi v3.2 · belum survei/RAB'
  } : a;
}
export function initialReference(): Workspace {
  const criteria: Criterion[] = demo.criteria.filter(c => c.kode !== 'C9').map(c => ({
    id: c.kode,
    name: c.nama,
    kind: 'benefit',
    unit: c.satuan,
    definition: c.nama + ' — ' + c.sumber_data,
    ordinal: c.skala === 'ordinal',
    min: c.skala === 'ordinal' ? 1 : 0,
    max: c.skala === 'ordinal' ? 5 : null,
    source: 'ilustratif.json · simulasi'
  }));
  const original = demo.values as Record<string, {
    biaya_rp: number;
  }>;
  const locations: Candidate[] = candidates.map<Candidate>((a, i) => ({
    ...emptyCandidate(a.id, i < 5 ? 'Utama' : 'Cadangan'),
    name: a.nama_segmen,
    address: a.desa,
    lat: a.lat,
    lng: a.lng,
    notes: a.tipe_segmen + ' · Referensi belum diverifikasi',
    cost: original[a.id]?.biaya_rp ?? reserveCosts[a.id] ?? null,
    costSource: i < 5 ? 'RAB ilustratif dari dataset' : 'Estimasi simulasi v3.2 · belum survei/RAB',
    c9: a.C9,
    technical: a.C9 >= 3 ? 'assumed' : 'pending',
    source: 'kandidat-a1-a15.json · referensi/simulasi',
    scores: Object.fromEntries(criteria.map(c => [c.id, (a as unknown as Record<string, number>)[c.id]]))
  })).map(refineReference);
  const make = (name: string, id: string, ls: Candidate[]) => ({
    ...scenario(name, id, ls, criteria),
    pairs: demoPairs(criteria),
    weightSource: demoWeightSource,
    budget: demo.plafon_per_fase_rp,
    budgets: [demo.plafon_per_fase_rp]
  });
  return {
    version: 31,
    locations,
    criteria,
    scenarios: [make('Use case utama · simulasi', 'utama', locations.slice(0, 5)), make('Use case diperluas · referensi', 'luas', locations)],
    active: 'utama',
    nextA: 16,
    nextC: 10
  };
}
export function initial(): Workspace {
  return renumberWorkspace(removeRetiredCandidates(initialReference()));
}
