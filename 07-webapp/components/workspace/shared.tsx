'use client';
import Link from 'next/link';
import { useEffect, useRef, type ReactNode } from 'react';
import { ArrowRight, CheckCircle2, Info } from 'lucide-react';
import { useWorkspace } from '@/components/workspace/store';
import { Dialog } from '@/components/workspace/dialog';
import { Formula, Substitution, Variables } from '@/components/workspace/explain';
import { traceFormula } from '@/lib/explain';
import { decisionReadiness } from '@/lib/planning-overview';
import { eligibility } from '@/lib/decision';
import { topsis, key, type Scenario } from '@/lib/analysis';
export const num = (n: number, d = 4) => n.toLocaleString('id-ID', { minimumFractionDigits: d, maximumFractionDigits: d });
export const display = (v: number | null | undefined, d = 4) => v == null ? '—' : num(v, d);
export const value = (v: string) => v.trim() === '' ? null : Number(v);
export const ratio = (v: number) => v < 1 ? `1/${Math.round(1 / v)}` : String(v);
export const stamp = () => new Date().toISOString();
export const label = (x: {
  id: string;
  name: string;
}) => x.name ? `${x.id} · ${x.name}` : x.id + ' · belum diisi';
export function download(name: string, content: string, mime = 'application/json') {
  const url = URL.createObjectURL(new Blob([content], { type: mime }));
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
export function Intro({ title, body, action }: {
  title: string;
  body: string;
  action?: ReactNode;
}) {
  return <div className="ws-intro-row">
    <div className="ws-intro">
      <p className="kicker">Ruang analisis / Jatinangor</p>
      <h1>
        {title}
      </h1>
      <p>
        {body}
      </p>
    </div>
    {action && <div className="ws-intro-action">
      {action}
    </div>}
  </div>;
}
export function Card({ title, children, sub }: {
  title: string;
  children: ReactNode;
  sub?: string;
}) {
  return <section className="ws-card">
    <div className="ws-card-heading">
      <h2>
        {title}
      </h2>
      {sub && <p>
        {sub}
      </p>}
    </div>
    {children}
  </section>;
}
export function Notice({ children }: {
  children: ReactNode;
}) {
  return <div className="ws-notice">
    <Info size={19} className="shrink-0" />
    <div>
      {children}
    </div>
  </div>;
}
export function Next({ href, children = 'Lanjutkan' }: {
  href: string;
  children?: ReactNode;
}) {
  return <Link className="ws-button primary21" href={href}>
    {children}
    <ArrowRight size={16} />
  </Link>;
}
export function Table({ children }: {
  children: ReactNode;
}) {
  return <div className="ws-table-scroll" tabIndex={0} aria-label="Tabel dapat digulir">
    <table className="ws-table">
      {children}
    </table>
  </div>;
}
export function Metric({ title, n, sub }: {
  title: string;
  n: ReactNode;
  sub: string;
}) {
  return <div className="ws-metric">
    <p>
      {title}
    </p>
    <span className="mono">
      {n}
    </span>
    <small>
      {sub}
    </small>
  </div>;
}
const steps = [['/skenario', 'Pilih use case'], ['/peta', 'Tinjau lokasi'], ['/ahp', 'Bobot AHP'], ['/matriks', 'Matriks'], ['/topsis', 'TOPSIS'], ['/anggaran', 'Anggaran'], ['/laporan', 'Laporan']];
export function Steps({ current }: {
  current: string;
}) {
  const { active: s } = useWorkspace();
  const d = decisionReadiness(s), r = d.r;
  const nav = useRef<HTMLElement>(null);
  const done = [!!(r.locations && r.definitions), s.locations.length > 0 && d.geo === s.locations.length, !!r.a?.consistent, d.values > 0 && r.missing.length === 0 && !!r.definitions, !!d.t?.discriminating, d.selectedValid, false];
  useEffect(() => {
    const el = nav.current, item = el?.querySelector<HTMLElement>('[aria-current="step"]');
    if (el && item) {
      const left = item.getBoundingClientRect().left - el.getBoundingClientRect().left + el.scrollLeft;
      el.scrollLeft = Math.max(0, left - (el.clientWidth - item.clientWidth) / 2);
    }
  }, [current]);
  return <div className="workflow-wrap33">
    <nav ref={nav} aria-label="Tahapan analisis" className="workflow21">
      {steps.map(([h, n], i) => <Link
        href={h}
        key={h}
        aria-current={h === current ? 'step' : undefined}
        aria-label={`${i + 1}. ${n}${done[i] ? ' · data tersedia' : ''}`}
      >
        <span className="step-index33">
          {done[i] && h !== current ? <CheckCircle2 size={15} /> : String(i + 1).padStart(2, '0')}
        </span>
        <span className="step-label33">
          {n}
        </span>
      </Link>)}
    </nav>
    <p className="workflow-hint33">Pilih skenario, tinjau lokasi, hitung prioritas, lalu rencanakan pemasangan.</p>
  </div>;
}
export type Trace = {
  title: string;
  formula: string;
  substitution: string;
  result: string;
  note?: string;
};
export const precise = (n: number) => Number(n.toPrecision(10)).toString();
export function TraceDialog({ trace, close }: {
  trace: Trace;
  close: () => void;
}) {
  return <Dialog title={trace.title} sub="Jejak perhitungan dari skenario aktif" onClose={close}>
    <div className="trace-block">
      <span className="kicker">01 / Rumus</span>
      <Formula tex={traceFormula(trace.formula).tex} />
      <Variables group={traceFormula(trace.formula).group} />
    </div>
    <div className="trace-block">
      <span className="kicker">02 / Substitusi angka</span>
      <Substitution value={trace.substitution} />
    </div>
    <section className="focal31">
      <p className="kicker">03 / Hasil</p>
      <h2 className="mono">
        {trace.result}
      </h2>
    </section>
    <aside className="trace-note35">
      <Info size={18} aria-hidden="true" />
      <div>
        <strong>
          {trace.note ? 'Interpretasi hasil' : 'Presisi perhitungan'}
        </strong>
        <p>
          {trace.note ?? 'Angka ditampilkan dengan pembulatan; perhitungan menggunakan presisi penuh.'}
        </p>
      </div>
    </aside>
  </Dialog>;
}
export function TraceButton({ trace, onClick, children }: {
  trace: Trace;
  onClick: (t: Trace) => void;
  children?: ReactNode;
}) {
  return <button
    type="button"
    className="trace-cell"
    title="Buka rumus dan substitusi"
    onClick={() => onClick(trace)}
  >
    {children ?? 'Lihat jejak'} <Info size={12} aria-hidden="true" />
  </button>;
}
export function Ranking({ s, onTrace, compact = false }: {
  s: Scenario;
  onTrace?: (t: Trace) => void;
  compact?: boolean;
}) {
  const t = topsis(s);
  return t ? <Table>
    <thead>
      <tr>
        <th>Rank</th>
        <th>Alternatif</th>
        <th>Skor preferensi</th>
        {!compact && <>
          <th>D+</th>
          <th>D−</th>
        </>}
        <th>Kelayakan</th>
      </tr>
    </thead>
    <tbody>
      {t.rows.map(l => <tr key={l.id} className={l.rank === 1 && t.discriminating ? 'top-rank31' : ''}>
        <td>
          <span className="rank31 mono">
            {String(l.rank).padStart(2, '0')}
          </span>
        </td>
        <th>
          {label(l)}
        </th>
        <td>
          <div className="ws-score">
            <div className="ws-bar">
              <span style={{ width: `${l.score * 100}%` }} />
            </div>
            {onTrace ? <TraceButton onClick={onTrace} trace={{
              title: `Skor preferensi ${l.id}`,
              formula: 'CC = D− / (D+ + D−)',
              substitution: l.positive + l.negative === 0 ? 'D+ = D− = 0' : `${precise(l.negative)} / (${precise(l.positive)} + ${precise(l.negative)})`,
              result: precise(l.score),
              note: l.positive + l.negative === 0 ? 'Tidak ada pemisahan; skor netral 0,5.' : `Peringkat ${l.rank} dari ${t.rows.length}. Skor relatif, bukan probabilitas.`
            }}>
              {num(l.score)}
            </TraceButton> : <span className="mono">
              {num(l.score)}
            </span>}
          </div>
        </td>
        {!compact && <>
          <td className="mono">
            {num(l.positive)}
          </td>
          <td className="mono">
            {num(l.negative)}
          </td>
        </>}
        <td>
          <span className={eligibility(l, s.minC9 ?? 3) ? 'status-warn31' : 'status-good31'}>
            {eligibility(l, s.minC9 ?? 3) ? 'Perlu perhatian' : l.technical === 'assumed' ? 'Layak simulasi' : 'Layak (input)'}
          </span>
        </td>
      </tr>)}
    </tbody>
  </Table> : <p className="ws-empty">Hasil belum tersedia.</p>;
}
