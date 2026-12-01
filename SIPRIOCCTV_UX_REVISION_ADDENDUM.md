# SiPrioCCTV — Addendum Revisi UI/UX Berdasarkan Feedback Pengguna

**Target:** repository `Faruuuqqq/dss-hebat`, aplikasi `07-webapp/` (konfirmasi root dan stack pada HEAD).  
**Website referensi:** https://siprio-cctv.vercel.app/  
**Dokumen pendamping:** `SIPRIOCCTV_UX_AUDIT.md`, `AGENT_PROMPT.md`, `AGENTS.md`, `PROGRESS.md`, paper kelompok.  
**Status:** spesifikasi implementasi, bukan patch yang sudah diterapkan. Bug dalam dokumen ini berasal dari laporan pengguna; reproduksi di browser diperlukan untuk menentukan penyebabnya.

## 0. Instruksi utama untuk coding agent

- Terapkan feedback berikut sebagai persyaratan terbaru. Jika bertentangan dengan rancangan visual atau navigasi dari audit sebelumnya, addendum ini menang untuk scope terkait.
- Jangan membangun ulang aplikasi atau menambah fitur di luar scope. Gunakan komponen, state, route, engine, dan design tokens yang sudah tersedia. Pertahankan ArtCraft Light.
- Baca aturan repo dan source aktual, jalankan baseline test, dokumentasikan dua preset dan reproduksi masalah sebelum mengubah kode. Jangan menganggap nama file/fungsi usulan di dokumen ini sebagai API aktual.
- Prioritaskan perbaikan bug peta dan konsistensi trace AHP. Jangan mengubah angka paper atau expected output semata-mata untuk meluluskan tes.
- Gunakan bahasa Indonesia yang ringkas dan berorientasi tindakan. Detail matematis tetap ada pada halaman analisis, tetapi bukan pada landing page.
- Jangan menghapus provenance data: pengguna meminta label `[SIMULASI]` hilang dari judul dashboard, bukan mengklaim data ilustratif sebagai data lapangan. Pertahankan status data di konteks skenario, metodologi, dan ekspor dengan gaya yang tidak mengganggu.
- Pertahankan C1–C8 sebagai benefit terhadap urgensi; C9 dan RAB adalah kendala perencanaan, bukan bagian dari skor TOPSIS. Jangan ubah aturan kesiapan atau alokasi yang sudah didokumentasikan tanpa persetujuan.
- Jangan push atau deploy tanpa persetujuan pemilik. Laporkan perubahan, tes aktual, screenshot, dan keterbatasan.

## 1. Landing page — clean editorial introduction

### LP-01 — Struktur dan copy

Urutan section wajib:

1. Hero section.
2. Latar belakang: permasalahan keamanan permukiman mahasiswa Jatinangor dan keterbatasan anggaran.
3. Tentang Sistem — Apa Itu SIPRIO CCTV?
4. Metode Pengambilan Keputusan.
5. Alur Kerja Sistem.
6. CTA — Mulai Eksplorasi.

Gunakan kalimat pembuka berikut secara verbatim:

> SIPRIO CCTV membantu Anda mengevaluasi alternatif berdasarkan kriteria yang dipilih, mengolah penilaian, dan menyajikan hasil rekomendasi sebagai bahan pertimbangan dalam mengambil keputusan.

Usulan headline hero (dapat diselaraskan dengan brand): **Prioritas CCTV yang lebih terarah untuk Jatinangor.**

Usulan copy section latar belakang: Permukiman mahasiswa memiliki kebutuhan pengawasan yang beragam, sementara sumber daya pemasangan CCTV terbatas. SIPRIO CCTV membantu membandingkan lokasi kandidat dan merencanakan prioritas pemasangan secara terstruktur.

Usulan copy tentang sistem: SIPRIO CCTV adalah prototipe sistem pendukung keputusan berbasis penelitian kelompok untuk menentukan prioritas pemasangan CCTV pada segmen jalan atau gang. Sistem menggabungkan data lingkungan, penilaian pemangku kepentingan, kesiapan teknis, dan anggaran.

