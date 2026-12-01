# PROGRESS.md — Log Progres Proyek DSS Jatinangor

**Fungsi:** catatan progres kronologis pekerjaan. **Selalu diperbarui setiap sesi kerja.**
Entri **terbaru di paling atas**. Setiap entri wajib memuat: tanggal · apa yang dikerjakan · keputusan · file · verifikasi · open items.

> Konvensi: setelah menyelesaikan pekerjaan apa pun, tambahkan entri baru di bawah judul "Log" dengan tanggal hari itu. Jangan hapus entri lama (append-only). Rujuk file dengan path relatif ke root repo.

---

## Status ringkas (per 26 Nov 2026)

| Area | Status |
|---|---|
| **Sumber kebenaran** | `dss_revisi_markdown/dss_revisi.md` (AHP datar 8×8; PRISMA 582→416→121→12) |
| Proposal SCR (UTS) `dss_revisi.md` | SELESAI, sudah dikumpulkan ke dosen |
| Aplikasi DSS Offline (`05-aplikasi/`) | SELESAI (web app 1 file, offline; fokus edit diperbaiki; ambang C9 operasional; biaya > plafon tidak dialokasikan) |
| Aplikasi Modern (`07-webapp/`) | SELESAI — Next.js 16 + Leaflet GIS (OSM) + Supabase; **beranda `/` + 6 layar kerja** (Dashboard di `/dashboard`); desain **ArtCraft Light** (light-only); **warna data terpusat di `lib/palette.ts`**; peta GIS + fallback 2D; 2 preset dataset; Skenario Saya; 0 pelanggaran a11y |
| Test suite | SELESAI — 75 parity check, Chromium UI check beranda + 6 layar, workflow 9/9, input NumberCell, Skenario Saya, ekspor CSV, a11y 7 halaman × desktop + mobile (14 pemindaian) |
| Paper hasil IEEE | SELESAI (.md + .tex), diselaraskan ke `dss_revisi` (BPS >98.000; 24 ref); tercompile **5 halaman** tanpa error (Tectonic) |
| Data lapangan & spasial | RIIL level desa + koordinat lokasi jalan/gang nyata Jatinangor via OpenStreetMap Nominatim (jarak geodesik selaras $C_7$); nilai matriks per-gang = hybrid (estimasi) |
| Commit git | branch `main`; siap di-commit berurutan |

**Blokir aktif:** data per-gang belum dari observasi lapangan.
**Open items (opsional):** deploy `07-webapp/` ke Vercel + Supabase bila akun/kredensial cloud disiapkan pengguna, push `main`.

---

## Log

### 2026-12-02 · Sesi 86 — Transformasi visual premium + tema gelap

- **Konteks** — Pengguna meminta SiPrioCCTV menjadi platform *geospatial decision intelligence* premium, tanpa mengubah fitur, rute, data, maupun logika AHP–TOPSIS. Brief baru juga mewajibkan mode terang/gelap/sistem, menggantikan arah *light-only* pada addendum sebelumnya.
- **Keputusan**
  - Tema tiga mode: preferensi disimpan di `localStorage` (`siprio-theme`), diterapkan inline sebelum paint untuk mencegah kedip, dan mengikuti `prefers-color-scheme` saat mode sistem.
  - Palet semantik baru: teal `#0F766E`, aksen `#14B8A6`, netral slate. Token `--header-bg`/`--footer-bg` menjaga header dan footer tetap gelap di kedua tema.
  - Landing: hero dua kolom dengan atlas interaktif dari koordinat kandidat dan `data/jalan.sim.json`, statistik nyata, catatan transparansi data, serta CTA yang dipertahankan.
  - Dashboard: chrome skenario dipulihkan dalam bentuk ringkas; stepper hanya tampil di desktop agar peta tetap prioritas di ponsel.
  - Kriteria: pencarian/filter, header kolom ringkas (nama lengkap tersedia untuk pembaca layar), dan tabel *fixed layout* agar C9, biaya, dan aksi muat tanpa scroll di desktop.
  - Komponen (tombol, chip, input, tabel, peta, dialog) diselaraskan ke token; basemap OSM diredupkan di tema gelap; animasi menghormati `prefers-reduced-motion`.
- **File** — `07-webapp/app/{page,layout,kriteria,dashboard,ahp,hasil,sensitivitas,perbandingan}/…`, `07-webapp/app/globals.css`, `07-webapp/components/{ThemeToggle,SiteHeader,SiteFooter,landing/AtlasPreview,workflow/*}`, `07-webapp/lib/palette.ts`, `07-webapp/scripts/{ui-a11y,ui-addendum,ui-premium}`, `07-webapp/package.json`.
- **Verifikasi**
  - `npm run verify` lulus: lint, parity 116, scenario 36, build produksi (9 rute statis).
  - `ui-check` 33 PASS; `ui-guided-flow` T01–T23 PASS; `ui-addendum` 178 PASS.
  - `ui-a11y` 0 pelanggaran light dan dark (14 audit per tema; 188 elemen *incomplete* untuk review manual).
  - `ui-premium` 42 pemuatan rute/lebar tanpa overflow, siklus/persistensi/tanpa-kedip tema lulus, 28 tangkapan layar.
  - Paritas engine tetap: CR 0,0104 dan CC A3 0,6445 pada dataset naskah UTS.
- **Open items** — Penanda kandidat bertumpuk di peta ponsel saat koordinat berdekatan (belum ada clustering); Lighthouse/Core Web Vitals belum diukur; deploy Vercel belum dijalankan ulang.

### 2026-12-02 · Sesi 85 — Pembersihan komponen web

- **Konteks** — Menghapus file webapp yang tidak lagi dipakai.
- **Keputusan** — Menghapus tiga komponen tanpa pemanggil. Mempertahankan integrasi dan skrip yang masih terdokumentasi.
- **File** — `07-webapp/components/ChapterNav.tsx`, `OrbitDiagram.tsx`, `SegmentEvidence.tsx`, dan `07-webapp/README.md`.
- **Verifikasi** — Pencarian referensi dan pemeriksaan `npm run verify`.
- **Open items** — Tidak ada untuk pembersihan ini.

### 2026-12-02 · Sesi 84 — Dashboard berfokus pada peta

- **Konteks** — Menyederhanakan bagian atas Dashboard.
- **Keputusan** — Bar status dan tahapan disembunyikan di Dashboard, identitas skenario dan penanda simulasi tetap tersedia, peta didahulukan pada ponsel.
- **File** — `WorkflowChrome.tsx`, `SurveyScenarioControls.tsx`, `globals.css`, dan pengujian UI.
- **Verifikasi** — Lint dan build lulus. Chromium memeriksa peta, dialog skenario, dan lebar 390/1440 px.
- **Open items** — Tidak ada untuk perubahan ini.

### 2026-12-02 · Sesi 83 — Footer dan animasi

- **Konteks** — Menyelaraskan footer dengan arahan visual pengguna.
- **Keputusan** — Footer gelap dengan navigasi, kredit, dan animasi GSAP yang mengikuti preferensi pengurangan gerakan.
- **File** — `07-webapp/components/SiteFooter.tsx`, `app/layout.tsx`, `app/globals.css`, dan dependensi GSAP.
- **Verifikasi** — Lint dan pemeriksaan Chromium pada lebar 390, 768, dan 1440 px, dengan dan tanpa pengurangan gerakan.
- **Open items** — Hasil audit dependensi npm perlu ditinjau.

### 2026-12-02 · Sesi 82 — Redesain antarmuka SiPrioCCTV

- **Konteks** — Menerapkan brief visual pengguna pada Beranda dan layar kerja, dengan fokus pada keputusan, peta, dan keterbacaan data.
- **Keputusan** — Hero gelap memakai ilustrasi tim. Contoh keputusan memakai keluaran preset Ilustratif. Dashboard menempatkan rekomendasi di samping peta pada desktop dan sebelum peta di ponsel.
- **File** — Halaman dan tema di `07-webapp/app/`, navigasi dan panel di `07-webapp/components/`, serta penyesuaian tes UI di `07-webapp/scripts/`.
- **Verifikasi** — `npm run verify` lulus untuk build produksi, paritas dua preset, validasi skenario, dan lint. Chromium memeriksa tujuh rute pada 360–1440 px, keyboard dan fokus, pengganti peta GIS, skenario tersimpan, ekspor CSV kedua preset, serta tampilan cetak.
- **Open items** — Deploy Vercel dan pengukuran performa sebelum/sesudah belum dilakukan.

### 2026-12-01 · Sesi 81 — Implementasi Addendum Revisi UX (LP/DB/DK/PB/HS)

**Konteks** — Pengguna menetapkan `SIPRIOCCTV_UX_REVISION_ADDENDUM.md` sebagai prioritas terbaru, mengalahkan bagian audit sebelumnya yang bertentangan. Fokus: bug GIS, konsistensi trace AHP, kenyamanan navigasi, keterbacaan tabel, dan penyederhanaan UI. Wajib mempertahankan ArtCraft Light, fitur existing, metodologi paper, serta hasil AHP–TOPSIS; tanpa push/deploy.

**Keputusan & implementasi**
- **LP-01/LP-02:** landing 6 bagian dengan kalimat pembuka verbatim; metode dijelaskan tanpa matriks/rumus/skor; alur 4 langkah; catatan prototipe; CTA tunggal **Buka Dashboard**. Hero memakai ilustrasi aset lokal tim `jatinangor-hero.jpg` (bukan foto lapangan) dengan alt text, rasio cadangan, dan caption “bukan foto lapangan”.
- **DB-01:** judul dashboard 26–40 px; peta map-first dengan grid 8/4; panel kanan Fase 1 lalu peringkat; kartu status alur dipindah setelah grid. Ringkasan hanya memuat lokasi Fase 1 asli (fallback dua teratas dihapus); empty state menjelaskan plafon/C9.
- **DB-02:** override global `.leaflet-pane { z-index: 10 !important }` dihapus; instance peta tunggal, tile layer hanya dibuat ulang saat ganti gaya/retry; `invalidateSize` setelah layout stabil; guard koordinat non-finite. Kegagalan tile menampilkan status jujur + **Coba lagi** + opsi skematik, tanpa auto-fallback 2D. Reproduksi lokal dengan tile normal tidak menunjukkan basemap hilang; kegagalan tile diuji dengan abort request.
- **DB-03:** label **Tampilan peta**, opsi Urgensi/Kesiapan/Jarak CCTV, preferensi valid tersimpan; tombol **Pusatkan kembali** (selection → zoom 16, tanpa selection → fit bounds kandidat valid; nonaktif + penjelasan bila tidak ada koordinat).
- **DB-04:** modal peringkat lengkap memuat semua alternatif, skor TOPSIS, fase/status, C9, biaya; Escape/Tutup dan fokus kembali ke tombol pembuka.
- **DK-01:** template CSV dihasilkan dari parser aktual; panduan kolom/satuan/delimiter/encoding/desimal/quoting; error per baris dan kolom (maks 25); pratinjau jumlah baris; konfirmasi menimpa; batas 1 MB; ID baru dipisahkan dan ditolak; ekspor CSV meng-escape formula injection.
- **PB-01:** tabel bobot TOPSIS dengan kolom **Peringkat**, urut menurun, aturan seri toleransi 10⁻⁶, total bobot, C9 dikecualikan.
- **PB-02:** akar masalah adalah kolom “Rata-rata” yang menampilkan bobot eigenvector. Sekarang rata-rata baris diberi label **aproksimasi** dan dihitung terpisah; bobot final/λmax/CI/RI/CR dibaca dari satu keluaran engine; preset datar 8×8 mendapat trace 4 langkah penuh. `CI` ditambahkan ke hasil hierarki. Metode dan angka paper tidak berubah.
- **HS-01:** jejak TOPSIS menjadi accordion 6 tahap; tabel 14 px, line-height 1.5, tabular numerals, kolom segmen sticky, scroll hanya di kontainer; trace desktop dipindah ke baris penuh.
- **HS-02:** kartu fase menampilkan total, plafon, sisa, daftar lokasi, peringatan bersyarat, dan kandidat tak teralokasi terpisah.
- **HS-03/HS-04:** tabel bobot sensitivitas (awal, baru, selisih pp, total 100%); disclosure **Mengapa peringkat berubah?** per alternatif memakai skor dan D⁺/D⁻ aktual, membedakan variasi relatif dari poin persentase, dan menegaskan kontribusi jarak tidak linear.
- **HS-05:** tombol **Buka Skenario Saya** di `/hasil` membuka picker di tempat; `ScenarioDialog` memakai `router.replace(pathname+search)` di halaman hasil; parameter `segmen` disinkronkan ke alternatif aktif.
- **Audit lanjutan (3 agent):** segmen aktif dipertahankan saat ganti preset (`applyScenario`/`setDatasetId`/`returnToPreset`); AHP lokal menampilkan matriks/bobot/λmax/CI/CR + trace per klaster dan pasangan lokal dapat disimulasikan; panduan CSV memuat C9 dan impor tersedia di mode proyek; label sensitivitas mengikuti dataset (naskah C3 = Defisiensi PJU); deteksi pertukaran peringkat memakai perubahan tanda selisih; seri CC diberi toleransi 10⁻⁹; hero dikompresi 1,0 MB → 421 KB; `LandingAtlas` + CSS mati dihapus.
- **Tes:** skrip lama `ui-workflow.mjs`/`ui-scenario.mjs` menargetkan UI pra-addendum dan dipindah menjadi `legacy-ui-*.mjs` (tidak dijalankan default). Acceptance aktif: `ui-addendum.mjs` (baru), `ui-guided-flow.mjs`, `workflow-check.mts`, `scenario-check.mts`. `test:ui` disinkronkan ke label/struktur saat ini. `test:acceptance` ditambahkan.

**File** — `07-webapp/app/{page,dashboard/page,ahp/page,kriteria/page,hasil/page,sensitivitas/page,globals.css}`, `07-webapp/components/{SiteHeader,AllocationSummary,CriteriaCsvImport,TopsisTraceDetails,AhpMatrixTrace,SurveyWorkbench}.tsx`, `07-webapp/components/map/{PriorityMapGIS,MapModeToggle}.tsx` (hapus `LandingAtlas`), `07-webapp/components/workflow/ScenarioDialog.tsx`, `07-webapp/lib/{store,format,criteria-csv}.ts`, `07-webapp/lib/engine/{ahp,types}.ts`, `07-webapp/public/images/jatinangor-hero.jpg`, `07-webapp/scripts/{ui-addendum,ui-addendum-shots,ui-check,ui-guided-flow,scenario-check,legacy-ui-workflow,legacy-ui-scenario}`, `07-webapp/package.json`, `docs/ux-addendum/README.md` + screenshot before/after, `PROGRESS.md`.

**Verifikasi** — `npm run verify` LULUS (eslint, scenario-check, parity, build 10 halaman statis). `npm run test:acceptance` LULUS: **178 PASS, 0 FAIL** addendum, 16 bugs, 17 export, 0 pelanggaran a11y (14 pemindaian), 33 UI, 5 unit workflow + guided flow, 36 scenario. Screenshot final 22 gambar (1440/390 px) di `docs/ux-addendum/screenshots/after/`; sebelum di `before/`.

**Open items** — Tinjau visual dengan jaringan OSM normal di perangkat fisik; pertimbangkan foto Jatinangor berlisensi untuk hero; push/deploy menunggu persetujuan pemilik; skrip legacy hanya arsip.

### 2026-12-01 · Sesi 80 — Implementasi Alur Keputusan Terpandu 4 Langkah (M0–M4)

**Konteks** — Mengimplementasikan revisi UI/UX sesuai `sipriocctv-agent-kit/SIPRIOCCTV_UX_AUDIT.md` dan `AGENT_PROMPT.md` dengan fokus pada orientasi pengguna pemula, pemisahan mode baca-saja vs draf, alur terpandu 4 langkah, dan kepatuhan penuh terhadap metodologi AHP–TOPSIS serta desain ArtCraft Light.

**Keputusan** —
- **M0 (Baseline):** SHA HEAD `27159ecf9a45e2b10def0b5f84e1d250bb827bb3` (`main`, Node `v24.22.0`). `npm run verify`, `test:bugs`, `test:export`, dan `test:a11y` lulus sebagai baseline.
- **M1 (Workflow State, Stepper, Context Header, Entry Intent):** Menambahkan `07-webapp/lib/workflow-status.ts` (derived selector murni untuk 4 tahap `data → weights → ranking → plan` dengan token revisi per konteks dan penyimpanan review per skenario di `lib/store.tsx`). Menambahkan `ScenarioContext`, `DecisionStepper`, `StepActions`, `ScenarioDialog` (salin Jatinangor, salin Naskah UTS, data kosong, impor JSON dengan pratinjau), serta `WorkflowChrome` di `app/layout.tsx`. Memperbarui `SiteHeader.tsx` (`Ringkasan`, `Data lokasi`, `Bobot kriteria`, `Hasil & rencana`), CTA Beranda (`Mulai analisis` + `Lihat contoh hasil paper`), dan kartu *resume* di `/dashboard`.
- **M2 (Editor Data & AHP):** Memperjelas ringkasan kelengkapan dan status baca-saja di `/kriteria`, menambahkan `StepActions`, dan memperbaiki header tabel kosong untuk a11y. Di `/ahp`, menonjolkan 3 bobot terbesar, grafik batang seluruh bobot, badge konsistensi CR (< 0,10 bukan validasi lapangan), serta *progressive disclosure* matriks 8×8.
- **M3 (Pemisahan Hasil & Rencana + Label Bersyarat):** Memisahkan Langkah 3 (`#peringkat-urgensi`, deteksi seri, kolom `Kesiapan teknis (C9)` terpisah dari `Rencana fase`) dan Langkah 4 (`#rencana-pemasangan`, `AllocationSummary` dengan lencana `Bersyarat` untuk C9 di bawah ambang dan penjelasan fase kosong).
- **M4 (Aksesibilitas, Responsif & Uji):** Memperbaiki struktur `<ul>` pada ringkasan bobot `/ahp` dan menempatkan `WorkflowChrome` di dalam `<main>` sehingga `test:a11y` turun ke **0 pelanggaran serius/kritis dan 0 pelanggaran ringan** pada 14 pemindaian (7 rute × desktop & mobile). Menambahkan `scripts/workflow-check.mts` dan `scripts/ui-guided-flow.mjs`.

**File** — `07-webapp/lib/workflow-status.ts`, `07-webapp/lib/store.tsx`, `07-webapp/components/workflow/{ScenarioDialog,ScenarioContext,DecisionStepper,StepActions,WorkflowChrome}.tsx`, `07-webapp/components/{SiteHeader,AllocationSummary}.tsx`, `07-webapp/app/{layout,page,dashboard/page,kriteria/page,ahp/page,hasil/page,globals.css}`, `07-webapp/scripts/{workflow-check.mts,ui-guided-flow.mjs,ui-bugs.mjs,ui-export.mjs}`, `PROGRESS.md`.

**Verifikasi** —
- `cd 07-webapp && npm run verify`: LULUS (`eslint`, `scenario-check` 30/30, `parity` 75+, `next build` 10 rute).
- `node --test scripts/workflow-check.mts`: LULUS 5/5.
- `npm run test:bugs`: LULUS 16/16; `npm run test:export`: LULUS 13/13; `npm run test:a11y`: LULUS (0 serius/kritis, 0 ringan pada 14 pemindaian); `node scripts/ui-guided-flow.mjs`: LULUS (T01–T03, T06, T12, T17, T23 mobile 390px tanpa overflow, 0 error konsol) dengan tangkapan layar di `07-webapp/.shots/ux-revisi/`.

**Open items** — Skrip uji lama `ui-check.mjs`, `ui-scenario.mjs`, dan `ui-workflow.mjs` (butuh `CHROME`) masih memuat sebagian selektor/label lama dari sebelum Sesi 78–80 dan belum disinkronkan seluruhnya; perubahan siap di-commit jika disetujui pengguna.

---

### 2026-12-01 · Sesi 79 — Susun Ulang Alur Beranda Menjadi 6 Bagian Narasi

**Konteks** — Pengguna menyarankan urutan narasi Beranda yang lebih runtut: Hero → Latar Belakang → Tentang Sistem → Metode AHP & TOPSIS → Alur Kerja 4 Langkah → CTA Mulai Eksplorasi.

**Keputusan** — Menyusun ulang [07-webapp/app/page.tsx](07-webapp/app/page.tsx) sesuai urutan 6 bagian tersebut dengan tetap mempertahankan `LandingAtlas` (peta skematik Jatinangor, tanpa ikon kamera dominan) serta `id="metode"` untuk kompatibilitas uji UI. Menyesuaikan grid 4-kolom langkah pada `07-webapp/app/globals.css` (`repeat(4, minmax(0, 1fr))` di desktop, `repeat(2, ...)` di tablet), menambah `min-height: 300px` peta di mobile, dan menaikkan batas bawah posisi pin di `LandingAtlas.tsx` (`HEIGHT - 78`) agar pin `3` tidak menumpuk di atas legenda pada viewport 390 px.

**File** — `07-webapp/app/page.tsx`, `07-webapp/components/map/LandingAtlas.tsx`, `07-webapp/app/globals.css`, `PROGRESS.md`.

**Verifikasi** — `cd 07-webapp && npm run verify` LULUS (`eslint`, `scenario-check`, `parity`, `next build` 10 rute). Pemeriksaan Chromium pada `/` (Desktop `1440px` dan Mobile `390px`): semua ID bagian hadir, `0` *horizontal overflow*, `0` error konsol, dan `0` pelanggaran `axe-core` WCAG 2.1 A/AA.

**Open items** — Perubahan siap di-commit dan di-push bila disetujui pengguna.

---

### 2026-12-01 · Sesi 78 — Perkaya Konten Beranda & Legenda Peta Skematik

**Konteks** — Pengguna menilai tampilan Beranda masih terlalu ringkas dan meminta penambahan konten substantif yang relevan dengan konteks Jatinangor dan sistem DSS.

**Keputusan** — Menambahkan legenda ringkas di `LandingAtlas.tsx` (fase aktif, titik terpilih, urutan urgensi `1–5`), mengembalikan `id="metode"` pada blok *Dari survei ke pemasangan*, serta menambahkan 4 blok konten baru di `app/page.tsx` dengan gaya grid hairline `ArtCraft Light` (`globals.css` tanpa warna hex baru):
1. **Konteks Jatinangor (`#konteks`):** 3 angka kunci terverifikasi dari `archive/08-docs/data-dan-sumber.md` (`>98.000 jiwa` BPS 2024, `155 kasus` kriminalitas 2023, `4.250 kamar` kos Hegarmanah).
2. **Sembilan Kriteria (`#kriteria`):** 3 klaster urgensi (`Risiko`, `Paparan Aktivitas`, `Karakteristik Spasial`) dengan persentase bobot dinamis dari `result.ahp.weights` plus `Kendala & Anggaran` (`C9` dan plafon fase), tertaut ke `/ahp`.
3. **Jalur Kerja Cepat (`#jalur-kerja`):** 4 kartu akses langsung ke `/dashboard`, `/perbandingan`, `/kriteria`, dan `/sensitivitas`.
4. **Sumber Data & Batas Simulasi (`#bukti`):** Membedakan data rujukan resmi/spasial vs estimasi `[SIMULASI]` per segmen beserta pita CTA penutup.

