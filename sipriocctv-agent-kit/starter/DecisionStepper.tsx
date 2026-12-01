import type { Step, WorkflowView } from './workflow-status';
import './decision-stepper.css';

// Integration example: move styles to existing globals/design system if needed.
// Pass verified route targets including the actual plan section anchor.
const labels: Record<Step,string> = {
  data:'Data lokasi', weights:'Bobot kriteria', ranking:'Peringkat', plan:'Rencana pemasangan',
};
const statusLabels = {loading:'Memuat',blocked:'Belum siap','needs-review':'Perlu ditinjau',complete:'Selesai'} as const;
const steps = Object.keys(labels) as Step[];
export function DecisionStepper({current,view,hrefs}: {
  current:Step; view:WorkflowView; hrefs:Record<Step,string>;
}) {
  return <nav aria-label="Tahapan analisis" className="dss-stepper">
    <p className="dss-stepper-caption">Langkah {steps.indexOf(current)+1} dari {steps.length}</p>
    <ol>{steps.map((step,i)=><li key={step}>
      {/* For Next App Router use next/link, keeping semantic links. Allow inspection of blocked steps;
          the target screen must show a real blocker and recovery action. */}
      <a href={hrefs[step]} aria-current={step===current?'step':undefined}>
        <span className="dss-step-number" aria-hidden="true">{view.status[step]==='complete'?'✓':i+1}</span>
        <span><strong>{labels[step]}</strong><small>{statusLabels[view.status[step]]}</small></span>
      </a>
    </li>)}</ol>
  </nav>;
}
