# SiPrioCCTV Jatinangor

Website pendukung keputusan untuk memprioritaskan lokasi CCTV di Jatinangor. AHP menentukan bobot kriteria, TOPSIS menyusun peringkat urgensi, lalu biaya dan kesiapan teknis menentukan fase pemasangan.

## Mulai

Gunakan Node.js 24 dan jalankan dari root repositori:

```bash
cd 07-webapp
npm ci
npm run dev
```

Buka [localhost:3000](http://localhost:3000). Untuk pemeriksaan proyek, jalankan `npm run verify` dari `07-webapp/`. Petunjuk konfigurasi dan deploy ada di [README website](07-webapp/README.md). Pilih `07-webapp` sebagai **Root Directory** di Vercel.

## Struktur repo

| Lokasi | Isi |
| --- | --- |
| [07-webapp/](07-webapp/) | Aplikasi Next.js, komponen, mesin DSS, preset JSON, dan skrip verifikasi |
| [docs/](docs/) | Rencana revisi website dan referensi desain |
| [archive/](archive/) | Proposal, paper, data rujukan, prototipe offline, dan dokumentasi historis |
| [PROGRESS.md](PROGRESS.md) | Log pengerjaan |
| [AGENTS.md](AGENTS.md) | Panduan kontribusi dan invarian model |

## Acuan model dan data

[Naskah final UTS](archive/dss_revisi_markdown/dss_revisi.md) adalah acuan model kanonik. Website menyediakan preset `naskah_uts` untuk mereproduksi hasil naskah serta preset `ilustratif` untuk demo. C1–C8 dipakai untuk urgensi. C9 dan biaya dipakai dalam alokasi fase. Nilai per segmen berstatus simulasi atau estimasi sampai diukur di lapangan. Lihat [data dan sumber](archive/08-docs/data-dan-sumber.md) untuk rincian.
