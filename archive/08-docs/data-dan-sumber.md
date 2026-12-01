# DATA & SUMBER — Jatinangor (untuk Aplikasi DSS & Paper Hasil)

**Status:** inventaris sumber sekunder publik. Belum ada observasi lapangan tim.
**Diperbarui:** 14 Nov 2026.
**Sumber kebenaran model & angka final:** `dss_revisi_markdown/dss_revisi.md`.

**Kesimpulan utama (TL;DR):**
- **Data CCTV riil ADA — tetapi di level kabupaten (ATCS Dishub) dan kampus (Unpad), bukan di level permukiman per-desa/gang.**
- Untuk CCTV **permukiman Jatinangor per-segmen (A1–A5)**: tidak tersedia publik → **diisi data dummy/simulasi** (dilabeli jelas).

---

## 1. Metode pencarian

Pencarian web (Google/websearch) dengan kata kunci berbahasa Indonesia & Inggris, antara lain:
`CCTV Jatinangor`, `CCTV Sumedang Dishub jumlah titik`, `ATCS Sumedang kamera`, `open data Sumedang CCTV`,
`pengadaan CCTV dana desa Sumedang`, `ETLE Jatinangor`, `CCTV Unpad Jatinangor`, `smart pole Sumedang CCTV`,
`robots/skripsi penempatan CCTV Jatinangor`.
Sumber yang diperiksa: portal resmi Pemkab Sumedang, BPS, E-Office Desa, jurnal ilmiah (Garuda/Unpad/Unsap),
serta media lokal.

---

## 2. Data RIIL — Demografi

Dua sumber resmi dipakai dan keduanya dicatat:

- **BPS Kabupaten Sumedang, *Kecamatan Jatinangor Dalam Angka 2024***: penduduk **lebih dari 98.000 jiwa** pada 12 desa, luas 26,20 km², kepadatan rata-rata **>3.740 jiwa/km²** (kantong permukiman mahasiswa hingga >9.300 jiwa/km²). Ini angka yang dipakai di `dss_revisi.md` dan paper hasil.
- **E-Office Desa Pemkab Sumedang (Dashboard Desa Cantik / SAKIP Desa)**: **91.469 jiwa** pada 12 desa. Selisih dengan BPS berasal dari perbedaan tahun/definisi pencatatan. Angka ini dipakai sebagai pembanding dan untuk rincian per desa.

Sumber E-Office: <https://e-officedesa.sumedangkab.go.id/dashboard_simpatik/kecamatan/37>

Rincian per desa di bawah berasal dari E-Office (total 91.469).

| Desa | Penduduk | Relevansi segmen |
|---|---:|---|
| Cipacing | 15.096 | A4 (Gang Cipacing) |
| Hegarmanah | 9.712 | A3 (Persimpangan Hegarmanah) |
| Sayang | 8.474 | A1 (Gang Kos Sayang) |
| Cisempur | 8.227 | — |
| Cikeruh | 7.848 | A2 (Ruas Cikeruh) |
| Cintamulya | 6.557 | — |
| Mekargalih | 6.378 | — |
| Cileles | 6.331 | A5 (Ruas Cileles) |
| Jatiroke | 6.314 | — |
| Cibeusi | 5.819 | — |
| Cilayung | 5.494 | — |
| Jatimukti | 5.219 | — |

Profil Desa Hegarmanah (data 2014): luas 331 Ha; perumahan 200,40 Ha (60,54%); 3 dusun / 14 RW / 52 RT;
kepadatan tertulis 1.500 jiwa/km². <http://hegarmanah-jatinangor.blogspot.com/p/profil-desa.html>

> Catatan: angka "Keluarga 377.951" & "Rumah Tidak Layak 95.300" di halaman E-Office tidak masuk akal (lebih besar dari penduduk) → glitch, jangan dikutip.

---

## 3. Data RIIL — Kriminalitas (level kecamatan)

| Periode | Nilai | Sumber |
|---|---|---|
| Jatinangor 2022 | 11 kejahatan | Kapolres Sumedang, Kabar Sumedang (31 Des 2023) |
| Jatinangor 2023 | **155 kejahatan** | idem |
| Sumedang 2023 (total) | 955 kasus | Harapan Rakyat (31 Des 2024) |
| Sumedang 2024 (total) | 436 kasus (turun) | idem |
| Polres Sumedang 2022 | 847 kejahatan, rate 70/100k, clearance 49% | BPS Jawa Barat |

Jatinangor termasuk **3 wilayah prioritas penekanan kejahatan** Sumedang (bersama Cimanggung & Sumedang Utara).
Insiden relevan: tindak kejahatan di **gang sempit Desa Hegarmanah** (Polres Sumedang).

- <https://kabarsumedang.pikiran-rakyat.com/kabar-sumedang/pr-3247536881/tiga-wilayah-di-sumedang-dengan-tingkat-kejahatan-tinggi>
- <https://www.harapanrakyat.com/2024/12/polres-sumedang-klaim-angka-kriminalitas-tahun-2024-turun-signifikan/>

---

## 4. Data RIIL — Hunian / Kos

| Item | Nilai | Sumber |
|---|---|---|
| Kamar sewa (kos) Desa Hegarmanah | **4.250 unit** | Profil Desa Hegarmanah (2014) |
| Kontrakan rumah Hegarmanah | 310 unit | idem |
| Asrama / Wisma Hegarmanah | 8 / 4 unit | idem |
| Listing kos sekitar Unpad (platform) | ~1.031 kos | Mamikos (listing, bukan sensus) |

---

## 5. Data RIIL — Penerangan Jalan (PJU)