Metode dijelaskan dalam bahasa umum, tanpa formula, matriks, contoh perhitungan, kartu skor, tabel hasil pilot, atau angka hasil ranking:

- AHP: menentukan tingkat kepentingan faktor penilaian.
- TOPSIS: membandingkan lokasi berdasarkan kriteria dan bobot untuk menyusun peringkat urgensi.
- GIS: membantu memahami konteks lokasi secara spasial.
- Perencanaan bertahap: mempertimbangkan urgensi, kesiapan, dan anggaran.

Alur kerja tampil sebagai empat langkah singkat: Data lokasi → Pembobotan → Peringkat urgensi → Rencana pemasangan. Gunakan ilustrasi atau ikon sederhana, bukan tombol yang membuat pengguna harus memilih route analisis sejak awal.

### LP-02 — Hero visual dan navigasi

- Hero menggunakan foto Jatinangor yang relevan (misalnya lanskap kawasan pendidikan atau lingkungan jalan), dengan izin penggunaan yang sesuai. Utamakan aset lokal milik tim; jangan mengambil gambar tanpa mengetahui lisensinya atau memakai foto tempat lain seolah-olah Jatinangor. Cantumkan kredit jika diperlukan.
- Desktop: teks dan foto berdampingan atau foto sebagai latar dengan kontras teks yang cukup. Mobile: susun vertikal; gunakan crop yang baik, alt text, ukuran responsif dan reservasi aspect ratio agar tidak layout shift.
- Header landing hanya berisi identitas/logo dan tombol **Buka Dashboard**; hapus menu navbar lain dari landing. Navigasi internal aplikasi tetap ada setelah pengguna masuk dashboard.
- Satu jenis CTA: **Buka Dashboard**, menuju `/dashboard`. Hero dan section CTA akhir boleh mengulang tombol yang sama; jangan menambah destinasi alternatif, onboarding modal wajib, atau secondary CTA yang membingungkan.
- Hapus seluruh blok perhitungan dan visualisasi hasil numerik dari landing; jangan menghapus fungsi engine, trace, atau preset dari halaman aplikasi.
- Beri satu catatan ringkas pada bagian tentang/metodologi bahwa sistem merupakan prototipe dan contoh data bersifat ilustratif.

**Acceptance:** urutan section sesuai; copy pembuka persis; hanya CTA Buka Dashboard; tidak ada matriks/rumus/hasil hitung pada landing; gambar tidak rusak dan teks terbaca di 360/768/1440 px; CTA masuk ke dashboard yang berfungsi.

## 2. Dashboard — map-first decision overview

### DB-01 — Hierarki informasi

- Besarkan judul **Prioritas** (usulan 32–40 px desktop, 26–32 px mobile; sesuaikan token typography). Gunakan heading semantik, bukan sekadar teks bold.
- Hapus teks `[SIMULASI]` dan `5 segmen kandidat · Skor 0–1` dari area judul. Status simulasi tetap tersedia pada metadata/konteks skenario, bukan di judul.
- Naikkan peta ke bagian atas konten utama setelah heading dan kontrol esensial. Jangan menempatkan ringkasan lain yang panjang sebelum peta.
- Desktop: grid sekitar 2/3 peta dan 1/3 panel kanan, dengan peta tinggi awal sekitar 480–560 px; panel kanan memuat rekomendasi Fase 1 di atas peringkat urgensi. Gunakan ukuran fleksibel, bukan tinggi viewport yang memotong konten.
- Mobile: peta terlebih dahulu, lalu rekomendasi Fase 1, lalu ranking; tinggi peta sekitar 320–420 px sebagai titik awal. Tidak ada overflow halaman horizontal.

```text
Prioritas                           [Konteks skenario]
┌────────────────────────────────┬───────────────────────┐
│ [Layer: Urgensi ▼] [Pusatkan]   │ Rekomendasi Fase 1    │
│                                │ Lokasi + biaya         │
│                                │ Total / plafon        │
│            PETA GIS            ├───────────────────────┤
│                                │ Peringkat urgensi     │
│                                │ Lokasi Fase 1 saja    │
│                                │ [Lihat Selengkapnya]  │
│ Legenda / atribusi             │                       │
└────────────────────────────────┴───────────────────────┘
```

