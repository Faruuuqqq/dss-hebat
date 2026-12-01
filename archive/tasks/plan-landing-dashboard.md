# Rencana implementasi navigasi, Beranda, dan Dashboard SiPrioCCTV

**Status** Diimplementasikan di checkout lokal pada 27 November 2026. Build produksi, uji peramban, dan audit axe lulus. Pengumuman pilihan diperiksa pada pohon aksesibilitas Chromium. Uji audio pembaca layar masih terbuka.

SiPrioCCTV memiliki dua kebutuhan. Beranda membantu dosen, kelompok, atau pengunjung baru memahami cara kerja simulasi. Dashboard membantu pengguna yang sudah masuk melihat titik mana yang diprioritaskan, apa alasannya, dan berapa biaya pada fase awal. Gunakan ArtCraft Light di kedua layar, dengan ruang lebih banyak untuk merek di Beranda dan untuk data di Dashboard.

## 1. Kondisi awal

- `07-webapp/app/page.tsx:73` · Beranda sudah tersedia di `/` dengan wordmark, orbit, penjelasan metode, dan tombol ke Dashboard. Perkuat alur yang ada melalui contoh hasil dan status data yang jelas.
- `07-webapp/components/SiteHeader.tsx:9` · Navbar global memuat tujuh tujuan. Di lebar 1024 px, seluruh tujuan masuk menu. Di desktop, beberapa label navigasi berukuran 10 px.
- `07-webapp/components/SiteHeader.tsx:217` · Menu ponsel memiliki overlay dan dukungan Escape. Saat beralih ke panel modal, tambahkan pengelolaan fokus awal dan pemulihan fokus, serta cegah interaksi ke konten belakang.
- `07-webapp/app/dashboard/page.tsx:88` · Wordmark, orbit, dan metadata mengisi bagian awal layar kerja. Pada build yang diperiksa, kanvas peta mulai sekitar 834 px pada viewport 1440 × 900, dan 1147 px pada 390 × 844.
- `07-webapp/app/dashboard/page.tsx:256` · Baris peringkat saat ini memilih segmen sekaligus melompat ke alasan. Pisahkan aksi memilih segmen dan tautan membuka rincian sehingga pengguna bisa membandingkan beberapa titik tanpa kehilangan posisi.
- `07-webapp/components/map/PriorityMapGIS.tsx:400` dan `PriorityMap2D.tsx:105` · Penanda GIS menonaktifkan fokus keyboard dan titik SVG mengandalkan klik. Tambahkan akses keyboard yang memperbarui pilihan yang sama. Render nama segmen yang berasal dari skenario sebagai teks saat membuat popup Leaflet.

## 2. Arsitektur informasi

| Jalur | Nama di UI | Isi dan posisi |
|---|---|---|
| `/` | Beranda | Logo SiPrioCCTV mengarah ke sini. Tombol **Buka Dashboard** menjadi pintu masuk ke simulasi. |
| `/dashboard` | Dashboard | Ringkasan keputusan, peta, peringkat, dan alasan. |
| `/kriteria` | Data Kriteria | Matriks C1–C8, C9, RAB, bukti, dan edit skenario. |
| `/ahp` | Pembobotan | Bobot, mode AHP, dan konsistensi. |
| `/hasil` | Hasil | Tujuan global ke halaman **Prioritas & Anggaran**. |
| `/perbandingan` | Bandingkan | Tautan lokal di area Hasil, dengan URL yang sekarang. |
| `/sensitivitas` | Sensitivitas | Tautan lokal di area Hasil, dengan URL yang sekarang. |

- **Desktop dan tablet.** Tampilkan empat tujuan global pada satu bar saat ruang cukup. Mulai verifikasi di 1024 px. Logo di kiri, tujuan utama di bagian tengah, dan kontrol preset/skenario pada baris konteks layar kerja. Ringkas label sebelum mempertimbangkan breakpoint tambahan.
- **Ponsel.** Tampilkan logo dan tombol **Menu navigasi**. Saat menu dibuka, fokus berpindah ke kontrol pertama di dalam panel. Escape atau tombol Tutup mengembalikan fokus ke pemicu. Saat memilih rute, menu ditutup dan pengguna bisa melanjutkan ke konten halaman tujuan. Gunakan area sentuh minimal 44 × 44 px, ruang aman perangkat, dan `overscroll-behavior: contain` di panel.
- **Navigasi Hasil.** Buat satu komponen bersama berisi tiga tautan rute. Secara visual tampil seperti tab, dengan semantik `nav`, `Link`, dan `aria-current="page"` pada subhalaman aktif. Di navbar, label **Hasil** tetap terlihat aktif di ketiga rute, sementara `aria-current="page"` menandai tautan yang benar-benar mewakili halaman saat ini.
- **Kontrol skenario.** Tampilkan preset dan status skenario di tempat yang sama pada layar kerja. Tempatkan impor, ekspor, dan penghapusan di area **Kelola skenario** di Dashboard. Pertahankan konfirmasi untuk reset, penggantian, dan penghapusan data. Label **Admin/Pakar** berada di kontrol demo sekunder agar fungsinya jelas.

