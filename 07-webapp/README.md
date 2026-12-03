# SIPRIO CCTV — Phase 4.0 (Immersive Landing Experience)

**Quick start:** Node.js 22, then `npm install`, `npm test`, `npm run typecheck`, `npm run build`, `npm run dev`. Existing `.env.local`, browser workspace and imagery keys remain unchanged. No new API keys are required for the hero.

## Phase 4.0 — landing-only changes

- New self-contained, Y-up glTF 2.0 binary `public/models/jatinangor-twilight.glb` (4,175,904 bytes, 239 material/animation batches). It includes real 3D geometry, embedded procedural textures, PBR metallic/roughness materials, clay and concrete roofs, shop interiors, balcony, roadside details, lights, foliage, people and cars. The earlier `cikeruh-junction.glb` is retained as an inactive legacy asset. The layout is a stylized semi-realistic interpretation inspired by Cikeruh, not a surveyed reconstruction, actual camera network, or documentation photograph.
- Three mode buttons: Lingkungan (default), Analisis (three illustrative priority markers), Perencanaan (two illustrative planned markers). Camera transitions take ~0.78 s, reset follows current mode, fullscreen where supported, keyboard arrow/+/−/Home controls, play/pause. No DSS state is read or changed by this scene. Motion starts paused; reduced motion disables continuous motion and makes camera changes immediate.
- Twelve named traffic groups follow distance-parametrized straight and curved routes in `components/ui/hero-motion.ts`. Models leave the edge of the diorama before looping. This is decorative motion, not a microscopic traffic simulation (no collision, road rules or pedestrian behaviour model). Animation is implemented in Three.js, not embedded as GLB animation clips. Static pedestrians are geometry.
- Three.js uses warm directional key, cool rim/fill, warm point lights, emissive materials and PCF soft shadow mapping. Render on demand via OrbitControls change events, camera transition/animation frames only, visibility and intersection guards, capped pixel ratio (1.5), cached shadow map when traffic is paused. No external HDRI or Draco/KTX2 decoder is required. The larger hero has responsive controls; wheel zoom is enabled when canvas is focused or Ctrl is held; touch scrolling is prioritized on coarse-pointer devices.
- Three transparent 1800×1200 WebP fallback renders from the same shipped GLB, including matching conceptual overlays for analysis/planning; offline render uses VTK, contact shadows and a light-space depth-based soft shadow pass. These are static previews, not screenshots of live Three.js. On load failure/context loss they remain available. Reload page to retry after a context loss.
- All workspace pages, DSS engine, API routes, photos, data, local storage, map, navbar, remaining landing sections and Primero token files are unchanged from Phase 3.6. Only landing-specific CSS was appended. Original assets retained for reference.

### Edit or regenerate the model (optional)

No Python or Blender is needed to run the application. To regenerate procedural geometry and the posters locally:

```bash
python -m pip install -r tools/requirements-immersive.txt
python tools/create_immersive_model.py
python tools/render_immersive_poster.py
```

Use `blender -b --python tools/import_immersive_blender.py` if Blender is installed locally. The import script saves an editable .blend with packed textures; Blender was not available in this environment. To preserve runtime traffic, retain named traffic parent nodes and their coordinate system. Runtime route and overlay positions are defined in `hero-motion.ts`; the poster script mirrors camera and overlay constants.

Three.js implementation references: https://threejs.org/manual/pages/rendering-on-demand.html and https://threejs.org/docs/pages/OrbitControls.html. 

### Verification

69/69 Node unit/regression tests passed, including all 65 previous tests. New checks cover GLB structure/embedded buffers, traffic routes, mode posters and separation from DSS. Strict TypeScript check for the pure motion module; syntax regression test covers all project TS/TSX. Offline VTK successfully imported the GLB and rendered 3 views. Static Chromium layout at 390/768/1024/1440/1920 px has no horizontal overflow, with actual CSS/poster and mocked JSX/system fonts/icons (not a live Next app). Reports: `tests/phase40-asset-audit.json`, `tests/layout-phase40.json`, `tests/phase40-test-output.txt`. Asset/preview authorship scripts are included.

**Limitations:** NPM installation timed out here; full Next.js UI typecheck, production build, runtime Three.js/WebGL, motion, pointer/touch and fullscreen controls could not be verified end-to-end. Test locally before deploying. Poster lighting is an offline approximation of browser lighting. No claimed benchmark FPS or photorealism. Historical documentation and screenshots below refer to their own phases.

---

# SIPRIO CCTV — Phase 3.6 (Spatial Identity & Street Imagery)

## Quick start