### DB-02 — P0: peta hilang ketika memilih lokasi

**Gejala yang dilaporkan:** setelah memilih lokasi pada peta, basemap hilang/kosong dan hanya titik 2D yang terlihat. Belum ada diagnosis runtime yang terverifikasi.

Langkah debugging wajib:

1. Reproduksi di local dan preview dengan klik marker, klik lokasi di ranking, perubahan dropdown, resize dan navigasi tab. Periksa console, network request tile/style, lifecycle map, state fallback dan dimensi container. Simpan screenshot sebelum perbaikan.
2. Telusuri `PriorityMapPanel` atau komponen peta aktual, state lokasi terpilih (`selectedAltId` jika masih digunakan), mode GIS/skematik, URL state dan event handlers. Periksa apakah perubahan selection mengganti React `key`, menyebabkan unmount, mengubah mode peta, atau mengosongkan dimensi container.
3. Jika masalah lifecycle, pertahankan instance GIS dan container yang stabil. Selection hanya mengubah highlight, popup dan viewport seperlunya; tidak menghapus basemap atau memicu fallback. Jika masalah container size, panggil API resize/invalidateSize sesuai library setelah layout stabil. Jika masalah tile/style request, tangani failure asli dan tampilkan pesan yang jelas.
4. Jangan menyamarkan kegagalan GIS dengan otomatis menampilkan skema 2D tanpa pemberitahuan. Skema 2D tetap dapat dipilih secara eksplisit atau menjadi fallback berlabel dengan aksi mencoba ulang ketika GIS sungguh gagal.
5. Pastikan cleanup event listeners, tidak ada duplicate map instance, atribusi provider tetap tampil, dan koordinat tidak valid tidak membuat aplikasi crash.

**Acceptance:** klik semua marker secara berulang, pilih dari ranking, ganti layer dan resize; basemap tetap tampil, highlight benar, tidak ada uncaught error. Uji kegagalan tile yang disengaja pada lingkungan tes: tampilkan status gagal dan fallback yang jujur; ranking tetap berfungsi. Jangan menyatakan fix terverifikasi hanya dengan inspeksi JSX.

### DB-03 — Dropdown layer dan pusatkan kembali

Di atas peta, ganti kontrol layer terpisah Urgensi/Kesiapan/Jarak CCTV menjadi satu dropdown berlabel **Tampilan peta** dengan opsi:

- Urgensi
- Kesiapan
- Jarak CCTV

Default: Urgensi (atau preferensi tersimpan yang valid). Mengganti layer memperbarui legenda dan visual marker sesuai data; tidak mengubah ranking, fase, selection, atau skenario.

Tambahkan tombol **Pusatkan kembali** di atas peta, menggunakan ikon locate jika sesuai. Jika lokasi dipilih, arahkan kamera kembali ke lokasi itu dengan zoom yang sesuai; jika tidak ada selection, fit bounds semua kandidat berkoordinat valid. Jangan menghapus selection. Jika tidak ada koordinat valid, nonaktifkan tombol dengan penjelasan. Bila skenario berubah, hitung bounds dari skenario yang baru, bukan posisi lama.

**Acceptance:** pan/zoom jauh, klik pusatkan kembali, lokasi kembali terlihat; ulangi tanpa selection; layer dan legenda tetap sinkron; kontrol dapat diakses keyboard dan touch.

### DB-04 — Ranking ringkas dan modal ranking lengkap

Panel kanan bagian atas: rekomendasi Fase 1, memuat nama lokasi, biaya, status kesiapan, total dan plafon jika tersedia. Bagian bawah: **Peringkat urgensi**, hanya menampilkan lokasi yang benar-benar masuk Fase 1 menurut engine alokasi skenario aktif, tetap dengan nomor ranking urgensi asli. Jangan berasumsi dua lokasi teratas selalu masuk Fase 1.

Jika Fase 1 kosong, tampilkan alasan (misalnya plafon atau kesiapan tidak memenuhi aturan) dan arahkan ke pengaturan yang relevan. Jangan memasukkan kandidat palsu hanya agar panel terisi.