- Jalan **Narongtong–Cileles** (Kec. Jatinangor) minim PJU → disebut rawan kejahatan; direalisasi **5 unit PJU** di Blok Legok Artaen (+5 unit di Desa Cilayung). KAPOL.ID, 12 Apr 2021.
- Opini "Minimnya Penerangan di Jatinangor dan Dampaknya terhadap Masyarakat" (SumedangTandang, 18 Apr 2023): begal, kecelakaan, jarak pandang terbatas.
- Kanal pengaduan resmi: aplikasi **SIPPUJAAN** (Dishub Kab. Sumedang).
- Penataan Jatinangor: penambahan PJU (Humas Sumedang).

---

## 6. Data RIIL — CCTV (temuan kunci!)

**Ada data CCTV riil, tetapi hanya di level kabupaten & kampus — bukan permukiman per-desa/gang.**

| Item | Nilai | Jenis | Sumber |
|---|---|---|---|
| CCTV ATCS Dishub Kab. Sumedang | **64 kamera: 23 PTZ + 41 Fix** | lalu lintas (ATCS) | Sulastri dkk. 2024, JRPA Unsap |
| CCTV lalu lintas (platform resmi) | **43 CCTV** streaming | lalu lintas | lebaran.sumedangkab.go.id/cctv |
| ATCS di kawasan perkotaan | 15 titik (tahun berjalan) | lalu lintas | Bupati Sumedang (Dony A. Munir) |
| **Kamera ETLE di depan Unpad Jatinangor** | 1 titik | tilang elektronik | Polres Sumedang (posisi dinilai kurang strategis: pelanggar melipir ke pangkalan DAMRI) |
| **Smart Pole Sumedang** (pertama di Indonesia) | CCTV + drone patroli → Command Center + 112 | keamanan kota | Pemkab Sumedang / Humas |
| **CCTV kampus Unpad Jatinangor** | **420 unit** | keamanan kampus | Medium "420 CCTV, Masih Kurang!"; cctv.unpad.net |
| Gerbang otomatis AI Unpad | 2025 | keamanan kampus | unpad.ac.id |
| Pemasangan CCTV Jatinangor | jadi perhatian Pemda, terhubung "ACTS" Pemda | kebijakan | sumedangkab.go.id "Kawasan Jatinangor Terus Ditata" |

**Yang TIDAK ada (gap):** jumlah & lokasi CCTV **resmi per desa/gang di permukiman mahasiswa Jatinangor**.
Tidak ditemukan di portal open data (data.go.id / Galura Jabar), LPSE Sumedang, Dishub, maupun Polres.
Yang beredar hanya proposal/jasa pemasangan dan CCTV kampus (internal).

### 6.1 Inventaris kamera riil Jatinangor (riset 20 Nov 2026)

Koreksi verifikasi ulang: daftar lokasi publik ATCS Dishub (64 unit) yang diperiksa **tidak memuat titik di Jatinangor** —
hanya Alun-alun, Binokasih, Cimayor, Taman Endog, dll. Ini hasil penelusuran terbatas pada satu halaman publik,
**bukan** bukti bahwa ATCS tidak melayani Jatinangor. Karena itu label lama "CCTV ATCS Simpang Sayang" pada aplikasi
**dihapus** (tidak ada dasar sumber).

| Kamera riil | Jumlah | Lokasi | Catatan |
|---|---|---|---|
| ETLE statis (Polres Sumedang + Pemda) | 1 | Jl. Raya Jatinangor, depan bank (BRI Unit Ultras Mikro/PNM; disebut juga "depan Bank BJB"/"depan Kampus Unpad") | Terpasang 20–30 Nov 2025; ±4.000 pelanggaran/hari (Korlantas, Apr 2026). Lokasi deskriptif, tanpa lat/lng resmi. Sumber: Koran Gala, Radar Sumedang, Korlantas |
| CCTV Desa Hegarmanah | tidak dirinci | Sekitar Jalan Cigede, Hegarmanah (jalur Hegarmanah–Cikeruh) | Untuk memantau pembuang sampah liar (Kades Hegarmanah, Radar Sumedang 19 Nov 2025) |
| CCTV APBD Pemda di Jatinangor | tidak dirinci | Kawasan Jatinangor; terhubung pusat kendali, rencana integrasi ETLE | Bupati Dony A. Munir, Tribun Jabar 7 Agu 2026 |
| CCTV kampus Unpad | 420 | Area Unpad Jatinangor | Internal kampus (cctv.unpad.net) |
| Smart Pole Sumedang | 1 kawasan | Sumedang Kota (bukan Jatinangor) | Pemkab Sumedang |

**Implikasi aplikasi:** `cctv-eksisting.sim.json` memuat 2 kamera — 1 **riil** (ETLE, ditandai `kepastian: "riil"`) dan 1 **simulasi** (komersial Simpang Sayang, `kepastian: "simulasi"`).

---

## 7. Data DUMMY — CCTV permukiman per segmen (SIMULASI)

Karena data per-gang tidak ada, sel CCTV permukiman diisi **data simulasi** untuk model. Angka di bawah
**bukan data lapangan** dan harus digantikan hasil survei. Titik ETLE depan Unpad (nyata) dicatat sebagai
referensi keberadaan CCTV di koridor utama.

| id | Segmen | Desa | Titik CCTV eksisting `[SIMULASI]` | Jenis | Tahun `[SIM]` | Status |
|---|---|---|---:|---|---|---|
| S1 | A1 Gang Kos Sayang | Sayang | 0 | — | — | tidak ada kamera di dalam gang |
| S2 | A2 Ruas Jalan Cikeruh | Cikeruh | 2 | bullet (swasta/RT) | 2022 | menutupi koridor, bukan gang |
| S3 | A3 Persimpangan Hegarmanah | Hegarmanah | 1 (+1 ETLE nyata di koridor Unpad) | PTZ / ETLE | 2023 | simpul jalan utama |
| S4 | A4 Gang Cipacing | Cipacing | 0 | — | — | blind spot |
| S5 | A5 Ruas Jalan Cileles | Cileles | 1 | bullet | 2021 | parsial (pasca-pasang PJU) |

