# Rencana revisi SiPrioCCTV Jatinangor

**Tujuan produk.** Seseorang yang baru membuka aplikasi bisa menjawab tiga pertanyaan dalam satu layar dashboard. Lokasi mana yang diusulkan untuk fase pertama? Berapa biaya dan sisa anggarannya? Apa alasan lokasi itu dipilih? Setelah itu ia bisa mencoba plafon lain, melihat apa yang berubah, lalu membuka kembali skenarionya.

Rencana ini memakai audit antarmuka SiPrioCCTV sebagai titik awal. Empat menu utama, peta dan peringkat yang saling terhubung, serta simulasi plafon sudah tersedia. Contoh angka di bawah memakai preset **Ilustratif** yang diamati saat audit. Jadwal delapan minggu, palet, aturan penyimpanan, dan target uji merupakan usulan untuk tim. Sesuaikan estimasi setelah memeriksa repositori. Pemeriksaan mobile sebelumnya mencakup struktur responsif. Pengujian sentuh pada HP masuk ke pekerjaan revisi.

## 1. Alur utama yang perlu dirancang dulu

| Pengguna dan tujuan | Jalur terpendek yang diusulkan | Tanda tugas selesai |
|---|---|---|
| Dosen atau warga ingin memahami rekomendasi | Beranda → Buka dashboard → ringkasan fase pertama → pilih lokasi → Lihat alasan | Bisa menyebut nama lokasi, biaya, dan satu alasan dengan kata-kata sendiri |
| Tim perencana ingin mencoba anggaran | Dashboard → Coba anggaran → masukkan plafon → bandingkan fase → simpan skenario | Tahu lokasi mana yang berpindah fase dan bisa membuka hasil yang sama lagi |
| Petugas survei membawa data baru | Pilih segmen atau Tambah titik → pilih lokasi di peta → isi pengukuran dan sumber → tambah foto → tinjau → simpan | Data, foto dan sumber terikat ke segmen yang benar. Dashboard memperlihatkan dampak pengukuran |
| Penguji ingin memeriksa metode | Hasil → pilih segmen → lihat nilai pembanding → buka jejak TOPSIS atau Pembobotan | Bisa menelusuri angka ke dataset, satuan, bobot, dan skenario yang dipakai |

**Keputusan navigasi.** Pertahankan header tanpa sidebar. Gunakan **Dashboard**, **Data Kriteria**, **Pembobotan**, dan **Hasil** sebagai tujuan utama. Di dalam Hasil, pertahankan tiga tab dan perjelas labelnya menjadi **Prioritas & anggaran**, **Bandingkan skenario**, dan **Uji sensitivitas**. Tambahkan jalan pintas ke perbandingan dari ringkasan anggaran. Tandai halaman aktif secara visual dan dengan `aria-current`. Di HP, tombol menu perlu punya nama, status buka/tutup, dan penanda halaman aktif meski menu sedang tertutup.

## 2. Perubahan per halaman

