// Compatibility entry point. Algorithms are implemented in dedicated modules.
export { eligibility } from './dss/eligibility';
export type { Choice } from './dss/allocation';
export { optimize, phasePlan } from './dss/allocation';
export { perturb } from './dss/weights';
export { distanceMeters, bufferRing } from './spatial/haversine';
export type { EvidencePoint } from './spatial/evidence';
export { readPointEvidence, measureEvidence } from './spatial/evidence';