Use Node.js 22. `npm install`, `npm test`, `npm run typecheck`, `npm run build`, `npm run dev`.
Copy `.env.example` to `.env.local` only if configuring external services. Do not commit credentials.

## What changed in 3.6

- Master inventory contains A1–A13. Original A4 (Cipacing) and A5 (Cileles) are retired. Old A6–A15 become new A4–A13; original identities (`referenceId`), coordinates, values C1–C9 and costs are retained. Default 5×8 (A1–A5) and 13×8 (A1–A13). Total reference costs Rp34m and Rp91m. No new sites or photos fabricated.
- One-time migration (`schema36`) retains existing user edits, renumbers keys and selected IDs in historical custom snapshots, assigns retired historical locations unused codes above existing IDs, and clears selections of the two rebuilt presets. New installations start custom codes at A14; migrated histories with reserved codes may start higher. Export a JSON backup before upgrading. Existing customized preset input values are preserved; missing promoted candidates are added from master. Historical snapshot calculations remain separate. Original reference files intentionally retain the old IDs.
- Results maps share rank colors (first ink, ranks 2–3 sky, 4–7 medium blue, 8+ pale blue); exploration shows candidate codes. Rankings are not crime-risk categories. C9 and cost remain separate.
- Photo gallery in master detail, map detail and dashboard highest-priority detail. A saved primary photo is shown in thumbnail, compact map popup and dashboard card. No fake images; no default stock photos. Gallery tabs include criteria and planning.
- Mapillary optional: create a client access token at https://www.mapillary.com/developer and set `MAPILLARY_ACCESS_TOKEN` in `.env.local`. Restart Next.js. Open candidate detail → Dokumentasi → Cari Mapillary. Search uses Graph API bounding box around selected coordinates then exact geodesic distance filter (100m), up to 8 results from at most 100 provider results; this is not exhaustive coverage. User confirms photos. Attribution, creator, date (when available), distance, source link and CC BY-SA 4.0 are shown. Missing/expired thumbnails link to the original image. Search again to refresh thumbnails. Live availability and access permissions depend on provider/token. No access token included. See https://help.mapillary.com/hc/en-us/articles/115001770409-CC-BY-SA-license-for-open-data and https://www.mapillary.com/developer/api-documentation/.
- New point: click map, confirm marker, map label suggestion is used; optional `GEOAPIFY_API_KEY` automatically resolves a more complete address on opening a new-point editor. User can edit. Addresses are suggestions and coordinates are never changed by geocoding. Existing points use explicit lookup. Calls send chosen candidate coordinates to the provider; no background bulk geocoding.
- Manual photo upload: JPG/PNG/WebP ≤10 MB input, local compression to JPEG (up to 1000px, ≤180k characters), up to 3 photos per location, photo library capped at 2.4m characters. Capture date optional; author/source, usage permission/license, and privacy confirmation required. Metadata and images stay in separate browser localStorage (`siprio-imagery-v36`); not included in old workspace JSON backup; not shared between devices. Photo keys include coordinate and original ID so moved points do not inherit unrelated imagery. Local-only prototype. User is responsible for permission, privacy and blurring before upload.
- API keys server-only; process-local rate limiting/cache are not production-grade abuse protection. Add authentication, shared quota limits and appropriate storage before public deployment.
- Flat AHP, TOPSIS, C9, Knapsack, sensitivity, KaTeX, original design system, landing visual layout, GLB and favicon preserved. Landing copy updated for five/13 candidates.

## Verification

65/65 Node unit/regression tests; independent NumPy results in `tests/flat-independent-36.json`; strict TS check on core engine, identity, photo parser and address hint; syntax checks on app/components/lib. Full Next.js build/typecheck UI and live provider/browser interaction not verified here (dependencies unavailable). Historical screenshots and prior test reports below refer to their own phases, not 3.6.

---

## Historical documentation (previous phases; superseded where inconsistent)

# SIPRIO CCTV 3.5.1 — Spatial workflow refinement