| Halaman | Pekerjaan | Kriteria penerimaan |
|---|---|---|
| Beranda | Utamakan judul “Prioritas CCTV untuk Jatinangor”, satu kalimat tentang manfaat, satu foto konteks wilayah, dan tombol **Buka dashboard**. Satukan contoh keputusan dan tombol pembukanya dengan preset yang sama | Nama preset, biaya per titik, dan jumlah fase pada contoh cocok dengan dashboard yang dibuka. Identitas simulasi terbaca sebelum klik |
| Dashboard | Tampilkan ringkasan keputusan, kemudian peta dan peringkat. Letakkan **Lihat rencana pemasangan** pada ringkasan. Tempatkan **Tambah titik** di dekat daftar segmen. Tampilkan nama skenario aktif dan akses ganti skenario di bagian atas | Pengguna dapat membaca lokasi dan sisa plafon tanpa mencari arti A3 atau menggulir ke bawah. Angka mengikuti perubahan skenario |
| Peta dan detail | Pakai nama **Urgensi**, **Kesiapan teknis (C9)**, **Jarak ke CCTV terdekat** jika definisi C7 di data memang jarak tersebut. Kelompokkan pilihan GIS/skema dan lapisan tambahan di **Pengaturan peta**. Saat penanda bertumpuk, buka daftar kandidat lokal atau uraikan penandanya saat diketuk | Pada zoom awal, A1, A2, dan A3 masing-masing dapat dipilih. Pilihan dari peta, daftar, dan detail menunjukkan ID yang sama. Legenda memuat satuan mode aktif |
| Data Kriteria | Tambahkan tombol **Edit [nama segmen]** di setiap baris. Di HP, mulai dari daftar segmen dengan tombol edit. Sediakan matriks lengkap sebagai tampilan lanjutan. Di formulir, tampilkan istilah lengkap, satuan, nilai sebelumnya, dan sumber data | Tab dan Enter dapat memilih A4. Fokus masuk ke judul formulir A4. Kesalahan pada satu isian mempertahankan isian lain |
| Pembobotan | Selaraskan narasi slider dengan urutan baris/kolom. Jelaskan arti rasio konsistensi di dekat indikator. Beri label terpisah pada simulasi responden dan bobot agregat yang sedang dipakai | Jika Paparan dua kali lebih penting daripada Risiko, sel Paparan/Risiko menampilkan 2 dan sel Risiko/Paparan menampilkan ½. Uji arah kebalikannya dan posisi setara. Cek juga bobot yang benar-benar masuk ke perhitungan |
| Hasil | Urutkan informasi menjadi alokasi fase, alasan titik terpilih, lalu jejak hitung. Pakai tautan yang membawa ID skenario dan segmen serta menuju bagian alasan. Manfaatkan bagian alasan yang sudah ada | Pilih A1 → **Lihat alasan** → judul alasan A1 langsung terlihat dan memperoleh fokus. Tombol Kembali mengembalikan pilihan dashboard. ID yang sudah hilang memunculkan pemberitahuan dan pilihan segmen lain |
| Bandingkan dan Sensitivitas | Tampilkan perubahan dengan kalimat “Urutan urgensi tetap. Tiga segmen berpindah fase.” Bedakan skenario dasar, nilai percobaan, dan hasil. Di Sensitivitas, pertahankan kesimpulan stabilitas di atas kontrol, lalu tampilkan peringkat sebelum/sesudah | Pengguna bisa membedakan perubahan **peringkat** dari perubahan **jadwal pemasangan**. Saat selisih nol, tampilkan ringkasan singkat dan tombol untuk melihat detail |

### Contoh tampilan pertama dashboard

> **Rekomendasi fase pertama**  
> Persimpangan Hegarmanah (A3) dan Gang Kos Sayang (A1)  
> **Rp14 juta** dari plafon **Rp15 juta** · Sisa **Rp1 juta**  
> Simulasi · Dataset Ilustratif  
> **Lihat rencana pemasangan**　 **Coba anggaran lain**

Saat pengguna memilih A1, panel **Mengapa lokasi ini ada di peringkat 2?** dapat berbunyi “Dalam simulasi ini, mobilitas malam di Gang Kos Sayang tercatat 120 orang/jam. Di Persimpangan Hegarmanah, angkanya 460 orang/jam. Kriteria ini memberi selisih terbobot terbesar antara keduanya.” Susun kalimat dari hasil perhitungan, pasangan segmen, dan satuan aktif. Gunakan penjelasan yang sesuai saat nilai sama atau pembanding berganti.

## 3. Palet, tipografi, dan hierarki visual

Gunakan dasar putih kehijauan, teks gelap, dan teal sebagai warna tindakan. Warna peta dasar dibuat tenang agar simbol data terbaca. Sediakan token terpusat agar header, grafik, popup peta, legenda, dan hasil cetak memakai arti warna yang sama.

