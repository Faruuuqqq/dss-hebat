"use client";

/* eslint-disable react-hooks/set-state-in-effect -- skenario dibaca/ditulis ke localStorage: sinkronisasi state dengan sistem eksternal */

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import ilustratifData from "../data/ilustratif.json";
import naskahUtsData from "../data/naskah-uts.json";
import { FullDSSResult, solveDataset, SolveDatasetInput } from "./engine/index.ts";
import type { Alternative, AlternativeValue, RecordedInput } from "./engine/index.ts";
import {
  clearScenario,
  cloneFromPreset,
  loadScenario,
  KRITERIA_URGENSI,
  saveScenario,
  SCENARIO_VERSION,
  validCriterionValue,
  validateDraft,
} from "./scenario.ts";
import type { ScenarioState, SegmentDraft } from "./scenario.ts";
import { compact, parseNumber } from "./format.ts";
import { readSurveyLibrary, toPointDraft, writeSurveyLibrary, type SavedSurvey, type SurveyProject } from "./survey-project.ts";
import {
  acknowledge,
  buildWorkflowInput,
  deriveWorkflow,
  loadWorkflowReviews,
  saveWorkflowReviews,
  type Reviews,
  type Step,
  type WorkflowView,
} from "./workflow-status.ts";

export type Role = "admin" | "pakar";
export type MapMode = "urgensi" | "c9" | "gap";

interface DSSContextType {
  datasetId: string;
  hydrated: boolean;
  setDatasetId: (id: string) => void;
  dataset: SolveDatasetInput;
  baselineDataset: SolveDatasetInput;
  result: FullDSSResult;
  role: Role;
  setRole: (role: Role) => void;
  activeMapMode: MapMode;
  setActiveMapMode: (mode: MapMode) => void;
  selectedAltId: string;
  setSelectedAltId: (id: string) => void;
  plafonPerFase: number;
  setPlafonPerFase: (val: number) => void;
  c9MinFase1: number;
  setC9MinFase1: (val: number) => void;
  updateCriterionValue: (altId: string, criterionCode: string, val: number) => void;
  updateC9Value: (altId: string, val: number) => void;
  updateCostValue: (altId: string, val: number) => void;
  updatePairwiseScore: (kelompok: string, level: string, critA: string, critB: string, val: number) => void;
  resetDataset: () => void;
  scenario: ScenarioState | null;
  persistScenarioValues: (updates?: Record<string, AlternativeValue>, budget?: number) => boolean;
  startScenario: () => void;
  discardScenario: () => void;
  importScenario: (s: ScenarioState) => boolean;
  addAlternative: (alt: Alternative, value: AlternativeValue) => void;
  removeAlternative: (id: string) => void;
  draftLatLng: [number, number] | null;
  setDraftLatLng: (v: [number, number] | null) => void;
  pickMode: boolean;
  setPickMode: (v: boolean) => void;
  storageError: string | null;
  project: SurveyProject | null;
  savedProjects: SavedSurvey[];
  legacyAvailable: boolean;
  openLegacy: () => void;
  createProject: (copy: boolean, presetId?: "ilustratif" | "naskah_uts") => void;
  openProject: (id: string) => void;
  returnToPreset: (presetId?: "ilustratif" | "naskah_uts") => void;
  setProjectBudget: (budget: string) => void;
  putProjectPoint: (point: SegmentDraft) => void;
  removeProjectPoint: (id: string) => void;
  calculateProject: () => string[];
  saveProject: (name: string, asCopy?: boolean) => boolean;
  workflow: WorkflowView;
  acknowledgeStep: (step: Step) => void;
}

const DSSContext = createContext<DSSContextType | null>(null);

const rawDatasets: Record<string, SolveDatasetInput> = {
  ilustratif: ilustratifData as unknown as SolveDatasetInput,
  naskah_uts: naskahUtsData as unknown as SolveDatasetInput,
};

const storageErrorMessage = "Skenario gagal disimpan. Penyimpanan browser mungkin penuh atau diblokir.";
const MAP_MODE_KEY = "dss-jatinangor-map-mode-v1";
const MAP_MODES: MapMode[] = ["urgensi", "c9", "gap"];