**File** — `07-webapp/app/page.tsx`, `07-webapp/components/map/LandingAtlas.tsx`, `07-webapp/app/globals.css`, `PROGRESS.md`.

**Verifikasi** — `cd 07-webapp && npm run verify` (`eslint`, `scenario-check`, `parity`, `next build` 10 rute) LULUS. Pada Chromium: seluruh asersi Beranda pada `test:ui` dan `test:workflow` LULUS tanpa error konsol; `test:a11y` mencatat **0 pelanggaran** pada Beranda Desktop (`1440px`) dan Mobile (`390px`) serta 0 pelanggaran serius/kritis di seluruh 7 rute. (Catatan: beberapa asersi lama `test:ui` dan `test:workflow` pada rute `/kriteria`, `/ahp`, `/hasil`, `/perbandingan`, dan `/dashboard` gagal akibat perubahan label/format dari commit sebelumnya, di luar cakupan Beranda.)

**Open items** — Sinkronisasi skrip uji `ui-check.mjs` dan `ui-workflow.mjs` untuk rute kerja selain Beranda; opsional tambah foto konteks berizin Jatinangor di Beranda.

---

### 2026-12-01 · Sesi 77 — Jadikan Beranda atlas keputusan interaktif

**Konteks** — Pengguna ingin Beranda punya identitas yang lebih kuat dan memberi pengalaman yang khas Jatinangor.

**Keputusan** — Arah tipografis `name-as-monument` menonjolkan nama Jatinangor. Kanvas menggambar koridor dari data skematik proyek, dengan penanda peringkat yang terhubung ke daftar fase. Lokasi, anggaran, dan tautan alasan mengikuti hasil DSS aktif. Informasi metode diletakkan di bawah panel, setelah pengguna bisa mencoba keputusan.

**File** — `07-webapp/app/page.tsx`, `app/globals.css`, `components/map/LandingAtlas.tsx`, dan pemeriksaan Beranda di `scripts/ui-{check,workflow}.mjs`.

**Verifikasi** — `npm run verify`, lint statis desain, dan `git diff --check` lulus. Build produksi diperiksa di Chromium pada 1440, 768, 390, dan 360 px. Pemilihan fase melalui keyboard mengubah anggaran. Pemilihan penanda membuka fase yang sesuai dan memperbarui tautan alasan. Halaman tidak melebar.

**Open items** — Publikasi Vercel belum diperiksa.

---

### 2026-12-01 · Sesi 76 — Rapikan repositori untuk pengembangan website

**Konteks** — Pengguna ingin root repo berfokus pada website dan materi akademik dipindah ke arsip.

**Keputusan** — Pertahankan `07-webapp/` sebagai jalur aplikasi dan Vercel. Letakkan rencana serta referensi desain di `docs/`. Satukan proposal, paper, prototipe offline, dokumen, dan rencana lama di `archive/`. Berkas akademik yang sudah dipindah pengguna ke `99-arsip/` disalin ke struktur arsip yang dapat dilacak Git dari versi terakhir yang tercatat. Salinan lokal tetap tersedia.

**File** — `README.md`, `AGENTS.md`, `.gitignore`, `docs/`, `archive/`, `07-webapp/README.md`, dan jalur berkas pada skrip website.

**Verifikasi** — Semua berkas tercatat yang direlokasi ditemukan di lokasi baru. Tautan relatif dokumentasi diperiksa. `npm run verify` dan `git diff --check` lulus. Pengimpor XLSX membaca berkas dari jalur arsip dan menghasilkan JSON di direktori sementara.

**Open items** — Perubahan struktur tersedia di workspace lokal.

---

### 2026-12-01 · Sesi 75 — Siapkan revisi webapp untuk GitHub

**Konteks** — Pengguna meminta hasil revisi dikirim langsung ke GitHub.

**Keputusan** — Masukkan perubahan webapp dari revisi atlas, kalkulator survei, dan audit UI ke commit rilis. Penghapusan berkas akademik di luar `07-webapp/` dan berkas rencana lokal berada di luar cakupan commit ini.

**File** — `07-webapp/` dan log ini.

**Verifikasi** — `main` dan `origin/main` berada di commit yang sama sebelum perubahan dicatat. Pemeriksaan diff lulus. Hasil build dan pemeriksaan peramban tercatat di Sesi 74.

**Open items** — Status deploy Vercel terpisah dari push GitHub.

---

### 2026-12-01 · Sesi 74 — Validasi audit UI dan ringkas tampilan keputusan

**Konteks** — Pengguna meminta audit tangkapan layar dicocokkan dengan versi sekarang, lalu meminta perbaikan UI dan pengurangan catatan yang berulang.

**Keputusan** — Temuan tentang peta Beranda, posisi aksi Tambah titik, skenario aktif, dan arah nilai Saaty berasal dari tampilan sebelumnya. Perbaiki yang masih terlihat: penanda peringkat netral, peta GIS desktop lebih besar dan penanda berdekatan dipisah saat zoom, slider Saaty berawal dari titik tengah, matriks C1–C9 memakai nama dan satuan, serta pratinjau peringkat muncul langsung di Data Kriteria. Hasil meringkas tabel, menegaskan status simulasi, dan menampilkan selisih terbobot pada rincian alasan. Hapus teks preset yang berulang dan panel bukti lama dari alur edit. Pesan kesalahan dan peringatan yang memerlukan tindakan tetap tersedia.

**File** — Dashboard, Data Kriteria, Pembobotan, Hasil, Sensitivitas, `globals.css`, komponen peta, `SegmentDecision`, `AllocationSummary`, `NumberCell`, `lib/palette.ts`, dan pemeriksaan judul di `scripts/ui-check.mjs`.

**Verifikasi** — `npm run verify`, build produksi akhir, dan `git diff --check` lulus. Chromium 1366 dan 390 px memeriksa jarak penanda, klik titik, keterbacaan tooltip, urutan kolom, slider dari keyboard, format plafon, rincian selisih, dan penolakan CSV rusak. Dokumen tetap selebar viewport. Ubin OSM diblokir selama pemeriksaan lokal.

**Open items** — Tinjau peta dengan jaringan normal dan lakukan uji pengguna di perangkat fisik sebelum rilis.

---

### 2026-12-01 · Sesi 73 — Kalkulator survei dan skenario bernama

**Konteks** — Pengguna ingin preset tim dan kalkulator mandiri memakai Dashboard, halaman hasil, dan mesin DSS yang sama.

**Keputusan** — Preset Jatinangor tetap tampil saat pertama masuk. Dialog Buat skenario membuka salinan preset atau draf tanpa titik. Titik disimpan sebagai draf dengan nilai kosong yang berbeda dari nol. Panduan C1–C9, progres isian, koordinat opsional, dan dokumentasi tersedia di form per titik. Saat data lengkap, tindakan Hitung prioritas meneruskan masukan ke mesin yang sama dan membuka ringkasan. Perubahan titik, plafon, atau bobot meminta hitung ulang. Skenario bernama dapat diperbarui atau disimpan sebagai versi baru. Versi anggaran dari survei yang sama memakai dokumentasi titik yang sama. Cadangan Skenario Saya lama masih dapat dibuka.

**File** — `07-webapp/components/{SurveyScenarioControls,SurveyWorkbench,SurveyPointForm,SurveyResultGate}.tsx`, `lib/{survey-project,store,scenario,segment-photos}.ts*`, Dashboard, Data Kriteria, Pembobotan, Beranda, Hasil, Bandingkan, Sensitivitas, dan komponen peta.

**Verifikasi** — `npm run verify` dan `git diff --check` lulus. Chromium pada 1366 dan 390 px memeriksa preset siap lihat, salinan preset, draf kosong, validasi bernama per titik, nilai nol, hitung, ubah plafon, hitung ulang, dua versi bernama, buka ulang, dan muat ulang. Perubahan bobot juga terkonfirmasi meminta hitung ulang.

**Open items** — Penyimpanan per browser. Draf yang belum disimpan perlu dihitung dan disimpan sebelum muat ulang. Pengujian ponsel memakai viewport Chromium.

---

### 2026-12-01 · Sesi 72 — Ringkas Dashboard dan alasan lokasi

**Konteks** — Pengguna meminta peningkatan UI/UX lanjutan setelah revisi atlas.

**Keputusan** — Jadikan nama rekomendasi Fase 1 sebagai pintasan ke detail lokasi. Susun angka terpakai, plafon, dan sisa sejajar. Pindahkan pengaturan tampilan dan lapisan peta ke bawah kanvas. Di ponsel, pemilihan dari peringkat menggulir dan memfokuskan detail. Di Hasil, dahulukan alasan dan ketersediaan anggaran. Nilai pembanding dan rumus tetap dapat dibuka lewat bagian rincian.

**File** — `07-webapp/app/{dashboard/page.tsx,globals.css}`, `components/{SegmentDecision,SegmentPhotos}.tsx`, dan `components/map/{MapModeToggle,PriorityMapGIS,PriorityMapPanel}.tsx`.

**Verifikasi** — Lint, build produksi, dan pemeriksaan diff lulus. Chromium pada 1366, 390, dan 360 px membuka A1 dari ringkasan, memeriksa fokus dan pilihan peringkat, membuka alasan serta tabel lewat keyboard, lalu kembali ke Dashboard. Halaman tidak melebar saat tabel dibuka.

**Open items** — Foto jalan untuk Beranda, uji tugas dengan pengguna di ponsel fisik, dan sinkronisasi lintas perangkat bila dibutuhkan tim.

---

### 2026-12-01 · Sesi 71 — Atlas Jatinangor, dokumentasi foto, dan simulasi plafon

**Konteks** — Pengguna meminta redesign diterapkan langsung, dari beranda sampai alasan keputusan, pengeditan segmen, dokumentasi foto, dan penyimpanan plafon percobaan.

**Keputusan** — Terapkan palet atlas yang ditentukan pengguna. Beranda menampilkan cuplikan peta skematik dan hasil dari skenario aktif. Dashboard menampilkan nama lengkap, biaya, dan sisa plafon Fase 1. Tautan alasan membawa ID dan tab Dashboard. Data Kriteria mengelompokkan isian dan menempatkan matriks lengkap di balik tombol pada ponsel. Foto dan thumbnail disimpan di IndexedDB dengan kunci preset, ID, dan koordinat segmen. Plafon percobaan memakai mesin DSS yang sama dan disimpan melalui Skenario Saya. Pembobotan menampilkan bobot aktif sebelum matriks sesuai mode preset.

**File** — `07-webapp/app/{page,globals.css}`, halaman `dashboard`, `kriteria`, `ahp`, `hasil`, `perbandingan`, komponen `SegmentDecision`, `SegmentPhotos`, `PriorityMapPanel`, `PriorityMapGIS`, serta `lib/{store,palette,segment-photos}`.

**Verifikasi** — `npm run lint`, `npm run build`, dan `git diff --check` lulus. Chromium pada 1366, 390, dan 360 px menjalankan alur dari beranda, pemilihan segmen, fokus alasan, kembali, simulasi, simpan, dan muat ulang. Diperiksa juga foto kosong, penolakan file rusak, simpan foto dan buka kembali, Escape dan fokus dialog, menu dan tab dengan keyboard, urutan ringkasan AHP, serta peta skematik ketika ubin GIS diblokir.

**Open items** — Beranda memakai peta skematik karena belum ada foto jalan setempat di repositori. Penyimpanan saat ini per browser. Sinkronisasi antarpengguna memerlukan penyimpanan bersama. Pemeriksaan ponsel dilakukan melalui viewport Chromium.

---

### 2026-12-01 · Sesi 70 — Menerapkan revisi alur keputusan `Rencana-Revisi-SiPrioCCTV.md`

**Konteks** — Rencana revisi menuntut tiga pertanyaan terjawab di satu layar dashboard (lokasi fase 1, biaya/sisa, alasan), alasan yang dapat ditelusuri, serta istilah/arah AHP yang konsisten. Audit repo menunjukkan sebagian besar sudah ada (empat tujuan navigasi + `aria-current`, tiga tab Hasil, ringkasan fase, peta GIS/2D, dua preset, Skenario Saya). Yang belum: sisa anggaran di ringkasan, nama skenario + jalan ganti, tautan alasan yang memulihkan segmen dan memfokuskan judul, label C9 sebagai nilai+arti, tombol Edit per segmen, penjelasan CR, dan **arah slider AHP yang terbalik** (kanan = B lebih penting menulis A/B > 1).

**Keputusan** — (1) Mempertahankan palet ArtCraft Light di `lib/palette.ts`; usulan palet hijau pada rencana §3 tidak diterapkan karena AGENTS.md §6 mengunci hue ke `artcraft-design/DESIGN.md`. (2) Beranda memakai preset **Ilustratif** (default dashboard) agar contoh dan dashboard yang dibuka identik, dengan biaya per titik, sisa, dan jumlah fase. (3) Slider AHP ditulis ulang agar kiri = A lebih penting, kanan = B lebih penting; mengubah slider saat tab Agregat beralih ke G1 dan diberi label "simulasi responden" vs "bobot agregat". (4) Tautan alasan memakai `?segmen=<id>`, memfokuskan `#alasan-prioritas-title`, dan menampilkan pemberitahuan + fallback bila ID hilang; urutan Hasil = alokasi → alasan → jejak hitung. (5) Foto beranda/dokumentasi, IndexedDB, dan penyimpanan bersama **tidak** dikerjakan pada sesi ini (lihat open items).

**File** — `07-webapp/lib/format.ts` (helper `c9Status`), `components/SegmentDecision.tsx` (judul peringkat, kalimat alasan dari nilai+satuan, C9, tautan kembali/dashboard), `app/hasil/page.tsx` (deep link + fokus, urutan ulang, label C9), `app/dashboard/page.tsx` (sisa, nama skenario, tombol rencana/bandingkan), `app/page.tsx` (preset Ilustratif), `app/kriteria/page.tsx` (daftar edit HP, tombol Edit per baris, fokus formulir, nilai acuan), `app/ahp/page.tsx` (arah slider, label sumber, penjelasan CR, bobot lokal), `app/perbandingan/page.tsx` (kalimat urgensi/fase, plafon dasar vs percobaan, detail saat selisih nol), `app/sensitivitas/page.tsx` (peringkat awal), `components/map/{MapModeToggle,MapLegend,PriorityMapPanel,PriorityMapGIS}.tsx` (label Kesiapan C9/Jarak CCTV, satuan legenda, daftar titik), `components/ResultsNav.tsx`, `components/SiteHeader.tsx` (label menu + halaman aktif), `scripts/ui-check.mjs`, `scripts/ui-workflow.mjs` (+1 tes arah AHP).

**Verifikasi** — `npm run lint` bersih; `npm run scenario-check` dan `npm run parity` lulus; `npm run build` lulus 10 rute. Peramban (`next start -p 3111`): `test:workflow` **21/21** lulus, `test:ui`, `test:scenario`, `test:export` lulus, `test:a11y` 0 pelanggaran. Satu kegagalan awal `waitFor` `.leaflet-container` pada uji mobile tidak terulang (flaky pemuatan chunk); uji tunggal dan run penuh berikutnya lulus.

**Open items** — §4 rencana (foto beranda, dokumentasi per segmen, kamera/thumbnail, batas 5 foto/10 MB) belum ada; §5 penyimpanan IndexedDB dan mode bersama belum; palet usulan §3 belum (terkunci ArtCraft); uji tugas 5 pengguna dan jadwal 8 minggu di luar cakupan sesi.

---

### 2026-12-01 · Sesi 69 — Commit, merge dengan origin, dan push

**Konteks** — Pekerjaan ArtCraft Light (beranda + 6 layar, `lib/palette.ts`, layar Dashboard/Perbandingan, komponen keputusan & bukti) masih belum ter-commit, sementara `origin/main` sudah lebih maju dengan 7 commit webapp (26 Nov) dari iterasi sebelumnya. Push pertama ditolak karena riwayat bercabang.

**Keputusan** — `artcraft-design/research/` (25 MB tangkapan layar + `node_modules` riset sekali pakai) di-ignore; hanya `artcraft-design/DESIGN.md` yang di-commit karena itu rujukan hue di AGENTS.md. Commit kerja (1 Des) lebih baru daripada commit origin (26 Nov) dan isinya superset (`scenario.ts` dengan `criterionRule`/`validCriterionValue`, `store.tsx` dengan `hydrated`/`importScenario`, `buildCsv`, uji workflow 20 tes vs 9), sehingga seluruh konflik webapp diselesaikan ke sisi lokal; `Sidebar.tsx` tetap dihapus (digantikan `SiteHeader`/`ChapterNav`). `PROGRESS.md` memuat kedua sisi; entri origin (Sesi 37–38) diletakkan di bawah entri lokal (Sesi 39–68).

**File** — `.gitignore` (`artcraft-design/research/`), `07-webapp/**` (19 konflik), `PROGRESS.md`.

**Verifikasi** — `npm run verify` lulus (lint, scenario-check, parity, build 10 rute). Uji peramban pada `next start -p 3111`: `test:bugs`, `test:ui`, `test:scenario`, `test:export` lulus; `test:workflow` 20/20 lulus setelah `CHROME=` diarahkan ke Chromium lokal (tidak ada biner `headless_shell` untuk versi playwright-core yang dipakai). `main` sudah di-push (`e47938d..c8292da`).

**Open items** — `scripts/ui-workflow.mjs` masih butuh `CHROME` eksplisit; `05-aplikasi/data/alternatif-kriteria.csv` ikut ter-commit dengan kutip CSV tambahan (isi data identik) dari perubahan tak terlacak sebelumnya.

---

### 2026-11-30 · Sesi 68 — Verifikasi browser penuh dan pemulihan panel bukti

**Konteks** — Uji browser yang sebelumnya tertahan karena Chromium tidak tersedia akhirnya dijalankan. Hasilnya memunculkan dua regresi fungsional dari sesi pembersihan teks: panel **Sumber data & status** hilang dari halaman Kriteria, dan ringkasan semua fase hilang dari Dashboard.

**Keputusan** — Panel bukti dipulihkan dalam bentuk ringkas (`components/SegmentEvidence.tsx`): status per kriteria (Input manual/Impor CSV/Simulasi), tanggal input, keterangan tanggal pengukuran belum tercatat, dan checklist survei. Dashboard kembali menampilkan `AllocationSummary` berjudul **Rencana pemasangan bertahap**. Tautan "Lihat rincian alasan" diganti dari anchor mati menjadi `Link` ke `/hasil`. Status "Skenario Saya aktif" di Dashboard diberi `role="status"` agar konsisten dengan halaman Kriteria. Skrip uji lama diselaraskan dengan label ber-satuan dan pemilih preset yang kini hanya ada di Dashboard.

**File** — `07-webapp/components/SegmentEvidence.tsx` (baru), `components/SegmentDecision.tsx`, `app/kriteria/page.tsx`, `app/dashboard/page.tsx`, `scripts/{ui-workflow,ui-check,ui-bugs,ui-scenario,ui-export}.mjs`.

**Verifikasi** — `npm run verify` lulus (lint, scenario-check, parity, build). Uji browser dengan Chromium lokal: workflow **20/20**, ui-check **31/31**, ui-bugs **16/16**, ui-scenario **26 cek**, ui-export **17/17**, a11y **0 pelanggaran** pada 7 rute desktop + mobile. `git diff --check` lulus.

**Open items** — Push ke GitHub dan deploy Vercel belum dilakukan. Nilai C1–C9 kandidat A6–A15 tetap `[SIMULASI]`.


### 2026-11-28 · Sesi 67 — Perbaiki ringkasan jejak AHP

**Konteks** — Setelah panel “Bagaimana bobot AHP terbentuk?” dipoles, pengguna melaporkan tampilannya menjadi rusak.

**Keputusan** — Browser menampilkan marker bawaan `<summary>` bersamaan dengan layout flex sehingga ikon dan judul bertumpuk. Tegaskan layout summary dan hilangkan marker lintas browser. Sederhanakan label kontrol menjadi “Lihat jejak”/“Tutup jejak”; ubah label AHP menjadi teks biasa agar tidak menjadi kotak ikon berwarna.

**File** — `07-webapp/app/ahp/page.tsx`, `07-webapp/app/globals.css`, `PROGRESS.md`.

**Verifikasi** — Ditinjau langsung pada viewport ponsel: ringkasan tidak bertumpuk, empat langkah tampil dua kolom, detail tabel tetap bisa digeser, dan lebar dokumen sama dengan viewport (365 px). `npm run lint`, `npm run build`, dan `git diff --check` lulus.

**Open items** — Periksa tampilan rilis pada perangkat nyata setelah deploy.

---

### 2026-11-28 · Sesi 66 — Poles panel jejak AHP

**Konteks** — Pengguna meminta tampilan bagian “Bagaimana bobot AHP terbentuk?” diperindah secara UI.

**Keputusan** — Ubah pembuka accordion menjadi panel dengan ikon AHP, deskripsi satu baris, dan affordance buka/tutup. Tambahkan roadmap empat tahap dan tata tiap langkah sebagai kartu bernomor. Tabel dan angka tetap responsif; roadmap berganti menjadi grid dua kolom pada ponsel.

**File** — `07-webapp/app/ahp/page.tsx`, `07-webapp/app/globals.css`.

**Verifikasi** — `npm run lint`, `npm run build`, dan `git diff --check` lulus.

**Open items** — Screenshot visual langsung belum ditinjau karena sesi ini belum memakai browser.

### 2026-11-28 · Sesi 65 — Tampilkan jejak AHP langkah demi langkah

**Konteks** — Pengguna menilai tampilan jejak AHP masih berupa uraian plus satu tabel, belum memperlihatkan alur hitung yang bisa diikuti, dan UI/UX terasa kurang jelas.

**Keputusan** — Panel AHP kini menunjukkan empat langkah berurutan: matriks mentah dan jumlah kolom; normalisasi dengan contoh hitung numerik dan tabel hasil; bobot rata-rata baris; lalu konsistensi dengan tabel A×w, rasio per baris menuju λmax, CI, RI, CR, dan interpretasi hasil. Tambahkan nomor langkah dan hierarki tipografi/pemisah visual.

**File** — `07-webapp/app/ahp/page.tsx`, `07-webapp/app/globals.css`.

**Verifikasi** — `npm run lint`, `npm run build`, dan `git diff --check` lulus.

**Open items** — Tinjauan visual langsung di browser pada desktop/mobile tetap berguna untuk memastikan tabel langkah nyaman dipakai di layar sempit.

### 2026-11-28 · Sesi 64 — Rapikan copy, jejak AHP, dan alasan prioritas

**Konteks** — Pengguna meminta copy footer teknis dihapus, jejak AHP diperjelas, halaman Data Kriteria dibuat lebih fokus untuk edit nilai, serta panel “Mengapa titik ini diprioritaskan?” disamakan dengan gaya tabel Hasil dan lebih menonjolkan alasan utama.

**Keputusan** — Hapus label “Light mode · Data [SIMULASI]”, blok footer “Metode”, dan kalimat status simulasi di footer. Jejak AHP kini menjelaskan tiga langkah dengan contoh skala Saaty, normalisasi, jumlah kolom, serta formula CI/CR. Data Kriteria berganti judul menjadi “Edit Nilai Kriteria”, diberi panduan tiga langkah, satuan pada setiap field, dan penjelasan C1–C8 vs C9/RAB. Panel alasan memakai tabel/data-table yang konsisten dengan Hasil, kolom nilai terpilih diberi tint keputusan, alasan utama diberi callout biru, dan catatan sumber/checklist yang diminta dihapus.