## 3. Rancangan Beranda

Beranda menjawab satu pertanyaan. **Apa keputusan yang bisa saya coba dan dari mana hasilnya berasal?**

| Urutan | Isi yang disarankan | Perilaku |
|---|---|---|
| Pembuka | Judul **“Prioritas CCTV untuk Jatinangor”**. Kalimat pendamping **“Bandingkan titik, lihat alasan peringkat, dan susun pemasangan sesuai plafon.”** Sertakan label **Simulasi akademik**. | Wordmark dan orbit tetap memberi identitas. **Buka Dashboard** mengarah ke `/dashboard`. **Lihat cara kerja** mengarah ke `#metode`. |
| Contoh keputusan | Satu cuplikan **Simulasi Naskah UTS**. Fase 1 memuat A3 dan A1, dengan Rp14 jt dari plafon Rp15 jt per fase. Tampilkan nama segmen, peringkat, dan biaya yang relevan dengan cuplikan. | Tampilkan pratinjau HTML ringan dari satu preset yang disebut dengan jelas. Jika menampilkan peta, gunakan cuplikan skematik dengan keterangan. CTA tetap membuka Dashboard sesuai preset atau skenario pengguna. |
| Cara kerja | Tiga langkah yang terbaca cepat. **Tentukan bobot (AHP)** → **Urutkan urgensi (TOPSIS)** → **Susun fase (C9 dan biaya)**. | Tautan lanjutan ke Pembobotan. Gunakan C9 dan biaya untuk menjelaskan alokasi. |
| Sumber dan batas data | Jelaskan nilai per segmen sebagai **[SIMULASI]**, status RAB, peran referensi peta, dan bahwa hasil perhitungan acuan telah diuji. | Tautkan **Periksa Data Kriteria**. Bedakan verifikasi perhitungan dari validasi lapangan lewat judul dan kalimat yang spesifik. |
| Penutup | Satu ajakan untuk membuka Dashboard, diikuti informasi proyek akademik. | Pertahankan URL anchor lama yang dipakai dokumentasi, misalnya `#metode` dan `#bukti`. |

**Arah visual.** Gunakan kertas hangat, tinta, hairline, sudut siku, dan tipografi yang sudah ditetapkan ArtCraft Light. Orbit bersifat dekoratif dan tersembunyi untuk pembaca layar. Tampilkan satu contoh konkret dengan cukup ruang membaca. Pakai label fungsional minimal 12 px sebagai target desain, tanpa huruf kapital kecil yang menyulitkan pemindaian. Beranda tetap berupa halaman statis dengan metadata yang ada. Pratinjau mengambil contoh dari data acuan proyek dan menjaga bundle peta interaktif untuk layar kerja.

## 4. Rancangan Dashboard

Dashboard menjawab satu pertanyaan. **Segmen mana yang masuk Fase 1 pada plafon aktif, dan apa alasan pilihan itu?**

```text
DESKTOP
SiPrioCCTV    Dashboard | Data Kriteria | Pembobotan | Hasil
Prioritas CCTV Jatinangor                 Preset / Skenario Saya
[SIMULASI] Fase 1 · A3 dan A1 · Rp14 jt / Rp15 jt    Buka Anggaran
┌─────────────────────────────────┬────────────────────────────┐
│ Peta prioritas                  │ Peringkat urgensi          │
│ Urgensi · Kelayakan · Gap CCTV  │ #1 A3 · CC · Fase 1         │
│                                 │ #2 A1 · CC · Fase 1         │
│                                 │ Titik terpilih dan alasan  │
│                                 │ singkat · Lihat kriteria   │
└─────────────────────────────────┴────────────────────────────┘
Rincian alasan dan pembanding · Rencana fase · Kelola skenario
```

```text
PONSEL
SiPrioCCTV                                      Menu
Prioritas CCTV Jatinangor
[SIMULASI] Fase 1 · A3 dan A1 · Rp14 jt / Rp15 jt
Peta | Peringkat
Panel aktif
Titik terpilih · alasan singkat · Lihat kriteria
Rencana fase · Kelola skenario
```