## Perubahan aktif
- A4 dan A5 dikeluarkan dari inventaris aktif dan dua preset bawaan. Preset utama A1–A3 (3 alternatif, 24 nilai); diperluas A1–A3 dan A6–A15 (13 alternatif, 104 nilai). Nomor tidak diulang; kandidat baru mulai A16. Dataset historis asli dipertahankan untuk audit/regression test. C1–C9, koordinat, nominal biaya lainnya, Flat AHP, TOPSIS, dan optimasi tidak diubah.
- Migrasi otomatis data browser dan impor backup: menghapus A4/A5 dari master dan preset `utama`/`luas`, membersihkan skor terkait serta pilihan pemasangan lama pada preset yang berubah. Skenario custom tersimpan tidak ditimpa, termasuk A4/A5 jika sebelumnya dipakai. Buat/perbarui skenario dari master jika ingin mengeluarkan keduanya dari skenario custom.
- Biaya master baru Rp91 juta, preset utama Rp20,5 juta. Dengan plafon awal Rp15 juta, rekomendasi A3+A1 tetap Rp14 juta. Skor A3 baru 0,746297 (utama) dan 0,785730 (diperluas). Bobot dan CR AHP tidak berubah.
- Peta: hapus kontrol/layer buffer visual, pertahankan pengukuran jarak dan POI yang sudah ada. Legenda kandidat lebih ringkas; CCTV terpasang dan fasilitas publik hanya tampil jika data diimpor dan layer diaktifkan. Atribusi peta tetap tersedia. Peringatan panjang di master dan peta dihapus, status simulasi tetap tercatat dalam metodologi, metadata, dan laporan.
- Bandingkan dua titik: dialog lebih lebar, dua tab Ringkasan/Nilai kriteria, tabel kompak tanpa scroll tabel internal; kriteria custom dipaginasi per 8. Pada viewport sangat pendek, dialog masih dapat digulir untuk aksesibilitas.
- Tambah titik: klik peta, geser pin bila perlu, lalu Isi detail titik. Saran nama jalan/kawasan berasal dari feature bernama yang benar-benar tersedia pada vector basemap di sekitar pin; label bisa tidak tersedia di tingkat zoom tertentu. Tidak mengubah koordinat, skor, atau biaya. Konfirmasi nama/alamat sebelum menyimpan.
- Pencarian alamat lengkap opsional: salin `.env.example` ke `.env.local`, isi `GEOAPIFY_API_KEY` dengan key milik sendiri, restart Next. Tombol Cari alamat dari koordinat mengirim koordinat pilihan saja ke route server dan provider Geoapify, bukan data skor. Key tidak dikirim ke client. Atribusi tampil di modal. Hasil adalah saran alamat terdekat, bukan bukti posisi. Jika key kosong, tetap bisa memakai label peta atau input manual. API route memiliki timeout, cache 24 jam terbatas 256 entri dan throttle 1 detik per proses; produksi publik perlu autentikasi/rate limit bersama dan pemeriksaan kuota. Tidak memakai instance publik Nominatim. Dokumentasi: https://apidocs.geoapify.com/docs/geocoding/reverse-geocoding/ ; https://operations.osmfoundation.org/policies/nominatim/ .
- 59 unit/regression tests mencakup fixture lama dan preset baru, pembanding NumPy, parsing respons geocoder, migrasi, sintaks JSX. Engine strict typecheck lulus. Build Next.js, interaksi browser, dan permintaan provider live belum diuji penuh di lingkungan ini. Preview lama adalah arsip versi sebelumnya.

## Menjalankan
Node.js 22, `npm install`, `npm test`, `npm run typecheck`, `npm run build`, `npm run dev`. Backup workspace sebelum upgrade jika ingin mempertahankan preset 5/15 lama persis seperti semula.

---

## Riwayat versi sebelumnya (historis)

# Phase 3.2 — UX refinement & scenario workflow

Revisi terhadap Phase 3.1 (catatan historis di bawah). Flat AHP dan TOPSIS tidak diubah. Default baru tetap A1–A5/C1–C8, dengan 15 alternatif di master. Preset diperluas menganalisis A1–A15.