**File** — `07-webapp/app/layout.tsx`, `07-webapp/app/ahp/page.tsx`, `07-webapp/app/kriteria/page.tsx`, `07-webapp/components/SegmentDecision.tsx`.

**Verifikasi** — `npm run lint`, `npm run build`, dan `git diff --check` lulus. Parity sebelumnya tetap lulus; uji browser visual/a11y penuh masih membutuhkan Chromium Playwright.

**Open items** — Perlu tinjauan visual desktop/mobile untuk memastikan callout alasan dan tabel edit tetap nyaman pada lebar layar sempit.

### 2026-11-28 · Sesi 63 — Delta skenario dan kesimpulan sensitivitas

**Konteks** — Pengguna meminta dua item tersisa dari rencana transparansi: delta perbandingan dan kesimpulan otomatis sensitivitas.

**Keputusan** — Tambahkan utilitas murni `compareAllocationItems` untuk menghitung perubahan ranking, CC, fase, biaya, serta segmen baru/hilang. Halaman Bandingkan kini menampilkan empat ringkasan delta dan kolom Delta per segmen. Tambahkan `summarizeSensitivity` yang menghasilkan stabilitas peringkat pertama, stabilitas urutan penuh, jumlah pembalikan, dan skenario pembalikan; halaman Sensitivitas menampilkannya sebagai kesimpulan berbasis seluruh skenario.

**File** — `07-webapp/lib/insights.ts`, `07-webapp/app/perbandingan/page.tsx`, `07-webapp/app/sensitivitas/page.tsx`, `07-webapp/scripts/parity.mts`.

**Verifikasi** — `npm run verify` lulus (lint, scenario-check, parity, build) dan `git diff --check` lulus. Parity mencakup uji delta ranking/CC/fase dan insight rank 1 stabil serta reversal count = 2.

**Open items** — Uji browser visual/a11y penuh masih menunggu executable Chromium Playwright di lingkungan kerja.

### 2026-11-28 · Sesi 62 — Implementasi jejak AHP dan TOPSIS

**Konteks** — Pengguna menyetujui implementasi rencana transparansi AHP–TOPSIS.

**Keputusan** — Ditambahkan `buildTopsisTrace` pada engine dan komponen `TopsisTraceDetails` di Hasil. Setiap segmen kini dapat membuka langkah matriks keputusan, normalisasi, pembobotan, D⁺, D⁻, CC, dan ranking. Pembobotan AHP mendapat accordion jejak yang menampilkan normalisasi kolom, rata-rata prioritas, serta konteks uji CR. Dashboard tetap tidak memuat matriks teknis.

**File** — `07-webapp/lib/engine.ts`, `07-webapp/lib/engine/types.ts`, `07-webapp/lib/engine/topsis.ts`, `07-webapp/scripts/parity.mts`, `07-webapp/components/TopsisTraceDetails.tsx`, `07-webapp/app/hasil/page.tsx`, `07-webapp/app/ahp/page.tsx`, `07-webapp/README.md`.

**Verifikasi** — `npm run parity`, `npm run lint`, `npm run build`, dan `git diff --check` lulus. Parity menambahkan pemeriksaan trace CC A1 = 0,5774. Uji browser interaktif dan axe perlu dijalankan pada mesin dengan Chromium Playwright.

**Open items** — Tambahkan ringkasan delta di Bandingkan dan kesimpulan otomatis di Sensitivitas; keduanya tidak diperlukan untuk memvalidasi trace inti.

### 2026-11-28 · Sesi 61 — Rencana jejak perhitungan AHP–TOPSIS

**Konteks** — Pengguna meminta rencana terperinci untuk memperdalam konteks DSS, AHP, TOPSIS, dan trace langkah demi langkah tanpa mengulang isi Dashboard dan Hasil.

**Keputusan** — Rencana memisahkan Dashboard sebagai orientasi/eksplorasi, Pembobotan sebagai audit AHP, dan Hasil sebagai audit TOPSIS serta alokasi. Trace dibuat dari engine yang sama, dibuka lewat accordion/drawer, dan tetap membawa label `[SIMULASI]`. Tidak dibuat halaman Trace terpisah agar konteks tetap dekat dengan keputusan yang sedang diaudit.

**File** — `tasks/plan-transparency-ahp-topsis.md`, `tasks/todo-transparency-ahp-topsis.md`.

**Verifikasi** — Rencana memuat dependency graph, acceptance criteria, checkpoint, risiko, dan perintah verifikasi. Belum ada perubahan kode pada sesi ini.

**Open items** — Menunggu persetujuan pengguna atas rencana sebelum implementasi Task 1–2 (kontrak trace engine dan formatter audit).

### 2026-11-28 · Sesi 60 — Rapikan kontrol preset dan status dashboard

**Konteks** — Pengguna meminta pemilih preset tidak berada di area paling atas, penjelasan perbedaan preset, serta label jumlah segmen dan CR AHP dibuat lebih jelas. Panel sumber/checklist per segmen juga diminta dihapus.

**Keputusan** — Pemilih preset dipindahkan ke bagian **Kelola skenario** di bagian bawah Dashboard, dengan penjelasan Ilustratif (hierarki/demo) dan Acuan Naskah UTS (AHP datar 8×8/paper). Header kini hanya berisi navigasi. Metadata Dashboard memakai dua chip terpisah untuk jumlah segmen dan konsistensi AHP. Panel sumber data/checklist di Data Kriteria dihapus agar halaman fokus pada matriks dan pengeditan angka.

**File** — `07-webapp/components/SiteHeader.tsx`, `07-webapp/app/dashboard/page.tsx`, `07-webapp/app/kriteria/page.tsx`, `07-webapp/app/page.tsx`, `07-webapp/components/SegmentEvidence.tsx` (dihapus), `07-webapp/README.md`.

**Verifikasi** — `npm run verify` lulus (lint, scenario-check, parity, dan build produksi); `git diff --check` lulus. Uji browser visual tetap perlu dijalankan pada mesin dengan Chromium Playwright.

**Open items** — Uji visual browser perlu dijalankan pada mesin dengan Chromium Playwright untuk memastikan posisi kontrol preset dan chip pada desktop/mobile.

### 2026-11-28 · Sesi 59 — Verifikasi preset penilaian A6–A15

**Konteks** — Melanjutkan permintaan agar pemilihan A6–A15 langsung mengisi C1–C9 dan biaya pada dialog Tambah titik.

**Keputusan** — Preset A6–A15 mempertahankan koordinat patokan dan template penilaian `[SIMULASI]` yang dapat diedit. Setiap kandidat memiliki delapan nilai C1–C8, C9 dalam skala 1–5, dan biaya nonnegatif. Koordinat di luar batas peta tetap diberi peringatan, bukan diam-diam dipindahkan.

**File** — `07-webapp/data/survey-candidates.ts`, `07-webapp/components/SegmentForm.tsx`, `07-webapp/scripts/ui-workflow.mjs`.

**Verifikasi** — `npm run verify` lulus; pemeriksaan statis mengonfirmasi A6–A15 memiliki 10 koordinat dan penilaian lengkap; `git diff --check` lulus. `test:workflow` belum dapat dijalankan karena executable Chromium Playwright tidak tersedia di lingkungan ini.

**Open items** — Jalankan `npm run test:workflow` pada mesin yang memiliki Chromium Playwright untuk verifikasi interaksi browser penuh. Nilai template tetap tidak boleh diperlakukan sebagai hasil survei atau data empiris.


### 2026-11-28 · Sesi 58 — Prefill penilaian kandidat dari dialog

**Konteks** — Pengguna meminta A6–A15 tidak hanya mengisi lokasi, tetapi juga langsung mengisi C1–C9 dan biaya ketika dipilih.

**Keputusan** — Setiap kandidat A6–A15 sekarang memiliki template nilai `[SIMULASI]` untuk C1–C9 dan biaya. Nilai tampil pada langkah Penilaian, dapat diedit sebelum simpan, dan diberi keterangan eksplisit bahwa itu bukan hasil observasi. Pergantian antar-kandidat katalog tidak memunculkan konfirmasi berulang agar alurnya tetap cepat; konfirmasi tetap berlaku saat berpindah dari isian manual.

**File** — `07-webapp/data/survey-candidates.ts`, `07-webapp/components/SegmentForm.tsx`, `07-webapp/scripts/ui-workflow.mjs`, `08-docs/data-dan-sumber.md`.

**Verifikasi** — `npm run verify` lulus (lint, scenario-check, parity, build) dan `git diff --check` lulus. Uji browser tetap perlu dijalankan pada mesin dengan Chromium Playwright.

**Open items** — Template angka tidak boleh dipakai sebagai data lapangan/paper; ganti dengan nilai yang bersumber atau tandai sebagai simulasi pada setiap keluaran.

### 2026-11-28 · Sesi 57 — Validasi publik dan katalog kandidat A11–A15

**Konteks** — Pengguna tidak dapat melakukan survei lapangan dan meminta kandidat tambahan A11–A15 dimasukkan ke aplikasi dengan dasar data internet yang dapat ditelusuri.

**Keputusan** — A11–A15 sekarang tersedia di dialog **Tambah titik**. Setiap kandidat memakai koordinat patokan publik: Puri Indah/OSM (A11), alamat Sukawening (A12), sekolah Darul Fatwa (A13), SMKS PUI dan usulan PJU (A14), serta halte/Pintu D Unpad (A15). Koordinat diberi status patokan sementara; tidak diperlakukan sebagai titik pemasangan final. Sumber publik memvalidasi lokasi dan konteks, bukan skor C1–C9 atau RAB, sehingga nilai penilaian tetap harus berasal dari data numerik yang dapat ditelusuri dan tidak diisi secara spekulatif.

**File** — `07-webapp/data/survey-candidates.ts`, `07-webapp/scripts/ui-workflow.mjs`, `07-webapp/README.md`, `08-docs/data-dan-sumber.md`.

**Verifikasi** — `npm run verify` lulus (lint, scenario-check, parity, dan build produksi); `git diff --check` lulus. Skenario browser `test:workflow` sudah diperbarui untuk mengharapkan opsi A6–A15, tetapi tidak dapat dijalankan di lingkungan ini karena executable Chromium Playwright belum terpasang. Dokumentasi memuat koordinat WGS84, status patokan, dan tautan sumber publik.

**Open items** — Jika aplikasi harus menghasilkan skor empiris tanpa survei, perlu diputuskan sumber numerik publik per kriteria (C1–C9 dan RAB) serta aturan normalisasi; jangan mengubah patokan lokasi menjadi data skor tanpa sumber.

### 2026-11-28 · Sesi 56 — Finalisasi patokan kandidat dan palet data

**Konteks** — Melanjutkan pekerjaan Sesi 55 setelah kandidat A6–A10 diberi patokan koordinat.

**Keputusan** — Dialog kandidat mengisi koordinat patokan A6, A7, A8, A9, dan A10. Label dialog menjelaskan bahwa A6, A7, A8, dan A10 masih perlu digeser ke titik pemasangan hasil survei. Palet angka dan tabel memakai tint biru lembut, skor TOPSIS tebal, subtotal fase tegas, dan legenda peta ringkas.

**File** — `07-webapp/data/survey-candidates.ts`, `components/SegmentForm.tsx`, `app/globals.css`, halaman Dashboard/Kriteria/Hasil/AHP/Bandingkan/Sensitivitas, `components/map/MapLegend.tsx`, README, dokumentasi koordinat, dan mockup.

**Verifikasi** — Build produksi `npm run verify` lulus. Uji katalog A6–A10 lulus setelah koordinat patokan ditambahkan. `git diff --check` lulus. Uji regresi Sesi 55 tetap lulus, termasuk workflow 20/20 dan axe nol pelanggaran.

**Open items** — Koordinat patokan perlu diganti dengan titik pemasangan hasil survei lapangan sebelum data kandidat digunakan sebagai hasil empiris. Push GitHub dan deploy Vercel belum dilakukan.

---

### 2026-11-28 · Sesi 55 — Perhalus penambahan titik, audit koordinat, dan data dashboard

**Konteks** — Pengguna meminta alur tambah titik yang ringkas, kandidat A6–A10, validasi koordinat, pembersihan keterangan yang berlebihan, dan palet yang membuat angka serta tabel lebih mudah dibaca.

**Keputusan** — Ganti form inline menjadi dialog dua langkah. Langkah lokasi menawarkan entri mandiri dan kandidat A6–A10. A9 memakai koordinat halte OSM yang terverifikasi. A6, A7, A8, dan A10 memakai patokan beserta tautan peta karena titik pemasangan spesifik belum ditentukan. ID baru dimulai A16 supaya ID kandidat A6–A15 tetap konsisten dengan dokumentasi. Ringkas legenda peta, header, dan teks bantuan. Gunakan tint biru untuk kolom keputusan, pilihan aktif, skor TOPSIS, dan subtotal fase.

**File** — `07-webapp/components/SegmentForm.tsx`, `components/map/MapLegend.tsx`, `components/map/PriorityMap{GIS,2D}.tsx`, `data/survey-candidates.ts`, `lib/{palette,scenario}.ts`, Dashboard, Kriteria, Hasil, CSS, skrip UI, README, `08-docs/data-dan-sumber.md`, dan mockup terbaru.

**Verifikasi** — `npm run verify` lulus. Chromium lulus `test:workflow` 20/20, `test:scenario`, `test:ui`, `test:bugs`, dan `test:export`. Axe melaporkan nol pelanggaran pada tujuh rute desktop dan ponsel. Tinjau render Dashboard, dialog ponsel, dan Hasil. Peta OSM mengonfirmasi jarak A1 <1 m ke Jalan Sayang, A2 sekitar 35 m ke Gang Ciseke, A3 sekitar 6 m ke Jalan Hegarmanah, A4 sekitar 50 m ke jalan permukiman terpetakan, A5 sekitar 3 m ke Jalan Cikuda, dan A6 sekitar 11 m ke Gang Ciseke.

**Open items** — Validasi lapangan untuk batas segmen dan posisi pemasangan A1–A10, terutama A4 serta akses A7, A8, dan A10. Push GitHub dan deploy Vercel belum dilakukan.

---

### 2026-11-27 · Sesi 54 — Terapkan navigasi, Beranda, dan Dashboard keputusan

**Konteks** — Pengguna meminta implementasi langsung atas rencana Beranda, navbar, dan Dashboard pada Sesi 53.

**Keputusan** — Navbar memakai empat tujuan. Logo membuka Beranda dan navigasi lokal Hasil menjaga ketiga URL lama. Beranda menampilkan cuplikan preset Naskah UTS. Dashboard menampilkan keputusan berdasarkan skenario aktif dengan satu pilihan segmen untuk peta, peringkat, dan alasan. Di ponsel, Peta dan Peringkat menjadi tab dengan dukungan keyboard. Tautan dapat membuka pilihan titik dan panel yang sama.

**File** — `07-webapp/app/`, `07-webapp/components/SiteHeader.tsx`, `ResultsNav.tsx`, `SegmentDecision.tsx`, `SegmentForm.tsx`, `components/map/`, `lib/store.tsx`, `lib/format.ts`, `scripts/ui-*.mjs`, `scripts/capture-mockups.mjs`, panduan webapp, dan tangkapan layar di `08-docs/mockup/`.

**Verifikasi** — `npm run verify` dan uji algoritma offline lulus. Chromium lulus `test:workflow` (18/18), `test:ui`, `test:scenario`, `test:export`, dan `test:bugs`. Axe melaporkan nol temuan pada tujuh halaman di desktop dan ponsel. Periksa lebar 1440, 1024, 768, dan 390 px, zoom Chromium 200%, input sentuh, skenario satu segmen tanpa Fase 1, serta fallback 2D ketika tile OSM diblokir. Pohon aksesibilitas Chromium mengonfirmasi status pilihan sebagai live region `polite`.

**Open items** — Uji audio dengan pembaca layar. Perubahan tersedia di checkout lokal. Push GitHub dan deploy Vercel belum dilakukan pada sesi ini.

---

### 2026-11-27 · Sesi 53 — Susun rencana Beranda dan Dashboard

**Konteks** — Pengguna meminta rencana lengkap untuk landing page, navbar tanpa sidebar, dan interaksi peta, peringkat, serta alasan.

**Keputusan** — Perkuat Beranda yang sudah ada dengan contoh simulasi, sederhanakan navbar menjadi empat tujuan, pertahankan URL hasil, dan letakkan ringkasan keputusan sebelum peta. Rincikan pemilihan segmen bersama, navigasi keyboard, serta uji desktop dan ponsel.

**File** — `tasks/plan-landing-dashboard.md`, dengan tujuh langkah implementasi dan dua checkpoint.

**Verifikasi** — Cocokkan rute, komponen, fakta data, dan skrip pengujian dengan checkout. Gunakan panduan lokal `web-design-guidelines` untuk meninjau elemen yang terkait. Periksa struktur dan tautan rencana.

**Open items** — Tinjau rancangan sebelum implementasi.

---

### 2026-11-27 · Sesi 52 — Tinjau navigasi dan hierarki visual Dashboard

**Konteks** — Pengguna meminta penilaian tampilan Dashboard dan mengusulkan navbar tanpa sidebar agar navigasi ringkas dan identitas visual khas.

**Keputusan** — Pertahankan navbar global. Usulkan empat tujuan utama dan tempatkan perbandingan serta sensitivitas sebagai navigasi lokal di Hasil. Ringkas hero Dashboard dan dahulukan keputusan fase, peta, serta peringkat. Pertahankan gaya ArtCraft Light pada layar kerja.

**File** — Tinjau `07-webapp/app/dashboard/page.tsx` dan `07-webapp/components/SiteHeader.tsx`. Catat temuan dalam `PROGRESS.md`.

**Verifikasi** — Periksa build lokal di Chromium pada viewport 1440 × 900, 1024 × 900, dan 390 × 844. Peta mulai di sekitar 834 px pada desktop dan 1147 px pada ponsel. Inspektor desain menandai label kecil dan judul 40 px pada desktop. Cek menu ponsel dan rujukan skill audit antarmuka di skills.sh.

**Open items** — Susun ulang Dashboard dan menu jika rancangan dilanjutkan ke implementasi.

---

### 2026-11-27 · Sesi 51 — Perkuat skenario, validasi input, dan ekspor CSV

**Konteks** — Pengguna meminta perbaikan atas temuan audit Sesi 50.

**Keputusan** — Validasi JSON sebelum diterapkan, termasuk preset, alternatif, C1–C9, RAB, bobot pasangan AHP, plafon, dan catatan sumber. Pakai aturan kriteria yang sama untuk form, editor, JSON, dan CSV. Sediakan Impor JSON dari kondisi awal dan konfirmasi untuk penggantian skenario, penghapusan, serta reset. Ekspor CSV memakai penanganan kutip dan Blob.

**File** — `07-webapp/lib/{scenario,criteria-csv,format,store}.*`, Dashboard, Data Kriteria, Hasil, komponen NumberCell dan SiteHeader, uji regresi, serta dokumentasi status Supabase.

**Verifikasi** — Reproduksi kasus audit dengan skrip uji. `npm run verify`, uji algoritma offline, uji skenario, ekspor CSV, input angka, UI, dan aksesibilitas lulus. Workflow lulus 13/13 setelah uji mengarahkan viewport ke peta sebelum melakukan pan. Ini menjaga drag berada di area layar setelah tombol Impor JSON tampil pada kondisi awal.

**Open items** — Integrasi store dengan Supabase dan pengujian terhadap basis data aktif.

---

### 2026-11-27 · Sesi 50 — Audit praktik rekayasa dan kerapian kode

**Konteks** — Pengguna meminta penilaian best practice dan clean code pada checkout utama. Audit berfokus pada alur DSS studi akademik dengan skenario yang disimpan per browser.

**Keputusan** — Prioritaskan validasi skenario dan kriteria, pemulihan dan reset skenario, serta enkode ekspor CSV. Tinjau klaim integrasi Supabase dan jadikan pemeriksaan regresi bagian dari pemeriksaan perubahan kode.

**File** — Audit `07-webapp/lib/{scenario.ts,criteria-csv.ts,store.tsx,supabase-repository.ts}`, entry point aplikasi modern, dan pengujian mesin `05-aplikasi/` serta `07-webapp/`. Catatan sesi ditambahkan ke `PROGRESS.md`.

**Verifikasi** — `npm run verify`, `node 05-aplikasi/test-algoritma.mjs`, `test:workflow`, `test:scenario`, `test:export`, dan `test:a11y` lulus. Cek tambahan membuktikan data JSON tidak lengkap diterima, impor penilaian AHP rusak memicu error halaman, tombol impor absen ketika penyimpanan kosong, nilai C3 di luar skala diterima, reset menghapus data tanpa dialog, dan karakter pagar pada nama segmen memotong unduhan CSV.

**Open items** — Perbaiki kasus yang ditemukan dan tambahkan uji regresi. Uji layanan Supabase yang terhubung jika alur aplikasi akan memakai data bersama.

---

### 2026-11-26 · Sesi 49 — Warna data konsisten + landing page di `/`

**Konteks** — Pengguna meminta warna aplikasi konsisten dengan `artcraft-design/DESIGN.md`, lalu meminta halaman awal `/` berupa landing page sehingga dashboard tidak lagi menjadi halaman pertama.

**Keputusan**
- **Palet data terpusat:** `lib/palette.ts` memetakan peringkat 1–5 ke `PdfCraft #B70228`, `VectorCraft #B83A24`, `LightCraft #8A5800`, `accent-ink #1659C4`, dan `muted #626263`; fase 1/2/3 memakai merah, kuning-tanah, dan biru yang sama; status memakai `ok #457008`, `warn #8A5800`, `danger #B3261E`; klaster memakai Risiko/Paparan/Spasial/Kendala. Tidak ada hue baru di luar DESIGN.md. `#626263` adalah komposit muted 62% di atas permukaan sunken `#E9E8E4` untuk marker solid.
- **Token CSS diselaraskan:** `--rank-1..5`, `--fase-*`, `--ok`, `--ok-soft`, dan border `chip-ok` di `app/globals.css` memakai nilai palet. Komponen peta, sensitivitas, kriteria, AHP, alokasi, dan dashboard tidak lagi menyimpan hex sendiri; ikon `app/icon.svg` ikut diganti ke tinta/kertas.
- **Rute dipisah:** `app/page.tsx` menjadi beranda statis (server component, metadata sendiri) dengan hero wordmark + orbit, statistik ringkas, bab 01 Masalah, 02 Cara kerja, 03 Bukti & batas, 04 Mulai. Dashboard dipindah ke `app/dashboard/page.tsx` dengan impor satu tingkat lebih dalam.
- **Komponen bersama:** orbit SVG diekstrak ke `components/OrbitDiagram.tsx` agar beranda dan dashboard memakai gambar yang sama.
- **Navigasi:** item `Beranda` di `/` dan `Dashboard` di `/dashboard` (nomor 01). Navigasi penuh hanya tampil pada `>= 1280 px` agar tujuh item tidak berdesakan; di bawahnya drawer. Toolbar dataset disembunyikan di beranda, dan kepala bab beranda menempel langsung ke navigasi (`top: var(--nav-h)`).
- **Landing tanpa klaim berlebih:** angka yang ditampilkan adalah angka acuan naskah (5 segmen, 8 kriteria, CR 0,0104, 3 fase); batas [SIMULASI], ambang C9 operasional, RAB estimasi, dan ketiadaan validasi lapangan ditulis eksplisit.
- **Skrip uji mengikuti rute baru:** `ui-check` menambah cek beranda; `ui-workflow`, `ui-scenario`, `ui-a11y`, dan `capture-mockups` memakai `/dashboard`. Audit a11y kini 7 halaman × desktop/mobile.

