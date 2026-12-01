"use client";

import Link from "next/link";
import { useDSS } from "../lib/store";

const CONTEXT_STATS = [
  {
    value: ">98.000 jiwa",
    label: "Penduduk pada 12 desa",
    detail: "Kepadatan kantong permukiman mahasiswa mencapai >9.300 jiwa/km² (BPS Sumedang 2024).",
  },
  {
    value: "155 kasus",
    label: "Catatan kejahatan 2023",
    detail: "Naik dari 11 kasus (2022); Jatinangor termasuk 3 wilayah prioritas Polres Sumedang.",
  },
  {
    value: "4.250 kamar",
    label: "Kamar sewa di Hegarmanah",
    detail: "Kamera ETLE/Dishub terpusat di jalan utama; gang permukiman padat kos belum terpetakan.",
  },
];

const METHOD_ITEMS = [
  {
    name: "AHP",
    summary: "Menentukan tingkat kepentingan setiap faktor penilaian secara berpasangan.",
  },
  {
    name: "TOPSIS",
    summary: "Membandingkan lokasi berdasarkan kriteria dan bobot untuk menyusun peringkat urgensi.",
  },
  {
    name: "GIS",
    summary: "Membantu memahami konteks lokasi secara spasial: koridor, simpul, dan sebaran kandidat.",
  },
  {
    name: "Perencanaan bertahap",
    summary: "Mempertimbangkan urgensi, kesiapan teknis, dan anggaran saat menyusun rencana pemasangan.",
  },
];

const WORKFLOW_STEPS = [
  {
    title: "Data lokasi",
    body: "Kumpulkan kandidat titik dan nilai kriteria yang relevan, atau impor dari CSV.",
  },
  {
    title: "Pembobotan",
    body: "Tentukan kepentingan antarfaktor lewat perbandingan berpasangan yang konsisten.",
  },
  {
    title: "Peringkat urgensi",
    body: "Bandingkan lokasi terhadap solusi ideal untuk melihat urutan kebutuhan.",
  },
  {
    title: "Rencana pemasangan",
    body: "Susun fase pemasangan sesuai kesiapan teknis dan plafon anggaran.",
  },
];

