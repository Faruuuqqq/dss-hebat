# Revisi UI/UX SiPrioCCTV — Bukti Implementasi Addendum

**Tanggal:** 1 Desember 2026
**Acuan:** `SIPRIOCCTV_UX_REVISION_ADDENDUM.md` (prioritas terbaru), dengan `SIPRIOCCTV_UX_AUDIT.md` sebagai konteks.
**Cakupan kode:** `07-webapp/` (Next.js 16, React 19, Leaflet).
**Status:** diimplementasikan dan diuji di build produksi lokal. **Belum di-push atau di-deploy** sesuai instruksi.

## Ringkasan per item

| ID | Perubahan | File utama |
|---|---|---|
| LP-01 | Landing 6 bagian, kalimat pembuka verbatim, metode bahasa umum tanpa matriks/rumus/skor, alur 4 langkah, catatan prototipe | `app/page.tsx` |
| LP-02 | Hero memakai aset ilustrasi lokal tim (`jatinangor-hero.jpg`, bukan foto lapangan), CTA tunggal **Buka Dashboard**, header landing hanya logo + CTA | `app/page.tsx`, `components/SiteHeader.tsx`, `public/images/jatinangor-hero.jpg` |
| DB-01 | Judul 26–40 px, peta map-first, grid 8/4, panel kanan Fase 1 lalu peringkat, workflow status dipindah setelah peta | `app/dashboard/page.tsx` |
| DB-02 | Lifecycle peta distabilkan, z-index pane Leaflet dipulihkan, status gagal tile jujur + **Coba lagi**, tidak auto-fallback 2D, guard koordinat | `components/map/PriorityMapGIS.tsx`, `app/globals.css` |
| DB-03 | Label **Tampilan peta**, opsi Urgensi/Kesiapan/Jarak CCTV, preferensi tersimpan, tombol **Pusatkan kembali** | `components/map/MapModeToggle.tsx`, `PriorityMapGIS.tsx`, `lib/store.tsx` |
| DB-04 | Ringkasan hanya lokasi Fase 1 asli (tanpa fallback 2 teratas), modal semua alternatif + fokus kembali | `app/dashboard/page.tsx` |
| DK-01 | Template dari parser aktual, panduan kolom/satuan/encoding, pratinjau error per baris, konfirmasi menimpa, batas 1 MB | `components/CriteriaCsvImport.tsx`, `lib/criteria-csv.ts` |
| PB-01 | Kolom **Peringkat** pada bobot TOPSIS, urut menurun, aturan seri terdokumentasi, C9 dikecualikan | `app/ahp/page.tsx` |
| PB-02 | Trace AHP memakai satu keluaran engine; rata-rata baris diberi label **aproksimasi**, eigenvector sebagai bobot final; trace datar 8×8 lengkap | `components/AhpMatrixTrace.tsx`, `app/ahp/page.tsx`, `lib/engine/{ahp,types}.ts` |
| HS-01 | Jejak TOPSIS 6 tahap (accordion), tabel 14 px/line-height 1.5, tabular numerals, kolom segmen sticky, scroll hanya di kontainer | `components/TopsisTraceDetails.tsx`, `app/hasil/page.tsx`, `globals.css` |
| HS-02 | Kartu per fase memuat total, plafon, sisa, daftar lokasi, peringatan bersyarat, kandidat tak teralokasi terpisah | `components/AllocationSummary.tsx` |
| HS-03 | Tabel bobot sensitivitas: awal, baru, selisih poin persentase, total 100% | `app/sensitivitas/page.tsx` |
| HS-04 | Disclosure **Mengapa peringkat berubah?** per alternatif dengan skor dan D⁺/D⁻ aktual | `app/sensitivitas/page.tsx` |
| HS-05 | **Buka Skenario Saya** di `/hasil` tanpa pindah dashboard, query `segmen` dipertahankan/disinkronkan | `app/hasil/page.tsx`, `components/workflow/ScenarioDialog.tsx` |

## Perbaikan prioritas P0

### DB-02 — basemap setelah memilih lokasi

Reproduksi di build produksi lokal dengan tile tersedia: 5 marker diklik dua putaran, pemilihan dari ranking, ganti layer, dan resize. Basemap tetap tampil, hanya ada satu `.leaflet-map-pane`, dan highlight selection benar. Gejala “basemap hilang” **tidak tereproduksi** pada kondisi jaringan normal, sehingga perbaikan diarahkan pada penyebab yang tersisa dan hardening:

