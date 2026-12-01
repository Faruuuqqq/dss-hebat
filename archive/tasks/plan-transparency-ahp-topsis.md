# Rencana Implementasi: Jejak Perhitungan AHP–TOPSIS

## Tujuan

Menambahkan transparansi perhitungan pada aplikasi SiPrioCCTV tanpa membuat Dashboard menjadi halaman teknis yang padat. Dashboard tetap berfungsi sebagai layar orientasi dan eksplorasi; Hasil dan Pembobotan menjadi tempat audit perhitungan yang dapat dibuka sesuai kebutuhan.

## Prinsip desain

- **Ringkasan dahulu, rincian saat diminta.** Nilai utama tetap terlihat; matriks dan formula berada di accordion/drawer `Jejak perhitungan`.
- **Satu sumber perhitungan.** Semua angka jejak berasal dari hasil mesin di `lib/engine`, bukan perhitungan ulang di komponen React.
- **Konteks per langkah.** Setiap tahap menjelaskan input, transformasi, dan keluaran dalam bahasa sederhana.
- **Presisi akademik.** Angka tampil dengan formatter yang sama dengan hasil utama; tidak menampilkan presisi palsu.
- **Simulasi tetap jujur.** Jejak mewarisi label `[SIMULASI]` dan sumber/preset aktif.
- **Aksesibel.** Gunakan `details/summary` atau dialog yang memiliki heading, fokus keyboard, label tabel, dan tidak mengandalkan warna saja.

## Pembagian tanggung jawab halaman

| Halaman | Tetap menjadi | Tidak menampilkan |
|---|---|---|
| Dashboard | keputusan cepat, peta, ranking ringkas, alasan singkat | matriks AHP, matriks TOPSIS lengkap, tabel D⁺/D⁻ |
| Data Kriteria | input C1–C9/RAB dan validasi satuan/rentang | penjelasan panjang setiap langkah algoritma |
| Pembobotan | input AHP, bobot, konsistensi, Jejak AHP | tabel alokasi anggaran |
| Hasil | audit TOPSIS, ranking lengkap, fase, plafon, ekspor, Jejak TOPSIS | peta utama dan input AHP mentah |
| Bandingkan | delta antar-skenario dan dampak terhadap fase | salinan penuh seluruh matriks |
| Sensitivitas | ketahanan ranking dan ringkasan perubahan | detail perhitungan yang sama berulang-ulang |

## Arsitektur data

Tambahkan tipe hasil audit di `lib/engine/types.ts` dan hasilkan dari mesin engine:

```text
AhpTrace
  mode: flat | hierarchical
  inputMatrix / clusterMatrices
  normalizedMatrix
  priorityVector
  lambdaMax, CI, RI, CR, verdict

TopsisTrace
  alternativeId
  sourceValues
  normalizedRow
  weightedRow
  idealPositive, idealNegative
  distancePositive, distanceNegative
  closenessCoefficient
  rank
```

Komponen UI hanya menerima trace yang sudah dihitung. Jangan menghitung normalisasi, ideal solution, atau CR di halaman.

## Task List

### Phase 1 — Kontrak dan mesin

#### Task 1: Definisikan kontrak trace engine

**Description:** Tambahkan tipe dan fungsi trace yang menggunakan hasil evaluasi yang sama dengan perhitungan utama.

**Acceptance criteria:**
- [ ] Trace AHP dapat menjelaskan mode datar dan hierarki tanpa mengubah hasil baseline.
- [ ] Trace TOPSIS tersedia untuk setiap alternatif dan memuat semua nilai yang diperlukan untuk audit.
- [ ] Tidak ada duplikasi formula antara trace dan solver utama.

**Verification:**
- [ ] `npm run parity` tetap menghasilkan angka kanonik.
- [ ] Tambahkan unit check untuk jumlah dimensi matriks, jumlah bobot, dan `CC` trace = `CC` hasil utama.

**Dependencies:** None.
**Estimated scope:** Medium, 3–5 files.

#### Task 2: Tambahkan formatter dan utilitas label audit

**Description:** Samakan format angka, satuan, label benefit/cost, dan status `[SIMULASI]` pada jejak.

**Acceptance criteria:**
- [ ] Semua angka jejak memakai formatter deterministik yang sama dengan halaman Hasil.
- [ ] Nilai persen, rupiah, jarak, dan skor memakai satuan yang eksplisit.
- [ ] Nilai kosong atau tidak valid tampil sebagai `—`, bukan nol.