> Kolom `[SIMULASI]` wajib ditandai di paper sebagai data buatan. Dataset ini dapat
> diperluas ke **12 desa** — dan **sudah diimplementasikan** di aplikasi sebagai skenario
> terpisah (pemilih *Dataset* → "12 Desa (Simulasi)"), tanpa mengubah hasil resmi 5 segmen.

---

## 8. Pemetaan ke kriteria C1–C9 & status data

| Kode | Kriteria | Status data | Sumber |
|---|---|---|---|
| C1 | Riwayat kerawanan | Data riil agregat tingkat kecamatan; nilai per segmen masih simulasi | §3 |
| C2 | Mobilitas malam | Estimasi (paper V/C PDF terkunci) | JITEKS/MITEKS 2026 |
| C3 | Defisiensi PJU | **RIIL** kualitatif (Cileles terburuk) | §5 |
| C4 | Efisiensi coverage | Estimasi | — |
| C5 | Kepadatan kos | **RIIL** sebagian (Hegarmanah 4.250) | §4 |
| C6 | Derajat simpul | Estimasi | — |
| C7 | Gap CCTV eksisting | **RIIL sebagian** (ETLE Unpad) + **SIMULASI** per gang | §6, §7 |
| C8 | POI rentan | Estimasi | — |
| C9 | Kelayakan tiang/listrik | Estimasi | — |
| — | Biaya RAB/titik | Estimasi (pasar Rp1,3–8 jt) | vendor |

Sumber C1, C3, C5, dan C7 memberi konteks awal. Nilai C1–C8 per segmen pada matriks perlu diverifikasi dengan pengukuran di §10.1.

**Catatan implementasi C9:** `dss_revisi.md` menetapkan C9 dan RAB sebagai kendala kelayakan serta anggaran, dengan C9 berskala 1–5. Aplikasi memakai C9 ≥ 3 sebagai ambang kelayakan **operasional** pada tahap alokasi, bukan sebagai aturan numerik yang dikutip verbatim dari naskah kanonik. Nilai C9 per segmen tetap berstatus estimasi sampai survei kesiapan tiang, listrik, dan jaringan dilakukan. Pada aplikasi modern `07-webapp/`, alternatif dengan C9 < 3 tidak gugur permanen, melainkan ditunda ke Fase 2+ dengan catatan peringatan kesiapan tiang/listrik.

---

## 9. Struktur Berkas Data Digital dalam Aplikasi

Sistem mengorganisasikan dataset digital ke dalam dua preset dan berkas spasial pendukung:

1. **`Dataset_Ilustratif_DSS_CCTV_Jatinangor.xlsx` (Berkas Induk Excel):**
   - Berisi 10 sheets: `kriteria`, `alternatif`, `nilai_kriteria`, `ahp_pairwise` (Pemerintah, Kampus, Warga), `ahp_agregat`, `hasil_ahp`, `topsis_normalisasi`, `topsis_terbobot`, `hasil_topsis`, `alokasi_anggaran`, dan `sensitivitas`.
   - Menggunakan model AHP hierarki 3 klaster (Risiko, Paparan, Spasial) dengan agregasi rata-rata geometrik 3 kelompok pemangku kepentingan.

2. **`07-webapp/data/ilustratif.json` (Preset Default Aplikasi Modern):**
   - Hasil ekstraksi otomatis dari Excel via `07-webapp/scripts/import-xlsx.py`.
   - Menghasilkan bobot global C1 31,56%, C3 19,88%, C2 16,14%, C5 10,50%, C8 6,83%, C4 6,81%, C7 5,17%, C6 3,11%.
   - Menghasilkan nilai TOPSIS $CC$: $A_3$ ($0{,}7674$) > $A_1$ ($0{,}5650$) > $A_4$ ($0{,}4287$) > $A_2$ ($0{,}4128$) > $A_5$ ($0{,}1397$).
   - Alokasi anggaran: Fase 1 $\{A_3, A_1\}$ Rp14,0 Jt, Fase 2 $\{A_4, A_2\}$ Rp12,5 Jt, Fase 3 $\{A_5\}$ Rp5,5 Jt.

3. **`07-webapp/data/naskah-uts.json` (Preset Kanonik Naskah UTS & Paper Hasil):**
   - Merefleksikan model numerik kanonik AHP datar $8 \times 8$ dari `dss_revisi_markdown/dss_revisi.md`.
   - Menghasilkan bobot global C1 23,95%, C2=C3 14,29%, C5=C8 12,45%, C7 9,74%, C4 7,70%, C6 5,15%.
   - Menghasilkan nilai TOPSIS $CC$: $A_3$ ($0{,}6445$) > $A_1$ ($0{,}5774$) > $A_4$ ($0{,}4995$) > $A_2$ ($0{,}4638$) > $A_5$ ($0{,}1820$).