1. Override global `.leaflet-pane { z-index: 10 !important }` dihapus. Override itu meratakan z-index tile/overlay/marker/popup dan membuat urutan pane bergantung pada urutan DOM, bukan kontrak Leaflet.
2. Instance peta tetap satu; selection hanya mengubah highlight, z-index marker, tooltip, dan viewport. Tile layer hanya dibuat ulang saat gaya basemap berubah atau pengguna menekan retry.
3. `invalidateSize` dipanggil setelah layout stabil (ResizeObserver dan setelah pick mode), bukan saat kontainer berukuran nol.
4. Kegagalan tile kini ditampilkan eksplisit: status “Peta dasar OSM gagal dimuat”, tombol **Coba lagi**, dan opsi peta skematik. Tidak ada peralihan otomatis ke 2D.
5. Koordinat `null`/non-finite dilewati, sehingga data tidak valid tidak membuat peta crash.

Uji kegagalan disengaja: seluruh request `tile.openstreetmap.org` di-abort di Chromium. Status gagal muncul, tombol retry tersedia, ranking tetap dapat memilih lokasi, dan tidak ada error JavaScript.

### PB-02 — konsistensi trace AHP

Akar masalah yang ditemukan: langkah “Normalisasi setiap kolom” menampilkan kolom berlabel **Rata-rata** yang isinya sebenarnya bobot eigenvector engine. Itu membuat pembaca mengira rata-rata baris adalah bobot final, padahal engine memakai *principal eigenvector*.

Perbaikan:

- Rata-rata baris matriks ternormalisasi dihitung terpisah dan diberi label **Rata-rata baris (aproksimasi)**.
- Bobot final, λmax, CI, RI, dan CR dibaca dari satu objek hasil `solveAhpMatrix` yang sama dengan yang dipakai TOPSIS.
- Preset datar 8×8 kini memiliki trace 4 langkah penuh, bukan hanya tabel matriks.
- Ditambahkan `CI` pada hasil hierarki (cluster dan lokal) agar trace tidak menghitung ulang dengan rumus berbeda.
- Selisih aproksimasi vs eigenvector ditampilkan; total bobot ditampilkan mendekati 1.

**Metode yang dipakai (tidak berubah dari paper):**

- Bobot lokal/global: principal eigenvector via power iteration, normalisasi jumlah = 1.
- λmax: rata-rata `(M·w)ᵢ / wᵢ`; CI = `(λmax − n)/(n−1)`; CR = `CI/RI(n)`; RI mengikuti n (1,41 untuk n=8); n=1 dan n=2 ditangani khusus.
- Preset hierarki: agregasi geomean G1–G3, bobot klaster × bobot lokal.
- Preset datar: matriks 8×8 langsung.
- Tidak ada angka paper yang diubah. `npm run parity` tetap lulus (C1 23,95%; λmax 8,1031; CR 0,0104; A3 0,6445).

### HS-05 — buka skenario tanpa pindah halaman

- `ScenarioDialog` memakai `router.replace(pathname + search)` ketika berada di `/hasil`, `/perbandingan`, atau `/sensitivitas`, sehingga panel/segmen yang masih valid tidak hilang.
- `/hasil` mendapat tombol **Buka Skenario Saya** yang membuka picker di tempat.
- Parameter `segmen` disinkronkan ke alternatif aktif setelah skenario diganti; jika tidak valid, diganti ke alternatif pertama yang ada.
- Draft yang belum dihitung tetap memakai `SurveyResultGate` (empty/stale state + CTA), bukan redirect otomatis.

## Pengujian

Dijalankan pada build produksi (`next start`) di `http://127.0.0.1:3111`, Chromium dari cache Playwright.

| Perintah | Hasil |
|---|---|
| `npm run verify` (eslint, scenario-check, parity, build) | LULUS; build 10 halaman statis |
| `npm run test:addendum` | **178 PASS, 0 FAIL** |
| `npm run test:bugs` | 16 PASS |
| `npm run test:export` | 17 PASS |
| `npm run test:a11y` | 14 pemindaian, 0 pelanggaran serius/kritis, 0 ringan |
| `npm run test:ui` | 33 PASS |
| `npm run test:workflow` (workflow-check + guided flow) | 5 unit PASS + seluruh guided flow PASS |
| `npm run test:scenario` (scenario-check) | 36 PASS |

Tambahan regresi di dalam `test:addendum`: selection peta berulang, konsistensi Fase 1 vs modal semua alternatif, anggaran tidak mengubah skor, template CSV round-trip, trace AHP hierarki dan datar, konsistensi lokal per klaster, panduan C9, impor CSV mode proyek, disclosure sensitivitas, pemilihan segmen saat ganti preset, serta skenario di `/hasil`.

## Tindak lanjut audit paralel (3 agent)

Audit read-only oleh tiga worker menemukan beberapa isu medium/low. Yang sudah diperbaiki di build final:

