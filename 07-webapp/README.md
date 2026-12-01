# 07-webapp — SiPrioCCTV Jatinangor (Next.js 16 + Leaflet/OSM)

Implementasi aplikasi DSS (*Decision Support System*) prioritisasi penempatan kamera CCTV di permukiman mahasiswa Jatinangor berbasis **Next.js 16 (App Router) + TypeScript + Tailwind CSS 4 + Leaflet/OpenStreetMap**.

## Fitur

- Dashboard menampilkan peringkat, fase pemasangan, plafon, dan rekomendasi pada peta Leaflet/OpenStreetMap atau skema 2D.
- Buat skenario dari preset Jatinangor atau daftar titik kosong. Isi C1–C9 dan biaya, hitung prioritas, lalu simpan hasil dengan nama. Skenario dan foto disimpan di browser.
- Data Kriteria, Pembobotan, Hasil, Bandingkan, dan Sensitivitas menyediakan jalur untuk meninjau dan menjelaskan keputusan.
- Preset `naskah_uts` memakai AHP datar 8×8 untuk paritas dengan naskah. Preset `ilustratif` memakai pembobotan hierarki tiga klaster untuk demo.

Lihat [acuan model](../archive/dss_revisi_markdown/dss_revisi.md), [sumber data dan audit koordinat](../archive/08-docs/data-dan-sumber.md), dan [contoh CSV](../archive/05-aplikasi/data/alternatif-kriteria.csv).

## Menjalankan Aplikasi

Gunakan Node.js 24.

```bash
cd 07-webapp
npm ci
npm run dev          # Buka http://localhost:3000
```

Kompilasi produksi:

```bash
npm run build
npm start            # Default port 3000 (atau npm start -- -p 3111)
```

---

## Verifikasi & Pengujian Otomatis

Aplikasi dilengkapi suite pengujian otomatis berlapis:

```bash
npm run verify       # lint + scenario-check + parity + build produksi

npm run lint           # ESLint 9 (Next.js TypeScript config)
npm run scenario-check # validasi data, persistensi, dan mesin dengan alternatif tambahan
npm run parity         # 75 pemeriksaan paritas numerik (AHP, TOPSIS, Alokasi, Sensitivitas)

# Uji peramban (jalankan `npm start -- -p 3111` lebih dulu):
npm run test:ui       # Uji interaksi beranda + 6 layar kerja di Chromium
npm run test:bugs     # Regresi keandalan input angka NumberCell
npm run test:scenario # Alur Skenario Saya: tambah titik, klik peta, reload, ekspor/impor, hapus
npm run test:workflow # Regresi produksi dan alur keputusan (atur CHROME bila diperlukan)
npm run test:export   # Pengujian unduhan nyata berkas CSV dan validasi isinya
npm run test:a11y     # Audit aksesibilitas axe-core pada layar utama
```

---

Skrip `node scripts/capture-mockups.mjs` menyimpan tangkapan baru ke `.shots/mockup/`.

## Konfigurasi Lingkungan (Deployment)

### Vercel
Aplikasi siap dideploy ke Vercel dengan konfigurasi `07-webapp/vercel.json`. Bila dideploy dari subdirektori repo monorepo, tetapkan *Root Directory* pada Vercel ke `07-webapp`.

### Pengembangan integrasi Supabase

Untuk menguji repositori Supabase secara terpisah, salin `.env.example` ke `.env.local` dan isi URL serta kunci API proyek. Aplikasi web tetap memakai preset dan penyimpanan lokal.
```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```
Jalankan migrasi dan seeding database:
```bash
supabase db push
# atau jalankan skrip supabase/migrations/20261116000000_init.sql dan supabase/seed.sql via SQL Editor di Supabase Dashboard
```

---

## Struktur Berkas

