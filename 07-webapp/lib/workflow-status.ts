import type { FullDSSResult, SolveDatasetInput } from "./engine/index.ts";
import { parseNumber } from "./format.ts";
import { KRITERIA_URGENSI, validCriterionValue, validateDraft, type ScenarioState } from "./scenario.ts";
import type { SurveyProject } from "./survey-project.ts";

export const STEPS = ["data", "weights", "ranking", "plan"] as const;
export type Step = (typeof STEPS)[number];
export type StepStatus = "loading" | "blocked" | "needs-review" | "complete";
export type Reviews = Partial<Record<Step, string>>;

export const WORKFLOW_REVIEWS_KEY = "dss-jatinangor-workflow-reviews-v1";

export const STEP_META: Record<Step, { label: string; shortLabel: string; href: string }> = {
  data: { label: "Data lokasi", shortLabel: "Data", href: "/kriteria" },
  weights: { label: "Bobot kriteria", shortLabel: "Bobot", href: "/ahp" },
  ranking: { label: "Peringkat", shortLabel: "Peringkat", href: "/hasil" },
  plan: { label: "Rencana pemasangan", shortLabel: "Rencana", href: "/hasil#rencana-pemasangan" },
};

export interface WorkflowInput {
  hydrated: boolean;
  mode: "reference" | "draft";
  contextId: string;
  revisions: {
    data: string;
    urgency: string;
    weights: string;
    allocation: string;
  };
  readiness: {
    data: boolean;
    weights: boolean;
    ranking: boolean;
    plan: boolean;
  };
  /** Alasan spesifik bila suatu tahap belum siap */
  blockerDetails?: Partial<Record<Step, string>>;
  computed: {
    ranking?: string;
    plan?: string;
  };
  reviews: Reviews;
}

export interface WorkflowView {
  mode: "reference" | "draft";
  contextId: string;
  tokens: Record<Step, string>;
  status: Record<Step, StepStatus>;
  next: Step | null;
  reasons: Record<Step, string | null>;
  canReview: Record<Step, boolean>;
}

export function revisionTokens(
  contextId: string,
  r: WorkflowInput["revisions"],
): Record<Step, string> {
  const ranking = JSON.stringify([contextId, r.urgency, r.weights]);
  return {
    data: JSON.stringify([contextId, r.data]),
    weights: JSON.stringify([contextId, r.weights]),
    ranking,
    plan: JSON.stringify([ranking, r.allocation]),
  };
}

export function deriveWorkflow(input: WorkflowInput): WorkflowView {
  const tokens = revisionTokens(input.contextId, input.revisions);
  const { readiness: r, computed: c, blockerDetails } = input;
  const canReview: Record<Step, boolean> = {
    data: input.hydrated && r.data,
    weights: input.hydrated && r.data && r.weights,
    ranking:
      input.hydrated &&
      r.data &&
      r.weights &&
      r.ranking &&
      c.ranking === tokens.ranking,
    plan:
      input.hydrated &&
      r.data &&
      r.weights &&
      r.ranking &&
      c.ranking === tokens.ranking &&
      r.plan &&
      c.plan === tokens.plan,
  };

  const reasons: Record<Step, string | null> = {
    data: null,
    weights: null,
    ranking: null,
    plan: null,
  };
  const status = {} as Record<Step, StepStatus>;

  for (const step of STEPS) {
    if (!input.hydrated) {
      status[step] = "loading";
      reasons[step] = "Memuat skenario…";
      continue;
    }
    if (!canReview[step]) {
      status[step] = "blocked";
      if (!r.data) {
        reasons[step] = blockerDetails?.data ?? "Lengkapi dan validasi minimal 2 data lokasi.";
      } else if (!r.weights) {
        reasons[step] = blockerDetails?.weights ?? "Periksa bobot dan konsistensi penilaian (CR < 0,10).";
      } else if (step === "ranking" || !canReview.ranking) {
        reasons[step] = blockerDetails?.ranking ?? "Peringkat belum tersedia atau perlu dihitung ulang.";
      } else {
        reasons[step] = blockerDetails?.plan ?? "Periksa plafon anggaran, biaya, dan hasil alokasi.";
      }
      continue;
    }
    status[step] =
      input.mode === "reference" || input.reviews[step] === tokens[step]
        ? "complete"
        : "needs-review";
  }

  const next = input.hydrated
    ? STEPS.find((s) => status[s] !== "complete") ?? null
    : null;

  return {
    mode: input.mode,
    contextId: input.contextId,
    tokens,
    status,
    next,
    reasons,
    canReview,
  };
}