| Token | Warna | Pemakaian |
|---|---|---|
| Latar / permukaan | `#F4F8F7` / `#FFFFFF` | Latar aplikasi dan panel isi |
| Teks utama / sekunder | `#142F32` / `#475E60` | Judul, angka, label, satuan, dan keterangan pada permukaan terang |
| Aksi utama | `#006B65` | Tombol utama dengan teks putih. Untuk hover gunakan `#00524F` |
| Pilihan aktif | `#DEF3EF` | Latar baris terpilih. Sertai garis teal, teks gelap, dan label **Dipilih** |
| Tautan / fokus | `#184E9A` | Tautan bergaris bawah dan cincin fokus pada permukaan terang. Tambahkan pemisah putih di atas tombol gelap |
| Perlu perhatian | `#855000` di `#FFF3D6` | Peringatan kelayakan rendah disertai ikon dan tindakan yang diperlukan |
| Kesalahan | `#A12A32` di `#FFF0EF` | Pesan isian salah atau penyimpanan gagal, di dekat kontrol terkait |
| Garis pembatas | `#CFDDDA` | Pembatas panel dekoratif. Untuk batas input yang perlu dikenali gunakan `#708683` |
| Skala urgensi peta | `#FFF1C2`, `#F8BF67`, `#E1853C`, `#B7512B`, `#792F21` | Lima tingkat dari rendah ke tinggi. Tampilkan nomor peringkat dan batas penanda yang kontras. Untuk dataset tambahan, kelompokkan nilai dengan aturan legenda yang dijelaskan |

**Aturan penerapan.** Fase memakai label “Fase 1”, “Fase 2”, dan seterusnya. Peringkat memakai nomor. Kesiapan memakai nilai beserta teks, misalnya “2/5 · Perlu survei”. Dengan begitu, warna yang sama tidak perlu mewakili urgensi, jadwal, dan kondisi teknis sekaligus. Uji pasangan teks aktual, termasuk hover, pilihan aktif, latar peta, dan foto. Target kontras teks biasa minimal 4,5:1. [Acuan kontras W3C](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html)

| Elemen | Usulan awal | Cara memeriksa |
|---|---|---|
| Font | Pertahankan font judul yang memberi karakter pada beranda. Gunakan satu sans-serif yang mudah dibaca untuk isi, misalnya Source Sans 3. Aktifkan angka tabular pada tabel | Bandingkan angka 0,7674 dengan 0,5650 pada laptop dan HP |
| Ukuran | Isi 16 px, tabel dan kontrol 14–16 px, metadata 13–14 px, judul panel 20–24 px. Pakai satuan relatif di implementasi | Ganti kontrol peta 10–12 px lebih dulu. Periksa pembesaran hingga 200% |
| Jarak dan interaksi | Jarak antarkelompok 24–32 px, jarak label ke isian 6–8 px, sasaran sentuh utama sekitar 44 px. Cukup satu tombol paling menonjol per kelompok tugas | Fokus terlihat, judul tetap dekat dengan isinya, dan tombol tetangga mudah dibedakan |
| Bahasa | Gunakan “Sisa anggaran”, “Kesiapan teknis”, dan “Skor urgensi”. Letakkan CC, CR, D⁺ dan D⁻ pada rincian metode beserta artinya | Minta pengguna membaca kesimpulan sebelum membuka penjelasan akademik |

## 4. Di mana foto ditambahkan dan bagaimana memakainya

| Letak | Isi foto | Perilaku di layar |
|---|---|---|
| Beranda, di samping pengantar | Satu foto lanskap jalan atau permukiman Jatinangor yang berizin, dengan kredit | Desktop memakai bidang sekitar 16:9. Di HP, tombol masuk dashboard muncul sebelum foto. Simpan judul dan ringkasan pada latar polos |
| Panel **Titik terpilih** | Satu foto sampul segmen | Di bawah nama dan ringkasan, tampilkan thumbnail, tanggal survei, dan **Lihat dokumentasi**. Popup peta cukup memuat nama dan akses ke panel agar marker tetap terlihat |
| **Data Kriteria → Edit segmen → Dokumentasi** | Tempat utama menambah foto. Kategori awal berupa kondisi jalan, penerangan, dan infrastruktur | Tombol **Tambah foto** membuka kamera atau pemilih file. Pengguna dapat memberi keterangan, memilih foto sampul, mengganti urutan, atau menghapus lampiran dari draf |
| **Hasil → Alasan lokasi** | Foto terkait kriteria yang sedang dibahas, misalnya penerangan pada C3 | Tampilkan foto kecil di samping penjelasan. Cetakan menyertakan foto hanya jika dipilih. Beri tanggal dan sumber agar konteksnya terbawa |