- Overview: tabel ringkas tanpa D+/D− (detail tetap di TOPSIS); area perhatian berisi nama, alasan, C9, dan CTA terpisah.
- Peta: tambah titik → klik peta → pin draggable → isi detail modal. Popup tetap di viewport peta (bukan popup anchor bawaan yang terpotong), tidak memaksa zoom, detail panjang di dialog terpisah. Master lain dapat dimasukkan ke snapshot baru dari popup; bobot dan input lama disalin, pilihan anggaran dibersihkan. Hasil lama tidak ditimpa.
- Use case: buka preset tersimpan langsung; buat/perbarui snapshot dari master secara eksplisit. Bobot lama dipertahankan hanya jika definisi/urutan kriteria identik; nilai matriks disalin ulang dari master ketika menggunakan konfigurasi. Anggaran dipertahankan.
- Biaya cadangan A6–A15 (juta rupiah): 6,5; 7; 7; 6,5; 7,5; 7; 6,5; 7,5; 8; 7. Ini angka asumsi ilustratif, bukan harga pasar, survei atau RAB aktual. Untuk preset baru, C9 ≥ 3 diberi status kesiapan asumsi simulasi; C9 < 3 tetap ditahan. Tidak ada klaim kesiapan teknis aktual.
- Penyimpanan: schema/key 31 tetap untuk menjaga workspace lama. Workspace baru memiliki estimasi biaya. Pada browser yang sudah menyimpan v3.1, gunakan Data → Kandidat lokasi → Isi estimasi simulasi untuk mengisi biaya referensi yang kosong saja (tanpa mengubah kesiapan teknis maupun biaya yang sudah ada), kemudian perbarui snapshot secara eksplisit. Snapshot lama tetap utuh.
- Logo navbar menggunakan ikon CCTV versi sebelumnya, favicon pin-kamera tetap. Landing page memiliki section wilayah dan tiga slot foto asli serta penjelasan skenario; lihat `public/scenery/README.md`.
- 35/35 unit test lulus. Engine strict typecheck dan pemeriksaan sintaks dilakukan; build Next.js dan interaksi browser belum terverifikasi karena dependency belum tersedia.

---

# SIPRIO CCTV 3.1 — Decision Clarity & UX

Spatial Decision Support System (SDSS) untuk perencanaan infrastruktur keamanan di kawasan permukiman mahasiswa Jatinangor. Bukan monitoring CCTV langsung. Next.js App Router, React, TypeScript, Tailwind CSS 4, Primero, Three.js + GLB, MapLibre GL JS + OpenFreeMap.

## Menjalankan

Node.js 22 LTS. Ekstrak arsip dan jalankan dari folder project:

```sh
npm install
npm run dev
# http://localhost:3000
# http://localhost:3000/dashboard
npm test
npm run typecheck
npm run build
```

Instalasi memerlukan koneksi registry. Lockfile belum tersedia karena cache dependency kosong dan percobaan instalasi online tidak selesai dalam batas waktu pengujian. Setelah berhasil, commit lockfile. `.env.example` menyediakan opsi style peta alternatif. Atribusi OpenFreeMap/OSM tetap ditampilkan. Basemap eksternal membutuhkan jaringan.

## Phase 3.1

- Landing page, aset GLB, design tokens Primero, dan navbar horizontal dari v3 dipertahankan. Favicon `app/favicon.ico`, `app/icon.svg` dan ikon brand `public/brand.svg` (pin + kamera).
- Dashboard: kartu utama prioritas, panel rekomendasi fase pertama, perhatian teknis, kestabilan keputusan, dan status skenario. Jika perhitungan belum valid atau semua alternatif seri, tampilkan kondisi tersebut, bukan pemenang tunggal palsu.
- `/lokasi`, `/kriteria`: form tambah/edit dengan dialog HTML native, fokus modal, Escape, konfirmasi batal bila ada perubahan (kriteria meminta konfirmasi setiap penutupan). Form lokasi memiliki tab Informasi, Kriteria, Kelayakan & RAB. Dialog yang sama digunakan dari peta. Master data dipisahkan dari snapshot; buat ulang snapshot secara eksplisit untuk menggunakan perubahan master.
- `/skenario`: dua preset, pilihan lokasi/kriteria dan snapshot custom. A1–A5 utama, A6–A15 cadangan, tambahan A16+. C1–C8 kriteria awal, C9 khusus kendala, tambahan kriteria C10+. Maksimum 15 kriteria aktif. Skenario baru tidak otomatis terisi bobot.
- `/ahp`: hanya Flat AHP. Mode panduan per pasangan dan matriks langsung; warna membedakan input, diagonal, nilai resiprokal. Perhitungan: power iteration (toleransi perubahan maksimum 1e-12), Aw, lambda maksimum, CI, RI, CR, bobot. Klik sel/nilai untuk dialog formula, substitusi dan hasil dari mesin aktual. CR > 0,10 atau data tidak lengkap memblokir TOPSIS. Sumber penilaian dapat dicatat.
- `/matriks`, `/topsis`: matriks dinamis, null bukan nol, validasi satuan/skala, normalisasi vektor, matriks berbobot, solusi ideal benefit/cost, jarak, nilai preferensi, ranking seri. Klik sel hasil atau pembagi kolom untuk membuka calculation trace. Presisi penuh digunakan di engine; tampilan dibulatkan. Kolom nol dinormalisasi ke nol; jika semua solusi tidak membedakan, CC netral 0,5 dan alokasi otomatis ditahan.
- `/sensitivitas`: perubahan satu bobot ±10/20/30%, redistribusi proporsional, ranking stabil, rentang rank, trace perubahan bobot. Bukan probabilitas statistik.
- `/peta`: MapLibre GL JS + OpenFreeMap Positron/Liberty. Popup marker berisi skor, rank (mode snapshot), status C9/RAB, bukti spasial, koordinat, edit master, koreksi posisi. Tambah atau koreksi pin dengan klik/drag sebelum membuka modal editor. Mode master tidak menampilkan skor snapshot yang mungkin tidak sesuai. Layer impor CCTV/POI (WGS84 Point GeoJSON max 5.000 titik / 5 MB) bersifat sementara, buffer geodesik hanya radius referensi; jarak lurus bukan jaringan atau cakupan aktual. Tidak menimpa C7/C8 otomatis. Batas administratif belum terverifikasi.
- `/anggaran`: C9, prasyarat teknis, RAB; Knapsack exact sparse Pareto frontier per fase, greedy priority-first, pilihan manual fase 1. Tujuan jumlah CC adalah asumsi utilitas aditif, bukan manfaat sosial absolut; optimasi berurutan bukan optimum global seluruh fase. Maksimal 12 fase. Kandidat tertahan tidak otomatis layak pada fase berikutnya. Trace biaya dan jumlah CC pada rencana fase.
- `/laporan`: CSV, print, JSON snapshot audit lengkap (termasuk iterasi AHP), backup workspace. Ekspor snapshot audit berbeda dari file impor backup.
- Tabel: header sticky, kolom identitas sticky untuk tabel matriks, zebra subtil, highlight peringkat pertama, sel ideal positif/negatif, sel invalid, score bar, label status. Fokus halaman menggunakan Sky / Ink dan warna semantik.

