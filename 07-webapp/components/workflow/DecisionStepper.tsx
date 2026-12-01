"use client";

import { useState } from "react";
import Link from "next/link";
import { STEPS, STEP_META, type Step, type StepStatus } from "../../lib/workflow-status";
import { useDSS } from "../../lib/store";

const STATUS_LABELS: Record<StepStatus, string> = {
  loading: "Memuat",
  blocked: "Belum siap",
  "needs-review": "Perlu ditinjau",
  complete: "Selesai",
};

const STATUS_MARKS: Record<StepStatus, string> = {
  loading: "…",
  blocked: "○",
  "needs-review": "●",
  complete: "✓",
};

export function DecisionStepper({ current }: { current?: Step }) {
  const { workflow } = useDSS();
  const [mobileOpen, setMobileOpen] = useState(false);
  const currentIndex = current ? STEPS.indexOf(current) : -1;

  return (
    <nav aria-label="Tahapan analisis" className="dss-stepper border-b border-line bg-ground">
      <div className="frame py-2.5">
        <div className="flex items-center justify-between gap-2 md:hidden">
          <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-ink-soft">
            {current
              ? `Langkah ${currentIndex + 1} dari ${STEPS.length} · ${STEP_META[current].label}`
              : "Alur 4 langkah keputusan"}
          </p>
          <button
            type="button"
            className="btn btn-quiet btn-sm"
            aria-expanded={mobileOpen}
            aria-controls="dss-stepper-list"
            onClick={() => setMobileOpen((prev) => !prev)}
          >
            {mobileOpen ? "Tutup tahap" : "Lihat semua"}
          </button>
        </div>

        <ol
          id="dss-stepper-list"
          className={`dss-stepper-list ${mobileOpen ? "mt-2.5 grid" : "hidden md:grid"}`}
        >
          {STEPS.map((step, index) => {
            const meta = STEP_META[step];
            const status = workflow.status[step];
            const isCurrent = step === current;
            return (
              <li key={step} className="dss-stepper-item" data-status={status} data-current={isCurrent}>
                <Link
                  href={meta.href}
                  aria-current={isCurrent ? "step" : undefined}
                  className="dss-stepper-link"
                  onClick={() => setMobileOpen(false)}
                >
                  <span className="dss-stepper-num" aria-hidden="true">
                    {status === "complete" ? "✓" : index + 1}
                  </span>
                  <span className="min-w-0">
                    <strong className="block truncate text-[13px] font-semibold text-ink">
                      {meta.label}
                    </strong>
                    <small className="dss-stepper-status">
                      <span aria-hidden="true">{STATUS_MARKS[status]}</span>{" "}
                      {STATUS_LABELS[status]}
                    </small>
                  </span>
                </Link>
              </li>
            );
          })}
        </ol>
      </div>
    </nav>
  );
}
