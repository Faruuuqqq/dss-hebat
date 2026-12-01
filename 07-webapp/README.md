# 07-webapp — SiPrioCCTV Jatinangor (Next.js 16 + Leaflet/OSM)

Implementasi aplikasi DSS (*Decision Support System*) prioritisasi penempatan kamera CCTV di permukiman mahasiswa Jatinangor berbasis **Next.js 16 (App Router) + TypeScript + Tailwind CSS 4 + Leaflet/OpenStreetMap**.

Aplikasi mengimplementasikan model keputusan **AHP–TOPSIS** multi-kriteria dengan alokasi anggaran bertahap dan uji sensitivitas *one-at-a-time* (OAT), mereproduksi antarmuka mockup [`SiPrioCCTV Jatinangor.html`](../SiPrioCCTV%20Jatinangor.html) dan dataset [`Dataset_Ilustratif_DSS_CCTV_Jatinangor.xlsx`](../Dataset_Ilustratif_DSS_CCTV_Jatinangor.xlsx).

---

## Fitur Utama

1. **Layar keputusan SiPrioCCTV** (beranda + 6 layar kerja)
   - **Beranda (`/`):** halaman masuk statis dengan cuplikan Simulasi Naskah UTS, cara kerja AHP–TOPSIS, serta sumber dan batas data.
   - **Dashboard (`/dashboard`):** ringkasan Fase 1 dan plafon, peta GIS Jatinangor, serta peringkat TOPSIS dan alasan yang tersinkron.
   - **Data Kriteria (`/kriteria`):** Matriks keputusan terkelompok (Risiko, Paparan, Spasial, Biaya & Kelayakan), form penyesuaian nilai alternatif, dan transparansi sumber data.
   - **Pembobotan AHP (`/ahp`):** Matriks perbandingan klaster, status konsistensi Saaty (CR, $\lambda_{\max}$, RI), kuesioner slider Saaty untuk responden pakar/stakeholder, kartu bobot global kriteria, dan jejak normalisasi AHP.
   - **Hasil & Anggaran (`/hasil`):** Tabel komprehensif TOPSIS ($D^+$, $D^-$, $CC$), jejak perhitungan per segmen (matriks → normalisasi → bobot → jarak → CC), alokasi bertahap dengan progress bar, pengaturan plafon dan ambang C9, serta keluaran CSV dan cetak PDF.
   - **Bandingkan Skenario (`/perbandingan`)** membandingkan preset acuan dengan hasil aktif. Plafon uji pada layar ini tidak mengubah skenario aktif.
   - **Uji Sensitivitas (`/sensitivitas`):** Simulasi OAT $\pm20\%$, visualisasi pergeseran peringkat, indikator pembalikan peringkat (*rank reversal*), dan tabel matriks 16 skenario.

   Navbar menyediakan Dashboard, Data Kriteria, Pembobotan, dan Hasil. **Prioritas & Anggaran**, **Bandingkan**, dan **Sensitivitas** berada di navigasi lokal Hasil.

   Pilih marker atau baris peringkat di Dashboard untuk memperbarui titik terpilih dan alasan singkat. Gunakan **Lihat rincian alasan** untuk menuju pembanding dan nilai kriteria. Di ponsel, berpindahlah antara tab **Peta** dan **Peringkat**. Tautan seperti `/dashboard?segmen=A3&panel=peringkat` langsung membuka pilihan dalam dataset aktif. Di Hasil, **Cetak / simpan PDF** membuka dialog cetak peramban untuk ringkasan keputusan.

2. **Dua Preset Dataset:**
   - **Preset `ilustratif` (Default):** Berbasis file Excel `Dataset_Ilustratif_DSS_CCTV_Jatinangor.xlsx` dengan AHP hierarki 3 klaster $\times$ 3 kelompok stakeholder (agregat rata-rata geometrik). Bobot global: C1 31,56%, C3 19,88%, C2 16,14%, C5 10,50%, C8 6,83%, C4 6,81%, C7 5,17%, C6 3,11%; TOPSIS A3 (0,7674) > A1 (0,5650) > A4 (0,4287) > A2 (0,4128) > A5 (0,1397).
   - **Preset `naskah_uts`:** AHP datar $8 \times 8$ kanonik sesuai paper IEEE dan proposal UTS (C1 23,95%; TOPSIS A3 0,6445 > A1 0,5774 > A4 0,4995 > A2 0,4638 > A5 0,1820).

3. **Peta GIS + Alternatif 2D:**
   - Peta dasar **OpenStreetMap** interaktif (Leaflet, client-only) dengan titik segmen A1–A5, kamera CCTV eksisting, dan landmark riil (kampus/gate/halte).
   - Tampilan alternatif **2D skematik (SVG)**; tampilan 3D Three.js sudah dihapus karena kurang informatif dibanding peta dasar nyata.
   - Tiga mode pewarnaan: Urgensi ($CC$), Kelayakan teknis ($C_9$), dan Coverage gap ($C_7$). Radius 75 m adalah ilustrasi, bukan cakupan efektif kamera.