## Migrasi Flat AHP dan provenance

File referensi `lib/datasets/ilustratif.json` dan `kandidat-a1-a15.json` tidak diubah. Benchmark hierarkis lama di JSON dan kode arsip `.ts.txt` dalam `references/` hanya untuk dokumentasi, tidak digunakan oleh engine aktif. Tidak tersedia matriks Flat AHP terukur dari pengguna. Untuk preset demonstrasi, **dibuat penilaian sintetis baru** dengan rasio prioritas contoh C1..C8 = 6:3:4:2:2:1:1:1. Rasio pasangan dibulatkan ke nilai skala Saaty terdekat menurut jarak logaritmik; jika jarak sama, pertahankan kandidat pertama dari algoritma pencarian. Matriks resiprokal dibentuk otomatis. Rasio ini merupakan pilihan desain simulasi, bukan hasil wawancara atau konversi bobot hierarki. Pengguna dapat mengosongkan, mengisi ulang atau memuat preset secara eksplisit. Seluruh hasil harus dihitung ulang dengan data dan penilaian yang tervalidasi untuk penelitian.

- CR = 0,0021008936633 (0,2101%). Bobot C1..C8 ≈ 30,8834%, 16,6342%, 18,4876%, 9,5647%, 9,5647%, 4,9552%, 4,9552%, 4,9552%.
- A1–A5: A3 (0,781104), A1 (0,537868), A2 (0,428470), A4 (0,413124), A5 (0,153342).
- A1–A15: A3 (0,795066), A1, A2, A4, A14, A10, A15, A11, A6, A12, A9, A13, A5, A7, A8.
- Uji ±20%: himpunan pemenang tetap 16/16 pada kedua preset, urutan lengkap tetap 13/16 dan 3/16.
- Dengan plafon Rp15 juta dan C9 minimum 3, fase 1 memilih A3+A1, Rp14 juta. Jika fase 2 ditambahkan dengan plafon sama, A2+A5, Rp12 juta. A4 ditahan karena kelayakan. Biaya A6–A15 kosong; tidak diimputasi.
- Seluruh koordinat, nilai, biaya, dan kesiapan awal masih simulasi/referensi, belum hasil survei tervalidasi. Kesiapan asumsi empat kandidat tidak sama dengan konfirmasi teknis.

## Penyimpanan dan upgrade

localStorage baru `siprio-v31-local-v1` (schema 31). Versi 3.0 tidak ditimpa dan backup versi lama tidak diimpor otomatis, karena matriks hierarki tidak dapat dianggap sebagai matriks datar. Ekspor cadangan dari versi lama sebelum berpindah. Untuk custom lama, salin data master yang diperlukan lalu isi penilaian Flat AHP baru. Fase ini belum memakai PostgreSQL/PostGIS, autentikasi, database server, RLS atau audit immutable. Jangan gunakan penyimpanan browser untuk data sensitif atau kolaborasi produksi.