```
07-webapp/
├── app/
│   ├── layout.tsx             # Root layout, font Archivo/Inter/Geist Mono, SiteHeader, dan footer
│   ├── page.tsx               # Beranda statis dengan contoh Simulasi Naskah UTS
│   ├── dashboard/page.tsx     # Layar 1: Dashboard interaktif
│   ├── kriteria/page.tsx      # Layar 2: Data Kriteria Segmen & edit form
│   ├── ahp/page.tsx           # Layar 3: Pembobotan AHP & slider kuesioner Saaty
│   ├── hasil/page.tsx         # Layar 4: Hasil TOPSIS, alokasi bertahap & CSV export
│   ├── perbandingan/page.tsx  # Acuan dan simulasi anggaran berdampingan
│   ├── sensitivitas/page.tsx  # Layar 6: Uji sensitivitas OAT ±20%
│   ├── globals.css            # Token visual, komponen, gaya Leaflet, dan aturan cetak
│   └── icon.svg               # Favicon
├── components/
│   ├── SiteHeader.tsx         # Empat tujuan, preset, reset, dan menu seluler
│   ├── ResultsNav.tsx         # Tiga tautan dalam area Hasil
│   ├── OrbitDiagram.tsx       # Orbit SVG statis untuk hero Beranda
│   ├── NumberCell.tsx         # Sel input angka terlindungi (anti-blur bug)
│   ├── SegmentForm.tsx        # Form tambah segmen ke Skenario Saya
│   ├── SegmentDecision.tsx    # Alasan prioritas & perbandingan kriteria
│   ├── AllocationSummary.tsx  # Kartu alokasi fase
│   ├── CriteriaCsvImport.tsx  # Pratinjau impor CSV
│   ├── DecisionReport.tsx     # Ringkasan cetak / PDF
│   ├── TopsisTraceDetails.tsx  # Jejak normalisasi dan skor TOPSIS per segmen
│   └── map/
│       ├── PriorityMapPanel.tsx # Pemilih tampilan GIS / 2D
│       ├── PriorityMapGIS.tsx # Peta Leaflet + OpenStreetMap (utama)
│       ├── PriorityMap2D.tsx  # Visualisasi 2D berbasis SVG
│       └── MapModeToggle.tsx  # Pengalih mode layer (Urgensi/Kelayakan/Gap)
├── lib/
│   ├── engine/                # Mesin komputasi AHP-TOPSIS modular (TypeScript murni)
│   │   ├── types.ts           # Definisi tipe kriteria, alternatif, dan hasil
│   │   ├── ahp.ts             # Solver AHP nilai eigen & konsistensi Saaty
│   │   ├── topsis.ts          # Normalisasi Euclidean, jarak ideal & kedekatan CC
│   │   ├── allocation.ts      # Logika alokasi fase anggaran & filter C9
│   │   ├── sensitivity.ts     # Analisis sensitivitas one-at-a-time (OAT)
│   │   └── index.ts           # Evaluator orkestrasi
│   ├── store.tsx              # React Context penyimpan state global aplikasi
│   ├── scenario.ts            # Skenario Saya: validasi draf & persistensi localStorage
│   ├── palette.ts             # Warna data dan status
│   ├── format.ts              # Utilitas format angka deterministik & CSV
│   ├── supabase.ts            # Klien Supabase
│   └── supabase-repository.ts # Repositori baca untuk integrasi Supabase
├── data/
│   ├── ilustratif.json        # Data hasil ekstraksi xlsx (default)
│   ├── naskah-uts.json        # Data naskah UTS kanonik (flat 8x8)
│   ├── referensi.riil.json    # Landmark riil OSM (kampus/gate/halte)
│   ├── cctv-eksisting.sim.json# Titik CCTV eksisting + status bukti
│   └── jalan.sim.json         # Data garis jalan skematik [SIMULASI]
├── supabase/
│   ├── migrations/            # SQL migration skema tabel, RLS, audit log
│   └── seed.sql               # Data benih awal PostgreSQL
├── scripts/
│   ├── import-xlsx.py         # Skrip ekstraktor XML dari file .xlsx ke JSON
│   ├── generate-data.py       # Pembangkit dataset kanonik & spasial skematik
│   ├── parity.mts             # 75 pengujian paritas numerik
│   ├── scenario-check.mts     # Uji validasi draf & persistensi skenario
│   ├── ui-check.mjs           # E2E test beranda + 6 layar via Chromium
│   ├── ui-scenario.mjs        # E2E alur Skenario Saya (tambah titik s.d. impor)
│   ├── ui-bugs.mjs            # Regresi input angka
│   ├── ui-export.mjs          # Verifikasi unduhan CSV
│   └── ui-a11y.mjs            # Audit aksesibilitas WCAG 2.1 AA
└── vercel.json                # Konfigurasi deployment Vercel
```
