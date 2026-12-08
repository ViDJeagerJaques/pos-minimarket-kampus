# HANDOVER — SAM Mart POS


## 1. Document Control

| Atribut | Nilai |
| --- | --- |
| Judul | Panduan serah terima dan AI coding agent |
| Versi | 0.1.1 |
| Status | DRAFT — review internal; bukan otorisasi produksi |
| Tanggal | 2026-12-04 |
| Lokasi target | docs/HANDOVER.md |
| Pengampu | David (koordinator); seluruh anggota |
| Baseline sebelumnya | v0.1.0; panduan terpadu |
| Snapshot master | a30b184f8a4eedf10ba465530d3f3e62a089d5a7 |
| Sumber utama | Enam dokumen v0.1.1; master prompt 07–12 |

Keputusan koordinator, status DEC existing, persetujuan SOP pengelola, bukti kode, hasil tes, dan readiness merupakan dimensi terpisah. READY = pekerjaan dengan prasyarat terpenuhi; CONDITIONAL = desain/fixture atau bagian independen saja sampai syarat terpenuhi; BLOCKED = keputusan/kontrak/akses wajib belum tersedia; DEFERRED = di luar scope aktif. Semua tanggal target bersifat bersyarat. Tidak ada pengujian baru, migrasi, observasi, atau perubahan repository dalam penyusunan paket ini.


## 2. Quick start dan kondisi proyek

SAM Mart POS adalah aplikasi kasir dan inventaris SAM Mart UMRI, desktop Windows, Electron/React/Vite/TypeScript, Node HTTP loopback dan SQLite lokal. Satu PC kasir, offline-first, target langganan Rp0 dalam batas gratis, tanpa LAN atau bank API otomatis. Tiga role desktop target ADMIN/CASHIER/STOCK_CREW; dua profil online read-only Manajer/Owner. Kru Stok, topologi, SOP uang/stok/member/pajak belum disahkan. Target 7 Desember 2026 untuk observasi, Januari 2027 go-live bersyarat. Master masih di merge PR #59 pada pemeriksaan ulang 4 Desember; 507/507 PASS adalah laporan historis, bukan hasil baru. Demo TASK-036 dilaporkan tercapai; bukan GO produksi. Token UI existing hijau-putih, Inter target jika lokal dan diuji, jangan redesign menyeluruh.

Mulai dari TASKS, pilih pekerjaan independen READY yang dependensinya terpenuhi. Jangan menganggap draft sebagai kontrak final.
| Anggota | Tanggung jawab | Batas review |
| --- | --- | --- |
| David | Koordinasi, analisis, DB, review integrasi | Meminta keputusan pengelola, bukan menyetujui SOP sendiri |
| Syafroni | Frontend, komponen, navigasi, UX | Kontrak backend reviewed |
| Rahmat | Backend, Electron, integrasi, migrasi bersama David | Integrity dan security review |
| Naazmi | QA, fixture, dokumentasi, evidence | Tidak menandai PASS tanpa tes |


## 3. Urutan baca dan sumber kebenaran

| Urutan | Dokumen | Tujuan |
| --- | --- | --- |
| 1 | PROJECT-CONTEXT.md | v0.1.1; sumber utama tidak diubah |
| 2 | REQUIREMENTS.md | v0.1.1; sumber utama tidak diubah |
| 3 | FEATURES.md | v0.1.1; sumber utama tidak diubah |
| 4 | ROADMAP.md | v0.1.1; sumber utama tidak diubah |
| 5 | OBSERVATION-CHECKLIST.md | v0.1.1; sumber utama tidak diubah |
| 6 | GAP-ANALYSIS.md | v0.1.1; sumber utama tidak diubah |
| 7 | PRD.md | v0.4.0; rancangan DRAFT |
| 8 | DATABASE.md | v0.3.0; rancangan DRAFT |
| 9 | ARCHITECTURE.md | v0.3.0; rancangan DRAFT |
| 10 | AUTHORIZATION.md | v0.3.0; rancangan DRAFT |
| 11 | TASKS.md | v0.4.0; rancangan DRAFT |
| 12 | HANDOVER.md | v0.1.1; rancangan DRAFT |

Baca juga AGENTS.md, README.md, DECISIONS.md, CONTEXT.md, kontrak API, SCOPE dan AC existing, serta kode/migrasi/tes yang relevan pada HEAD aktual. Jika berbeda, laporkan ID dan bukti; jangan memilih sendiri aturan bisnis baru. REQUIREMENTS menyimpan kebutuhan; PRD menguraikan perilaku; DATABASE/ARCHITECTURE/AUTHORIZATION mengatur rancangan; TASKS menyimpan spesifikasi kerja; spreadsheet menyimpan progres harian.

## 4. Environment setup dan command repository

Gunakan checkout pribadi dan data sintetis, bukan PC toko. Node >=24 sesuai manifest backend; verifikasi kompatibilitas Electron Windows dan lockfile sebelum memasang dependensi. Instalasi `npm ci` per subproject hanya bila package-lock tersedia dan cocok (PENDING VERIFICATION; lockfile belum diperiksa). Jika tidak cocok, minta review, jangan memperbarui lockfile sembarangan. Perintah di bawah adalah panduan untuk tim, tidak dijalankan dalam penyusunan dokumen ini.

```bash
git clone https://github.com/ViDJeagerJaques/pos-minimarket-kampus.git
cd pos-minimarket-kampus
git switch master
git status --short
git rev-parse HEAD
```

| Command dari scripts / dokumentasi | Kegunaan dan guard |
| --- | --- |
| `npm --prefix backend run sandbox:db:path` | Verifikasi direktori sandbox dahulu; stop jika path tidak sesuai |
| `npm --prefix backend run sandbox:db:migrate` | Hanya fixture/DB sandbox baru setelah review migrasi |
| `npm --prefix backend run sandbox:db:seed:demo` | Hanya fixture sintetis, setelah path dan izin jelas |
| `npm --prefix backend run sandbox:db:verify` | Cek database sandbox |
| `npm --prefix backend run sandbox:start` | Server lokal sandbox |
| `npm --prefix frontend run dev` | Renderer development; konfigurasi API sandbox wajib diperiksa |
| `npm --prefix desktop run start:sandbox` | Electron sandbox |
| `npm --prefix backend run sandbox:test` | Suite backend sandbox |
| `npm --prefix frontend run test` | Suite frontend |
| `npm --prefix desktop run test:sandbox-env` | Isolasi environment |
| `npm --prefix backend run typecheck` | TypeScript backend |
| `npm --prefix frontend run typecheck` | TypeScript frontend |
| `npm --prefix frontend run build` | Build renderer |
| `npm --prefix desktop run build:sandbox` | Installer sandbox, bukan release produksi |