## Pengujian yang benar-benar dilakukan

- 33/33 unit test dari modul TypeScript aktual, menggunakan TypeScript global yang tersedia di lingkungan pembuatan. Output: `tests/last-test-output.txt`.
- Bobot, matriks, CR dan skor TOPSIS kedua preset dibandingkan dengan NumPy eig + normalisasi vektor independen. Golden: `tests/flat-independent.json`, generator: `tools/verify_flat.py` (memerlukan Python + NumPy).
- TypeScript strict pada `lib/analysis.ts` dan `lib/decision.ts`; pemeriksaan sintaks transpile untuk 26 file TypeScript/TSX aplikasi. Ini bukan typecheck UI penuh.
- Verifikasi integritas ZIP dan kesamaan checksum GLB dengan arsip v3.
- **Belum diverifikasi:** instalasi penuh, `npm run typecheck` keseluruhan, `next build`, render Next.js di browser, popup/modal interaktif, MapLibre/WebGL, tes E2E atau deployment. Tidak ada screenshot runtime baru. Pratinjau landing di `previews/` berasal dari versi sebelumnya (statis).

## Next phase

Validasi instrumen penelitian dan data lapangan; database PostgreSQL/PostGIS, kontrol akses server-side, provenance tiap nilai, snapshot immutable, audit, analisis cakupan terverifikasi dan tes browser/E2E. Maximum coverage memerlukan parameter kamera, penghalang dan data target cakupan yang valid. Jangan gunakan buffer ilustratif sebagai coverage aktual.

Dokumentasi: https://maplibre.org/maplibre-gl-js/docs/ · https://openfreemap.org/quick_start/ · https://www.openstreetmap.org/copyright

### Hotfix 3.2.1 — JSX dan akses LAN

- `components/workspace/pages.tsx`: notasi himpunan biner pada rumus anggaran menggunakan string JSX (`{"{0,1}"}`), bukan comma operator. Memperbaiki TS2695 dan TS18007.
- `next.config.js`: `allowedDevOrigins` mengizinkan host pengembangan `192.168.1.31` saja. Ubah IP tersebut bila alamat LAN berubah; tidak perlu wildcard. Restart dev server setelah mengubah konfigurasi.
- `tests/jsx-regression.test.cjs`: pemeriksaan diagnostik TypeScript khusus TS2695/TS18007 dan sintaks seluruh project, untuk menangkap masalah yang tidak terdeteksi oleh transpileModule saja. Ini bukan pengganti typecheck penuh.
- Algoritma, data, localStorage, layout, dan aset tidak diubah. Pengujian lokal menggunakan TypeScript global karena dependency project belum tersedia; typecheck penuh, HMR melalui LAN, dan production build tetap perlu diuji setelah `npm install` pada mesin pengembang.

## Phase 3.3 — editorial layout & spatial workflow

Baseline: Phase 3.2.1 hotfix. Storage key `siprio-v31-local-v1`, dataset, Flat AHP, TOPSIS, planning and sensitivity engines, 3D GLB, brand logo, favicon and local allowedDevOrigins are unchanged. Existing local workspaces remain compatible.

- Landing: explicit 2/6/4 editorial grid for research-area heading, three equal-aspect photo slots, responsive 5/7 scenario section, and four clear workflow cards. Add actual photos under `public/scenery/` using the existing names.
- Workflow: seven links in one horizontal row; local horizontal scrolling on narrow screens, active link brought into view. Completed icons indicate data availability, not verified field results.
- Spatial: `/peta` defaults to exploration; `/peta#hasil` opens result mode (including link from TOPSIS). Exploration can show active snapshots, all master records or records outside the scenario. Result mode shows snapshot scores and can filter attention or saved budget selections. Master records have no calculated ranking. Detail values for snapshot locations use current scenario scores, not stale master scores. Adding and editing still uses the location dialog and map picking; including a candidate creates a new snapshot. Candidate search is local (code/name/address), not a public geocoder. CCTV/POI layers can be toggled; imported data remains session-only. No actual viewshed/coverage inference.
- Compare: two candidates in the same active scenario, with original criterion values, score, rank, C9 and cost. The dashboard explanation displays squared ideal-distance terms calculated from actual TOPSIS values. No causal attribution is inferred.
- Popup: fixed overlay on desktop, readable panel immediately below map on small screens so it does not get clipped. GeoJSON export remains available. PNG map snapshots are deferred until live WebGL/tile export and attribution can be tested.