export default function LandingPage() {
  const { project } = useDSS();
  const isDraft = Boolean(project && !project.ready);
  const dashboardUrl = isDraft ? "/dashboard#data-survei" : "/dashboard";

  return (
    <div className="landing">
      <div className="landing-frame">
        {/* 1. Hero section — Perkenalan SiPrioCCTV + Gambar Jatinangor */}
        <section aria-labelledby="hero-title" className="landing-hero">
          <div>
            <h1 id="hero-title" className="landing-title">
              <span>Prioritas CCTV di{" "}</span>
              <strong>Jatinangor</strong>
            </h1>
            <div className="mt-6 max-w-2xl space-y-5">
              <p className="text-[16px] leading-relaxed text-ink">
                SIPRIO CCTV membantu Anda mengevaluasi alternatif berdasarkan kriteria yang dipilih, mengolah penilaian,
                dan menyajikan hasil rekomendasi sebagai bahan pertimbangan dalam mengambil keputusan.
              </p>
              <div>
                <Link href={dashboardUrl} className="btn btn-primary">
                  Buka Dashboard
                </Link>
              </div>
            </div>
          </div>

          <figure className="overflow-hidden border border-line bg-surface">
            {/* eslint-disable-next-line @next/next/no-img-element -- aset ilustrasi lokal tim, sudah berukuran tetap */}
            <img
              src="/images/jatinangor-hero.jpg"
              alt="Ilustrasi koridor jalan permukiman mahasiswa Jatinangor dengan bangunan kos, pejalan kaki, dan kendaraan"
              width={1376}
              height={768}
              className="aspect-[43/24] h-auto w-full bg-sunken object-cover"
              decoding="async"
              loading="eager"
              fetchPriority="high"
            />
            <figcaption className="border-t border-line bg-ground px-3 py-2 font-mono text-[11px] text-ink-soft">
              Ilustrasi aset lokal tim · bukan foto lapangan · Kecamatan Jatinangor, Sumedang
            </figcaption>
          </figure>
        </section>

        {/* 2. Latar Belakang — Permasalahan yang Diselesaikan */}
        <section id="latar-belakang" className="landing-section mt-10" aria-labelledby="landing-background-title">
          <div className="landing-split">
            <div className="landing-split-copy">
              <h2 id="landing-background-title">Mengapa SiPrioCCTV dibutuhkan di Jatinangor?</h2>
              <p>
                Permukiman mahasiswa di Jatinangor dipenuhi gang sempit antar-indekos dengan penerangan jalan yang
                belum merata, sementara mobilitas pejalan dan kendaraan tetap tinggi hingga malam hari. Di sisi lain,
                anggaran pengadaan CCTV desa maupun kampus terbatas, sehingga pemasangan harus didahulukan pada titik
                yang paling rawan dan siap secara teknis.
              </p>
            </div>
            <div className="landing-hairline-grid landing-stats-grid">
              {CONTEXT_STATS.map((stat) => (
                <article key={stat.label} className="landing-hairline-card">
                  <div>
                    <p className="landing-stat-value">{stat.value}</p>
                    <h3 className="mt-1 text-sm font-semibold text-ink">{stat.label}</h3>
                  </div>
                  <p className="text-[13px] leading-relaxed text-ink-soft">{stat.detail}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 3. Tentang Sistem — Apa Itu SIPRIO CCTV? */}
        <section id="tentang" className="landing-section" aria-labelledby="landing-about-title">
          <div className="landing-split">
            <div className="landing-split-copy">
              <h2 id="landing-about-title">Apa itu SIPRIO CCTV?</h2>
              <p>
                SIPRIO CCTV adalah Sistem Pendukung Keputusan (<em>Decision Support System</em>) yang membantu pemerintah
                desa, pengelola kawasan, dan tim kampus menyusun prioritas titik pemasangan CCTV secara terukur—bukan
                berdasarkan tebakan. Setiap kandidat dinilai berdasarkan tingkat risiko, kepadatan aktivitas, kondisi
                spasial, kesiapan tiang/listrik, dan biaya.
              </p>
              <p className="mt-3 border-l-2 border-accent bg-surface px-3 py-2 text-[13px] leading-relaxed text-ink-soft">
                Sistem ini merupakan prototipe akademik. Contoh data pada aplikasi bersifat ilustratif; hasil
                rekomendasi bergantung pada data dan bobot yang Anda masukkan.
              </p>
            </div>
            <div className="landing-hairline-grid md:grid-cols-2">
              <article className="landing-hairline-card">
                <div>
                  <h3 className="text-sm font-semibold text-ink">Data rujukan resmi &amp; spasial</h3>
                  <p className="mt-2 text-[13px] leading-relaxed text-ink-soft">
                    Demografi kecamatan dan desa bersumber dari BPS &amp; E-Office Sumedang, catatan kejahatan dari rilis
                    Polres Sumedang, serta koordinat jalan dan kampus dari OpenStreetMap.
                  </p>
                </div>
              </article>
              <article className="landing-hairline-card">
                <div>
                  <h3 className="text-sm font-semibold text-ink">Evaluasi transparan &amp; dapat disesuaikan</h3>
                  <p className="mt-2 text-[13px] leading-relaxed text-ink-soft">
                    Seluruh kriteria, bobot penilaian, hingga plafon anggaran per fase dapat ditinjau dan diuji ulang
                    menggunakan data survei lapangan Anda sendiri di dalam dashboard.
                  </p>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* 4. Metode Pengambilan Keputusan */}
        <section id="metode-keputusan" className="landing-section" aria-labelledby="landing-decision-method-title">
          <div>
            <h2 id="landing-decision-method-title">Metode pengambilan keputusan</h2>
            <p className="mt-2 max-w-3xl text-sm leading-relaxed text-ink-soft">
              SIPRIO CCTV menggabungkan pembobotan faktor, perbandingan lokasi, konteks spasial, dan perencanaan
              anggaran. Rincian perhitungan tersedia di dalam dashboard, bukan di halaman pengantar ini.
            </p>
          </div>
          <div className="landing-hairline-grid landing-clusters-grid mt-6">
            {METHOD_ITEMS.map((item) => (
              <article key={item.name} className="landing-hairline-card">
                <div>
                  <h3 className="landing-card-kicker">{item.name}</h3>
                </div>
                <p className="text-[13px] leading-relaxed text-ink-soft">{item.summary}</p>
              </article>
            ))}
          </div>
        </section>

        {/* 5. Alur Kerja Sistem */}
        <section id="metode" className="landing-method" aria-labelledby="landing-method-title">
          <h2 id="landing-method-title">Alur kerja sistem</h2>
          <ol>
            {WORKFLOW_STEPS.map((step) => (
              <li key={step.title}>
                <strong className="text-ink">{step.title}</strong>
                <p>{step.body}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* 6. CTA — Mulai Eksplorasi */}
        <section id="eksplorasi" className="landing-section" aria-labelledby="landing-explore-title">
          <div className="landing-cta-band border-t-0 py-0">
            <div>
              <h2 id="landing-explore-title" className="headline text-ink">Mulai eksplorasi</h2>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-soft">
                Masuk ke dashboard untuk melihat peta prioritas, mengelola data kriteria, menyesuaikan bobot, serta
                menyusun rencana pemasangan CCTV sesuai anggaran.
              </p>
            </div>
            <Link href={dashboardUrl} className="btn btn-primary">Buka Dashboard</Link>
          </div>
        </section>
      </div>
    </div>
  );
}
