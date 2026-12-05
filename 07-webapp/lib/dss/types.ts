/** Generic AHP–TOPSIS engine, not a validated transcription of the research. */
export type Criterion = {
  id: string;
  name: string;
  kind: 'benefit' | 'cost' | null;
  unit: string;
  definition: string;
  min: number | null;
  max: number | null;
  ordinal?: boolean;
  source?: string;
};
export type Candidate = {
  id: string;
  referenceId?: string;
  name: string;
  group: 'Utama' | 'Cadangan' | 'Custom';
  address: string;
  lat: number | null;
  lng: number | null;
  cost: number | null;
  notes: string;
  photo: string;
  scores: Record<string, number | null>;
  c9?: number | null;
  technical?: 'ready' | 'assumed' | 'pending';
  source?: string;
  costSource?: string;
};
export type Scenario = {
  id: string;
  name: string;
  locations: Candidate[];
  criteria: Criterion[];
  pairs: Record<string, number>;
  scores: Record<string, number | null>;
  budget: number | null;
  selected: string[];
  updated: string;
  weightSource?: string;
  minC9?: number;
  budgets?: number[];
  strategy?: 'optimal' | 'greedy';
};
export type Workspace = {
  version: 31;
  schema36?: true;
  locations: Candidate[];
  criteria: Criterion[];
  scenarios: Scenario[];
  active: string;
  nextA: number;
  nextC: number;
};
