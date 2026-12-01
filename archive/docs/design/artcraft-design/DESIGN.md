# Design Guide: ArtCraft

Sumber: [https://getartcraft.com](https://getartcraft.com)
Diekstrak: 25 November 2026, dari HTML, CSS, computed style, dan screenshot Chromium pada 1440, 1024, 768, dan 390 px, light serta dark mode.

Dokumen ini adalah spesifikasi visual untuk membangun situs dengan rasa yang sama. Semua angka diambil dari hasil ukur, bukan perkiraan, kecuali yang ditandai "sekitar".

---

## 1. Ringkasan

ArtCraft adalah situs untuk 17 aplikasi desktop open source. Bahasa desainnya adalah **lembar kerja teknisi (engineering drafting sheet) yang bertemu katalog produk**.

Ciri utamanya:

- Kertas hangat (bukan putih), garis hairline 1px, dan tanda tick seperti gambar teknik.
- Tipografi display sangat besar dan rapat, berpasangan dengan label monospace kecil.
- Nomor section, eyebrow sticky, dan ruler progres di tepi kanan seperti dokumen teknis atau HUD.
- 17 warna produk yang menjadi satu-satunya sumber warna kuat. Selain itu hampir semuanya netral.
- Hero berupa orbit 3D berisi ikon aplikasi, dengan wordmark raksasa sebagai pusatnya.

Kesan yang dituju: presisi, terbuka, percaya diri, sedikit "engineering", dan jauh dari kesan startup SaaS generik.

### Tiga pilar

1. **Kerangka gambar teknik.** Container 1280 px dengan border vertikal, rule full-bleed, tick di sudut, ruler progres, dan penomoran section.
2. **Kontras tipografi.** Archivo display 30 sampai 95 px, Inter untuk teks, Geist Mono untuk label HUD, Instrument Serif italic sebagai satu aksen editorial.
3. **Warna milik produk.** Setiap aplikasi punya hue sendiri yang dipakai konsisten pada ikon, akhiran nama "Craft", chip status, index baris, dan hover.

---

## 2. Konsep visual

Metafora utamanya: **blueprint + mission control**.

- **Hero.** Kanvas three.js berisi cincin elips konsentris dengan tick halus dan 17 ikon aplikasi yang melayang di orbit. Wordmark ARTCRAFT menjadi pusat komposisi. Ikon punya bayangan lembut dan gerak lambat.
- **Chapter labels.** Nama section berukuran 34 px menempel di kanan layar dan mengikuti scroll, seperti judul bab pada dokumen teknis. Section aktif berwarna hitam dan besar, section lain mengecil dan menjadi abu-abu.
- **Ruler.** Tepi kanan paling luar adalah penggaris progres halaman dengan tick setiap 5 persen dan penanda biru di posisi scroll saat ini.
- **Frame.** Semua konten duduk di dalam kolom 1280 px dengan garis vertikal 1px di kiri dan kanan, sehingga halaman terasa seperti lembar cetak.

Urutan section:

1. Hero
2. 01 Crafting Apps
3. 02 The lineup
4. 03 Principles
5. 04 ArtCraft Studio
6. 05 Get started
7. Footer

---

## 3. Design tokens

### 3.1 Warna, light

| Token | Nilai | Fungsi |
| --- | --- | --- |
| `--bg` | `#F2F1EE` | Kertas utama, latar halaman |
| `--bg-raised` | `#FAF9F7` | Permukaan sedikit lebih terang |
| `--bg-sunken` | `#E9E8E4` | Band studio, latar chip, area gambar |
| `--ink` | `#101014` | Teks utama dan garis kuat |
| `--ink-strong` | `#000000` | Headline, wordmark |
| `--muted` | `rgba(16,16,20,.62)` | Teks pendukung, paragraf sekunder |
| `--faint` | `rgba(16,16,20,.42)` | Label kecil, keterangan, nomor |
| `--line` | `rgba(16,16,20,.16)` | Garis hairline, border |
| `--line-strong` | `rgba(16,16,20,.40)` | Border tombol sekunder, garis tegas |
| `--accent` | `#2D81FF` | Progress, selection, aksen UI |
| `--accent-ink` | `#1659C4` | Teks aksen yang harus terbaca |
| `--invert-bg` | `#101014` | Tombol primer, hover invert |
| `--invert-fg` | `#F2F1EE` | Teks di atas invert |
| `--danger` | `#B3261E` | Error |
| `--scanline` | `rgba(16,16,20,.03)` | Tekstur halus opsional |

Kontras terukur di atas `--bg`:

| Warna | Rasio | Catatan |
| --- | --- | --- |
| `--ink` | 16.8:1 | Aman untuk semua teks |
| `--muted` | 5.1:1 | Aman untuk teks 16 px ke atas |
| `--faint` | 2.7:1 | Hanya label kecil, bukan paragraf |
| `--accent-ink` | 5.7:1 | Aman untuk teks |
| `--accent` | 3.3:1 | Untuk garis dan indikator, bukan teks kecil |

### 3.2 Warna, dark

Diaktifkan lewat `prefers-color-scheme: dark` atau atribut `data-theme="dark"`. Pilihan tema disimpan di `localStorage` dengan key `artcraft-theme`.

| Token | Nilai |
| --- | --- |
| `--bg` | `#121316` |
| `--bg-raised` | `#101014` |
| `--bg-sunken` | `#060607` |
| `--ink` | `#F2F1EE` |
| `--ink-strong` | `#FFFFFF` |
| `--muted` | `rgba(242,241,238,.60)` |
| `--faint` | `rgba(242,241,238,.38)` |
| `--line` | `rgba(242,241,238,.15)` |
| `--line-strong` | `rgba(242,241,238,.40)` |
| `--accent` | `#2D81FF` |
| `--accent-ink` | `#74AAFF` |
| `--invert-bg` | `#FFFFFF` |
| `--invert-fg` | `#0B0B0C` |
| `--danger` | `#FF6259` |

Catatan: di dark mode, `--bg-raised` justru lebih gelap dari `--bg`. Ini disengaja. Perbedaan permukaan tetap dibaca sebagai step tone, bukan bayangan.

### 3.3 Palet 17 aplikasi

Setiap aplikasi punya `--app` (warna tile) dan `--app-ink` (versi teks yang terbaca). Di dark mode, `--app-ink` berganti ke versi terang.

| Aplikasi | Kategori | `--app` light | `--app-ink` light | `--app-ink` dark |
| --- | --- | --- | --- | --- |
| PhotoCraft | Image editor | `#2F7BF5` | `#1A5BC4` | `#7FB0FF` |
| VectorCraft | Vector illustration | `#E8573F` | `#B83A24` | `#FF8A70` |
| FilmCraft | Video editor | `#8B5CF6` | `#6A3FD6` | `#B69CFF` |
| LightCraft | Photo library & raw developer | `#F2A516` | `#8A5800` | `#FFC14D` |
| PdfCraft | PDF workbench | `#E8204F` | `#B70228` | `#F23A62` |
| EffectCraft | Motion graphics & VFX | `#E0368F` | `#B0206C` | `#FF7AB8` |
| AniCraft | 2D vector animation | `#DAC604` | `#706500` | `#E8D84A` |
| DesignCraft | Page layout & publishing | `#7BB51C` | `#457008` | `#A6E04A` |
| FigCraft | Interface design | `#02DA96` | `#017A54` | `#3FE6AE` |
| TextureCraft | 3D texture painting | `#C2672B` | `#9C4A15` | `#E58A4E` |
| MaterialCraft | Procedural materials | `#178A9C` | `#0E6674` | `#4FC4D6` |
| WordCraft | Word processing | `#4C6EF5` | `#253E99` | `#8DA2FB` |
| SoundCraft | Digital audio workstation | `#14A9C4` | `#0B6F82` | `#52D1EA` |
| DeckCraft | Presentations & slide shows | `#F26B1D` | `#AD4306` | `#FF9657` |
| CADCraft | Computer-aided design & drafting | `#14A3C7` | `#09596D` | `#4CC7E6` |
| GridCraft | Spreadsheets & data analysis | `#1F9D55` | `#136938` | `#5EE089` |
| Craft Anything | Software exploration & creation | `#4E7BFB` | `#1659C4` | `#74AAFF` |

### 3.4 Aturan warna

- Satu accent UI saja: biru. Dipakai untuk progress, seleksi, fokus, dan kata aksen pada headline.
- Teks aksen memakai `--accent-ink`, bukan `--accent`, agar kontras aman.
- Warna aplikasi hanya untuk identitas aplikasi: tile ikon, kata "Craft" pada nama, chip status, index baris, garis hover. Jangan untuk paragraf.
- Pemisah permukaan memakai step tone atau garis 1px. Bukan bayangan.
- Bayangan hanya untuk ikon aplikasi dan halo teks di atas konten sibuk.
- Tidak ada gradient dekoratif. Yang ada hanya scrim radial di belakang teks hero dan mask gradient pada ruler, keduanya fungsional.

---

## 4. Tipografi

### 4.1 Keluarga font

| Peran | Font | Detail |
| --- | --- | --- |
| Display | **Archivo** variable | `wght` 100 sampai 900, `wdth` 62 sampai 125%. Situs memakai weight **620**, stretch **118%**. Wordmark memakai weight **750**, stretch **125%**. |
| Teks | **Inter** | Weight 400 dan 500. |
| Label HUD | **Geist Mono** | Uppercase, 9 sampai 11 px, tracking lebar. |
| Aksen editorial | **Instrument Serif** italic | Hanya satu frasa di seluruh halaman: "images and video". |

Fallback: Archivo ke Arial, Instrument Serif ke Times New Roman, Inter ke Arial, Geist Mono ke monospace sistem. Semua di-self-host sebagai woff2.

### 4.2 Skala tipe

| Peran | Desktop | Mobile | Weight / stretch | Line height | Tracking | Case |
| --- | --- | --- | --- | --- | --- | --- |
| Wordmark | 95.4 px (ikut lebar 672) | 48.5 px (lebar 342) | 750 / 125% | 1.0 | normal | Uppercase |
| H1 hero | 36 px | 30 px | 620 / 118% | 1.05 | -0.03em | Sentence |
| H2 section | 60 px | 36 px | 620 / 118% | 1.02 | -0.035em | Sentence |
| H2 penutup | 72 px | 48 px | 620 / 118% | 0.98 | -0.04em | Sentence |
| H3 kartu aplikasi | 30 px | 30 px | 620 / 118% | 1.2 | -0.03em | Sentence |
| H3 prinsip | 24 px | 24 px | 620 / 118% | 1.33 | -0.02em | Sentence |
| Lede / paragraf besar | 18 px | 18 px | Inter 400 | 1.625 | normal | Sentence |
| Teks isi | 16 px | 16 px | Inter 400 | 1.5 | normal | Sentence |
| Teks kecil | 14 px | 14 px | Inter 400 | 1.43 | normal | Sentence |
| Caption ikon | 12 px | 12 px | Inter 500 | 1.33 | normal | Sentence |
| Label HUD | 11 px | 11 px | Geist Mono 500 | 1.5 | 0.15em | Uppercase |
| Label tombol | 11 px | 11 px | Geist Mono 700 | 1.5 | 0.12em | Uppercase |
| Chip | 10 px | 10 px | Geist Mono 500 | 1.5 | 0.10em | Uppercase |
| Angka ruler | 9 px | 9 px | Geist Mono 500 | 1.5 | 0.08em | Uppercase |

### 4.3 Aturan tipografi

- Maksimal dua keluarga terlihat dalam satu blok: display plus teks, atau mono sebagai label.
- Mono hanya untuk label teknis dan tombol. Jangan untuk paragraf.
- Serif italic hanya sekali di seluruh halaman.
- Headline memakai sentence case. Bukan Title Case, bukan ALL CAPS, kecuali label HUD.
- Headline maksimal dua baris di semua lebar.
- Panjang baris teks 45 sampai 75 karakter. Lede hero dibatasi 448 px.
- Huruf display selalu dirapatkan: -0.02em sampai -0.04em.

---

## 5. Layout dan grid

### 5.1 Frame halaman

- Lebar konten maksimum **1280 px**, di tengah.
- Di 1440 px, margin luar 80 px di kiri dan kanan.
- Container punya `border-left` dan `border-right` 1px `--line`.
- Padding konten: **24 px** di mobile, **40 px** dari 768 px ke atas.
- Setiap section dibuka garis full-bleed 1px. Di dua sudut atas container ada tanda tick/crop 11x11 px berbentuk salib.
- Halaman memakai background `--bg`; area di luar container tetap terlihat sebagai margin.

### 5.2 Spasi

Basis 4 px. Nilai yang benar-benar dipakai:

`4, 6, 8, 12, 16, 20, 24, 28, 32, 40, 56, 80, 112`

Ritme yang konsisten:

- Padding header section: 56 px (mobile) dan 80 px (desktop) atas-bawah.
- Jarak H2 ke lede: 20 px.
- Jarak lede ke CTA: 32 px.
- Jarak antar chip: 6 px.
- Padding sel prinsip: 24 px mobile, 32 px desktop.
- Padding konten kartu lineup: 24 px mobile, 32 px desktop.

### 5.3 Ritme section

Tidak ada jarak kosong antar section. Section berikutnya langsung dimulai dengan garis 1px. Di dalam tiap section:

1. Rule 1px full-bleed.
2. Eyebrow bar sticky, tinggi 43 px.
3. Header block dengan padding 56/80 px.
4. Konten.

Tinggi section terukur di 1440 px:

| Section | Tinggi |
| --- | --- |
| Hero | 852 px |
| Crafting Apps | 818 px |
| The lineup | 2857 px |
| Principles | 914 px |
| ArtCraft Studio | 585 px |
| Get started | 506 px |
| Footer | 749 px |
| Total dokumen | 7329 px |

### 5.4 Breakpoint dan perilaku

Mengikuti breakpoint Tailwind: `sm 640`, `md 768`, `lg 1024`, `xl 1280`.

| Elemen | < 640 | 640 sampai 1023 | 1024 sampai 1279 | >= 1280 |
| --- | --- | --- | --- | --- |
| Nav | Logo, ikon tema, hamburger | Logo, Pricing, ikon, Launch, hamburger | Semua link tampil | Semua link tampil |
| Wordmark hero | 48.5 px | 95.4 px | 95.4 px | 95.4 px |
| H1 | 30 px | 36 px | 36 px | 36 px |
| H2 section | 36 px | 48 px (sm), 60 px (md) | 60 px | 60 px |
| Grid ikon aplikasi | 4 kolom, ikon 56 px | 6 kolom, ikon 80 px | 9 kolom, ikon 80 px | 6 kolom, ikon 80 px |
| Grid lineup | 1 kolom | 2 kolom | 2 kolom | 4 kolom |
| Grid prinsip | 1 kolom | 3 kolom | 3 kolom | 3 kolom |
| Ruler kanan | Tersembunyi | Tersembunyi | Tampil | Tampil |
| Chapter label overlay | Tersembunyi | Tersembunyi | Tampil | Tampil |
| Nav height | 49 px | 49 px | 49 px | 49 px |

---

## 6. Elemen signature

### 6.1 Hero orbit 3D

- Kanvas three.js (`three.js r184`) memenuhi area hero, di belakang konten.
- Isi: beberapa cincin elips konsentris dengan garis tipis dan tick kecil, plus 17 ikon aplikasi yang melayang pada kedalaman berbeda.
- Ikon memakai aset webp 256 px dengan sudut membulat, bayangan `0 6px 14px rgba(0,0,0,.28)`, dan sedikit motion blur atau ghosting.
- Di belakang teks hero ada scrim radial `color-mix(in srgb, var(--bg) 78%, transparent)` agar teks tetap terbaca.
- Ada juga backdrop blur 12 px dengan mask radial di belakang wordmark.
- Wordmark punya text-shadow berlapis memakai warna background (0 0 4px, 0 0 10px) supaya "mengetuk" latar yang sibuk.
- Di pojok kanan atas hero ada label HUD kecil berisi persentase scroll, misalnya `014 %`.

### 6.2 Chapter label overlay

Ini elemen penanda yang paling khas.

- Sebuah lapisan `position: fixed; inset: 0; z-index: 40; pointer-events: none` menampung semua label section.
- Setiap section punya anchor tak terlihat (untuk klik ke section) dan satu label huruf-per-huruf.
- Label aktif: **34 px**, Archivo display, uppercase, hitam, line-height 1, dipecah per huruf dengan `span` agar bisa dianimasikan.
- Label non-aktif memakai font-size yang sama, tetapi diperkecil lewat `transform: scale` sehingga tampak sekitar 24 px, dan berwarna abu-abu `--faint`.
- Setiap huruf diberi halo `text-shadow: 0 0 4px var(--bg), 0 0 10px var(--bg)` agar tetap terbaca saat menimpa konten.
- Label rata kanan, menempel pada kolom kanan halaman, dan bergerak mengikuti posisi section saat scroll.
- Untuk hero, labelnya adalah mini wordmark ARTCRAFT.

### 6.3 Ruler progres

- Rel tetap di tepi kanan, lebar **60 px**, tinggi penuh.
- Latar: `backdrop-filter: blur(9px)` dengan `background: color-mix(in srgb, var(--bg) 55%, transparent)`.
- Mask gradient dari kiri transparan ke kanan pekat, sehingga rel melebur ke halaman.
- Tick setiap 5 persen. Tick mayor 20 px, minor 10 px, tinggi 1 px.
- Angka 0 sampai 100 setiap 5 persen, 9 px Geist Mono, warna ink dengan opacity 0.5.
- Posisi scroll saat ini ditandai tick biru `--accent` yang lebih panjang, plus label persen biru, misalnya `028 %`.
- Elemen ini juga berfungsi sebagai scrollbar (role scrollbar, aria-valuenow).

### 6.4 Drafting marks

- Garis 1 px `--line` membentang penuh setiap awal section.
- Tanda tick 11x11 px di sudut container, dibentuk dari dua garis 1 px yang membentuk salib.
- Garis vertikal container di kiri dan kanan.
- Nomor section pada eyebrow dan index pada kartu.
- Semua sudut komponen tajam (`border-radius: 0`), kecuali ikon aplikasi yang radiusnya sudah menyatu di aset.

### 6.5 Wordmark

- Teks `ARTCRAFT` disusun dari span per huruf.
- Huruf pertama adalah glyph logo (SVG bentuk A), bukan huruf font.
- Font Archivo weight 750, stretch 125%, line-height 1.
- Lebar mengikuti container `max-width: 672px`. Font size kira-kira 14.2 persen dari lebar tersebut.
- Huruf punya `padding-right: 0.05em` agar jarak antar huruf konsisten.
- `role="img"` dengan `aria-label="ARTCRAFT"`, semua huruf `aria-hidden`.

---

## 7. Komponen

### 7.1 Navigation

Anatomi:

- Sticky di atas, tinggi **48 px + 1 px border-bottom**, background `--bg` dengan opacity 95% dan `backdrop-filter: blur(8px)`.
- Blok logo di kiri: 48 px tinggi, border-right 1 px, padding 16 sampai 20 px, logo 24 px.
- Link utama: Geist Mono 11 px, uppercase, tracking 0.15em, padding luar 10 px, span dalam padding 6 px x 2 px.
- Item aktif (Home) dan hover: blok invert penuh, background `--invert-bg`, teks `--invert-fg`. Transisi 120 ms linear.
- Pemisah vertikal 1 px sebelum "Craft Apps".
- Kanan: Pricing, ikon Discord (sel 48x48 dengan border-left), tombol tema (48x48), lalu blok hitam "LAUNCH APP".
- "LAUNCH APP": tinggi penuh, padding horizontal sekitar 20 px, mono 11 px bold, uppercase, tracking 0.12em.
- Di bawah 1024 px: link utama disembunyikan, muncul hamburger. Pricing dan ikon Discord tampil dari 768 px. Di bawah 640 px tersisa logo, tombol tema, dan hamburger, sedangkan Launch App disembunyikan.

### 7.2 Tombol

**Primer**

- Tinggi 48 px, padding 0 24 px, sudut 0.
- Background `--invert-bg`, teks `--invert-fg`.
- Geist Mono 11 px, weight 700, uppercase, tracking 0.12em.
- Ikon 16 px di kiri, gap 8 px.
- Hover: opacity 0.8, 150 ms.
- Split button: segmen utama plus segmen chevron 44 px yang dipisah garis 1 px semi transparan.

**Sekunder**

- Tinggi 48 px, padding 0 24 px, background transparan, border 1 px `--line-strong`, teks `--ink`.
- Hover: fill invert, teks invert, transisi 120 ms linear.

**Link teks**

- 16 px Inter, underline dengan `text-decoration-color: --line-strong`, offset 4 px.
- Hover: warna dekorasi menjadi currentColor.

**Link mono kecil**

- Geist Mono 11 px uppercase, tracking 0.15em, warna `--muted`.
- Ikon panah 14 px di kanan, hover bergeser 2 px ke kanan atas.
- Contoh: "EXPLORE PHOTOCRAFT".

**Baris share**

- Grup tombol bersambung dengan border 1 px.
- Tinggi 36 px, mono 11 px.
- Sel pertama berisi label "SHARE" berwarna `--faint`, bukan tombol.

### 7.3 Chip

- Tinggi mengikuti isi, padding 1 px 6 px.
- Border 1 px `--line`, background `--bg-sunken`, sudut 0.
- Geist Mono 10 px, weight 500, uppercase, tracking 0.10em.
- Status memakai `--app-ink`. Platform memakai `--muted`.
- Contoh: `EARLY ALPHA`, `INSTALLERS READY`, `MACOS`, `WINDOWS`, `LINUX`, `WEB`.

### 7.4 Tile ikon aplikasi

- Ukuran 80 px di desktop, 56 px di mobile.
- Aset webp 256 px, bentuk rounded square dengan radius sekitar 22 persen (menyatu di aset).
- Shadow `0 6px 14px rgba(0,0,0,.28)`.
- Label di bawah: Inter 12 px weight 500, `--muted`, rata tengah.
- Hover: ikon naik 4 px (300 ms ease-out), label berubah ke `--app-ink`.
- Grid: 6 kolom di desktop, 4 kolom di mobile, gap 20 px horizontal dan 24 px vertikal.

### 7.5 Eyebrow section

- Sticky pada `top: 48px`, tinggi **43 px**.
- Border atas dan bawah 1 px, background `--bg` 60% dengan blur 12 px.
- Padding 12 px 24 px (mobile), 12 px 40 px (desktop).
- Kiri: nomor section `01` warna `--faint`, garis miring `/`, lalu nama section. Semua Geist Mono 11 px uppercase tracking 0.15em.
- Kanan: deskripsi singkat, mono 11 px, `--faint`, disembunyikan di bawah 640 px.
- Contoh: `01 / Crafting Apps` dan `Seventeen apps · Open source · Pure Rust`.

### 7.6 Header section

- Padding 56 px (mobile) atau 80 px (desktop) atas-bawah, 24/40 px kiri-kanan.
- H2 display 36/48/60 px, weight 620, tracking -0.035em, line-height 1.02, maksimal 768 px.
- Satu kata atau frasa dalam H2 boleh memakai `--accent-ink`. Contoh: "Seventeen apps. One **craft**."
- Lede 18 px Inter, `--muted`, line-height 1.625, maksimal 576 px, jarak 20 px dari H2.
- Bila ada CTA, jarak 32 px dari lede.
- Di layout dua kolom (section Crafting Apps), teks di kiri dan grid ikon di kanan.

### 7.7 Kartu lineup

- Grid 4 kolom di xl, 2 kolom di sm, 1 kolom di mobile.
- Gap 1 px dengan background `--line`, sehingga terbentuk grid garis tipis.
- Setiap kartu background `--bg`, seluruh permukaan bisa diklik.
- Baris header kartu: border-bottom 1 px, padding 12 px 24 px.
  - Index dalam kotak solid `--app`, teks hitam, padding 4 px 8 px, mono 11 px bold.
  - Kategori di kanan, mono 11 px, `--faint`, truncate.
- Gambar: rasio **16:10**, `object-fit: cover`, border-bottom 1 px, background `--bg-sunken`.
- Garis hover 2 px berwarna `--app` di atas gambar, scale-x dari 0 ke 1 dalam 300 ms.
- Ikon aplikasi 72 px, margin-top -36 px sehingga menumpuk di tepi bawah gambar.
- Nama: display 30 px, tracking -0.03em. Bagian "Craft" memakai `--app-ink`.
- Deskripsi: 16 px Inter, `--muted`, line-height 1.625, maksimal 2 sampai 3 baris.
- Chip: baris flex wrap, gap 6 px, margin-top 24 px.
- Link explore didorong ke bawah (`margin-top: auto`), padding-top 24 px.
- Hover: gambar scale 1.03 (500 ms), ikon naik 4 px, link bergeser.

### 7.8 Sel prinsip

- Grid 3 kolom di md, 1 kolom di mobile, gap 1 px dengan background `--line`.
- Setiap sel background `--bg`, padding 24 px (mobile) atau 32 px (desktop).
- Baris atas: kotak ikon 40x40 px dengan border 1 px, ikon Lucide 20 px `--accent-ink`, dan nomor `01` sampai `06` di kanan memakai mono 11 px `--faint`.
- H3 24 px, tracking -0.02em, margin-top 24 px.
- Paragraf 16 px `--muted`, margin-top 8 px.

### 7.9 Band ArtCraft Studio

- Full-bleed background `--bg-sunken`, tinggi 585 px di desktop.
- Konten rata tengah, maksimal 768 px.
- Eyebrow: mono 11 px uppercase, `--accent-ink`, contoh "ALSO FROM ARTCRAFT".
- H2 60 px dengan satu frasa Instrument Serif italic, contoh "The AI studio for *images and video*."
- Lede 18 px `--muted`, rata tengah, maksimal 672 px.
- Dua tombol: primer dan sekunder, gap 12 px.

### 7.10 Footer

- Border-top 1 px.
- Lima kolom dengan pemisah vertikal 1 px.
- Kolom brand lebih lebar: logo 32 px, tagline 16 px `--muted`, email mono 11 px `--faint`.
- Empat kolom link: judul mono 11 px uppercase `--faint`, lalu link Inter 16 px `--muted`, hover `--ink`.
- Kolom: ArtCraft Studio, Craft Apps (17 link), Resources, Community.
- Baris bawah: border-top 1 px, mono 11 px `--faint`, "© 2026 ArtCraft" di kiri, "Free and open source" di kanan.

---

## 8. Blueprint halaman

### 8.1 Hero

Tujuan: menyatakan siapa ArtCraft dan memberi dua aksi utama.

Urutan konten:

1. Wordmark ARTCRAFT.
2. H1: "Capable open source tools."
3. Lede: "ArtCraft builds open source tools, free to use. We pride ourselves on freedom of control and expression."
4. CTA: "Download Launcher" (split, primer) dan "Explore Crafting Apps" (sekunder).
5. Baris meta mono: "FOR LINUX · FLATPAK (X86_64) · REPOSITORY SETUP", lalu link "All launcher downloads (other architectures)".
6. Baris studio: "Looking for AI images and video? See ArtCraft Studio."
7. Baris trust mono: "OPEN SOURCE ON GITHUB · MACOS · WINDOWS · LINUX · NO SUBSCRIPTION REQUIRED".

Ukuran: tinggi minimum `100svh - 48px`, konten `max-width: 672px`, padding vertikal 144 px mobile dan 40 px desktop.

### 8.2 01 Crafting Apps

Tujuan: memperkenalkan 17 aplikasi sebagai satu keluarga.

- Eyebrow: `01 / Crafting Apps`, kanan: `Seventeen apps · Open source · Pure Rust`.
- H2: "Seventeen apps. One craft."
- Lede: daftar kategori aplikasi dalam satu paragraf, dari image editing sampai spreadsheets.
- CTA: Download Launcher, Join the Discord, Browse on GitHub.
- Baris share.
- Catatan "Recommended: ArtCraft Launcher installs every app below...".
- Grid 17 ikon aplikasi di kanan dengan label.

### 8.3 02 The lineup

Tujuan: katalog lengkap.

- Eyebrow: `02 / The lineup`, kanan: `Pick a craft to explore`.
- 17 kartu dengan screenshot asli UI aplikasi, ikon, nama, deskripsi, status, platform, dan link.
- Sel penutup "Next up / More crafts on the way." dengan CTA Discord, membentang 3 kolom.

### 8.4 03 Principles

Tujuan: menyatakan standar teknik.

- Eyebrow: `03 / Principles`, kanan: `Shared by every craft`.
- H2: "Built the hard way."
- Lede: "Every Crafting App is written from scratch in Rust and held to the same rules."
- Enam prinsip: Open source, Native not wrapped, Familiar from day one, Your files your machine, Agent-ready, Also in your browser.

### 8.5 04 ArtCraft Studio

Tujuan: memperkenalkan produk AI.

- Eyebrow: `04 / ArtCraft Studio`, kanan: `Generative images & video`.
- Band sunken dengan eyebrow biru "ALSO FROM ARTCRAFT".
- H2: "The AI studio for images and video."
- Lede dan dua CTA: Explore the studio, Use on web.
- Meta kecil: "Open source · Free".

### 8.6 05 Get started

Tujuan: satu ajakan terakhir.

- Tanpa eyebrow bernomor. Label mono `--faint`: "Open source · Free".
- H2: "Build it with us."
- Lede: "Early builds, roadmaps and the people making the Crafting Apps all live in the ArtCraft Discord."
- Satu tombol primer: Join the Discord.

### 8.7 Footer

Lima kolom seperti pada 7.10, ditutup baris copyright.

---

## 9. Motion

Prinsip: gerakan halus, singkat, dan tidak pernah menutupi konten. Transform dan opacity saja.

| Momen | Gerak | Durasi / easing |
| --- | --- | --- |
| Nav masuk | translateY -6 px dan opacity 0 ke 1 | 500 ms ease-out |
| Wordmark | huruf muncul satu per satu, opacity dan sedikit naik | stagger sekitar 40 ms |
| Reveal konten | opacity 0, translateY 28 px, blur 8 px ke normal | 700 ms ease-out, stagger 80 ms per grup |
| Garis section | scaleX 0 ke 1 dari kiri | 700 ms ease-out |
| Tick sudut | scale 0 ke 1 dan opacity | 400 ms ease-out |
| Eyebrow | blur 8 px plus translateY 28 px masuk | 600 ms ease-out |
| Hover nav | invert background dan teks | 120 ms linear |
| Hover tombol | opacity 0.8 atau fill invert | 120 sampai 150 ms |
| Hover kartu | gambar scale 1.03 | 500 ms ease-out |
| Hover ikon | naik 4 px | 300 ms ease-out |
| Scroll | smooth scroll (Lenis) | default |
| Ruler | tinggi indikator dan persen mengikuti scroll | mengikuti frame |

Detail:

- Easing utama `cubic-bezier(0, 0, 0.2, 1)`.
- Elemen reveal diberi atribut `data-reveal`, grup diberi `data-reveal-group`.
- Garis memakai `data-draw-rule`, tick memakai `data-draw-tick`, eyebrow memakai `data-draw-eyebrow`.
- `prefers-reduced-motion: reduce` mematikan intro dan travel, tetapi konten tetap terlihat.
- Hero memakai `data-intro` pada `<html>` untuk mengatur animasi pembuka.

---

## 10. Aksesibilitas

- Outline fokus: 2 px `--accent-ink` dengan offset 2 px, terlihat di semua kontrol.
- Selection: background `--accent`, teks putih.
- Semua kontrol punya nama aksesibel. Tombol ikon memakai `aria-label` (Discord, tema, menu).
- Heading hierarkis: satu H1 di hero, H2 per section, H3 per kartu atau prinsip.
- Screenshot aplikasi punya alt text deskriptif yang menjelaskan isi UI, bukan "screenshot".
- Ruler memakai `role="scrollbar"` dengan `aria-valuemin`, `aria-valuemax`, `aria-valuenow`, dan label "Page position".
- Chapter label overlay memakai anchor dengan `aria-label="Jump to ..."`.
- Kontras: `--muted` 5.1:1 dan `--accent-ink` 5.7:1 aman untuk teks. `--faint` 2.7:1 hanya untuk label non-esensial.
- Target sentuh minimal 44x44 px untuk tombol dan ikon nav.

---

## 11. Do dan Don't

### Do

- Pakai kertas hangat, bukan putih murni.
- Pertahankan garis 1 px dan sudut tajam.
- Beri satu accent word per headline, tidak lebih.
- Pakai mono untuk label, angka, dan tombol.
- Biarkan ikon aplikasi menjadi warna paling kuat di halaman.
- Jaga ruang kosong yang lapang, tetapi isi setiap section dengan konten nyata.
- Ulangi pola eyebrow, nomor, dan tick secara konsisten.

### Don't

- Jangan pakai kartu rounded 12 sampai 16 px.
- Jangan pakai gradient dekoratif atau blob.
- Jangan pakai glassmorphism di semua tempat. Blur hanya untuk nav, eyebrow, ruler, dan scrim hero.
- Jangan pakai drop shadow pada kartu atau panel.
- Jangan campur banyak hue dalam satu komponen.
- Jangan pakai emoji atau ikon stok yang tidak konsisten.
- Jangan pakai title case atau ALL CAPS pada headline.
- Jangan pakai mono untuk paragraf.
- Jangan membuat hero yang hanya teks di tengah tanpa elemen khas.

---

## 12. Voice dan copy

- Kalimat pendek dan deklaratif.
- Pola judul: angka plus benda, lalu janji singkat. Contoh: "Seventeen apps. One craft."
- Spesifik secara teknis: Rust, native, CLI, JSON, MCP, WebAssembly.
- Tanpa buzzword pemasaran, tanpa tanda seru.
- Label uppercase berupa fragmen, tanpa titik.
- Headline 3 sampai 6 kata, maksimal dua baris.
- Nada: percaya diri, terbuka, sedikit kering.

---

## 13. Starter CSS

```css
:root {
  color-scheme: light;

  --bg: #f2f1ee;
  --bg-raised: #faf9f7;
  --bg-sunken: #e9e8e4;

  --ink: #101014;
  --ink-strong: #000;
  --muted: rgb(16 16 20 / 0.62);
  --faint: rgb(16 16 20 / 0.42);

  --line: rgb(16 16 20 / 0.16);
  --line-strong: rgb(16 16 20 / 0.4);

  --accent: #2d81ff;
  --accent-ink: #1659c4;

  --invert-bg: #101014;
  --invert-fg: #f2f1ee;
  --danger: #b3261e;

  --font-display: "Archivo", system-ui, sans-serif;
  --font-body: "Inter", system-ui, sans-serif;
  --font-mono: "Geist Mono", ui-monospace, monospace;
  --font-serif: "Instrument Serif", Georgia, serif;

  --frame: 1280px;
  --pad: 24px;
  --nav-h: 48px;
  --ease-out: cubic-bezier(0, 0, 0.2, 1);
}

@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) {
    color-scheme: dark;

    --bg: #121316;
    --bg-raised: #101014;
    --bg-sunken: #060607;

    --ink: #f2f1ee;
    --ink-strong: #fff;
    --muted: rgb(242 241 238 / 0.6);
    --faint: rgb(242 241 238 / 0.38);

    --line: rgb(242 241 238 / 0.15);
    --line-strong: rgb(242 241 238 / 0.4);

    --accent-ink: #74aaff;

    --invert-bg: #fff;
    --invert-fg: #0b0b0c;
    --danger: #ff6259;
  }
}

html {
  background: var(--bg);
  color: var(--ink);
  font-family: var(--font-body);
  font-size: 16px;
  line-height: 1.5;
}

.frame {
  margin-inline: auto;
  max-width: var(--frame);
  border-inline: 1px solid var(--line);
}

.display {
  font-family: var(--font-display);
  font-weight: 620;
  font-stretch: 118%;
  letter-spacing: -0.035em;
  line-height: 1.02;
  color: var(--ink-strong);
}

.hud {
  font-family: var(--font-mono);
  font-size: 11px;
  font-weight: 500;
  line-height: 1.5;
  letter-spacing: 0.15em;
  text-transform: uppercase;
}

.btn {
  display: inline-flex;
  height: 48px;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding-inline: 24px;
  border: 1px solid transparent;
  border-radius: 0;
  font-family: var(--font-mono);
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  transition: opacity 150ms linear, background-color 120ms linear, color 120ms linear;
}

.btn-primary {
  background: var(--invert-bg);
  color: var(--invert-fg);
}

.btn-primary:hover {
  opacity: 0.8;
}

.btn-secondary {
  border-color: var(--line-strong);
  background: transparent;
  color: var(--ink);
}

.btn-secondary:hover {
  background: var(--invert-bg);
  color: var(--invert-fg);
}

.chip {
  display: inline-flex;
  align-items: center;
  border: 1px solid var(--line);
  background: var(--bg-sunken);
  padding: 1px 6px;
  font-family: var(--font-mono);
  font-size: 10px;
  font-weight: 500;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--muted);
}

.eyebrow {
  position: sticky;
  top: var(--nav-h);
  z-index: 30;
  display: flex;
  justify-content: space-between;
  gap: 16px;
  border-block: 1px solid var(--line);
  background: color-mix(in srgb, var(--bg) 60%, transparent);
  backdrop-filter: blur(12px);
  padding: 12px var(--pad);
}

.rule {
  height: 1px;
  background: var(--line);
}

@media (min-width: 768px) {
  :root { --pad: 40px; }
}

@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}
```

---

## 14. Catatan implementasi

Stack asli:

- Next.js App Router + React.
- Tailwind CSS v4 (lightningcss).
- three.js r184 untuk hero.
- Lenis untuk smooth scroll.
- Radix untuk menu navigasi.
- Lucide untuk ikon UI.
- next/font untuk Archivo, Inter, Instrument Serif, dan Geist Mono.
- Aset: ikon aplikasi webp 256x256, screenshot UI webp dengan rasio 16:10, logo SVG.

Struktur data minimal:

```ts
type CraftApp = {
  slug: string;
  name: string;
  category: string;
  tagline: string;
  status: "Early alpha" | "In development";
  installersReady: boolean;
  platforms: ("macOS" | "Windows" | "Linux" | "Web")[];
  color: string;
  ink: { light: string; dark: string };
  icon: string;
  screenshot: string;
  screenshotAlt: string;
};
```

Saran performa:

- Preload ikon 17 aplikasi karena semuanya di atas fold.
- Lazy-load screenshot lineup dan pakai `decoding="async"`.
- Hormati reduced motion: matikan orbit dan intro, sisakan versi statis.
- Di mobile, kurangi jumlah ikon orbit atau matikan kanvas bila perangkat lemah.
- Simpan `--app` dan `--app-ink` sebagai class per aplikasi, bukan inline style, agar dark mode bisa menimpanya.

---

## 15. Lampiran: bukti pengukuran

Diambil di Chromium, 25 November 2026.

| Item | Nilai |
| --- | --- |
| Viewport uji | 1440, 1024, 768, 390 px |
| Body background | `rgb(242, 241, 238)` |
| Body font | Inter 16 px / 24 px |
| Container | 1280 px, border 1 px kiri-kanan |
| Nav | 49 px termasuk border, sticky, blur 8 px |
| Eyebrow | 43 px, sticky top 48 px, blur 12 px |
| Wordmark | 95.4 px pada lebar 672 px, weight 750, stretch 125% |
| H1 | 36 px desktop, 30 px mobile, weight 620, tracking -0.03em |
| H2 | 60 px desktop, 36 px mobile, weight 620, tracking -0.035em, line-height 1.02 |
| Lede | 18 px, line-height 1.625, maksimal 448 px di hero |
| Tombol | 48 px, mono 11 px bold, tracking 0.12em, radius 0 |
| Chip | mono 10 px, padding 1 px 6 px, radius 0 |
| Kartu lineup | gambar 16:10, gap grid 1 px, ikon 72 px, nama 30 px |
| Grid ikon aplikasi | 80 px desktop, 56 px mobile, shadow 0 6px 14px rgba(0,0,0,.28) |
| Ruler | 60 px, tick tiap 5%, angka 9 px mono, penanda biru |
| Section label | 34 px display uppercase, huruf per huruf, halo 4/10 px |
| Radius dominan | 0 px |
| Font display weight/stretch | 620 / 118% |
| Wordmark weight/stretch | 750 / 125% |
| Total tinggi halaman | 7329 px di 1440 |

File bukti di folder `research/`:

- `page.html`: HTML mentah halaman.
- `site.css`: CSS utama situs.
- `computed.json`, `measure.json`, `measure2.json`, `m3.json`, `overlay.json`, `components.json`: hasil ekstraksi computed style.
- `shots/`: screenshot 1440, 1024, 768, 390, dark mode, dan crop detail.
- `scripts/`: skrip Playwright yang dipakai untuk render dan pengukuran.

---

## 16. Hal yang membuat desain ini terasa "ArtCraft"

Kalau hanya satu hal yang boleh dipertahankan, pertahankan ini:

1. **Kertas hangat plus garis 1 px.** Ini yang membuat halaman terasa seperti dokumen cetak, bukan template SaaS.
2. **Wordmark raksasa di tengah orbit ikon.** Produk menjadi pusat tata surya, bukan ilustrasi stok.
3. **Kontras Archivo 60 px dengan Geist Mono 11 px.** Dua ekstrem ukuran, hampir tanpa ukuran tengah.
4. **Satu warna per produk, dipakai disiplin.** Warna hanya muncul sebagai identitas, bukan dekorasi.
5. **Ruler dan chapter label.** Navigasi terasa seperti alat ukur, bukan menu biasa.
6. **Sudut tajam di mana-mana.** Tidak ada satu pun kartu rounded, kecuali aset ikon.