Semua nama script di atas ditemukan dalam manifest atau SANDBOX.md snapshot; efektivitas eksekusi dan instalasi masih pending verifikasi. Jangan menggunakan `db:migrate`, `db:seed:demo`, `start:spike`, `build` non-sandbox pada data operasional untuk latihan. Cek application ID, root data, DB, config, log, backup, output installer, namespace dan target Sheets. POS_SANDBOX=1 opt-in; jangan override guard. Jangan menyimpan secret dalam repo, prompt, screenshot, log atau tracker.

## 5. Workflow development, Git dan tracker

1. Buka [HAHAHA](https://docs.google.com/spreadsheets/d/1D9luf6n2STOOsTSR3lOkdUTf2WmD4NPe7K51hcRqT9o/edit). Dua tab V2 belum dibuat. Setelah review 12 draft dan izin, tambah ROADMAP & TASK V2 serta PROMPT AI V2; tab/41 task lama tidak dihapus.
2. Pilih Package ID V2-WP-xxx berdasarkan urutan topologis, readiness dan reviewer, cocokkan Prompt ID V2-WPP-xxx yang unik di TASKS v0.4.0. V2-TASK-xxx/V2-Pxxx lama adalah subtask legacy, bukan unit tracker aktif; 41 TASK MVP tetap historis. Pastikan semua dependensi dan keputusan wajib tersedia; CONDITIONAL hanya irisan aman; BLOCKED tidak dikoding; DEFERRED tidak diaktifkan.
3. Salin kartu paket dan subtask yang relevan ke template sesuai kategori; satu prompt utama per paket akan dibuat pada tahap tracker. Untuk paket besar jalankan irisan kecil, bukan satu PR raksasa. Reviewer memastikan setiap subtask, AC, tes dan bukti selesai; paket Done hanya setelah seluruh subtask dalam scope lulus. Catat SHA, file scope, test minimum dan keputusan. Jangan memasukkan secret atau data toko.
4. Buat branch kecil dari master yang telah diverifikasi, contoh `git switch -c feat/v2-wp-001-short-slug` (sesuaikan ID dan kategori). Jangan mencampur modul. Sandbox bukan branch strategy. Periksa diff dan jalankan tes aktual.
5. Agent melapor hasil; PIC/reviewer periksa diff, bukti DB/tes, scope, izin. Commit/push/PR hanya atas instruksi eksplisit; merge setelah review manusia, tes dan gate terkait. Jangan force push, reset destruktif atau menutup temuan tanpa bukti.
6. Perbarui status harian Backlog/To do/In progress/Review/Done, link PR, evidence, blocker dan target aktual di spreadsheet ketika tab tersedia. Readiness terpisah. Jika spesifikasi berubah, revisi TASKS dan keputusan secara terkoordinasi, baru sinkronkan tracker.

DoR/DoD mengikuti TASKS §10. Dependency graph §6, mapping 200 subtask §5, tracker §11. Jika agent mendapati fitur sudah tersedia, uji dan dokumentasikan, jangan duplikasi. Jika source tidak bisa dibaca, laporan parsial dan hentikan bagian terdampak.

### Konsolidasi backlog dan aturan eksekusi

52 paket menggantikan 200 unit tracker, tanpa menghapus subtask atau 41 riwayat MVP. Readiness paket: 5 READY, 13 CONDITIONAL, 31 BLOCKED, 3 DEFERRED. Prioritas paket adalah prioritas tertinggi subtask, bukan scope produksi otomatis. Pekerjaan independen yang aman boleh dilakukan sebagai irisan terpisah dengan reviewer, tetapi tidak membuka aturan bisnis pending atau menandai paket Done. Jangan membuat task backend untuk setiap indikator. Gunakan kembali fondasi existing, cek implementasi aktual dan tes. Jika bukti sudah memenuhi AC, catat regresi, bukan rebuild. Jika ditemukan bug, buat tindakan fokus berbasis bukti. Paket besar memakai beberapa PR kecil dengan satu Prompt ID stabil. Catat subtask ID pada commit/PR/evidence; review kontrak lintas backend/frontend sebelum integrasi.

Template berikut memakai istilah Task ID sebagai Package ID aktif; sertakan Subtask ID legacy apabila relevan. Jangan mengubah atau mendaur ulang ID. Sumber lain yang masih merujuk TASKS v0.3.0 diperlakukan sebagai referensi historis; rekonsiliasi setelah izin. Tracker belum dibuat atau diubah.

## 6. Reusable AI prompt templates

Gunakan di Muse AI, Codex, OpenCode atau agent lain. Isi placeholder dari satu task, bukan dari tebakan. Template tidak memberi izin tindakan eksternal, tidak menggantikan kontrak maupun prompt per task.
### Template 01 — Audit repository

```text
Konteks: SAM Mart POS offline-first, SQLite lokal, target Windows; master/HEAD [SHA]. Task [TASK ID], prompt [PROMPT ID], PIC [PIC], reviewer [REVIEWER].
Sumber wajib: AGENTS.md, DECISIONS.md, TASKS.md kartu task aktual, GAP-ANALYSIS, AGENTS, file relevan.
Scope: Inventarisasi HEAD, file/symbol/migration/config/test untuk target. Pisahkan bukti code, test existence, runtime, production. Outcome dan AC: [salin kartu TASKS].
Dependensi: [task coding dan BIZ/DEC dari kartu]; verifikasi prasyarat dan readiness. Jika BLOCKED atau kontrak tidak tersedia, laporkan dan hentikan bagian tersebut.
Larangan: Audit read-only; recheck PR #59 dan path terkait. Jangan gunakan LAN/API bank otomatis, secret, data riil, perubahan scope tidak sah, atau klaim PASS fiktif. Pertahankan sandbox dan histori.
Pengujian: Tidak ada perubahan; tautkan file:line/SHA dan status UNVERIFIED untuk bukti kurang. Catat command, fixture, hasil aktual, skipped dan alasan.
Format laporan: status/lingkup; SHA/branch; file/symbol/diff; requirement/feature/gap/task IDs; tes expected/actual; bukti; risiko/keputusan; review dan next action.
```

### Template 02 — Implementation planning

```text
Konteks: SAM Mart POS offline-first, SQLite lokal, target Windows; master/HEAD [SHA]. Task [TASK ID], prompt [PROMPT ID], PIC [PIC], reviewer [REVIEWER].
Sumber wajib: AGENTS.md, DECISIONS.md, TASKS.md kartu task aktual, PRD, TASKS, DATABASE, ARCHITECTURE, AUTHORIZATION.
Scope: Pecah satu outcome menjadi perubahan kecil, map dependency, files, contract, risk dan AC. Outcome dan AC: [salin kartu TASKS].
Dependensi: [task coding dan BIZ/DEC dari kartu]; verifikasi prasyarat dan readiness. Jika BLOCKED atau kontrak tidak tersedia, laporkan dan hentikan bagian tersebut.
Larangan: Rencana saja; sebut kontrak yang harus disetujui. Jangan gunakan LAN/API bank otomatis, secret, data riil, perubahan scope tidak sah, atau klaim PASS fiktif. Pertahankan sandbox dan histori.
Pengujian: Review plan dan coverage AC; jangan klaim test. Catat command, fixture, hasil aktual, skipped dan alasan.
Format laporan: status/lingkup; SHA/branch; file/symbol/diff; requirement/feature/gap/task IDs; tes expected/actual; bukti; risiko/keputusan; review dan next action.
```

### Template 03 — Database implementation

```text
Konteks: SAM Mart POS offline-first, SQLite lokal, target Windows; master/HEAD [SHA]. Task [TASK ID], prompt [PROMPT ID], PIC [PIC], reviewer [REVIEWER].
Sumber wajib: AGENTS.md, DECISIONS.md, TASKS.md kartu task aktual, DATABASE, PRD, migrasi 0001–0004, AGENTS.
Scope: Rancang SQL aditif/terkontrol, preserve ID/history, snapshot, backfill, constraint dan transaction. Outcome dan AC: [salin kartu TASKS].
Dependensi: [task coding dan BIZ/DEC dari kartu]; verifikasi prasyarat dan readiness. Jika BLOCKED atau kontrak tidak tersedia, laporkan dan hentikan bagian tersebut.
Larangan: Hanya salinan sandbox setelah review; jangan edit applied migration. Jangan gunakan LAN/API bank otomatis, secret, data riil, perubahan scope tidak sah, atau klaim PASS fiktif. Pertahankan sandbox dan histori.
Pengujian: Empty/v4 fixture, FK/integrity, rollback, replay, compare counts/totals. Catat command, fixture, hasil aktual, skipped dan alasan.
Format laporan: status/lingkup; SHA/branch; file/symbol/diff; requirement/feature/gap/task IDs; tes expected/actual; bukti; risiko/keputusan; review dan next action.
```

### Template 04 — Backend implementation

```text
Konteks: SAM Mart POS offline-first, SQLite lokal, target Windows; master/HEAD [SHA]. Task [TASK ID], prompt [PROMPT ID], PIC [PIC], reviewer [REVIEWER].
Sumber wajib: AGENTS.md, DECISIONS.md, TASKS.md kartu task aktual, PRD, DATABASE, ARCHITECTURE, AUTHORIZATION, API contract existing.
Scope: Implementasikan satu handler/service, validate server-side role/ownership/input, transaction/idempotency/error. Outcome dan AC: [salin kartu TASKS].
Dependensi: [task coding dan BIZ/DEC dari kartu]; verifikasi prasyarat dan readiness. Jika BLOCKED atau kontrak tidak tersedia, laporkan dan hentikan bagian tersebut.
Larangan: Kontrak approved; tidak tambah method/role tanpa keputusan. Jangan gunakan LAN/API bank otomatis, secret, data riil, perubahan scope tidak sah, atau klaim PASS fiktif. Pertahankan sandbox dan histori.
Pengujian: Unit/HTTP normal, negative, retry/crash, DB invariants. Catat command, fixture, hasil aktual, skipped dan alasan.
Format laporan: status/lingkup; SHA/branch; file/symbol/diff; requirement/feature/gap/task IDs; tes expected/actual; bukti; risiko/keputusan; review dan next action.
```

### Template 05 — Frontend implementation

```text
Konteks: SAM Mart POS offline-first, SQLite lokal, target Windows; master/HEAD [SHA]. Task [TASK ID], prompt [PROMPT ID], PIC [PIC], reviewer [REVIEWER].
Sumber wajib: AGENTS.md, DECISIONS.md, TASKS.md kartu task aktual, FEATURES, PRD, AUTHORIZATION, UI design files.
Scope: Gunakan komponen existing, token, alur loading/error/empty; fokus barcode dan hasil commit. Outcome dan AC: [salin kartu TASKS].
Dependensi: [task coding dan BIZ/DEC dari kartu]; verifikasi prasyarat dan readiness. Jika BLOCKED atau kontrak tidak tersedia, laporkan dan hentikan bagian tersebut.
Larangan: Kontrak backend dan role reviewed; jangan mock success. Jangan gunakan LAN/API bank otomatis, secret, data riil, perubahan scope tidak sah, atau klaim PASS fiktif. Pertahankan sandbox dan histori.
Pengujian: Component/integration, keyboard, denied API, offline state. Catat command, fixture, hasil aktual, skipped dan alasan.
Format laporan: status/lingkup; SHA/branch; file/symbol/diff; requirement/feature/gap/task IDs; tes expected/actual; bukti; risiko/keputusan; review dan next action.
```

### Template 06 — Integration implementation

```text
Konteks: SAM Mart POS offline-first, SQLite lokal, target Windows; master/HEAD [SHA]. Task [TASK ID], prompt [PROMPT ID], PIC [PIC], reviewer [REVIEWER].
Sumber wajib: AGENTS.md, DECISIONS.md, TASKS.md kartu task aktual, ARCHITECTURE, DATABASE, GAP-ANALYSIS, protocol existing.
Scope: Pisahkan adapter offline, queue retry/ack/reconciliation dan identitas target. Outcome dan AC: [salin kartu TASKS].
Dependensi: [task coding dan BIZ/DEC dari kartu]; verifikasi prasyarat dan readiness. Jika BLOCKED atau kontrak tidak tersedia, laporkan dan hentikan bagian tersebut.
Larangan: Mock/sandbox endpoint saja; receiver deployment perlu izin. Jangan gunakan LAN/API bank otomatis, secret, data riil, perubahan scope tidak sah, atau klaim PASS fiktif. Pertahankan sandbox dan histori.
Pengujian: Timeout, duplicate, permanent reject, offline, quota, restart. Catat command, fixture, hasil aktual, skipped dan alasan.
Format laporan: status/lingkup; SHA/branch; file/symbol/diff; requirement/feature/gap/task IDs; tes expected/actual; bukti; risiko/keputusan; review dan next action.
```

### Template 07 — QA testing

```text
Konteks: SAM Mart POS offline-first, SQLite lokal, target Windows; master/HEAD [SHA]. Task [TASK ID], prompt [PROMPT ID], PIC [PIC], reviewer [REVIEWER].
Sumber wajib: AGENTS.md, DECISIONS.md, TASKS.md kartu task aktual, PRD, TASKS, AUTHORIZATION, test suite.
Scope: Susun fixture sintetis dan jalankan test normal/alternative/negative sesuai AC. Outcome dan AC: [salin kartu TASKS].
Dependensi: [task coding dan BIZ/DEC dari kartu]; verifikasi prasyarat dan readiness. Jika BLOCKED atau kontrak tidak tersedia, laporkan dan hentikan bagian tersebut.
Larangan: Hanya test environment; jangan ubah expected untuk membuat PASS. Jangan gunakan LAN/API bank otomatis, secret, data riil, perubahan scope tidak sah, atau klaim PASS fiktif. Pertahankan sandbox dan histori.
Pengujian: Actual command, environment, expected vs actual, DB/receipt evidence. Catat command, fixture, hasil aktual, skipped dan alasan.
Format laporan: status/lingkup; SHA/branch; file/symbol/diff; requirement/feature/gap/task IDs; tes expected/actual; bukti; risiko/keputusan; review dan next action.
```

### Template 08 — Security review

```text
Konteks: SAM Mart POS offline-first, SQLite lokal, target Windows; master/HEAD [SHA]. Task [TASK ID], prompt [PROMPT ID], PIC [PIC], reviewer [REVIEWER].
Sumber wajib: AGENTS.md, DECISIONS.md, TASKS.md kartu task aktual, AUTHORIZATION, ARCHITECTURE, AGENTS.
Scope: Review role/action/object/ownership, session, token/log, IPC, filesystem, cloud grant. Outcome dan AC: [salin kartu TASKS].
Dependensi: [task coding dan BIZ/DEC dari kartu]; verifikasi prasyarat dan readiness. Jika BLOCKED atau kontrak tidak tersedia, laporkan dan hentikan bagian tersebut.
Larangan: Read-only atau fixture; no production probing. Jangan gunakan LAN/API bank otomatis, secret, data riil, perubahan scope tidak sah, atau klaim PASS fiktif. Pertahankan sandbox dan histori.
Pengujian: 401/403, stale session, spoofed owner, path escape, deny pending. Catat command, fixture, hasil aktual, skipped dan alasan.
Format laporan: status/lingkup; SHA/branch; file/symbol/diff; requirement/feature/gap/task IDs; tes expected/actual; bukti; risiko/keputusan; review dan next action.
```

### Template 09 — Bug fixing

```text
Konteks: SAM Mart POS offline-first, SQLite lokal, target Windows; master/HEAD [SHA]. Task [TASK ID], prompt [PROMPT ID], PIC [PIC], reviewer [REVIEWER].
Sumber wajib: AGENTS.md, DECISIONS.md, TASKS.md kartu task aktual, GAP-ANALYSIS, TASKS, affected source/test.
Scope: Reproduce bug spesifik, root cause, minimal diff tanpa ubah scope. Outcome dan AC: [salin kartu TASKS].
Dependensi: [task coding dan BIZ/DEC dari kartu]; verifikasi prasyarat dan readiness. Jika BLOCKED atau kontrak tidak tersedia, laporkan dan hentikan bagian tersebut.
Larangan: Fix hanya verified issue; jangan cleanup unrelated. Jangan gunakan LAN/API bank otomatis, secret, data riil, perubahan scope tidak sah, atau klaim PASS fiktif. Pertahankan sandbox dan histori.
Pengujian: Repro sebelum/sesudah dan regression; bila tidak reproduce catat. Catat command, fixture, hasil aktual, skipped dan alasan.
Format laporan: status/lingkup; SHA/branch; file/symbol/diff; requirement/feature/gap/task IDs; tes expected/actual; bukti; risiko/keputusan; review dan next action.
```

### Template 10 — CodeRabbit remediation

```text
Konteks: SAM Mart POS offline-first, SQLite lokal, target Windows; master/HEAD [SHA]. Task [TASK ID], prompt [PROMPT ID], PIC [PIC], reviewer [REVIEWER].
Sumber wajib: AGENTS.md, DECISIONS.md, TASKS.md kartu task aktual, PR #59, GAP-ANALYSIS, AGENTS.
Scope: Baca thread dan kode HEAD, klasifikasi valid/fixed/unverified; pilih satu finding. Outcome dan AC: [salin kartu TASKS].
Dependensi: [task coding dan BIZ/DEC dari kartu]; verifikasi prasyarat dan readiness. Jika BLOCKED atau kontrak tidak tersedia, laporkan dan hentikan bagian tersebut.
Larangan: Tidak resolve/comment otomatis; jangan anggap unresolved=bug aktif. Jangan gunakan LAN/API bank otomatis, secret, data riil, perubahan scope tidak sah, atau klaim PASS fiktif. Pertahankan sandbox dan histori.
Pengujian: Repro/inspection, regression, evidence and reviewer disposition. Catat command, fixture, hasil aktual, skipped dan alasan.
Format laporan: status/lingkup; SHA/branch; file/symbol/diff; requirement/feature/gap/task IDs; tes expected/actual; bukti; risiko/keputusan; review dan next action.
```

### Template 11 — Regression testing

```text
Konteks: SAM Mart POS offline-first, SQLite lokal, target Windows; master/HEAD [SHA]. Task [TASK ID], prompt [PROMPT ID], PIC [PIC], reviewer [REVIEWER].
Sumber wajib: AGENTS.md, DECISIONS.md, TASKS.md kartu task aktual, TASKS, PRD, scripts repo, existing tests.
Scope: Jalankan suite relevan dan bandingkan hasil pada SHA aktual. Outcome dan AC: [salin kartu TASKS].
Dependensi: [task coding dan BIZ/DEC dari kartu]; verifikasi prasyarat dan readiness. Jika BLOCKED atau kontrak tidak tersedia, laporkan dan hentikan bagian tersebut.
Larangan: Jangan mengutip 507/507 sebagai tes baru. Jangan gunakan LAN/API bank otomatis, secret, data riil, perubahan scope tidak sah, atau klaim PASS fiktif. Pertahankan sandbox dan histori.
Pengujian: Actual exit code, counts, failures, reproduction, skipped. Catat command, fixture, hasil aktual, skipped dan alasan.
Format laporan: status/lingkup; SHA/branch; file/symbol/diff; requirement/feature/gap/task IDs; tes expected/actual; bukti; risiko/keputusan; review dan next action.
```

### Template 12 — Pull request preparation

```text
Konteks: SAM Mart POS offline-first, SQLite lokal, target Windows; master/HEAD [SHA]. Task [TASK ID], prompt [PROMPT ID], PIC [PIC], reviewer [REVIEWER].
Sumber wajib: AGENTS.md, DECISIONS.md, TASKS.md kartu task aktual, AGENTS, TASKS, PRD, branch diff.
Scope: Review diff, map task/AC, explain migration/rollback, security and tests. Outcome dan AC: [salin kartu TASKS].
Dependensi: [task coding dan BIZ/DEC dari kartu]; verifikasi prasyarat dan readiness. Jika BLOCKED atau kontrak tidak tersedia, laporkan dan hentikan bagian tersebut.
Larangan: Siapkan PR body; commit/push/merge hanya izin eksplisit. Jangan gunakan LAN/API bank otomatis, secret, data riil, perubahan scope tidak sah, atau klaim PASS fiktif. Pertahankan sandbox dan histori.
Pengujian: Self-review scope, actual tests, reviewer checklist. Catat command, fixture, hasil aktual, skipped dan alasan.
Format laporan: status/lingkup; SHA/branch; file/symbol/diff; requirement/feature/gap/task IDs; tes expected/actual; bukti; risiko/keputusan; review dan next action.
```

### Template 13 — Database migration

```text
Konteks: SAM Mart POS offline-first, SQLite lokal, target Windows; master/HEAD [SHA]. Task [TASK ID], prompt [PROMPT ID], PIC [PIC], reviewer [REVIEWER].
Sumber wajib: AGENTS.md, DECISIONS.md, TASKS.md kartu task aktual, DATABASE, PRD, OBSERVATION-CHECKLIST, migration contract.
Scope: Susun rehearsal, backup, mapping, dry-run, quarantine, reconciliation, restore. Outcome dan AC: [salin kartu TASKS].
Dependensi: [task coding dan BIZ/DEC dari kartu]; verifikasi prasyarat dan readiness. Jika BLOCKED atau kontrak tidak tersedia, laporkan dan hentikan bagian tersebut.
Larangan: Tidak migrasi DB toko; approved copy only. Jangan gunakan LAN/API bank otomatis, secret, data riil, perubahan scope tidak sah, atau klaim PASS fiktif. Pertahankan sandbox dan histori.
Pengujian: Empty/old version, failure injection, checksum, reconciliation. Catat command, fixture, hasil aktual, skipped dan alasan.
Format laporan: status/lingkup; SHA/branch; file/symbol/diff; requirement/feature/gap/task IDs; tes expected/actual; bukti; risiko/keputusan; review dan next action.
```

### Template 14 — Hardware testing

```text
Konteks: SAM Mart POS offline-first, SQLite lokal, target Windows; master/HEAD [SHA]. Task [TASK ID], prompt [PROMPT ID], PIC [PIC], reviewer [REVIEWER].
Sumber wajib: AGENTS.md, DECISIONS.md, TASKS.md kartu task aktual, ARCHITECTURE, PRD, OBSERVATION-CHECKLIST, TASKS.
Scope: Uji scanner, printer, cash drawer, EDC manual, installer di perangkat berizin. Outcome dan AC: [salin kartu TASKS].
Dependensi: [task coding dan BIZ/DEC dari kartu]; verifikasi prasyarat dan readiness. Jika BLOCKED atau kontrak tidak tersedia, laporkan dan hentikan bagian tersebut.
Larangan: Tidak transaksi produksi tanpa izin; catat device/driver. Jangan gunakan LAN/API bank otomatis, secret, data riil, perubahan scope tidak sah, atau klaim PASS fiktif. Pertahankan sandbox dan histori.
Pengujian: Scan leading zero, print fail/reprint, offline, restart. Catat command, fixture, hasil aktual, skipped dan alasan.
Format laporan: status/lingkup; SHA/branch; file/symbol/diff; requirement/feature/gap/task IDs; tes expected/actual; bukti; risiko/keputusan; review dan next action.
```

### Template 15 — Backup/restore

```text
Konteks: SAM Mart POS offline-first, SQLite lokal, target Windows; master/HEAD [SHA]. Task [TASK ID], prompt [PROMPT ID], PIC [PIC], reviewer [REVIEWER].
Sumber wajib: AGENTS.md, DECISIONS.md, TASKS.md kartu task aktual, DATABASE, ARCHITECTURE, AUTHORIZATION, GAP-ANALYSIS.
Scope: Verifikasi snapshot konsisten, corrupt refusal, restore terpisah dan queue identity. Outcome dan AC: [salin kartu TASKS].
Dependensi: [task coding dan BIZ/DEC dari kartu]; verifikasi prasyarat dan readiness. Jika BLOCKED atau kontrak tidak tersedia, laporkan dan hentikan bagian tersebut.
Larangan: Jangan overwrite active DB; remote upload hanya approved encrypted. Jangan gunakan LAN/API bank otomatis, secret, data riil, perubahan scope tidak sah, atau klaim PASS fiktif. Pertahankan sandbox dan histori.
Pengujian: Integrity/FK/counts/totals, bad backup, namespace reconciliation. Catat command, fixture, hasil aktual, skipped dan alasan.
Format laporan: status/lingkup; SHA/branch; file/symbol/diff; requirement/feature/gap/task IDs; tes expected/actual; bukti; risiko/keputusan; review dan next action.
```

### Template 16 — Go-live readiness

```text
Konteks: SAM Mart POS offline-first, SQLite lokal, target Windows; master/HEAD [SHA]. Task [TASK ID], prompt [PROMPT ID], PIC [PIC], reviewer [REVIEWER].
Sumber wajib: AGENTS.md, DECISIONS.md, TASKS.md kartu task aktual, PRD, ROADMAP, TASKS, GAP-ANALYSIS.
Scope: Review mandatory scope, UAT, device, migration, rollback, SOP dan sign-off. Outcome dan AC: [salin kartu TASKS].
Dependensi: [task coding dan BIZ/DEC dari kartu]; verifikasi prasyarat dan readiness. Jika BLOCKED atau kontrak tidak tersedia, laporkan dan hentikan bagian tersebut.
Larangan: Tidak deploy atau GO tanpa persetujuan pengelola dan evidence. Jangan gunakan LAN/API bank otomatis, secret, data riil, perubahan scope tidak sah, atau klaim PASS fiktif. Pertahankan sandbox dan histori.
Pengujian: Gate matrix actual PASS/FAIL/NOT RUN; rekomendasi GO/NO-GO. Catat command, fixture, hasil aktual, skipped dan alasan.
Format laporan: status/lingkup; SHA/branch; file/symbol/diff; requirement/feature/gap/task IDs; tes expected/actual; bukti; risiko/keputusan; review dan next action.
```

### Template 17 — Cross-document review

```text
Konteks: SAM Mart POS offline-first, SQLite lokal, target Windows; master/HEAD [SHA]. Task [TASK ID], prompt [PROMPT ID], PIC [PIC], reviewer [REVIEWER].
Sumber wajib: AGENTS.md, DECISIONS.md, TASKS.md kartu task aktual, Seluruh 12 dokumen, DECISIONS, AGENTS.
Scope: Check IDs, versions, decisions, scope, permission, schema, API, DAG, evidence. Outcome dan AC: [salin kartu TASKS].
Dependensi: [task coding dan BIZ/DEC dari kartu]; verifikasi prasyarat dan readiness. Jika BLOCKED atau kontrak tidak tersedia, laporkan dan hentikan bagian tersebut.
Larangan: Tidak mengubah sumber tanpa instruksi; report conflicts. Jangan gunakan LAN/API bank otomatis, secret, data riil, perubahan scope tidak sah, atau klaim PASS fiktif. Pertahankan sandbox dan histori.
Pengujian: Static crosswalk, invalid refs, cycle, review exceptions. Catat command, fixture, hasil aktual, skipped dan alasan.
Format laporan: status/lingkup; SHA/branch; file/symbol/diff; requirement/feature/gap/task IDs; tes expected/actual; bukti; risiko/keputusan; review dan next action.
```

### Template 18 — Agent handover

```text
Konteks: SAM Mart POS offline-first, SQLite lokal, target Windows; master/HEAD [SHA]. Task [TASK ID], prompt [PROMPT ID], PIC [PIC], reviewer [REVIEWER].
Sumber wajib: AGENTS.md, DECISIONS.md, TASKS.md kartu task aktual, HANDOVER, TASKS, tracker, relevant decisions.
Scope: Ringkas status aktual, branch/SHA, diff, blockers, next action, evidence. Outcome dan AC: [salin kartu TASKS].
Dependensi: [task coding dan BIZ/DEC dari kartu]; verifikasi prasyarat dan readiness. Jika BLOCKED atau kontrak tidak tersedia, laporkan dan hentikan bagian tersebut.
Larangan: Jangan menyatakan Done jika review/test pending. Jangan gunakan LAN/API bank otomatis, secret, data riil, perubahan scope tidak sah, atau klaim PASS fiktif. Pertahankan sandbox dan histori.
Pengujian: Next agent dapat melanjutkan dari task and evidence, no secrets. Catat command, fixture, hasil aktual, skipped dan alasan.
Format laporan: status/lingkup; SHA/branch; file/symbol/diff; requirement/feature/gap/task IDs; tes expected/actual; bukti; risiko/keputusan; review dan next action.
```


## 7. Standard agent report, eskalasi dan QA

Status: audit/selesai teknis/parsial/blocked; jangan menganggap teknis selesai sebagai produksi siap. Catat task/prompt/requirement IDs; SHA/branch; file yang diperiksa/diubah; command sebenarnya, fixture, environment, expected/actual dan exit code; hasil keamanan/DB; review, blocker dan tindakan berikut. Sertakan bukti tanpa kredensial.

Stop dan minta manusia bila skema/kontrak/role berubah, pembayaran eksternal ambigu, data hilang/duplikat, harga/HPP/pajak atau saldo tidak jelas, migration/restore menyentuh DB riil, secret/path/namespace tidak aman, akses hardware/akun tidak sah, hasil tes kritis gagal, scope berubah, atau sumber konflik. David mencatat pertanyaan, evidence, impact dan bagian aman; pengelola menyetujui SOP; reviewer teknis menyetujui kontrak.

QA mulai dari regresi core, sandbox, backup, Excel race dan negative access; gunakan data sintetis. Semua 507 tes historis hanya referensi. Validasi rollback, idempotency, ledger, external pay ambiguity, printer fail, offline/restart dan ownership. Tidak ada tes baru dalam dokumentasi ini.

## 8. Migration, release dan support

Jangan migrasi aktual dari panduan ini. Review mapping ekspor Ritelteam, audit format dan izin, lakukan dry-run, backup checksum dan restore pada salinan, rekonsiliasi master/barcode/harga/stok serta saldo member bila disetujui. Unknown data jangan dibuat nol. Pengelola menentukan cutover dan opsi fallback sistem lama. Gate GO hanya setelah mandatory scope, critical tests, hardware, backup/restore, UAT, training, rollback dan persetujuan tertulis. Bila gagal, NO-GO; pertahankan data lama, jangan dual-write tanpa desain disahkan. Setelah GO, pantau bug, integritas dan laporan; update scope dan release notes secara terkontrol.

## 9. Post-observation update process

Gunakan OBSERVATION-CHECKLIST 30/60/120 menit. Minta izin, rekam bukti tersamarkan, isi OBS ID/timestamp/role/temuan dan sumber, jangan menebak jawaban. David meninjau BIZ/DEMO dan keputusan pengelola; bedakan fakta, usulan dan approval. Review perubahan requirement dan feature ID, severity GAP, PRD/DB/architecture/auth/roadmap/tasks. Pertahankan ID, versi, revision history; perubahan file sumber memerlukan instruksi. Update tracker status/proposed tasks setelah review; jangan menimpa 41 task lama. Jika observasi tertunda, lanjut task READY/irisan CONDITIONAL aman.

## 10. Known blockers and next actions

| ID | Konflik | Tindak lanjut |
| --- | --- | --- |
| CF-01 | DEC-001/019, skema role dua nilai vs tiga role target | Pengelola + David: setujui matriks/topologi; migrasi role terpisah, jangan aktifkan STOCK_CREW sebelum disahkan. |
| CF-02 | DEC-020 Supabase kandidat vs arah Sheets/Looker | David: rekonsiliasi register; tidak gunakan Supabase/LAN/remote write di scope awal. |
| CF-03 | DEC-011 Electron kandidat vs desktop sudah ada | Rahmat/Naazmi: catat status implementasi; uji installer/PC sebelum keputusan produksi. |
| CF-04 | Master prompt mencantumkan Express; backend package.json hanya devDependencies, native HTTP loopback existing | Rahmat: pertahankan HTTP Node existing; Express bukan dependensi terbukti; perubahan framework perlu keputusan. |
| CF-05 | AUTHORIZATION lama menyebut admin cetak/shift konflik API; route diperiksa CASHIER untuk open/close/print | David/Rahmat: konservatif owner-only; recheck API_CONTRACT dan service; admin tidak diberi override. |
| CF-06 | HPP/pajak/markup contoh, aturan member, kas dan diskon belum disahkan | Pengelola: BIZ-01–17/25; tidak gunakan angka contoh sebagai SOP. |
| CF-07 | Excel overwrite: ownership check terpisah dari rename | Rahmat: reproduksi fixture, perbaiki publication race, disable penggunaan workbook bersama sampai bukti. |
| CF-08 | Restore uji tersedia; restore operasional dan identitas queue belum terbukti | Rahmat/Naazmi: runbook latihan, rekonsiliasi DB/config/queue sebelum resume. |
| CF-09 | Target November historis vs Januari 2027 bersyarat; subscription end tidak terkonfirmasi | David/pengelola: review scope, fallback dan GO/NO-GO. |
| CF-10 | ROADMAP contoh TASK-V2/PROMPT-V2 dan kolom berbeda dari master prompt | TASKS v0.4.0 menggunakan V2-WP/V2-WPP; V2-TASK/V2-P tetap legacy; pertahankan kolom master plus kolom opsional fase, legacy, gap, versi, tanggal update. Sinkronkan ROADMAP setelah persetujuan. |
| CF-11 | GAP §7 H09 DEFECT statis vs ROADMAP §4 semua historis UNVERIFIED | Gunakan bukti statis GAP; reproduce baru tetap pending, bukan insiden produksi. |
| CF-12 | Inter target vs Segoe UI token aktual | Syafroni: Inter lokal hanya setelah review dan uji; jangan redesign massal. |
| CF-13 | AUTHORIZATION addendum BUG-207 menyatakan tidak ada reset sandi akun lain; UI AccountsPage mempunyai resetAccountPassword | Rahmat: periksa handler dan policy reset; jangan mengaktifkan hak baru dari UI. |
| CF-14 | Sumber lama memakai CONTEXT dan SCOPE/AC; PROJECT-CONTEXT dan register baru masih draft | David: rekonsiliasi AGENTS/DEC/SCOPE/API_CONTRACT, tanpa mengganti histori. |

Prioritas berikut: review enam draft; putuskan scope rilis dan rekonsiliasi DECISIONS/AGENTS; buat tracker V2 setelah izin; mulai audit/regresi aman, persiapkan observasi. Jangan menunggu seluruh SOP untuk pengujian independen.

## 11. Cross-document validation (12 dokumen)

Pemeriksaan otomatis memvalidasi ID eksplisit, set coverage, DAG, bijeksi task/prompt dan hash sumber. Review rancangan memeriksa kontrak lintas dokumen, bukan pembuktian implementasi; validasi pengelola, tes runtime dan review independen masih wajib. Rentang ID dan hubungan semantik tidak dapat dibuktikan hanya dengan regex.

| No | Pemeriksaan | Hasil |
| --- | --- | --- |
| 1 | 112 requirement coverage | PASS — set task = register |
| 2 | 103 feature coverage | PASS — set task = katalog |
| 3 | 24 DEMO/25 BIZ | PASS — seluruh ID ada pada register sumber |
| 4 | ID unik/referensi | PASS untuk definisi dan mapping; tidak ada ID eksplisit tak dikenal pada 11 file yang dipindai |
| 5 | Requirement–PRD | REVIEW — RTM 112, kontrak draft |
| 6 | PRD–database | REVIEW — target proposed, BIZ pending |
| 7 | Database–architecture | REVIEW — transaksi lokal, migrasi/rollback |
| 8 | Architecture–authorization | REVIEW — deny pending dan ownership |
| 9 | Permission/menu | REVIEW — terpisah; role baru tidak aktif |
| 10 | Roadmap–tasks | PASS struktural — 11 fase; CF-10 terbuka |
| 11 | Task–prompt | PASS — 52 pasangan WP/Prompt unik; 200 legacy dipetakan |
| 12 | DAG | PASS — topological sort 52 node paket; edge perubahan dicatat TASKS §6 |
| 13 | Blocked reason | PASS — semua BLOCKED punya dependensi/keputusan dan kondisi pembukaan |
| 14 | SOP pending | REVIEW — tidak diaktifkan |
| 15 | Bukti tes | REVIEW — historical only, runtime NOT RUN |
| 16 | Offline-first | REVIEW — konsisten pada desain |
| 17 | Sandbox | REVIEW — isolasi wajib, belum diuji ulang |
| 18 | LAN/bank API | REVIEW — di luar scope |
| 19 | Riwayat | PASS — 41 ID MVP, 200 legacy V2 dan permalink baseline dipertahankan |
| 20 | Versi | PASS — sepuluh dokumen sumber tidak diubah; TASKS v0.4.0 dan HANDOVER v0.1.1; referensi lama pada sumber lain dipertahankan sebagai histori |
| 21 | Handover | REVIEW — 18 template, setup dan workflow; uji penggunaan tim pending |
| 22 | Kredensial/data sensitif | REVIEW — tidak memasukkan secret aktual; bukan secret scan repository |

Konflik sumber tidak diperbaiki diam-diam; daftar CF di atas adalah backlog rekonsiliasi.

## 12. References


Sumber lokal dibaca kembali dari file aktual (v0.1.1):

- `PROJECT-CONTEXT.md` (SHA-256 `8bad795a9552deb0cd8821a7051089cd99b892cfb82ef71b068888c35e1a230f`).
- `REQUIREMENTS.md` (SHA-256 `1c8bba6f1643fac525ce3e6a9f267a8402c76f8629162abd6c24ed5909f1a740`).
- `FEATURES.md` (SHA-256 `13f9b2057a3943600ef171e48720260210d8b2006001d22e2caed32eb9f30b6d`).
- `ROADMAP.md` (SHA-256 `ba8c1e988bce6e0c8efc6fd98530ced2c13c03f6047616006919e9f0dd53a170`).
- `OBSERVATION-CHECKLIST.md` (SHA-256 `e8ec83870a449265bc02f02efb92d2cdc80d4a3ebcc191e0ed3a84ac5d5b906e`).
- `GAP-ANALYSIS.md` (SHA-256 `5e630a1ce9c5a82e0287d6760266770374bdd2ae6a1073d3f8130c4101b782a7`).

Dokumen paket desain (versi draft): `PRD.md` v0.4.0; `DATABASE.md` v0.3.0; `ARCHITECTURE.md` v0.3.0; `AUTHORIZATION.md` v0.3.0; `TASKS.md` v0.4.0.

- [AGENTS.md (baseline historis)](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/AGENTS.md).
- [README.md (baseline historis)](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/README.md).
- [docs/product/DECISIONS.md (baseline historis)](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/docs/product/DECISIONS.md).
- [docs/product/PRD.md (baseline historis)](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/docs/product/PRD.md).
- [docs/architecture/DATABASE.md (baseline historis)](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/docs/architecture/DATABASE.md).
- [docs/architecture/ARCHITECTURE.md (baseline historis)](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/docs/architecture/ARCHITECTURE.md).
- [docs/security/AUTHORIZATION.md (baseline historis)](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/docs/security/AUTHORIZATION.md).
- [docs/product/TASKS.md (baseline historis)](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/docs/product/TASKS.md).
- [PR #59](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/pull/59) — checkpoint demo; 507/507 dilaporkan, bukan tes baru.
- [Backend scripts](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/backend/package.json)
- [Frontend scripts](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/frontend/package.json)
- [Desktop scripts](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/desktop/package.json)
- [Sandbox guide](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/docs/architecture/SANDBOX.md)
- [Tracker HAHAHA](https://docs.google.com/spreadsheets/d/1D9luf6n2STOOsTSR3lOkdUTf2WmD4NPe7K51hcRqT9o/edit)

GLOBAL DOCUMENTATION INSTRUCTIONS dan teks terpisah PROMPT 07–12 tidak ditemukan melalui pemeriksaan konteks; master prompt yang dilampirkan menjadi spesifikasi pengganti. ChatPRD template mengembalikan FORBIDDEN, sehingga penyusunan Markdown dilakukan langsung. HEAD diverifikasi ulang saat konsolidasi; sama dengan snapshot sebelumnya. Pemeriksaan terdahulu mencakup file/simbol terpilih dan empat migrasi; konsolidasi tidak menjalankan tes atau audit rekursif.

## 13. Revision History

| Versi | Tanggal / sumber | Perubahan |
| --- | --- | --- |
| 0.1.0 | 3 Des 2026 | Panduan quick start, 18 template, workflow tracker dan validation register. |
| 0.1.1 | 4 Des 2026 | Sinkronisasi TASKS v0.4.0, namespace paket dan prompt, 200 subtask legacy, workflow PR kecil dan validasi DAG. |
| 0.1.2 | 8 Des 2026 | Sinkronisasi Batch H (`H-07`): integrasi `AGENTS.md` §16, `PROGRESS.md`, `docs/laporan/README.md`, `docs/templates/TASK-REPORT.md`, serta `docs/planning/v2/` (4 baseline Batch A + 23 master prompt v2.0). |

Versi lama tetap tersedia pada permalink commit di References; tidak dihapus atau ditimpa pada repository.

## 14. Addendum Batch H — Memori Persisten Agent & Library Perencanaan V2

Sejak `Batch H` (`docs/agent-memory-workflow`), seluruh AI coding/planning agent wajib memadukan panduan ini dengan mekanisme kesinambungan lintas sesi berikut:

- **Aturan Kerja & Checkpoint:** [AGENTS.md](../AGENTS.md) (§16 `A`–`G`) dan [PROGRESS.md](../PROGRESS.md) di root repository (dibaca wajib di awal sesi; diperbarui sebagai kandidat PR pada branch kerja masing-masing tanpa menimpa status anggota lain).
- **Pelaporan & Bukti:** [docs/laporan/README.md](laporan/README.md), [TASK-REPORT.md](templates/TASK-REPORT.md) (*coding* -> `docs/laporan/V2-WP-XXX.md`), dan [NON-CODING-REPORT.md](templates/NON-CODING-REPORT.md) (*non-coding* / paket B–D -> `docs/laporan/<PAKET-ID>.md`).
- **Library Perencanaan V2 Terintegrasi:** [docs/planning/v2/README.md](planning/v2/README.md), [MASTER-RESUME-PROMPT.md](planning/v2/MASTER-RESUME-PROMPT.md), `docs/planning/v2/baseline/` (4 dokumen konsolidasi Batch A), `docs/planning/v2/prompts/` (23 master prompt v2.0 `B-01`..`D-05`), dan [MANIFEST.sha256](planning/v2/MANIFEST.sha256).
- **Batas Eksekusi:** Paket `B-01`..`D-05` merupakan pekerjaan perencanaan/dokumentasi, bukan izin coding otomatis semua WP; `C-05` wajib melakukan *preview* read-only sebelum perubahan tracker HAHAHA dengan izin terpisah. Jangan menyertakan `audit-input/`, `.ua/`, `dist-demo-release/`, `set-sandi-qa.mjs`, atau foto observasi mentah ke dalam commit Git.
