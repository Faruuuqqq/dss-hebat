"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import preset from "../data/ilustratif.json";
import { AtlasPreview, type AtlasPoint } from "../components/landing/AtlasPreview";
import { ScenarioDialog } from "../components/workflow/ScenarioDialog";
import { solveDataset, type SolveDatasetInput } from "../lib/engine/index";
import { fmt, formatMillions } from "../lib/format";
import { useDSS } from "../lib/store";

const example = solveDataset(preset as unknown as SolveDatasetInput);
const phaseOne = example.allocation.items.filter(({ fase }) => fase === 1);
const cr = example.ahp.hierarchicalResult?.cluster.CR ?? example.ahp.flatResult?.CR;

const atlasPoints: AtlasPoint[] = example.alternatives.flatMap((alt, index) => {
  if (alt.lat === null || alt.lng === null) return [];
  const item = example.allocation.items.find(({ alternatif_id }) => alternatif_id === alt.id);
  return [{
    id: alt.id,
    nama: alt.nama_segmen,
    lat: alt.lat,
    lng: alt.lng,
    rank: example.topsis.rankings[index],
    cc: example.topsis.CC[index],
    fase: item?.fase ?? null,
  }];
});

const methodItems = [
  { title: "AHP", text: "Bandingkan kepentingan antar kriteria, lalu periksa konsistensi bobot yang dihasilkan.", href: "/ahp", action: "Buka pembobotan" },
  { title: "TOPSIS", text: "Urutkan kandidat dengan membandingkan nilainya terhadap profil lokasi ideal.", href: "/hasil#peringkat-urgensi", action: "Buka peringkat" },
  { title: "Peta lokasi", text: "Lihat posisi kandidat, kesiapan teknis, dan jaraknya ke CCTV terdekat.", href: "/dashboard#panel-peta", action: "Buka peta" },
  { title: "Alokasi fase", text: "Susun jadwal pemasangan berdasarkan urgensi, kesiapan teknis, dan plafon biaya.", href: "/hasil#rencana-pemasangan", action: "Buka rencana pemasangan" },
];

function exampleReason(id: string) {
  const index = example.alternatives.findIndex((item) => item.id === id);
  const peer = example.topsis.sortedIndices.find((candidate) => candidate !== index);
  if (peer === undefined) return "";
  const differences = example.topsis.V[index].map((value, column) => Math.abs(value - example.topsis.V[peer][column]));
  const strongest = differences.indexOf(Math.max(...differences));
  const criterion = example.criteria.find(({ kode }) => kode === example.topsisCriterionCodes[strongest]);
  return criterion && differences[strongest] > 0
    ? `Dibanding ${example.alternatives[peer].nama_segmen}, selisih terbesar setelah pembobotan ada pada ${criterion.nama.toLowerCase()}.`
    : "Nilai terbobot kedua lokasi sama.";
}