**Alur unggah.** Pilih segmen → pilih/ambil foto → pratinjau → isi keterangan singkat, tanggal pengambilan, sumber/kredit dan kategori → simpan. Sediakan tombol **Lewati** saat menambah titik. Contoh keterangan untuk panduan pengisian “Lampu di mulut gang, diambil dari arah jalan utama.” Catat waktu unggah terpisah dari tanggal pengambilan. Gunakan keterangan deskriptif sebagai dasar teks alternatif dan izinkan koreksi.

**Penyimpanan dan kegagalan.** Simpan ID foto, ID segmen, versi atau lingkup skenario, referensi berkas, ukuran, dimensi, keterangan, dan kredit. Buat thumbnail terpisah dan muat foto penuh ketika dibuka. Sebagai batas awal, coba 5 foto per segmen dan 10 MB per berkas. Uji JPEG, PNG, dan WebP. Beri pesan yang menyebut jenis atau batas ukuran saat file ditolak. Bila unggahan gagal, pertahankan keterangan dan sediakan **Coba lagi**. Saat foto kosong, tampilkan **Belum ada dokumentasi** dengan tombol tambah di tampilan edit. Hindari foto ilustrasi yang menyerupai bukti survei.

**Foto lapangan.** Siapkan panduan pengambilan gambar yang berfokus pada keadaan jalan dan infrastruktur. Tinjau wajah, pelat nomor, dan informasi pribadi sebelum publikasi. Lampiran berfungsi sebagai dokumentasi. Perubahan nilai C1–C9 tetap melalui pengukuran dan isian yang bisa ditelusuri.

## 5. Membuat perubahan data benar-benar mengalir ke seluruh aplikasi

### Model data minimum

| Entitas | Isi penting | Keputusan implementasi |
|---|---|---|
| Dataset acuan | ID, versi, nama preset, definisi kriteria dan satuan, metode AHP, segmen awal | Pertahankan kedua preset dan cara hitung masing-masing. Catat versi acuan saat membuat salinan |
| Segmen dan observasi | ID stabil, nama, koordinat, biaya rupiah, nilai per kriteria, sumber, tanggal, status simulasi/survei | Semua halaman memakai ID yang sama. Validasi skor, unit, dan koordinat. Bedakan nilai kosong dari angka nol |
| Skenario | ID, nama, versi acuan, perubahan segmen dan bobot, plafon, ambang C9, waktu simpan, versi revisi | Buat draf dari acuan atau duplikat skenario. Tampilkan **Belum disimpan**, **Menyimpan**, **Tersimpan**, atau **Gagal menyimpan** |
| Foto | Metadata dan referensi berkas seperti di bagian 4 | Tautkan ke segmen dengan ID stabil sehingga pergantian peringkat tidak menukar foto |
| Hasil hitung | Peringkat, skor, alasan, alokasi fase, peringatan dan versi input | Gunakan satu jalur hitung untuk dashboard, perbandingan, rincian dan ekspor. Hitung ulang saat input yang relevan berubah |

### Aturan interaksi dan perhitungan

