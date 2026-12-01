# SiPrioCCTV UX Agent Kit

Paket handoff, bukan salinan repository atau aplikasi yang siap deploy.

## Mulai
1. Buka checkout aktual `Faruuuqqq/dss-hebat` di coding agent.
2. Tambahkan `SIPRIOCCTV_UX_AUDIT.md` ke konteks agent (bisa diletakkan di `docs/` jika sesuai struktur HEAD). Baca `AGENTS.md` existing terlebih dahulu; jangan replace.
3. Gunakan `AGENT_PROMPT.md` sebagai perintah eksekusi. Minta agent memulai M0–M1 dan menguji perubahan sebelum melanjutkan.
4. `starter/` berisi contoh kode baru yang terpisah dari proyek; sesuaikan dengan store, routing, dan CSS aktual. Jangan copy seluruh folder ke repo tanpa review.

## File
- `SIPRIOCCTV_UX_AUDIT.md`: audit, flow, UX spec, mapping source, acceptance criteria.
- `AGENT_PROMPT.md`: instruksi copy-paste.
- `starter/workflow-status.ts`: pure selector untuk menghitung status 4 langkah, revision token, dan review; tidak mengubah perhitungan DSS.
- `starter/workflow-status.test.mjs`: 12 unit test untuk selector, dengan fixture sintetis.
- `starter/DecisionStepper.tsx` + `decision-stepper.css`: contoh komponen React stepper dan gaya terisolasi; belum diuji terhadap Next.js repository. Integrasikan Next Link, design tokens, dan status actual store. Letakkan status alasan di halaman tujuan, gunakan heading focus saat route/step berubah.
- `STARTER_TEST_RESULTS.txt`: hasil test nyata selector dan strict TypeScript check.

## Tes starter (Node 22.16+ atau 24; TypeScript CLI opsional)
```bash
cd starter
node --experimental-strip-types --test workflow-status.test.mjs
tsc --noEmit --strict --target es2022 workflow-status.ts
```

12/12 test lulus di sandbox (Node 22.16.0), selector TypeScript lolos strict check. Komponen React belum dibuild karena dependencies repository tidak tersedia. Git clone gagal karena DNS sandbox, jadi kode ini bukan patch yang sudah diintegrasikan, dan tes repository belum dijalankan. Nilai readiness dan computed revision **wajib** dipetakan dari validasi/hasil real engine, bukan selalu `true` atau sekadar salinan revision input; contoh test hanya fixture selector. Signature `data` harus mencakup input review (termasuk C9/RAB), `urgency` hanya input ranking, `weights` model+matriks, `allocation` kendala. Simpan review metadata per konteks skenario. Jika ada policy existing untuk eksplorasi CR tidak konsisten, tampilkan hasilnya sebagai eksplorasi, jangan sebagai keputusan tervalidasi. Tidak ada data survei/angka engine baru di starter.
