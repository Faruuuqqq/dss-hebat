# SiPrioCCTV — UX audit & implementation brief for AI coding agent

**Tanggal:** 1 Desember 2026  
**Scope:** `Faruuuqqq/dss-hebat`, khususnya `07-webapp/` (Next.js App Router + TypeScript + Tailwind).  
**Deployment referensi:** https://siprio-cctv.vercel.app/  
**Goal:** Mengurangi kebingungan penggunaan dan menjadikan aplikasi DSS sebagai alur keputusan terpandu, bukan sekadar kumpulan layar analitik.  
**Status:** audit berbasis paper, halaman publik dan potongan source yang dapat diakses; implementasi di bawah adalah spesifikasi, bukan patch yang telah dipasang ke repository.

## 0. READ FIRST — instruksi eksekusi untuk agent

1. Baca `AGENTS.md`, entri teratas `PROGRESS.md`, `07-webapp/README.md`, design spec ArtCraft dan naskah kanonik di path aktual. Catat SHA HEAD (`git rev-parse HEAD`), branch, dirty working tree, root deployment, dan versi Node dari repo. Jangan membatalkan perubahan user.
2. Kerjakan **di dalam `07-webapp/`**, pertahankan engine, data, komponen dan arsitektur yang sudah berfungsi. Repo sudah mempunyai workflow tests; jangan membangun ulang proyek, menambahkan wizard paralel yang memiliki state sendiri, atau mengganti framework. Baca source aktual sebelum menerapkan starter code.
3. Jalankan baseline `npm ci` (jika dependencies belum tersedia), `npm run verify`, lalu suite browser dari README. Simpan tangkapan desktop/mobile dan error log sebelum mengubah UI. Jika test gagal, catat apakah kegagalan sudah ada sebelum perubahan.
4. Audit navigasi dan state melalui browser dengan **profil baru** dan dengan skenario tersimpan. Verifikasi dua preset, salin preset, skenario kosong, edit, restore, export/import, browser Back/Forward dan deep link. Jangan menganggap hasil crawler sebagai bukti bug runtime.
5. Implementasikan P0 dahulu. Selesaikan setiap milestone dengan test dan screenshot, update `PROGRESS.md` sesuai aturan repo, dan jangan deploy/push tanpa instruksi pemilik. Jangan mengubah angka paper untuk membuat test lulus.
6. Pakai bahasa Indonesia untuk UI dan dokumen. Pertahankan sistem visual ArtCraft Light (light-only) dan palet yang sudah ada sampai ada keputusan eksplisit untuk mengubah identitas visual. UX lebih penting dari gradient, animasi, dark mode, sidebar baru, atau penambahan fitur.
7. Output akhir agent: daftar file diubah, mapping finding → perubahan → test, screenshot sebelum/sesudah, hasil paritas dua preset, keterbatasan, dan PR/patch yang bisa direview. Jangan menyatakan PASS jika tidak menjalankan test.

## 1. Bukti, cakupan, dan keterbatasan audit