- Ambil daftar Fase 1, subtotal, plafon, dan alasan pengecualian dari `result.allocation`, serta skor dan urutan dari `result.topsis`. Angka pada wireframe memakai contoh default. Saat tidak ada alokasi Fase 1, tampilkan **“Belum ada segmen untuk Fase 1”** dengan tautan **Tinjau alokasi**. Bedakan urgensi tertinggi dari segmen yang siap dipasang.
- Tampilkan `[SIMULASI]` di dekat hasil untuk preset dan skenario yang memakai data simulasi. Pada **Skenario Saya**, tunjukkan preset asal dan pertahankan status asal data. Lokasi A6–A15 yang masih berupa usulan survei tetap mengikuti rancangan data tersendiri.
- Pertahankan peta sebagai panel utama dan tampilkan tab **Peta** secara bawaan di ponsel. Tampilkan pilihan mode data yang penting di permukaan dan ringkas pengaturan peta dasar serta overlay dalam satu kelompok kontrol. Pertahankan fallback 2D, atribusi peta, dan jalur manual untuk koordinat. Letakkan tambah titik dekat peta atau kelola skenario. Tautkan angka konsistensi AHP ke Pembobotan agar informasi teknis tetap mudah ditemukan.
- Lepas indeks bab di margin dan penggaris dekoratif pada Dashboard. Pakai tautan di dekat ringkasan atau panel yang memerlukannya, seperti **Buka Anggaran** dan **Lihat kriteria**.
- Pada 1440 × 900, targetkan ringkasan keputusan, bagian peta yang dapat digunakan, dan tiga baris pertama peringkat terlihat tanpa gulir. Pada 390 × 844, targetkan ringkasan dan kontrol **Peta / Peringkat** terlihat bersama awal panel aktif. Informasi inti tetap terbaca pada lebar sempit dan saat zoom 200%.

## 5. Interaksi peta, peringkat, dan alasan

| Tindakan | Umpan balik dan aturan |
|---|---|
| Klik atau aktifkan penanda kandidat | Gunakan `selectedAltId` bersama sebagai sumber pilihan. Sorot penanda dan baris yang sama, lalu perbarui ringkasan alasan. Tambahkan label **Terpilih** atau garis yang terlihat selain perubahan warna. |
| Pilih baris peringkat | Gunakan tombol bernama dengan ID dan nama lengkap segmen. Sorot penanda, pusatkan peta jika titik di luar viewport, dan pertahankan tingkat zoom. Pemilihan berulang pada titik yang sama tidak mereset peta. |
| Buka rincian | Tautan **Lihat kriteria** menuju `#alasan-prioritas`. Pindahkan fokus pada navigasi eksplisit ke judul rincian dan beri jarak dari header lengket. Pemilihan biasa memperbarui ringkasan di tempat tanpa memindahkan fokus atau menggulir halaman. |
| Ganti panel ponsel | Gunakan tab **Peta** dan **Peringkat** dengan pasangan `tablist`, `tab`, dan `tabpanel`. Tombol panah memindahkan fokus. Enter atau Spasi membuka tab yang difokuskan. Pertahankan pilihan titik dan posisi peta saat tab dipakai kembali. |
| Ubah mode data atau tampilan peta | Pilihan segmen, peringkat, dan alasan tetap sinkron. GIS menghitung ulang ukuran setelah panel kembali terlihat. Tampilan 2D menawarkan pilihan titik yang setara dengan keyboard. |
| Tambah titik dari peta | Mode pilih koordinat membuka panel Peta di ponsel. Tampilkan instruksi dan aksi batal. Pemilihan koordinat mengisi form. Jalur dengan input koordinat manual tetap tersedia. |
| Buka tautan atau hapus titik | Dukungan tautan `/dashboard?segmen=A3&panel=peringkat`. Validasi nilai setelah skenario dipulihkan. Jika ID hilang, gunakan pilihan yang sah atau kandidat berperingkat tertinggi. Perbarui query untuk pilihan eksplisit tanpa mencatat setiap klik sebagai entri history baru. Back/Forward antarrute tetap wajar. |

Rincian alasan menampilkan skor CC, fase atau alasan tidak dialokasikan, dan pembanding yang sudah dimodelkan oleh `SegmentDecision`. Sebut selisih kriteria terbobot sebagai perbandingan antara dua segmen. Nama, peringkat, dan status ringkas berasal dari dataset serta hasil aktif yang sama. Batasi pengumuman pembaca layar pada perubahan pilihan yang dilakukan pengguna. Beri nama pada penanda interaktif. Pertahankan akses setara melalui daftar, termasuk saat layer peta gagal dimuat.