**File** — `07-webapp/lib/palette.ts`, `07-webapp/app/page.tsx`, `07-webapp/app/dashboard/page.tsx`, `07-webapp/components/OrbitDiagram.tsx`, `07-webapp/components/{SiteHeader,AllocationSummary}.tsx`, `07-webapp/components/map/{PriorityMapGIS,PriorityMap2D}.tsx`, `07-webapp/app/{globals.css,icon.svg,kriteria/page.tsx,ahp/page.tsx,hasil/page.tsx,sensitivitas/page.tsx}`, `07-webapp/scripts/{ui-check,ui-scenario,ui-workflow,ui-a11y,capture-mockups}.mjs`, `07-webapp/README.md`, `AGENTS.md`, `PROJECT_OVERVIEW.md`, `08-docs/{README,srs,traceability}.md`, `08-docs/mockup/README.md`, `08-docs/mockup/mockup-beranda*.png`, `PROGRESS.md`.

**Verifikasi**
- `npm run verify` LULUS: lint, scenario-check, 75 parity check, dan build Next.js; seluruh route aplikasi diprerender statis.
- `test:ui` LULUS: beranda + 6 layar kerja, tanpa error konsol/jaringan. `test:bugs` 15/15, `test:scenario` LULUS, `test:export` LULUS dua preset, `test:workflow` 9/9 (dengan `CHROME` eksplisit).
- `test:a11y` LULUS: 0 pelanggaran pada 7 halaman × desktop 1440 dan mobile 390 (14 pemindaian).
- `scrollWidth` = lebar viewport pada 390/768/1024/1280/1440 untuk `/` dan `/dashboard`; navigasi penuh muncul di 1280, drawer di bawahnya.
- Mockup `mockup-beranda.png` dan `mockup-beranda-mobile.png` dibuat; `mockup-desktop.png`/`mockup-mobile.png` kini mengambil `/dashboard`.

**Open items** — Tabel matriks AHP masih perlu geser mendatar di ponsel. Perubahan sesi ini belum di-commit; working tree juga memuat fitur Sesi 38–47 yang belum di-commit.

---

### 2026-11-26 · Sesi 48 — Implementasi desain ArtCraft Light pada webapp

**Konteks** — Pengguna meminta `artcraft-design/DESIGN.md` diterapkan langsung pada `07-webapp/`, hanya light mode. Rencana kerja ada di `tasks/plan-artcraft-light.md` (Sesi 47).

**Keputusan**
- Token ArtCraft dipusatkan di `app/globals.css`: kertas `#f2f1ee`, hairline 1 px, sudut siku, satu aksen biru (`#2d81ff`, teks `#1659c4`), dan `color-scheme: light` tanpa cabang dark mode. Alias Tailwind lama dipertahankan agar komponen tetap bekerja.
- Tipografi baru: Archivo variable (`wght`/`wdth`) untuk display, Inter untuk isi, Geist Mono untuk label HUD/tombol/chip. H1 hero 40 px, wordmark hingga 80 px, mono 10–11 px.
- Shell baru: `SiteHeader` kertas 49 px + toolbar dataset (preset, peran, reset), drawer kertas dengan Escape, footer tiga sel bergaris, dan skip link. Navigasi aktif berupa blok invert.
- Dashboard: hero wordmark + orbit SVG statis (tanpa Three.js), bab bernomor, indeks bab margin kiri dan penggaris progres margin kanan pada >= 1400 px, panel hairline, pita keputusan sunken, serta alasan prioritas dan alokasi bertahap.
- Enam layar dimigrasikan ke komponen siku: tabel, chip, input, segmented, tombol. Penanda perubahan sensitivitas memakai garis + teks tebal, bukan hanya warna. Warna peringkat/fase tetap bermakna data.
- Peta GIS: palet baru, kontrol siku, overlay ponsel disembunyikan, tinggi kanvas 280/320/340 px, dan animasi zoom/inersia Leaflet dimatikan agar pan/zoom deterministik dan ramah `prefers-reduced-motion`. Peta 2D ikut diselaraskan.
- Kontras label kecil dinaikkan (muted, bukan faint), fokus memakai aksen terang, dan area tombol minimal 44 px. Tab AHP menjadi 2×2 di ponsel.
- Dokumentasi diselaraskan: README webapp, AGENTS.md, SRS, traceability, UML, PROJECT_OVERVIEW, indeks 08-docs, dan README mockup. Mockup resmi diregenerasi, termasuk `mockup-perbandingan.png`.

**File** — `07-webapp/app/{globals.css,layout.tsx,page.tsx,kriteria/page.tsx,ahp/page.tsx,hasil/page.tsx,perbandingan/page.tsx,sensitivitas/page.tsx}`, `07-webapp/components/{SiteHeader,ChapterNav,AllocationSummary,SegmentDecision,SegmentEvidence,SegmentForm,CriteriaCsvImport}.tsx`, `07-webapp/components/map/{PriorityMapPanel,PriorityMapGIS,PriorityMap2D}.tsx`, `07-webapp/scripts/{ui-check,ui-a11y,capture-mockups}.mjs`, `07-webapp/README.md`, `AGENTS.md`, `PROJECT_OVERVIEW.md`, `08-docs/{README,srs,traceability,uml,data-dan-sumber}.md`, `08-docs/mockup/*`, `tasks/plan-artcraft-light.md`.

**Verifikasi**
- `npm run verify` LULUS: lint, scenario-check, 75 parity check, dan build 9 rute.
- `test:ui` LULUS untuk 6 layar; `test:bugs` LULUS 15/15; `test:workflow` 9/9 (diulang 3× dan stress drag-zoom 10/10 setelah animasi Leaflet dimatikan); `test:scenario` LULUS; `test:export` LULUS kedua preset.
- `test:a11y` LULUS: 0 pelanggaran pada 6 layar × desktop 1440 dan mobile 390.
- `scrollWidth` = 390 pada keenam rute mobile (tanpa geser mendatar halaman). Mockup `08-docs/mockup/` dan screenshot `.shots/artcraft/` diperbarui.

**Open items** — Tinjau visual di perangkat nyata/Vercel. Tabel matriks AHP masih perlu geser mendatar di ponsel; pertimbangkan petunjuk geser. Perubahan belum di-commit; working tree juga memuat fitur Sesi 38–47 yang belum di-commit.

---

### 2026-11-26 · Sesi 47 - Rencana redesign ArtCraft Light

**Konteks:** Pengguna mengganti acuan desain dari Apple ke `artcraft-design/DESIGN.md`, meminta light mode saja dan belum meminta implementasi.

**Keputusan:** Rencanakan adaptasi bahasa visual ArtCraft ke enam layar SiPrioCCTV. Pakai orbit SVG statis dan pertahankan model, dataset, perilaku skenario, serta fungsi peta.

**File:** `tasks/plan-artcraft-light.md` dan log ini. Kode aplikasi tidak diubah.

**Verifikasi:** Cocokkan rencana dengan panduan visual, komponen keenam rute, dan skrip npm yang tersedia. Tidak ada uji runtime baru karena ini tahap rencana.

**Open items:** Implementasi menunggu permintaan pengguna. Saat mulai, rekam baseline visual dan fungsi checkout yang sedang dimodifikasi.

---

### 2026-11-26 · Sesi 46 — Sinkronkan desain dan state webapp ke checkout utama

**Konteks** — Mount `/mnt/data` kembali writable. Pengguna meminta pekerjaan dilanjutkan di checkout utama, bukan hanya di salinan kerja.

**Keputusan** — Sinkronkan source `07-webapp/` dari salinan kerja Sesi 44/45 ke `/mnt/data/project/dss/07-webapp/`, termasuk desain Apple dan fitur Sesi 38–43 yang menjadi prasyaratnya. Sertakan `08-docs/data-dan-sumber.md` (A1–A15), `08-docs/instrumen-survei-lapangan.md`, `AGENTS.md`, dan `PROGRESS.md`. `node_modules`, `.next`, `.shots`, dan `.env.local` tidak disentuh. Backup state lama disimpan di `/home/faruq/dss-mnt-backup-20261126-1521/`. `Sidebar.tsx` diganti `SiteHeader.tsx`.

**File** — `07-webapp/**`, `08-docs/data-dan-sumber.md`, `08-docs/instrumen-survei-lapangan.md`, `AGENTS.md`, `PROGRESS.md`.

**Verifikasi** — `npm run verify` LULUS di `/mnt/data` (lint, scenario-check, 75 parity, build 9 rute). Suite peramban di `/mnt/data`: `test:ui` 5 layar, `test:bugs` 15/15, `test:scenario` 23/23, `test:export` 17/17, `test:workflow` 9/9, `test:a11y` 0 pelanggaran. Screenshot desktop dan responsif tersimpan di `07-webapp/.shots/`.

**Open items** — Tinjau diff, commit, lalu push/deploy bila disetujui. Perubahan belum di-commit.

---

### 2026-11-26 · Sesi 45 — Telusuri lima kandidat survei tambahan

**Konteks** — Pengguna meminta kandidat A11–A15 untuk mempertimbangkan lebih banyak segmen.

**Keputusan** — Tambahkan akses Puri Indah, Jalan Sukawening, pertigaan dekat Darul Fatwa, jalur Taraju–Kiaraberes, dan jalur pejalan kaki di luar Gerbang D Unpad. Prioritaskan tinjauan awal Puri Indah dan Sukawening karena ada bukti hunian mahasiswa atau kos.

**File** — `08-docs/data-dan-sumber.md` §10.3 dan log GPS dalam `08-docs/instrumen-survei-lapangan.md` pada salinan Git.

**Verifikasi** — Cocokkan masing-masing lokasi dengan sumber. Periksa ID kandidat, kolom tabel, tautan lintas dokumen, dan diff dokumentasi.

**Open items** — Tetapkan batas kandidat di lapangan, cek cakupan A15 terhadap A6, dan ukur C1–C8 untuk segmen terpilih.

---

### 2026-11-26 · Sesi 44 — Terapkan bahasa desain Apple pada webapp

**Konteks** — Pengguna meminta design system Apple (satu aksen biru, permukaan putih/parchment/near-black, tipografi rapat, tombol pill, kartu hairline, navigasi atas tipis) diterapkan pada aplikasi `07-webapp/`.

**Keputusan**
- Token warna/tipe/komponen dipusatkan di `app/globals.css` (Action Blue `#0066cc`, parchment `#f5f5f7`, tile `#272729`, hairline `#e0e0e0`). Inter dimuat via `next/font`; kelas komponen berada di `@layer components` agar utility Tailwind (`hidden`, `w-full`, `h-1.5`) tetap menang.
- Sidebar diganti `components/SiteHeader.tsx`: bar global hitam 44 px + sub-nav frosted 52 px, pemilih preset/peran/reset di sub-nav, drawer untuk layar < 1024 px. `Sidebar.tsx` dihapus.
- Dashboard disusun ulang: hero → status skenario → peta/peringkat → tile keputusan near-black → alasan prioritas → alokasi bertahap. Peta dijaga berada dalam viewport 1000 px pada 1440 px agar uji pan/zoom tetap sah.
- Warna peringkat/fase dipertahankan hanya sebagai makna data (bukan aksen kedua); label, angka kanonik, `NumberCell`, mesin AHP–TOPSIS, dan seluruh teks yang diuji tidak diubah.
- Peta GIS/2D, impor CSV, kartu alokasi, alasan prioritas, bukti sumber, ringkasan cetak, dan halaman Bandingkan Skenario ikut diselaraskan.

**File** — `07-webapp/app/globals.css`, `app/layout.tsx`, `app/page.tsx`, `app/{kriteria,ahp,hasil,perbandingan,sensitivitas}/page.tsx`, `components/SiteHeader.tsx`, `components/{AllocationSummary,CriteriaCsvImport,SegmentDecision,SegmentEvidence,SegmentForm}.tsx`, `components/map/*`, `07-webapp/README.md`, `AGENTS.md`.

**Verifikasi** — `npm run verify` LULUS (lint, scenario-check, 75 parity, build 9 rute). Peramban: `test:ui` 5 layar lulus, `test:bugs` 15/15, `test:scenario` 23/23, `test:export` 17/17, `test:workflow` 9/9, `test:a11y` 0 pelanggaran (desktop + mobile). `scrollWidth` = 390/768/1024 pada uji responsif; screenshot tersimpan di `07-webapp/.shots/`.

**Open items** — Tinjau visual di perangkat nyata/Vercel; pertimbangkan menyatukan chip preset di sub-nav dengan indikator status pada hero bila ingin lebih minimal.

---

### 2026-11-26 · Sesi 43 — Perjelas keputusan A1–A5 dan rancangan Dashboard

**Konteks** — Pengguna meminta keputusan untuk setiap titik A1–A5 dan gambaran tampilan web.

**Keputusan** — Untuk survei awal, ganti A2 dengan A6, keluarkan A4, dan tahan A1, A3, serta A5 sampai segmennya jelas. Usulkan tampilan Kandidat Survei sebagai halaman awal Dashboard dan Simulasi UTS untuk perhitungan A1–A5.

**File** — `08-docs/data-dan-sumber.md` §10.2 dan `PROGRESS.md` pada salinan Git.

**Verifikasi** — Cek keputusan untuk kelima titik, kesesuaian tiga kandidat dan dua patokan dengan audit §10.1, serta `git diff --check`.

**Open items** — Implementasi Dashboard dan verifikasi lapangan.

---

### 2026-11-26 · Sesi 42 — Tentukan usulan titik peta utama

**Konteks** — Pengguna meminta daftar konkret untuk web karena justifikasi pemilihan titik A1–A5 belum cukup kuat.

**Keputusan** — Usulkan A6 Ciseke, A7 Caringin, dan A8 Wangsa Rajasa sebagai kandidat survei peta utama. Tampilkan A9 dan A10 sebagai patokan sekitar. Gunakan A1–A5 sebagai simulasi naskah UTS.

**File** — `08-docs/data-dan-sumber.md` §10.1–10.2 pada salinan Git.

**Verifikasi** — Cocokkan rujukan RKPD, Pusdatin, Humas Polri, serta halaman alamat usaha di Wangsa Rajasa. Cek perubahan dokumentasi dengan `git diff --check`.

**Open items** — Terapkan usulan di web, pastikan batas segmen di lapangan, dan lengkapi nilai C1–C8.

---

### 2026-11-26 · Sesi 41 — Audit kandidat survei dan bukti C1–C8

**Konteks** — Pengguna menyetujui kandidat tambahan dan meminta audit kredibilitas A1–A10 terhadap C1–C8.

**Keputusan** — Tambahkan A6–A10 ke daftar survei. Cek batas A2 dan A6 dalam satu kunjungan untuk menghindari kandidat ganda. Prioritaskan akses permukiman, dengan halte dan sekolah sebagai pembanding bila ada kaitan dengan hunian mahasiswa. Masukkan nilai lapangan ke Skenario Saya setelah pengukuran.

**File** — `08-docs/data-dan-sumber.md` dan `08-docs/instrumen-survei-lapangan.md` pada salinan Git yang bisa ditulis.

**Verifikasi** — Cocokkan pin A1–A5 dengan geometri jalan OSM dan definisi C1–C8 dengan Tabel VII. Cek susunan tabel, tautan internal, dan diff dokumentasi.

**Open items** — Tentukan batas gang A1 dan A4, uji tumpang tindih A2/A6, dan ukur C1–C8 pada segmen yang lolos survei awal.

---

### 2026-11-26 · Sesi 40 — Telusuri kandidat tambahan CCTV Jatinangor

**Konteks** — Pengguna meminta alternatif lokasi dengan justifikasi yang bisa ditelusuri ke sumber publik.

**Keputusan** — Usulkan segmen Ciseke RW 03, akses Caringin Regency 2, akses Wangsa Rajasa, Halte IPDN B, dan belokan SMPN 1 Jatinangor sebagai calon survei. Tempatkan Cilayung–Cinumbangan sebagai opsi penghubung. Gunakan koordinat fasilitas hanya sebagai patokan.

**File** — Catatan di `PROGRESS.md` pada salinan Git. Rujukan daring meliputi RKPD Sumedang 2025, Pusdatin Kemendikdasmen, rilis Polda Jabar, OpenStreetMap, dan laporan pengaturan lalu lintas.

**Verifikasi** — Cocokkan nama dan lokasi administratif dengan sumber publik. Koordinat sekolah diperoleh dari Pusdatin dan posisi Halte IPDN B dari node OpenStreetMap 11711185189.

**Open items** — Cek batas Ciseke RW 03 terhadap segmen A2 di lapangan, tentukan titik kamera di ruang publik, dan ukur C1–C9 per segmen.

---

### 2026-11-26 · Sesi 39 — Pelajari proposal, kandidat, dan kriteria CCTV

**Konteks** — Pengguna meminta bahan belajar untuk memahami paper, justifikasi pemilihan A1–A5, dan definisi C1–C9.

**Keputusan** — Gunakan naskah UTS sebagai rujukan utama, Tabel VI untuk tipologi kandidat, dan Tabel VII untuk definisi kriteria. Jelaskan jenis bukti yang tersedia dan status survei dari dokumentasi data. Gunakan preset `naskah_uts` saat memberi contoh hasil numerik paper.

**File** — Rujukan `dss_revisi_markdown/dss_revisi.md`, `dss_revisi_markdown/assets/tabel_6_7.png`, `06-paper-hasil/draft-paper-hasil.md`, dan dokumentasi data serta survei di `08-docs/`. Catatan sesi ditulis di checkout salinan karena mount asal baca-saja.

**Verifikasi** — Cocokkan tabel kandidat dan satuan terhadap naskah UTS. Konfirmasi pemisahan C9 dan RAB dari perhitungan TOPSIS pada mesin aplikasi.

**Open items** — Bukti lapangan pemilihan lokasi dan nilai per segmen masih perlu diverifikasi. Pembahasan dataset dummy dan implementasi algoritma menyusul sesuai urutan pengguna.

---

### 2026-11-26 · Sesi 38 — Alasan prioritas, perbandingan, dan ringkasan keputusan

**Konteks** — Pengguna meminta implementasi lima peningkatan webapp. Checkout asal masih baca-saja, sehingga pekerjaan dilanjutkan di salinan Git yang sinkron dengan `main`.

**Keputusan** — Tampilkan nilai kriteria, bobot AHP, jarak ideal, dan alasan alokasi titik terpilih dari hasil mesin yang sama. Bandingkan preset acuan dengan skenario aktif pada `/perbandingan`, dengan plafon uji yang hanya berlaku di layar itu. Catat sumber dan waktu input manual atau impor CSV di skenario, serta tampilkan daftar cek survei dan status estimasi. Siapkan ringkasan keputusan melalui dialog cetak browser dan rapikan tampilan Dashboard dan Hasil untuk ponsel.

**File** — Halaman Dashboard, Hasil, Data Kriteria, dan Perbandingan. Komponen rincian segmen, sumber data, dan laporan; store skenario; tipe hasil mesin; stylesheet cetak; README dan suite browser.

**Verifikasi** — `npm run verify`, sembilan uji `test:workflow`, `test:ui`, `test:scenario`, `test:bugs`, `test:export`, audit otomatis `test:a11y` desktop dan ponsel, serta verifikasi algoritma luring lulus. Ringkasan PDF A4 satu halaman diperiksa pada plafon bawaan, plafon Rp8 juta dengan lima fase, dan plafon Rp6 juta dengan pengecualian. Uji paritas mengonfirmasi angka kanonik tetap sama.

**Open items** — Verifikasi rilis di domain Vercel, sinkronkan checkout asal saat mount bisa ditulis, dan lengkapi validasi lapangan.

---

### 2026-11-26 · Sesi 37 — Perbaiki GIS, fase anggaran, dan impor kriteria

**Konteks** — Pengguna meminta perbaikan tiga temuan pada webapp tayang. Mount checkout asal baca-saja, sehingga perubahan dibuat di salinan Git yang dapat ditulis.

**Keputusan** — Muat stylesheet Leaflet dari layout Next.js. Gunakan satu ringkasan untuk menampilkan seluruh hasil fase dan alasan pengecualian di Dashboard serta Hasil. Atur plafon di dekat ringkasan dan hitung ulang saat input berubah. Simpan perubahan kriteria sebagai skenario browser. Validasi CSV dan tampilkan pratinjau sebelum menerapkan nilai ke ID segmen yang sudah ada.

**File** — Layout dan tiga halaman di `07-webapp/app/`, komponen ringkasan dan impor, parser CSV, store skenario, uji browser, README webapp, dan perbaikan kutip pada dua label sumber di CSV acuan.

**Verifikasi** — Empat uji regresi mereproduksi masalah pada versi tayang sebelum perbaikan, lalu lulus pada build produksi lokal. `npm run verify`, `test:ui`, `test:scenario`, `test:bugs`, `test:export`, `test:a11y`, dan `node 05-aplikasi/test-algoritma.mjs` lulus. CSV acuan terbaca sebagai lima baris oleh parser impor. Nilai numerik kanonik tetap sesuai uji paritas.

**Open items** — Verifikasi commit yang dideploy pada domain Vercel dan sinkronkan checkout asal saat mount bisa ditulis.

---

### 2026-11-25 · Sesi 36 — Tinjau webapp yang tayang

**Konteks** — Meninjau lima layar SiPrioCCTV di `https://siprio-cctv.vercel.app/` untuk menyusun prioritas perbaikan.

**Keputusan** — Prioritaskan peta GIS, konsistensi ringkasan alokasi, dan kejelasan penyimpanan. Setelah itu, rapikan hierarki dashboard ponsel, keterbacaan tabel, penanda preset, dan status bukti data.

**File** — `PROGRESS.md`.

**Verifikasi** — Tinjauan Chromium pada 1440, 768, dan 390 px. Pada situs tayang, tile OSM termuat tetapi tile dan marker berposisi `static`, sehingga peta terlihat terpotong. Plafon Rp8 juta menghasilkan lima fase di tabel dan hanya tiga di ringkasan. `Impor CSV` membuka dialog teks tanpa pemilih berkas, dan perubahan nilai dalam preset kembali ke nilai awal setelah muat ulang meski UI menampilkan pesan tersimpan. Di ponsel, tabel Hasil perlu digeser untuk membaca fase dan biaya.

**Open items** — Rekomendasi disampaikan untuk diprioritaskan sebelum implementasi.

---

### 2026-11-25 · Sesi 35 — Orientasi repositori SiPrioCCTV

**Konteks** — Membaca naskah UTS, paper hasil, dokumentasi data, dan struktur kedua aplikasi untuk memahami status proyek saat ini.

**Keputusan** — Gunakan `dss_revisi_markdown/dss_revisi.md` sebagai acuan model dan hasil numerik. Paper hasil membahas aplikasi luring. Webapp memakai preset `ilustratif` secara bawaan dan menyediakan `naskah_uts` untuk mereproduksi hasil paper. Di webapp, C9 di bawah ambang menunda alokasi ke Fase 2+ pada `ilustratif` dan mengecualikan segmen dari alokasi pada `naskah_uts`.

**File** — `PROGRESS.md`.