Tombol **Lihat Selengkapnya** membuka dialog/modal ranking lengkap, memuat semua alternatif hingga fase terakhir, termasuk kandidat yang belum teralokasi atau bersyarat. Tampilkan peringkat, nama lokasi, skor TOPSIS, fase/status dengan label jelas. Urutkan berdasarkan ranking urgensi asli; jangan mengubah ranking berdasarkan fase. Gunakan scroll internal jika daftar panjang; Escape dan tombol Tutup berfungsi, focus trap dan focus return, mobile full-screen dialog jika diperlukan. Modal tidak melakukan navigasi route atau mengubah skenario.

**Acceptance:** perubahan anggaran memperbarui daftar Fase 1 tanpa mengubah skor urgensi; jumlah baris modal sama dengan jumlah alternatif aktif; kandidat tertunda tidak hilang; modal dapat ditutup dan focus kembali ke tombol pembuka.

## 3. Data Kriteria — CSV import yang dapat dipahami

### DK-01 — Template, petunjuk dan preview

Pertahankan fitur impor CSV. Tambahkan **Unduh template CSV** di area impor. Template harus dihasilkan dari schema/parser aktual, dengan header persis yang dapat diimpor, satuan yang jelas, dan contoh baris sintetis yang valid. Jangan mengarang nama kolom yang tidak diterima aplikasi atau mengisi nilai kosong dengan nol tanpa aturan.

Di dialog impor, tampilkan petunjuk singkat:

- Kolom wajib dan opsional, ID unik, skala/satuan C1–C9, satuan biaya dan koordinat jika digunakan.
- Delimiter, encoding, format desimal dan aturan quoting yang benar-benar didukung parser. Jelaskan cara menyimpan dari Excel jika relevan.
- Contoh baris sesuai template; label bahwa contoh bukan hasil survei.

Alur: pilih file → parsing → validasi schema dan aturan bisnis → preview jumlah baris dan error → konfirmasi impor → simpan. Bedakan data baru dan data yang berpotensi menimpa ID lama. Jangan menimpa data tanpa konfirmasi. Jika tidak valid, tampilkan nomor baris, nama kolom, alasan dan cara memperbaiki; blokir commit, pertahankan state lama. Gunakan parser CSV existing, bukan split koma manual. Terapkan batas ukuran yang sesuai; escape CSV formula injection pada ekspor teks jika relevan.

**Acceptance:** template yang diunduh dapat langsung diimpor; uji file valid, header salah, duplicate ID, nilai di luar skala, missing required, quoted comma, file kosong, cancel dan rollback. Impor gagal tidak mengubah dataset/skenario aktif.

## 4. Pembobotan — ranking bobot dan trace AHP yang konsisten

### PB-01 — Nomor urut bobot kriteria TOPSIS

Tambahkan kolom **Peringkat** di tabel bobot kriteria TOPSIS. Urutkan tampilan berdasarkan bobot global menurun; label kode, nama kriteria, bobot dan persentase jelas. Tampilkan aturan nilai seri yang konsisten (mis. peringkat sama dengan toleransi yang terdokumentasi). Sorting hanya untuk view; jangan mengubah urutan matriks, mapping ID kriteria, atau output engine. C9 tidak boleh masuk tabel bobot TOPSIS.

### PB-02 — P0: audit perbedaan row-average dan eigenvector

Laporan pengguna: beberapa langkah AHP menunjukkan angka yang tidak konsisten karena penggunaan aproksimasi rata-rata baris dan eigenvalue/eigenvector. Ini perlu diverifikasi, bukan diasumsikan sebagai bug seluruh perhitungan.