## 6. Urutan implementasi dan kriteria penerimaan

Setiap langkah berakhir dengan satu alur pengguna yang bisa diuji. Jalankan langkah 1 dan 2 lebih dulu. Lanjutkan ke langkah 4 dan 5 berurutan karena keduanya berbagi perilaku pemilihan segmen.

### 1. Ringkas navbar dan menu ponsel · Diimplementasikan

- [x] **Hasil** Empat tujuan global dan logo ke Beranda. Pada 1024 px menu muat tanpa teks terpotong. Di ponsel seluruh tujuan bisa diakses dengan keyboard dan sentuhan.
- [x] **Verifikasi** Uji navigasi pada 1440, 1024, 768, dan 390 px. Cek fokus awal, Tab, Shift+Tab, Escape, kembali fokus, dan status tautan aktif.
- **Dependensi** Awal. **Berkas** `components/SiteHeader.tsx`, `app/globals.css`, `scripts/ui-check.mjs`.

### 2. Tambahkan navigasi lokal area Hasil · Diimplementasikan

- [x] **Hasil** Tiga layar Hasil memiliki navigasi yang sama. Ketiga URL lama dapat dibuka langsung, dan tautan dari Dashboard menuju hasil atau alasan yang sesuai.
- [x] **Verifikasi** Buka masing-masing URL langsung, pindah subhalaman, gunakan Back/Forward, dan pastikan skenario serta plafon aktif bertahan.
- **Dependensi** Langkah 1. **Berkas** `components/ResultsNav.tsx` (baru), tiga halaman hasil, `scripts/ui-workflow.mjs`.

**Checkpoint navigasi** Jalankan `npm run build` dan `npm run test:ui` pada build tersebut. Verifikasi semua rute lama dengan buka langsung.

### 3. Perkuat Beranda dengan demo yang bisa ditelusuri · Diimplementasikan

- [x] **Hasil** Pengunjung memahami fungsi, status simulasi, contoh keputusan, dan aksi membuka Dashboard dari layar pertama. Cuplikan menyebut preset sumber. Konten metode dan sumber dapat ditemukan dari tautannya.
- [x] **Verifikasi** Cek CTA, anchor, dan ketepatan contoh dengan preset yang dipakai. Uji 1440 dan 390 px, serta pastikan Beranda tidak memuat tile OSM saat dibuka.
- **Dependensi** Kontrak rute langkah 1. **Berkas** `app/page.tsx`, `components/OrbitDiagram.tsx` bila perlu, `scripts/ui-check.mjs`.

### 4. Pindahkan keputusan aktif ke bagian awal Dashboard · Diimplementasikan

- [x] **Hasil** Judul, status data, Fase 1, dan plafon terlihat sebelum peta. Nama segmen panjang membungkus. Skenario tanpa alokasi punya status jelas. Penempatan baru tetap menyediakan tombol tambah titik dan kelola skenario.
- [x] **Verifikasi** Uji kedua preset, plafon Rp8 jt sesuai fixture regresi, skenario satu segmen, dan skenario tanpa Fase 1. Ambil screenshot 1440 × 900 dan 390 × 844.
- **Dependensi** Langkah 1–2. **Berkas** `app/dashboard/page.tsx`, `app/globals.css`, `scripts/ui-workflow.mjs`.

### 5. Sinkronkan penanda, peringkat, dan alasan · Diimplementasikan

- [x] **Hasil** Penanda GIS/2D dan tombol peringkat memilih ID yang sama dengan tetikus, sentuhan, dan keyboard. Ringkasan alasan mengikuti pilihan. Rincian tetap bisa dibuka melalui tautan. Penanda atau baris terpilih dapat dikenali tanpa warna.
- [x] **Verifikasi** Pilih titik dari GIS, SVG, dan peringkat. Uji Enter/Spasi, fokus yang tidak lepas saat marker berubah, viewport saat pan/zoom, dan nama segmen dengan kutip. Pastikan titik referensi tidak mengubah peringkat.
- **Dependensi** Langkah 4. **Berkas** Dashboard, `PriorityMapGIS.tsx`, `PriorityMap2D.tsx`, `SegmentDecision.tsx`, `scripts/ui-workflow.mjs`.

### 6. Selesaikan tab ponsel dan tautan pilihan · Diimplementasikan

