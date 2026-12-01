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
  const isDashboard = pathname === "/dashboard";

  return (
    <>
      <ScenarioContext compact={isDashboard} />
      {STEPPER_PATHS.has(pathname) && (
        isDashboard
          ? <div className="hidden lg:block"><DecisionStepper current={STEP_BY_PATH[pathname]} /></div>
          : <DecisionStepper current={STEP_BY_PATH[pathname]} />
      )}
    </>
  );
}