Verification: 36/36 existing tests including JSX regression passed using installed global TypeScript. Static Chromium layout checks (390/768/1024/1440/1920px) found no document-level horizontal overflow for the two revised landing sections or stepper, equal-height photo slots, and all seven workflow links on one row. At 390 and 768px the stepper itself scrolls horizontally. Preview PNGs use transpiled JSX markup, actual CSS and fallback system font / substitute icons; they are not screenshots of a running Next.js app. See `previews/phase33/` and `tests/layout-phase33.json`. Registry DNS (`EAI_AGAIN`) prevented dependency installation, so full typecheck, Next.js build, live map rendering and interactions are still unverified. Run `npm install`, `npm run typecheck`, `npm test`, and `npm run build` locally.

## Phase 3.4 — Calculation Intelligence & Explainability

Baseline Phase 3.3. Engine Flat AHP/TOPSIS, eligibility, exact sparse-frontier Knapsack, sensitivity and spatial engine unchanged; localStorage key/schema, datasets, GLB, favicon, logo, horizontal navbar, landing photo slots and MapLibre remain compatible. No migration or reset required. KaTeX is the only new runtime dependency (`^0.16.22`); global CSS loaded through root layout. `katex.renderToString` uses `trust:false`, with MathML for accessible notation. No external CDN needed once dependencies installed.

- `/ahp`: default summary with CR/weights and interpretation derived from active data; switch to calculation, six stage tabs, original guided/matrix input and iteration trace retained. Source of judgments remains user-editable. For incomplete inputs, blocked stages explain the prerequisite.
- `/topsis`: summary/ranking, seven stages, variable definitions, cell traces, per-alternative/per-criterion explorer popup; the selected criterion is traced through vector norm and weighted value, then all criteria contribute to D+/D− and CC. Concept scale is a CC visualization, not an actual projection of eight-dimensional distances.
- `/sensitivitas`: existing variation controls, rank-difference heatmap, selected perturbation rank chart and full redistributed weights. Positive change means improved rank, negative means lower rank. Tested scenarios are not probabilities.
- `/anggaran`: exact 0/1 Knapsack remains an optional planning strategy, alongside priority-first and manual phase-1 selection. Comparison on same eligible set and phase ceiling; up to six best feasible combinations via exact enumeration when ≤18 eligible candidates (including empty combination). Above 18 only the two strategy results are compared; no claim of enumerating all subsets. Objective ΣCC assumes additive preference scores; not measured security benefit or coverage. Phase comparison uses remaining candidates after earlier phases under the selected strategy; no global multi-phase optimum claim. Maximum coverage deferred until reliable spatial coverage evidence exists.
- `/metodologi`: standalone public page linked from landing and workspace nav, formulas, variable definitions, assumptions, limits and references. No new GIS evidence calculations added in this phase.
- `/laporan`: download self-contained HTML report, with native MathML rendered by KaTeX (no internet required in MathML-capable browser), source labels, all AHP iterations, TOPSIS matrices, numeric substitutions, distances, sensitivity ±20%, eligibility and phase allocation. Open HTML and use its print button to save PDF; not a native server-generated PDF. CSV, JSON and backups retained. Report excludes temporary GIS layers not persisted in snapshot. Canonical formulas and numeric trace expressions rendered with KaTeX; prose/inline notation remains text. Report numeric tables use readable text for some long substitutions.

### Verification 3.4

- 48/48 tests passed: 36 inherited plus 12 new (explorer equivalence for both presets, invalid/zero/tie cases, combination enumeration and larger-set guard, audit sensitivity weights, numeric TeX, canonical formulas, HTML report/escaping). `tests/last-test-output.txt` is actual output. Local tests used installed global TypeScript and existing bundled KaTeX 0.16.27 via a temporary loader outside the archive, since NPM registry returned EAI_AGAIN. On a normal installation `npm test` uses project dependencies, with no loader required.
- Strict TypeScript checks on pure `lib/analysis.ts`, `lib/decision.ts`, `lib/explain.ts` passed. Compiler syntax and targeted TS2695/TS18007 diagnostics passed. No full React/UI typecheck, Next build, or browser E2E verified: registry DNS remains blocked; package lock not generated. Do not suppress TS errors. Verify on developer machine via `npm install`, `npm run typecheck`, `npm test`, `npm run build`, `npm run dev`.
- GLB SHA-256 identical to Phase 3.3: `b9fb5c8be96d6253a8faf7488c79468de7447dee1a166fa4a28cc264b4ee4061`. All presets remain simulation/reference, no field verification claimed. Earlier README status lines describe historical versions; Phase 3.4 supersedes their test counts and feature status. Reserve costs have been filled as simulation estimates since v3.2, not verified RAB.