**Verification:**
- [ ] Tambahkan check formatter untuk D⁺, D⁻, CC, CR, dan rupiah.
- [ ] `npm run lint` lulus.

**Dependencies:** Task 1.
**Estimated scope:** Small, 1–2 files.

### Checkpoint 1 — Fondasi

- [ ] Engine dan fixture baseline tidak berubah.
- [ ] Parity, lint, dan scenario-check lulus.
- [ ] Trace dapat diambil tanpa mengubah state aplikasi.

### Phase 2 — Jejak AHP

#### Task 3: Buat komponen `AhpTracePanel`

**Description:** Tambahkan panel bertahap pada halaman Pembobotan: input, normalisasi, vector prioritas, dan konsistensi.

**Acceptance criteria:**
- [ ] Panel default tertutup agar halaman tidak padat.
- [ ] Pengguna dapat melihat matriks, bobot, λmax, CI, RI, dan CR.
- [ ] Verdict konsistensi menjelaskan `CR < 0,10` tanpa hanya mengandalkan warna.
- [ ] Mode hierarki menampilkan klaster dan bobot global secara terpisah.

**Verification:**
- [ ] Uji keyboard buka/tutup panel dan fokus kembali ke summary.
- [ ] Uji desktop/mobile serta axe-core.
- [ ] Cocokkan nilai CR dan bobot dengan parity fixture.

**Dependencies:** Tasks 1–2.
**Estimated scope:** Medium, 3–5 files.

#### Task 4: Tambahkan konteks metode AHP

**Description:** Beri penjelasan singkat tentang skala Saaty, arti bobot, dan batas penggunaan data simulasi.

**Acceptance criteria:**
- [ ] Penjelasan berada dekat kontrol AHP, bukan di Dashboard.
- [ ] Tidak mengklaim responden atau survei nyata untuk dataset simulasi.
- [ ] Tautan ke bagian metode/paper tetap tersedia.

**Verification:** Inspeksi teks, tautan, dan audit aksesibilitas.

**Dependencies:** Task 3.
**Estimated scope:** Small, 1–2 files.

### Phase 3 — Jejak TOPSIS dan alokasi

#### Task 5: Buat `TopsisTraceDrawer` di Hasil

**Description:** Tambahkan aksi `Lihat jejak` pada setiap baris ranking untuk membuka rincian satu alternatif.

**Acceptance criteria:**
- [ ] Menampilkan C1–C8, bobot, nilai ternormalisasi, nilai berbobot, ideal positif/negatif, D⁺, D⁻, CC, dan ranking.
- [ ] Nilai trace identik dengan tabel Hasil dan engine.
- [ ] Drawer/detail dapat ditutup dengan Escape dan mengembalikan fokus.
- [ ] Dashboard hanya menautkan ke Hasil dengan segmen yang sama; tidak menyalin drawer.

**Verification:**
- [ ] Uji satu alternatif teratas dan satu alternatif terakhir.
- [ ] Uji perubahan nilai kriteria memperbarui trace.
- [ ] Uji ekspor CSV tetap sama.
- [ ] Uji aksesibilitas desktop/mobile.

**Dependencies:** Tasks 1–2.
**Estimated scope:** Large, 5–8 files; pecah implementasi komponen dan wiring bila diperlukan.

#### Task 6: Jelaskan keputusan alokasi fase

**Description:** Tambahkan blok singkat setelah trace TOPSIS yang menjelaskan pengaruh C9, biaya, plafon, dan alasan tidak dialokasikan.

**Acceptance criteria:**
- [ ] Menyebutkan apakah C9 memenuhi ambang.
- [ ] Menyebutkan apakah biaya masih muat pada plafon fase.
- [ ] Membedakan “tidak layak”, “ditunda”, dan “tidak muat anggaran”.
- [ ] Semua fase ditampilkan, bukan hanya Fase 1.

**Verification:** Uji kandidat C9 rendah, biaya melebihi plafon, dan kandidat normal dengan fixture engine.

**Dependencies:** Task 5.
**Estimated scope:** Medium, 3–5 files.

### Checkpoint 2 — Audit keputusan

- [ ] Pengguna dapat mengikuti satu alternatif dari C1–C8 sampai fase.
- [ ] Tidak ada tabel atau kartu alokasi yang diduplikasi di Dashboard.
- [ ] Hasil kanonik tetap sama.

### Phase 4 — Perbandingan dan sensitivitas

#### Task 7: Tambahkan delta pada Bandingkan