**Verifikasi** — `node 05-aplikasi/test-algoritma.mjs` dan `npm run verify` di `07-webapp/` lulus. `pdfinfo` menunjukkan PDF paper hasil 6 halaman dan PDF paper proposal 8 halaman. `main` cocok dengan referensi lokal `origin/main` saat diperiksa. Store webapp membaca preset dari JSON lokal dan menyimpan skenario di `localStorage`.

**Open items** — Validasi data per segmen melalui survei lapangan. Tabel status lama dan beberapa dokumen masih menyebut peta 3D atau PDF hasil 5 halaman. Integrasi Supabase ke alur webapp dan deploy Vercel tetap opsional.

---

### 2026-11-24 · Sesi 34 — P1–P7: status bukti kamera + Skenario Saya (tambah titik)

**Konteks:** pengguna meminta rencana peningkatan peta & penambahan titik, lalu "lanjutkan"; rencana P1–P7 (Sesi 33) dieksekusi.

**Keputusan:**
1. **P1 — status bukti kamera:** `cctv-eksisting.sim.json` memisahkan `keberadaan`, `koordinat_status`, `operasional`, `sumber_url`, dan `tanggal_sumber`. EX-02 tidak lagi diklaim "Aktif" (simulasi, tidak terverifikasi). Popup peta dan generator data ikut diselaraskan; legenda menyatakan radius 75 m ilustratif dan C7 adalah input dataset.
2. **P2 — klaim dilunakkan:** pernyataan ATCS di paper `.md`/`.tex`, `08-docs/data-dan-sumber.md`, dan `AGENTS.md` diubah menjadi "daftar lokasi publik yang diperiksa tidak memuat titik Jatinangor" (bukan bukti ketiadaan layanan).
3. **P3–P6 — Skenario Saya:** salinan preset disimpan di `localStorage` (versi skema 1). Pengguna dapat menambah segmen lewat form manual atau klik peta (pin draf), menghapus segmen, serta mengekspor/mengimpor skenario JSON. Validasi menolak draf tidak lengkap sehingga nilai kosong tidak menjadi nol di mesin. Preset acuan tidak pernah dimutasi; saat skenario aktif, pemilih preset diganti status skenario agar pekerjaan tidak hilang diam-diam.
4. **P7 — verifikasi:** suite baru `scenario-check` dan `test:scenario`; dokumen README/AGENTS/tasks diperbarui.

**File:** `07-webapp/lib/{scenario.ts, store.tsx}`, `07-webapp/components/{SegmentForm.tsx, Sidebar.tsx}`, `07-webapp/components/map/PriorityMapGIS.tsx`, `07-webapp/app/{page.tsx, kriteria/page.tsx}`, `07-webapp/data/cctv-eksisting.sim.json`, `07-webapp/scripts/{generate-data.py, scenario-check.mts, ui-scenario.mjs}`, `07-webapp/package.json`, `07-webapp/README.md`, `AGENTS.md`, `tasks/{plan.md, todo.md}`, `PROGRESS.md`.

**Verifikasi:** `npm run verify` LULUS (lint + scenario-check 15 cek + parity 75 cek + build); `test:scenario` LULUS (tambah manual & klik peta, reload persistensi, ekspor/impor, hapus, kembali ke preset, 0 error konsol); `test:ui`, `test:bugs`, `test:export`, `test:a11y` LULUS. Angka kanonik tidak berubah (ilustratif A3 0,7674; naskah_uts A3 0,6445).

**Open items:** push branch `main`; validasi lapangan; opsional Supabase untuk skenario lintas perangkat.

---

### 2026-11-23 · Sesi 33 — Rencana peta berbukti dan tambah titik skenario

**Konteks:** pengguna meminta rencana peningkatan ketepatan peta dan penambahan titik langsung melalui UI, serta penilaian realistis tanpa survei lapangan.

**Keputusan:** rencana P1–P7 ditambahkan sebagai kelanjutan roadmap di `tasks/plan.md` dan `tasks/todo.md`; checklist lama dipertahankan. MVP memakai skenario lokal salinan preset, draf titik lengkap sebelum perhitungan, persistensi dan backup JSON. Supabase lintas pengguna menjadi tahap berikutnya. Catatan bukti dikoreksi pada rencana: kedekatan ke jalan/node desa tidak membuktikan akurasi lokasi, berita keberadaan kamera tidak memverifikasi koordinatnya, dan daftar ATCS yang tidak mencantumkan Jatinangor tidak membuktikan ketiadaan layanan. Buffer tetap ilustratif; C7 baseline tidak otomatis dihitung dari marker.

**File:** `tasks/plan.md`, `tasks/todo.md`, `PROGRESS.md`.

**Verifikasi:** membaca store, repository Supabase, engine, metadata kamera dan implementasi GIS. Store belum memakai `fetchDataset` atau persistensi; engine memberi nilai bawaan pada data kosong. Semua tugas baru memiliki acceptance criteria, dependensi, sasaran file, dan langkah verifikasi. Tidak ada implementasi aplikasi pada sesi perencanaan ini.

**Open items:** tinjau rencana; implementasikan P1–P7 setelah persetujuan. Koreksi klaim berlebihan pada metadata/paper saat P1–P2, lalu tambah skenario tanpa mengganti fixture kanonik.

---

### 2026-11-23 · Sesi 32 — Hapus Tampilan 3D Three.js (Fokus Peta GIS)

**Konteks:** Pengguna menilai peta dasar nyata (GIS/OSM) lebih informatif dibanding kolom 3D Three.js, dan meminta tampilan 3D dihapus.

**Keputusan:**
1. Tampilan **3D Three.js dihapus**; pembungkus `PriorityMap3D.tsx` diganti `PriorityMapPanel.tsx` yang hanya menyediakan **GIS (Leaflet/OSM)** dan **2D Skematik (SVG)**.
2. Fungsi `projectLatLngTo3D` di `lib/map-projection.ts` dihapus (tidak terpakai lagi).
3. Dependensi `three` & `@types/three` dilepas dari `package.json` (8 paket npm dihapus).
4. `AGENTS.md` §4 & §6 diselaraskan: peta = GIS Leaflet/OSM + alternatif 2D SVG.

**File:** `07-webapp/components/map/{PriorityMapPanel.tsx (baru), PriorityMap3D.tsx (dihapus)}`, `07-webapp/app/page.tsx`, `07-webapp/lib/map-projection.ts`, `07-webapp/package.json`, `07-webapp/package-lock.json`, `AGENTS.md`, `PROGRESS.md`.

**Verifikasi:** `npm run verify` LULUS (lint + parity 75/75 + build); `test:ui`, `test:a11y`, `test:bugs`, `test:export` LULUS; grep memastikan tak ada sisa `three`/`PriorityMap3D`.

**Open items:** push branch `main`; validasi lapangan.

---

### 2026-11-23 · Sesi 31 — Rapikan Repo: Pulihkan NumberCell, Perbaiki Uji, Perkuat Paper & Instrumen Survei

**Konteks:** Lanjutan verifikasi data CCTV (Sesi 30). Pengguna meminta repo dirapikan: putuskan A5, sinkronkan dokumen stale, perbaiki test stale, perkuat paper, dan siapkan instrumen survei.

**Keputusan:**
1. **Pulihkan `NumberCell` (input angka aman).** Komponen ada tetapi **tidak dipakai** lagi; `/kriteria` memakai `<input type="number">` mentah sehingga koma salah ("6,5"→65), nilai tidak dijepit (C9 bisa 9), kosong→0, dan teks tidak valid→0 (kehilangan nilai). `NumberCell` kini dipakai di `/kriteria` (C1–C9 + biaya) dengan tambahan prop `id` agar tetap terhubung ke `<label htmlFor>`. Kontrak (draft string, koma→titik, jepit saat blur, kosong→nilai sah) kembali aktif.
2. **Perbaiki `test:bugs` & `test:export`** agar sesuai UI Next.js sekarang: pilih alternatif lewat baris tabel, target `aria-label` benar; AHP kini **slider** (bukan input angka); ekspor CSV kini **12 kolom** bernama `Hasil_DSS_CCTV_Jatinangor_<preset>.csv` (dulu 17 kolom `dss-cctv-resmi.csv`). Kedua suite LULUS.
3. **Perkuat paper hasil** (`06-paper-hasil/`): paragraf inventaris CCTV riil (ETLE 2025; 64 kamera ATCS tak menjangkau Jatinangor; CCTV APBD 2026) + **3 referensi baru** ([25]–[27]) + keterbatasan kelima (koordinat = aproksimasi OSM). `.md`↔`.tex` sinkron; **tercompile 6 halaman**, 0 overfull, 0 undefined.
4. **Instrumen survei lapangan** (`08-docs/instrumen-survei-lapangan.md`): template GPS, counting malam (C2), skor PJU (C3), POI (C8), RAB/C9, kuesioner AHP — siap pakai saat validasi lapangan (**belum dijalankan**).
5. **Sinkronkan `AGENTS.md`** §4 (status per 23 Nov), §8 (perintah uji), §9 (open items); catatan A5 di `08-docs/data-dan-sumber.md`.

**File:** `07-webapp/components/NumberCell.tsx`, `07-webapp/app/kriteria/page.tsx`, `07-webapp/scripts/{ui-bugs,ui-export}.mjs`, `06-paper-hasil/draft-paper-hasil.{md,tex,pdf,log}`, `08-docs/{instrumen-survei-lapangan.md,data-dan-sumber.md}`, `AGENTS.md`, `PROGRESS.md`.

**Verifikasi:** `npm run lint` bersih; `npm run parity` 75/75 PASS; `npm run build` sukses; `test:bugs`, `test:export`, `test:ui`, `test:a11y` semua LULUS; `build-papers.sh` 6 + 8 halaman tanpa error.

**Open items:** commit & (opsional) push; validasi lapangan memakai instrumen survei.

---

### 2026-11-20 · Sesi 30 — Data CCTV Riil Jatinangor, Verifikasi Koordinat OSM & Layer Referensi Peta

**Konteks:** Pengguna meminta data CCTV riil Jatinangor untuk memperkaya peta & aplikasi, sekaligus verifikasi koordinat titik A1–A5 terhadap peta nyata.

**Keputusan:**
1. **Inventaris CCTV riil (riset kanal resmi + media):** ETLE statis (Polres+Pemda, terpasang Nov 2025, Jl. Raya Jatinangor depan bank dekat Unpad) = satu-satunya kamera lalu lintas riil terdokumentasi; CCTV Desa Hegarmanah (Jl. Cigede, pantau sampah liar) dan CCTV APBD Pemda 2026 juga riil tetapi tanpa lokasi presisi; kampus Unpad 420 unit (internal). **Koreksi: 64 kamera ATCS Dishub semuanya di Sumedang Kota — tidak ada di Jatinangor.**
2. **Koreksi label kamera eksisting:** `CCTV-EX-02` tidak lagi disebut "ATCS" (kini "CCTV komersial Simpang Sayang"); `CCTV-EX-01` dilabeli eksplisit sebagai ETLE riil. Ditambah field `kepastian` (riil/simulasi) dan `sumber`.
3. **Perbaikan koordinat segmen** (verifikasi OpenStreetMap): A1 → simpang Jl. Sayang `-6.9335, 107.7733`; A5 → Desa Cileles `-6.9118, 107.7774`. A2/A3/A4 tidak berubah (A3 terverifikasi tepat di Jl. Hegarmanah, Δ 6 m).
4. **Batas peta (`MAP_BOUNDS`) diperluas** ke utara (`maxLat -6.9185 → -6.9080`) agar A5 tetap di dalam kanvas GIS/SVG/3D.
5. **Titik referensi riil** `referensi.riil.json` (Kampus Unpad, Gerbang ITB, Gerbang IPDN, Halte Metro Jabar Trans Unpad, Simpang Sayang) ditampilkan sebagai layer konteks di peta GIS.

**Catatan penting:** nilai **C7 tetap** (tidak diturunkan dari koordinat), sehingga angka kanonik & paritas **tidak berubah**. Koordinat berfungsi sebagai visualisasi; paper tetap mendeskripsikan peta sebagai skematik.

**File:** `07-webapp/data/{ilustratif,naskah-uts,cctv-eksisting.sim,jalan.sim,referensi.riil}.json`, `07-webapp/scripts/{generate-data,import-xlsx}.py`, `07-webapp/supabase/seed.sql`, `07-webapp/lib/map-projection.ts`, `07-webapp/components/map/PriorityMapGIS.tsx`, `08-docs/data-dan-sumber.md`, `PROGRESS.md`.

**Verifikasi:** `npm run lint` bersih; `npm run parity` 75/75 PASS (angka kanonik utuh); `npm run build` sukses.

**Open items:** validasi GPS lapangan A1–A5; kepastian lokasi `CCTV-EX-02`; sinkronkan `AGENTS.md` §4 (tabel status masih 14 Nov).

---

### 2026-11-20 · Sesi 29 — Integrasi Peta GIS Interaktif (Leaflet + OpenStreetMap) & Tri-View Switcher

**Konteks:** Menjawab kebutuhan pengguna untuk menambahkan visualisasi peta geografis riil Jatinangor yang bebas ketergantungan API key/billing Google Maps, sekaligus tetap mempertahankan visualisasi 3D Three.js dan 2D skematik SVG.

**Keputusan:**
1. **Vanilla Leaflet Imperatif (`PriorityMapGIS.tsx`) + `next/dynamic` (`ssr: false`):** Menghindari konflik *peer dependency* `react-leaflet` pada React 19 serta menjamin siklus hidup (`map.remove()`) bebas *memory leak* dengan pemisahan 4 `useEffect` (inisialisasi peta, pergantian basemap, render ulang layer vektor/marker, dan sinkronisasi kamera `panTo` saat `selectedAltId` berubah).
2. **Basemap OpenStreetMap Resmi + Mode Minimalis DSS & Fallback Offline:** Menyediakan 3 pilihan peta dasar: `OSM Minimalis (DSS)` (tile resmi `tile.openstreetmap.org` dengan filter monokrom CSS agar warna prioritas kontras dan 100% bebas watermark API key), `OSM Warna`, serta `Grid Lokal` (*inline SVG Data URI* yang juga menjadi `errorTileUrl` saat luring).
3. **4-Layer GIS Cartography & Penyelarasan Koordinat Dunia Nyata (OpenStreetMap Nominatim):**
   - Mencocokkan seluruh koordinat segmen kandidat (`A1` Gang Kos Sayang `-6.9359, 107.7735`; `A2` Ruas Jalan Cikeruh/Ciseke `-6.9340, 107.7768`; `A3` Persimpangan Jl. Hegarmanah `-6.9336, 107.7783`; `A4` Gang Cipacing/Jl. GKPN `-6.9428, 107.7622`; `A5` Ruas Jalan Cileles `-6.9212, 107.7786`), titik kamera eksisting (`CCTV-EX-01` ETLE Jl. Raya Bandung–Sumedang depan Unpad `-6.9327, 107.7779` & `CCTV-EX-02` ATCS Simpang Sayang/Jatos `-6.9335, 107.7728`), serta geometri koridor jalan (`jalan.sim.json`) ke lokasi geografis nyata di OpenStreetMap.
   - Jarak geodesik nyata (*Haversine*) antar titik terverifikasi selaras dengan nilai $C_7$ di dataset (`A3` ke `CCTV-EX-01` $\approx 109{,}4\text{ m}$ vs $C_7=110\text{ m}$; `A2` ke `CCTV-EX-01` $\approx 188{,}8\text{ m}$ vs $C_7=190\text{ m}$; `A1` ke `CCTV-EX-02` $\approx 277{,}8\text{ m}$ vs $C_7=280\text{ m}$).
   - Menampilkan lingkaran *coverage buffer* 75 m untuk titik kandidat A1–A5, lingkaran referensi 100 m putus-putus untuk CCTV eksisting, tombol cepat `Fokus Kampus` & `Koridor Penuh`, serta *custom SVG `L.divIcon`* berperingkat (`#1`–`#5`) dengan *popup* analitik TOPSIS/C9/C7/RAB/Fase.
4. **Tri-View Switcher (`PriorityMap3D.tsx`):** Menyediakan pemilih mode tampilan `GIS (OSM)` (default), `3D Kolom` (Three.js), dan `2D Skematik` (SVG), dengan kepatuhan penuh terhadap WCAG 2.1 AA (`keyboard: false` & pembersihan `tabindex` container/marker untuk menghindari `nested-interactive`).

**File:** `07-webapp/package.json`, `07-webapp/package-lock.json`, `07-webapp/app/globals.css`, `07-webapp/components/map/PriorityMapGIS.tsx`, `07-webapp/components/map/PriorityMap3D.tsx`, `07-webapp/lib/map-projection.ts`, `07-webapp/data/ilustratif.json`, `07-webapp/data/naskah-uts.json`, `07-webapp/data/cctv-eksisting.sim.json`, `07-webapp/data/jalan.sim.json`, `07-webapp/scripts/generate-data.py`, `07-webapp/scripts/import-xlsx.py`, `07-webapp/supabase/seed.sql`, `PROGRESS.md`.

**Verifikasi:**
- `cd 07-webapp && npm run verify`: `eslint` 0 error/warning, `parity.mts` 75/75 PASS, `next build` sukses.
- `npm run test:ui`: seluruh 5 layar LULUS di Chromium tanpa error konsol/jaringan; tangkapan layar terverifikasi menampilkan peta riil Jatinangor (Jl. Raya Jatinangor, Sayang, Cikeruh, Gang Ciseke, ITB/IPDN/Ikopin).
- `npm run test:a11y`: `axe-core` WCAG 2.1 A/AA mencatat **0 pelanggaran** pada desktop (1440px) dan mobile (390px).

**Open items:** opsional selaraskan preset default `07-webapp` ke `naskah_uts` jika diinginkan sebelum presentasi akhir, deploy Vercel + Supabase.

---

### 2026-11-17 · Sesi 28 — Mockup Figma Diselaraskan ke Paper (preset naskah_uts)

**Konteks:** Mockup Figma Sesi 26 memakai nama segmen dan angka karangan yang tidak cocok dengan paper.

**Keputusan:** Acuan tunggal = paper dan preset `naskah_uts` (AHP datar 8x8). Nama segmen A1-A5, Tabel III (matriks), IV (AHP 8x8), VI (D+/D-/CC), VII (fase; Fase 2 Rp 13,0 Jt), VIII (sensitivitas; reversal hanya A4/A2) dipakai di kelima frame. Layar 3 dibangun ulang dari hierarki 3 klaster menjadi matriks 8x8. Badge "100% Data Riil" diganti "Data hybrid".

**File:** file Figma `KAYBMTvny7wen9CZtxOJFO` (frame 3:3, 8:2, 9:2, 10:2, 11:2, banner 11:164); `PROGRESS.md`.

**Verifikasi:** audit teks seluruh halaman (tanpa string lama, emoji, atau desimal bertitik) dan screenshot kelima frame.

**Tindak lanjut (sesi sama):** tabel sensitivitas Layar 5 diganti 16 skenario penuh + baseline (nilai CC Tabel VIII; 2 reversal terhitung otomatis); label buatan ("Kritis", "Menengah", "Lanjutan", "Segera", "Akhir") diganti "Fase 1/2/3" dan "Peringkat n". Frame 11:2 diperpanjang menjadi tinggi 1160.

**Tambahan:** `08-docs/skrip-presentasi.md` (skrip presentasi berbasis lima layar Figma).

**Open items:** website `07-webapp/` masih default `ilustratif` (angka berbeda dari paper); ganti default ke `naskah_uts`, perbarui `AGENTS.md` §2.1, ambil ulang screenshot `08-docs/mockup/`.

---

### 2026-11-17 · Sesi 27 — Bahan Presentasi: Penjelasan Halaman/Paper dan Justifikasi Data

**Konteks:** Pengguna akan mempresentasikan progres (fokus mockup) ke dosen; butuh penjelasan fungsi halaman, isi paper, dan justifikasi data dummy vs riil.

**Keputusan:** Dua dokumen baru di `08-docs/`, semua angka dirujuk dari `data-dan-sumber.md`, `draft-paper-hasil.md`, dan `alternatif-kriteria.csv` (tanpa angka baru).

**File:** `08-docs/penjelasan-halaman-dan-paper.md`, `08-docs/justifikasi-data.md`, `PROGRESS.md`.

**Verifikasi:** angka dicocokkan manual dengan sumber di atas.

**Open items:** label segmen dan angka pada mockup Figma (Sesi 26) memakai nama ilustratif (mis. Ciseke Besar, Koridor Kulon) yang tidak sama dengan A1-A5 di paper (Gang Kos Sayang, Ruas Jalan Cikeruh, Persimpangan Hegarmanah, Gang Cipacing, Ruas Jalan Cileles); perlu diselaraskan sebelum presentasi.

---

### 2026-11-16 · Sesi 26 — Desain Mockup 5 Layar Native Figma SiPrioCCTV

**Konteks:** Merespons instruksi pengguna untuk mendesain mockup lengkap 5 layar aplikasi SiPrioCCTV Jatinangor langsung di file Figma pengguna (`https://www.figma.com/design/KAYBMTvny7wen9CZtxOJFO/Untitled?node-id=3-3&t=nXJVs1dXcvDSw3oS-4`) via Figma MCP plugin API.

**Keputusan:**
1. **Desain Native Figma (Bukan Screenshot Flat):**
   - Menggunakan Figma Plugin API (`use_figma`) dengan teks asli yang dapat diedit (*editable text*), frame bertata letak rapi, serta token palet warna kanonik (`#0B3B38` Dark Teal, `#0E6B66` Brand Teal, `#F4F6F5` Background, `#0F172A` Text, dan kode warna status ranking).
2. **5 Layar Lengkap yang Dibangun (1440 × 1080 px):**
   - **Layar 1 (Node `3:3`): 01 · Dashboard Utama** — 4 KPI metrics, visualisasi peta skematik koridor jalan Jatinangor dengan pin CCTV berkode warna, bar peringkat TOPSIS, dan 3 kartu alokasi fase anggaran.
   - **Layar 2 (Node `8:2`): 02 · Data Kriteria** — Tabel matriks keputusan 5 segmen $\times$ 8 kriteria + C9, badge status kelayakan, formulir edit aman `NumberCell`, dan transparansi sumber data lapangan.
   - **Layar 3 (Node `9:2`): 03 · Pembobotan AHP** — Metrik konsistensi Saaty ($\lambda_{\max} = 3.0183$, $CI = 0.0091$, $CR = 0.0158 < 0.10$ Valid), matriks perbandingan berpasangan klaster $3 \times 3$, kuesioner slider interaktif skala Saaty 1–9, kartu bobot global 8 kriteria, dan komparasi model hierarki vs 8×8 datar.
   - **Layar 4 (Node `10:2`): 04 · Hasil TOPSIS & Anggaran** — Tabel komprehensif TOPSIS ($D^+$, $D^-$, $CC$, peringkat 1–5), rincian alokasi bertahap multi-fase plafon Rp 15 Jt, dan panel pengaturan plafon dinamis serta filter kelayakan C9.
   - **Layar 5 (Node `11:2`): 05 · Uji Sensitivitas** — Chip pemilihan kriteria, tombol variasi bobot ($-20\%$, $0\%$, $+20\%$), visualisasi pergeseran peringkat (*rank shift indicator*) dengan peringatan pembalikan peringkat (*rank reversal* pada C1 $-20\%$), serta tabel stabilitas 16 skenario OAT (ketahanan 87.5%).
   - **Banner Proyek (Node `11:164`):** Header ringkasan proyek di atas seluruh frame artboard.
