import { ArrowUpRight, ArrowDown, MapPin, Layers3, ListOrdered, Wallet, ClipboardList, Route, Cctv, Map, ChevronRight } from 'lucide-react';
import { ScenePhoto } from '@/components/scene-photo';
import { SiteHeader } from '@/components/site-header';
import { Jatinangor3DHero } from '@/components/ui/jatinangor-3d-hero';
const dashboardHref = process.env.NEXT_PUBLIC_DASHBOARD_URL || '/dashboard';
const features = [{
  n: '01',
  name: 'Analisis kriteria',
  title: 'Pahami kebutuhan setiap lokasi.',
  body: 'Pembobotan kriteria menggunakan AHP membantu menilai berbagai faktor yang memengaruhi kebutuhan pemasangan CCTV.',
  Icon: Layers3,
  tag: 'AHP'
}, {
  n: '02',
  name: 'Pemeringkatan',
  title: 'Urutkan prioritas secara terukur.',
  body: 'TOPSIS membandingkan kandidat lokasi berdasarkan kriteria yang telah ditentukan.',
  Icon: ListOrdered,
  tag: 'TOPSIS'
}, {
  n: '03',
  name: 'Analisis spasial',
  title: 'Lihat konteks di balik setiap titik.',
  body: 'Peta GIS membantu membaca hubungan antara lokasi, lingkungan, dan aksesibilitas.',
  Icon: Map,
  tag: 'GIS'
}, {
  n: '04',
  name: 'Perencanaan anggaran',
  title: 'Sesuaikan keputusan dengan sumber daya.',
  body: 'Pertimbangkan kebutuhan biaya dan kesiapan pemasangan dalam menyusun rekomendasi.',
  Icon: Wallet,
  tag: 'Anggaran'
}];
function Action({ href, label, kind = 'primary' }: {
  href: string;
  label: string;
  kind?: 'primary' | 'line' | 'dark';
}) {
  return <a className={`pw-button pw-squircle ${kind}`} href={href}>
    {label}
    <span className="icon-chip">
      <ArrowUpRight size={17} strokeWidth={1.8} aria-hidden="true" />
    </span>
  </a>;
}
export default function Page() {
  return <>
    <a className="skip-link" href="#main">Lewati ke konten</a>
    <SiteHeader dashboardHref={dashboardHref} />
    <main id="main">
      <section id="top" data-surface="sky" className="hero">
        <div className="hero-copy">
          <p className="kicker">Spatial decision support platform · Jatinangor</p>
          <h1>Lingkungan yang lebih aman.<br />
            {' '}Keputusan yang lebih terukur.</h1>
          <p className="hero-lede">Menentukan prioritas pemasangan CCTV di kawasan permukiman mahasiswa melalui analisis multikriteria, intelijensi spasial, kelayakan teknis, dan optimasi anggaran.</p>
          <div className="hero-actions">
            <Action href={dashboardHref} label="Buka dashboard" />
            <Action href="#metode" label="Pelajari metode" kind="line" />
          </div>
        </div>
        <div className="hero-visual">
          <Jatinangor3DHero autoRotate animateTraffic />
        </div>
        <a href="#konteks" className="scroll-link line-link">Kenali konteksnya <ArrowDown size={16} aria-hidden="true" />
        </a>
      </section>
      <section id="konteks" className="statement-section" data-surface="sky">
        <div className="container">
          <p className="kicker">01 / Konteks</p>
          <h2>Setiap jalan punya kebutuhan yang berbeda. <span>Keputusan pemasangan CCTV perlu berangkat dari kondisi lingkungan, bukan hanya ketersediaan perangkat.</span>
          </h2>
          <div className="context-note">
            <MapPin size={18} aria-hidden="true" /> Cikeruh, Jatinangor · Sumedang, Jawa Barat</div>
        </div>
      </section>
      <div id="sistem" className="paper-sheet" data-surface="paper">
        <section className="container section-space">
          <div className="editorial-heading">
            <p className="kicker">02 / Sistem</p>
            <h2>Data yang terhubung.<br />Prioritas yang dapat dijelaskan.</h2>
          </div>
          <div className="platform-grid">
            <aside>
              <p>SiPrioCCTV menggabungkan empat pendekatan untuk mendukung penentuan prioritas lokasi pemasangan.</p>
              <div className="feature-index">
                {features.map(f => <a href={`#fitur-${f.n}`} className="line-link" key={f.n}>
                  <span className="mono">
                    {f.n}.</span> {f.name}
                  <ChevronRight size={15} />
                </a>)}
              </div>
            </aside>
            <div className="feature-grid">
              {features.map(f => <article className="feature-card" id={`fitur-${f.n}`} key={f.n}>
                <div className="feature-visual">
                  <div className="feature-icon">
                    <f.Icon size={76} strokeWidth={1.25} aria-hidden="true" />
                  </div>
                  <span className="feature-tag mono">
                    {f.tag}
                  </span>
                </div>
                <div className="feature-content">
                  <p className="kicker">
                    {f.name}
                  </p>
                  <h3>
                    {f.title}
                  </h3>
                  <p>
                    {f.body}
                  </p>
                </div>
              </article>)}
            </div>
          </div>
        </section>
        <section id="wilayah" className="container section-space scenery32">
          <div className="scenery-heading33">
            <p className="kicker">03 / Wilayah penelitian</p>
            <div>
              <h2>Jatinangor, dari dekat.</h2>
              <p className="section-lede33">Setiap jalan memiliki karakter dan kebutuhan pengawasan yang berbeda.</p>
            </div>
            <p className="scenery-support33">Dokumentasi lapangan melengkapi data kuantitatif dan membantu memahami kondisi lingkungan sebelum keputusan pemasangan CCTV dibuat.</p>
          </div>
          <div className="scenery-grid32">
            <ScenePhoto
              file="jalan-utama.jpg"
              label="Koridor jalan utama"
              caption="01 / Mobilitas dan aktivitas kawasan"
            />
            <ScenePhoto
              file="gang-permukiman.jpg"
              label="Gang permukiman mahasiswa"
              caption="02 / Akses lingkungan dan penerangan"
            />
            <ScenePhoto
              file="persimpangan.jpg"
              label="Persimpangan jalan"
              caption="03 / Keterhubungan jaringan jalan"
            />
          </div>
          <p className="scenery-note32">Ruang dokumentasi foto asli Jatinangor. Slot foto dapat diisi dokumentasi lapangan; ilustrasi 3D pada hero bukan dokumentasi lapangan.</p>
        </section>
        <section id="metode" className="container section-space method-section">
          <div className="editorial-heading">
            <p className="kicker">04 / Metode</p>
            <h2>Dari penilaian lokasi<br />hingga rekomendasi.</h2>
          </div>
          <div className="steps">
            {[{
              n: '01.',
              title: 'Pilih skenario',
              body: 'Pilih kandidat referensi atau susun kombinasi lokasi sendiri.',
              Icon: ClipboardList
            }, {
              n: '02.',
              title: 'Tinjau lokasi',
              body: 'Periksa posisi dan bukti spasial, lalu lengkapi data kriteria.',
              Icon: Map
            }, {
              n: '03.',
              title: 'Analisis prioritas',
              body: 'Tentukan bobot dengan AHP dan hitung ranking menggunakan TOPSIS.',
              Icon: Route
            }, {
              n: '04.',
              title: 'Rencanakan pemasangan',
              body: 'Tinjau kelayakan, anggaran, dan rekomendasi sebelum mengambil keputusan.',
              Icon: Cctv
            }].map((step, i) => <article className={`step step-${i + 1}`} key={step.n}>
              <div className="step-top">
                <step.Icon size={90} strokeWidth={1.4} aria-hidden="true" />
                <span className="mono">
                  {step.n}
                </span>
              </div>
              <div>
                <h3>
                  {step.title}
                </h3>
                <p>
                  {step.body}
                </p>
              </div>
            </article>)}
          </div>
          <div className="method-link34">
            <Action href="/metodologi" label="Baca metodologi lengkap" kind="dark" />
          </div>
        </section>
        <section className="container section-space research32" id="skenario-landing">
          <div className="research-layout33">
            <div className="research-copy33">
              <p className="kicker">05 / Dari data ke keputusan</p>
              <h2>Satu wilayah.<br />Berbagai skenario.</h2>
              <p className="section-lede33">Pilih kandidat yang ingin dianalisis. Bandingkan prioritas berdasarkan data, kriteria, dan anggaran yang aktif.</p>
              <Action href={dashboardHref} label="Jelajahi skenario" kind="dark" />
            </div>
            <div className="research-options33">
              {[{
                id: '01',
                title: 'Kandidat utama',
                tag: 'A1–A5',
                body: 'Lima segmen referensi untuk simulasi inti penelitian.',
                Icon: ClipboardList
              }, {
                id: '02',
                title: 'Kandidat diperluas',
                tag: '13 kandidat',
                body: 'Aktifkan kandidat cadangan untuk menguji perubahan prioritas.',
                Icon: Layers3
              }, {
                id: '03',
                title: 'Titik tambahan',
                tag: 'Custom',
                body: 'Pilih titik langsung dari peta, lengkapi data, lalu buat skenario sendiri.',
                Icon: MapPin
              }].map(a => <article key={a.id}>
                <div className="research-icon33">
                  <a.Icon size={26} strokeWidth={1.5} />
                </div>
                <div>
                  <p className="kicker">
                    {a.id} / {a.tag}
                  </p>
                  <h3>
                    {a.title}
                  </h3>
                  <p>
                    {a.body}
                  </p>
                </div>
              </article>)}
            </div>
          </div>
          <p className="research-foot33">Hasil adalah prioritas relatif, bukan prediksi kriminalitas. Data referensi dan estimasi biaya perlu divalidasi sebelum penggunaan lapangan.</p>
        </section>
        <section className="container section-space last-section">
          <div className="trust-panel">
            <div>
              <p className="kicker">06 / Ruang lingkup</p>
              <h2>Keputusan berbasis penelitian, bukan pemantauan langsung.</h2>
              <Action href={dashboardHref} label="Jelajahi sistem" />
            </div>
            <div className="trust-details">
              <div>
                <h3>Lokasi</h3>
                <p>Permukiman mahasiswa di Jatinangor.</p>
              </div>
              <div>
                <h3>Transparansi</h3>
                <p>Ilustrasi 3D membantu menjelaskan konteks; bukan peta survei atau lokasi kamera terverifikasi.</p>
              </div>
              <div>
                <h3>Metode</h3>
                <p>AHP, TOPSIS, GIS, dan perencanaan anggaran.</p>
              </div>
              <div>
                <h3>Penggunaan</h3>
                <p>Rekomendasi merupakan pendukung keputusan, bukan pengganti verifikasi lapangan.</p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
    <footer id="footer" data-surface="sky" className="footer">
      <div className="container footer-inner">
        <div>
          <p className="kicker">SiPrioCCTV</p>
          <h2>Keputusan yang lebih baik dimulai dari memahami lingkungan.</h2>
          <Action href={dashboardHref} label="Buka dashboard" />
        </div>
        <div className="footer-links">
          <div>
            <p>Eksplorasi</p>
            <a href="#konteks" className="line-link">Konteks</a>
            <a href="#sistem" className="line-link">Sistem</a>
            <a href="#metode" className="line-link">Metode</a>
            <a href="#wilayah" className="line-link">Wilayah penelitian</a>
          </div>
          <div>
            <p>Aplikasi</p>
            <a href={dashboardHref} className="line-link">SIPRIO CCTV ↗</a>
            <a href="/dashboard" className="line-link">Ruang simulasi dashboard ↗</a>
            <a href="#top" className="line-link">Kembali ke atas ↑</a>
          </div>
        </div>
      </div>
      <div className="container footer-bottom">
        <span>© 2026 SiPrioCCTV</span>
        <span>Prototipe penelitian · Jatinangor</span>
      </div>
    </footer>
  </>;
}
