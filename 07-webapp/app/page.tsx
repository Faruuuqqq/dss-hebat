import type { Metadata } from "next";
import Link from "next/link";
import { OrbitDiagram } from "../components/OrbitDiagram";
import data from "../data/naskah-uts.json";
import { solveDataset, type SolveDatasetInput } from "../lib/engine/index";
import { formatMillions } from "../lib/format";

export const metadata: Metadata = {
  title: "SiPrioCCTV Jatinangor — Prioritas CCTV untuk Jatinangor",
  description: "Bandingkan kandidat CCTV, telusuri alasan peringkat, dan susun fase pemasangan di permukiman mahasiswa Jatinangor.",
};

const example = solveDataset(data as SolveDatasetInput).allocation;
const phaseOne = example.items.filter(({ fase }) => fase === 1);

const steps = [
  { title: "Tentukan bobot", body: "Gunakan AHP untuk membobotkan kriteria urgensi C1–C8.", link: "/ahp", action: "Lihat pembobotan" },
  { title: "Urutkan prioritas", body: "TOPSIS membandingkan segmen berdasarkan nilai kriteria dan bobotnya.", link: "/dashboard", action: "Lihat peta dan peringkat" },
  { title: "Susun fase pemasangan", body: "Kelayakan teknis C9 dan biaya menentukan fase untuk tiap segmen.", link: "/hasil", action: "Lihat alokasi" },
];

export default function LandingPage() {
  return (
    <div className="landing">
      <section aria-labelledby="hero-title" className="relative isolate overflow-hidden border-b border-line">
        <OrbitDiagram />
        <div className="frame relative py-8 md:py-14">
          <p className="text-sm font-semibold text-ink-soft">Simulasi akademik · Universitas Padjadjaran</p>
          <p className="wordmark mt-5" aria-hidden="true" translate="no">SiPrioCCTV</p>
          <div className="mt-5 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(350px,0.72fr)] lg:items-end lg:gap-14">
            <div>
              <h1 id="hero-title" className="display-1 max-w-xl text-balance">Prioritas CCTV untuk Jatinangor</h1>
              <p className="lead mt-4 max-w-lg text-pretty">
                Bandingkan titik, lihat alasan peringkat, dan susun pemasangan sesuai plafon di permukiman mahasiswa Jatinangor.
              </p>
              <div className="mt-6 flex flex-wrap gap-2">
                <Link href="/dashboard" className="btn btn-primary">Buka Dashboard</Link>
                <a href="#metode" className="btn btn-secondary">Lihat cara kerja</a>
              </div>
            </div>

            <section aria-labelledby="contoh-keputusan" className="landing-preview">
              <p className="text-[13px] font-semibold text-ink-soft">Simulasi Naskah UTS</p>
              <h2 id="contoh-keputusan" className="headline mt-2">Contoh keputusan</h2>
              <p className="mt-1 text-sm text-ink-soft">
                Fase 1 · <strong className="text-ink">{formatMillions(example.subtotals[1] ?? 0)}</strong> dari {formatMillions(example.plafonPerFase)}
              </p>
              <ol className="mt-4 divide-y divide-line border-y border-line">
                {phaseOne.map((item) => (
                  <li key={item.alternatif_id} className="grid grid-cols-[1.75rem_1fr_auto] items-baseline gap-2 py-2.5 text-[13px]">
                    <span className="tnum text-ink-soft">#{item.ranking}</span>
                    <strong>{item.alternatif_id} · {item.nama_segmen}</strong>
                    <span className="tnum whitespace-nowrap text-ink-soft">{formatMillions(item.biaya_rp)}</span>
                  </li>
                ))}
              </ol>
            </section>
          </div>
        </div>
      </section>

      <div className="frame pb-12">
        <section id="masalah" aria-labelledby="masalah-title" className="scroll-mt-20 py-9 md:py-12">
          <h2 id="masalah-title" className="display-2 text-balance">Dari daftar lokasi ke rencana pemasangan</h2>
          <p className="mt-3 max-w-2xl text-ink-soft">
            Setiap segmen punya tingkat urgensi, kesiapan teknis, dan biaya yang berbeda.
            SiPrioCCTV memperlihatkan bagaimana ketiganya membentuk urutan pemasangan di bawah plafon.
          </p>
        </section>

        <section id="metode" aria-labelledby="metode-title" className="scroll-mt-20 border-y border-line py-9 md:py-12">
          <h2 id="metode-title" className="display-2">Cara kerja</h2>
          <ol className="mt-6 grid gap-y-5 md:grid-cols-3 md:gap-x-8">
            {steps.map((step, index) => (
              <li key={step.title} className="border-t border-line pt-3">
                <h3 className="headline"><span className="mr-2 text-sm text-ink-soft">{index + 1}.</span>{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-soft">{step.body}</p>
                <Link href={step.link} className="mt-3 inline-flex min-h-11 items-center text-sm font-semibold text-primary underline underline-offset-4">
                  {step.action}
                </Link>
              </li>
            ))}
          </ol>
        </section>

        <section id="bukti" aria-labelledby="bukti-title" className="scroll-mt-20 grid gap-4 py-9 md:grid-cols-2 md:py-12">
          <h2 id="bukti-title" className="display-2 text-balance">Sumber dan batas data</h2>
          <div className="text-sm leading-relaxed text-ink-soft">
            <p>Nilai kriteria dan keluaran pada demo berstatus <strong>[SIMULASI]</strong>. Anggaran per titik adalah estimasi.
              Peta merujuk pada lokasi Jatinangor dan dokumentasi proyek mencatat kebutuhan verifikasi lapangan.</p>
            <p className="mt-3">Perhitungan kedua preset telah diuji terhadap angka acuan. Di Data Kriteria, kamu dapat memeriksa dan mengubah nilai masukan per segmen.</p>
            <Link href="/kriteria" className="mt-3 inline-flex min-h-11 items-center font-semibold text-primary underline underline-offset-4">
              Periksa Data Kriteria
            </Link>
          </div>
        </section>

        <section id="mulai" className="scroll-mt-20 flex flex-wrap items-center justify-between gap-4 border-t border-line py-6">
          <h2 className="headline">Jelajahi peta dan alasan penempatan</h2>
          <Link href="/dashboard" className="btn btn-primary">Buka Dashboard</Link>
        </section>
      </div>
    </div>
  );
}