3. **Verifikasi Visual:** Mengambil tangkapan layar via `get_screenshot` dan menginspeksi seluruh 5 frame, memperbaiki penempatan teks rata-rata dan spasi badge.

**File & URL:**
- Figma File: `https://www.figma.com/design/KAYBMTvny7wen9CZtxOJFO/Untitled?node-id=0-1`
- `08-docs/mockup/README.md`
- `PROGRESS.md`

**Verifikasi:**
- `use_figma` eksekusi 100% sukses tanpa error plugin.
- Seluruh 5 artboard terverifikasi visual melalui `get_screenshot` dan curl PNG.

---

### 2026-11-16 · Sesi 25 — Peningkatan Responsivitas Penuh (Mobile Drawer + Layout Adaptif 5 Layar)

**Konteks:** Menjawab permintaan pengguna untuk membuat antarmuka aplikasi modern SiPrioCCTV (`07-webapp/`) sepenuhnya responsif di semua ukuran layar (ponsel, tablet, dan desktop), menggantikan layout flex baris kaku sebelumnya.

**Keputusan:**
1. **Navigasi Responsif & Mobile Drawer (`Sidebar.tsx` & `layout.tsx`):**
   - Di perangkat desktop (`lg:flex`): Sidebar permanen di sebelah kiri (`w-64`).
   - Di perangkat mobile (`< lg`): Menambahkan bilah navigasi atas (*top navigation bar*) dengan tombol hamburger (☰/✕), judul halaman aktif, serta *slide-out drawer overlay* dengan latar belakang gelap (*backdrop blur*) yang otomatis tertutup saat tautan ditekan.
   - Mengubah layout `<main>` menjadi adaptif `p-4 sm:p-6 lg:p-8 xl:p-10` sehingga ruang layar ponsel tidak terbuang.
2. **Responsivitas 5 Layar & Komponen:**
   - Header halaman diubah menjadi `flex-col sm:flex-row` agar tombol aksi tidak terpotong.
   - Seluruh tabel matriks keputusan, AHP, TOPSIS, dan sensitivitas diberi batas `min-w` dengan `overflow-x-auto` yang halus pada sentuhan (*touch scroll*).
   - Kanvas 3D Three.js (`PriorityMap3D.tsx`) dibuat adaptif dengan ketinggian responsif (`h-[280px] sm:h-[340px] md:h-[380px]`) dan tooltip melayang yang tidak keluar dari batas viewport ponsel.
   - Form kriteria dan alokasi anggaran beralih dari grid kaku ke `grid-cols-1 sm:grid-cols-2 md:grid-cols-3`.
3. **Pengambilan Ulang Mockup:** Seluruh 6 tangkapan layar di `08-docs/mockup/` direkam ulang dengan tata letak responsif terbaru.

**File:**
- `07-webapp/components/Sidebar.tsx`
- `07-webapp/app/layout.tsx`
- `07-webapp/app/page.tsx`
- `07-webapp/app/kriteria/page.tsx`
- `07-webapp/app/ahp/page.tsx`
- `07-webapp/app/hasil/page.tsx`
- `07-webapp/app/sensitivitas/page.tsx`
- `07-webapp/components/map/PriorityMap3D.tsx`
- `07-webapp/components/map/MapModeToggle.tsx`
- `08-docs/mockup/` (seluruh 6 mockup PNG)
- `PROGRESS.md`

**Verifikasi:**
- `npm --prefix 07-webapp run verify` (ESLint + Paritas 75 check + Build Next.js): **LULUS (0 error)**.
- `node 07-webapp/scripts/ui-a11y.mjs`: **LULUS (0 pelanggaran serius/kritis pada desktop 1440px dan mobile 390px)**.
- `node 07-webapp/scripts/ui-check.mjs`: **LULUS (5 layar verified di Chromium)**.

### 2026-11-16 · Sesi 24 — Pembaruan Tangkapan Layar Mockup 5 Layar Aplikasi Modern (08-docs/mockup/)

**Konteks:** Memperbarui seluruh tangkapan layar mockup pada `08-docs/mockup/` yang sebelumnya masih menggunakan tampilan prototipe lama `05-aplikasi/index.html` (14 Nov), agar menampilkan antarmuka visual aplikasi modern `07-webapp/` (Next.js 16 + Three.js).

**Keputusan:**
1. **Otomatisasi Screenshot (`capture-mockups.mjs`):** Membangun skrip Node.js berbasis `playwright-core` untuk menangkap screenshot retina (deviceScaleFactor: 2) dari aplikasi Next.js produksi.
2. **Pemutakhiran Aset PNG:** Memperbarui `mockup-desktop.png` (Dashboard Desktop dengan kanvas 3D Three.js) dan `mockup-mobile.png` (Dashboard Mobile responsif).
3. **Penambahan Screenshot 4 Layar Baru:** Menangkap `mockup-kriteria.png` (Data Kriteria), `mockup-ahp.png` (Pembobotan AHP & slider kuesioner), `mockup-hasil.png` (Hasil TOPSIS & Alokasi Anggaran), dan `mockup-sensitivitas.png` (Uji Sensitivitas OAT +-20%).
4. **Pembaruan `08-docs/mockup/README.md`:** Mendokumentasikan tabel indeks 6 screenshot resolusi tinggi dan perintah reproduksi otomatis.

**File:**
- `07-webapp/scripts/capture-mockups.mjs`
- `08-docs/mockup/mockup-desktop.png`
- `08-docs/mockup/mockup-mobile.png`
- `08-docs/mockup/mockup-kriteria.png`
- `08-docs/mockup/mockup-ahp.png`
- `08-docs/mockup/mockup-hasil.png`
- `08-docs/mockup/mockup-sensitivitas.png`
- `08-docs/mockup/README.md`
- `PROGRESS.md`

**Verifikasi:**
- Seluruh 6 berkas PNG berhasil dihasilkan dengan ukuran wajar (114 KB – 441 KB) dan kualitas visual tajam.
- Push commit ke `origin/main` berhasil.

### 2026-11-16 · Sesi 23 — Penyelarasan Menyeluruh Dokumentasi Rekayasa Perangkat Lunak (08-docs/)

**Konteks:** Menyelaraskan seluruh dokumen Rekayasa Perangkat Lunak pada `08-docs/` dan membuat dokumen ringkasan teknis proyek `PROJECT_OVERVIEW.md` agar mencerminkan kondisi terkini aplikasi modern `07-webapp/` (Next.js 16 + Three.js + Supabase).

**Keputusan:**
1. **Pembuatan `PROJECT_OVERVIEW.md`:** Menyusun dokumen komprehensif latar belakang masalah permukiman mahasiswa Jatinangor, perumusan matematis lengkap (AHP hierarki vs datar, 8 kriteria benefit TOPSIS, C9 operasional, alokasi bertahap, dan uji sensitivitas OAT +-20%), arsitektur 4 lapis, serta panduan deployment ke Vercel.
2. **Pembaruan Diagram UML (`08-docs/uml.md`):** Mengganti diagram lama dengan pemodelan Mermaid modern: Use Case multi-peran (Admin vs Pakar), Arsitektur 4 Lapis, Activity alur keputusan bertahap, dan Sequence evaluasi real-time saat state berubah.
3. **Penyelarasan Indeks & Mockup (`08-docs/README.md` & `mockup/README.md`):** Memutakhirkan indeks artefak dokumentasi SE, prinsip model keputusan, tata letak 5 layar aplikasi, serta perintah reproduksi screenshot headless Chromium.
4. **Inventarisasi Data Digital (`08-docs/data-dan-sumber.md`):** Mendokumentasikan keterkaitan berkas `Dataset_Ilustratif_DSS_CCTV_Jatinangor.xlsx`, `ilustratif.json`, `naskah-uts.json`, dan simulasi spasial terhadap preset aplikasi.

**File:**
- `PROJECT_OVERVIEW.md`
- `08-docs/uml.md`
- `08-docs/README.md`
- `08-docs/data-dan-sumber.md`
- `08-docs/mockup/README.md`
- `PROGRESS.md`

**Verifikasi:**
- Seluruh diagram Mermaid di `08-docs/uml.md` valid secara sintaksis dan sesuai standar penamaan.
- `npm --prefix 07-webapp run verify` dan `node 05-aplikasi/test-algoritma.mjs` tetap 100% PASS.
- Push commit ke `origin/main` berhasil.

**Open items:**
- Uji coba live deployment di Vercel oleh pengguna.

### 2026-11-16 · Sesi 22 — Implementasi penuh SiPrioCCTV (Next.js 16 + Three.js + Supabase)

**Konteks:** Menuntaskan implementasi seluruh rencana `implementation_plan.md` yang telah disetujui pengguna untuk membangun aplikasi modern SiPrioCCTV Jatinangor dengan Next.js 16, Three.js, dan Supabase.

**Keputusan:**
1. **Dua Preset Dataset:** Menyediakan Preset `ilustratif` (default aplikasi dari `Dataset_Ilustratif_DSS_CCTV_Jatinangor.xlsx` dengan AHP hierarki 3 klaster × 3 kelompok stakeholder agregat rata-rata geometrik) dan Preset `naskah_uts` (AHP datar 8×8 kanonik untuk keselarasan dengan paper hasil).
2. **5 Layar Terintegrasi:** Membangun Dashboard (`/`), Data Kriteria (`/kriteria`), Pembobotan AHP (`/ahp`), Hasil & Anggaran (`/hasil`), serta Uji Sensitivitas (`/sensitivitas`) sesuai tata letak mockup `SiPrioCCTV Jatinangor.html`.
3. **Peta 3D Three.js:** Visualisasi kanvas WebGL interaktif dengan pilar ketinggian proporsional terhadap skor urgensi ($CC$), raycasting hover/klik, rotasi orbit, serta tombol fallback SVG 2D bila WebGL tidak aktif.
4. **Repositori Supabase:** Skema migrasi SQL (`20261116000000_init.sql`), data benih (`seed.sql`), kebijakan RLS, trigger audit log, dan repository TypeScript dengan mekanisme *graceful local fallback* ke data JSON statis.
5. **Kekebalan Input & Aksesibilitas:** Komponen sel angka aman (`NumberCell.tsx`), penyesuaian kontras rasio WCAG, serta pelabelan form (`htmlFor`, `aria-label`) menghasilkan **0 pelanggaran** pada audit otomatis `axe-core`.

**File:**
- `07-webapp/app/` (`page.tsx`, `kriteria/page.tsx`, `ahp/page.tsx`, `hasil/page.tsx`, `sensitivitas/page.tsx`, `layout.tsx`, `globals.css`)
- `07-webapp/components/` (`Sidebar.tsx`, `NumberCell.tsx`, `map/PriorityMap3D.tsx`, `map/PriorityMap2D.tsx`, `map/MapModeToggle.tsx`)
- `07-webapp/lib/` (`engine/`, `store.tsx`, `format.ts`, `supabase.ts`, `supabase-repository.ts`, `map-projection.ts`)
- `07-webapp/supabase/` (`migrations/20261116000000_init.sql`, `seed.sql`)
- `07-webapp/scripts/` (`import-xlsx.py`, `generate-data.py`, `parity.mts`, `ui-check.mjs`, `ui-bugs.mjs`, `ui-export.mjs`, `ui-a11y.mjs`)
- `07-webapp/` (`vercel.json`, `.env.example`, `README.md`)
- `08-docs/` (`srs.md`, `traceability.md`)
- `AGENTS.md`

**Verifikasi:**
- `npm --prefix 07-webapp run verify` (ESLint + Paritas 75 check + Next.js build): **PASS (0 error)**.
- `node 07-webapp/scripts/ui-check.mjs`: **PASS (5 layar verified di Chromium)**.
- `node 07-webapp/scripts/ui-export.mjs`: **PASS (unduhan nyata CSV tervalidasi)**.
- `node 07-webapp/scripts/ui-a11y.mjs`: **PASS (0 pelanggaran serius/kritis WCAG 2.1 AA)**.
- `node 05-aplikasi/test-algoritma.mjs`: **PASS (paritas prototipe offline tetap terjaga 100%)**.

**Open items:**
- Deploy ke Vercel dan penyambungan database Supabase aktif (bila pengguna ingin mengaktifkan instance cloud).
- Observasi lapangan aktual untuk kalibrasi koordinat GPS dan biaya riil per titik.

### 2026-11-16 · Sesi 21 — Rencana implementasi SiPrioCCTV (Next.js + Three.js + Supabase)

**Konteks:** pengguna memilih Next.js + Three.js, deploy Vercel + Supabase, UI mengikuti `SiPrioCCTV Jatinangor.html` (mockup 5 layar) dan data dari `Dataset_Ilustratif_DSS_CCTV_Jatinangor.xlsx`.

**Keputusan:** belum ada perubahan kode; rencana detail disusun dan menunggu 5 keputusan pengguna (penanganan beda angka, aturan C9, peran Three.js, lingkup Supabase, lokasi build).

**Temuan:** engine xlsx (AHP hierarki 3 klaster × 3 kelompok, rata-rata geometrik) dihitung ulang dan cocok persis (C1 31,56 %; A3 0,7674; 14/16 urutan tetap), tetapi **berbeda** dari invarian `AGENTS.md` §5 (datar 8×8; A3 0,6445). Aturan C9 di mockup (C9 < 3 hanya tidak masuk Fase 1) berbeda dari implementasi lama (dikeluarkan). `AGENTS.md` §6 masih melarang Three.js.

**File:** `PROGRESS.md` (rencana ada di artefak percakapan).

**Verifikasi:** hitung ulang Python dari sheet `nilai_kriteria` + `ahp_pairwise` = sheet `hasil_ahp`/`hasil_topsis`; screenshot 5 layar mockup via Chromium.

**Open items:** jawaban 5 keputusan; lalu F0 (perbarui `AGENTS.md`) dan seterusnya.

### 2026-11-16 · Sesi 20 — Tetapkan data dummy dan opsi visualisasi

**Konteks:** pengguna memutuskan aplikasi memakai data dummy sepenuhnya karena data lapangan/kuesioner tidak tersedia, dan menanyakan kemungkinan Next.js + Three.js.

**Keputusan:** roadmap menyatakan data aplikasi `[SIMULASI]`, tanpa survei atau kuesioner sebagai prasyarat; baseline ilustratif paper dipertahankan untuk paritas, bukan diklaim sebagai bukti lapangan. Three.js kompatibel dengan Next.js tetapi opsional; peta 2D tetap jalur utama tanpa kebutuhan 3D yang jelas.

**File:** `tasks/plan.md`, `tasks/todo.md`, `PROGRESS.md`.

**Verifikasi:** keputusan dicocokkan dengan roadmap di `dss_revisi_markdown/dss_revisi.md` dan status implementasi; belum mengubah kode aplikasi atau mengulang tes.

**Open items:** selaraskan label dataset/keluaran aplikasi ke full dummy; putuskan apakah ada kebutuhan nyata untuk visual 3D.

### 2026-11-16 · Sesi 19 — Dokumentasikan roadmap implementasi aplikasi

**Konteks:** pengguna menjelaskan tugas lanjutan dari paper/model DSS: implementasi software dengan prioritas utama website berjalan, termasuk roadmap pembentukan aplikasi dan UI.

**Keputusan:** catat roadmap dengan membedakan fase yang sudah selesai dari deployment publik, persistensi Supabase, dan validasi lapangan yang masih opsional/bergantung kebutuhan. Tegaskan website dapat berjalan lokal/build, tetapi belum dideploy publik.

**File:** `tasks/plan.md`, `tasks/todo.md`, `08-docs/README.md`, `PROGRESS.md`.

**Verifikasi:** roadmap naskah kanonik (data empiris, dashboard spasial, kalibrasi bobot, pengembangan lanjutan) dicocokkan dengan SRS, README webapp, traceability, dan bukti uji pada log Sesi 17. Tautan lokal dan `git diff --check` lulus; build tidak dijalankan karena sesi ini hanya menulis dokumentasi.

**Open items:** deploy publik (jika diperlukan), keputusan kebutuhan Supabase, validasi data lapangan, dan kalibrasi bobot empiris.

### 2026-11-16 · Sesi 18 — Sinkronkan blok "Status ringkas"

**Konteks:** blok "Status ringkas" (baris 10–23) masih menyatakan paper hasil "belum dicompile" dan git "BELUM di-commit", padahal dua klaim itu sudah kedaluwarsa.

**Keputusan:** samakan klaim status dengan `AGENTS.md` §4 dan bukti di repo — paper hasil tercompile 5 halaman (Tectonic); git ter-commit. Baris "Blokir aktif" dipecah: blokir nyata = data per-gang; sisanya dipindah ke open items (opsional).

**File:** `PROGRESS.md` (blok status, baris 18–23).

**Verifikasi:** `git rev-list --count HEAD` = 50 commit; `git status --short` bersih; tidak ada nomor baru yang ditulis yang belum diperiksa (jumlah commit sengaja tidak dicantumkan agar tidak cepat basi).

**Open items:** `AGENTS.md` §4 masih menulis "16 commit s.d. sesi 15" (jumlah sebenarnya 50) — perlu ditinjau.

### 2026-11-14 · Sesi 17 — Bukti integrasi dari clone bersih

**Konteks:** verifikasi sebelumnya dilakukan di direktori kerja yang sudah berisi `node_modules` dan `.next`, sehingga belum membuktikan bahwa **repo yang di-commit** benar-benar berjalan. Diuji ulang dengan `git clone` ke direktori kosong.

**Isi clone (hanya berkas ter-track):** 92 berkas; **tanpa** `node_modules`, `.next`, `.shots`, `*.xdv`, maupun `*.log`; `99-arsip/` juga tidak ikut (ter-ignore). Jadi tidak ada artefak build yang bocor ke repo.

**Hasil di dalam clone (bukan di direktori kerja):**

| Langkah | Hasil |
|---|---|
| `bash build-papers.sh` | OK — 5 halaman & 8 halaman, 0 overfull hbox, 0 undefined |
| `node 05-aplikasi/test-algoritma.mjs` | SEMUA LULUS |
| `bash 05-aplikasi/test-ui.sh` | SEMUA LULUS |
| `npm ci` (dari `package-lock.json`) | berhasil |
| `npm run verify` (lint + parity + build) | LULUS, build 45 s |
| `parity.mts` | **71 PASS, 0 FAIL** |
| `ui-bugs.mjs` | **18 PASS, 0 FAIL** |
| `ui-check.mjs` | **23 PASS, 0 FAIL** |
| `ui-export.mjs` | **22 PASS, 0 FAIL** |
| `ui-a11y.mjs` | **0 pelanggaran** (serius/kritis maupun ringan) |

**Bukti perbaikan `.shots` bukan asumsi:** pada clone, `.shots/` **tidak ada**, lalu `ui-check.mjs` membuatnya sendiri dan menulis `ui-check.png` (130 KB). Sebelum perbaikan, langkah ini akan gagal.

**Bukti build deterministik lintas mesin:** PDF hasil build di dalam clone **byte-identik** dengan PDF di repo utama (`0f2a81b2…` untuk 04-paper, `5152a487…` untuk 06-paper-hasil). Jadi `SOURCE_DATE_EPOCH` benar-benar membuat hasil dapat direproduksi, bukan hanya stabil di satu direktori.

**Catatan:** `npm ci` memblokir postinstall `@tailwindcss/oxide` (kebijakan `allowScripts`), tetapi build tetap sukses karena paket binary per platform (`@tailwindcss/oxide-linux-x64-gnu`) sudah tersedia. Ini terverifikasi, bukan diasumsikan.

**Pembersihan:** server clone dihentikan, port 3311 dipastikan bebas, clone sementara dihapus. Repo utama tetap bersih (`git status` kosong).

### 2026-11-14 · Sesi 16 — Verifikasi paralel multi-agen + konvensi commit one-liner

**Konteks:** pengguna meminta commit penting dengan pesan conventional one-liner secara berurutan, memakai multi-agen.

**Keputusan:** commit tidak diparalelkan karena satu repo hanya punya satu index (`index.lock` akan bentrok); paralelisasi dipakai untuk **verifikasi** yang memang independen. Dua agen dijalankan serentak tanpa menyentuh git dan tanpa mengubah berkas sumber.

**Hasil agen `verify-webapp`** (dari keadaan tanpa `.next`, port 3311):
- `npm run verify`: eslint bersih, parity **71/71 PASS**, `next build` sukses (4 rute statis, TypeScript OK).
- Suite peramban: `parity` 71/71 · `ui-bugs` **18/18** · `ui-check` **23/23** · `ui-export` **22/22** · `ui-a11y` **0 pelanggaran** (4 keadaan). Semua exit 0.
- Server dimatikan lewat PID tersimpan; port 3311 dipastikan bebas.

**Hasil agen `verify-papers`**:
- `build-papers.sh`: 06-paper-hasil **5 halaman**, 04-paper **8 halaman**, **0 overfull hbox**, **0 referensi/sitasi undefined**. Hanya peringatan tipografi kosmetik (underfull box, inputenc utf8).
- `test-algoritma.mjs`: **48 PASS, 0 FAIL**, termasuk paritas λmax/CI/CR, bobot, CC, fase, C9, biaya > plafon, 16 run sensitivitas, dan paritas Tabel VIII & X.
- Pencarian angka historis (`0,6441`, `24,31`, `PRISMA 401`, `hierarki 3 kluster`, `418`, `415`) di seluruh luaran hidup: **0 hit**. Satu-satunya `401` adalah DOI `10.4018/JCIT.386165`.
- Tidak ada artefak build ter-track. **Determinisme PDF terbukti**: dua rebuild menghasilkan sha256 identik.

**Temuan yang ditindaklanjuti:**
- `git status` setelah build ulang worker **bersih**, artinya build deterministik mereproduksi PDF ter-track byte-identik.
- `07-webapp/scripts/ui-check.mjs` menulis screenshot ke `.shots/` tanpa membuat direktorinya. Sebelumnya lolos hanya karena folder itu kebetulan ada; setelah pembersihan repo, skrip akan gagal di clone baru. Diperbaiki dengan `fs.mkdirSync(".shots", { recursive: true })` dan diverifikasi pada keadaan tanpa `.shots`.

**Perubahan:**
- `07-webapp/scripts/ui-check.mjs`: buat folder `.shots` sebelum screenshot.
- `AGENTS.md` §3: konvensi commit menjadi **one-liner** `type(scope): ringkas` dan dinyatakan bahwa commit harus berurutan, bukan paralel.

**Verifikasi:** kedua agen melaporkan exit 0 tanpa kegagalan; `git status` bersih; 2 commit baru dibuat berurutan dengan pesan one-liner.

**Open items:**
- [ ] (Opsional) Push `main` ke `origin` (22+ commit lokal, belum di-push).
- [ ] (Opsional) Deploy Vercel + Supabase (butuh kredensial pengguna).

### 2026-11-14 · Sesi 15 — Merapikan repo untuk GitHub

**Konteks:** pengguna meminta folder repo dirapikan agar tampil bersih di GitHub.