4. **`07-webapp/data/cctv-eksisting.sim.json`, `jalan.sim.json`, `referensi.riil.json`:**
   - `cctv-eksisting.sim.json`: 2 kamera — 1 **riil** (ETLE Jatinangor; lokasi deskriptif, `kepastian: "riil"`) dan 1 **simulasi** (komersial Simpang Sayang, `kepastian: "simulasi"`).
   - `jalan.sim.json`: geometri koridor jalan (polyline) untuk peta GIS/2D.
   - `referensi.riil.json`: titik referensi dunia nyata (Kampus Unpad, Gerbang ITB, Gerbang IPDN, Halte Metro Jabar Trans Unpad, Simpang Sayang) dari OpenStreetMap sebagai konteks spasial di peta GIS.
   - Koordinat segmen A1–A5 diselaraskan ke lokasi nyata OpenStreetMap (A1 ≈ simpang Jl. Sayang; A3 tepat di Jl. Hegarmanah; A5 ≈ Desa Cileles). Nilai C7 tetap **estimasi dataset**, bukan diturunkan dari koordinat peta. Catatan A5: diposisikan di pendekatan Desa Cileles, sedangkan deskripsi tipologi paper ("lingkar timur kampus") tetap berlaku sebagai peran koridor.

---

## 10. Gap & rencana validasi lapangan

- **CCTV permukiman per-gang** → belum ada; perlu survei GPS titik kamera eksisting.
- **C2 mobilitas malam** → perlu counting pejalan/kendaraan malam.
- **C3 defisiensi PJU** → perlu skoring per segmen.
- **C8 POI rentan** → perlu pemetaan radius 150 m.
- **RAB** → perlu penawaran/estimasi tiang & kabel per lokasi.
- Sumber potensial berikutnya: **(a)** Polres Sumedang (data ETLE & titik kamera), **(b)** Dishub Sumedang (peta ATCS),
  **(c)** Pemerintah Desa (proposal CCTV & RAB), **(d)** dokumen "Pemeriksaan dan Penambahan CCTV Jatinangor" (perlu ditelusuri).

### 10.1 Daftar kandidat survei A1–A10

Daftar ini mencatat lokasi yang dapat ditinjau serta bukti awalnya. Kolom fokus cek menunjukkan prioritas kunjungan awal. Setiap segmen yang akhirnya dibandingkan perlu data C1–C8 dengan definisi dan periode pengukuran yang sama. Nilai per segmen yang berasal dari skenario uji diberi label **[SIMULASI]**.

