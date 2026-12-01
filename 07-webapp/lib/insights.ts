import type { AllocationItem, SensitivityAnalysisResult } from "./engine/index";

export interface AllocationDelta {
  alternatifId: string;
  namaSegmen: string;
  rankBefore?: number;
  rankAfter?: number;
  rankDelta: number | null;
  ccBefore?: number;
  ccAfter?: number;
  ccDelta: number | null;
  phaseBefore?: number | null;
  phaseAfter?: number | null;
  phaseChanged: boolean;
  costBefore?: number;
  costAfter?: number;
  costDelta: number | null;
  status: "added" | "removed" | "changed" | "unchanged";
}

export function compareAllocationItems(before: AllocationItem[], after: AllocationItem[]): AllocationDelta[] {
  const oldMap = new Map(before.map((item) => [item.alternatif_id, item]));
  const newMap = new Map(after.map((item) => [item.alternatif_id, item]));
  return [...new Set([...oldMap.keys(), ...newMap.keys()])].sort().map((id) => {
    const oldItem = oldMap.get(id);
    const newItem = newMap.get(id);
    if (!oldItem && newItem) return {
      alternatifId: id, namaSegmen: newItem.nama_segmen, rankAfter: newItem.ranking, rankDelta: null,
      ccAfter: newItem.cc, ccDelta: null, phaseAfter: newItem.fase, phaseChanged: true,
      costAfter: newItem.biaya_rp, costDelta: null, status: "added",
    };
    if (oldItem && !newItem) return {
      alternatifId: id, namaSegmen: oldItem.nama_segmen, rankBefore: oldItem.ranking, rankDelta: null,
      ccBefore: oldItem.cc, ccDelta: null, phaseBefore: oldItem.fase, phaseAfter: null, phaseChanged: true,
      costBefore: oldItem.biaya_rp, costDelta: null, status: "removed",
    };
    const rankDelta = (oldItem && newItem) ? oldItem.ranking - newItem.ranking : null;
    const ccDelta = (oldItem && newItem) ? newItem.cc - oldItem.cc : null;
    const phaseChanged = Boolean(oldItem && newItem && oldItem.fase !== newItem.fase);
    const costDelta = (oldItem && newItem) ? newItem.biaya_rp - oldItem.biaya_rp : null;
    const changed = Boolean(rankDelta || ccDelta || phaseChanged || costDelta);
    return {
      alternatifId: id, namaSegmen: newItem?.nama_segmen ?? oldItem?.nama_segmen ?? id,
      rankBefore: oldItem?.ranking, rankAfter: newItem?.ranking, rankDelta,
      ccBefore: oldItem?.cc, ccAfter: newItem?.cc, ccDelta,
      phaseBefore: oldItem?.fase, phaseAfter: newItem?.fase, phaseChanged,
      costBefore: oldItem?.biaya_rp, costAfter: newItem?.biaya_rp, costDelta,
      status: changed ? "changed" : "unchanged",
    };
  });
}

export interface SensitivityInsight {
  rank1Stable: boolean;
  rank1Rate: number;
  fullOrderStable: boolean;
  fullOrderRate: number;
  reversalCount: number;
  reversalScenarios: string[];
}

export function summarizeSensitivity(result: SensitivityAnalysisResult): SensitivityInsight {
  const total = result.summary.totalScenarios || 1;
  return {
    rank1Stable: result.summary.rank1PreservedCount === result.summary.totalScenarios,
    rank1Rate: result.summary.rank1PreservedCount / total,
    fullOrderStable: result.summary.fullOrderPreservedCount === result.summary.totalScenarios,
    fullOrderRate: result.summary.fullOrderPreservedCount / total,
    reversalCount: result.summary.reversalsCount,
    reversalScenarios: result.scenarios.filter((scenario) => !scenario.isFullOrderPreserved)
      .map((scenario) => `${scenario.kriteria} ${scenario.deltaPct > 0 ? "+" : ""}${scenario.deltaPct}%`),
  };
}