function readMapMode(): MapMode {
  try {
    const stored = window.localStorage.getItem(MAP_MODE_KEY);
    return MAP_MODES.includes(stored as MapMode) ? (stored as MapMode) : "urgensi";
  } catch {
    return "urgensi";
  }
}

function recordValues(value: AlternativeValue, method: RecordedInput["method"], recordedAt: string): AlternativeValue {
  const inputEvidence = Object.fromEntries([...KRITERIA_URGENSI, "C9", "RAB"].map(
    (code) => [code, { method, recordedAt }],
  ));
  return { ...value, inputEvidence };
}

export function DSSProvider({ children }: { children: React.ReactNode }) {
  const [datasetId, setDatasetIdState] = useState<string>("ilustratif");
  const [role, setRole] = useState<Role>("admin");
  const [activeMapMode, setActiveMapModeState] = useState<MapMode>("urgensi");
  const setActiveMapMode = useCallback((mode: MapMode) => {
    if (!MAP_MODES.includes(mode)) return;
    setActiveMapModeState(mode);
    try {
      window.localStorage.setItem(MAP_MODE_KEY, mode);
    } catch {
      /* preferensi tampilan tidak wajib tersimpan */
    }
  }, []);
  const [selectedAltId, setSelectedAltId] = useState<string>("A3");

  const initialData = rawDatasets.ilustratif;
  const [plafonPerFase, setPlafonPerFase] = useState<number>(initialData.plafon_per_fase_rp || 15_000_000);
  const [c9MinFase1, setC9MinFase1] = useState<number>(initialData.c9_min_fase1 || 3);
  const [values, setValues] = useState(initialData.values);
  const [pairwise, setPairwise] = useState(initialData.pairwise || []);

  // "Skenario Saya": salinan preset yang boleh ditambah/dihapus titiknya.
  const [scenarioAlts, setScenarioAlts] = useState<Alternative[] | null>(null);
  const [scenarioPreset, setScenarioPreset] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const [project, setProject] = useState<SurveyProject | null>(null);
  const [savedProjects, setSavedProjects] = useState<SavedSurvey[]>([]);
  const [legacyAvailable, setLegacyAvailable] = useState(false);
  const [storageError, setStorageError] = useState<string | null>(null);
  const [draftLatLng, setDraftLatLng] = useState<[number, number] | null>(null);
  const [pickMode, setPickMode] = useState(false);
  const [reviewsByContext, setReviewsByContext] = useState<Record<string, Reviews>>({});

  const baseData = rawDatasets[datasetId] ?? rawDatasets.ilustratif;
  const emptyAlternatives = useMemo<Alternative[]>(() => [], []);
  const alternatives = project && !project.ready ? emptyAlternatives : scenarioAlts ?? baseData.alternatives;

  const applyScenario = useCallback((s: ScenarioState) => {
    setDatasetIdState(s.preset);
    setScenarioAlts(s.alternatives);
    setScenarioPreset(s.preset);
    setValues(s.values);
    setPairwise(s.pairwise);
    setPlafonPerFase(s.plafonPerFase);
    setC9MinFase1(s.c9MinFase1);
    setSelectedAltId((current) => s.alternatives.some((alt) => alt.id === current)
      ? current
      : s.alternatives.find((alt) => alt.id === "A3")?.id ?? s.alternatives[0]?.id ?? "A3");
    setStorageError(null);
  }, []);

  const importScenario = (s: ScenarioState) => {
    if (!saveScenario(s)) {
      setStorageError(storageErrorMessage);
      return false;
    }
    applyScenario(s);
    return true;
  };

  const applySavedProject = useCallback(({ id, name, photoScope, scenario: saved }: SavedSurvey) => {
    applyScenario(saved);
    setProject({
      id, name, photoScope, ready: true, calculated: true, saved: true,
      points: saved.alternatives.map((alt) => toPointDraft(alt, saved.values[alt.id])),
      budget: compact(saved.plafonPerFase),
    });
  }, [applyScenario]);

  useEffect(() => {
    setReviewsByContext(loadWorkflowReviews());
    setActiveMapModeState(readMapMode());
    const stored = loadScenario();
    setLegacyAvailable(Boolean(stored && "scenario" in stored));
    try {
      const library = readSurveyLibrary();
      setSavedProjects(library.projects);
      const active = library.projects.find(({ id }) => id === library.active);
      if (active) {
        applySavedProject(active);
        setHydrated(true);
        return;
      }
      if (library.active === null) {
        setHydrated(true);
        return;
      }
    } catch {
      setStorageError("Daftar skenario bernama tidak bisa dibaca.");
    }
    if (stored && "scenario" in stored) applyScenario(stored.scenario);
    if (stored && "error" in stored) setStorageError(`Skenario tersimpan tidak bisa dipulihkan. ${stored.error}`);
    setHydrated(true);
  }, [applyScenario, applySavedProject]);

  const scenario = useMemo<ScenarioState | null>(() => {
    if (!scenarioAlts) return null;
    return {
      version: SCENARIO_VERSION,
      preset: scenarioPreset ?? datasetId,
      alternatives: scenarioAlts,
      values,
      pairwise,
      plafonPerFase,
      c9MinFase1,
    };
  }, [scenarioAlts, scenarioPreset, datasetId, values, pairwise, plafonPerFase, c9MinFase1]);

  useEffect(() => {
    if (!hydrated || !scenario || project) return;
    if (!saveScenario(scenario)) {
      setStorageError(storageErrorMessage);
      return;
    }
    setLegacyAvailable(true);
    try {
      const library = readSurveyLibrary();
      if (library.active === null && !writeSurveyLibrary(library.projects)) setStorageError(storageErrorMessage);
    } catch {
      // A legacy scenario remains usable if the named library cannot be read.
    }
  }, [hydrated, scenario, project]);

  const persistScenarioValues = (updates: Record<string, AlternativeValue> = {}, budget = plafonPerFase) => {
    if (project) return false;
    const current = scenario ?? cloneFromPreset(
      { ...baseData, id: datasetId },
      values,
      pairwise,
      plafonPerFase,
      c9MinFase1,
    );
    const recordedAt = new Date().toISOString();
    const importedValues = Object.fromEntries(Object.entries(updates).map(([id, value]) => [
      id, recordValues(value, "csv", recordedAt),
    ]));
    const next = { ...current, plafonPerFase: budget, values: { ...current.values, ...importedValues } };
    if (!saveScenario(next)) {
      setStorageError(storageErrorMessage);
      return false;
    }
    setScenarioAlts(next.alternatives);
    setScenarioPreset(next.preset);
    setValues(next.values);
    setPlafonPerFase(budget);
    setStorageError(null);
    return true;
  };

  const restorePresetValues = (next: SolveDatasetInput) => {
    setPlafonPerFase(next.plafon_per_fase_rp || 15_000_000);
    setC9MinFase1(next.c9_min_fase1 || 3);
    setValues(next.values);
    setPairwise(next.pairwise ?? []);
  };

  const setDatasetId = (newId: string) => {
    setDatasetIdState(newId);
    const next = rawDatasets[newId] ?? rawDatasets.ilustratif;
    restorePresetValues(next);
    if (next.alternatives.length > 0) {
      setSelectedAltId((current) => next.alternatives.some((alt) => alt.id === current)
        ? current
        : next.alternatives.find((alt) => alt.id === "A3")?.id ?? next.alternatives[0].id);
    }
  };

  const startScenario = () => {
    const current = rawDatasets[datasetId] ?? rawDatasets.ilustratif;
    const cloned = cloneFromPreset(
      { ...current, id: datasetId },
      values,
      pairwise,
      plafonPerFase,
      c9MinFase1
    );
    setScenarioAlts(cloned.alternatives);
    setScenarioPreset(datasetId);
    setStorageError(null);
  };

  const discardScenario = () => {
    if (!clearScenario()) {
      setStorageError("Skenario gagal dihapus dari penyimpanan browser.");
      return;
    }
    setScenarioAlts(null);
    setScenarioPreset(null);
    setLegacyAvailable(false);
    setDraftLatLng(null);
    setPickMode(false);
    setStorageError(null);
    const next = rawDatasets[datasetId] ?? rawDatasets.ilustratif;
    restorePresetValues(next);
    setSelectedAltId(next.alternatives[0]?.id ?? "A3");
  };

  const addAlternative = (alt: Alternative, value: AlternativeValue) => {
    setScenarioAlts((prev) => [
      ...(prev ?? JSON.parse(JSON.stringify(baseData.alternatives))),
      alt,
    ]);
    setScenarioPreset((prev) => prev ?? datasetId);
    const addedValues = recordValues(value, "manual", new Date().toISOString());
    setValues((prev) => ({ ...prev, [alt.id]: addedValues }));
    setSelectedAltId(alt.id);
    setStorageError(null);
  };

  const removeAlternative = (id: string) => {
    if (!scenarioAlts) return;
    if (scenarioAlts.length <= 1) {
      setStorageError("Minimal satu segmen harus tersisa di skenario.");
      return;
    }
    const nextAlts = scenarioAlts.filter((a) => a.id !== id);
    setScenarioAlts(nextAlts);
    setValues((prev) => {
      const copy = { ...prev };
      delete copy[id];
      return copy;
    });
    if (selectedAltId === id) setSelectedAltId(nextAlts[0]?.id ?? "");
    setStorageError(null);
  };

  const updateValue = (id: string, code: string, next: number) => {
    if (!validCriterionValue(code, next)) return;
    const recordedAt = new Date().toISOString();
    setValues((prev) => {
      const value = prev[id] ?? { kriteria: {}, c9: 3, biaya_rp: 0 };
      const old = code === "C9" ? value.c9 : code === "RAB" ? value.biaya_rp : value.kriteria[code];
      if (old === next) return prev;

      const fields = code === "C9" ? { c9: next } : code === "RAB" ? { biaya_rp: next } : {
        kriteria: { ...value.kriteria, [code]: next },
      };
      return {
        ...prev,
        [id]: {
          ...value,
          ...fields,
          inputEvidence: { ...value.inputEvidence, [code]: { method: "manual", recordedAt } },
        },
      };
    });
  };

  const updatePairwiseScore = (
    kelompok: string,
    level: string,
    critA: string,
    critB: string,
    val: number
  ) => {
    updateProject((current) => ({ ...current }));
    setPairwise((prev) => {
      const copy = [...prev];
      const idx = copy.findIndex(
        (p) =>
          p.kelompok === kelompok &&
          p.level === level &&
          ((p.kriteria_a === critA && p.kriteria_b === critB) ||
            (p.kriteria_a === critB && p.kriteria_b === critA))
      );
      if (idx >= 0) {
        if (copy[idx].kriteria_a === critA) {
          copy[idx] = { ...copy[idx], nilai_saaty_a_vs_b: val };
        } else {
          copy[idx] = { ...copy[idx], nilai_saaty_a_vs_b: 1 / val };
        }
      } else {
        copy.push({
          kelompok,
          level,
          kriteria_a: critA,
          kriteria_b: critB,
          nilai_saaty_a_vs_b: val,
        });
      }
      return copy;
    });
  };

  const updateProject = (update: (current: SurveyProject) => SurveyProject) => {
    setProject((current) => {
      if (!current) return current;
      const next = update(current);
      return next === current ? current : { ...next, ready: false, saved: false };
    });
  };

  const createProject = (copy: boolean, presetId: "ilustratif" | "naskah_uts" = "ilustratif") => {
    const base = rawDatasets[presetId] ?? rawDatasets.ilustratif;
    restorePresetValues(base);
    setDatasetIdState(base.id);
    setScenarioPreset(base.id);
    setScenarioAlts([]);
    if (!copy) setValues({});
    setSelectedAltId("");
    setDraftLatLng(null);
    setPickMode(false);
    setStorageError(null);
    const id = crypto.randomUUID();
    const defaultName = copy
      ? (presetId === "naskah_uts" ? "Salinan Naskah UTS" : "Salinan Preset Jatinangor")
      : "Survei baru";
    setProject({
      id, photoScope: id, name: defaultName,
      points: copy ? base.alternatives.map((alt) => toPointDraft(alt, base.values[alt.id])) : [],
      budget: copy ? compact(base.plafon_per_fase_rp) : "",
      ready: false, calculated: false, saved: false,
    });
  };

  const persistActiveProject = (id?: string | null) => {
    try {
      const library = readSurveyLibrary();
      if (!writeSurveyLibrary(library.projects, id)) return false;
      setSavedProjects(library.projects);
      return true;
    } catch {
      return false;
    }
  };

  const openProject = (id: string) => {
    const entry = savedProjects.find((saved) => saved.id === id);
    if (!entry) return;
    applySavedProject(entry);
    if (!persistActiveProject(id)) setStorageError("Pilihan skenario tidak tersimpan untuk muat ulang.");
  };

  const openLegacy = () => {
    const stored = loadScenario();
    if (!stored || !("scenario" in stored)) {
      setStorageError("Skenario Saya lama tidak bisa dibuka dari perangkat ini.");
      return;
    }
    if (!persistActiveProject()) {
      setStorageError("Pilihan skenario tidak bisa disimpan.");
      return;
    }
    setProject(null);
    applyScenario(stored.scenario);
  };

  const returnToPreset = (presetId: "ilustratif" | "naskah_uts" = "ilustratif") => {
    if (!persistActiveProject(null)) {
      setStorageError("Pilihan skenario tidak bisa disimpan.");
      return;
    }
    setProject(null);
    setScenarioAlts(null);
    setScenarioPreset(null);
    setDatasetId(presetId);
    const presetAlternatives = rawDatasets[presetId]?.alternatives ?? [];
    setSelectedAltId((current) => presetAlternatives.some((alt) => alt.id === current)
      ? current
      : presetAlternatives.find((alt) => alt.id === "A3")?.id ?? presetAlternatives[0]?.id ?? "A3");
    setStorageError(null);
  };

  const calculateProject = () => {
    if (!project) return [];
    const errors: string[] = [];
    const budget = parseNumber(project.budget);
    if (!validCriterionValue("RAB", budget) || budget === 0) errors.push("Isi plafon per fase dalam rupiah utuh, lebih dari nol.");
    if (project.points.length < 2) errors.push("Tambahkan minimal dua titik agar urgensinya bisa dibandingkan.");
    const validAlternatives: Alternative[] = [];
    const validValues: Record<string, AlternativeValue> = {};
    const recordedAt = new Date().toISOString();
    for (const point of project.points) {
      const checked = validateDraft(point, [], true);
      if (!checked.ok) {
        errors.push(`${point.nama_segmen} (${point.id}) · ${checked.errors.join(" ")}`);
        continue;
      }
      const original = baseData.alternatives.find((alt) => alt.id === point.id && alt.nama_segmen === point.nama_segmen);
      validAlternatives.push(original ? { ...checked.alternative, karakteristik: original.karakteristik } : checked.alternative);
      const before = values[point.id];
      const evidence = { ...(before?.inputEvidence ?? {}) };
      for (const code of [...KRITERIA_URGENSI, "C9", "RAB"]) {
        const read = (row?: AlternativeValue) => code === "C9" ? row?.c9 : code === "RAB" ? row?.biaya_rp : row?.kriteria[code];
        if (read(before) !== read(checked.value)) evidence[code] = { method: "manual", recordedAt };
      }
      validValues[point.id] = { ...checked.value, inputEvidence: evidence };
    }
    if (errors.length || budget === null) return errors;

    setScenarioAlts(validAlternatives);
    setValues(validValues);
    setPlafonPerFase(budget);
    setSelectedAltId(validAlternatives[0].id);
    setProject({ ...project, ready: true, calculated: true, saved: false });
    return [];
  };

  const saveProject = (name: string, asCopy = false) => {
    if (!project?.ready || !scenario || !name.trim()) return false;
    const id = asCopy ? crypto.randomUUID() : project.id;
    const entry = { id, name: name.trim(), photoScope: project.photoScope, scenario };
    try {
      const existing = readSurveyLibrary().projects;
      const next = [entry, ...existing.filter((saved) => saved.id !== id)];
      if (!writeSurveyLibrary(next, id)) throw new Error(storageErrorMessage);
      setSavedProjects(next);
      setProject({ ...project, id, name: entry.name, saved: true });
      setStorageError(null);
      return true;
    } catch {
      setStorageError(storageErrorMessage);
      return false;
    }
  };

  const resetDataset = () => {
    if (project) return;
    if (scenarioAlts) {
      discardScenario();
      return;
    }
    restorePresetValues(baseData);
  };

  const currentDatasetInput = useMemo<SolveDatasetInput>(() => {
    return {
      ...baseData,
      alternatives,
      values,
      pairwise,
      overrides: {
        plafonPerFase,
        c9MinFase1,
        strictC9Filter: datasetId === "naskah_uts",
      },
    };
  }, [baseData, alternatives, values, pairwise, plafonPerFase, c9MinFase1, datasetId]);

  const result = useMemo<FullDSSResult>(() => {
    return solveDataset(currentDatasetInput);
  }, [currentDatasetInput]);

  const workflowInput = useMemo(() => buildWorkflowInput({
    hydrated,
    datasetId,
    dataset: currentDatasetInput,
    result,
    scenario,
    project,
    plafonPerFase,
    c9MinFase1,
    reviewsByContext,
  }), [hydrated, datasetId, currentDatasetInput, result, scenario, project, plafonPerFase, c9MinFase1, reviewsByContext]);

  const workflow = useMemo(() => deriveWorkflow(workflowInput), [workflowInput]);

  const acknowledgeStep = useCallback((step: Step) => {
    setReviewsByContext((prev) => {
      const nextForContext = acknowledge(workflowInput, step);
      const next = { ...prev, [workflowInput.contextId]: nextForContext };
      saveWorkflowReviews(next);
      return next;
    });
  }, [workflowInput]);

  return (
    <DSSContext.Provider
      value={{
        datasetId,
        hydrated,
        setDatasetId,
        dataset: currentDatasetInput,
        baselineDataset: baseData,
        result,
        role,
        setRole,
        activeMapMode,
        setActiveMapMode,
        selectedAltId,
        setSelectedAltId,
        plafonPerFase,
        setPlafonPerFase,
        c9MinFase1,
        setC9MinFase1,
        updateCriterionValue: updateValue,
        updateC9Value: (id, value) => updateValue(id, "C9", value),
        updateCostValue: (id, value) => updateValue(id, "RAB", value),
        updatePairwiseScore,
        resetDataset,
        scenario,
        persistScenarioValues,
        startScenario,
        discardScenario,
        importScenario,
        addAlternative,
        removeAlternative,
        draftLatLng,
        setDraftLatLng,
        pickMode,
        setPickMode,
        storageError,
        project,
        savedProjects,
        legacyAvailable,
        openLegacy,
        createProject,
        openProject,
        returnToPreset,
        setProjectBudget: (budget) => updateProject((current) => current.budget === budget ? current : { ...current, budget }),
        putProjectPoint: (point) => updateProject((current) => {
          const previous = current.points.find(({ id }) => id === point.id);
          if (previous && JSON.stringify(previous) === JSON.stringify(point)) return current;
          return {
            ...current,
            points: previous
              ? current.points.map((item) => item.id === point.id ? point : item)
              : [...current.points, point],
          };
        }),
        removeProjectPoint: (id) => updateProject((current) => ({ ...current, points: current.points.filter((point) => point.id !== id) })),
        calculateProject,
        saveProject,
        workflow,
        acknowledgeStep,
      }}
    >
      {children}
    </DSSContext.Provider>
  );
}

export function useDSS(): DSSContextType {
  const ctx = useContext(DSSContext);
  if (!ctx) {
    throw new Error("useDSS must be used within a DSSProvider");
  }
  return ctx;
}