| Kandidat acuan | Bukti lokasi dan keputusan survei | Fokus cek awal |
|---|---|---|
| **A1 · Gang Kos Sayang** | Titik acuan berada di Jalan Sayang, dekat pertemuan dengan Jalan Raya Jatinangor dan Jalan Itjang Djoedibarie. Tetapkan gang kos publik yang keluar ke koridor itu dan catat batasnya. [Jalan Sayang di OSM](https://www.openstreetmap.org/way/644249032) | C5, C3, C7 |
| **A2 · Ruas Jalan Cikeruh** | Titik acuan berada dekat Gang Ciseke. Survei bersama A6 dan cocokkan batas keduanya sebelum mengisi matriks. [Gang Ciseke di OSM](https://www.openstreetmap.org/way/333014198) | C2, C5, C8 |
| **A3 · Persimpangan Hegarmanah** | Titik acuan dekat Jalan Hegarmanah. Tandai simpang yang dimaksud, hitung cabang publik yang benar-benar bertemu di simpang, dan petakan fasilitas sekitarnya. [Jalan Hegarmanah di OSM](https://www.openstreetmap.org/way/332811772) | C6, C8, C2 |
| **A4 · Gang Cipacing** | Titik acuan berada sekitar 50 m dari jalan terpetakan terdekat pada cek OSM. Nama dan batas gang perlu dipastikan bersama RT/RW sebelum menilai penerangan atau kamera aktif. [Peta sekitar pin acuan](https://www.openstreetmap.org/?mlat=-6.9428&mlon=107.7622#map=18/-6.9428/107.7622) | C3, C7, C5 |
| **A5 · Ruas Jalan Cileles** | Titik acuan dekat Jalan Cikuda. Gunakan Jalan Cikuda sebagai patokan, lalu tetapkan awal dan akhir segmen di sisi Cileles. [Jalan Cikuda di OSM](https://www.openstreetmap.org/way/131952664) | C2, C3, C7 |

| Kandidat tambahan | Bukti lokasi dan keputusan survei | Fokus cek awal |
|---|---|---|
| **A6 · Jalan Ciseke RW 03, Cikeruh** | RKPD menamai Jalan Ciseke, Dusun Warungkalde RW 03 dalam usulan rehabilitasi jalan. Pengelola Pondok Indah pernah mencantumkan alamat kos mahasiswa di RW yang sama. Patokan Putra Sawargi Ciseke Besar berjarak sekitar 118 m dari pin A2 dalam garis lurus. Jika batas surveinya sama atau bertumpang tindih secara substantif, gunakan satu segmen Ciseke. [RKPD Sumedang 2025, hlm. V-846](https://jdih.sumedangkab.go.id/file/2024PB3211026.pdf) · [Alamat historis Pondok Indah](https://kostpondokindah.wordpress.com/) · [Patokan Ciseke di Maps](https://www.google.com/maps/search/?api=1&query=-6.9338893%2C107.7757387) · [Pin A2](../../07-webapp/data/naskah-uts.json) | C2, C5, C8 |
| **A7 · Jalan Caringin, Sayang** | SMKS Padjadjaran tercatat di Caringin Regency 2. Polda Jabar mendokumentasikan penanganan jalan di jalur Caringin pada 2025. Gunakan sekolah sebagai patokan untuk meninjau akses publik dari permukiman. [Pusdatin Kemendikdasmen](https://referensi.data.kemendikdasmen.go.id/pendidikan/npsn/20271226) · [Polda Jabar](https://tribratanews.jabar.polri.go.id/brimob-polda-jabar-sinergi-dengan-pemkab-sumedang-perbaiki-jalan-berlubang/) | C2, C5, C8 |
| **A8 · Akses Wangsa Rajasa, Cibeusi** | Catatan patroli menyebut perumahan ini. Alamat usaha dalam kompleks memberi patokan Jalan GKPN No. 16. Cek pertemuan akses perumahan dengan jalan umum, penggunaan jalur oleh mahasiswa, dan kamera yang aktif di sekitar lokasi. [Humas Polri](https://humas.polri.go.id/news/detail/2293790-patroli-sabtu-malam-1-regu-spp-brimob-jabar-intensifkan-operasi-pekat-lodaya-2026-di-wilayah-jatinangor) · [Alamat usaha di kompleks](https://sabangunan.com/contact/) | C2, C5, C7 |
| **A9 · Halte IPDN B** | Titik halte terpetakan dan tercatat sebagai pemberhentian angkutan. Gunakan sebagai pembanding jalur transportasi publik. Cek hubungan jalur pejalan kaki di sekitar halte dengan akses hunian mahasiswa. [Halte di OSM](https://www.openstreetmap.org/node/11711185189) · [ModaHub](https://modahub.petakpeta.com/pemberhentian/bandung_raya/BDG_11711185189/ipdn-b) | C2, C4, C8 |
| **A10 · Belokan depan SMPN 1 Jatinangor, Hegarmanah** | Alamat sekolah tercatat di Jalan Raya Bandung–Sumedang Km 22. Laporan pengaturan arus menyebut belokan depannya. Gunakan sebagai pembanding koridor pendidikan dan cek arus pejalan kaki malam. [Pusdatin Kemendikdasmen](https://referensi.data.kemendikdasmen.go.id/pendidikan/npsn/20208435) · [Laporan pengaturan lalu lintas](https://sumedang.jabarekspres.com/2024/12/09/polisi-atur-lalu-lintas-cegah-kemacetan-di-jatinangor/) | C2, C4, C6 |

| Kriteria | Bukti yang perlu dicatat di setiap segmen |
|---|---|
| **C1 · Kerawanan** | Catat insiden kriminalitas atau kecelakaan yang bisa diatribusikan ke segmen. Gunakan periode tahunan yang sama dan bagi dengan panjang segmen dalam kilometer. Tandai data belum tersedia jika rekap hanya mencakup kecamatan. |
| **C2 · Mobilitas malam** | Amati arus pukul 18.00–24.00 dengan jadwal yang konsisten. Pisahkan catatan orang dan kendaraan, lalu laporkan rata-rata orang per jam. |
| **C3 · Defisiensi PJU** | Amati kondisi lampu dan penerangan malam dengan rubrik skor 1–5. |
| **C4 · Cakupan calon kamera** | Perkirakan luas jalan yang terlihat per kamera dalam meter persegi. Catat halangan dan asumsi sudut pandang. |
| **C5 · Kepadatan kos** | Hitung kamar kos aktif dan bagi dengan panjang segmen dalam kilometer seperti pada C1. |
| **C6 · Derajat simpul** | Hitung cabang persimpangan yang bertemu pada segmen yang disurvei dan cek aksesnya di lapangan. |
| **C7 · Jarak ke CCTV aktif** | Ukur jarak dalam meter dari titik tengah segmen ke kamera terdekat yang terkonfirmasi aktif. Tandai inventaris yang belum lengkap. |
| **C8 · Fasilitas rentan** | Hitung fasilitas yang memenuhi kategori Tabel VII dalam radius 150 m. Patokan seperti sekolah atau halte tetap dicatat sebagai konteks lokasi dan dicek terhadap kategori yang dipakai. |

[Definisi C1–C8 pada Tabel VII](../dss_revisi_markdown/assets/tabel_6_7.png) · [Instrumen survei](instrumen-survei-lapangan.md)

### 10.2 Usulan titik yang tampil di web

**Keputusan untuk A1–A5 pada daftar survei awal**

| Titik di simulasi UTS | Keputusan untuk peta utama | Dasar |
|---|---|---|
| A1 · Gang Kos Sayang | Tahan sampai segmennya ditemukan. | Pin mengacu ke Jalan Sayang. Gang kos dan batasnya belum teridentifikasi. |
| A2 · Ruas Jalan Cikeruh | Ganti dengan A6 · Jalan Ciseke RW 03 untuk daftar awal. | A6 punya nama jalan dan RW yang terdokumentasi. Periksa batas keduanya saat survei sebelum mempertimbangkan dua kandidat terpisah. |
| A3 · Persimpangan Hegarmanah | Tahan sampai simpangnya ditentukan. | Nama jalan dapat ditelusuri, sedangkan simpang dan cabang yang dipakai untuk C6 belum dipastikan. |
| A4 · Gang Cipacing | Keluarkan dari daftar survei awal. | Nama dan letak gang perlu dikonfirmasi sebelum kandidat ditinjau kembali. |
| A5 · Ruas Jalan Cileles | Tahan sampai segmennya ditentukan. | Jalan Cikuda memberi patokan awal. Batas segmen dan penggunaan jalur oleh penghuni kos perlu dibuktikan. |

**Tampilan Dashboard**

- **Kandidat Survei** menjadi tampilan awal. Peta dan daftar di sampingnya menampilkan tiga kandidat, yaitu A6 Jalan Ciseke RW 03, A7 akses Caringin Regency 2, dan A8 akses Wangsa Rajasa dari Jalan GKPN. Beri simbol berbeda untuk dua patokan sekitar, yaitu A9 Halte IPDN B dan A10 belokan depan SMPN 1.
- Saat kandidat dipilih, tampilkan alasan pemilihan, tautan sumber, dan status pengukuran C1–C8. Gunakan label **Patokan sementara** jika koordinat merujuk ke tempat orientasi, serta **Belum diukur** untuk nilai tanpa hasil survei.
- **Simulasi UTS** menampilkan A1–A5 dan hasil perhitungan naskah dengan label **[SIMULASI]**. Hasil empiris untuk kandidat survei dapat dihitung setelah batas segmen dan nilai C1–C8 terverifikasi. C9 dan RAB dipakai saat menyusun fase pemasangan.

### 10.3 Kandidat tambahan A11–A15

| Kandidat | Patokan dan alasan survei | Fokus pengukuran awal |
|---|---|---|
| **A11 · Akses Puri Indah, Dusun Ciawi RW 07, Cikeruh** | Pilih akses jalan lingkungan ke Puri Indah. Studi lapangan Unpad mendokumentasikan hunian mahasiswa dan memuat peta lingkungan. RW 07 berada di Dusun Ciawi, sedangkan kandidat A6 berada di RW 03 Dusun Warungkalde. [Studi lapangan dan peta, Gambar 1](https://journals.unpad.ac.id/share/article/download/16144/8339) · [Cari Puri Indah di Maps](https://www.google.com/maps/search/?api=1&query=Puri+Indah+Cikeruh+Jatinangor) | **C5** jumlah kamar kos aktif per km dan **C2** mobilitas malam di akses yang dipilih. |
| **A12 · Jalan Sukawening RT 04/RW 06, Hegarmanah** | Tinjau jalan publik di sekitar Pondok Laa Syaibirah. Daftar hunian mencantumkan alamat kos tersebut, dan FMIPA Unpad mendokumentasikan kegiatan di Dusun Sukawening RW 06. Fokusnya jalan lingkungan Sukawening. [Daftar hunian Jatinangor](https://cdnc.heyzine.com/files/uploaded/v2/30f263139b243fa3cceba5c15e2e98dd95c56c7e.pdf) · [FMIPA Unpad](https://fmipa.unpad.ac.id/departemen-matematika-fmipa-unpad-serahkan-bantuan-kepada-paud-dan-taman-bacaan-desa-hegarmanah-kecamatan-jatinangor/) · [Cari patokan di Maps](https://www.google.com/maps/search/?api=1&query=Pondok+Laa+Syaibirah+Sukawening+Hegarmanah) | **C5** kamar kos aktif, **C2** mobilitas malam, dan **C3** penerangan jalan. |
| **A13 · Pertigaan dekat Darul Fatwa, RT 05/RW 05 Jatiroke** | Pokok pikiran DPRD menyebut pertigaan dekat SMA/SMK Darul Fatwa pada usulan PJU nomor 75. Alamat sekolah menjadi patokan untuk mencari pertigaan yang dimaksud. Konfirmasi kaitannya dengan jalur hunian mahasiswa. [Dokumen DPRD, usulan 75](https://jdih-dprd.sumedangkab.go.id/produk-hukum/keputusan-pimpinan-dewan-perwakilan-rakyat-daerah-kabupaten-sumedang-nomor-09-tahun-2026-tentang-pokok-pokok-pikiran-dewan-perwakilan-rakyat-daerah-kabupaten-sumedang/download) · [Alamat resmi sekolah](https://referensi.data.kemendikdasmen.go.id/pendidikan/npsn/20235618) | **C3** kondisi penerangan malam dan **C6** jumlah cabang yang terhubung. |
| **A14 · Jalur Taraju–Kiaraberes, sisi Cipacing** | Tinjau bagian masuk Dusun Kiaraberes di sisi Cipacing. Usulan PJU nomor 83 menyebut jalur Taraju ke arah Kiaraberes. Gunakan sebagai opsi survei yang lebih spesifik untuk Cipacing dan cek keterkaitan jalurnya dengan hunian mahasiswa. [Dokumen DPRD, usulan 83](https://jdih-dprd.sumedangkab.go.id/produk-hukum/keputusan-pimpinan-dewan-perwakilan-rakyat-daerah-kabupaten-sumedang-nomor-09-tahun-2026-tentang-pokok-pokok-pikiran-dewan-perwakilan-rakyat-daerah-kabupaten-sumedang/download) · [Cari Dusun Kiaraberes di Maps](https://www.google.com/maps/search/?api=1&query=Dusun+Kiaraberes+Cipacing+Jatinangor) | **C3** penerangan yang berfungsi dan **C2** arus malam pada segmen yang dipilih. |
| **A15 · Jalur pejalan kaki di luar Gerbang D Unpad** | Gunakan Tugu Makalangan sebagai patokan. Unpad mendokumentasikan Gerbang D sebagai akses pejalan kaki. Survei bagian luar kampus yang dipakai untuk menuju hunian. Cek batas segmennya terhadap A6 dan kondisi pengawasan yang sudah ada. [Identifikasi Gerbang D](https://fk.unpad.ac.id/rekayasa-akses-jalan-pkkmb-2026-unpad/) · [Fungsi akses gerbang](https://pk3l.unpad.ac.id/trasportation/) · [Cari Tugu Makalangan di Maps](https://www.google.com/maps/search/?api=1&query=Tugu+Makalangan+Unpad+Jatinangor) | **C2** arus pejalan kaki malam dan **C7** jarak ke kamera aktif. |

Mulai dari A11 dan A12 karena sumber awal keduanya mendokumentasikan hunian. A13 dan A14 memberi lokasi spesifik untuk meninjau penerangan. A15 memberi pembanding untuk jalur kampus ke hunian. Kelimanya berstatus **kandidat tambahan**. Usulan PJU memberi petunjuk lokasi survei. Kondisi lampu, batas segmen, dan seluruh nilai C1–C8 perlu diverifikasi sebelum perankingan.

### 10.4 Audit koordinat web A1–A15

Pemeriksaan peta 27 November 2026 membandingkan pin kedua preset dengan geometri jalan OpenStreetMap. Jarak di bawah adalah jarak garis lurus terpendek ke geometri yang disebut. Koordinat ditulis sebagai lintang, bujur (WGS84).

| Titik | Koordinat atau patokan yang dicek | Status di web |
|---|---|---|
| A1 | `-6.9335, 107.7733` berada pada koridor Jalan Sayang, kurang dari 1 m dari [way 644249032](https://www.openstreetmap.org/way/644249032). | Pin simulasi. Nama dan batas gang kos perlu diperiksa. |
| A2 | `-6.9340, 107.7768` berjarak sekitar 35 m dari [Gang Ciseke, way 333014198](https://www.openstreetmap.org/way/333014198). | Pin simulasi. Cek apakah segmennya bertumpang tindih dengan A6. |
| A3 | `-6.9336, 107.7783` berjarak sekitar 6 m dari [Jalan Hegarmanah, way 332811772](https://www.openstreetmap.org/way/332811772). | Pin simulasi. Identifikasi simpang dan cabang sebelum mengukur C6. |
| A4 | `-6.9428, 107.7622` berjarak sekitar 50 m dari [jalan permukiman terdekat yang terpetakan, way 698302260](https://www.openstreetmap.org/way/698302260). | Pin simulasi. Posisi gang belum terverifikasi. |
| A5 | `-6.9118, 107.7774` berjarak sekitar 3 m dari [Jalan Cikuda, way 131952664](https://www.openstreetmap.org/way/131952664). | Pin simulasi. Tetapkan ruas di sisi Cileles. |
| A6 | Patokan `-6.9338893, 107.7757387` berjarak sekitar 11 m dari [Gang Ciseke, way 333014199](https://www.openstreetmap.org/way/333014199). [RKPD Sumedang 2025](https://jdih.sumedangkab.go.id/file/2024PB3211026.pdf) menyebut Jalan Ciseke di RW 03. | Draf mengisi identitas. Koordinat segmen diisi pengguna. |
| A7 | `-6.9402, 107.7686` adalah koordinat [SMKS Padjadjaran](https://referensi.data.kemendikdasmen.go.id/pendidikan/npsn/20271226). | Patokan peta. Akses Caringin Regency 2 perlu ditentukan. |
| A8 | `-6.9413093, 107.7646555` adalah patokan [kompleks Wangsa Rajasa di Maps](https://maps.app.goo.gl/MAkTfp3V1S8C557r8) dari [daftar properti](https://bookingrumah.com/detail/ba9263f3-c089-4685-95c6-1ab9e6899bb1). [Humas Polri](https://humas.polri.go.id/news/detail/2293790-patroli-sabtu-malam-1-regu-spp-brimob-jabar-intensifkan-operasi-pekat-lodaya-2026-di-wilayah-jatinangor) mengidentifikasi perumahan di Cibeusi. | Patokan peta. Koordinat akses dari Jalan GKPN diisi pengguna. |
| A9 | `-6.9358193, 107.7651070` adalah titik halte IPDN B menurut [API OpenStreetMap, node 11711185189](https://api.openstreetmap.org/api/0.6/node/11711185189.json). [ModaHub](https://modahub.petakpeta.com/pemberhentian/bandung_raya/BDG_11711185189/ipdn-b) mencatat halte yang sama. | Koordinat halte diisi otomatis pada draf dan dapat diedit. |
| A10 | `-6.9306, 107.7801` adalah koordinat [SMPN 1 Jatinangor](https://referensi.data.kemendikdasmen.go.id/pendidikan/npsn/20208435). [Polsek](https://humas.polri.go.id/news/detail/2099040-unit-lantas-polsek-jatinangor-gelar-pengaturan-lalu-lintas-pelayanan-pagi) menyebut pengaturan arus di depan sekolah. | Patokan peta. Koordinat belokan diisi pengguna. |

Kelima kandidat tambahan tersedia sebagai pilihan pengisian draf di **Dashboard → Tambah titik**. Pengguna menyimpan kandidat satu per satu ke skenario setelah lokasi, C1–C9, dan biaya lengkap. Pengukuran lapangan dan pemilihan posisi pemasangan tetap diperlukan sebelum hasil digunakan di lapangan.

#### Patokan koordinat kandidat tambahan di web

Koordinat berikut dipakai hanya untuk membantu membuka peta dan mengisi draf. Sumber publik memverifikasi patokan lokasi atau konteksnya, bukan batas segmen CCTV, skor C1–C9, maupun RAB. Agar alurnya bisa langsung dicoba, dialog mengisi **template nilai `[SIMULASI]`** saat kandidat dipilih. Template ini bukan hasil observasi dan wajib diganti atau dikonfirmasi sebelum dipakai sebagai hasil empiris.

| Titik | Koordinat WGS84 | Patokan yang diverifikasi | Status |
|---|---:|---|---|
| A11 | `-6.9411753, 107.7764118` | Puri Indah Residence, sekitar Dusun Ciawi RW 07, Cikeruh; konteks hunian mahasiswa didokumentasikan dalam studi Unpad. [OSM](https://www.openstreetmap.org/way/332864651) · [Studi Unpad](https://journals.unpad.ac.id/share/article/download/16144/8339) | Patokan peta, bukan titik pemasangan final |
| A12 | `-6.9318, 107.7809` | Alamat publik Jalan Sukawening RT 03/RW 06, Hegarmanah. [Sumber alamat](https://www.sejarahalamat.com/jl-sukawening-no-13-rt-03-rw-06-hegarmanah-jatinangor-hegarmanah-jatinangor-kabupaten-sumedang-jawa-barat-45363) | Patokan alamat, bukan batas segmen |
| A13 | `-6.9395, 107.7896` | SMAS Darul Fatwa Jatinangor, Jatiroke; koordinat dan identitas sekolah tercatat di data pendidikan resmi. [Kemendikdasmen](https://referensi.data.kemendikdasmen.go.id/pendidikan/npsn/20235618) | Patokan fasilitas, pertigaan perlu ditentukan |
| A14 | `-6.9452, 107.7675` | SMKS PUI Jatinangor, Kiaraberes, Cipacing; jalur Taraju–Kiaraberes juga muncul dalam usulan PJU DPRD. [Kemendikdasmen](https://referensi.data.kemendikdasmen.go.id/pendidikan/npsn/69939325) · [DPRD Sumedang](https://jdih-dprd.sumedangkab.go.id/produk-hukum/keputusan-pimpinan-dewan-perwakilan-rakyat-daerah-kabupaten-sumedang-nomor-09-tahun-2026-tentang-pokok-pokok-pikiran-dewan-perwakilan-rakyat-daerah-kabupaten-sumedang/download) | Patokan fasilitas/koridor, bukan titik lampu final |
| A15 | `-6.931553, 107.77583` | Halte/Pintu D Unpad di Jalan Raya Jatinangor; PK3L Unpad menyebut Gerbang D sebagai akses pejalan kaki 24 jam. [World Bank project document](https://documents1.worldbank.org/curated/en/099122125220511323/pdf/P169548-0e8e3865-1ab0-4b91-a706-7bd30fbf4c11.pdf) · [PK3L Unpad](https://pk3l.unpad.ac.id/trasportation/) | Patokan halte/gerbang, segmen luar gerbang perlu ditentukan |

Template nilai awal yang muncul setelah kandidat dipilih (seluruhnya **[SIMULASI]**) adalah:

| Titik | C1 | C2 | C3 | C4 | C5 | C6 | C7 | C8 | C9 | Biaya (juta Rp) |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| A6 | 3,2 | 95 | 4 | 360 | 38 | 2 | 420 | 5 | 3 | 6,5 |
| A7 | 2,8 | 110 | 3 | 390 | 42 | 3 | 350 | 6 | 4 | 6,0 |
| A8 | 2,5 | 80 | 3 | 420 | 55 | 2 | 300 | 4 | 4 | 6,2 |
| A9 | 2,1 | 160 | 2 | 510 | 18 | 4 | 180 | 8 | 5 | 5,5 |
| A10 | 2,9 | 140 | 4 | 450 | 32 | 3 | 280 | 7 | 4 | 6,8 |
| A11 | 3,4 | 105 | 4 | 370 | 48 | 2 | 410 | 6 | 3 | 6,7 |
| A12 | 3,0 | 90 | 4 | 340 | 44 | 2 | 460 | 5 | 3 | 6,4 |
| A13 | 2,4 | 125 | 3 | 480 | 26 | 4 | 330 | 8 | 4 | 6,1 |
| A14 | 3,1 | 75 | 5 | 320 | 22 | 3 | 520 | 4 | 2 | 7,2 |
| A15 | 2,0 | 190 | 2 | 560 | 14 | 5 | 140 | 9 | 5 | 5,8 |

Angka di tabel ini hanya fixture interaksi agar pengguna dapat langsung melihat TOPSIS dan alokasi. Jangan kutip sebagai data lapangan atau hasil internet.

---

## 11. Daftar sumber (URL)

1. E-Office Desa Sumedang (demografi): https://e-officedesa.sumedangkab.go.id/dashboard_simpatik/kecamatan/37
2. Profil Desa Hegarmanah: http://hegarmanah-jatinangor.blogspot.com/p/profil-desa.html
3. Kabar Sumedang (kriminalitas Jatinangor): https://kabarsumedang.pikiran-rakyat.com/kabar-sumedang/pr-3247536881
4. Harapan Rakyat (kriminalitas Sumedang 2024): https://www.harapanrakyat.com/2024/12/polres-sumedang-klaim-angka-kriminalitas-tahun-2024-turun-signifikan/
5. BPS Jawa Barat (kriminalitas per Polres): https://jabar.bps.go.id
6. KAPOL.ID (PJU Cileles): https://kapol.id/jalan-narongtong-cileles-minim-pju-herman-habibullah-usulan-didengar-pemda-dipasang-10-titik/
7. SumedangTandang (minim penerangan): https://sumedangtandang.com/warta/minimnya-penerangan-di-jatinangor-dan-dampaknya-terhadap-masyarakat
8. **Sulastri, L. dkk. (2024).** "Evaluasi Program Area Traffic Control System dalam Menurunkan Pelanggaran Lalu Lintas di Kabupaten Sumedang." *JRPA* 9(1). https://garuda.kemdiktisaintek.go.id/documents/detail/5553041
9. Sumedang Lebaran Realtime (CCTV lalu lintas): https://lebaran.sumedangkab.go.id/cctv
10. Pemkab Sumedang (ATCS / tata Jatinangor): https://sumedangkab.go.id
11. Polres Sumedang (ETLE depan Unpad): Instagram @polres.sumedang / rilis
12. Humas Sumedang (Smart Pole & drone): https://www.facebook.com/humassumedang1
13. Medium (CCTV Unpad 420): https://medium.com/@januarymalinda/420-cctv-masih-kurang-2fd9fef7ab34
14. CCTV Unpad (platform): https://cctv.unpad.net
15. Unpad (gerbang AI 2025): https://www.unpad.ac.id
