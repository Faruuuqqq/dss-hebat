"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { STEP_META, type Step } from "../../lib/workflow-status";
import { useDSS } from "../../lib/store";

interface StepActionsProps {
  current: Step;
  backHref: string;
  backLabel?: string;
  nextStep?: Step;
  nextHref?: string;
  nextLabel: string;
  onBeforeNext?: () => boolean;
}

export function StepActions({
  current,
  backHref,
  backLabel = "Kembali",
  nextStep,
  nextHref,
  nextLabel,
  onBeforeNext,
}: StepActionsProps) {
  const router = useRouter();
  const { workflow, acknowledgeStep } = useDSS();
  const blocker = workflow.reasons[current] ?? (nextStep ? workflow.reasons[nextStep] : null);
  const canProceed = workflow.canReview[current];
  const targetHref = nextHref ?? (nextStep ? STEP_META[nextStep].href : "/dashboard");

  function handleNext() {
    if (onBeforeNext && !onBeforeNext()) return;
    if (!canProceed) return;
    if (workflow.mode === "draft") {
      acknowledgeStep(current);
    }
    router.push(targetHref);
  }

  return (
    <div className="step-actions mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
      <Link href={backHref} className="btn btn-quiet">
        ← {backLabel}
      </Link>

      <div className="min-w-0 flex-1 text-center text-[12px] text-ink-soft">
        {!canProceed && blocker ? (
          <span role="status" className="text-danger">{blocker}</span>
        ) : workflow.status[current] === "complete" ? (
          <span>Tahap {STEP_META[current].label} sudah ditinjau.</span>
        ) : null}
      </div>

      <button
        type="button"
        className="btn btn-primary"
        disabled={!canProceed}
        onClick={handleNext}
      >
        {nextLabel} →
      </button>
    </div>
  );
}