## Phase 3.4.1 — calculation clarity

- Iteration notes show compact key values, convergence status and expandable precision. Convergence does not imply CR consistency.
- TOPSIS concept/explorer, sensitivity heatmap and budget comparison use collapsed disclosure panels.
- HTML export starts with a decision summary; all calculation sections and AHP iterations remain available. Before printing, details expand; after printing, previous state is restored.
- Spatial workspace and calculation engine unchanged. 49 tests passed using global TypeScript and local KaTeX 0.16.27; full Next.js dependency installation, UI typecheck and production build not verified.

## Phase 3.4.2 — visual consistency and data clarity
- Fix cascade: `.ws details>summary` overrode accordion horizontal padding. Explicit workspace selectors now keep the insets consistent.
- Refined manual phase-one selection cards, budget use and remaining balance; over-budget attempts keep the current selection intact. Report separates ranking, CR, budget, and applied choices.
- Hide internal scrollbar chrome, retaining native overflow and keyboard/touch interaction. Storage failure alerts remain; normal storage labels and repetitive file-source labels removed from the inventory. Source metadata remains in snapshots and exports.
- Bundled JSON datasets are unchanged compared with the supplied reference files. C1–C9, names, and coordinates are **illustrative/unverified**, not newly measured data. A6–A15 costs remain planning assumptions from Phase 3.2. Do not claim accuracy or publish a final recommendation before field verification. No changes to the engine, model, or localStorage schema.

## Phase 3.5 — Decision Overview Refinement

Five requested changes only; no scenario-comparison feature, photo documentation or field-survey module. Landing page, GLB, design tokens, original JSON datasets, Flat AHP/TOPSIS, C9 and optimization engine remain unchanged. Original scores/coordinates/costs are preserved. `lib/datasets/location-review.json` is a separate identity overlay; `references/location-review-3.5.md` records public sources and limitations. `/metodologi` exposes the audit as an expandable section. Names A10 and A13 now describe school areas: public education reference coordinates match SMPN 1 and SMAS Darul Fatwa respectively, not a confirmed bend/intersection. Remaining candidate positions are reference pins; no exact street placement or administrative containment is verified. No coordinates are replaced. All labels are descriptive, not official road identifiers.

Local storage key stays unchanged. On load, `migrateReferenceLabels` only updates legacy original names matching ID, original name, address, both coordinates and reference source in master data and default preset snapshots (`utama`, `luas`). User-modified identities and custom snapshots remain unchanged. Scores, budget, selected IDs, timestamps and all coordinates stay untouched. The raw source dataset remains intact for reproducibility. Export a backup before updating if you need to retain the old labels.

Dashboard: primary ranking and phase-one recommendation, horizontal stepper, compact rank table, read-only lazy-loaded MapLibre/OpenFreeMap overview with real active snapshot coordinates and top-rank marker, fallback when basemap fails, clickable readiness checklist, attention and sensitivity. AHP readiness is computational only; selected installation is checked for eligible unique IDs, positive costs, valid discriminatory ranking and budget. No field validation is implied. MapLibre attribution remains visible. Full map controls remain in `/peta`.

Budget: expandable `Dasar asumsi RAB` and public methodology show the proportional breakdown of the existing simulated per-site total. Baseline Rp7,000,000: camera Rp1,500,000; mounting Rp1,750,000; network Rp1,000,000; electricity Rp750,000; recording allocation Rp750,000; installation labor Rp750,000; contingency Rp500,000. Rounding remainder goes to contingency. Not a quote, quantity take-off or local price survey; recurrent operating cost, tax and special works are not modeled separately. Total A1–A5 remains Rp32m; A1–A15 Rp102.5m. No new dependencies.

Verification in this environment: 54/54 unit/regression tests passed using global TypeScript and existing KaTeX 0.16.27 bundle (temporary test module, not packaged). Includes 5 new tests for reference labels/migration, unchanged inputs, RAB totals, readiness and stored decisions. Strict tsc for numerical and data modules passed. JSX syntactic diagnostics and comma-operator regression passed. Static dashboard markup/CSS checked in Chromium 390/768/1024/1440/1920 px (mock hooks/icons/font, map loading placeholder; not actual React runtime). NPM registry DNS EAI_AGAIN; full dependency install, UI typecheck, production build and live MapLibre rendering not verified. Run `npm install`, `npm test`, `npm run typecheck`, `npm run build` locally. Phase 3.5 supersedes older README verification counts. GLB SHA-256 unchanged: b9fb5c8be96d6253a8faf7488c79468de7447dee1a166fa4a28cc264b4ee4061.
