# Mockup & Tampilan Antarmuka Aplikasi SiPrioCCTV

Folder ini mendokumentasikan desain antarmuka, *wireframe*, dan tangkapan layar visual untuk aplikasi DSS Prioritisasi Penempatan CCTV Jatinangor.

Dokumentasi visual mencakup empat artefak penting:
1. **Desain Figma Native (High-Fidelity):** [Figma Design Canvas — SiPrioCCTV](https://www.figma.com/design/KAYBMTvny7wen9CZtxOJFO/Untitled?node-id=0-1) (Mockup 5 layar lengkap yang dapat diedit langsung di Figma).
2. **Mockup Desain Referensi:** [`../../SiPrioCCTV Jatinangor.html`](../../SiPrioCCTV%20Jatinangor.html) (Mockup 5 layar interaktif yang menjadi acuan desain UI).
3. **Implementasi Aplikasi Modern:** [`../../07-webapp/`](../../../07-webapp/) (Next.js 16 + Tailwind CSS 4 + Leaflet/OpenStreetMap, desain ArtCraft Light, beranda + 6 layar kerja).
4. **Prototipe Mandiri (Offline):** [`../../05-aplikasi/index.html`](../../05-aplikasi/index.html) (Aplikasi satu-berkas offline).

---

## 1. Artefak Tangkapan Layar Tersedia (Aplikasi Modern 07-webapp)

Seluruh tangkapan layar di bawah ini diambil langsung dari aplikasi modern Next.js 16 (`07-webapp/`) dengan resolusi retina (*device scale factor 2*):

| Berkas | Viewport | Layar / Fitur yang Ditampilkan |
|---|---:|---|
| [`mockup-beranda.png`](mockup-beranda.png) | 1440 × 1080 px | **Beranda Desktop:** wordmark ArtCraft, cuplikan Simulasi Naskah UTS, dan tombol Buka Dashboard. |
| [`mockup-beranda-mobile.png`](mockup-beranda-mobile.png) | 390 × 844 px | **Beranda Mobile:** tata letak satu kolom, menu lipat, tombol Buka Dashboard, dan cuplikan simulasi. |
| [`mockup-desktop.png`](mockup-desktop.png) | 1440 × 1080 px | **Layar 1 — Dashboard Desktop:** ringkasan Fase 1, peta GIS Leaflet/OSM, peringkat TOPSIS dengan skor disorot, dan alasan titik terpilih. |
| [`mockup-mobile.png`](mockup-mobile.png) | 390 × 844 px | **Layar 1 — Dashboard Mobile:** ringkasan Fase 1, tab Peta dan Peringkat, serta kanvas GIS. Tombol tambah titik membuka dialog dua langkah. |
| [`mockup-kriteria.png`](mockup-kriteria.png) | 1440 × 1080 px | **Layar 2 — Data Kriteria Segmen:** Matriks keputusan terkelompok 3 klaster (Risiko, Paparan, Spasial), formulir edit alternatif, dan sumber data. |
| [`mockup-ahp.png`](mockup-ahp.png) | 1440 × 1080 px | **Layar 3 — Pembobotan AHP:** Matriks perbandingan berpasangan klaster, badge konsistensi Saaty, kuesioner slider responden, dan kartu bobot global. |
| [`mockup-hasil.png`](mockup-hasil.png) | 1440 × 1080 px | **Layar 4 — Hasil TOPSIS & Anggaran:** Tabel lengkap TOPSIS ($D^+$, $D^-$, $CC$), progress bar alokasi fase, pengaturan plafon dinamis & tombol ekspor CSV. |
| [`mockup-perbandingan.png`](mockup-perbandingan.png) | 1440 × 1080 px | **Layar 5 — Bandingkan Skenario:** ringkasan acuan vs simulasi, perubahan peringkat/fase, dan plafon uji lokal. |
| [`mockup-sensitivitas.png`](mockup-sensitivitas.png) | 1440 × 1080 px | **Layar 6 — Uji Sensitivitas Bobot:** Chip kriteria interaktif, simulasi $\pm 20\%$, indikator pergeseran peringkat, dan tabel ringkasan 16 skenario. |

---

## 1.1 Tautan File Desain Figma (Live Editable Mockup)

Seluruh 5 layar telah dibangun langsung ke dalam file Figma dengan hierarki komponen native, frame auto-layout, dan token warna sistem:

- **Figma Design Link:** [SiPrioCCTV Figma Canvas (Page 1)](https://www.figma.com/design/KAYBMTvny7wen9CZtxOJFO/Untitled?node-id=0-1)
- **Node ID 3:3 (Dashboard Utama):** [Figma Node 3:3](https://www.figma.com/design/KAYBMTvny7wen9CZtxOJFO/Untitled?node-id=3-3)
- **Node ID 8:2 (Data Kriteria):** [Figma Node 8:2](https://www.figma.com/design/KAYBMTvny7wen9CZtxOJFO/Untitled?node-id=8-2)
- **Node ID 9:2 (Pembobotan AHP):** [Figma Node 9:2](https://www.figma.com/design/KAYBMTvny7wen9CZtxOJFO/Untitled?node-id=9-2)
- **Node ID 10:2 (Hasil TOPSIS & Anggaran):** [Figma Node 10:2](https://www.figma.com/design/KAYBMTvny7wen9CZtxOJFO/Untitled?node-id=10-2)
- **Node ID 11:2 (Uji Sensitivitas):** [Figma Node 11:2](https://www.figma.com/design/KAYBMTvny7wen9CZtxOJFO/Untitled?node-id=11-2)
- **Node ID 11:164 (Header & Project Overview):** [Figma Node 11:164](https://www.figma.com/design/KAYBMTvny7wen9CZtxOJFO/Untitled?node-id=11-164)

---

## 2. Struktur Beranda + 6 Layar Kerja (`07-webapp/`)

Aplikasi modern mengorganisasikan tata letak menjadi beranda publik dan 6 rute kerja independen dengan navigasi atas. Navbar memiliki empat tujuan. Hasil, Bandingkan, dan Sensitivitas berbagi navigasi lokal. Toolbar dataset tampil pada rute kerja.

0. **Beranda (`/`):**
   - Wordmark, orbit statis, cuplikan Simulasi Naskah UTS, dan tombol **Buka Dashboard**.
   - Bagian masalah, cara kerja, serta sumber dan batas data.
1. **Dashboard (`/dashboard`):**
   - Ringkasan segmen Fase 1, plafon aktif, dan status simulasi sebelum peta.
   - Peta GIS Interaktif Leaflet/OpenStreetMap dengan mode Urgensi, Kesiapan $C_9$, Gap $C_7$, serta fallback SVG 2D.
   - Peringkat dan alasan dipilih bersama lewat peta atau daftar. Di ponsel, pengguna bisa berpindah antara tab **Peta** dan **Peringkat**.
   - Tombol **Tambah titik** membuka dialog lokasi lalu penilaian. Pengguna dapat memilih kandidat survei A6–A10 atau mengisi lokasi sendiri.
2. **Data Kriteria (`/kriteria`):**
   - Matriks keputusan terkelompok berdasarkan 3 klaster (Risiko, Paparan, Spasial) serta Biaya dan $C_9$.
   - Formulir aman edit alternatif (`NumberCell.tsx`) dengan proteksi anti-blur bug.
   - Panel transparansi sumber data lapangan vs estimasi.
3. **Pembobotan AHP (`/ahp`):**
   - Matriks perbandingan klaster dan badge konsistensi ($CR$, $\lambda_{\max}$, $RI$).
   - Kuesioner slider Saaty terpandu (skala 1–9) untuk responden pakar/stakeholder.
   - Rincian kartu bobot global kriteria hasil perkalian bobot klaster $\times$ bobot lokal.
4. **Hasil TOPSIS & Alokasi Anggaran (`/hasil`):**
   - Tabel komprehensif TOPSIS ($D^+$, $D^-$, $CC$).
   - Progress bar alokasi bertahap dan daftar segmen terpilih per fase.
   - Formulir dinamis pengaturan plafon biaya per fase dan ambang $C_9$ minimum Fase 1.
   - Tombol ekspor laporan lengkap ke CSV.
5. **Bandingkan Skenario (`/perbandingan`):**
   - Perbandingan preset acuan dengan nilai aktif atau Skenario Saya.
   - Plafon uji lokal yang tidak mengubah plafon aktif.
   - Tabel perubahan peringkat, fase, dan biaya per segmen.
6. **Uji Sensitivitas (`/sensitivitas`):**
   - Pilihan kriteria interaktif dan variasi bobot ($-20\%$, $0\%$, $+20\%$).
   - Visualisasi pergeseran peringkat (*rank shift indicator*) dan deteksi pembalikan peringkat (*rank reversal*).
   - Tabel matriks ringkasan 16 skenario *one-at-a-time* (OAT).

---

## 3. Instruksi Reproduksi Tangkapan Layar Headless

Tangkapan layar dapat diperbarui kapan saja menggunakan Chromium/Chrome secara headless:

### Dari Aplikasi Modern `07-webapp/` (Otomatis 6 Layar Desktop + Mobile):
```bash
# Jalankan server Next.js di latar belakang
cd 07-webapp && npm start -p 3111 &
sleep 2

# Jalankan skrip penangkap seluruh 9 screenshot otomatis (Playwright + Chromium):
node scripts/capture-mockups.mjs
```

### Dari Prototipe Offline `05-aplikasi/`:
```bash
"$CHROME" --headless=new --no-sandbox --disable-gpu --hide-scrollbars \
  --window-size=1440,2200 \
  --screenshot="$PWD/08-docs/mockup/mockup-desktop.png" \
  "file://$PWD/05-aplikasi/index.html"
```