export function acknowledge(input: WorkflowInput, step: Step): Reviews {
  const view = deriveWorkflow(input);
  if (input.mode !== "draft" || !view.canReview[step]) return { ...input.reviews };
  return { ...input.reviews, [step]: view.tokens[step] };
}

export function loadWorkflowReviews(): Record<string, Reviews> {
  try {
    const raw = window.localStorage.getItem(WORKFLOW_REVIEWS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    return typeof parsed === "object" && parsed !== null && !Array.isArray(parsed)
      ? (parsed as Record<string, Reviews>)
      : {};
  } catch {
    return {};
  }
}

export function saveWorkflowReviews(map: Record<string, Reviews>): void {
  try {
    window.localStorage.setItem(WORKFLOW_REVIEWS_KEY, JSON.stringify(map));
  } catch {
    /* Abaikan jika storage diblokir; store utama sudah melaporkan storageError */
  }
}

export function buildWorkflowInput(params: {
  hydrated: boolean;
  datasetId: string;
  dataset: SolveDatasetInput;
  result: FullDSSResult;
  scenario: ScenarioState | null;
  project: SurveyProject | null;
  plafonPerFase: number;
  c9MinFase1: number;
  reviewsByContext: Record<string, Reviews>;
}): WorkflowInput {
  const {
    hydrated,
    datasetId,
    dataset,
    result,
    scenario,
    project,
    plafonPerFase,
    c9MinFase1,
    reviewsByContext,
  } = params;

  const isDraft = Boolean(project || scenario);
  const mode: "reference" | "draft" = isDraft ? "draft" : "reference";
  const contextId = project
    ? `project:${project.id}`
    : scenario
      ? `scenario:${datasetId}`
      : `preset:${datasetId}`;

  const isUncomputedDraft = Boolean(project && !project.ready);

  const dataSig = isUncomputedDraft && project
    ? JSON.stringify([project.points, project.budget])
    : JSON.stringify([
        dataset.alternatives.map((a) => [a.id, a.nama_segmen, a.desa, a.tipe_segmen, a.lat, a.lng]),
        dataset.alternatives.map((a) => {
          const v = dataset.values[a.id];
          return v ? [v.kriteria, v.c9, v.biaya_rp] : null;
        }),
      ]);

  const urgencySig = isUncomputedDraft && project
    ? JSON.stringify(project.points.map((p) => [p.id, p.kriteria]))
    : JSON.stringify(
        dataset.alternatives.map((a) => {
          const k = dataset.values[a.id]?.kriteria ?? {};
          return [a.id, KRITERIA_URGENSI.map((code) => k[code] ?? null)];
        }),
      );

  const weightsSig = JSON.stringify([
    dataset.ahp_mode,
    dataset.ahp_mode === "hierarki"
      ? (dataset.pairwise ?? []).map((p) => [p.kelompok, p.level, p.kriteria_a, p.kriteria_b, p.nilai_saaty_a_vs_b])
      : dataset.ahp_matrix_8x8 ?? [],
  ]);

  const allocationSig = isUncomputedDraft && project
    ? JSON.stringify([project.points.map((p) => [p.id, p.c9, p.biaya_juta]), project.budget, c9MinFase1])
    : JSON.stringify([
        dataset.alternatives.map((a) => {
          const v = dataset.values[a.id];
          return [a.id, v?.c9 ?? null, v?.biaya_rp ?? null];
        }),
        plafonPerFase,
        c9MinFase1,
        dataset.overrides?.strictC9Filter ?? false,
      ]);

  let dataReady = false;
  let dataBlocker: string | undefined;
  if (isUncomputedDraft && project) {
    if (project.points.length < 2) {
      dataBlocker = "Tambahkan minimal 2 titik lokasi agar peringkat dapat dibandingkan.";
    } else {
      const invalid = project.points.find((p) => !validateDraft(p, [], true).ok);
      if (invalid) {
        dataBlocker = `Lengkapi data pada titik ${invalid.nama_segmen || invalid.id}.`;
      } else {
        dataReady = true;
      }
    }
  } else {
    if (dataset.alternatives.length < 2) {
      dataBlocker = "Minimal 2 lokasi diperlukan untuk membandingkan peringkat urgensi.";
    } else {
      const missingAlt = dataset.alternatives.find((alt) => {
        const v = dataset.values[alt.id];
        if (!v) return true;
        const badK = KRITERIA_URGENSI.some((code) => !validCriterionValue(code, v.kriteria[code]));
        return badK || !validCriterionValue("C9", v.c9) || !validCriterionValue("RAB", v.biaya_rp);
      });
      if (missingAlt) {
        dataBlocker = `Nilai kriteria pada ${missingAlt.nama_segmen} (${missingAlt.id}) belum lengkap atau tidak valid.`;
      } else {
        dataReady = true;
      }
    }
  }

  let weightsReady = false;
  let weightsBlocker: string | undefined;
  const weightValues = Object.values(result.ahp.weights);
  const hasValidWeights =
    weightValues.length > 0 &&
    weightValues.every((w) => Number.isFinite(w) && w > 0);

  if (!hasValidWeights) {
    weightsBlocker = "Bobot kriteria belum valid.";
  } else if (result.ahp.mode === "hierarki" && result.ahp.hierarchicalResult) {
    const h = result.ahp.hierarchicalResult;
    if (!h.cluster.isConsistent) {
      weightsBlocker = `Rasio konsistensi klaster (CR ${h.cluster.CR.toFixed(4)}) melebihi batas 0,10.`;
    } else {
      const badLocal = Object.entries(h.local).find(([, res]) => !res.isConsistent);
      if (badLocal) {
        weightsBlocker = `Rasio konsistensi klaster ${badLocal[0]} (CR ${badLocal[1].CR.toFixed(4)}) melebihi 0,10.`;
      } else {
        weightsReady = true;
      }
    }
  } else if (result.ahp.mode === "datar" && result.ahp.flatResult) {
    if (!result.ahp.flatResult.isConsistent) {
      weightsBlocker = `Rasio konsistensi matriks 8×8 (CR ${result.ahp.flatResult.CR.toFixed(4)}) melebihi 0,10.`;
    } else {
      weightsReady = true;
    }
  } else {
    weightsReady = true;
  }

  const rankingReady =
    !isUncomputedDraft &&
    dataReady &&
    weightsReady &&
    result.topsis.CC.length === dataset.alternatives.length &&
    result.topsis.CC.every(Number.isFinite);

  const parsedDraftBudget = isUncomputedDraft && project ? parseNumber(project.budget) : plafonPerFase;
  const budgetOk = parsedDraftBudget !== null && Number.isFinite(parsedDraftBudget) && parsedDraftBudget > 0;
  const planReady =
    !isUncomputedDraft &&
    rankingReady &&
    budgetOk &&
    result.allocation.items.length === dataset.alternatives.length;

  const revisions = {
    data: dataSig,
    urgency: urgencySig,
    weights: weightsSig,
    allocation: allocationSig,
  };
  const tokens = revisionTokens(contextId, revisions);

  return {
    hydrated,
    mode,
    contextId,
    revisions,
    readiness: {
      data: dataReady,
      weights: weightsReady,
      ranking: rankingReady,
      plan: planReady,
    },
    blockerDetails: {
      data: dataBlocker,
      weights: weightsBlocker,
      ranking: isUncomputedDraft
        ? "Hitung prioritas terlebih dahulu dari halaman Data lokasi."
        : undefined,
      plan: !budgetOk
        ? "Isi plafon anggaran per fase lebih dari Rp 0."
        : isUncomputedDraft
          ? "Hitung prioritas terlebih dahulu untuk menyusun rencana fase."
          : undefined,
    },
    computed: {
      ranking: rankingReady ? tokens.ranking : undefined,
      plan: planReady ? tokens.plan : undefined,
    },
    reviews: reviewsByContext[contextId] ?? {},
  };
}