**Temuan audit:**
- 93 berkas ter-track, **tidak ada artefak build** yang ikut ter-commit (bersih).
- `README.md` usang: memakai garis miring terbalik Windows (`00-brief\tugas.txt`) sehingga tidak terbaca sebagai pohon direktori di GitHub, dan masih menyatakan "belum dicompile" serta "mesin ini tanpa pdflatex" — keduanya sudah tidak benar.
- Dua gambar di `04-paper/` **tidak dirujuk siapa pun**: `gambar-taksonomi.png` dan `gambar-arsitektur.png` (versi lama sebelum gambar kanonik).
- Folder disk penuh artefak: `07-webapp/.next` (73 MB), `.shots` (1,4 MB), `__pycache__`, `.playwright-mcp`, dan `.xdv`/`.log` LaTeX.

**Perubahan:**
- `README.md` ditulis ulang: ringkasan proyek, tabel angka kanonik, struktur direktori bergaris miring depan, cara menjalankan, perintah verifikasi, dan tabel status. Semua tautan lokal diverifikasi ada.
- `.gitattributes` (baru): normalisasi EOL, penanda binari, dan `linguist-documentation` supaya statistik bahasa repo tidak menyesatkan.
- `.gitignore` diperluas: artefak LaTeX lain (`*.bbl`, `*.bcf`, `*.run.xml`), Node/Next (`node_modules/`, `.next/`, `.shots/`), berkas OS/editor, dan `.env`.
- `git rm` dua gambar mati.
- Hapus artefak disk yang dapat dibuat ulang (bukan data pengguna). Berkas pribadi `My FromFile Playlist Missing.csv` dan arsip `99-arsip/` **tidak disentuh**.

**Verifikasi:**
- Renormalisasi EOL menyentuh 6 berkas data (`*.csv`, `*.txt`, `*.svg`). Isi dipastikan **identik** setelah CR dihapus, jadi hanya akhir baris yang berubah.
- `bash build-papers.sh` → kedua paper tetap tercompile (5 dan 8 halaman, 0 overfull hbox).
- `node 05-aplikasi/test-algoritma.mjs` → semua lulus, termasuk paritas CSV yang baru dinormalisasi.
- `npm run build` di `07-webapp` dari keadaan tanpa `.next` → sukses (51 s), rute tetap statis.
- `git status` bersih; ukuran folder turun dari 547 MB menjadi 474 MB (456 MB di antaranya `node_modules`, yang tidak di-commit).

**Catatan jujur:** satu perintah pembersihan awal tidak berjalan karena `pkill -f 'next start'` mencocokkan baris perintahnya sendiri dan mematikan shell-nya; perintah diulang tanpa `pkill` dan berhasil.

**Open items:**
- [ ] (Opsional) `npm install` ulang bila `node_modules` ingin dihapus untuk menghemat ruang.
- [ ] (Opsional) Deploy Vercel + Supabase (butuh kredensial pengguna).
- [ ] (Opsional) Push branch `main` ke `origin`.

### 2026-11-14 · Sesi 14 — Audit aksesibilitas webapp (axe-core)

**Konteks:** aksesibilitas belum pernah diaudit pada `07-webapp/`. Audit dijalankan otomatis dengan axe-core pada WCAG 2.1 A/AA.

**Pelanggaran yang ditemukan dan diperbaiki:**
1. **serious — `scrollable-region-focusable`** (muncul di 390 px). Pembungkus tabel memakai `overflow-x-auto` tetapi tidak dapat dijangkau papan ketik, sehingga pengguna keyboard di layar sempit tidak bisa menggeser tabel sama sekali. Diperbaiki dengan `tabIndex={0}`, `role="region"`, dan nama aksesibel per panel.
2. **minor — `empty-table-header`**. Sel header pertama matriks AHP kosong. Diberi label "Kriteria".

**Perubahan:**
- `app/page.tsx`: panel `scroll` kini focusable dan bernama; header matriks AHP diberi teks.
- `scripts/ui-a11y.mjs` (baru): audit axe-core pada 4 keadaan (data resmi desktop, data resmi ponsel, kondisi tanpa alternatif layak, dataset simulasi); keluar dengan kode 1 bila ada pelanggaran serious/critical.
- `scripts/ui-check.mjs`: 4 pemeriksaan baru membuktikan 7 region bergulir focusable, bernama, dan dapat menerima fokus.
- `package.json` (`test:a11y`), `README.md`.

**Verifikasi:**
- `test:a11y` → **0 pelanggaran** di seluruh keadaan (sebelumnya 1 serious + 4 minor).
- `test:ui` → 22/22 LULUS. `test:bugs` → 18/18. `test:export` → 22/22. `parity` → 50+.
- `npm run verify` (lint + parity + build) → LULUS.

**Open items:**
- [ ] (Opsional) Deploy Vercel + Supabase (butuh kredensial pengguna).
- [ ] (Opsional) Muat data dari basis data, bukan statis di `lib/engine.ts`.

### 2026-11-14 · Sesi 13 — Hardening lanjutan webapp (empty state, peta, ekspor CSV)

**Konteks:** setelah sesi 12, dilakukan audit untuk mencari celah yang belum tertangani pada `07-webapp/`. Audit menemukan dua bug nyata dan satu fitur yang belum pernah diuji.

**Bug yang diperbaiki (dibuktikan RED sebelum GREEN):**
1. **Tabel alokasi fase tanpa empty state.** Bila semua alternatif tidak layak atau biayanya melebihi plafon, tabel hanya menampilkan header tanpa baris sehingga tampak rusak. Sekarang muncul pesan penjelas disertai rincian pengecualian. Tes B11 dibuktikan **GAGAL** lebih dulu.
2. **Label kode 3 karakter meluap keluar titik peta.** Kode D10/D11/D12 memakai ukuran font yang sama dengan A1–A5 sehingga tidak terbaca. Ukuran font kini dibatasi agar muat di dalam lingkaran. Diverifikasi lewat render ulang peta 12 node.

**Fitur yang akhirnya tercakup tes:**
- **Ekspor CSV** sebelumnya tidak pernah diverifikasi otomatis. `scripts/ui-export.mjs` menekan tombol unduh di peramban sungguhan, menyimpan berkasnya, lalu memeriksa nama berkas, header 17 kolom, CC kanonik (A3 0,644530; A5 0,182026), kedua dataset (5 dan 12 baris), serta ekspor yang mengikuti hasil edit C9. Hasilnya **ekspor sudah benar** (22/22 LULUS) dan kini terlindungi regresi.

**Perubahan:**
- `app/page.tsx`: empty state tabel fase, batas ukuran font label peta, `allocatedPhaseCount`.
- `lib/engine.ts`: buang ekspor `DATASET_KEYS` yang tidak terpakai.
- `scripts/ui-bugs.mjs`: tambah tes B11/B12 (empty state).
- `scripts/ui-export.mjs` (baru), `package.json` (`test:export`), `README.md`.

**Verifikasi:**
- `ui-bugs` → 18/18 LULUS. `ui-check` → 18/18 LULUS tanpa error konsol. `ui-export` → 22/22 LULUS. `parity` → 50+ LULUS.
- `npm run verify` (lint + parity + build) → LULUS.
- Pemeriksaan visual: peta 12 node (D10–D12 terbaca), empty state alokasi, tampilan 1440 px.

**Open items:**
- [ ] (Opsional) Deploy Vercel + Supabase.
- [ ] (Opsional) Muat data dari basis data, bukan statis di `lib/engine.ts`.
- [ ] (Opsional) Audit aksesibilitas otomatis (axe) — belum ada.

### 2026-11-14 · Sesi 12 — Perbaikan bug webapp Next.js

**Konteks:** fokus dipertajam ke `07-webapp/` saja, dengan prioritas memperbaiki bug pada website.

**Bug yang ditemukan dan diperbaiki (dibuktikan RED sebelum GREEN):**
1. **Input angka merusak pengetikan.** Sel dikendalikan langsung oleh state numerik, sehingga `Number("")` menjadi `0` saat sel dikosongkan; React mengisi ulang `"0"` dan karakter berikutnya menempel. Hasil: `"7.5"` → `"75"`, `"1250"` → `"01250"`, AHP `"2.5"` → `"0.0525"`. Diperbaiki lewat `components/NumberCell.tsx` (draft string selama fokus, commit numerik live, jepit dan format saat blur).
2. **Nilai di luar rentang diterima apa adanya.** C9 bisa bernilai 9 padahal skala 1–5, biaya bisa negatif, AHP tanpa batas atas. Sekarang dijepit: C9 1..5, biaya ≥ 0, AHP 1/9..9 (skala Saaty).
3. **Format angka tidak deterministik.** `toLocaleString("id-ID")` bergantung data ICU runtime; server dan klien bisa berbeda dan memicu hydration mismatch. Diganti formatter manual (titik ribuan, koma desimal).
4. **Script `lint` rusak.** `next lint` sudah dihapus di Next 16 sehingga gagal dengan "Invalid project directory". Diganti `eslint .` + `eslint.config.mjs` (flat config `eslint-config-next`).
5. **Kunci dataset tanpa guard.** Nilai `<select>` bertipe string bebas; kunci tak dikenal membuat `DATASETS[k]` undefined dan aplikasi melempar error. Ditambahkan `getDataset()`.
6. Import mati (`allocPhases`, `feasibleFlags`, `topsis`) dibuang; `type: module` menghilangkan peringatan `MODULE_TYPELESS_PACKAGE_JSON`.

**Perubahan:**
- `07-webapp/components/NumberCell.tsx` (baru), `eslint.config.mjs` (baru), `scripts/ui-bugs.mjs` (baru).
- `app/page.tsx`, `lib/engine.ts`, `lib/format.ts`, `scripts/parity.mts`, `package.json`, `README.md`.
- Skrip baru: `test:bugs`, `test:ui`, `verify` (lint + parity + build).

**Verifikasi:**
- `scripts/ui-bugs.mjs` → **16/16 LULUS**. Dijalankan lebih dulu pada implementasi lama dan **9 pemeriksaan GAGAL** dengan pola `"07.5"`, `"01250"`, `"0.0525"` — bukti akar masalahnya benar.
- `scripts/parity.mts` → **50+ pemeriksaan LULUS**: angka kanonik, 11 pemeriksaan format deterministik, 12 pemeriksaan parser (`7.5`, `6,5`, `7.`, `1e5` ditolak, dll.).
- `scripts/ui-check.mjs` → **18/18 LULUS** tanpa error konsol.
- `npm run verify` (lint + parity + build) → LULUS; `/` dan `/icon.svg` tetap statis (prerender).
- Tanpa overflow horizontal pada 390/768/1440 px; screenshot 1440 px diperiksa: kolom C9 terisi (4,5,4,3,4), AHP 8×8 konsisten, angka kanonik utuh.

**Open items:**
- [ ] (Opsional) Deploy Vercel + Supabase.
- [ ] (Opsional) Muat data dari basis data, bukan statis di `lib/engine.ts`.

### 2026-11-14 · Sesi 11 — Migrasi Next.js: paritas angka dan uji interaksi

**Konteks:** fase 6 rencana (migrasi `07-webapp/` ke Next.js + TypeScript + Tailwind) dieksekusi dan diverifikasi, bukan hanya dievaluasi.

**Keputusan:**
- Stack: **Next.js 16.4.6 (App Router) + React 19 + TypeScript 5.9 + Tailwind 4**, semua versi dikunci di `package.json`.
- `lib/engine.ts` dibuat **mandiri tanpa impor internal**, sehingga Next.js dan `node scripts/parity.mts` memakai kode yang sama persis tanpa langkah build perantara.
- Aplikasi tetap 100% sisi klien; halaman di-prerender statis. Tidak ada backend maupun panggilan jaringan.
- `A0` **tidak** diubah menjadi `1/3` tepat: `0,33` adalah nilai yang mereproduksi λmax 8,1031. Memakai `1/3` menggeser λmax ke 8,1067 dan memutus paritas.

**Bug nyata yang ditemukan dan diperbaiki selama verifikasi:**
1. `</td>` salah tempat di tabel AHP → build gagal; diperbaiki menjadi `</Td>`.
2. `.cell { width:100% }` di dalam sel tabel auto-layout membuat kolom **C9 kolaps** sehingga nilainya tidak terlihat. Diperbaiki dengan `min-width: 58px`. Karena Turbopack memakai cache CSS, perbaikan baru berlaku setelah `rm -rf .next`.
3. **Overflow horizontal pada 390 px**: anak grid default `min-width:auto` sehingga tabel lebar mendorong panel melebihi viewport. Diperbaiki dengan `min-w-0` pada section/panel/grid. Diverifikasi tidak overflow pada 390/768/1440 px.
4. `/favicon.ico` 404 memunculkan error konsol; ditambahkan `app/icon.svg`.
5. Glyph `D⁺`/`D⁻` tidak tersedia di font; diganti markup `<sup>`.

**Perubahan:**
- `07-webapp/`: `app/{layout,page,globals.css,icon.svg}`, `lib/{engine,format}`, `scripts/{parity.mts,ui-check.mjs}`, konfigurasi Next/Tailwind/TS, `README.md`, `.gitignore`.
- `AGENTS.md`: status migrasi, peta file, perintah verifikasi, open items.

**Verifikasi:**
- `npm run build` → sukses; rute `/` dan `/icon.svg` **statis (prerender)**, tanpa error TypeScript.
- `node scripts/parity.mts` → **SEMUA LULUS**. Termasuk λmax 8,1031; CI 0,0147; CR 0,0104; delapan bobot; CC A3 0,6445 > A1 0,5774 > A4 0,4995 > A2 0,4638 > A5 0,1820; fase [1,2,1,2,3]; subtotal 14,0/13,0/5,5; C9=1 → A1 `null`; biaya 15,1 → A5 `null`; sensitivitas 16 run dengan 2 pembalikan (C1 −20%, C2 +20%); A3 & A1 selalu dua teratas.
- `node scripts/ui-check.mjs` terhadap server produksi → **18/18 LULUS, tanpa error konsol**: KPI 0,0104 & 5/5 & A3; edit C9→1 menurunkan KPI ke 4/5 dan menandai A1 tidak dialokasikan; biaya 15,1 memunculkan "Biaya > plafon"; fokus input bertahan saat mengetik; reset memulihkan 4 dan 5.5; dataset simulasi 12 alternatif dengan label SIMULASI.
- Screenshot produksi 1440 px dan 390 px diperiksa secara visual; angka kanonik terbaca di layar.

**Open items:**
- [ ] (Opsional) Deploy Vercel + Supabase.
- [ ] (Opsional) Konfigurasi ESLint (`npm run lint` belum aktif).
- [ ] (Opsional) Perluas pembahasan paper hasil bila venue menuntut 6–8 halaman.
- [ ] (Opsional) Validasi lapangan C1–C9, RAB, GPS CCTV, dan *counting* malam.

### 2026-11-14 · Sesi 10 — Compile nyata kedua paper, figur arsitektur kanonik, audit visual

**Konteks:** rencana lanjutan dieksekusi penuh: freeze baseline, finalisasi paper, review visual, acceptance test, dan persiapan commit.

**Keputusan:**
- Compile kini **benar-benar dilakukan** memakai Tectonic 0.15.0 (binary tunggal, mengunduh paket sesuai kebutuhan). Tidak perlu lagi bergantung pada Overleaf atau login cloud.
- Gambar arsitektur memakai **satu sumber TikZ** (`assets/diagram/arsitektur-4-lapis-kanonik.tex`) dan dimuat sebagai vektor `\input` oleh kedua paper. PNG hanya menjadi turunan opsional.
- Ambang C9 tetap dinyatakan sebagai kebijakan implementasi, tetapi kalimat yang menyebut nama file internal (`dss_revisi.md`) diganti frasa akademik "model konseptual".

**Temuan penting (tidak terlihat oleh pemeriksaan statis sebelumnya):**
1. `06-paper-hasil/draft-paper-hasil.tex` **gagal compile**: memakai kolom `P{...}` pada 4 tabel tanpa memuat `array` dan tanpa `\newcolumntype{P}`. Diperbaiki dengan menambahkan keduanya.
2. Kedua paper memuat **PNG arsitektur usang** (identik byte, 3870×1830) yang masih berlabel "Struktur hierarki 3 kluster (10 pasang)". Ini bertentangan dengan Tabel IV dan narasi 8×8 di paper yang sama. Diganti figur TikZ berisi "8×8 (28 perbandingan unik)".
3. `06-paper-hasil/img/aplikasi-screenshot.png` **usang**: hanya 4 KPI dan legenda lama. Diregenerasi dari UI terbaru (5 KPI termasuk "Layak 5/5", legenda ambang operasional).
4. `04-paper/diagram/README.md` sebelumnya menyatakan PNG lama sebagai "luaran final" — menyesatkan. Ditulis ulang.

**Perubahan:**
- `assets/diagram/arsitektur-4-lapis-kanonik.tex` (baru), `assets/diagram/build-arsitektur-png.sh` (baru).
- `build-papers.sh` (baru): compile kedua paper dengan `SOURCE_DATE_EPOCH` agar PDF **deterministik** (dua run bit-identik, `git status` tetap bersih setelah rebuild).
- `06-paper-hasil/draft-paper-hasil.tex`: `array` + `\newcolumntype{P}`, `tikz`, `\cost`, figur jadi `figure*` vektor, kalimat C9 diperbaiki.
- `04-paper/draft-paper.tex`: figur arsitektur memakai `\input` sumber TikZ.
- `06-paper-hasil/draft-paper-hasil.md` dan `04-paper/gambar-3-arsitektur.png`, `06-paper-hasil/img/*.png`: disinkronkan.
- `04-paper/diagram/README.md`, `AGENTS.md`, `.gitignore` (`*.xdv`).

**Verifikasi:**
- `tectonic -X compile` 06-paper-hasil → **exit 0, 5 halaman, 0 overfull hbox**, tanpa ref/sitasi undefined.
- `tectonic -X compile` 04-paper → **exit 0, 8 halaman, 0 overfull hbox**, tanpa ref/sitasi undefined.
- `bash build-papers.sh` dijalankan dua kali → hash PDF **identik** (deterministik).
- Keterisian halaman: 06 → p1–p4 91,9%, p5 85,6% (sebelumnya p5 hanya ~40%). 04 → semua ≥83%.
- Review visual seluruh halaman via render 130–200 dpi: tabel, persamaan, dua kolom, dan ketiga gambar tampil benar; angka kanonik terbaca (CR 0,0104; C1 23,95%; A3 0,6445).
- `bash assets/diagram/build-arsitektur-png.sh` → PNG 2788×1283 @400 dpi untuk kedua paper; skrip terbukti reproducible.
- `rg 'hierarki 3 kluster|10 pasang|0,6441|24,31'` pada paper dan aplikasi → **BERSIH**.
- `node 05-aplikasi/test-algoritma.mjs` dan `bash 05-aplikasi/test-ui.sh` → semua PASS.

**Catatan jujur:** paper hasil 5 halaman (target internal 6–8). Halaman terakhir kini 86% terisi, jadi tidak ada pemborosan ruang; menambah 1–2 halaman berarti menambah pembahasan substantif, bukan memperbaiki format.

**Open items:**
- [ ] Migrasi Next.js (`07-webapp/`).
- [ ] (Opsional) Perluas pembahasan paper hasil bila venue menuntut 6–8 halaman.
- [ ] (Opsional) Validasi lapangan C1–C9, RAB, GPS CCTV, dan *counting* malam.

### 2026-11-14 · Sesi 9 — Paket dokumentasi SE dan pengamanan plafon alokasi

**Konteks:** setelah penyelarasan `dss_revisi.md`, pekerjaan dilanjutkan ke artefak dokumentasi SE dan audit perilaku alokasi saat pengguna mengubah biaya.

**Keputusan:** SRS, traceability, UML, dan mockup dibuat dari implementasi aktual dengan `dss_revisi.md` tetap sebagai sumber tunggal model/angka. Audit menemukan bahwa biaya satu titik yang melebihi plafon dapat ditempatkan sendiri pada fase baru. Perilaku ini bertentangan dengan batas plafon, sehingga alternatif tersebut sekarang tidak dialokasikan, diberi penanda pada TOPSIS, peta, dan tabel fase. Perbaikan tidak mengubah hasil resmi karena seluruh biaya resmi berada di bawah Rp 15 juta.

**Perubahan:**
- `08-docs/README.md`, `srs.md`, `traceability.md`, `uml.md`: indeks dokumentasi, FR/NFR, acceptance criteria, keterlacakan ke kode/test aktual, serta diagram use case/activity/sequence Mermaid.
- `08-docs/mockup/`: screenshot desktop 1440×2200 dan mobile 430×1600 yang diekspor dari aplikasi aktual, disertai README reproduksi dan batas penggunaan data hybrid.
- `05-aplikasi/index.html`: `allocPhases` mengecualikan biaya per titik > plafon; renderer TOPSIS, peta, dan fase menampilkan status tersebut.
- `05-aplikasi/test-algoritma.mjs` dan `test-ui.sh`: regresi otomatis untuk biaya Rp 15,1 juta, termasuk penanda tabel fase/peta.
- `05-aplikasi/README.md`: mendokumentasikan aturan biaya di atas plafon.

**Verifikasi:**
- Siklus TDD: test biaya > plafon ditambahkan terlebih dahulu dan gagal pada implementasi lama (A5 tetap Fase 3), lalu lulus setelah perbaikan.
- `node 05-aplikasi/test-algoritma.mjs` → semua PASS, termasuk angka resmi, C9, biaya > plafon, CSV, sensitivitas, dan dataset perluasan.
- `bash 05-aplikasi/test-ui.sh` → semua PASS, termasuk fokus edit, C9, serta status biaya > plafon pada fase dan peta.
- Tautan lokal di lima dokumen SE tervalidasi; `uml.md` berisi tepat tiga blok Mermaid. Parser Mermaid lokal tidak tersedia, sehingga validasi render penuh belum dilakukan.
- Mockup terverifikasi sebagai PNG desktop/mobile; `dss_revisi.md` tetap tidak diubah (mtime 2026-11-12 01:03:38 +0700).

**Open items:**
- [ ] Compile `04-paper/draft-paper.tex` dan `06-paper-hasil/draft-paper-hasil.tex` di Overleaf.
- [ ] Migrasi Next.js (`07-webapp/`).
- [ ] Commit semua pekerjaan.
- [ ] (Opsional) Validasi lapangan C1–C9, RAB, GPS CCTV, dan *counting* malam.

### 2026-11-14 · Sesi 8 — Validasi figur kanonik dan operasionalisasi C9

**Konteks:** validasi lanjutan atas tafsir `dss_revisi.md`, khususnya peran C9 dan perbedaan antara teks rinci, Tabel VII, serta Gambar 3.

**Keputusan:** teks rinci Seksi IV-B diprioritaskan atas label diagram yang bersifat generik: C1–C8 tetap menjadi matriks urgensi TOPSIS dan C9/RAB menjadi kendala alokasi. Pemeriksaan `assets/tabel_6_7.png` menegaskan C9 sebagai kelayakan teknis berskala 1–5, tetapi tidak menetapkan ambang angka. Karena itu, C9 ≥ 3 dipertahankan sebagai **ambang kelayakan operasional** untuk implementasi, bukan dinyatakan sebagai aturan numerik verbatim dari `dss_revisi.md`. Label “AHP: bobot C1–C9” pada `assets/gambar_3_model.png` dicatat sebagai abstraksi diagram yang tidak dapat menggantikan teks rinci maupun hasil AHP 8×8 terkunci.

