import assert from "node:assert/strict";
import test from "node:test";
import ilustratif from "../data/ilustratif.json" with { type: "json" };
import naskahUts from "../data/naskah-uts.json" with { type: "json" };
import { solveDataset, type SolveDatasetInput } from "../lib/engine/index.ts";
import { buildWorkflowInput, deriveWorkflow, acknowledge, type Reviews } from "../lib/workflow-status.ts";

const ilustratifInput = ilustratif as unknown as SolveDatasetInput;
const utsInput = naskahUts as unknown as SolveDatasetInput;

test("reference valid: no mandatory wizard", () => {
  const result = solveDataset(ilustratifInput);
  const input = buildWorkflowInput({
    hydrated: true,
    datasetId: "ilustratif",
    dataset: ilustratifInput,
    result,
    scenario: null,
    project: null,
    plafonPerFase: 15_000_000,
    c9MinFase1: 3,
    reviewsByContext: {},
  });
  const view = deriveWorkflow(input);
  assert.equal(view.mode, "reference");
  assert.equal(view.next, null);
  assert.deepEqual(view.status, {
    data: "complete",
    weights: "complete",
    ranking: "complete",
    plan: "complete",
  });
});

test("hydration=false: shows loading, never complete", () => {
  const result = solveDataset(utsInput);
  const input = buildWorkflowInput({
    hydrated: false,
    datasetId: "naskah_uts",
    dataset: utsInput,
    result,
    scenario: null,
    project: null,
    plafonPerFase: 15_000_000,
    c9MinFase1: 3,
    reviewsByContext: {},
  });
  const view = deriveWorkflow(input);
  assert.equal(view.next, null);
  assert.equal(view.status.data, "loading");
  assert.equal(view.status.plan, "loading");
});

test("new valid draft: starts at data needs-review", () => {
  const result = solveDataset(ilustratifInput);
  const scenario = {
    version: 1,
    preset: "ilustratif",
    alternatives: ilustratifInput.alternatives,
    values: ilustratifInput.values,
    pairwise: ilustratifInput.pairwise ?? [],
    plafonPerFase: 15_000_000,
    c9MinFase1: 3,
  };
  const input = buildWorkflowInput({
    hydrated: true,
    datasetId: "ilustratif",
    dataset: ilustratifInput,
    result,
    scenario,
    project: null,
    plafonPerFase: 15_000_000,
    c9MinFase1: 3,
    reviewsByContext: {},
  });
  const view = deriveWorkflow(input);
  assert.equal(view.mode, "draft");
  assert.equal(view.next, "data");
  assert.equal(view.status.data, "needs-review");
});

test("empty project: blocks all downstream steps", () => {
  const emptyDataset: SolveDatasetInput = { ...ilustratifInput, alternatives: [], values: {} };
  const result = solveDataset(emptyDataset);
  const input = buildWorkflowInput({
    hydrated: true,
    datasetId: "ilustratif",
    dataset: emptyDataset,
    result,
    scenario: null,
    project: { id: "p1", photoScope: "p1", name: "Survei baru", points: [], budget: "", ready: false, calculated: false, saved: false },
    plafonPerFase: 15_000_000,
    c9MinFase1: 3,
    reviewsByContext: {},
  });
  const view = deriveWorkflow(input);
  assert.equal(view.status.data, "blocked");
  assert.equal(view.status.weights, "blocked");
  assert.equal(view.status.ranking, "blocked");
  assert.equal(view.status.plan, "blocked");
  assert.equal(view.next, "data");
});

test("C9/RAB or budget change does not invalidate ranking review", () => {
  const result = solveDataset(ilustratifInput);
  const scenario = {
    version: 1,
    preset: "ilustratif",
    alternatives: ilustratifInput.alternatives,
    values: ilustratifInput.values,
    pairwise: ilustratifInput.pairwise ?? [],
    plafonPerFase: 15_000_000,
    c9MinFase1: 3,
  };
  let reviews: Reviews = {};
  const baseParams = {
    hydrated: true,
    datasetId: "ilustratif",
    dataset: ilustratifInput,
    result,
    scenario,
    project: null,
    plafonPerFase: 15_000_000,
    c9MinFase1: 3,
    reviewsByContext: { "scenario:ilustratif": reviews },
  };
  for (const step of ["data", "weights", "ranking", "plan"] as const) {
    reviews = acknowledge(buildWorkflowInput({ ...baseParams, reviewsByContext: { "scenario:ilustratif": reviews } }), step);
  }
  const afterBudget = deriveWorkflow(buildWorkflowInput({
    ...baseParams,
    plafonPerFase: 20_000_000,
    reviewsByContext: { "scenario:ilustratif": reviews },
  }));
  assert.equal(afterBudget.status.data, "complete");
  assert.equal(afterBudget.status.weights, "complete");
  assert.equal(afterBudget.status.ranking, "complete");
  assert.equal(afterBudget.status.plan, "needs-review");
});
