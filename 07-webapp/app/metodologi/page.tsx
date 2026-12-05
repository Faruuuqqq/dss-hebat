import Link from 'next/link';
import { Cctv, ArrowUpRight } from 'lucide-react';
import { Formula, Variables } from '@/components/workspace/explain';
import { RabAssumptions } from '@/components/workspace/planning-overview';
import { referenceReview } from '@/lib/location-review';
import { formulas } from '@/lib/explain';
const sections = [{
  id: 'ahp',
  title: '01 / Flat AHP',
  group: 'ahp',
  body: 'Perbandingan langsung C1–C8 dengan skala Saaty 1–9 dan kebalikannya. Bobot diperoleh melalui principal eigenvector (power iteration), dengan toleransi 10⁻¹². CR ≤ 0,10 menjadi syarat meneruskan bobot. Untuk n=2, CR=0; RI sesuai jumlah kriteria. Konsistensi bukan validitas penilaian.',
  f: [formulas.pair, formulas.power, formulas.lambda, formulas.ci, formulas.cr],
  href: '/ahp'
}, {
  id: 'topsis',
  title: '02 / TOPSIS',
  group: 'topsis',
  body: 'Normalisasi vektor, pembobotan, solusi ideal menurut benefit/cost, jarak Euclidean dan skor preferensi. Kolom nol diberi nilai normalisasi nol; seluruh alternatif identik menerima skor netral 0,5 dan rekomendasi otomatis ditahan. Ranking seri dipertahankan. Perubahan alternatif dapat menimbulkan rank reversal.',
  f: [formulas.norm, formulas.weighted, formulas.ideal, formulas.distance, formulas.score],
  href: '/topsis'
}, {
  id: 'budget',
  title: '03 / Kelayakan & optimasi',
  group: 'budget',
  body: 'C9 dan RAB berada di luar TOPSIS. Kandidat harus memenuhi ambang C9, kesiapan teknis, dan biaya valid. 0/1 Knapsack memaksimalkan jumlah CC dalam satu plafon, bukan luas cakupan atau manfaat sosial absolut. Priority-first merupakan pembanding heuristik. Fase dialokasikan berurutan; bukan optimasi global lintas fase.',
  f: [formulas.objective, formulas.constraint],
  href: '/anggaran'
}, {
  id: 'sensitivity',
  title: '04 / Sensitivitas',
  group: 'sensitivity',
  body: 'Ubah satu bobot relatif ±10%, ±20%, atau ±30%; bobot lainnya dinormalisasi proporsional agar jumlah tetap 1. Skenario di luar domain bobot tidak diuji. TOPSIS dihitung ulang. Stabilitas ranking tidak sama dengan akurasi statistik.',
  f: [formulas.sensitivity],
  href: '/sensitivitas'
}, {
  id: 'gis',
  title: '05 / Analisis spasial',
  group: 'gis',
  body: 'MapLibre + OpenFreeMap memvisualisasikan kandidat dan layer referensi. Jarak dihitung menggunakan Haversine dan hitungan POI dalam radius. Tidak menggantikan survei, analisis jaringan atau viewshed aktual.',
  f: [formulas.haversine],
  href: '/peta'
}] as const;
export default function Methodology() {
  return <div className="method-public34" data-surface="paper">
    <header className="method-header34">
      <Link href="/" className="brand">
        <Cctv size={25} />SiPrioCCTV.</Link>
      <Link className="ws-button primary21" href="/dashboard">Buka dashboard <ArrowUpRight size={16} />
      </Link>
    </header>
    <main className="method-content34">
      <p className="kicker">SIPRIO / Metodologi DSS</p>
      <h1>Dasar keputusan yang<br />dapat ditelusuri.</h1>
      <p className="method-lede34">Sistem pendukung keputusan spasial untuk prioritas pemasangan CCTV di Jatinangor. Metode utama adalah Flat AHP dan TOPSIS; GIS, C9, anggaran dan sensitivitas memberikan konteks implementasi.</p>
      <nav className="stage-nav34" aria-label="Bagian metodologi">
        {sections.map(s => <a href={'#' + s.id} key={s.id}>
          {s.title}
        </a>)}
      </nav>
      {sections.map(s => <section className="ws-card" id={s.id} key={s.id}>
        <p className="kicker">Metode / {s.id}
        </p>
        <h2>
          {s.title}
        </h2>
        <p>
          {s.body}
        </p>
        {s.f.map(f => <Formula key={f} tex={f} />)}
        <Variables group={s.group} />
        {s.id === 'budget' && <RabAssumptions />}
        <Link href={s.href} className="ws-button ws-outline">Lihat perhitungan skenario <ArrowUpRight size={15} />
        </Link>
      </section>)}
      <section className="ws-card">
        <h2>Referensi dan batasan.</h2>
        <p>Dataset aktif A1–A13, penilaian AHP, dan estimasi biaya adalah simulasi/referensi yang belum divalidasi. Tidak ada jaminan CCTV mengurangi kriminalitas. Keputusan akhir perlu persetujuan dan survei teknis.</p>
        <details className="reference-audit350">
          <summary>Audit historis referensi A1–A15 · 3 Desember 2026</summary>
          <p>A4 dan A5 lama telah dikeluarkan; kode referensi lama dipetakan ulang pada Phase 3.6; audit asli dipertahankan sebagai riwayat. Nama diperjelas berdasarkan sumber publik. Koordinat asli tetap digunakan sebagai referensi, bukan titik pemasangan terverifikasi. Identitas wilayah tidak membuktikan posisi pin.</p>
          {referenceReview.map(a => <article key={a.id}>
            <h3>
              {a.id} · {a.name}
            </h3>
            <p>
              {a.note}
            </p>
            <p className="mono">
              {a.lat}, {a.lng}
            </p>
            <div>
              {a.urls.map((url, i) => <a key={url} href={url} target="_blank" rel="noreferrer">Sumber {i + 1} ↗</a>)}
            </div>
          </article>)}
        </details>
        <ol className="method-references34">
          <li>Saaty, T. L. (1980). The Analytic Hierarchy Process. McGraw-Hill.</li>
          <li>Hwang, C.-L. &amp; Yoon, K. (1981). Multiple Attribute Decision Making: Methods and Applications. Springer. <a href="https://doi.org/10.1007/978-3-642-48318-9">DOI</a>
          </li>
          <li>
            <a href="https://developers.google.com/optimization/pack/knapsack">Google OR-Tools — The Knapsack Problem</a>.</li>
          <li>
            <a href="https://maplibre.org/maplibre-gl-js/docs/">MapLibre GL JS documentation</a>.</li>
        </ol>
      </section>
    </main>
  </div>;
}