4. **Skenario Saya (tambah titik tanpa mengubah preset):**
   - **+ Tambah titik** membuka dialog dua langkah, **Lokasi** dan **Penilaian**. Isi lokasi sendiri atau pilih kandidat A6–A15 dari daftar. ID lokasi bebas dimulai dari A16 agar ID A6–A15 tetap merujuk ke daftar kandidat proyek.
   - **Pilih lokasi dari peta** membuka peta sementara. Klik peta untuk mengisi koordinat dan kembali ke dialog, atau pilih **Kembali ke form** untuk mempertahankan isian sebelumnya.
   - A9 memakai koordinat halte OpenStreetMap. A6–A15 menyertakan patokan publik dan tautan sumber; koordinat yang terisi adalah koordinat patokan, bukan klaim titik pemasangan final. Form meminta C1–C9 dan biaya sebelum segmen masuk Skenario Saya. [Audit koordinat](../08-docs/data-dan-sumber.md#104-audit-koordinat-web-a1a15)
   - Skenario tersimpan di `localStorage` dan bertahan setelah muat ulang. Gunakan **Ekspor JSON** untuk mencadangkan skenario dan **Impor JSON** di Dashboard untuk memulihkan cadangan di browser lain. Berkas rusak ditolak dengan pesan validasi. Penggantian skenario aktif dan reset meminta konfirmasi.
   - Di **Data Kriteria**, pilih **Simpan sebagai skenario** setelah mengedit nilai preset. **Impor CSV** menampilkan pratinjau sebelum memperbarui segmen yang sudah ada di skenario. CSV menerima pemisah koma atau titik koma, dengan kolom ID atau Kode, C1–C9, dan Biaya_Rp atau Biaya_JutaRp. [Contoh format dari dataset acuan](../05-aplikasi/data/alternatif-kriteria.csv).
   - Segmen tambahan otomatis ikut AHP–TOPSIS, alokasi anggaran, sensitivitas, peta, dan ekspor CSV.

5. **Data lokal dan rencana Supabase:**
   - Aplikasi membaca preset dari JSON statis dan menyimpan skenario di browser. Pemilih **Peran** adalah kontrol untuk demo.
   - Skema PostgreSQL, kebijakan RLS, data awal, dan repositori baca Supabase tersedia untuk pengembangan integrasi berikutnya. Store aplikasi masih menggunakan data lokal.

6. **Aksesibilitas & Kerapian UI:**
   - Memenuhi standar WCAG 2.1 AA (0 pelanggaran pada audit otomatis `axe-core`).
   - Kontras warna teks, label form (`htmlFor`, `aria-label`), navigasi keyboard, dan tabel responsif.

7. **Bahasa visual (ArtCraft Light, light mode saja):**
   - Lembar kerja teknis: kertas hangat (`#f2f1ee`), hairline 1 px, sudut siku, satu aksen biru (`#2d81ff`, teks `#1659c4`), dan `color-scheme: light` yang dikunci (tidak ada dark mode).
   - Tipografi Archivo (display, `wght 620` / `wdth 118%`), Inter untuk isi, dan Geist Mono untuk label HUD, nomor bab, chip, serta tombol.
   - Wordmark besar dan orbit SVG statis berada di Beranda. Dashboard membuka layar dengan ringkasan keputusan, peta, dan peringkat.
   - Skor TOPSIS dan subtotal anggaran ditonjolkan dengan angka tabular tebal dan aksen biru. Latar biru lembut menandai kolom keputusan serta pilihan aktif. Warna peringkat, fase, dan kelayakan disertai label angka atau status.
   - Token visual terpusat di `app/globals.css`; warna data (peringkat, fase, klaster, status C9/gap) terpusat di `lib/palette.ts` dan hanya memakai hue dari `artcraft-design/DESIGN.md`.

---

## Menjalankan Aplikasi

```bash
cd 07-webapp
npm install
npm run dev          # Buka http://localhost:3000
```

Kompilasi produksi:

```bash
npm run build
npm start            # Default port 3000 (atau gunakan -p 3111)
```

---

## Verifikasi & Pengujian Otomatis

Aplikasi dilengkapi suite pengujian otomatis berlapis:

```bash
npm run verify       # lint + scenario-check + parity + build produksi

npm run lint           # ESLint 9 (Next.js TypeScript config)
npm run scenario-check # validasi data, persistensi, dan mesin dengan alternatif tambahan
npm run parity         # 75 pemeriksaan paritas numerik (AHP, TOPSIS, Alokasi, Sensitivitas)

# Uji peramban (jalankan `npm start -p 3111` lebih dulu):
npm run test:ui       # Uji interaksi beranda + 6 layar kerja di Chromium
npm run test:bugs     # Regresi keandalan input angka NumberCell
npm run test:scenario # Alur Skenario Saya: tambah titik, klik peta, reload, ekspor/impor, hapus
npm run test:workflow # Regresi produksi dan alur keputusan (atur CHROME bila diperlukan)
npm run test:export   # Pengujian unduhan nyata berkas CSV dan validasi isinya
npm run test:a11y     # Audit aksesibilitas axe-core pada layar utama
```

---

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
│   ├── globals.css            # Token ArtCraft Light (warna, tipografi, komponen), frame, penggaris, style Leaflet, aturan cetak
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
│   ├── palette.ts             # Warna data dari token DESIGN.md (peringkat, fase, klaster, status)
│   ├── format.ts              # Utilitas format angka deterministik & CSV
│   ├── supabase.ts            # Klien Supabase
│   └── supabase-repository.ts # Repository layer dengan graceful local fallback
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