1. **Mulai dari acuan yang jelas.** Saat **Coba anggaran** diklik, buat draf dengan nama sementara. Tampilkan preset asal di samping nama. Izinkan **Simpan sebagai skenario** setelah pengguna meninjau perubahan.
2. **Tunjukkan dampak sebelum simpan.** Pada pilihan **Coba anggaran**, format input sebagai rupiah dan tampilkan nilai yang terbaca, misalnya Rp13.000.000. Perubahan plafon atau C9 menghitung ulang alokasi. Perubahan C1–C8 atau bobot juga menghitung ulang TOPSIS dan alasan. Mengubah foto atau nama menjaga skor yang sama.
3. **Periksa kasus sulit.** Untuk biaya yang melebihi plafon setiap fase, tampilkan **Belum teralokasi** dan selisih dana. Untuk nilai wajib yang kosong, arahkan pengguna ke isian terkait dan tandai hasil terakhir sebagai hasil sebelum perubahan. Tetapkan aturan peringkat seri dan uji terhadap acuan. Jangan menyiratkan perbedaan urgensi yang belum didukung skor.
4. **Tampilkan selisih yang dapat dijelaskan.** Pada preset Ilustratif yang diaudit, perubahan plafon dari Rp15 juta menjadi Rp13 juta mempertahankan peringkat dan mengubah alokasi tiga segmen. Jadikan ini contoh regresi untuk versi dataset tersebut. Tampilkan segmen dan fase lama → baru agar kalimat ringkasan dapat diperiksa.
5. **Buat hasil dapat dibuka kembali.** Saat menyimpan, tulis seluruh revisi secara konsisten. Uji muat ulang, klik ganda pada Simpan, dan pembatalan draf. Tautan alasan harus memulihkan skenario serta segmen. Ekspor menyebut nama skenario, versi acuan, waktu, dan satuan biaya.

### Jalur penyimpanan yang disarankan

**Rilis pertama untuk penggunaan per perangkat.** Gunakan penyimpanan browser yang mendukung data terstruktur dan berkas, misalnya IndexedDB, untuk skenario dan thumbnail/foto. Beri label **Tersimpan di perangkat ini**. Pertahankan impor/ekspor skenario yang sudah ada dan beri versi format. Saat format lama tidak menyertakan foto, tetap impor angkanya dan jelaskan status lampiran. Untuk pemindahan lengkap, sediakan paket berisi data dan berkas foto. Uji impor ke browser kosong.

**Jika tim perlu survei melalui HP lalu meninjau dari laptop lain.** Majukan penyimpanan bersama ke rilis pertama. Pakai basis data untuk skenario dan observasi, penyimpanan objek untuk foto, serta peran pembaca dan editor. Tautan bersama merujuk ke versi tersimpan. Jika dua editor mengubah versi yang sama, tampilkan perubahan yang bertabrakan dan izinkan menyimpan salinan. Aktifkan label **Tersinkron** hanya setelah server mengonfirmasi data dan referensi lampiran.

## 6. Urutan pengerjaan delapan minggu

Estimasi ini dapat dipakai untuk membagi pekerjaan desain, frontend, data, dan pengujian dalam satu tim. Setiap pekan berakhir dengan alur yang bisa didemokan.

| Waktu | Fokus dan pekerjaan | Hasil yang harus dapat diperiksa |
|---|---|---|
| Minggu 1 | Petakan alur lama, catat keluaran dua preset, dokumentasikan rumus dan arah slider. Putuskan kebutuhan lintas perangkat. Rekam waktu pengguna menemukan lokasi, alasan, dan biaya | Tabel angka acuan, daftar masalah berprioritas, keputusan penyimpanan, dan ukuran awal keberhasilan tugas |
| Minggu 2 | Buat prototipe beranda, dashboard, detail segmen, dan formulir di 390 serta 1366 px. Coba palet di atas peta nyata. Uji istilah pada dua calon pengguna | Prototipe bisa diklik dari ringkasan sampai alasan A1. Palet terpilih sudah diuji pada teks, penanda dan status |
| Minggu 3 | Perbaiki arah perbandingan AHP, buat jalur hitung bersama, tetapkan aturan validasi dan kompatibilitas preset. Siapkan penyimpanan skenario sesuai keputusan minggu 1 | Dua preset lolos uji angka acuan. Mengubah plafon bisa mengubah fase dengan peringkat tetap |
| Minggu 4 | Terapkan token desain, header, ringkasan baru, penanda bertumpuk, tautan alasan, serta pemulihan fokus. Hubungkan data pilihan di peta, daftar dan rincian | Dari A1, pengguna sampai ke alasan A1 dalam satu aksi. Uji ulang dari tab Peringkat pada HP |
| Minggu 5 | Bangun alur draf, tambah/edit segmen, penyimpanan, duplikasi, pemulihan dan impor. Tambahkan tombol edit serta validasi per isian | Tambah satu titik, ubah satu nilai, simpan, muat ulang, dan bandingkan dengan acuan. Acuan masih dapat direproduksi |
| Minggu 6 | Tambahkan foto beranda dan dokumentasi per segmen, kompresi dan thumbnail, status kosong/gagal, serta sumber pengukuran | Foto yang ditambahkan dari HP muncul di segmen yang benar setelah muat ulang. Uji unggahan gagal dan penggantian foto |
| Minggu 7 | Rapikan Hasil, perbandingan, sensitivitas, CSV dan laporan cetak. Sinkronkan nama dataset, angka, foto pilihan dan narasi | Data di layar, CSV, dan cetakan sesuai untuk skenario yang sama. Hasil cetak terbaca dalam skala abu-abu |
| Minggu 8 | Uji tugas dengan pengguna baru, keyboard, koneksi lambat dan HP fisik. Perbaiki kegagalan tugas lebih dulu, lalu ulangi pengujian | Catatan hasil sebelum/sesudah, daftar isu tersisa, dan versi siap demo dengan dua preset serta satu skenario pengguna |