- **Tile basemap:** status gagal kini memakai penghitung `loaded/failed` per layer, bukan satu boolean, sehingga kegagalan sebagian tidak langsung dianggap sehat.
- **Scroll peta:** `scrollWheelZoom:false` dan `touch-action: pan-y` di mobile agar peta tidak mengunci scroll halaman.
- **Pin berdekatan:** offset pemisah dibatasi maksimum 84 px dan dijepit di dalam kanvas, sehingga tidak terdorong keluar peta.
- **Guard data:** `handleRecenter` memakai `Number.isFinite`; popup memakai fallback `c9`/`C7`/biaya jika nilai tidak lengkap. Tombol peta duplikat “Fokus titik terpilih” dihapus karena **Pusatkan kembali** menangani kasus yang sama.
- **ARIA tab dashboard:** diganti grup tombol `aria-pressed` tanpa `role=tab`/`aria-controls` yang menggantung; fokus dialog peringkat kembali ke tombol pembuka yang benar.
- **Sensitivitas:** chip Peringkat 1 membandingkan baseline (tidak selalu `chip-ok`); alasan “tidak ada peringkat berubah” memakai margin skor aktual; klaim sebab untuk posisi tetap dihapus; jumlah skenario tidak lagi hardcoded 16.
- **CSV:** pratinjau tidak lagi menulis “N baris siap diterapkan” ketika masih ada error; dikatakan 0 baris dapat diterapkan. Panduan kini memuat skala C9, dan impor juga tersedia di mode proyek.
- **CTA/desimal:** kapitalisasi **Buka Dashboard** diseragamkan; skor ringkas dan modal sama-sama 4 desimal; target sentuh chip peta 44 px.
- **Pilihan segmen:** `applyScenario`, `setDatasetId`, dan `returnToPreset` mempertahankan segmen aktif bila masih ada di preset baru; jika tidak, jatuh ke A3/alternatif pertama. Sebelumnya selalu kembali ke alternatif pertama.
- **AHP lokal:** bagian **Konsistensi lokal tiap klaster** menampilkan matriks, bobot, λmax, CI, dan CR lokal, plus trace per klaster. Pasangan lokal kini ikut dalam simulasi responden, sehingga CR lokal yang memblokir workflow bisa ditinjau.
- **Sensitivitas:** label kriteria diambil dari dataset (mis. naskah C3 = “Defisiensi PJU”), bukan daftar hardcoded. Pertukaran peringkat memakai uji perubahan tanda selisih, sehingga swap berdekatan (A2↔A4) terdeteksi. Skor CC seri diberi toleransi 10⁻⁹ dan dijelaskan sebagai seri, bukan peringkat bermakna.
- **Bobot hero:** `jatinangor-hero.jpg` dikompresi dari ~1,0 MB menjadi ~421 KB tanpa mengubah dimensi. Komponen `LandingAtlas` dan CSS atlas yang tidak terpakai dihapus.

Sisa low: pengujian pada perangkat fisik dan penggantian ilustrasi hero dengan foto lapangan berlisensi bila tersedia.

## Screenshot sebelum dan sesudah

Direktori: `docs/ux-addendum/screenshots/`.

- `before/` — 10 tangkapan desktop pra-revisi (1 Des 2026, 13.49) + 5 tangkapan mobile dari sesi 80 (13.34), sebelum perubahan addendum.
- `after/` — 22 tangkapan 1440 px dan 390 px dari build final, termasuk dashboard setelah memilih lokasi, modal peringkat, trace AHP, dan trace TOPSIS.

| Sebelum | Sesudah |
|---|---|
| `before/dashboard-desktop.png` | `after/dashboard-desktop.png` |
| `before/dashboard-pilih-lokasi-desktop.png` | `after/dashboard-pilih-lokasi-desktop.png` |
| `before/ahp-trace-desktop.png` | `after/ahp-trace-desktop.png` |
| `before/hasil-desktop.png` | `after/hasil-desktop.png` |
| `before/beranda-desktop.png` | `after/beranda-desktop.png` |
| `before/mobile-dashboard.png` | `after/dashboard-mobile.png` |
| `before/mobile-beranda.png` | `after/beranda-mobile.png` |

## Keterbatasan dan catatan

- Data per segmen tetap bersifat ilustratif/hibrida, bukan hasil survei lapangan. Status `[SIMULASI]` dipertahankan pada konteks skenario dan halaman hasil, tetapi tidak lagi di judul dashboard.
- Uji tile gagal memakai abort request di Chromium, bukan gangguan jaringan nyata pada provider OSM.
- Screenshot mobile adalah viewport Chromium (390 px), bukan perangkat fisik.
- Hero landing memakai ilustrasi aset lokal tim, bukan foto lapangan; caption menandainya secara eksplisit.
- Skrip lama `legacy-ui-workflow.mjs` dan `legacy-ui-scenario.mjs` menargetkan UI pra-addendum dan **tidak** menjadi acceptance aktif. Penggantinya: `ui-addendum.mjs`, `ui-guided-flow.mjs`, `workflow-check.mts`, dan `scenario-check.mts`.
- Belum ada commit/push/deploy pada sesi ini.