**Description:** Tampilkan perubahan ranking, CC, fase, dan biaya antara preset aktif dan skenario pembanding.

**Acceptance criteria:**
- [ ] Delta memiliki tanda arah dan konteks, bukan hanya angka mentah.
- [ ] Segmen baru/hilang ditandai jelas.
- [ ] Plafon uji tidak mengubah skenario aktif.

**Verification:** Uji dua preset, skenario dengan A6, dan perubahan plafon.

**Dependencies:** Tasks 5–6.
**Estimated scope:** Medium, 3–5 files.

#### Task 8: Tambahkan kesimpulan sensitivitas

**Description:** Buat ringkasan otomatis tentang stabilitas ranking dan skenario pembalikan.

**Acceptance criteria:**
- [ ] Menampilkan jumlah skenario, posisi teratas yang stabil, dan daftar pembalikan.
- [ ] Kalimat tidak menyimpulkan “aman” bila ada rank reversal.
- [ ] Detail matriks 16 skenario tetap tersedia di bawah ringkasan.

**Verification:** Cocokkan dengan fixture 16 skenario dan kasus kriteria yang diubah.

**Dependencies:** None beyond existing sensitivity engine.
**Estimated scope:** Small, 1–2 files.

### Phase 5 — Dokumentasi dan verifikasi akhir

#### Task 9: Dokumentasikan alur trace

**Description:** Perbarui README, SRS, traceability, dan paper hasil agar fitur audit dapat ditelusuri ke kebutuhan DSS.

**Acceptance criteria:**
- [ ] Ada satu diagram `C1–C8 → AHP → TOPSIS → C9/RAB → Fase`.
- [ ] Dokumentasi membedakan data simulasi, estimasi, dan data sumber publik.
- [ ] Screenshot/mockup tidak menampilkan istilah lama yang sudah dihapus.

**Verification:** Link check manual, sinkronisasi `.md`/`.tex` bila paper disentuh.

**Dependencies:** Tasks 3–8.
**Estimated scope:** Medium, 3–5 files.

#### Task 10: Regression and accessibility suite

**Description:** Tambahkan pengujian untuk membuka trace, mengubah input, menutup drawer, dan mempertahankan hasil ekspor.

**Acceptance criteria:**
- [ ] Workflow trace AHP dan TOPSIS lulus desktop/mobile.
- [ ] Tidak ada pelanggaran axe-core.
- [ ] Baseline parity dan scenario-check tetap lulus.

**Verification:**
- [ ] `npm run verify`
- [ ] `npm run test:ui`
- [ ] `npm run test:workflow`
- [ ] `npm run test:a11y`
- [ ] `npm run test:scenario`
- [ ] `npm run test:export`

**Dependencies:** Tasks 3–9.
**Estimated scope:** Medium, 3–5 files.

### Checkpoint 3 — Siap dipresentasikan

- [ ] Satu kandidat dapat dijelaskan end-to-end dalam kurang dari satu menit.
- [ ] Pengguna non-teknis memahami keputusan dari Dashboard.
- [ ] Pengguna akademik dapat mengaudit bobot dan ranking dari Pembobotan/Hasil.
- [ ] Seluruh angka dan status simulasi konsisten dengan sumber kebenaran proyek.

## Risiko dan mitigasi

| Risiko | Dampak | Mitigasi |
|---|---|---|
| Trace menghitung ulang dengan formula berbeda | Angka UI dan paper tidak sama | Trace dibuat dari solver engine yang sama; parity wajib |
| Detail terlalu padat | Pengguna bingung | Accordion/drawer tertutup secara default; Dashboard tetap ringkas |
| Presisi angka tampak lebih akurat dari data | Interpretasi akademik keliru | Label `[SIMULASI]`, satuan, dan catatan batas data selalu terlihat |
| Perubahan state tidak memperbarui trace | Audit tidak dipercaya | Uji mutasi C1–C9, plafon, dan skenario sebelum/sesudah |
| Drawer tidak aksesibel | Pengguna keyboard/screen reader terhambat | Fokus, Escape, heading, summary, dan axe test |

## Keputusan yang tidak perlu ditambahkan

- Tidak membuat halaman baru khusus “Trace”; jejak lebih mudah ditemukan jika berada dekat AHP dan Hasil.
- Tidak menampilkan seluruh matriks di Dashboard.
- Tidak menambahkan formula LaTeX panjang sebagai default; gunakan bahasa sederhana dan `Lihat rumus` opsional.
- Tidak mengubah dataset atau angka kanonik hanya demi visualisasi trace.