| ID | Sumber | Bagian yang diperiksa |
|---|---|---|
| P | `Kelompok1B_UTS_DSS.pdf` (8 halaman) | Seksi IV-A–E, Tabel VI–VII, Persamaan 1–8, Gambar 3, pilot numerik dan batasan |
| R1 | [README root](https://github.com/Faruuuqqq/dss-hebat) | Struktur proyek, angka referensi, daftar verifikasi |
| R2 | [AGENTS.md](https://github.com/Faruuuqqq/dss-hebat/blob/main/AGENTS.md) | Dua preset, policy C9, invarian, teknologi, aturan kerja |
| R3 | [PROGRESS.md](https://github.com/Faruuuqqq/dss-hebat/blob/main/PROGRESS.md) | Sesi 77 tanggal 1 Desember 2026 tentang atlas Beranda; status proyek |
| R4 | [Webapp README](https://github.com/Faruuuqqq/dss-hebat/blob/main/07-webapp/README.md) | Routes, test, struktur, penyimpanan dan deployment |
| R5 | [Dashboard source](https://github.com/Faruuuqqq/dss-hebat/blob/main/07-webapp/app/dashboard/page.tsx) | `useDSS`, pemilihan segmen, URL panel, form dan navigasi anggaran |
| R6 | [Engine source](https://github.com/Faruuuqqq/dss-hebat/blob/main/07-webapp/lib/engine.ts) | Potongan fungsi AHP, TOPSIS, sensitivitas, alokasi dan trace |
| R7 | [package.json](https://github.com/Faruuuqqq/dss-hebat/blob/main/07-webapp/package.json) | Identitas package dan konteks stack |
| W1 | [Beranda](https://siprio-cctv.vercel.app/) | Copy, CTA, contoh hasil, penjelasan 3 tahap |
| W2 | [Dashboard](https://siprio-cctv.vercel.app/dashboard) | Skenario, fase, peta, ranking, kontrol data |
| W3 | [Pembobotan](https://siprio-cctv.vercel.app/ahp) | Bobot, klaster, stakeholder, trace, slider |
| W4 | [Kriteria](https://siprio-cctv.vercel.app/kriteria), [Hasil](https://siprio-cctv.vercel.app/hasil) | HTML yang terbaca hanya shell navigasi/footer |

**Level bukti:** `OBS` = teks/source teramati; `DOC` = dokumentasi repo/paper, belum dijalankan; `HYP` = risiko/usability hypothesis yang harus direproduksi; `REQ` = rancangan perubahan, bukan klaim bug saat ini. Tidak ada skor Lighthouse, heatmap pengguna, atau hasil uji browser aktual baru. Tidak ada pengujian penetrasi. Git clone dari sandbox gagal karena resolusi host; beberapa direktori GitHub tidak bisa dibaca. Potongan source berhasil dibuka melalui GitHub web, tetapi seluruh checkout tidak tersedia. Source dan deployment bisa berbeda commit; jangan menggabungkan asumsi tentang keduanya. GitHub root README dan AGENTS juga memuat path/nama dataset dari fase yang berbeda; agent harus cek HEAD sebelum mengedit. Paper yang diunggah adalah proposal konseptual, bukan otomatis versi paper hasil terbaru.

## 2. Executive assessment

Masalah inti adalah **orientation, intent, continuity, dan comprehension**, bukan kekurangan fitur DSS. User belum tentu memahami apakah ia sedang membaca hasil contoh, menjalankan analisis sendiri, mengedit bobot, atau melakukan eksperimen anggaran. Navigasi berorientasi modul (`Dashboard`, `Data Kriteria`, `Pembobotan`, `Hasil`) cocok bagi orang yang sudah mengenal AHP–TOPSIS, tetapi tidak memberi panduan tentang tindakan berikutnya. Dashboard saat ini memberi hasil langsung, yang berguna untuk demo, tetapi juga menampung pembentukan skenario, peta, ranking, fase, dan pengelolaan dataset. Perpindahan dari melihat keputusan ke mengedit input perlu konteks yang eksplisit.

**North star:** pengguna pemula dapat menyelesaikan satu analisis dari data → bobot → hasil → rencana, tanpa harus tahu istilah AHP/TOPSIS sebelum mulai. Pengguna ahli tetap dapat membuka matriks, jejak perhitungan, dan eksperimen kapan pun. Tidak perlu login untuk prototipe akademik. Jangan memaksakan wizard kepada pengguna yang hanya ingin melihat contoh paper.

### Keep / change / do not build

| Keep | Change | Out of scope |
|---|---|---|
| AHP hierarki & datar, TOPSIS, OAT, fase | Orkestrasi guided flow, status tiap langkah | Engine MCDM baru, optimasi knapsack sebagai pengganti paper |
| Dua preset dan skenario sendiri | Nama preset dan pemisahan referensi vs draft | Auth, RBAC, migrasi database wajib |
| GIS/2D, link segmen, fallback | Sinkronisasi dan prioritas informasi | Live CCTV, tracking, facial recognition |
| Trace AHP/TOPSIS, CSV, JSON, tes | Progressive disclosure, terminologi, feedback | Dark mode wajib, desain ulang total, fitur PDF wajib |
| ArtCraft, palette, NumberCell | Layout, hierarki tombol, komponen workflow reusable | Rebrand generik, hardcode warna data baru |

## 3. Academic contract — jangan mengubah metodologi diam-diam

### 3.1 Traceability paper → UI

Paper (P, hal. 5–8) menetapkan empat lapisan: input data diskrit, preprocessing, decision engine, output. Peta memvisualisasikan keputusan; bukan mesin yang otomatis membuktikan coverage di lapangan. Jadikan empat lapisan sebagai dasar wizard.

| Paper | UI terpandu | Ketentuan |
|---|---|---|
| IV-A, Tabel VI | Pilih/tambah segmen | A1–A5 adalah alternatif representatif; data per segmen belum terverifikasi empiris |
| IV-B, Tabel VII | Isi dan validasi data | C1–C8 benefit terhadap urgensi; C9 dan RAB dipisahkan |
| IV-C, Eq. 1–2 | Tentukan bobot | AHP 3 kelompok stakeholder, agregasi geometrik, CR < 0,10 |
| IV-C, Eq. 3–7 | Peringkat urgensi | Normalisasi Euclidean, bobot, ideal max/min, jarak dan CC |
| IV-C, Eq. 8 | Rencana pemasangan | Ranking, C9, plafon tiap fase; CC/Cost alat bantu, bukan objective wajib |
| IV-C, OAT | Uji ketahanan | ±20% relatif, renormalisasi bobot proporsional, 16 eksperimen |
| IV-D dan Gambar 3 | Rangkuman metode | Jangan mengadopsi simulasi sensor real-time; bedakan konsep dari implementasi |

### 3.2 Definisi operasional (Tabel VII, hal. 6)

| Kode | Nama UI / unit | Helper text dan aturan |
|---|---|---|
| C1 | Riwayat kerawanan · kejadian/km/tahun | Jumlah insiden per km segmen per tahun; angka nonnegatif |
| C2 | Mobilitas malam · orang/jam | Rata-rata lalu lintas pejalan kaki/kendaraan pukul 18–24; nonnegatif |
| C3 | Kekurangan penerangan · skor 1–5 | Makin gelap makin mendesak; ordinal integer |
| C4 | Efisiensi cakupan · m²/titik | Estimasi area jalan yang terjangkau satu kamera; nonnegatif |
| C5 | Kepadatan indekos · kamar/km | Kamar indekos aktif per km panjang segmen; nonnegatif |
| C6 | Cabang persimpangan · cabang | Banyak cabang bertemu pada segmen; integer nonnegatif |
| C7 | Jarak CCTV terdekat · meter | Estimasi jarak titik tengah ke CCTV aktif; nonnegatif |
| C8 | Fasilitas rentan · unit POI | Jumlah POI rentan dalam radius 150 m; integer nonnegatif |
| C9 | Kesiapan teknis · skor 1–5 | Tiang, listrik, sinyal internet; bukan kriteria TOPSIS |
| RAB | Biaya pemasangan · Rp | Pastikan unit store (Rp vs juta) diverifikasi, konversi di satu boundary; nonnegatif, aturan biaya nol eksplisit |

Jangan membuat definisi rinci skor C3/C9 yang tidak ada di sumber. Jika instrumen survey repo memiliki rubrik, gunakan itu; jika belum, tandai rubrik sebagai perlu persetujuan kelompok. Jangan mengisi missing sebagai 0. Validasi koordinat apabila diisi, lokasi tanpa koordinat tetap bisa dihitung bila fitur existing mendukungnya. Hindari mengekspos lokasi kamera nyata atau rincian celah pengawasan dalam demo publik; gunakan data simulasi yang telah disetujui.

### 3.3 Dua preset harus dibedakan secara nyata

Paper UTS hal. 6–7 melaporkan hasil pilot berikut. AGENTS §2.1 membedakan model numerik kanonik datar dan preset hierarki untuk mockup. Jangan mencampur CC, CR, bobot, matriks, dan fase antar preset.

| | `naskah_uts` (nama aktual cek store) | `ilustratif` (default publik teramati) |
|---|---|---|
| Label usulan | Simulasi Naskah UTS — AHP datar | Simulasi Jatinangor — AHP hierarki |
| AHP | 8×8; CR 0,0104; λmax 8,1031; CI 0,0147 | 3 klaster × stakeholder; CR klaster agregat 0,0009 (bukan CR semua matriks) |
| Bobot utama | C1 23,95%; C2=C3 14,29% | C1 31,56%; C3 19,88%; C2 16,14% |
| Ranking | A3 0,6445 > A1 0,5774 > A4 0,4995 > A2 0,4638 > A5 0,1820 | A3 0,7674 > A1 0,5650 > A4 0,4287 > A2 0,4128 > A5 0,1397 |
| Alokasi acuan | F1 A3+A1 Rp14 jt; F2 A4+A2 Rp13 jt; F3 A5 (R1/R2) | F1 A3+A1 Rp14 jt; F2 A4+A2 Rp12,5 jt; F3 A5 Rp5,5 jt |
| Status data | Simulasi/pilot, bukan pengukuran lapangan | Simulasi/estimasi terdokumentasi, bukan validasi lapangan |

Angka di tabel untuk **regression fixtures**, bukan data yang harus ditulis di komponen. `resmi`/`perluasan` bisa merupakan key engine historis; gunakan daftar preset hidup dari store. Cek paritas di `scripts/parity.mts` dan source preset sebelum menentukan default. Usulan: tetap tampilkan preset ilustratif di Beranda sesuai desain yang sekarang; untuk CTA "Lihat hasil paper", pilih naskah_uts secara eksplisit. Pengguna dapat menyalin salah satunya menjadi skenario tanpa mengubah sumber preset.

### 3.4 Temuan akademik yang wajib dijelaskan (bukan diselesaikan dengan retcon)

- Narasi hierarki pada paper IV-C dan angka CR matriks 8×8 tidak selaras; AGENTS mendokumentasikan keputusan kanonik datar. Jelaskan perbedaan pada panel "Tentang model". Jangan memaksa 10 pertanyaan hierarki ketika mode naskah datar aktif; mode datar memiliki 28 pasangan per kelompok untuk 8 kriteria, mode hierarki memiliki 10 (3+1+3+3) per kelompok.
- Gambar 3 (hal. 8) memberi label AHP C1–C9, tetapi teks rinci IV-B/IV-C memakai C1–C8. Ikuti teks rinci/invarian repo, bukan label diagram.
- Paper hal. 7 menyebut tidak ada pembalikan ranking; README/AGENTS menyebut 2 dari 16 percobaan kanonik (C1 −20%, C2 +20%) dengan A3/A1 stabil. Tampilkan hasil engine aktual, dan pisahkan "peringkat teratas stabil" dari "seluruh ranking stabil". Agent verifikasi fixture dan dokumentasikan beda dengan paper; jangan mengedit paper tanpa persetujuan.
- Ambang C9 ≥3 adalah **kebijakan aplikasi**, bukan nilai dari paper. AGENTS mendokumentasikan modern webapp: C9 di bawah ambang tidak masuk fase 1, bisa masuk fase 2+ dengan peringatan kesiapan. Ada juga fungsi alokasi historis/strict yang mengecualikan kandidat tidak layak. Cek jalur aktif store → engine → result. Pertahankan policy tiap preset; label fase selanjutnya sebagai rencana bersyarat, bukan pemasangan disetujui. Jangan membuang A4 dari hasil paper untuk memperbaiki UX.
- CR rendah menunjukkan konsistensi penilaian, bukan keakuratan kondisi lapangan. Skor CC bukan persentase probabilitas kejahatan, bukan tingkat keamanan absolut, dan ranking tergantung dataset/bobot aktif. Biaya estimasi bukan penawaran resmi.

## 4. Detailed findings and backlog

Severity: P0 = menghambat perjalanan inti atau berisiko memberi keputusan salah; P1 = mempersulit pemahaman/akses; P2 = polish. Prioritas adalah usulan, bukan hasil user testing kuantitatif.

| ID | Bukti | Masalah & dampak | Perbaikan | P |
|---|---|---|---|---|
| UX-01 | W1: CTA menuju dashboard; W2: hasil langsung | Tujuan demo vs analisis sendiri tidak jelas | Dua CTA: lihat contoh / mulai analisis; demo bisa skip semua tahap | P0 |
| UX-02 | W1/W2/W3: navigasi berdasarkan metode | Tidak ada next action eksplisit pada teks yang terbaca; pemula harus menebak urutan | Stepper 4 langkah dan CTA kontekstual di setiap route; status berbasis state | P0 |
| UX-03 | W2: hasil, modal skenario, peta, ranking, impor dalam satu layar | Dashboard menjadi campuran editing dan output | Dashboard sebagai ringkasan/entry, data editing di langkah 1, analisis lanjutan di hasil | P0 |
| UX-04 | W2: "Salin preset" dan "Mulai dengan titik sendiri" | Belum cukup menjelaskan konsekuensi dan data apa yang diwarisi | Choice card + ringkasan sumber data, model, bobot dan anggaran; konfirmasi baru | P0 |
| UX-05 | R2 + W2/W3: dua preset/model | Hasil demo berbeda paper; user mengira rumus salah | Badge model + sumber + status data + link penjelasan di setiap halaman/ekspor | P0 |
| UX-06 | W3: bobot, matriks, trace, slider dalam satu layar | Pemula melihat kalkulasi sebelum tahu harus melakukan apa | Ringkasan + pilihan pakai bobot awal atau ubah; kuesioner sebagai mode lanjut | P0 |
| UX-07 | W3: "Pasangan 1 dari 3 · Klaster" | Progress satu matriks bukan progress keseluruhan stakeholder | Tampilkan kelompok, cluster, total pair, jumlah selesai/review, CR per matriks | P1 |
| UX-08 | W2: skor, peringkat, fase; A4 C9=2 tetap fase 2 | Urgensi dan kesiapan mudah dianggap satu hal | Kolom ranking, kesiapan, fase terpisah; label rencana bersyarat | P0 |
| UX-09 | W2: Coba anggaran lain ke perbandingan | Pengguna bisa pindah konteks sebelum menyelesaikan analisis | Tempatkan simulasi anggaran sebagai aksi langkah 4; hasil eksperimen tidak menimpa draft | P1 |
| UX-10 | W4: crawler hanya shell | Belum membuktikan bug; kemungkinan fallback/hydration tidak informatif | Uji reload, JS lambat, error, empty state; tampilkan skeleton dan recovery | P1 |
| UX-11 | R5: `useDSS`, URL `panel`/`segmen`, anchors | Navigasi baru berpotensi merusak Back/deep link/selected segment | Pertahankan URL lama; validasi id sesuai skenario; gunakan existing actions | P0 |
| UX-12 | R5: SegmentForm dan picker + SurveyWorkbench | Terdapat beberapa entry edit; risiko duplikasi aksi dan state | Satu pola editor reuse; tombol add di step 1, entry dari peta tetap jelas | P1 |
| UX-13 | R5: mobile tabs; docs tes a11y | Layout tab/peta bisa menyulitkan pengguna sempit (HYP) | Uji 360px, keyboard, sticky CTA tanpa overlap; pertahankan fallback 2D | P1 |
| UX-14 | R2/R4: browser persistence | Risiko edit/refresh/switch skenario membuat state membingungkan (HYP) | Status tersimpan, recovery, peringatan discard, resumable flow | P0 |
| UX-15 | R6: `topsis` melakukan pembagian norma; trace punya guard tersendiri | Jika jalur aktif menerima kolom nol, NaN bisa muncul. Belum terbukti runtime | Telusuri engine modern, uji kolom nol, identik, satu alternatif, input invalid; jangan mengubah numerik nondegenerate | P0 |
| UX-16 | R6: AHP power iteration; W3 menjelaskan rata-rata baris | Potensi trace tidak sama dengan metode engine untuk input tidak konsisten | Pastikan jalur aktif; label approximation bila digunakan, tampilkan bobot final aktual | P0 |
| UX-17 | R2/R6: sensitivitas & trace sudah ada | Fitur lanjutan bisa sulit ditemukan atau dipahami | Kartu "Uji ketahanan hasil" dan "Lihat perhitungan" di hasil | P1 |
| UX-18 | W2: impor JSON di bagian kelola | Impor adalah tindakan perubahan skenario yang risikonya lebih tinggi | Pindah ke menu skenario/entry step 1; validasi, preview, error yang jelas | P1 |
| UX-19 | P + R2: sumber data simulasi/hybrid | Risiko user menganggap status data terverifikasi | Banner persisten dan provenance per kriteria; label ekspor | P0 |
| UX-20 | R3: atlas Beranda baru; W1: contoh hasil interaktif | Redesign sebelumnya mungkin membuang identitas lokal yang sengaja dibangun | Pertahankan atlas dan desain; ubah hierarchy CTA, bukan dekorasi | P2 |

## 5. Target information architecture (maksimal 4 menu utama)

Jangan tambah sidebar dengan belasan menu. Gunakan header existing dan workflow bar sederhana. Pertahankan route lama dan URL berbagi; judul dan label di bawah adalah usulan.

| URL existing | Label navigasi utama | Fungsi |
|---|---|---|
| `/` | Beranda via logo | Apa, untuk siapa, mulai atau contoh paper |
| `/dashboard` | Ringkasan | Status skenario, ringkasan keputusan, peta, resume |
| `/kriteria` | Data lokasi | Langkah 1: input, validasi, preview |
| `/ahp` | Bobot kriteria | Langkah 2: bobot awal/custom, validasi CR |
| `/hasil` | Hasil & rencana | Langkah 3: urgensi; langkah 4: anggaran (section/tab yang dapat deep link) |
| `/sensitivitas` | Uji sensitivitas | Secondary link dari hasil; bukan step wajib |
| `/perbandingan` | Bandingkan skenario | Secondary link dari hasil/rencana |

Pertahankan anchors existing seperti `#ringkasan-fase` dan `#lihat-alasan-lokasi` bila masih dipakai. Untuk step 4, gunakan anchor/query yang konsisten dengan implementasi hasil (mis. `/hasil#rencana-pemasangan` hanya setelah target ada). `?segmen=` dan `?panel=` di dashboard tetap kompatibel; jangan mengandalkan URL sebagai sumber data skenario penuh. Route baru tidak diperlukan. Tambah pusat metode sebagai dialog/drawer atau dokumentasi existing, bukan menu utama baru.

### 5.1 Journey A: lihat contoh hasil paper (zero setup)

1. Beranda → "Lihat contoh hasil paper" → pilih preset naskah UTS eksplisit, dengan konfirmasi jika ada draft belum tersimpan. Jika tidak bisa menyimpan draft ganda, jangan overwrite tanpa konfirmasi.
2. Ringkasan preset read-only: siapa yang diprioritaskan, anggaran, status data/model. Semua tahap matematis dapat dilihat, tidak perlu mengisi form.
3. Klik "Mengapa lokasi ini dipilih?" → detail hasil untuk lokasi itu, jejak TOPSIS opsional.
4. Klik "Coba dengan data sendiri" → salin preset ke skenario baru (bukan edit referensi).

### 5.2 Journey B: mulai analisis terpandu

```mermaid
flowchart TD
  A[Beranda atau Ringkasan] --> B{Mulai analisis}
  B --> C[Salin contoh]
  B --> D[Mulai data kosong]
  B --> E[Impor skenario]
  C --> F[1. Data lokasi]
  D --> F
  E --> F
  F --> G{Data lengkap dan valid?}
  G -->|Tidak| F
  G -->|Ya| H[2. Bobot kriteria]
  H --> I{Bobot valid dan CR memenuhi?}
  I -->|Tidak| H
  I -->|Ya| J[3. Lihat peringkat urgensi]
  J --> K[4. Susun rencana pemasangan]
  K --> L[Simpan atau ekspor hasil]
  J --> M[Uji sensitivitas]
  K --> N[Bandingkan skenario]
  M --> J
  N --> K
```

- Jika menyalin preset valid, boleh memilih "Gunakan data contoh" dan "Gunakan bobot acuan"; user meninjau tanpa re-input.
- Jika mulai kosong, jangan tampilkan hasil seolah valid. Minimum analisis komparatif yang diusulkan: 2 alternatif valid dan dapat dibedakan; jika engine existing mendukung 1, tampilkan "tidak dapat membandingkan peringkat" tanpa menghapus input. Validasi aturan ini terhadap tes existing.
- Edit data di step 1 mengubah hasil TOPSIS dan alokasi; tidak otomatis mengubah bobot/CR AHP jika model kriteria sama. Edit matriks mengubah bobot/CR dan hasil downstream. Edit anggaran/C9/RAB mengubah alokasi, tidak ranking (C1–C8 tetap). Jangan menyatakan semua hasil kedaluwarsa bila hanya peta dipilih.
- User dapat kembali ke langkah mana pun tanpa kehilangan draft. Back/Next adalah navigasi, bukan reset. Stepper tidak boleh mengubah data secara diam-diam. Jika tahap belum memenuhi syarat, tunjukkan error dan cara memperbaiki; route hasil tetap dapat dibuka dengan state blocked yang jujur.
- Eksperimen sensitivitas/perbandingan membuka mode eksperimen read-only terhadap baseline, lalu menyediakan aksi kembali ke hasil atau simpan sebagai skenario baru.

### 5.3 Journey C: resume / edit hasil

Ringkasan menampilkan satu CTA primer "Lanjutkan: [langkah]" yang berasal dari status workflow. Setelah semua langkah valid: "Lihat hasil analisis". Tampilkan "Tersimpan di browser ini" hanya setelah persistence berhasil; bukan klaim sync cloud. Deep link hasil membuka skenario aktif; bila draft sudah tidak ada, jelaskan referensi yang digunakan.

## 6. Shared workflow state & engineering contract

`useDSS()` dari `lib/store` sudah menjadi sumber state di dashboard. Tambahkan **derived view model**, bukan engine baru. `scenario` dan `project` di source harus ditelusuri agar identitas skenario benar. Verifikasi field actual store, jangan mengasumsikan `result` shape dari fungsi historis.

- Mode `reference` vs `draft`, provenance, dataset/model ID dan scenario ID. Reference immutable; edit memulai copy atau diarahkan ke draft yang jelas. Model dipertahankan saat copy.
- Simpan workflow acknowledgement per skenario: data/bobot/result/rencana yang sudah ditinjau. Ini metadata UX, bukan hasil matematis. Jangan membuat salinan matrix untuk wizard.
- Derive 4 domain revisions dari inputs aktual (atau mekanisme store version existing): `urgencyRevision` = C1–C8 + alternatif/urutan/ID; `weightRevision` = model + pairwise + stakeholder; `allocationRevision` = C9 + RAB + plafon + kebijakan fase; `resultRevision` = urgency & weights; `planRevision` = result & allocation. Gunakan equality yang stabil terhadap input, jangan hash dari nilai UI yang dibulatkan.
- `dataReady` memeriksa data lengkap dan valid; `weightsReady` memeriksa semua matriks relevan dan CR, bukan hanya agregat. `resultReady` memeriksa CC finite, nondiscriminative case ditangani dan computed revision sama. `planReady` memeriksa keluaran alokasi konsisten dan plafon valid. Skenario tanpa kandidat teralokasi adalah hasil valid jika alasannya ditampilkan.
- Review tokens: perubahan input relevan membuat langkah terkait `needs-review`, downstream invalidated sesuai dependency. Jika store menghitung real-time, tampilkan "Hasil dihitung ulang · Tinjau perubahan", bukan "hasil kedaluwarsa" jika angka sudah fresh.
- `hydrated=false` → loading; tidak boleh briefly menampilkan hasil preset yang salah. Persist only approved UX metadata. Bila storage error, tampilkan status dan opsi ekspor; jangan mengklaim data tersimpan.
- `blocked` jika prerequisite tidak ready; `current` visual route, independen dari `complete`/`ready`/`needs-review`. Gunakan teks dan ikon, bukan warna saja.
- Starter di ZIP berisi pure TypeScript selector dengan test. Adapter ke store nyata adalah pekerjaan agent; mapping tidak boleh mengada-adakan API. Jangan mengganti store dengan starter.

| Input berubah | Data review | Weight review | Result review | Plan review |
|---|---|---|---|---|
| C1–C8 / tambah-hapus alternatif | batal | tetap jika definisi model sama | batal | batal |
| Pairwise/stakeholder/model | tetap jika skema sama | batal | batal | batal |
| C9 / RAB | batal | tetap | tetap | batal |
| Plafon | tetap | tetap | tetap | batal |
| Nama/koordinat/pilihan marker | tinjau provenance jika relevan | tetap | ranking tetap | nilai numerik tetap |
| Ubah skenario/preset | metadata review milik skenario baru, bukan mewarisi otomatis dari skenario lain | | | |

## 7. Global layout & visual design

- Pertahankan `SiteHeader`, font Archivo/Inter/Geist Mono dan `lib/palette.ts`/design tokens. Satu heading H1 per halaman; tampilkan context bar: nama skenario, preset/model, `[SIMULASI]`, status simpan, tombol ganti skenario (dengan guard).
- Workflow bar 4 tahap: **1 Data lokasi → 2 Bobot kriteria → 3 Peringkat → 4 Rencana pemasangan**. Desktop horizontal; mobile label langkah aktif + progress `2 dari 4`, opsi membuka semua tahap. Gunakan `aria-current="step"`, list semantik, fokus terlihat. Jangan pakai tab role untuk link route.
- Satu CTA primer per konteks, action sekunder outline/text. Tombol destruktif terpisah di overflow/menu. Footer tindakan: Kembali (kiri), status/error (tengah), Lanjut (kanan). Sticky hanya jika tidak menutupi konten; gunakan safe-area mobile. Jika disabled, beri alasan terlihat dan link ke field error.
- Progressive disclosure 3 tingkat: ringkasan plain language → detail per lokasi/kriteria → jejak akademik penuh. Default ringkasan; panel trace menggunakan `details/summary` atau accordion accessible, tetap dapat direct link.
- Jarak komponen 8/12/16/24 px sesuai token; target tap 44 px untuk aksi utama; body ~16px, tabel 14px, angka tabular; jangan menambah font baru. Gunakan width content yang tidak mengharuskan membaca baris terlalu panjang. Uji zoom 200% dan reduced motion.
- Hindari card-in-card, dashboard 6–8 KPI yang tidak actionable, animasi angka, grafik donat tanpa label, status merah/hijau tanpa teks. Peta dipertahankan tetapi jangan membuat map menjadi prerequisite untuk memakai DSS.

## 8. Screen-by-screen specification

### 8.1 Beranda `/` — orientasi dan pilihan intent

**Existing:** atlas skematik, contoh fase, satu CTA dashboard, tiga langkah penjelasan (W1/R3). **Proposed:** pertahankan atlas dan heading lokal, beri dua CTA jelas: "Mulai analisis" (primary, membuka pilihan skenario) dan "Lihat contoh hasil paper" (secondary, memilih naskah UTS). Tampilkan copy: "Tentukan lokasi mana yang paling perlu CCTV, lalu susun pemasangan sesuai kesiapan dan anggaran." Tambahkan label contoh pada atlas; jangan menyebut hasil paper jika atlas memakai ilustratif. Ringkasan metode 4 langkah singkat, bukan rumus. Di bawah: sumber/limitasi dan kredit kelompok. Tidak ada dashboard marketing baru. Acceptance: pengguna baru dapat membedakan dua CTA dan hasil contoh dalam 10 detik pada uji moderasi; mobile CTA tidak tertutup atlas.

### 8.2 Dialog mulai / pemilih skenario

```
Mulai analisis CCTV
Pilih data awal. Data referensi tidak akan berubah.
[Salin contoh Jatinangor]    [Gunakan data sendiri]
5 segmen, bobot hierarki      0 segmen, bobot acuan dipilih
[Salin simulasi paper UTS]   [Impor skenario JSON]
5 segmen, AHP datar           Validasi sebelum menyimpan
Nama skenario [                 ]
                         Batal | Mulai isi data
```

Setiap option menjelaskan jumlah kandidat, model, data simulasi, bobot yang diwarisi, biaya/plafon awal. Impor membuka preview dan validasi sebelum commit, jangan overwrite. Fokus dialog, Escape, restore focus; jika membuat skenario gagal, tetap di dialog dengan pesan. Jangan membuat dua skenario karena double click. Setelah berhasil navigasi ke `/kriteria`, bukan tetap membiarkan user mencari langkah awal. Bila tombol "Lihat contoh" hanya membaca preset, jangan otomatis membuat draft.

### 8.3 Ringkasan `/dashboard` — decision overview & resume

```
Ringkasan keputusan                    [Skenario aktif ▾]
Simulasi ... | AHP hierarki/datar | Tersimpan di browser
[1 Data] → [2 Bobot] → [3 Peringkat] → [4 Rencana]
┌─────────────────────────────────────────────────────┐
│ Lanjutkan analisis: Lengkapi data lokasi [Lanjut →] │  (draft)
│ ATAU: Rekomendasi fase pertama [Lihat hasil →]     │  (valid)
└─────────────────────────────────────────────────────┘
[Peta prioritas]                 [Peringkat urgensi]
[Lokasi terpilih: alasan singkat, status kesiapan]
[Rencana fase ringkas] [Lihat rencana lengkap]
```

- Existing `AllocationSummary`, `SegmentDecision`, `PriorityMapPanel`, `SurveyScenarioControls`/`SurveyWorkbench` harus direuse atau direlokasi tanpa kehilangan fungsi. Jangan tampilkan tabel edit duplikat di Ringkasan dan Data jika keduanya menyimpan state berbeda.
- Untuk draft tidak siap: CTA resume + ringkasan kelengkapan, tidak tampilkan ranking palsu. Jika sedang hydration, skeleton.
- Untuk hasil valid: prioritas tertinggi dan rekomendasi fase 1 berbeda konsep. Berikan ringkasan plafon dan sisa fase 1, bukan angka total yang tidak berlabel. Jika fase pertama kosong, beri alasan (kesiapan/biaya/data), bukan pesan error generik.
- Peta/ranking sinkron melalui `selectedAltId` existing, URL dan keyboard behavior dipertahankan. Label marker bukan satu-satunya akses; tanpa koordinat tetap ada di list.
- Tindakan edit dari detail segmen membuka step 1 dan mempertahankan ID segmen. Hapus aksi impor yang menonjol dari dashboard; pindahkan ke menu skenario.

### 8.4 Step 1 `/kriteria` — data lokasi

**Heading:** "Masukkan data lokasi". **Helper:** "Nilai C1–C8 menentukan urgensi. Kesiapan dan biaya digunakan saat menyusun rencana." Tampilkan summary `X dari Y lokasi lengkap`, `Z perlu diperbaiki` berdasarkan validasi nyata.

Default tampilan list lokasi dengan nama, status kelengkapan, sumber, tombol edit. Editor satu lokasi berkelompok: Identitas (nama, kode unik, wilayah, koordinat optional); Risiko C1/C3; Paparan C2/C5/C8; Spasial C4/C6/C7; Kesiapan C9 & RAB. Unit dan definisi helper selalu terlihat. Advanced toggle "Tabel semua kriteria" mempertahankan inline editor dan `NumberCell`. Gunakan draft string ketika mengetik koma/desimal; validasi on blur/submit, jangan menggeser caret. Simpan via actions existing, bukan `parseFloat` yang menerima trailing invalid input. Jika ada data belum terisi, fokus field pertama dan tampilkan error summary. Tambah titik dapat menggunakan picker existing, koordinat opsional sesuai aturan repo. Hapus alternatif dengan konfirmasi, clear selection invalid dan update hasil.

Primary CTA "Simpan & lanjut ke bobot" (atau "Lanjut ke bobot" jika autosave, beri status tersimpan). Untuk referensi read-only tampilkan "Salin untuk mengedit"; tidak diam-diam modifikasi dataset. Jika user memilih edit setelah meninjau hasil, simpan perubahan dan tampilkan hasil sudah dihitung ulang/harus ditinjau. Jangan menampilkan form sebagai seluruh matriks lebar di mobile default.

### 8.5 Step 2 `/ahp` — bobot yang dapat dipahami

**Heading:** "Tentukan tingkat kepentingan". **Helper:** "Bobot menentukan seberapa besar setiap faktor memengaruhi peringkat, bukan nilai risiko lokasi." Dua pilihan: gunakan bobot acuan (recommended untuk demo, tampilkan model dan sumber) atau sesuaikan penilaian stakeholder.

- Di mode sederhana: tampilkan 3 bobot terbesar, grafik seluruh 8 bobot, ringkasan konsistensi per kelompok/matriks, tombol "Lihat cara menghitung". Jangan menampilkan matriks penuh dan seluruh rumus sebagai hal pertama.
- Di mode custom: pilih Pemda/Kampus/Warga; pertanyaan kalimat Indonesia, dua pilihan arah + intensitas 1–9 (reuse slider/komponen existing), `1 = sama penting` netral. Nilai reciprocal otomatis; tampilkan ringkasan "Risiko sedikit lebih penting daripada Paparan". Tombol kembali/berikut, progress per stakeholder dan total. Simpan penilaian existing; bedakan nilai default dari pertanyaan yang sudah direview. Tidak perlu memaksa user mengisi 84 pair datar untuk demo.
- Hierarki: 10 pair/kelompok, datar 28 pair/kelompok (jika tiga kelompok aktif). Jangan menampilkan "1 dari 3" sebagai progress global. CR per matriks yang relevan; n=1/2 tidak perlu membagi RI nol. Agregat bukan pengganti konsistensi responden. Threshold CR <0,10 sesuai paper; cek nilai full precision. Jika invalid, jelaskan kelompok/matriks dan arahkan kembali. Jangan mengganti penilaian otomatis untuk membuat CR lulus.
- Trace: gunakan bobot final dari engine, label cara penghitungan (power iteration vs rata-rata baris apabila digunakan untuk ilustrasi). Tampilkan langkah kalkulasi hanya saat dibuka. CTA "Lihat peringkat urgensi". Jika CR tidak memenuhi, hasil eksplorasi boleh dilihat dengan label belum valid (sesuai policy existing), jangan beri status keputusan final.

### 8.6 Step 3 `/hasil` — pahami ranking

**Heading:** "Peringkat kebutuhan CCTV". Kalimat ringkas: "[Nama] berada di peringkat 1 berdasarkan data dan bobot skenario aktif." Jangan menyebut skor sebagai risiko persen. Jika skor seri, nyatakan seri, jangan buat pemenang palsu.

Default: daftar ranking dengan bar CC 0–1, nama, posisi, skor, status kesiapan terpisah. Kolom `Prioritas` dan `Rencana fase` tidak boleh tercampur. Detail terpilih: data C1–C8, bobot, penjelasan berdasarkan trace actual `SegmentDecision`/fungsi trace, bukan hanya bobot tertinggi. Jejak TOPSIS expandable (matrix, normalisasi, V, ideal, jarak, CC), link ke AHP. Tampilkan label untuk data/sumber. Tampilkan peringatan jika hasil tidak valid atau skenario belum siap; jangan merender `NaN`, `Infinity`, atau skor demo sebagai fallback.

Primary CTA "Susun rencana pemasangan" menuju bagian step 4 dalam route yang sama. Secondary: "Ubah data", "Ubah bobot", "Uji sensitivitas". Sensitivity dan perbandingan bukan syarat melanjutkan.

### 8.7 Step 4 `/hasil#...` — rencana anggaran dan kesiapan

```
Rencana pemasangan | Skenario ...
Plafon per fase [Rp 15.000.000] [Terapkan]
Ambang kesiapan: ≥3 (aturan aplikasi) [Penjelasan]
[Fase 1]          [Fase 2]          [Fase 3]
Rp ... / plafon   Rp ... / plafon   Rp ... / plafon
Daftar lokasi     Daftar lokasi     Daftar lokasi
                  Bersyarat jika C9 belum memenuhi
[Belum teralokasi: alasan biaya/kesiapan]
[Bandingkan anggaran] [Ekspor CSV] [Selesai]
```

Gunakan engine alokasi aktif. Validasi plafon, satuan, biaya > plafon, kesiapan dan tidak ada duplikasi kandidat. Perubahan plafon mengubah fase, tidak ranking. Label biaya dan total per fase dengan unit konsisten. Fase berikutnya yang memuat C9 di bawah ambang **bersyarat**. Jika tidak ada kandidat yang masuk fase 1, tampilkan alasannya dan cara mengubah plafon/meninjau kesiapan. Jangan menyamakan fase dengan tanggal kalender nyata. Skenario selesai = rencana dihitung dan ditinjau, bukan pekerjaan CCTV telah dilaksanakan. Tombol ekspor existing tetap ada; isi sesuai snapshot/skema CSV existing, data/model/status terlihat pada ringkasan atau metadata yang kompatibel. Jangan menambah PDF wajib jika CSV cukup untuk tugas.

### 8.8 `/sensitivitas` dan `/perbandingan` — ruang eksperimen

Pertahankan fungsi existing. Pada sensitivitas, tampilkan ringkasan "X/16 percobaan mengubah urutan; peringkat teratas tetap/berubah" dari engine, lalu tabel OAT. Jelaskan ±20% relatif dan renormalisasi; tampilkan baseline dan eksperimen. Pada perbandingan, beri label sumber dan bedakan perubahan anggaran vs bobot/data; hasil eksperimen tidak menimpa preset/draft tanpa aksi eksplisit. CTA kembali ke hasil/rencana dengan konteks yang sama.

## 9. UI copy dictionary

| Konteks | Copy yang diusulkan |
|---|---|
| Dataset aktif | Skenario: ... · Data simulasi · Model AHP ... |
| Data tidak lengkap | Lengkapi nilai ... pada lokasi ... sebelum menghitung peringkat. |
| Bobot acuan | Gunakan penilaian contoh yang sudah tersedia; Anda dapat mengubahnya nanti. |
| CR valid | Penilaian konsisten (CR ... < 0,10). Ini bukan validasi data lapangan. |
| CR invalid | Penilaian ... belum konsisten. Tinjau kembali matriks tersebut. |
| Edit reference | Ini data contoh. Salin ke skenario Anda agar data acuan tetap utuh. |
| Peringkat | Skor kedekatan TOPSIS (0–1); semakin tinggi, semakin diprioritaskan dalam skenario ini. |
| C9 | Kesiapan pemasangan tidak mengubah peringkat urgensi. |
| Fase bersyarat | Direncanakan untuk fase berikutnya; kesiapan teknis perlu dipenuhi sebelum pemasangan. |
| Hasil berubah | Input telah berubah. Tinjau kembali peringkat/rencana yang diperbarui. |
| Storage error | Perubahan belum dapat disimpan di browser. Ekspor cadangan sebelum menutup halaman. |
| Peta gagal | Peta belum tersedia. Anda tetap dapat melihat daftar lokasi dan hasil. |
| Empty state | Belum ada lokasi. Tambahkan lokasi pertama atau salin data contoh. |
| Seri | Kandidat memiliki skor sama; data saat ini belum membedakan prioritasnya. |

## 10. Implementation mapping

Path berikut berasal dari R2/R4/R5 sejauh teramati; file baru bertanda `NEW`. Cek keberadaan di HEAD. Jangan mengubah arsip akademik atau aplikasi offline dalam UX PR ini.

| File / area | Perubahan | Risiko / guard |
|---|---|---|
| `app/page.tsx`, `components/map/LandingAtlas.tsx` | Dua intent CTA dan status sumber | Atlas tetap berfungsi, data terhubung engine |
| `app/layout.tsx`, `components/SiteHeader.tsx` | Context header dan navigation placement | Deep links, menu mobile, focus |
| `app/dashboard/page.tsx` | Resume state, ringkasan; kurangi duplikasi action | `useDSS`, `segmen`, `panel`, anchor, existing map selection |
| `app/kriteria/page.tsx`, `components/SegmentForm.tsx`, `components/NumberCell.tsx` | Grouped editor, error summary, next CTA | Comma, decimal, edit draft, existing unit rules |
| `app/ahp/page.tsx` | Simple/advanced mode, CR summaries, progress, next | Preserve AHP model and actual result |
| `app/hasil/page.tsx`, `components/AllocationSummary.tsx`, `components/SegmentDecision.tsx` | Two sections, explanation, conditional phase labels | Existing export and engine parity |
| `app/perbandingan/page.tsx`, `app/sensitivitas/page.tsx` | Secondary routes, contextual return | No mutation baseline |
| `lib/store` (actual ext), `lib/scenario.ts` | Add workflow metadata/selector adapter only; migration if needed | One source of truth; import/export version; no duplicate matrices |
| `lib/engine.ts` and active engine files | Read-only initially; targeted fixes only with failing tests | Preserve canonical outputs; no wholesale rewrite |
| `app/globals.css`, `lib/palette.ts`, `docs/design/artcraft-design/DESIGN.md` | Reuse visual tokens, add scoped layout styles | No hex drift, responsive testing |
| `components/workflow/DecisionStepper.tsx` NEW | Accessible progress/navigation | Use derived states, not route alone |
| `components/workflow/ScenarioContext.tsx` NEW if needed | Name, model, data status, save status | Reuse header controls if already exist |
| `components/workflow/StepActions.tsx` NEW | Back/next, error, pending state | No navigation before successful save |
| `lib/workflow-status.ts` NEW | Pure derived workflow selector | Starter provided; adapter to real types |
| `scripts/ui-workflow.mjs`, `scripts/parity.mts`, `scripts/scenario-check.mts` | Expand existing tests; do not delete checks | Run baseline and compare |
| `PROGRESS.md`, `07-webapp/README.md` | Record changes, route guide, verification | Follow repo conventions |

## 11. Acceptance test matrix

Add scenarios to existing Playwright workflow test. Prefer role/label selectors; use stable test ID only where semantics are insufficient. Test on fresh context and persisted context. Tests below are required outcomes, not results already run.

| ID | Given / When | Then |
|---|---|---|
| T01 | Fresh `/`, click paper example | Correct preset/model, paper ranking; no draft mutation |
| T02 | Fresh `/`, start copy of illustrative | New draft from correct preset, enters data step, original immutable |
| T03 | Start empty | Data step empty and helpful; no fake ranking/phase |
| T04 | Add two valid alternatives and advance | Data review recorded; step 2, no duplicate rows |
| T05 | Missing/invalid C3, NaN input, duplicate ID | Error summary links to first invalid field; cannot finalize |
| T06 | Select existing valid weights | User can advance without filling matrices again |
| T07 | Switch flat vs hierarchy preset | Correct pair count, model label, actual weights and CR |
| T08 | Deliberately inconsistent matrix | CR warning names exact matrix; cannot label final valid |
| T09 | Complete result, edit C1 | Ranking review invalidated; AHP unchanged if criteria same |
| T10 | Edit C9/RAB | TOPSIS unchanged; allocation updated and review invalidated |
| T11 | Change plafon to 0, exact cost, below cheapest | Correct output or explicit validation; never overbudget |
| T12 | A4 in phase >1 with C9 below threshold | Conditional warning retained in summary, detail and report context |
| T13 | Add all-zero column, equal alternatives, one alternative | No NaN/Infinity or false unique winner; documented semantics |
| T14 | Click marker, ranking, back, reload and deep link | Selection and context consistent, no stale ID |
| T15 | Navigate next/back, browser Back/Forward | Draft retained; current step and completed reviews accurate |
| T16 | Switch preset with unsaved changes | Explicit confirm/cancel; no silent loss |
| T17 | Reload draft after reviewed step | Restore exact scenario, revisions and resume step |
| T18 | Storage unavailable/quota | Visible persistence error and export fallback |
| T19 | Malformed JSON import | Reject without modifying active scenario |
| T20 | Export CSV and JSON → reimport scenario | Numeric parity, source/model metadata consistent, no silent overwrite |
| T21 | Run OAT/perbandingan then return | Baseline unchanged; return context retained |
| T22 | GIS tile blocked | Fallback/list functional; engine and workflow still work |
| T23 | 360, 768, 1024, 1440 px; 200% zoom | No global horizontal overflow, CTA accessible, table scroll localized |
| T24 | Keyboard-only + axe scan | Focus order, dialog focus restore, stepper aria-current, labels and status announcement |
| T25 | Initial hydration and refresh under slow JS | No misleading flash of wrong preset; recovery state available |
| T26 | Reference fixtures both presets | Scores, weights, CR, allocation and OAT match established parity tests |
| T27 | Delete selected alternative | Selection resets validly, result updates, route remains safe |
| T28 | Inspect source labels throughout and export | No simulated data presented as field-verified, no risk-probability wording |

Numerical regression: reuse full precision fixture/tolerance already in repo. For UI display compare rounded values separately. Test canonical sensitivities based on engine, not paper prose alone. Do not snapshot hardcoded dashboard results as mathematical validation.

## 12. Milestones (incremental implementation, not 8-week rewrite)

| Milestone | Scope | Gate |
|---|---|---|
| M0 | HEAD audit, baseline run, screenshot, route/store map; resolve active engine/preset names | Baseline report; no functional changes |
| M1 | Derived workflow state, context header, stepper, entry intent, preserve routes | T01–T03, T07, T14–T17, parity |
| M2 | Data editor hierarchy, validation & empty/loading/error, AHP simple/advanced | T04–T08, T13, T19, NumberCell and parity |
| M3 | Results and plan separation, conditional C9 labels, contextual experiment links | T09–T12, T20–T22, T26–T28 |
| M4 | Responsive/a11y polish, user testing, docs, regression | T23–T25 and full suite |

Each milestone is a reviewable logical commit per repo convention; avoid committing unrelated changes. If deadline is short, finish M1–M3 before visual polish. No new dependencies unless existing stack cannot solve requirement. Keep existing workflows green throughout. Any actual math bug fix goes in separate commit with independent test and paper-impact note.

## 13. Verification commands and reporting

Commands from current repo documentation (R2/R4); verify scripts exist in HEAD. Web README recommends Node 24; use project-pinned version if different.

```bash
cd 07-webapp
npm ci
npm run verify
# terminal 1, after successful build:
npm start -- -p 3111
# terminal 2, same directory; set BASE_URL/CHROME if actual scripts require
npm run test:ui
npm run test:bugs
npm run test:scenario
npm run test:workflow
npm run test:export
npm run test:a11y
# optional screenshot workflow per README:
node scripts/capture-mockups.mjs
```

Record each command, exit code, count of passing/failing tests, screenshots, and any browser/network prerequisites. If test scripts absent or broken, report actual reason and substitute only equivalent checks. Run Lighthouse/manual interaction locally if feasible; don't claim measured performance without report. No need for new backend or third-party API to implement flow.

### Human usability validation (proposed)

Recruit 3–5 classmates unfamiliar with app. Give tasks without explaining AHP/TOPSIS first: (1) find paper example and explain ranking vs phase, (2) copy and modify one location, (3) use acuan weights and complete plan, (4) change budget then compare, (5) reload and resume. Record unassisted task completion, wrong navigation, time, hesitations and perceived ease 1–7. Target ≥80% task completion without help, median ease ≥5/7, no silent loss, no false claim about data/urgency. Small sample is formative, not statistical proof. Compare against baseline using same tasks. For demonstration, ensure a prepared preset can reach decision explanation in ≤3 meaningful clicks and guided analysis has one unambiguous primary CTA at each step.

## 14. Definition of done

- [ ] User can choose between read-only example and editable analysis, and distinguish illustrative vs paper preset.
- [ ] Four-step journey is visible and resumable; no mandatory advanced steps.
- [ ] Next/back and direct navigation preserve active scenario; no duplicate state or silent mutation.
- [ ] Error/empty/loading/stale-review states clear; CR and data readiness reflected correctly.
- [ ] Ranking, technical readiness and phase are distinct; conditional phase explained.
- [ ] Existing maps, NumberCell, sensitivity, scenario, export and trace remain functional.
- [ ] Canonical and illustrative parity preserved; any intentional behavior change documented separately.
- [ ] Keyboard, mobile, source labels and persistence tested; old deep links retained.
- [ ] `PROGRESS.md` updated with actual tests, changes, screenshots and blockers.

## 15. Agent handoff — do this, not just plan it

Use this brief and the actual repo as inputs. First report baseline SHA, route map, active engine/store, and existing tests; then implement M1–M3 incrementally, verify them, and continue M4 if feasible. Do not output only a redesign description. Implement real working UI wired to real data and actions. Do not introduce mock results to satisfy screenshots. Preserve research contract and existing features. If source contradicts this audit, cite the source and adapt the implementation; flag methodology changes for approval. The accompanying starter selector is intentionally separate from repo and is not a drop-in patch: integrate its concepts with actual store types and current design tokens. It does not calculate AHP/TOPSIS, so it cannot alter published numerical fixtures on its own.
