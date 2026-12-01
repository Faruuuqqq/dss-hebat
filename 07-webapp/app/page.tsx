"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { LandingAtlas } from "../components/map/LandingAtlas";
import { formatMillions, formatPhase, pct, presetLabel } from "../lib/format";
import { DATA_COLORS } from "../lib/palette";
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

const QUICK_PATHS = [
  {
    role: "Peta & peringkat",
    title: "Eksplorasi lokasi di peta GIS",
    body: "Lihat posisi segmen pada peta OpenStreetMap, radius cakupan 75 m, dan tambah titik baru.",
    href: "/dashboard",
    cta: "Buka dashboard",
  },
  {
    role: "Simulasi anggaran",
    title: "Uji perubahan plafon",
    body: "Bandingkan jadwal pemasangan antar-fase jika plafon per fase dinaikkan atau diturunkan.",
    href: "/perbandingan",
    cta: "Bandingkan skenario",
  },
  {
    role: "Survei lapangan",
    title: "Ubah nilai & impor CSV",
    body: "Perbarui pengukuran C1–C9 serta estimasi biaya per titik, lalu simpan sebagai skenario.",
    href: "/kriteria",
    cta: "Edit Data Kriteria",
  },
  {
    role: "Audit metode",
    title: "Periksa bobot & stabilitas",
    body: "Telusuri matriks perbandingan AHP dan uji ketahanan peringkat terhadap ±20% perubahan bobot.",
    href: "/sensitivitas",
    cta: "Lihat uji sensitivitas",
  },
];