- Bedakan principal eigenvector sebagai metode memperoleh bobot, eigenvalue maksimum untuk menghitung CR, dan rata-rata baris matriks ternormalisasi sebagai pendekatan memperoleh bobot. Eigenvalue sendiri bukan vektor bobot.
- Telusuri engine dan renderer trace untuk setiap preset/model. Dokumentasikan metode yang benar-benar digunakan untuk bobot lokal, bobot global, lambda max, CI, RI dan CR. RI mengikuti ukuran matriks masing-masing; matriks 1–2 ditangani khusus. Paper mensyaratkan CR < 0,10.
- Gunakan satu hasil perhitungan/trace yang dihasilkan oleh engine untuk setiap run, bukan hitung ulang versi UI dengan algoritma berbeda. Seluruh tabel, grafik, bobot TOPSIS dan consistency summary membaca output yang sesuai dengan model aktif.
- Jika engine memakai principal eigenvector/power iteration, tunjukkan langkah yang merepresentasikan metode itu; matriks normalisasi kolom dan rata-rata baris boleh tetap tersedia sebagai pembanding yang diberi label **aproksimasi**, bukan mengklaim hasil tersebut adalah bobot final eigenvector.
- Jika preset paper menggunakan metode berbeda, pertahankan metode dan fixture masing-masing. Jangan menyeragamkan dua model secara paksa sehingga hasil paper bergeser. Jika perlu perubahan algoritma penelitian, sajikan selisih sebelum/sesudah dan minta persetujuan terlebih dahulu.
- Hitung dengan presisi internal penuh, pembulatan hanya pada tampilan; gunakan keterangan bahwa pembulatan dapat menyebabkan selisih digit terakhir.

**Acceptance:** bobot final UI = bobot yang diteruskan ke TOPSIS berdasarkan ID; trace dan CR cocok dengan engine untuk setiap matriks/model; jumlah bobot global mendekati 1; baseline dua preset terjaga dalam toleransi yang ditetapkan; uji matriks konsisten dan tidak konsisten. Laporkan metode yang akhirnya dipakai beserta alasan; jangan menyembunyikan perbedaan dengan mengurangi desimal.

## 5. Hasil — readability, explanation, continuity

### HS-01 — Jejak TOPSIS pada Peringkat Urgensi dan Fase

- Ubah jejak menjadi accordion/tab bertahap: matriks keputusan, normalisasi, terbobot, solusi ideal, jarak, preferensi. Default collapsed atau ringkasan; detail tersedia kapan diperlukan.
- Tabel desktop dan mobile: target font isi minimal 14 px, line-height sekitar 1.5, padding sel cukup, angka rata kanan dan tabular numerals, header jelas, ID alternatif sticky bila scroll horizontal. Hindari pemampatan font untuk mengejar fit layar. Header kriteria dapat memakai kode dan tooltip/keterangan nama lengkap yang dapat diakses keyboard.
- Scroll horizontal hanya di kontainer tabel, bukan seluruh halaman. Tambahkan petunjuk geser saat overflow dan area fokus keyboard yang dapat dikenali. Pertahankan presisi trace dan ekspor yang sudah tersedia.

### HS-02 — Alokasi Bertahap

Pisahkan ringkasan per fase dari penjelasan detail. Satu card per fase, heading jelas, status, total biaya/plafon, sisa anggaran, daftar lokasi, serta peringatan kesiapan bersyarat bila ada. Penjelasan menggunakan paragraf pendek atau daftar terstruktur, bukan badge dan teks yang saling bertumpuk. Tampilkan kandidat yang belum teralokasi secara terpisah. Jangan mengubah fase menjadi tanggal pemasangan pasti.

### HS-03 — Uji Sensitivitas: Skenario Bobot Setelah Ternormalisasi

Terapkan aturan tabel HS-01. Kolom kode/nama, bobot awal, bobot baru, selisih dengan satuan (poin persentase jika selisih persentase bobot), total bobot. Gunakan wrapping label, bukan mengecilkan font. Bedakan variasi relatif ±20% dari perubahan poin persentase. Jangan mengubah baseline ketika mengeksplorasi sensitivitas.

### HS-04 — Uji Sensitivitas: Peringkat Pada Skenario Ini

Tambahkan disclosure/accordion **Mengapa peringkat berubah?** per alternatif (atau tombol chevron pada baris). Isi minimal: peringkat awal dan baru, skor TOPSIS awal dan baru, kriteria yang bobotnya diubah, perubahan bobot dan penjelasan berbasis perubahan jarak/score aktual. Jika naik, jelaskan peningkatan posisi relatif dibanding alternatif lain; jika turun, jelaskan penurunan posisi relatif; jika tetap, nyatakan posisi tidak berubah walau skor dapat berubah. Jangan mengklaim kenaikan bobot otomatis membuat alternatif naik, atau memperlakukan korelasi sebagai sebab tunggal.

