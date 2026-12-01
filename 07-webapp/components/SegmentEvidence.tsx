import type { AlternativeValue } from "../lib/engine/index";

const KRITERIA_URGENSI = ["C1", "C2", "C3", "C4", "C5", "C6", "C7", "C8"] as const;

function formatDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" });
}

export function SegmentEvidence({
  alternativeId,
  namaSegmen,
  nilai,
}: {
  alternativeId: string;
  namaSegmen: string;
  nilai: AlternativeValue;
}) {
  const rows = [...KRITERIA_URGENSI, "C9", "RAB"];

  return (
    <section aria-label="Sumber data & status" className="border border-line bg-ground p-4 sm:p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="headline text-ink">Sumber data &amp; status</h2>
        <span className="text-[12px] text-ink-soft">
          {alternativeId} · {namaSegmen}
        </span>
      </div>
      <p className="mt-1 text-[12px] text-ink-soft">Tanggal pengukuran belum tercatat.</p>

      <ul className="mt-3 divide-y divide-line-soft border-t border-line">
        {rows.map((code) => {
          const recorded = nilai.inputEvidence?.[code];
          return (
            <li key={code} className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 py-2 text-[12px]">
              <span className="font-semibold text-ink">{code} · {code === "RAB" ? "Biaya" : code === "C9" ? "Kelayakan" : "Nilai"}</span>
              {recorded ? (
                <span className="text-ink-soft">
                  {recorded.method === "csv" ? "Impor CSV" : "Input manual"} · Tanggal input{" "}
                  <time dateTime={recorded.recordedAt}>{formatDate(recorded.recordedAt)}</time>
                </span>
              ) : (
                <span className="text-ink-soft">Simulasi · belum ada input</span>
              )}
            </li>
          );
        })}
      </ul>

      <details className="mt-3 border-t border-line pt-3">
        <summary className="cursor-pointer text-[12px] font-semibold text-ink">
          Checklist survei {alternativeId}
        </summary>
        <ul className="mt-2 space-y-1 text-[12px] text-ink-soft">
          <li>Batas segmen dan titik pemasangan</li>
          <li>C2 counting malam dan C3 kondisi PJU</li>
          <li>C7 kamera aktif terdekat dan RAB terpasang</li>
        </ul>
      </details>
    </section>
  );
}