- [x] **Hasil** Panel aktif dan pilihan titik bisa direproduksi lewat URL. Ukuran peta benar setelah tab kembali tampil. Mode pilih koordinat tetap bekerja, termasuk setelah pengguna masuk lewat tautan langsung.
- [x] **Verifikasi** Uji Peta → Peringkat → Peta, ganti preset, hapus pilihan, reload URL dengan ID valid/tidak valid, blokir tile OSM, dan tambah titik lewat peta. Periksa fokus tab dan ukuran peta setelah panel dibuka.
- **Dependensi** Langkah 5. **Berkas** Dashboard, `PriorityMapPanel.tsx`, `PriorityMapGIS.tsx`, `scripts/ui-workflow.mjs`, `scripts/ui-scenario.mjs`.

**Checkpoint keputusan** Pastikan pengguna dapat membuka Beranda → Dashboard → memilih titik → melihat alasan → masuk Hasil. Uji juga alur yang sama pada ponsel dengan keyboard dan sentuhan.

### 7. Audit akhir dan perbarui panduan · Diimplementasikan

- [x] **Hasil** Navigasi, status simulasi, dan kontrol skenario terbaca di ukuran yang ditargetkan. Screenshot dokumentasi dan panduan menggambarkan alur terbaru.
- [ ] **Verifikasi** Jalankan daftar verifikasi akhir, cek manual dengan keyboard dan pembaca layar, lalu lakukan audit ulang `web-design-guidelines` pada berkas yang disentuh. Konfirmasi hasil paritas sebelum menutup pekerjaan.
- **Dependensi** Langkah 1–6. **Berkas** `07-webapp/README.md`, `08-docs/mockup/README.md`, tangkapan layar relevan, `PROGRESS.md`.

## 7. Definisi selesai

1. Build produksi serta perhitungan AHP–TOPSIS, C9, fase, dan sensitivitas tetap sesuai baseline kedua preset. Basis pembobotan dan isi dataset mengikuti naskah serta dokumentasi yang ada.
2. Jalankan `npm run verify` pada `07-webapp/`, dan `node 05-aplikasi/test-algoritma.mjs` dari root. Jalankan `test:ui`, `test:workflow`, `test:scenario`, `test:bugs`, `test:export`, dan `test:a11y` terhadap server hasil build.
3. Periksa 1440, 1024, 768, dan 390 px, serta zoom 200%. Uji keyboard, Escape, kembalinya fokus, target sentuh, mode reduced motion, fokus yang bebas dari header lengket, kontras, dan nama segmen panjang. Tinjau tampilan awal dan menu terbuka. Gunakan pembaca layar untuk memilih titik lewat peringkat dan mendengar pembaruan ringkas.
4. Hasil ekspor CSV/PDF, impor dan ekspor JSON, impor CSV, dan konfirmasi reset tetap bisa digunakan lewat alur yang terdokumentasi. Pastikan pilihan panel atau titik tidak ikut mengubah isi cadangan JSON.
5. Putuskan apakah masing-masing cek visual adalah kekurangan nyata pada hasil render. Pertahankan pilihan yang disengaja seperti hairline dan tipografi ArtCraft Light, dengan keterbacaan sebagai prioritas.

## 8. Risiko dan cara menanganinya

| Risiko | Penanganan |
|---|---|
| Pengunjung mengira cuplikan adalah kondisi lapangan | Tampilkan label [SIMULASI] dan nama preset dekat cuplikan serta ringkasan. Gunakan klaim yang bisa ditelusuri ke dataset atau hasil uji. |
| Menyembunyikan Bandingkan dan Sensitivitas mengurangi keterlihatan | Sediakan navigasi lokal yang konsisten di tiga layar Hasil. Tunjukkan tindakan relevan setelah pengguna melihat hasil. |
| Peta kehilangan ukuran, posisi, atau fokus setelah tab berubah | Pakai satu instance aktif, ukur ulang ukuran setelah panel terlihat, dan pertahankan viewport. Uji dengan marker, tab, fallback 2D, dan keyboard. |
| Skenario impor atau pilihan lama tidak cocok dengan titik aktif | Tunggu pemulihan skenario sebelum menerapkan query. Validasi ID dan gunakan fallback tanpa menulis ulang data. |
| Refaktor visual mengganggu tautan, angka, atau pekerjaan yang sedang berjalan | Pertahankan URL, skema data, dan API internal yang efektif. Lakukan perubahan bertahap dengan checkpoint uji, serta jaga perubahan yang sudah ada di checkout. |

**Rujukan** [Web Interface Guidelines](https://github.com/vercel-labs/web-interface-guidelines/blob/434b7f91364665f2f733b310ec54809bf8f37937/command.md) · [ArtCraft Light](plan-artcraft-light.md) · [Sumber data dan kandidat survei](../08-docs/data-dan-sumber.md) · [Data acuan Naskah UTS](../../07-webapp/data/naskah-uts.json) · [Audit UI sebelumnya](../../PROGRESS.md)