## 7. Uji penerimaan sebelum rilis

- [ ] **Pemahaman awal.** Mintalah lima calon pengguna mencari lokasi fase pertama dan sisa anggaran tanpa arahan. Target usulan: minimal empat orang menjawab benar dalam 30 detik. Catat istilah atau tombol yang membuat mereka berhenti.
- [ ] **Alasan keputusan.** Pilih A1 di dashboard lalu buka rincian. Nama, pembanding, skor, dan satuan sesuai. Ulangi dengan A4 agar penjelasan kelayakan juga teruji.
- [ ] **Anggaran dinamis.** Uji plafon acuan, plafon lebih rendah, tepat sebesar satu biaya titik, serta lebih kecil dari semua biaya. Total per fase tidak melampaui plafon dan setiap segmen memiliki status yang dapat dijelaskan.
- [ ] **AHP dan TOPSIS.** Uji preferensi kiri/kanan/setara, dua preset, pembanding yang berubah, dan input sama. Bandingkan hasil mentah serta pembulatan dengan acuan proyek.
- [ ] **Data dan foto.** Tambah segmen memakai peta, ubah nilai, tambahkan foto, simpan, lalu buka kembali. Coba file rusak, file terlalu besar, nama segmen sama, dan media penyimpanan penuh. Draf bisa dipulihkan atau diekspor.
- [ ] **Keyboard dan HP.** Uji lebar 360, 390, 768, dan 1366 px serta satu HP fisik. Jalankan alur buka menu → Peringkat → alasan → kembali. Cek pembesaran 200%, urutan Tab, Escape, fokus setelah dialog, dan gulir horizontal yang terbatas pada tabel.
- [ ] **Peta dan jaringan.** Saat ubin GIS gagal dimuat, tampilkan pesan dan tombol **Buka peta skematik**. Daftar peringkat tetap dapat dipakai. Uji keterbacaan marker pada latar terang dan padat.
- [ ] **Simpan dan bagikan.** Impor skenario lama, muat ulang, buka dua tab dan coba simpan perubahan. Untuk mode bersama, cek akses pembaca/editor dan buka hasil dari perangkat kedua. Uji ekspor angka serta foto sesuai pilihan.
- [ ] **Evaluasi akhir.** Ulangi tugas minggu pertama. Rekam keberhasilan, waktu, salah pilih, dan bantuan yang diminta. Jadikan kegagalan yang menghambat pengguna menemukan, menjelaskan, atau menyimpan keputusan sebagai prioritas rilis.

**Urutan prioritas bila jadwal berubah.** Selesaikan akurasi metode dan konsistensi data terlebih dahulu. Berikutnya selesaikan satu alur utuh dari rekomendasi sampai skenario tersimpan, termasuk akses lewat HP. Setelah alur itu stabil, lengkapi dokumentasi foto, laporan, dan penyempurnaan visual di seluruh halaman.