export default function LandingPage() {
  const { dataset, result, scenario, project, c9MinFase1 } = useDSS();
  const [choice, setChoice] = useState<{ dataset: typeof dataset; phase: number | null; id?: string }>();
  const { allocation } = result;
  const isDraft = Boolean(project && !project.ready);
  const phases = Object.keys(allocation.subtotals).map(Number).sort((a, b) => a - b);
  const hasUnallocated = allocation.excludedCount > 0;
  const current = choice?.dataset === dataset ? choice : undefined;
  const phase = current ? current.phase : phases[0] ?? null;
  const rows = allocation.items.filter((item) => item.fase === phase);
  const selectedId = current?.id ?? rows[0]?.alternatif_id;

  const atlasPoints = useMemo(() => result.topsis.sortedIndices.map((index) => ({
    alternative: dataset.alternatives[index],
    rank: result.topsis.rankings[index],
  })), [dataset.alternatives, result.topsis]);
  const phaseIds = new Set(rows.map((item) => item.alternatif_id));

  const weights = result.ahp.weights;
  const clusterGroups = [
    {
      name: "Risiko",
      tone: DATA_COLORS.danger,
      share: (weights.C1 ?? 0) + (weights.C3 ?? 0),
      codes: "C1 Kerawanan · C3 Defisiensi penerangan",
      summary: "Menangkap rekam jejak insiden dan kondisi gelap jalan permukiman pada malam hari.",
    },
    {
      name: "Paparan Aktivitas",
      tone: DATA_COLORS.accentInk,
      share: (weights.C2 ?? 0) + (weights.C5 ?? 0) + (weights.C8 ?? 0),
      codes: "C2 Mobilitas malam · C5 Kepadatan kos · C8 POI rentan",
      summary: "Mengukur intensitas pejalan malam, jumlah penghuni indekos, dan fasilitas vital radius 150 m.",
    },
    {
      name: "Karakteristik Spasial",
      tone: DATA_COLORS.ink,
      share: (weights.C4 ?? 0) + (weights.C6 ?? 0) + (weights.C7 ?? 0),
      codes: "C4 Coverage · C6 Simpul jalan · C7 Jarak CCTV terdekat",
      summary: "Menilai efektivitas sudut pandang kamera, jumlah cabang simpang, dan area blank spot.",
    },
    {
      name: "Kendala & Anggaran",
      tone: DATA_COLORS.warn,
      share: null as number | null,
      codes: `C9 Kelayakan ≥ ${c9MinFase1}/5 · Plafon ${formatMillions(allocation.plafonPerFase)}/fase`,
      summary: "Menentukan kelayakan tiang/listrik serta mengatur segmen ke Fase 1, 2, atau 3 sesuai pagu.",
    },
  ];

  function selectPoint(id: string) {
    const item = allocation.items.find(({ alternatif_id }) => alternatif_id === id);
    if (item) setChoice({ dataset, phase: item.fase, id });
  }

  const dashboardUrl = isDraft ? "/dashboard#data-survei" : "/dashboard";

  return (
    <div className="landing">
      <div className="landing-frame">
        <section aria-labelledby="hero-title" className="landing-hero">
          <h1 id="hero-title" className="landing-title">
            <span>Prioritas CCTV di{" "}</span>
            <strong>Jatinangor</strong>
          </h1>
          <div className="landing-intro">
            <p>Bandingkan lokasi dan tentukan CCTV mana yang bisa dipasang lebih dulu sesuai anggaran.</p>
            <Link href={dashboardUrl} className="btn btn-primary">{isDraft ? "Lanjutkan draf" : "Buka dashboard"}</Link>
          </div>
        </section>

        {isDraft ? <section className="landing-draft" aria-labelledby="landing-draft-title">
          <h2 id="landing-draft-title">{project?.name}</h2>
          <p>Hitung prioritas dari data surveimu untuk melihat peta dan rencana pemasangan.</p>
        </section> : <section className="landing-board" data-ui aria-labelledby="contoh-keputusan">
          <LandingAtlas points={atlasPoints} phaseIds={phaseIds} selectedId={selectedId} onSelect={selectPoint} />
          <div className="landing-ledger">
            <header>
              <h2 id="contoh-keputusan">Rencana pemasangan</h2>
              <p className="landing-source"><span>[SIMULASI]</span> {project?.name ?? (scenario ? "Skenario Saya" : dataset.id === "ilustratif" ? "Preset Jatinangor" : presetLabel(dataset.id))}</p>
            </header>
            <div className="landing-phases" role="group" aria-label="Pilih fase pemasangan">
              {phases.map((value) => <button key={value} type="button" aria-pressed={phase === value}
                onClick={() => setChoice({ dataset, phase: value })}>Fase {value}</button>)}
              {hasUnallocated && <button type="button" aria-pressed={phase === null}
                onClick={() => setChoice({ dataset, phase: null })}>Belum teralokasi</button>}
            </div>

            {phase !== null && <dl className="landing-budget" aria-live="polite">
              <div><dt>Terpakai</dt><dd>{formatMillions(allocation.subtotals[phase] ?? 0)}</dd></div>
              <div><dt>Sisa plafon</dt><dd>{formatMillions(allocation.remainingBudget[phase] ?? allocation.plafonPerFase)}</dd></div>
            </dl>}

            <ul className="landing-sites" aria-label={formatPhase(phase)}>
              {rows.map((item) => <li key={item.alternatif_id}>
                <button type="button" aria-pressed={selectedId === item.alternatif_id} onClick={() => selectPoint(item.alternatif_id)}>
                  <span className="landing-rank" aria-label={`Peringkat ${item.ranking}`}>{item.ranking}</span>
                  <span>{item.nama_segmen}</span>
                  <span className="landing-cost">{formatMillions(item.biaya_rp)}</span>
                </button>
              </li>)}
            </ul>
            {!rows.length && <p className="text-ink-soft">Belum ada titik untuk ditampilkan.</p>}
            {selectedId && <Link className="landing-details" href={`/hasil?segmen=${encodeURIComponent(selectedId)}#alasan-prioritas`}>
              Lihat alasan lokasi terpilih
            </Link>}
          </div>
        </section>}

        <section id="metode" className="landing-method" aria-labelledby="landing-method-title">
          <h2 id="landing-method-title">Dari survei ke pemasangan</h2>
          <ol>
            <li><strong>Nilai kondisi lokasi</strong><p>Catat kerawanan, mobilitas malam, penerangan, dan kondisi jalan.</p></li>
            <li><strong>Bandingkan urgensi</strong><p>AHP memberi bobot pada kriteria. TOPSIS mengurutkan lokasi.</p></li>
            <li><strong>Susun fase</strong><p>Cocokkan biaya dan kesiapan teknis dengan plafon setiap fase.</p></li>
          </ol>
        </section>

        <section id="konteks" className="landing-section" aria-labelledby="landing-context-title">
          <div className="landing-split">
            <div className="landing-split-copy">
              <h2 id="landing-context-title">Mengapa penempatan CCTV di Jatinangor perlu diprioritaskan?</h2>
              <p>
                Pertumbuhan kawasan indekos di sekitar kampus membuat aktivitas malam di gang permukiman semakin padat,
                sementara kamera pengawas publik masih terpusat di jalan raya. Dengan pagu dana desa atau hibah yang
                terbatas tiap tahun, pemilihan lokasi tidak cukup mengandalkan perkiraan sepihak.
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

        <section id="kriteria" className="landing-section" aria-labelledby="landing-criteria-title">
          <div className="landing-section-head">
            <div>
              <h2 id="landing-criteria-title">Sembilan kriteria yang membentuk peringkat</h2>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-soft">
                Delapan kriteria urgensi (C1–C8) dibobotkan lewat AHP dan diurutkan dengan TOPSIS, sedangkan kelayakan
                teknis (C9) dan biaya RAB menyaring jadwal pemasangan.
              </p>
            </div>
            <Link href="/ahp" className="landing-card-link">Lihat &amp; ubah bobot AHP</Link>
          </div>
          <div className="landing-hairline-grid landing-clusters-grid mt-6">
            {clusterGroups.map((cluster) => (
              <article key={cluster.name} className="landing-hairline-card">
                <div>
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="landing-card-kicker">
                      <i style={{ background: cluster.tone }} aria-hidden="true" />
                      {cluster.name}
                    </h3>
                    {cluster.share !== null && (
                      <span className="tnum text-sm font-bold text-ink">{pct(cluster.share, 1)}</span>
                    )}
                  </div>
                  <p className="mt-2 text-[13px] font-semibold text-ink-soft">{cluster.codes}</p>
                </div>
                <p className="text-[13px] leading-relaxed text-ink-soft">{cluster.summary}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="jalur-kerja" className="landing-section" aria-labelledby="landing-paths-title">
          <div className="landing-section-head">
            <div>
              <h2 id="landing-paths-title">Mulai sesuai kebutuhan Anda</h2>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-soft">
                Pilih jalur kerja untuk meninjau rekomendasi saat ini, mencoba skenario anggaran lain, atau memperbarui
                angka survei lapangan.
              </p>
            </div>
          </div>
          <div className="landing-hairline-grid landing-paths-grid mt-6">
            {QUICK_PATHS.map((item) => (
              <article key={item.href} className="landing-hairline-card">
                <div>
                  <p className="text-[13px] font-semibold text-primary">{item.role}</p>
                  <h3 className="mt-1.5 text-base font-semibold text-ink">{item.title}</h3>
                  <p className="mt-2 text-[13px] leading-relaxed text-ink-soft">{item.body}</p>
                </div>
                <Link href={item.href} className="landing-card-link">{item.cta}</Link>
              </article>
            ))}
          </div>
        </section>

        <section id="bukti" className="landing-section" aria-labelledby="landing-evidence-title">
          <div className="landing-split">
            <div className="landing-split-copy">
              <h2 id="landing-evidence-title">Sumber data dan batas simulasi</h2>
              <p>
                Transparansi data dijaga agar pembaca dapat membedakan angka acuan resmi dari nilai estimasi yang masih
                membutuhkan pengukuran langsung di lapangan.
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
                  <h3 className="text-sm font-semibold text-ink">Status [SIMULASI] per segmen</h3>
                  <p className="mt-2 text-[13px] leading-relaxed text-ink-soft">
                    Nilai C1–C9 dan RAB pada 5 segmen kandidat merupakan estimasi terdokumentasi sampai survei
                    counting malam, uji tiang/listrik, dan penawaran biaya selesai dilakukan.
                  </p>
                </div>
                <Link href="/kriteria" className="landing-card-link">Periksa &amp; ubah data segmen</Link>
              </article>
            </div>
          </div>
        </section>

        <div className="landing-cta-band">
          <p className="text-base font-semibold text-ink">Siap meninjau peta GIS dan menyusun jadwal pemasangan?</p>
          <Link href={dashboardUrl} className="btn btn-primary">{isDraft ? "Lanjutkan draf" : "Buka dashboard"}</Link>
        </div>
      </div>
    </div>
  );
}
