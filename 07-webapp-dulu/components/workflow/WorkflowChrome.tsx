"use client";

import { usePathname } from "next/navigation";
import { DecisionStepper } from "./DecisionStepper";
import { ScenarioContext } from "./ScenarioContext";
import type { Step } from "../../lib/workflow-status";

const STEP_BY_PATH: Record<string, Step> = {
  "/kriteria": "data",
  "/ahp": "weights",
  "/hasil": "ranking",
};

const WORKSPACE_PATHS = new Set([
  "/dashboard",
  "/kriteria",
  "/ahp",
  "/hasil",
  "/perbandingan",
  "/sensitivitas",
]);

const STEPPER_PATHS = new Set(["/dashboard", "/kriteria", "/ahp", "/hasil"]);

export function WorkflowChrome() {
  const pathname = usePathname();
  if (!WORKSPACE_PATHS.has(pathname)) return null;

  return (
    <>
      <ScenarioContext />
      {STEPPER_PATHS.has(pathname) && <DecisionStepper current={STEP_BY_PATH[pathname]} />}
    </>
  );
}
