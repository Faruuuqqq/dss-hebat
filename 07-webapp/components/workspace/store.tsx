'use client';
import { createContext, useContext, useEffect, useState, type Dispatch, type SetStateAction } from 'react';
import { initial, isWorkspace, type Workspace, type Scenario } from '@/lib/analysis';
import { migrateCurrentWorkspace } from '@/lib/location-review';
const storageKey = 'siprio-v31-local-v1';
const Context = createContext<{
  data: Workspace;
  setData: Dispatch<SetStateAction<Workspace>>;
  active: Scenario;
  update: (fn: (s: Scenario) => Scenario) => void;
  storage: string;
  ready: boolean;
} | null>(null);
export function WorkspaceProvider({ children }: {
  children: React.ReactNode;
}) {
  const [data, setData] = useState(initial), [ready, setReady] = useState(false), [storage, setStorage] = useState('Memuat…');
  useEffect(() => {
    try {
      const r = localStorage.getItem(storageKey);
      if (r) {
        const p: unknown = JSON.parse(r);
        if (isWorkspace(p))
          setData(migrateCurrentWorkspace(p));
      }
      setStorage('Tersimpan di browser');
    }
    catch {
      setStorage('Penyimpanan tidak tersedia');
    }
    finally {
      setReady(true);
    }
  }, []);
  useEffect(() => {
    if (!ready)
      return;
    try {
      localStorage.setItem(storageKey, JSON.stringify(data));
      setStorage('Tersimpan di browser');
    }
    catch {
      setStorage('Gagal menyimpan — ekspor cadangan');
    }
  }, [data, ready]);
  const active = data.scenarios.find(s => s.id === data.active)!;
  function update(fn: (s: Scenario) => Scenario) {
    setData(d => ({ ...d, scenarios: d.scenarios.map(s => s.id === d.active ? invalidate(s, fn(s)) : s) }));
  }
  return <Context.Provider value={{ data, setData, active, update, storage, ready }}>
    {children}
  </Context.Provider>;
}
export function useWorkspace() {
  const c = useContext(Context);
  if (!c)
    throw new Error('WorkspaceProvider required');
  return c;
}
function invalidate(before: Scenario, after: Scenario): Scenario {
  const changed = ['pairs', 'scores', 'locations', 'criteria', 'minC9', 'budgets', 'budget', 'strategy'].some(k => JSON.stringify(before[k as keyof Scenario]) !== JSON.stringify(after[k as keyof Scenario]));
  return { ...after, selected: changed ? [] : after.selected, updated: new Date().toISOString() };
}
