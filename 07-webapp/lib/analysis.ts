// Compatibility entry point. New code should import the responsible module directly.
export type { Candidate, Criterion, Scenario, Workspace } from './dss/types';
export { scale, key, pairList } from './dss/pairwise';
export { emptyCandidate, emptyCriterion, scenario, addCandidateSnapshot } from './dss/scenario';
export { demoWeightSource, demoPairs, reserveCosts, withReserveEstimate, initialReference, initial } from './dss/presets';
export { ahp } from './dss/ahp';
export { validScore, readiness } from './dss/validation';
export { topsis } from './dss/topsis';
export { budgetSummary } from './dss/allocation';
export { csv } from './dss/csv';
export { isWorkspace } from './dss/workspace-validation';
export { geojson } from './spatial/geojson';
export { sensitivity } from './dss/sensitivity';
