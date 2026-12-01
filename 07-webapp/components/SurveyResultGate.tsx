"use client";

import Link from "next/link";
import { useDSS } from "../lib/store";

export function SurveyResultGate({ children, title }: { children: React.ReactNode; title: string }) {
  const { project, hydrated } = useDSS();
  if (!hydrated) return <div className="frame py-8">
    <h1 className="display-2">{title}</h1>
    <p role="status" className="mt-4 text-sm text-ink-soft">Memuat hasil…</p>
  </div>;
  if (!project || project.ready) return children;
  return <div className="frame py-8">
    <h1 className="display-2">{project.calculated ? "Data berubah · Hitung ulang" : "Skenario belum dihitung"}</h1>
    <p className="mt-3 text-ink-soft">Periksa titik dan plafon di {project.name}, kemudian hitung prioritas untuk membuka hasil.</p>
    <Link href="/dashboard#data-survei" className="btn btn-primary mt-5">Buka data survei</Link>
  </div>;
}