**Perubahan:**
- `AGENTS.md`: menambahkan keputusan rekonsiliasi C9, bukti Tabel VII/Gambar 3, dan batas klaim ambang C9.
- `05-aplikasi/index.html` dan `05-aplikasi/README.md`: semua label filter diperjelas menjadi “ambang operasional”.
- `06-paper-hasil/draft-paper-hasil.md/.tex` dan `04-paper/draft-paper.md/.tex`: menjelaskan C9 ≥ 3 sebagai kebijakan implementasi terdokumentasi, bukan angka eksplisit naskah kanonik; label tabel C9 pada versi Markdown paper hasil juga disamakan menjadi “filter operasional”.

**Verifikasi:**
- Inspeksi figur kanonik: Tabel VII menyatakan C1–C8 berorientasi *benefit* terhadap urgensi dan C9 atribut kelayakan teknis skala 1–5; Gambar 3 tidak menyebut hierarki atau matriks 8×8 dan hanya memakai label AHP C1–C9 yang generik.
- `node 05-aplikasi/test-algoritma.mjs` → semua PASS, termasuk paritas angka resmi, filter C9, CSV, dan tabel sensitivitas dua paper.
- `bash 05-aplikasi/test-ui.sh` → semua PASS, termasuk fokus edit, perubahan KPI 5/5→4/5 saat C9=1, pengecualian fase, badge, dan peta.
- Struktur LaTeX setelah perubahan diperiksa kembali (braces seimbang); kompilasi nyata tetap belum tersedia di mesin ini.

**Open items:**
- [ ] Compile `04-paper/draft-paper.tex` dan `06-paper-hasil/draft-paper-hasil.tex` di Overleaf.
- [ ] Mockup aplikasi + dokumentasi SE (SRS, use case, UML).
- [ ] Migrasi Next.js (`07-webapp/`).
- [ ] Commit semua pekerjaan.

### 2026-11-14 · Sesi 7 — Selaraskan semua luaran ke `dss_revisi.md` (single source of truth)

**Konteks:** user menetapkan `dss_revisi_markdown/dss_revisi.md` sebagai satu-satunya sumber kebenaran; artefak lain mengikuti best practice.

**Keputusan:**
- Model numerik kanonik = **AHP datar 8×8**, bukan hierarki 3 kluster. Hanya matriks 8×8 yang mereproduksi λmax 8,1031; n=8; RI=1,41; C1 23,95%; CC A3 0,6445. Narasi hierarki di `dss_revisi.md` adalah kontradiksi internal; angka hierarki (C1 24,31%; A3 0,6441; PRISMA 401/181) ditandai historis.
- PRISMA kanonik = 582 → 166 (pre-2021) → 416 → 295 (2 non-Inggris, 233 non-artikel, 60 tak terakses) → 121 → 109 → 12.
- Populasi: BPS 2024 >98.000 jiwa (utama, sesuai `dss_revisi`); E-Office 91.469 (pembanding).
- Sensitivitas: A3/A1 stabil; rank reversal A4/A2 **2/16** (C1 −20%, C2 +20%).

**Perubahan:**
- `05-aplikasi/index.html`: fokus input tidak hilang (render hasil saja), filter C9 < 3 (tidak dialokasikan), KPI layak, badge/legenda/peta/CSV.
- `05-aplikasi/test-algoritma.mjs`: mengekstrak `<script>` dari `index.html` dan menjalankannya di Node `vm`; cek paritas CSV; uji filter C9; cek paritas Tabel VIII paper ↔ engine.
- `05-aplikasi/test-ui.sh`: smoke test Chromium untuk fokus input + filter C9.
- `05-aplikasi/README.md`: dokumentasi perilaku baru.
- `06-paper-hasil/*.md/.tex`: BPS >98.000 + E-Office 91.469; klaim verifikasi diperbarui; 24 referensi disamakan urutannya dengan md; tambah bps/tricco/harapanrakyat.
- `08-docs/data-dan-sumber.md`: BPS + E-Office; catatan sumber kebenaran.
- `AGENTS.md`: §2.1 sumber kebenaran tunggal; status & perintah verifikasi.
- `README.md`, `CONTEXT.md`: penunjuk status/sumber kebenaran.
- `04-paper/draft-paper.tex`: AHP 8×8, sensitivitas 2/16, path gambar diperbaiki (PRISMA kanonik).
- `04-paper/draft-paper.md`: diselaraskan penuh ke model kanonik (AHP 8×8, PRISMA 416, CC 0,6445, sensitivitas 2/16); gambar PRISMA menunjuk aset kanonik.
- `04-paper/catatan-perubahan-dan-perbaikan.md`, `03-sintesis/pilot_ahp_topsis.py`, `03-sintesis/tahap-3-model.md/.tex`, `03-sintesis/tahap-4-pilot-dummy-numerik.md`, `04-paper/diagram/README.md`: banner status historis.

**Verifikasi:**
- `node 05-aplikasi/test-algoritma.mjs` → semua PASS (engine aktual + paritas CSV + paritas Tabel VIII 06 + Tabel X 04).
- `bash 05-aplikasi/test-ui.sh` → semua PASS (fokus bertahan, C9 filter terlihat).
- Chromium headless: fokus bertahan (`activeAfter=INPUT`), KPI 5/5 → 4/5 saat C9 A1=1, fase mengecualikan A1; render awal CR 0,0104 & prioritas A3.
- `04-paper/draft-paper.tex`: 18 cite/18 bib, braces 775/775, 36/36 environment; `06-paper-hasil/draft-paper-hasil.tex`: 24/24, braces 440/440, 30/30.
- `python3 -m py_compile 03-sintesis/pilot_ahp_topsis.py 04-paper/diagram/generate_drawio.py` OK.
- Static compile-readiness `04-paper/draft-paper.tex` + `06-paper-hasil/draft-paper-hasil.tex`: tidak ada environment mismatch, semua `\ref` punya `\label`, gambar ada, sitasi lengkap. Compile nyata belum bisa: tidak ada engine LaTeX di mesin ini dan compile remote Jcode butuh login.
- Validasi tafsir kanonik: (a) model hierarki pilot → C1 24,31%, A3 0,6441; model datar 8×8 → C1 23,95%, A3 0,6445, λmax 8,1031, CI 0,0147, CR 0,0104 (persis `dss_revisi`) → 8×8 adalah satu-satunya model yang mereproduksi angka kanonik; (b) ambang C9 ≥ 3 konsisten di pilot, tahap-4, 04 md, 06 md, dan app, meski `dss_revisi` hanya menyebut "kendala kelayakan"; (c) rank reversal per skenario: 2/16 (C1 −20%, C2 +20%), hanya A4↔A2, 0 skenario membalik A3/A1; (d) `dss_revisi.md` mtime 2026-11-12 01:03, tidak diubah.

**Open items:**
- [ ] Compile `04-paper/draft-paper.tex` dan `06-paper-hasil/draft-paper-hasil.tex` di Overleaf.
- [ ] Mockup aplikasi + dokumentasi SE (SRS, use case, UML).
- [ ] Migrasi Next.js (`07-webapp/`).
- [ ] Commit semua pekerjaan.

### 2026-11-14 · Sesi 6 — Audit/pelajari codebase (tanpa ubah kode)

**Konteks:** user minta "pelajari code base ini". Pembacaan menyeluruh + verifikasi runtime (Node & Chromium headless).

**Temuan utama:**
- Arsitektur: app 1 file `05-aplikasi/index.html` (AHP, TOPSIS, alokasi fase, sensitivitas, peta SVG), test mirror `test-algoritma.mjs`, paper `06-paper-hasil`, data kanonik `08-docs`.
- **Dua generasi model beredar:** (a) **final/terkunci** = AHP datar 8×8 (`dss_revisi.md`, app, `06-paper-hasil`, `04-paper/*.tex`) → CR 0,0104; A3 0,6445; (b) **hierarki 3 kluster** (`03-sintesis/pilot_ahp_topsis.py`, `04-paper/draft-paper.md`) → C1 24,31%; A3 0,6441. Jangan campur angka keduanya.
- `04-paper/draft-paper.md` vs `.tex` tidak sinkron: PRISMA 401/181 vs 416; AHP hierarki vs datar; CC 0,6441 vs 0,6445. `.tex` juga campur: Seksi III masih menjelaskan hierarki 10 perbandingan, tetapi hasil numerik memakai 8×8.
- **Bug UX (terverifikasi headless Chromium):** setiap event `input` memicu `render()` yang menimpa `innerHTML` tabel; `document.activeElement` menjadi BODY. Mengetik nilai multi-digit di sel matriks praktis tidak bisa (fokus hilang tiap karakter).
- **C9 tidak difilter:** UI (ambang ≥ 3) dan paper menyebut C9 sebagai filter, tetapi kode hanya menyimpan/menampilkan/mengekspor C9. Semua C9 ≥ 3 sehingga angka tidak berubah, tetapi perilaku terdokumentasi belum diimplementasikan.
- `test-algoritma.mjs` adalah *mirror* logika, bukan mengeksekusi `index.html`; CSV `05-aplikasi/data/*.csv` juga tidak dibaca app (data diduplikasi inline). Risiko drift.
- File nyasar `My FromFile Playlist Missing.csv` (playlist pribadi) di root repo.

**Verifikasi:** `node 05-aplikasi/test-algoritma.mjs` semua PASS; 16 baris Tabel VIII paper = output kode (toleransi 5e-4); `.tex` braces 428/428, `\begin`/`\end` 30/30, 3 gambar; render awal Chromium: CR 0,0104, prioritas A3, 5 node peta.

**File diubah:** `PROGRESS.md` (entri ini) — tidak ada perubahan kode.

**Open items:**
- [ ] Perbaiki fokus input (render parsial atau restore fokus).
- [ ] Implementasikan filter C9 atau koreksi klaim UI/paper.
- [ ] Satukan sumber data (CSV/JS) atau buat test yang mengeksekusi script `index.html`.
- [ ] Selaraskan `04-paper` md/tex (atau tandai superseded).
- [ ] Hapus/ignore file playlist nyasar; commit pekerjaan yang tertunda.

### 2026-11-14 · Sesi 5 — Buat `AGENTS.md` (panduan agen + status)

**Konteks:** user minta file "agents md" untuk melacak progres/konteks.

**Keputusan:** buat `AGENTS.md` di root sebagai **titik masuk agen** (konteks, aturan kerja, invarian angka, keputusan teknologi, peta file, perintah verifikasi, open items). Peran dibagi: `AGENTS.md` = instruksi & status ringkas; `PROGRESS.md` = log kronologis.

**File dibuat:** `AGENTS.md`.

**Isi kunci yang dikunci di sana:** angka resmi 5 segmen (CR 0,0104; A3 0,6445 dst.), `perluasan`/12 desa = simulasi, larangan kutip `99-arsip`, keputusan stack (Next.js + TS + Tailwind + Vercel + Supabase nanti; mockup via kode; SVG bukan Three.js), dan 6 open items.

**Verifikasi:** file terbaca sebagai instruksi sesi (system-reminder) — path & isi valid.

**Open items:** sama seperti Daftar di `AGENTS.md` §9 (mockup, dokumentasi SE, migrasi Next.js, compile .tex, commit).

### 2026-11-13 · Sesi 4 — Engine data-driven (jumlah segmen bukan hardcode)

**Konteks:** user menanyakan "kenapa hanya 5 segmen?". Dijawab: 5 = pilihan proposal (representatif), bukan batasan model. User minta rekomendasi → dipilih skema **"5 resmi + engine data-driven"**.

**Implementasi (`05-aplikasi/index.html`):**
- Data diubah jadi `DATASETS`: **`resmi`** (5 segmen, angka identik proposal) dan **`perluasan`** (12 desa, SIMULASI).
- Fungsi `loadDataset()` + pemilih dataset di toolbar; KPI "Alternatif Segmen" kini dinamis; tombol reset menyetel ulang dataset aktif.
- `renderMap`: tata letak otomatis untuk dataset tanpa posisi tetap; label mengecil bila segmen banyak.
- Angka resmi 5 segmen **tidak berubah** (diverifikasi: 0,6445 dst masih muncul; test lulus).

**Sinkronisasi dokumen:**
- Paper `06-paper-hasil` (.md & .tex): bagian Arsitektur Perangkat Lunak & Keterbatasan diperbarui (engine data-driven; skenario perluasan 12 segmen sebagai demo skalabilitas, hasil tetap 5 segmen).
- `05-aplikasi/README.md` & `08-docs/data-dan-sumber.md` diperbarui.

**Verifikasi:** JS OK; shim render kedua dataset tanpa error; headless Chromium default = angka lama; `node 05-aplikasi/test-algoritma.mjs` **semua PASS**.

**Open items:**
- [ ] Mockup aplikasi (wireframe → PNG).
- [ ] Commit semua.
- [ ] (Nanti) port ke Next.js: engine tetap data-driven.

### 2026-11-13 · Sesi 3 — Pencarian ulang data CCTV + dokumen data & sumber

**Konteks masuk:** User minta konfirmasi ulang "benarkah tidak ada data CCTV?"; jika tidak ada, lanjut dummy.

**Hasil pencarian ulang: TERNyata ADA data CCTV riil** (level kabupaten & kampus):
- **ATCS Dishub Kab. Sumedang: 64 kamera (23 PTZ + 41 Fix)** — Sulastri dkk. 2024, JRPA Unsap (akademik, bisa disitasi).
- Platform resmi CCTV lalu lintas Sumedang: **43 CCTV** streaming (lebaran.sumedangkab.go.id/cctv).
- ATCS dipasang di **15 titik** kawasan perkotaan (Bupati).
- **Kamera ETLE di depan Unpad Jatinangor** (Polres Sumedang) — CCTV riil spesifik Jatinangor (level koridor).
- **Smart Pole Sumedang** (pertama di Indonesia): CCTV + drone → Command Center + 112.
- **CCTV kampus Unpad Jatinangor: 420 unit** + platform cctv.unpad.net.

**Yang tetap TIDAK ada:** data CCTV **permukiman per-desa/gang** Jatinangor → pakai **dummy** untuk matriks per-segmen.

**File dibuat:** `08-docs/data-dan-sumber.md` — konsolidasi: metode pencarian · data riil (demografi, kriminalitas, kos, PJU) · **data CCTV riil** · **dataset CCTV dummy per segmen** · peta ke C1–C9 · gap · 15 sumber.

**Catatan:** `08-docs/data-dan-sumber.md` adalah versi lengkap/kanonik; `05-aplikasi/data-lapangan-riil.md` diberi pointer ke sana.

**Open items:**
- [ ] Mockup aplikasi (wireframe → PNG) — objektif user berikutnya.
- [ ] (Opsional) Perluas dataset dummy CCTV ke 12 desa.
- [ ] Commit `08-docs/`, `05-aplikasi/`, `06-paper-hasil/`, `PROGRESS.md`.

### 2026-11-12 · Sesi 2b — Data riil & visualisasi peta prioritas

**Konteks masuk:** User menanyakan (a) data riil apa saja yang sudah didapat, dan (b) apakah website bisa divisualisasikan, mis. dengan Three.js.

**Jawaban data riil** (rekap; detail di `05-aplikasi/data-lapangan-riil.md`): demografi 12 desa (total 91.469 jiwa), kriminalitas Jatinangor 11→155 (2022→2023), kos Hegarmanah 4.250 kamar, bukti PJU Cileles minim. **Yang BUKAN riil:** seluruh isi matriks per-gang A1–A5 (C1–C8), C9, dan biaya RAB (estimasi); plus tidak ada data CCTV eksisting/POI/coverage.

**Keputusan visualisasi:** Three.js dinilai kurang tepat (berat ~600KB, butuh internet/CDN, memutus sifat 1-file-offline, dan 3D tak menambah nilai keputusan). User memilih **peta skematik 2D offline (SVG)**.

**Implementasi:**
- `05-aplikasi/index.html`: tambah modul **peta prioritas skematik** (SVG) — 5 segmen sebagai titik, posisi relatif koridor jalan, warna & ukuran ∝ CCᵢ, label = peringkat + fase. Kartu baru jadi section 5 (alokasi → 6, sensitivitas → 7). Ikut memperbaiki bug yang tak sengaja (baris `let h` di `renderPhases`).
- `06-paper-hasil/img/peta-prioritas.png` (800×440) — hasil render SVG peta untuk paper.
- Paper `draft-paper-hasil.md` & `.tex`: tambah **Gambar 3** (peta), modul peta di daftar modul, dan penyesuaian kalimat "ke depan". Label subseksi md dirapikan kembali ke urutan A–G.

**Verifikasi:** JS OK; peta ter-render (5 circle, 20 label); `node 05-aplikasi/test-algoritma.mjs` **semua PASS**; `.tex` braces 427/427, environment seimbang, 3 gambar.

**Open items:**
- [ ] Commit `05-aplikasi/` + `06-paper-hasil/` + `PROGRESS.md`.
- [ ] Compile `.tex` di Overleaf; cek posisi Gambar 1–3 tidak tumpang tindih.
- [ ] Opsional: peta interaktif (Leaflet) bila koordinat GPS lapangan tersedia.

### 2026-11-12 · Sesi 2 — Tugas baru: Aplikasi DSS + Paper Hasil IEEE

**Konteks masuk:** User menyatakan `dss_revisi.md` adalah versi final yang sudah dikumpulkan ke dosen. Ada tugas baru: kembangkan **aplikasi** dari proposal tersebut, lalu tulis **paper hasil format IEEE**. Data boleh dummy bila data lapangan tak tersedia, tetapi user minta **dicari data lapangan riil dulu**.

**Keputusan (dikonfirmasi user via tanya-jawab):**
1. Bentuk: **web app 1 file** (HTML+CSS+JS, offline, tanpa instalasi).
2. Dataset: pakai **5 alternatif A1–A5** yang sudah ada.
3. Angka acuan: **ikuti `dss_revisi.md`** (matriks AHP datar 8×8, CR 0,0104, PRISMA 582→416→121→12).
4. Strategi dataset: **hybrid** — anchor riil level desa + estimasi terdokumentasi per-gang.

**Data lapangan riil yang ditemukan** (detail + URL di `05-aplikasi/data-lapangan-riil.md`):
- Populasi 12 desa, total 91.469 (E-Office Desa Sumedang, SAKIP/Desa Cantik). Cipacing 15.096; Hegarmanah 9.712; Sayang 8.474; Cikeruh 7.848; Cileles 6.331.
- Kriminalitas Jatinangor: **11 (2022) → 155 (2023)** (Kapolres Sumedang); Sumedang 955→436 (2023→2024).
- Kos: **4.250 kamar sewa** di Desa Hegarmanah (profil desa 2014).
- PJU: Jalan Narongtong–Cileles minim PJU (KAPOL.ID 2021); opini minim penerangan Jatinangor (SumedangTandang 2023).
- **Gap:** data per-gang (8 kriteria) tidak ada publik; CCTV eksisting tak ada data resmi; volume lalu lintas ada di paper tapi PDF terkunci.

**Verifikasi kunci:** matriks AHP datar 8×8 + X dari proposal **mereproduksi `dss_revisi.md` persis** — λmax 8,1031; CI 0,0147; CR 0,0104; bobot C1 23,95%, C2/C3 14,29%; CC A3 0,6445 > A1 0,5774 > A4 0,4995 > A2 0,4638 > A5 0,1820; fase {A3,A1}/{A4,A2}/{A5}.
- Sensitivitas ±20% (16 run): **2/16** rank reversal (C1 −20%, C2 +20%; tukar A2↔A4). A3 & A1 stabil di semua skenario.
  (Catatan: naskah `dss_revisi.md` mengklaim "tidak terjadi rank reversal" — itu benar hanya untuk peringkat teratas; versi aplikasi/paper ini menyatakan 2/16 secara eksplisit.)

**File dibuat:**
- `05-aplikasi/data-lapangan-riil.md` — inventaris data riil + sumber + gap.
- `05-aplikasi/data/alternatif-kriteria.csv` — matriks 5×(C1–C8, C9, biaya) + label sumber.
- `05-aplikasi/data/bobot-ahp.csv` — matriks perbandingan berpasangan AHP.
- `05-aplikasi/index.html` — aplikasi (matriks editable, AHP+CR, TOPSIS, alokasi fase, sensitivitas, ekspor CSV).
- `05-aplikasi/test-algoritma.mjs` — self-check (node) → **semua PASS**.
- `05-aplikasi/README.md` — cara pakai.
- `06-paper-hasil/draft-paper-hasil.md` dan `.tex` — paper hasil IEEE (8 tabel, 2 gambar, 21 ref).
- `06-paper-hasil/img/aplikasi-screenshot.png` (1200×980) dan `img/arsitektur.png`.

**Verifikasi aplikasi:** dijalankan headless Chromium → render tanpa error; tabel terisi; angka tampil (0,6445 dst). Diperbaiki 1 bug JS (`c is not defined` di renderTopsis) dan 1 bug logika penghitung rank reversal.

**Open items (Sesi 2):**
- [ ] Commit `05-aplikasi/` + `06-paper-hasil/` (belum masuk git).
- [ ] Compile `06-paper-hasil/draft-paper-hasil.tex` di Overleaf (2×), cek jumlah halaman.
- [ ] Ganti dataset hybrid → observasi lapangan bila memungkinkan (gang A1–A5: counting malam, survei PJU, GPS CCTV, RAB).
- [ ] Jaga `.md` ↔ `.tex` tetap sinkron saat revisi.
- [ ] Keputusan user (dulu): deklarasi Gen-AI DIHAPUS dari naskah — berlaku juga untuk paper hasil?

### 2026-11-10 · Sesi 1 — Pelajari codebase/repo DSS

**Temuan utama:**
- Repo ini **bukan codebase software**, melainkan repo proyek riset: paper *scoping review* PRISMA-ScR (UTS DSS). Isi: brief, protokol, data CSV, sintesis, naskah paper (.md/.tex). Satu script: `03-sintesis/pilot_ahp_topsis.py`.
- `CONTEXT.md` (dibuat 5 Okt) **basi** — ada putaran revisi 17 Okt yang belum tercatat.
- Working tree punya **banyak perubahan belum di-commit** (revisi putaran 2): PRISMA berubah dari 582→416→121→12 menjadi 582→401→181→121→12; AHP berubah dari matriks datar 8×8 menjadi hierarki 3 kluster (CR 0). File `.drawio` baru untracked.
- `tugas.txt` & `screening-log-140.csv` perubahan = normalisasi line-ending saja.
- Sisa placeholder `[FULLTEXT-VERIFY]` di `03-sintesis/tahap-2-*`. Deklarasi Gen-AI dihapus dari `04-paper/draft-paper.*`.
- Folder `dss_revisi_markdown/` (untracked) = konversi markdown dari PDF `dss revisi.pdf`; memakai **angka versi lama** (AHP datar 8×8, PRISMA 416) — inilah yang kemudian dikonfirmasi user sebagai naskah final yang dikumpulkan.

**Belum dikerjakan dari Sesi 1 (opsional, masih terbuka):**
- [ ] Perbarui `CONTEXT.md`/`README.md` file map untuk mencerminkan struktur terbaru.
- [ ] Putuskan status deklarasi Gen-AI.

---

## Cara update file ini
1. Tambah entri baru **di atas** entri sebelumnya (paling atas = terbaru).
2. Format judul: `### YYYY-MM-DD · Sesi N — <ringkas>`.
3. Wajib ada: konteks masuk · keputusan · file yang dibuat/diubah · verifikasi · open items (format `- [ ]`).
4. Perbarui juga tabel "Status ringkas" di atas bila ada perubahan status.