export default function LandingPage() {
  const { dataset, hydrated, project, workflow } = useDSS();
  const [exampleId, setExampleId] = useState<string>();
  const activeExample = hydrated && workflow.mode === "reference" && dataset.id === preset.id;
  const dashboardUrl = project && !project.ready ? "/dashboard#data-survei" : "/dashboard";
  const resultHref = (id: string) => `/hasil?segmen=${encodeURIComponent(id)}#alasan-prioritas`;

  return (
    <div className="landing landing-frame lp">
      <section aria-labelledby="hero-title" className="lp-hero">
        <div className="lp-hero-copy">
          <span className="lp-badge">Simulasi akademik · DSS Jatinangor</span>
          <h1 id="hero-title">Prioritas CCTV <span>di Jatinangor.</span></h1>
          <p className="lp-lead">
            Bandingkan kebutuhan tiap lokasi, telusuri alasan peringkat, dan susun fase pemasangan
            sesuai anggaran. Semua angka berasal dari matriks yang dapat Anda periksa.
          </p>
          <div className="lp-actions">
            <Link href={dashboardUrl} className="btn btn-primary">Buka dashboard</Link>
            <Link href="#metode-keputusan" className="btn btn-secondary">Pelajari metode</Link>
          </div>
          <dl className="lp-stats">
            <div><dt>Kandidat</dt><dd>{example.alternatives.length} segmen</dd></div>
            <div><dt>Fase 1</dt><dd>{phaseOne.length} segmen</dd></div>
            <div><dt>Anggaran Fase 1</dt><dd>{formatMillions(example.allocation.subtotals[1] ?? 0)}</dd></div>
            <div><dt>Konsistensi AHP</dt><dd>{cr === undefined ? "—" : fmt(cr)}</dd></div>
          </dl>
        </div>

        <div className="lp-hero-panel">
          <AtlasPreview points={atlasPoints} totalCandidates={example.alternatives.length} phaseOneCount={phaseOne.length} />
          <figure className="lp-fieldnote">
            <Image src="/images/jatinangor-hero.jpg" alt="Ilustrasi tim tentang koridor permukiman mahasiswa di Jatinangor"
              width={1376} height={768} sizes="(max-width: 960px) 92vw, 24vw" preload />
            <figcaption>
              Ilustrasi tim SiPrioCCTV, bukan foto lapangan. Data lokasi pada pratinjau memakai koordinat
              kandidat preset Ilustratif.
            </figcaption>
          </figure>
        </div>
      </section>

      <section className="lp-section" aria-labelledby="contoh-keputusan">
        <div className="lp-section-head">
          <h2 id="contoh-keputusan">Contoh keputusan</h2>
          <p>Fase pertama pada preset Ilustratif <strong>[SIMULASI]</strong>. Buka tiap lokasi untuk melihat alasan dan biayanya.</p>
        </div>

        <div className="lp-example">
          <div className="example-locations">
            {phaseOne.map(({ alternatif_id, nama_segmen, ranking, cc, biaya_rp }) => (
              <details key={alternatif_id} className="editorial-disclosure">
                <summary>
                  <span className="example-rank" aria-label={`Peringkat ${ranking}`}>{ranking}</span>
                  <strong>{nama_segmen}</strong>
                  <span className="example-score tnum">{fmt(cc)}</span>
                </summary>
                <div>
                  <p>{exampleReason(alternatif_id)} Biaya pemasangan {formatMillions(biaya_rp)}.</p>
                  {activeExample ? <Link href={resultHref(alternatif_id)}>Telusuri alasan {alternatif_id}</Link>
                    : <button type="button" disabled={!hydrated} className="btn btn-secondary btn-sm" aria-haspopup="dialog"
                      onClick={() => setExampleId(alternatif_id)}>Pilih preset untuk melihat hasil</button>}
                </div>
              </details>
            ))}
          </div>

          <dl className="lp-budget tnum">
            <div><dt>Anggaran fase 1</dt><dd>{formatMillions(example.allocation.subtotals[1] ?? 0)}</dd></div>
            <div><dt>Plafon</dt><dd>{formatMillions(example.allocation.plafonPerFase)}</dd></div>
            <div><dt>Sisa</dt><dd>{formatMillions(example.allocation.remainingBudget[1] ?? example.allocation.plafonPerFase)}</dd></div>
          </dl>
        </div>
      </section>

      <section id="latar-belakang" className="lp-section" aria-labelledby="landing-context-title">
        <div className="lp-context">
          <div id="tentang">
            <p className="eyebrow">Konteks</p>
            <h2 id="landing-context-title">Dari jalan utama ke gang permukiman</h2>
            <p>
              Di sekitar kampus Jatinangor, jalan utama dan gang antarindekos punya kebutuhan berbeda.
              Mobilitas malam, kondisi penerangan, dan jarak ke CCTV yang ada membantu menentukan lokasi
              yang perlu diprioritaskan.
            </p>
            <p>
              SiPrioCCTV membantu tim meninjau pilihan pemasangan. Untuk keputusan di lapangan, gunakan
              data survei setempat dan verifikasi kondisi terkini.
            </p>
          </div>
          <div className="lp-notes">
            <div className="lp-note">
              <strong>Data yang dipakai</strong>
              <span>Koordinat dan nilai kriteria pada preset Ilustratif sudah tersedia di aplikasi. Nilai per-gang bersifat estimasi terdokumentasi, bukan hasil sensus lapangan.</span>
            </div>
            <div className="lp-note">
              <strong>Batas simulasi</strong>
              <span>Hasil adalah simulasi akademik. Keputusan nyata perlu verifikasi lokasi, izin pemasangan, dan pembaruan biaya.</span>
            </div>
            <div className="lp-note">
              <strong>Metode terbuka</strong>
              <span>AHP menentukan bobot kriteria, TOPSIS mengurutkan kandidat, lalu alokasi fase memakai plafon dan kesiapan teknis. Semua langkah dapat dibuka di layar kerja.</span>
            </div>
          </div>
        </div>
      </section>

      <section id="metode-keputusan" className="lp-section" aria-labelledby="landing-method-title">
        <div className="lp-method">
          <div>
            <p className="eyebrow">Metode</p>
            <h2 id="landing-method-title">Cara prioritas dihitung</h2>
            <ol id="metode" className="lp-steps">
              <li>Data lokasi</li>
              <li>Bobot kriteria</li>
              <li>Peringkat</li>
              <li>Rencana pemasangan</li>
            </ol>
            <p className="mt-4 text-[13px] leading-relaxed text-ink-soft">
              Urutan ini sama dengan alur kerja di dashboard. Anda dapat mengubah data, bobot, dan
              plafon, lalu melihat dampaknya tanpa mengubah data acuan.
            </p>
          </div>
          <div>
            {methodItems.map(({ title, text, href, action }) => (
              <details key={title} className="editorial-disclosure">
                <summary><strong>{title}</strong></summary>
                <div><p>{text}</p><Link href={href}>{action}</Link></div>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section id="eksplorasi" className="lp-close" aria-labelledby="landing-close-title">
        <div>
          <h2 id="landing-close-title">Coba rencana pemasangan</h2>
          <p>Ubah data atau anggaran pada skenario Anda sendiri, lalu bandingkan hasilnya dengan acuan.</p>
        </div>
        <Link href={dashboardUrl} className="btn btn-primary">Buka dashboard</Link>
      </section>

      <ScenarioDialog open={Boolean(exampleId)} onClose={() => setExampleId(undefined)}
        illustrativeHref={exampleId ? resultHref(exampleId) : undefined} />
    </div>
  );
}
