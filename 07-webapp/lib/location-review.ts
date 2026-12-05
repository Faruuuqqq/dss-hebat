import review from './datasets/location-review.json';
import type { Candidate, Workspace } from './analysis';
import { renumberWorkspace } from './phase36';
export const referenceReview = review;
// Match the original identity exactly; never overwrite user-edited coordinates or names.
export function refineReference(a: Candidate): Candidate {
  const r = review.find(x => x.id === a.id);
  if (!r || a.name !== r.originalName || a.address !== r.address || a.lat !== r.lat || a.lng !== r.lng || a.source !== 'kandidat-a1-a15.json · referensi/simulasi')
    return a;
  return { ...a, name: r.name, notes: a.notes + ' · ' + r.note };
}
// Default presets receive label corrections only; custom snapshots remain historical.
export function migrateReferenceLabels(w: Workspace): Workspace {
  return {
    ...w,
    locations: w.locations.map(refineReference),
    scenarios: w.scenarios.map(s => ['utama', 'luas'].includes(s.id) ? { ...s, locations: s.locations.map(refineReference) } : s)
  };
}
// A4 and A5 are retired from the live inventory and the two built-in presets.
// Custom snapshots are preserved as historical analyses, including their original scores.
export const retiredIds = ['A4', 'A5'] as const;
export function removeRetiredCandidates(w: Workspace): Workspace {
  const retired = (id: string) => retiredIds.some(x => x === id);
  return {
    ...w,
    locations: w.locations.filter(a => !retired(a.id)),
    scenarios: w.scenarios.map(s => {
      if (!['utama', 'luas'].includes(s.id) || !s.locations.some(a => retired(a.id)))
        return s;
      return {
        ...s,
        locations: s.locations.filter(a => !retired(a.id)),
        scores: Object.fromEntries(Object.entries(s.scores).filter(([k]) => !retired(k.split(':')[0]))),
        selected: []
      };
    })
  };
}
export function migrateCurrentWorkspace(w: Workspace): Workspace {
  return w.schema36 ? w : renumberWorkspace(removeRetiredCandidates(migrateReferenceLabels(w)));
}
