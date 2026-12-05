import type { Candidate, Workspace, Scenario } from './analysis';
export const legacyCode = (id: string) => /^A(?:[6-9]|1[0-5])$/.test(id) ? `A${Number(id.slice(1)) - 2}` : id;
/** One-time, atomic relabeling. Historical retired identities get unused codes; never reuse their scores. */
export function renumberWorkspace(w: Workspace): Workspace {
  if (w.schema36)
    return w;
  const historical = w.scenarios.filter(s => !['utama', 'luas'].includes(s.id));
  const max = Math.max(15, w.nextA - 1, ...[...w.locations, ...w.scenarios.flatMap(s => s.locations)].map(a => Number(a.id.slice(1))));
  let next = max + 1;
  const retired: Record<string, string> = {};
  for (const id of ['A4', 'A5'])
    if (historical.some(s => s.locations.some(a => a.id === id)))
      retired[id] = `A${next++}`;
  const remap = (id: string) => retired[id] ?? legacyCode(id);
  const relabel = (a: Candidate): Candidate => ({
    ...a,
    id: remap(a.id),
    referenceId: a.referenceId ?? (Number(a.id.slice(1)) <= 15 ? a.id : undefined),
    group: Number(a.id.slice(1)) <= 15 && !['A4', 'A5'].includes(a.id) ? (Number(remap(a.id).slice(1)) <= 5 ? 'Utama' : 'Cadangan') : a.group
  });
  const keep = (a: Candidate) => !['A4', 'A5'].includes(a.id);
  const locations = w.locations.filter(keep).map(relabel);
  const scenarios = w.scenarios.map((s): Scenario => {
    const built = ['utama', 'luas'].includes(s.id);
    const retained = built ? s.locations.filter(keep) : s.locations;
    let ls = retained.map(relabel);
    const scores = Object.fromEntries(retained.flatMap(a => s.criteria.map(c => [`${remap(a.id)}:${c.id}`, s.scores[`${a.id}:${c.id}`] ?? null])));
    if (s.id === 'utama') {
      for (const a of locations.filter(a => a.group === 'Utama' && Number(a.id.slice(1)) <= 5)) {
        if (!ls.some(x => x.id === a.id)) {
          ls.push(structuredClone(a));
          for (const c of s.criteria)
            scores[`${a.id}:${c.id}`] = a.scores[c.id] ?? null;
        }
      }
    }
    if (built)
      ls.sort((a, b) => Number(a.id.slice(1)) - Number(b.id.slice(1)));
    return { ...s, locations: ls, scores, selected: built ? [] : s.selected.map(remap) };
  });
  const nextA = Math.max(14, ...locations.map(a => Number(a.id.slice(1)) + 1), ...scenarios.flatMap(s => s.locations.map(a => Number(a.id.slice(1)) + 1)), w.nextA > 16 ? w.nextA : 14);
  return { ...w, schema36: true, locations, scenarios, nextA };
}
export const priorityColors = { first: '#0B1220', high: '#0062D3', middle: '#638DBB', later: '#B4C9DF', inactive: '#697586' };
export function markerStyle(id: string, rank: number | undefined, result: boolean, active: boolean) {
  const tier = !active ? 'inactive' : !result || rank === undefined ? 'high' : rank === 1 ? 'first' : rank <= 3 ? 'high' : rank <= 7 ? 'middle' : 'later';
  return {
    tier,
    color: priorityColors[tier],
    textColor: tier === 'later' || tier === 'middle' ? '#0B1220' : '#FFFFFF',
    label: result && active && rank !== undefined ? String(rank).padStart(2, '0') : id,
    top: result && active && rank === 1
  };
}
export function rankLegend(ranks: Record<string, number>) {
  const tiers = new Set(Object.values(ranks).map(r => markerStyle('', r, true, true).tier));
  return ([['first', 'Peringkat 1'], ['high', 'Peringkat 2–3'], ['middle', 'Peringkat 4–7'], ['later', 'Peringkat 8+']] as const).filter(([t]) => tiers.has(t)).map(([t, label]) => ({ color: priorityColors[t], label }));
}