Jika membutuhkan rincian faktor, gunakan matriks terbobot dan dekomposisi kuadrat jarak ke ideal positif/negatif dari trace yang benar. Jelaskan bahwa kontribusi jarak bukan kontribusi linear terhadap skor. Contoh format dinamis: `Peringkat {awal} → {baru}; skor {awal} → {baru}. Setelah perubahan bobot {kriteria}, posisi relatif alternatif ini [naik/turun/tetap] dibandingkan kandidat lain.` Tambahkan detail numerik jika tersedia; jangan membuat alasan fiktif. Tangani tie dan baseline identik. Dropdown tidak mengubah bobot atau state analisis.

### HS-05 — Buka Skenario Saya tanpa pindah dashboard

Dari `/hasil`, ketika pengguna memilih **Buka Skenario Saya**, tetap berada di route Hasil dan pertahankan tab/subpanel aktif yang masih valid. Jika route menggunakan query parameter untuk panel, pertahankan parameter yang relevan; hindari `router.push('/dashboard')` yang tidak diperlukan. Gunakan modal/picker atau state update store yang sudah ada. Jika draft belum mempunyai hasil valid, tampilkan empty/stale state di Hasil dan CTA eksplisit untuk memperbaiki input; jangan redirect otomatis. Setelah membuka skenario, hitung atau tampilkan snapshot yang sesuai, tanpa hasil skenario sebelumnya tertinggal. Pertahankan behavior browser Back/Forward yang wajar dan proteksi perubahan belum tersimpan.

**Acceptance HS:** tabel dan fase terbaca pada 360/768/1440 px tanpa overlap; detail sensitivitas mencerminkan output aktual untuk naik/turun/tetap; memilih skenario dari setiap subtab Hasil tidak pindah Dashboard; seluruh data/grafik mengikuti skenario aktif.

## 6. Urutan eksekusi dan quality gate

| Milestone | Pekerjaan | Prioritas |
|---|---|---|
| M0 | Audit HEAD, baseline tests, reproduksi map dan AHP, screenshot | P0 |
| M1 | DB-02, PB-02, HS-05: stabilitas map, trace AHP, kontinuitas state | P0 |
| M2 | DB-01/03/04: layout map-first, dropdown, pusatkan, ranking modal | P1 |
| M3 | LP-01/02: landing clean, hero, CTA | P1 |
| M4 | DK-01 dan PB-01: template CSV dan urutan bobot | P1 |
| M5 | HS-01–04: tabel, alokasi, penjelasan sensitivitas | P1 |
| M6 | Regression, responsive, accessibility, dokumentasi | P0 gate |

Jalankan `npm run verify` dan suite browser jika masih tersedia pada HEAD; gunakan perintah aktual README bila berbeda. Tambahkan regression tests untuk selection map, ranking Fase 1 vs semua alternatif, CSV template round-trip, trace AHP per preset, skenario di Hasil, dan disclosure sensitivitas. Uji desktop/mobile pada browser aktual, fresh session dan skenario tersimpan. Verifikasi tidak ada hardcode hasil, perubahan metodologi tanpa persetujuan, atau regresi fitur audit sebelumnya.

## 7. Prompt eksekusi singkat

> Implementasikan seluruh persyaratan dalam SIPRIOCCTV_UX_REVISION_ADDENDUM.md sebagai prioritas revisi terbaru. Gunakan SIPRIOCCTV_UX_AUDIT.md dan AGENT_PROMPT.md sebagai konteks tambahan, bukan untuk menimpa feedback terbaru ini. Baca paper dan aturan repository; reproduksi bug peta dan inkonsistensi trace AHP, lalu perbaiki akar masalah. Kerjakan perubahan nyata pada source code, pertahankan hasil kedua preset dan metodologi penelitian. Jalankan acceptance test, dokumentasikan perubahan dan screenshot, serta jangan push/deploy tanpa persetujuan.
