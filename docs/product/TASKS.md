# TASKS — SAM Mart POS V2 | Work packages

## 1. Document Control

| Atribut | Nilai |
| --- | --- |
| Versi | 0.4.0 |
| Status | DRAFT — review internal |
| Tanggal | 2026-12-04 |
| Target | docs/product/TASKS.md |
| Baseline | TASKS v0.3.0 — 200 task; 41 task MVP |
| HEAD master diperiksa | a30b184f8a4eedf10ba465530d3f3e62a089d5a7 |
| Sumber | 12 dokumen lokal, AGENTS/DECISIONS dan file kode terpilih pada HEAD |

## 2. Prinsip dan kondisi existing

SAM Mart POS adalah enhancement aplikasi existing, bukan greenfield. Menurut konteks koordinator, demo telah dicapai pada TASK-036; tidak berarti GO produksi atau semua 41 task Done. PR #59 melaporkan 507/507 PASS secara historis; tidak ada tes runtime baru. Pertahankan Electron/React/Vite/TypeScript, Node HTTP loopback dan SQLite lokal; Express belum terbukti dalam manifest. Offline-first, satu PC kasir sebagai baseline, tanpa LAN/API bank otomatis, target langganan Rp0 dalam batas gratis, sandbox terisolasi. Tiga role desktop target (ADMIN, CASHIER, STOCK_CREW) dan dua profil online read-only (Manajer/Owner) tetap dipertahankan; topologi dan SOP pending.

Konsolidasi 200 task menjadi **52 paket**. Setiap paket mempunyai satu Prompt ID, satu PIC utama dan reviewer; subtask tetap mempunyai ID legacy serta PIC asal. Paket besar bukan satu PR raksasa: gunakan commit/PR kecil per subtask/irisan, reviewer per boundary, satu status agregat di tracker. Gunakan ulang kode; verifikasi sebelum coding. Jika implementasi telah tersedia dan memenuhi kontrak, cukup bukti/regresi; jika bug terverifikasi, remediation terfokus. Jangan menambah backend per grafik. Seluruh 112 requirement, 103 fitur, 107 GAP ID, 24 DEMO dan 25 BIZ, 11 fase dan 41 task historis dipertahankan.

Status readiness agregat konservatif: READY = aman setelah DoR; CONDITIONAL = hanya subtask independen/provisional atau setelah dependensi terpenuhi; BLOCKED = pekerjaan implementasi ditahan oleh keputusan/kontrak wajib; DEFERRED = jangan eksekusi. Paket campuran BLOCKED tidak berarti subtask audit/fixture independen dilarang; hanya dengan scope eksplisit dan tanpa membuka fungsi baru. Status awal Backlog, berbeda dari readiness. Prioritas P0 paket menunjukkan adanya subtask P0, bukan seluruh subtask wajib GO. Scope produksi diputuskan pengelola; opsional tidak dihapus tanpa change register.

## 3. Backlog utama

Nomor paket stabil, bukan urutan eksekusi. Fase primer untuk tracker; fase sekunder tercatat, gate setiap fase tetap berlaku.

| Package ID | Prompt ID | Fase primer / terkait | Paket | PIC / reviewer | Prioritas | Readiness | Dependensi paket | Jam indikatif (legacy) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| V2-WP-001 | V2-WPP-001 | PH-00 / — | Rekonsiliasi baseline dokumen dan spesifikasi tracker | David / Naazmi | P0 | READY |  | 3–4 |
| V2-WP-002 | V2-WPP-002 | PH-00 / — | Persiapan dan pelaksanaan validasi lapangan | David / Naazmi | P0 | CONDITIONAL |  | 14–19 |
| V2-WP-003 | V2-WPP-003 | PH-01 / — | Audit HEAD, regresi sandbox dan startup offline | Naazmi / Rahmat | P0 | CONDITIONAL |  | 10–14 |
| V2-WP-004 | V2-WPP-004 | PH-01 / PH-08 | Regresi keamanan lokal dan audit aktivitas | Rahmat / Naazmi | P0 | CONDITIONAL | V2-WP-003 | 7–10 |
| V2-WP-005 | V2-WPP-005 | PH-01 / PH-09 | Regresi backup, restore dan pemulihan operasional | Naazmi / Rahmat | P0 | CONDITIONAL | V2-WP-007 | 7–11 |
| V2-WP-006 | V2-WPP-006 | PH-01 / PH-08 | Reproduksi dan remediasi publikasi Excel lokal | Rahmat / Naazmi | P0 | CONDITIONAL |  | 8–13 |
| V2-WP-007 | V2-WPP-007 | PH-01 / PH-08 | Audit dan stabilisasi antrean Sheets existing | Rahmat / Naazmi | P1 | CONDITIONAL |  | 10–15 |
| V2-WP-008 | V2-WPP-008 | PH-03 / PH-04, PH-08 | Regresi katalog, supplier dan ledger existing | Naazmi / Rahmat | P0 | READY |  | 24–36 |
| V2-WP-009 | V2-WPP-009 | PH-01 / PH-05 | Regresi alur kasir existing dan fokus scanner | Naazmi / Syafroni | P0 | READY |  | 10–15 |
| V2-WP-010 | V2-WPP-010 | PH-02 / — | Review scope rilis dan keputusan arsitektur | David / Naazmi | P0 | CONDITIONAL | V2-WP-001, V2-WP-002, V2-WP-003 | 3–4 |
| V2-WP-011 | V2-WPP-011 | PH-02 / — | Kontrak katalog, biaya, supplier, stok dan migrasi | David / Rahmat | P0 | CONDITIONAL | V2-WP-002 | 12–16 |
| V2-WP-012 | V2-WPP-012 | PH-02 / — | Kontrak checkout, alokasi, piutang dan keuangan | David / Rahmat | P0 | CONDITIONAL | V2-WP-002, V2-WP-011 | 10–14 |
| V2-WP-013 | V2-WPP-013 | PH-02 / — | Kontrak RBAC, ownership dan approval | David / Rahmat | P0 | CONDITIONAL | V2-WP-002, V2-WP-004 | 3–4 |
| V2-WP-014 | V2-WPP-014 | PH-02 / — | Kontrak dataset dan akses monitoring | Rahmat / David | P1 | CONDITIONAL | V2-WP-002, V2-WP-007 | 3–4 |
| V2-WP-015 | V2-WPP-015 | PH-02 / — | Migrasi role dan guard backend | Rahmat / David | P0 | BLOCKED | V2-WP-011, V2-WP-013 | 7–11 |
| V2-WP-016 | V2-WPP-016 | PH-02 / — | Navigasi role, akun dan workspace Kru Stok | Syafroni / Naazmi | P0 | BLOCKED | V2-WP-015 | 2–4 |
| V2-WP-017 | V2-WPP-017 | PH-03 / PH-04 | Domain multi-satuan, barcode, paket dan varian | Rahmat / David | P1 | BLOCKED | V2-WP-011 | 15–25 |
| V2-WP-018 | V2-WPP-018 | PH-03 / PH-04 | Admin barang: satuan, barcode, paket dan varian | Syafroni / Naazmi | P1 | BLOCKED | V2-WP-017 | 10–20 |
| V2-WP-019 | V2-WPP-019 | PH-03 / — | Domain HPP, pajak, harga, approval dan diskon | Rahmat / David | P1 | BLOCKED | V2-WP-011, V2-WP-023 | 15–25 |
| V2-WP-020 | V2-WPP-020 | PH-03 / — | Admin harga, rekomendasi dan diskon | Syafroni / Naazmi | P1 | BLOCKED | V2-WP-019 | 10–20 |
| V2-WP-021 | V2-WPP-021 | PH-03 / PH-04 | Supplier: penawaran dan histori harga backend | Rahmat / David | P1 | BLOCKED | V2-WP-008, V2-WP-011, V2-WP-017, V2-WP-023 | 6–10 |
| V2-WP-022 | V2-WPP-022 | PH-03 / PH-04, PH-08 | Admin supplier: penawaran, histori dan notifikasi harga | Syafroni / Naazmi | P1 | BLOCKED | V2-WP-011, V2-WP-021 | 6–12 |
| V2-WP-023 | V2-WPP-023 | PH-04 / — | Domain penerimaan dan faktur pembelian | Rahmat / David | P0 | BLOCKED | V2-WP-008, V2-WP-011 | 19–33 |
| V2-WP-024 | V2-WPP-024 | PH-04 / — | Admin/Kru Stok: penerimaan dan faktur | Syafroni / Naazmi | P1 | BLOCKED | V2-WP-023 | 10–20 |
| V2-WP-025 | V2-WPP-025 | PH-04 / — | Domain batch, expiry dan stock opname | Rahmat / David | P1 | BLOCKED | V2-WP-008, V2-WP-011, V2-WP-023 | 9–15 |
| V2-WP-026 | V2-WPP-026 | PH-04 / PH-08 | Admin/Kru Stok: batch, opname dan peringatan expiry | Syafroni / Naazmi | P1 | BLOCKED | V2-WP-011, V2-WP-025 | 8–16 |
| V2-WP-027 | V2-WPP-027 | PH-05 / — | Checkout backend: satuan, diskon, EDC dan split | Rahmat / David | P1 | BLOCKED | V2-WP-009, V2-WP-012, V2-WP-017, V2-WP-019 | 12–20 |
| V2-WP-028 | V2-WPP-028 | PH-05 / — | Kasir: keranjang multi-satuan dan metode pembayaran | Syafroni / Naazmi | P1 | BLOCKED | V2-WP-027 | 8–16 |
| V2-WP-029 | V2-WPP-029 | PH-05 / PH-08 | Identitas toko, struk dan riwayat | Syafroni / Rahmat | P0 | CONDITIONAL | V2-WP-012, V2-WP-013 | 8–16 |
| V2-WP-030 | V2-WPP-030 | PH-06 / — | Domain master member dan identifikasi | Rahmat / David | P1 | BLOCKED | V2-WP-012 | 9–15 |
| V2-WP-031 | V2-WPP-031 | PH-06 / — | Admin/Kasir: master dan lookup member | Syafroni / Naazmi | P1 | BLOCKED | V2-WP-030 | 6–12 |
| V2-WP-032 | V2-WPP-032 | PH-06 / — | Domain alokasi bulanan dan penggunaan pada checkout | Rahmat / David | P1 | BLOCKED | V2-WP-009, V2-WP-012, V2-WP-030 | 12–20 |
| V2-WP-033 | V2-WPP-033 | PH-06 / — | Domain kredit, piutang, pelunasan dan tagihan | Rahmat / David | P1 | BLOCKED | V2-WP-009, V2-WP-012, V2-WP-030, V2-WP-032 | 21–35 |
| V2-WP-034 | V2-WPP-034 | PH-06 / — | Admin/Kasir: alokasi, kredit, pelunasan dan tagihan | Syafroni / Naazmi | P1 | BLOCKED | V2-WP-032, V2-WP-033 | 22–44 |
| V2-WP-035 | V2-WPP-035 | PH-07 / — | Domain kas masuk/keluar, supplier payment dan approval | Rahmat / David | P1 | BLOCKED | V2-WP-012, V2-WP-023 | 12–20 |
| V2-WP-036 | V2-WPP-036 | PH-07 / — | Admin/Kasir: operasional kas dan persetujuan | Syafroni / Naazmi | P1 | BLOCKED | V2-WP-035 | 8–16 |
| V2-WP-037 | V2-WPP-037 | PH-07 / — | Domain modal, rekap, selisih, setoran dan closing | Rahmat / David | P0 | BLOCKED | V2-WP-009, V2-WP-012, V2-WP-035 | 15–25 |
| V2-WP-038 | V2-WPP-038 | PH-07 / — | Kasir: shift, rekonsiliasi dan struk setoran | Syafroni / Naazmi | P0 | BLOCKED | V2-WP-037 | 10–20 |
| V2-WP-039 | V2-WPP-039 | PH-08 / — | Regresi dashboard dan laporan existing | Naazmi / Syafroni | P0 | READY |  | 4–6 |
| V2-WP-040 | V2-WPP-040 | PH-08 / — | Dataset laporan desktop lintas domain | Rahmat / David | P1 | BLOCKED | V2-WP-010, V2-WP-011, V2-WP-012, V2-WP-019, V2-WP-023, V2-WP-032, V2-WP-033, V2-WP-035, V2-WP-037, V2-WP-039 | 21–35 |
| V2-WP-041 | V2-WPP-041 | PH-08 / — | Dashboard dan laporan desktop Admin | Syafroni / Naazmi | P1 | BLOCKED | V2-WP-010, V2-WP-011, V2-WP-039, V2-WP-040 | 20–40 |
| V2-WP-042 | V2-WPP-042 | PH-08 / — | Sinkronisasi dataset Google Sheets dan status lokal | Rahmat / David | P1 | CONDITIONAL | V2-WP-007, V2-WP-014 | 9–17 |
| V2-WP-043 | V2-WPP-043 | PH-08 / — | Konfigurasi Looker Studio Manajer dan Owner | Naazmi / Rahmat | P1 | BLOCKED | V2-WP-014, V2-WP-042 | 25–45 |
| V2-WP-044 | V2-WPP-044 | PH-08 / — | Evaluasi integrasi opsional Telegram dan Drive | David / Rahmat | P2 | DEFERRED |  | 4–6 |
| V2-WP-045 | V2-WPP-045 | PH-09 / — | Konfigurasi printer dan uji perangkat toko/installer | Naazmi / Syafroni | P0 | BLOCKED | V2-WP-002, V2-WP-003, V2-WP-011 | 6–10 |
| V2-WP-046 | V2-WPP-046 | PH-09 / — | Staging, mapping dan rekonsiliasi migrasi Ritelteam | David / Rahmat | P0 | BLOCKED | V2-WP-002, V2-WP-011 | 4–6 |
| V2-WP-047 | V2-WPP-047 | PH-09 / — | Rehearsal migrasi dan rollback | Rahmat / Naazmi | P0 | BLOCKED | V2-WP-005, V2-WP-046 | 4–6 |
| V2-WP-048 | V2-WPP-048 | PH-09 / — | Regresi kandidat rilis dan UAT teknis | Naazmi / Rahmat | P0 | BLOCKED | V2-WP-003, V2-WP-004, V2-WP-005, V2-WP-006, V2-WP-008, V2-WP-009, V2-WP-010, V2-WP-039, V2-WP-045, V2-WP-047 | 4–6 |
| V2-WP-049 | V2-WPP-049 | PH-09 / — | Pelatihan operator, UAT pengelola dan GO/NO-GO | David / Naazmi | P0 | BLOCKED | V2-WP-005, V2-WP-045, V2-WP-047, V2-WP-048, V2-WP-051 | 5–7 |
| V2-WP-050 | V2-WPP-050 | PH-10 / — | Evaluasi retur, void, refund dan dashboard custom | David / Rahmat | P2 | DEFERRED |  | 4–6 |
| V2-WP-051 | V2-WPP-051 | PH-10 / — | Runbook dukungan dan triage pascarilis | Naazmi / David | P1 | READY |  | 2–3 |
| V2-WP-052 | V2-WPP-052 | PH-10 / — | Evaluasi penggunaan dan optimasi pascarilis | David / Naazmi | P2 | DEFERRED | V2-WP-049, V2-WP-051 | 2–4 |

## 4. Spesifikasi paket dan subtask

Ketentuan bersama (berlaku setiap kartu): AGENTS/DECISIONS, PRD v0.4.0, DATABASE/ARCHITECTURE/AUTHORIZATION v0.3.0, REQUIREMENTS/FEATURES/GAP/ROADMAP v0.1.1, HANDOVER v0.1.1 dibaca sesuai scope. Out of scope semua paket: rebuild, data produksi, LAN, bank API otomatis, perubahan tanpa review, SOP yang belum disahkan, mengubah spreadsheet, klaim tes fiktif. Bukti minimum: SHA, diff/path/symbol atau dokumen review, fixture, command, expected/actual, log tersamarkan, PR bila tersedia, keputusan, reviewer; tes NOT RUN tidak boleh disebut PASS. Subtask historis di bawah mempertahankan hasil dan tes minimum dari v0.3.0. Urutan internal mengikuti dependensi subtask yang direvisi (lihat §6). Jika subtask tidak relevan setelah scope disahkan, catat keputusan dan mapping tetap ada. Tidak ada penghapusan requirement.

### V2-WP-001 — Rekonsiliasi baseline dokumen dan spesifikasi tracker

- Prompt ID: `V2-WPP-001`; fase primer `PH-00`; fase terkait PH-00; modul/menu: Lintas modul.
- Existing: 12 draft dan tracker historis tersedia.
- Target perubahan / scope: Satu keluaran review dokumen dan struktur tracker, tanpa mengubah sheet. 
- PIC utama: David; reviewer: Naazmi. PIC asal tetap dicatat pada subtask; reviewer backend untuk kontrak/data, QA untuk UI dan release evidence.
- Prioritas: P0; readiness: **READY**; progres awal: Backlog.
- Requirement: CT-01, CT-02, CT-03, CT-04, CT-05, NFR-08; Feature: —; Gap: —.
- Dependensi paket: .
- Estimasi: 3–4 jam total legacy (bukan estimasi kalender, revisi setelah spike).
- Syarat pembukaan: selesaikan dependensi paket yang relevan, review kontrak, dan keputusan bisnis pada subtask; DEFERRED memerlukan persetujuan scope. Untuk bagian provisional, hanya audit/fixture dengan izin; produksi tetap ditahan.
- Out of scope dan bukti: ketentuan bersama §4; tidak menambah fitur di luar subtask.
- Hasil minimum: seluruh subtask dalam scope yang disetujui memenuhi AC dan bukti di bawah; yang tidak dipilih tetap tercatat sebagai deferred dengan keputusan, bukan Done.

| Subtask / PIC asal | Scope dan acceptance criteria (legacy) | Pengujian minimum | Dependensi bisnis / syarat produksi |
| --- | --- | --- | --- |
| V2-TASK-001 — Rekonsiliasi dokumen dan tracker V2 / David | Review 12 draft, konflik CF, scope kandidat, ID tracker; bandingkan status historis 41 task dengan bukti, siapkan struktur kolom draft. **AC:** 12 dokumen, ID stabil, konflik tercatat; tab lama tidak ditimpa. | Validasi struktur/ID/versi dan dependency graph; hash sumber | Belum mengesahkan SOP ; Review tim; pembuatan tab V2 dilakukan pada tahap berikutnya. |

### V2-WP-002 — Persiapan dan pelaksanaan validasi lapangan

- Prompt ID: `V2-WPP-002`; fase primer `PH-00`; fase terkait PH-00; modul/menu: Barang, Supplier dan Inventaris, Kasir, Membership, Keuangan, Lintas modul, Migrasi dan monitoring, Pengaturan dan keamanan.
- Existing: Checklist NOT OBSERVED; jadwal 7 Desember bersyarat.
- Target perubahan / scope: Satu agenda observasi dan register keputusan; Naazmi mendampingi bukti, Rahmat perangkat, Syafroni UI. Persiapan izin/checklist dapat dimulai sekarang; wawancara dan penutupan BIZ hanya dengan akses/approval. Jangan menandai seluruh paket selesai hanya karena persiapan selesai.
- PIC utama: David; reviewer: Naazmi. PIC asal tetap dicatat pada subtask; reviewer backend untuk kontrak/data, QA untuk UI dan release evidence.
- Prioritas: P0; readiness: **CONDITIONAL**; progres awal: Backlog.
- Requirement: BR-01, BR-02, BR-03, BR-04, BR-05, BR-06, BR-07, BR-08, BR-09, BR-10, BR-11, BR-12, BR-13, BR-14, BR-15, BR-16, BR-17, BR-19, CT-02, CT-03, CT-04, CT-05, DM-01, DM-02, DM-03, DM-04, DM-05, FR-002, FR-003, FR-004, FR-005, FR-006, FR-007, FR-008, FR-009, FR-010, FR-011, FR-012, FR-014, FR-015, FR-016, FR-017, FR-018, FR-020, FR-021, FR-027, FR-028, FR-032, FR-034, FR-035, FR-036, FR-037, FR-038, FR-039, FR-040, FR-041, FR-042, FR-043, FR-047, FR-048, FR-050, NFR-03, NFR-07; Feature: FEAT-ON-01, FEAT-ON-02, FEAT-SE-01, FEAT-SE-04; Gap: GAP-085, GAP-104, GAP-105, GAP-107.
- Dependensi paket: .
- Estimasi: 14–19 jam total legacy (bukan estimasi kalender, revisi setelah spike).
- Syarat pembukaan: selesaikan dependensi paket yang relevan, review kontrak, dan keputusan bisnis pada subtask; DEFERRED memerlukan persetujuan scope. Untuk bagian provisional, hanya audit/fixture dengan izin; produksi tetap ditahan.
- Out of scope dan bukti: ketentuan bersama §4; tidak menambah fitur di luar subtask.
- Hasil minimum: seluruh subtask dalam scope yang disetujui memenuhi AC dan bukti di bawah; yang tidak dipilih tetap tercatat sebagai deferred dengan keputusan, bukan Done.

| Subtask / PIC asal | Scope dan acceptance criteria (legacy) | Pengujian minimum | Dependensi bisnis / syarat produksi |
| --- | --- | --- | --- |
| V2-TASK-002 — Siapkan izin, checklist dan bukti observasi / Naazmi | Siapkan OBSERVATION-CHECKLIST, role narasumber, evidence IDs, skenario 30/60/120 menit dan redaksi. **AC:** Checklist kosong/NOT OBSERVED dan izin yang harus diminta tersedia. | Review contoh bukti tersamarkan dan checklist; tidak transaksi produksi | Izin pengelola sebelum mengakses aplikasi ; Izin eksplisit dan data demo; tidak klaim hasil lapangan. |
| V2-TASK-003 — Validasi topologi, role dan perangkat / Naazmi | Wawancara Admin/Kasir/Kru Stok, inventaris PC/Windows/scanner/printer/drawer, pola bergantian/bersamaan, role dan akses. **AC:** Evidence atau NOT OBSERVED; keputusan topologi/izin berstatus jelas. | Cocokkan inventaris dan contoh scan/print yang diizinkan; tanpa perubahan produksi | BIZ-20, BIZ-21, BIZ-24; jadwal/izin ; SOP/topologi disetujui; tidak LAN. |
| V2-TASK-004 — Validasi satuan, harga, penerimaan dan opname / David | Ambil contoh rasio/barcode/varian, harga/HPP/pajak/diskon, faktur dan SOP penerimaan/opname tersamarkan. **AC:** Sumber, narasumber, tanggal, status dan keputusan tercatat; yang belum dijawab tetap pending. | Review contoh hitung dan dokumen bersama narasumber; tidak mengubah stok | BIZ-01–08, BIZ-10, BIZ-11; izin ; Hanya kebijakan disahkan membuka implementasi terkait. |
| V2-TASK-005 — Validasi pembayaran, member dan setoran / David | Minta SOP/bukti merchant, EDC, split parsial, alokasi/limit/pelunasan, pembayaran supplier, struk closing dan formula. **AC:** Setiap aturan memiliki status, bukti dan approver; tidak memakai tanggal atau persentase contoh sebagai kebijakan. | Rekonsiliasi contoh anonim; pertanyaan terbuka dipertahankan | BIZ-09, BIZ-12–17, BIZ-25; QRIS/retur pending ; Pengelola mengesahkan scope dan SOP. |
| V2-TASK-006 — Validasi ekspor, laporan dan target cutover / David | Inventaris format ekspor, cakupan histori, akses Manager/Owner, kuota dan tanggal akhir langganan/GO. **AC:** Sampel/field scope disamarkan; daftar data belum tersedia; no remote write. | Review kolom contoh dan daftar laporan; jangan download tanpa izin | BIZ-18, BIZ-19, BIZ-22, BIZ-23; izin ; Ekspor berizin, scope rilis dan tanggal disetujui. |

### V2-WP-003 — Audit HEAD, regresi sandbox dan startup offline

- Prompt ID: `V2-WPP-003`; fase primer `PH-01`; fase terkait PH-01; modul/menu: Lintas modul, Pengaturan dan Keamanan.
- Existing: Sandbox, installer dan tes historis tersedia.
- Target perubahan / scope: Satu baseline bukti terpin dan fixture isolasi; smoke memakai fixture yang sama. Pisahkan smoke pada fixture dari uji fisik produksi; verifikasi app ID, data/config/log/backup, root/junction, REAL ditolak, cold start tanpa jaringan dan restart.
- PIC utama: Naazmi; reviewer: Rahmat. PIC asal tetap dicatat pada subtask; reviewer backend untuk kontrak/data, QA untuk UI dan release evidence.
- Prioritas: P0; readiness: **CONDITIONAL**; progres awal: Backlog.
- Requirement: CT-01, NFR-01, NFR-02, NFR-03, NFR-05, NFR-06, NFR-07; Feature: FEAT-CS-04, FEAT-CS-12, FEAT-SE-09, FEAT-SE-10; Gap: GAP-043, GAP-051, GAP-093, GAP-094.
- Dependensi paket: .
- Estimasi: 10–14 jam total legacy (bukan estimasi kalender, revisi setelah spike).
- Syarat pembukaan: selesaikan dependensi paket yang relevan, review kontrak, dan keputusan bisnis pada subtask; DEFERRED memerlukan persetujuan scope. Untuk bagian provisional, hanya audit/fixture dengan izin; produksi tetap ditahan.
- Out of scope dan bukti: ketentuan bersama §4; tidak menambah fitur di luar subtask.
- Hasil minimum: seluruh subtask dalam scope yang disetujui memenuhi AC dan bukti di bawah; yang tidak dipilih tetap tercatat sebagai deferred dengan keputusan, bukan Done.

| Subtask / PIC asal | Scope dan acceptance criteria (legacy) | Pengujian minimum | Dependensi bisnis / syarat produksi |
| --- | --- | --- | --- |
| V2-TASK-007 — Revalidasi HEAD dan risiko PR #59 / Naazmi | Cocokkan HEAD, H01–H17, CodeRabbit unresolved, source/tes; pisahkan statis, runtime dan produksi. **AC:** Register bukti/temuan dengan severity dan status; tidak menyebut thread sebagai bug otomatis. | Read-only audit; catat SHA, file, line, fixture yang akan digunakan | Tidak perlu observasi; izin hanya untuk perangkat nyata ; Review temuan kritis/high sebelum mandatory GO. |
| V2-TASK-008 — Siapkan fixture sandbox dan protokol bukti / Naazmi | Buat dataset sintetis minimal dua akun/shift, barcode nol awal, stok kurang, tunai/QRIS fixture, invalid backup dan workbook asing. Verifikasi root sandbox sebelum seed. **AC:** Fixture repeatable, path terpisah dan bukti before/after. | Run reset fixture pada sandbox sendiri, tidak touch existing; dokumentasikan commands | Tidak perlu SOP baru untuk fixture baseline ; Tidak boleh pakai data operasional. |
| V2-TASK-016 — Regresi Isolasi sandbox / Naazmi | Pertahankan existing; periksa bukti E29 E30 E31 E32 E39; audit GAP-093 IMPLEMENTED; Identitas paket terpisah, root dan guard path tersedia di kode; Windows ACL/junction runtime belum diuji ulang.. Fokus satu perilaku: Pisahkan app ID, path, log, config, backup, DB dan namespace; tolak junction/REAL. Tidak mengimplementasi ulang fitur yang terbukti; jika gap baru, usulkan task terpisah. **AC:** Data dan konfigurasi sandbox tidak menyentuh produksi; tidak ada toggle yang melewati guard. | Jalankan test terkait existing + kasus negatif: Tidak sah → 401/403 tanpa mutasi; path berbahaya/cadangan rusak → tolak; simpan hasil aktual dan bukti DB/UI. | Fixture baseline aman; validasi produksi tetap Keputusan terkait pada REQUIREMENTS/PRD; tidak ada aturan baru untuk regresi baseline. ; Jika mandatory: AC terkait lulus pada scope dan lingkungan disahkan; existing code bukan bukti produksi.. |
| V2-TASK-009 — Uji smoke cold start offline dan pemulihan proses / Naazmi | Uji login, buka shift, satu checkout tunai, baca ledger, restart, lookup; catat kegagalan bukan klaim semua suite lulus. **AC:** Hasil aktual PASS/FAIL per langkah, satu sale, satu shift, data persisten. | Cold offline, restart, compare DB and UI; full regression terpisah | Tanpa observasi: PC dev/fixture; PC target BIZ-20 ; Ulang pada perangkat toko sebelum GO. |

### V2-WP-004 — Regresi keamanan lokal dan audit aktivitas

- Prompt ID: `V2-WPP-004`; fase primer `PH-01`; fase terkait PH-01, PH-08; modul/menu: Pengaturan dan Keamanan, Pengaturan dan keamanan.
- Existing: Auth dua role, audit dan loopback existing.
- Target perubahan / scope: Satu rangkaian guard, sesi, akses negatif dan bukti audit. Naazmi menjalankan skenario QA; perubahan guard hanya jika terbukti perlu; ACL Windows produksi belum terbukti.
- PIC utama: Rahmat; reviewer: Naazmi. PIC asal tetap dicatat pada subtask; reviewer backend untuk kontrak/data, QA untuk UI dan release evidence.
- Prioritas: P0; readiness: **CONDITIONAL**; progres awal: Backlog.
- Requirement: FR-010, FR-022, FR-042, FR-044, FR-069, NFR-03, NFR-05; Feature: FEAT-SE-01, FEAT-SE-06, FEAT-SE-09, FEAT-SE-10; Gap: GAP-085, GAP-090, GAP-093, GAP-094.
- Dependensi paket: V2-WP-003.
- Estimasi: 7–10 jam total legacy (bukan estimasi kalender, revisi setelah spike).
- Syarat pembukaan: selesaikan dependensi paket yang relevan, review kontrak, dan keputusan bisnis pada subtask; DEFERRED memerlukan persetujuan scope. Untuk bagian provisional, hanya audit/fixture dengan izin; produksi tetap ditahan.
- Out of scope dan bukti: ketentuan bersama §4; tidak menambah fitur di luar subtask.
- Hasil minimum: seluruh subtask dalam scope yang disetujui memenuhi AC dan bukti di bawah; yang tidak dipilih tetap tercatat sebagai deferred dengan keputusan, bukan Done.

| Subtask / PIC asal | Scope dan acceptance criteria (legacy) | Pengujian minimum | Dependensi bisnis / syarat produksi |
| --- | --- | --- | --- |
| V2-TASK-013 — Review transport lokal, auth reset dan ACL sandbox / Rahmat | Inspect guard, session/ownership, password reset route conflict, IPC allowlist, secret redaction, junction/root; note static gaps. **AC:** Negative-test plan and exact evidence; no policy expansion. | Direct API role tests, path collision fixture; no credential scan output | Windows ACL real target needs access BIZ-20 ; ACL and security tests before production. |
| V2-TASK-017 — Regresi Login dan ganti sandi / Naazmi | Pertahankan existing; periksa bukti E24 E34 E05 E10; audit GAP-094 IMPLEMENTED; Auth service, session dan tes akses ditemukan; audit cakupan seluruh aksi baru belum dibuktikan.. Fokus satu perilaku: Autentikasi lokal dan ganti sandi; revoke sesi, pertahankan shift owner. Tidak mengimplementasi ulang fitur yang terbukti; jika gap baru, usulkan task terpisah. **AC:** Akun aktif dapat login lokal; ganti sandi milik sendiri dan sesi aman. | Jalankan test terkait existing + kasus negatif: Tidak sah → 401/403 tanpa mutasi; path berbahaya/cadangan rusak → tolak; simpan hasil aktual dan bukti DB/UI. | Fixture baseline aman; validasi produksi tetap BIZ-21 ; Jika mandatory: AC terkait lulus pada scope dan lingkungan disahkan; existing code bukan bukti produksi.. |
| V2-TASK-173 — Regresi Audit aktivitas / Naazmi | Pertahankan existing; periksa bukti E24 E34 E05 E10; audit GAP-090 IMPLEMENTED; Auth service, session dan tes akses ditemukan; audit cakupan seluruh aksi baru belum dibuktikan.. Fokus satu perilaku: Aksi kritis mencatat pelaku dan waktu. Aksi kritis mencatat pelaku dan waktu; tampilan audit khusus perlu izin. Tidak mengimplementasi ulang fitur yang terbukti; jika gap baru, usulkan task terpisah. **AC:** Aksi kritis mencatat pelaku dan waktu; tampilan audit khusus perlu izin. | Jalankan test terkait existing + kasus negatif: Tidak sah → 401/403 tanpa mutasi; path berbahaya/cadangan rusak → tolak; simpan hasil aktual dan bukti DB/UI. | Fixture baseline aman; validasi produksi tetap BIZ-21 ; Jika mandatory: AC terkait lulus pada scope dan lingkungan disahkan; existing code bukan bukti produksi.. |

### V2-WP-005 — Regresi backup, restore dan pemulihan operasional

- Prompt ID: `V2-WPP-005`; fase primer `PH-01`; fase terkait PH-01, PH-09; modul/menu: Pemulihan, Pengaturan dan Keamanan.
- Existing: Backup/restore salinan uji tersedia, restore operasional belum terbukti.
- Target perubahan / scope: Satu fixture backup/recovery dan rekonsiliasi konfigurasi sinkronisasi. Tahap restore lokal independen; latihan identitas sync mengikuti audit integrasi. Jangan restore DB aktif.
- PIC utama: Naazmi; reviewer: Rahmat. PIC asal tetap dicatat pada subtask; reviewer backend untuk kontrak/data, QA untuk UI dan release evidence.
- Prioritas: P0; readiness: **CONDITIONAL**; progres awal: Backlog.
- Requirement: DM-04, NFR-04, NFR-06; Feature: FEAT-RP-11, FEAT-SE-07, FEAT-SE-08; Gap: GAP-091, GAP-092, GAP-106.
- Dependensi paket: V2-WP-007.
- Estimasi: 7–11 jam total legacy (bukan estimasi kalender, revisi setelah spike).
- Syarat pembukaan: selesaikan dependensi paket yang relevan, review kontrak, dan keputusan bisnis pada subtask; DEFERRED memerlukan persetujuan scope. Untuk bagian provisional, hanya audit/fixture dengan izin; produksi tetap ditahan.
- Out of scope dan bukti: ketentuan bersama §4; tidak menambah fitur di luar subtask.
- Hasil minimum: seluruh subtask dalam scope yang disetujui memenuhi AC dan bukti di bawah; yang tidak dipilih tetap tercatat sebagai deferred dengan keputusan, bukan Done.

| Subtask / PIC asal | Scope dan acceptance criteria (legacy) | Pengujian minimum | Dependensi bisnis / syarat produksi |
| --- | --- | --- | --- |
| V2-TASK-014 — Regresi Backup lokal / Naazmi | Pertahankan existing; periksa bukti E27 E28 E43; audit GAP-091 PARTIAL; Backup dan restore salinan uji dengan verifikasi; restore operasional bukan endpoint yang menimpa DB.. Fokus satu perilaku: Buat snapshot DB konsisten, manifest dan checksum; gagal tulis tidak merusak backup lama. Tidak mengimplementasi ulang fitur yang terbukti; jika gap baru, usulkan task terpisah. **AC:** Cadangan konsisten dapat diperiksa dan hasil gagal tampil jelas. | Jalankan test terkait existing + kasus negatif: Tidak sah → 401/403 tanpa mutasi; path berbahaya/cadangan rusak → tolak; simpan hasil aktual dan bukti DB/UI. | Fixture baseline aman; validasi produksi tetap Keputusan terkait pada REQUIREMENTS/PRD; tidak ada aturan baru untuk regresi baseline. ; Jika mandatory: AC terkait lulus pada scope dan lingkungan disahkan; existing code bukan bukti produksi.. |
| V2-TASK-015 — Regresi Restore / Naazmi | Pertahankan existing; periksa bukti E27 E28 E43; audit GAP-092 PARTIAL; Backup dan restore salinan uji dengan verifikasi; restore operasional bukan endpoint yang menimpa DB.. Fokus satu perilaku: Verifikasi integritas/manifest lalu restore ke salinan uji terpisah; operasi recovery perlu runbook. Tidak mengimplementasi ulang fitur yang terbukti; jika gap baru, usulkan task terpisah. **AC:** Restore test terisolasi; cadangan rusak tidak menimpa database aktif. | Jalankan test terkait existing + kasus negatif: Tidak sah → 401/403 tanpa mutasi; path berbahaya/cadangan rusak → tolak; simpan hasil aktual dan bukti DB/UI. | Fixture baseline aman; validasi produksi tetap BIZ-19; BIZ-23 ; Jika mandatory: AC terkait lulus pada scope dan lingkungan disahkan; existing code bukan bukti produksi.. |
| V2-TASK-192 — Latihan restore operasional terpisah dan identitas sync / Rahmat | Design and rehearse restore on copy: stop writer, preserve DB/config/ack/queue/attachments, checksum, namespace reconciliation, resume only after review. **AC:** Test copy restores matching rows/totals; no overwrite active DB; recovery limitations explicit. | Valid/invalid snapshot, wrong namespace, restart queue; no real endpoint | RPO/RTO, retention and restore authority pending; fixture only ; Approved operational runbook and evidence. |

### V2-WP-006 — Reproduksi dan remediasi publikasi Excel lokal

- Prompt ID: `V2-WPP-006`; fase primer `PH-01`; fase terkait PH-01, PH-08; modul/menu: Laporan.
- Existing: Excel local sync; ownership check sebelum rename merupakan risiko statis.
- Target perubahan / scope: Satu risiko file dan satu jalur implementasi/test, bukan tiga prompt. Reproduksi dahulu pada fixture; jika race tidak terulang, catat batas bukti. Jangan timpa workbook asing. Uji target absent/present, penulis lain, file terkunci, restart, ekspor offline.
- PIC utama: Rahmat; reviewer: Naazmi. PIC asal tetap dicatat pada subtask; reviewer backend untuk kontrak/data, QA untuk UI dan release evidence.
- Prioritas: P0; readiness: **CONDITIONAL**; progres awal: Backlog.
- Requirement: FR-049, FR-066, NFR-01, NFR-03; Feature: FEAT-RP-10; Gap: GAP-083.
- Dependensi paket: .
- Estimasi: 8–13 jam total legacy (bukan estimasi kalender, revisi setelah spike).
- Syarat pembukaan: selesaikan dependensi paket yang relevan, review kontrak, dan keputusan bisnis pada subtask; DEFERRED memerlukan persetujuan scope. Untuk bagian provisional, hanya audit/fixture dengan izin; produksi tetap ditahan.
- Out of scope dan bukti: ketentuan bersama §4; tidak menambah fitur di luar subtask.
- Hasil minimum: seluruh subtask dalam scope yang disetujui memenuhi AC dan bukti di bawah; yang tidak dipilih tetap tercatat sebagai deferred dengan keputusan, bukan Done.

| Subtask / PIC asal | Scope dan acceptance criteria (legacy) | Pengujian minimum | Dependensi bisnis / syarat produksi |
| --- | --- | --- | --- |
| V2-TASK-010 — Reproduksi Excel overwrite race pada fixture / Naazmi | Reproduksi kondisi H09: penulis lain mengganti target setelah ownership check sebelum rename; jangan gunakan file pengguna. **AC:** Bukti static/hasil reproduksi terpisah dan kondisi deterministik; file fixture aman. | Instrumented fixture race, absent/present/foreign/locked target | Tidak perlu observasi; file sintetis ; Jangan gunakan workbook bersama sebelum perbaikan diverifikasi. |
| V2-TASK-011 — Rancang publication Excel yang tidak menimpa file asing / Rahmat | Perbaiki hanya publikasi target setelah identity check; pertimbangkan immutable unique export jika conditional replacement aman tidak tersedia Windows; jangan mengklaim check ulang cukup. **AC:** Fixture race tidak menimpa foreign workbook; existing workbook lock menghasilkan error aman; pilihan kontrak direview. | Deterministic race regression + existing excelSync tests + Windows lock manual pending | Kontrak file tujuan dan review teknis ; Syarat penggunaan fitur Excel; bila deferred/disabled disetujui dokumentasikan. |
| V2-TASK-168 — Validasi/selesaikan Ekspor Excel lokal / Naazmi | Regresi ekspor lokal setelah perbaikan race; Gunakan workbook khusus laporan; cek identitas, cegah overwrite asing, uji lock dan race. E18 E37 PR59; audit GAP-083 DEFECT; Excel sync ada; cabang target existing memeriksa ownership kemudian rename tanpa penggantian bersyarat. Risiko race statis masih ada; bukan klaim kejadian produksi.; gunakan fixture; jika implementasi sudah cukup, hanya tes/review. **AC:** Workbook sesuai filter; kegagalan tulis tidak mengubah transaksi; uji file terkunci. | Uji kasus normal dan negatif: Data kosong/stale → label; workbook asing/terkunci → gagal aman; online gagal → antrean; capture output/DB before-after or read-only query. | Keputusan terkait pada REQUIREMENTS/PRD; tidak ada aturan baru untuk regresi baseline. ; Mandatory only if approved; AC, review and scope gate required. |

### V2-WP-007 — Audit dan stabilisasi antrean Sheets existing

- Prompt ID: `V2-WPP-007`; fase primer `PH-01`; fase terkait PH-01, PH-08; modul/menu: Monitoring Online.
- Existing: Sheets demo dan antrean existing; namespace dan timestamp terbatas.
- Target perubahan / scope: Kontrak identitas, receiver dan retry berkaitan langsung; pisahkan rollout online baru. Audit/reproduksi aman sebelum observasi; perubahan protokol baru hanya setelah kontrak disetujui. Permanent rejection tidak boleh memblokir antrean tanpa status dan mekanisme resolusi; jangan hapus data.
- PIC utama: Rahmat; reviewer: Naazmi. PIC asal tetap dicatat pada subtask; reviewer backend untuk kontrak/data, QA untuk UI dan release evidence.
- Prioritas: P1; readiness: **CONDITIONAL**; progres awal: Backlog.
- Requirement: FR-047, FR-066, NFR-03, NFR-04, NFR-05; Feature: FEAT-ON-06, FEAT-RP-11, FEAT-SE-05; Gap: GAP-084, GAP-089, GAP-100, GAP-106.
- Dependensi paket: .
- Estimasi: 10–15 jam total legacy (bukan estimasi kalender, revisi setelah spike).
- Syarat pembukaan: selesaikan dependensi paket yang relevan, review kontrak, dan keputusan bisnis pada subtask; DEFERRED memerlukan persetujuan scope. Untuk bagian provisional, hanya audit/fixture dengan izin; produksi tetap ditahan.
- Out of scope dan bukti: ketentuan bersama §4; tidak menambah fitur di luar subtask.
- Hasil minimum: seluruh subtask dalam scope yang disetujui memenuhi AC dan bukti di bawah; yang tidak dipilih tetap tercatat sebagai deferred dengan keputusan, bukan Done.

| Subtask / PIC asal | Scope dan acceptance criteria (legacy) | Pengujian minimum | Dependensi bisnis / syarat produksi |
| --- | --- | --- | --- |
| V2-TASK-012 — Revalidasi antrean, receiver, legacy binding dan non-sandbox config / Rahmat | Trace permanent rejection/oversize, attemptKey, namespace, second precision, legacy Excel unbound, config gate, formatter, receiver packaging; code/read-only. **AC:** Skenario per risiko dan keputusan perbaikan; H01–H17 tetap berbukti. | Unit fixture for invalid payload and queue restart only after setup; no real endpoint | Tidak akses deployment nyata tanpa izin ; Reconcile namespace and approved dataset before live sync. |
| V2-TASK-187 — Uji dan tangani permanent rejection pada antrean / Rahmat | Reproduce oversized and permanently rejected payload, implement quarantine/retry distinction if missing; preserve later events/ordering and existing ack. **AC:** Rejected event observable, no loss/duplicate, queue does not indefinitely block eligible events; local sale unchanged. | Mock receiver 30k boundary, bad namespace, transient retry, restart/reconcile | Review protocol; deployment authorization pending ; If monitoring mandatory, approve receiver version and deploy safely. |
| V2-TASK-188 — Verifikasi identitas sync presisi milidetik / Rahmat | Test same receipt/columns different ms; design exact event/hash ack while preserving prior rows and compatibility; no reset namespace. **AC:** Conflict and duplicate distinguishable; old histories not rewritten. | Receiver/sender tests with exact timestamp and repeated ack; deployment version review | Payload version, namespace and migration approval ; Approved receiver protocol and reconcile legacy queue. |

### V2-WP-008 — Regresi katalog, supplier dan ledger existing

- Prompt ID: `V2-WPP-008`; fase primer `PH-03`; fase terkait PH-03, PH-04, PH-08; modul/menu: Dashboard, Inventaris, Laporan, Manajemen Barang, Supplier dan Penerimaan.
- Existing: Katalog, barcode, supplier, koreksi dan ledger tersedia.
- Target perubahan / scope: Satu fixture barang-supplier-stok untuk regresi lintas menu; periksa semua tes sumber. Cek SKU/barcode unik, leading zero, akses, koreksi batal/gagal, mutasi dan rekonsiliasi saldo; tidak menambah fitur baru.
- PIC utama: Naazmi; reviewer: Rahmat. PIC asal tetap dicatat pada subtask; reviewer backend untuk kontrak/data, QA untuk UI dan release evidence.
- Prioritas: P0; readiness: **READY**; progres awal: Backlog.
- Requirement: BR-02, BR-08, BR-10, FR-001, FR-013, FR-014, FR-019, FR-022, FR-023, FR-024, FR-045, NFR-02, NFR-03; Feature: FEAT-DB-05, FEAT-IV-01, FEAT-IV-04, FEAT-IV-05, FEAT-IV-06, FEAT-IV-07, FEAT-PD-01, FEAT-PD-02, FEAT-PD-03, FEAT-RP-04, FEAT-SP-01, FEAT-SP-02; Gap: GAP-005, GAP-008, GAP-009, GAP-010, GAP-020, GAP-021, GAP-032, GAP-035, GAP-036, GAP-037, GAP-038, GAP-077.
- Dependensi paket: .
- Estimasi: 24–36 jam total legacy (bukan estimasi kalender, revisi setelah spike).
- Syarat pembukaan: selesaikan dependensi paket yang relevan, review kontrak, dan keputusan bisnis pada subtask; DEFERRED memerlukan persetujuan scope. Untuk bagian provisional, hanya audit/fixture dengan izin; produksi tetap ditahan.
- Out of scope dan bukti: ketentuan bersama §4; tidak menambah fitur di luar subtask.
- Hasil minimum: seluruh subtask dalam scope yang disetujui memenuhi AC dan bukti di bawah; yang tidak dipilih tetap tercatat sebagai deferred dengan keputusan, bukan Done.

| Subtask / PIC asal | Scope dan acceptance criteria (legacy) | Pengujian minimum | Dependensi bisnis / syarat produksi |
| --- | --- | --- | --- |
| V2-TASK-032 — Regresi Daftar dan detail barang / Naazmi | Pertahankan existing; periksa bukti E03 E04 E05 E06 E25; audit GAP-008 IMPLEMENTED; Katalog dasar, kategori, pencarian dan barcode mempunyai UI, route, skema dan service; status hanya bukti statis.. Fokus satu perilaku: Daftar dan detail konsisten dengan katalog lokal dan status aktif. Daftar dan detail konsisten dengan katalog lokal dan status aktif. Tidak mengimplementasi ulang fitur yang terbukti; jika gap baru, usulkan task terpisah. **AC:** Daftar dan detail konsisten dengan katalog lokal dan status aktif. | Jalankan test terkait existing + kasus negatif: Duplikat/rasio tidak sah ditolak; konflik harga minta refresh, draft dipertahankan; simpan hasil aktual dan bukti DB/UI. | Fixture baseline aman; validasi produksi tetap Keputusan terkait pada REQUIREMENTS/PRD; tidak ada aturan baru untuk regresi baseline. ; Jika mandatory: AC terkait lulus pada scope dan lingkungan disahkan; existing code bukan bukti produksi.. |
| V2-TASK-033 — Regresi Pencarian nama dan barcode / Naazmi | Pertahankan existing; periksa bukti E03 E04 E05 E06 E25; audit GAP-009 IMPLEMENTED; Katalog dasar, kategori, pencarian dan barcode mempunyai UI, route, skema dan service; status hanya bukti statis.. Fokus satu perilaku: Barcode termasuk nol awal tetap utuh. Barcode termasuk nol awal tetap utuh; hasil tidak ambigu. Tidak mengimplementasi ulang fitur yang terbukti; jika gap baru, usulkan task terpisah. **AC:** Barcode termasuk nol awal tetap utuh; hasil tidak ambigu. | Jalankan test terkait existing + kasus negatif: Duplikat/rasio tidak sah ditolak; konflik harga minta refresh, draft dipertahankan; simpan hasil aktual dan bukti DB/UI. | Fixture baseline aman; validasi produksi tetap BIZ-02 ; Jika mandatory: AC terkait lulus pada scope dan lingkungan disahkan; existing code bukan bukti produksi.. |
| V2-TASK-034 — Regresi Kategori barang / Naazmi | Pertahankan existing; periksa bukti E03 E04 E05 E06 E25; audit GAP-010 IMPLEMENTED; Katalog dasar, kategori, pencarian dan barcode mempunyai UI, route, skema dan service; status hanya bukti statis.. Fokus satu perilaku: Kategori dapat dipilih dan dipakai untuk filter tanpa duplikasi identitas. Kategori dapat dipilih dan dipakai untuk filter tanpa duplikasi identitas. Tidak mengimplementasi ulang fitur yang terbukti; jika gap baru, usulkan task terpisah. **AC:** Kategori dapat dipilih dan dipakai untuk filter tanpa duplikasi identitas. | Jalankan test terkait existing + kasus negatif: Duplikat/rasio tidak sah ditolak; konflik harga minta refresh, draft dipertahankan; simpan hasil aktual dan bukti DB/UI. | Fixture baseline aman; validasi produksi tetap Keputusan terkait pada REQUIREMENTS/PRD; tidak ada aturan baru untuk regresi baseline. ; Jika mandatory: AC terkait lulus pada scope dan lingkungan disahkan; existing code bukan bukti produksi.. |
| V2-TASK-053 — Regresi Master supplier / Naazmi | Pertahankan existing; periksa bukti E03 E04 E05 E06; audit GAP-020 IMPLEMENTED; Master supplier dan relasi product_suppliers memiliki skema, service dan API; kebijakan pembelian belum disahkan.. Fokus satu perilaku: Supplier dapat dirujuk pada penerimaan dan produk. Supplier dapat dirujuk pada penerimaan dan produk. Tidak mengimplementasi ulang fitur yang terbukti; jika gap baru, usulkan task terpisah. **AC:** Supplier dapat dirujuk pada penerimaan dan produk. | Jalankan test terkait existing + kasus negatif: Selisih jumlah/faktur → tahan draft; retry identik tidak menggandakan stok; simpan hasil aktual dan bukti DB/UI. | Fixture baseline aman; validasi produksi tetap BIZ-08 ; Jika mandatory: AC terkait lulus pada scope dan lingkungan disahkan; existing code bukan bukti produksi.. |
| V2-TASK-054 — Regresi Multi-supplier produk / Naazmi | Pertahankan existing; periksa bukti E03 E04 E05 E06; audit GAP-021 IMPLEMENTED; Master supplier dan relasi product_suppliers memiliki skema, service dan API; kebijakan pembelian belum disahkan.. Fokus satu perilaku: Produk identik tidak diduplikasi karena pemasok berbeda. Produk identik tidak diduplikasi karena pemasok berbeda; relasi tervalidasi. Tidak mengimplementasi ulang fitur yang terbukti; jika gap baru, usulkan task terpisah. **AC:** Produk identik tidak diduplikasi karena pemasok berbeda; relasi tervalidasi. | Jalankan test terkait existing + kasus negatif: Selisih jumlah/faktur → tahan draft; retry identik tidak menggandakan stok; simpan hasil aktual dan bukti DB/UI. | Fixture baseline aman; validasi produksi tetap BIZ-08 ; Jika mandatory: AC terkait lulus pada scope dan lingkungan disahkan; existing code bukan bukti produksi.. |
| V2-TASK-073 — Regresi Saldo persediaan / Naazmi | Pertahankan existing; periksa bukti E09 E10 E08 E12; audit GAP-032 PARTIAL; Ledger saldo/mutasi dan audit adjustment tersedia; kelengkapan semua jenis mutasi target belum terbukti.. Fokus satu perilaku: Saldo cocok dengan mutasi pada data uji. Saldo cocok dengan mutasi pada data uji. Tidak mengimplementasi ulang fitur yang terbukti; jika gap baru, usulkan task terpisah. **AC:** Saldo cocok dengan mutasi pada data uji. | Jalankan test terkait existing + kasus negatif: Selisih stale/invalid → review; batal draft tidak mengubah saldo; simpan hasil aktual dan bukti DB/UI. | Fixture baseline aman; validasi produksi tetap BIZ-08 ; Jika mandatory: AC terkait lulus pada scope dan lingkungan disahkan; existing code bukan bukti produksi.. |
| V2-TASK-078 — Regresi Koreksi stok / Naazmi | Pertahankan existing; periksa bukti E10; audit GAP-035 IMPLEMENTED; Adjustment menulis ledger dan inventory_adjustments dalam transaksi; rollback tersedia.. Fokus satu perilaku: Simpan before/after dan alasan; hanya selisih sah menjadi mutasi dengan kunci idempoten. Tidak mengimplementasi ulang fitur yang terbukti; jika gap baru, usulkan task terpisah. **AC:** Sebelum, sesudah, alasan, waktu dan pelaku tercatat; batal tidak mengubah saldo. | Jalankan test terkait existing + kasus negatif: Selisih stale/invalid → review; batal draft tidak mengubah saldo; simpan hasil aktual dan bukti DB/UI. | Fixture baseline aman; validasi produksi tetap BIZ-11 ; Jika mandatory: AC terkait lulus pada scope dan lingkungan disahkan; existing code bukan bukti produksi.. |
| V2-TASK-079 — Regresi Mutasi masuk dan keluar / Naazmi | Pertahankan existing; periksa bukti E09 E10 E08 E12; audit GAP-036 PARTIAL; Ledger saldo/mutasi dan audit adjustment tersedia; kelengkapan semua jenis mutasi target belum terbukti.. Fokus satu perilaku: Mutasi dapat ditelusuri menurut sumber dan kuantitas. Mutasi dapat ditelusuri menurut sumber dan kuantitas. Tidak mengimplementasi ulang fitur yang terbukti; jika gap baru, usulkan task terpisah. **AC:** Mutasi dapat ditelusuri menurut sumber dan kuantitas. | Jalankan test terkait existing + kasus negatif: Selisih stale/invalid → review; batal draft tidak mengubah saldo; simpan hasil aktual dan bukti DB/UI. | Fixture baseline aman; validasi produksi tetap BIZ-08 ; Jika mandatory: AC terkait lulus pada scope dan lingkungan disahkan; existing code bukan bukti produksi.. |
| V2-TASK-080 — Regresi Identitas petugas mutasi / Naazmi | Pertahankan existing; periksa bukti E09 E10 E08 E12; audit GAP-037 PARTIAL; Ledger saldo/mutasi dan audit adjustment tersedia; kelengkapan semua jenis mutasi target belum terbukti.. Fokus satu perilaku: Identitas berasal dari sesi backend, bukan input bebas. Identitas berasal dari sesi backend, bukan input bebas. Tidak mengimplementasi ulang fitur yang terbukti; jika gap baru, usulkan task terpisah. **AC:** Identitas berasal dari sesi backend, bukan input bebas. | Jalankan test terkait existing + kasus negatif: Selisih stale/invalid → review; batal draft tidak mengubah saldo; simpan hasil aktual dan bukti DB/UI. | Fixture baseline aman; validasi produksi tetap BIZ-08; BIZ-21 ; Jika mandatory: AC terkait lulus pada scope dan lingkungan disahkan; existing code bukan bukti produksi.. |
| V2-TASK-081 — Regresi Alasan perubahan / Naazmi | Pertahankan existing; periksa bukti E09 E10 E08 E12; audit GAP-038 PARTIAL; Ledger saldo/mutasi dan audit adjustment tersedia; kelengkapan semua jenis mutasi target belum terbukti.. Fokus satu perilaku: Alasan wajib untuk koreksi. Alasan wajib untuk koreksi; riwayat tidak hilang. Tidak mengimplementasi ulang fitur yang terbukti; jika gap baru, usulkan task terpisah. **AC:** Alasan wajib untuk koreksi; riwayat tidak hilang. | Jalankan test terkait existing + kasus negatif: Selisih stale/invalid → review; batal draft tidak mengubah saldo; simpan hasil aktual dan bukti DB/UI. | Fixture baseline aman; validasi produksi tetap BIZ-08; BIZ-11 ; Jika mandatory: AC terkait lulus pada scope dan lingkungan disahkan; existing code bukan bukti produksi.. |
| V2-TASK-149 — Regresi Peringatan stok minimum / Naazmi | Pertahankan existing; periksa bukti E01 E02; audit GAP-005 PARTIAL; Dashboard mengambil laporan harian dan stok; agregasi dasar tersedia, detail target dan tautan kartu belum dibuktikan seluruhnya.. Fokus satu perilaku: Status menipis mengikuti ambang yang disahkan. Status menipis mengikuti ambang yang disahkan; fixture 5 bukan kebijakan. Tidak mengimplementasi ulang fitur yang terbukti; jika gap baru, usulkan task terpisah. **AC:** Status menipis mengikuti ambang yang disahkan; fixture 5 bukan kebijakan. | Jalankan test terkait existing + kasus negatif: Tidak ada data → tampil kosong/0 sesuai definisi; data biaya belum valid → N/A, bukan laba nol; simpan hasil aktual dan bukti DB/UI. | Fixture baseline aman; validasi produksi tetap Keputusan terkait pada REQUIREMENTS/PRD; tidak ada aturan baru untuk regresi baseline. ; Jika mandatory: AC terkait lulus pada scope dan lingkungan disahkan; existing code bukan bukti produksi.. |
| V2-TASK-157 — Regresi Persediaan dan mutasi / Naazmi | Pertahankan existing; periksa bukti E02 E17 E42 E09; audit GAP-077 IMPLEMENTED; Laporan daily/stock tersedia via route dan UI; target perlu regresi terhadap ledger.. Fokus satu perilaku: Saldo dan mutasi dapat direkonsiliasi per produk. Saldo dan mutasi dapat direkonsiliasi per produk. Tidak mengimplementasi ulang fitur yang terbukti; jika gap baru, usulkan task terpisah. **AC:** Saldo dan mutasi dapat direkonsiliasi per produk. | Jalankan test terkait existing + kasus negatif: Data kosong/stale → label; workbook asing/terkunci → gagal aman; online gagal → antrean; simpan hasil aktual dan bukti DB/UI. | Fixture baseline aman; validasi produksi tetap Keputusan terkait pada REQUIREMENTS/PRD; tidak ada aturan baru untuk regresi baseline. ; Jika mandatory: AC terkait lulus pada scope dan lingkungan disahkan; existing code bukan bukti produksi.. |

### V2-WP-009 — Regresi alur kasir existing dan fokus scanner

- Prompt ID: `V2-WPP-009`; fase primer `PH-01`; fase terkait PH-01, PH-05; modul/menu: Kasir dan Pembayaran, Kasir dan pembayaran.
- Existing: Checkout tunai/QRIS manual, recovery dan shift existing.
- Target perubahan / scope: Satu alur scan→bayar→commit→recovery; Syafroni menangani fokus jika terbukti. Cek race, retry paralel, harga/stok berubah, QRIS ambigu, printer gagal, shift restart dan scanner focus. Rahmat review perubahan backend jika ada.
- PIC utama: Naazmi; reviewer: Syafroni. PIC asal tetap dicatat pada subtask; reviewer backend untuk kontrak/data, QA untuk UI dan release evidence.
- Prioritas: P0; readiness: **READY**; progres awal: Backlog.
- Requirement: BR-11, BR-13, FR-023, FR-025, FR-026, FR-033, NFR-01, NFR-02, NFR-08; Feature: FEAT-CS-01, FEAT-CS-04, FEAT-CS-05, FEAT-CS-12; Gap: GAP-040, GAP-043, GAP-044, GAP-051.
- Dependensi paket: .
- Estimasi: 10–15 jam total legacy (bukan estimasi kalender, revisi setelah spike).
- Syarat pembukaan: selesaikan dependensi paket yang relevan, review kontrak, dan keputusan bisnis pada subtask; DEFERRED memerlukan persetujuan scope. Untuk bagian provisional, hanya audit/fixture dengan izin; produksi tetap ditahan.
- Out of scope dan bukti: ketentuan bersama §4; tidak menambah fitur di luar subtask.
- Hasil minimum: seluruh subtask dalam scope yang disetujui memenuhi AC dan bukti di bawah; yang tidak dipilih tetap tercatat sebagai deferred dengan keputusan, bukan Done.

| Subtask / PIC asal | Scope dan acceptance criteria (legacy) | Pengujian minimum | Dependensi bisnis / syarat produksi |
| --- | --- | --- | --- |
| V2-TASK-018 — Revalidasi fokus scanner setelah buka shift / Syafroni | Reproduce CodeRabbit focus issue in CashierPage after mount; if present fix minimal focus without disturbing dialogs. **AC:** After open shift focus returns to barcode; dialog input not stolen. | Component test mount shift and scan after checkout; physical pending | No observation for component fixture; physical BIZ-20 ; Hardware UAT. |
| V2-TASK-084 — Regresi Checkout melalui barcode / Naazmi | Pertahankan existing; periksa bukti E11 E12 E13 E35; audit GAP-040 IMPLEMENTED; Checkout prepare/commit, lookup hasil, transaksi penjualan/item/payment/ledger dan test HTTP ditemukan; hanya baseline tunai/QRIS manual.. Fokus satu perilaku: Scan valid menambah barang. Scan valid menambah barang; commit hanya pada shift aktif dan stok valid. Tidak mengimplementasi ulang fitur yang terbukti; jika gap baru, usulkan task terpisah. **AC:** Scan valid menambah barang; commit hanya pada shift aktif dan stok valid. | Jalankan test terkait existing + kasus negatif: Harga berubah → quote baru sebelum bayar; eksternal sukses/commit ambigu → lookup dan rekonsiliasi; printer gagal → cetak ulang; simpan hasil aktual dan bukti DB/UI. | Fixture baseline aman; validasi produksi tetap BIZ-20 ; Jika mandatory: AC terkait lulus pada scope dan lingkungan disahkan; existing code bukan bukti produksi.. |
| V2-TASK-089 — Regresi Tunai / Naazmi | Pertahankan existing; periksa bukti E11 E12 E13 E35; audit GAP-043 IMPLEMENTED; Checkout prepare/commit, lookup hasil, transaksi penjualan/item/payment/ledger dan test HTTP ditemukan; hanya baseline tunai/QRIS manual.. Fokus satu perilaku: Uang kurang ditolak, kembalian benar, commit tidak ganda. Uang kurang ditolak, kembalian benar, commit tidak ganda. Tidak mengimplementasi ulang fitur yang terbukti; jika gap baru, usulkan task terpisah. **AC:** Uang kurang ditolak, kembalian benar, commit tidak ganda. | Jalankan test terkait existing + kasus negatif: Harga berubah → quote baru sebelum bayar; eksternal sukses/commit ambigu → lookup dan rekonsiliasi; printer gagal → cetak ulang; simpan hasil aktual dan bukti DB/UI. | Fixture baseline aman; validasi produksi tetap BIZ-17; BIZ-20 ; Jika mandatory: AC terkait lulus pada scope dan lingkungan disahkan; existing code bukan bukti produksi.. |
| V2-TASK-090 — Regresi QRIS manual / Naazmi | Pertahankan existing; periksa bukti E11 E12 E13 E35; audit GAP-044 IMPLEMENTED; Checkout prepare/commit, lookup hasil, transaksi penjualan/item/payment/ledger dan test HTTP ditemukan; hanya baseline tunai/QRIS manual.. Fokus satu perilaku: Kasir memeriksa sukses dan nominal merchant. Kasir memeriksa sukses dan nominal merchant; tidak ada kembalian QRIS. Tidak mengimplementasi ulang fitur yang terbukti; jika gap baru, usulkan task terpisah. **AC:** Kasir memeriksa sukses dan nominal merchant; tidak ada kembalian QRIS. | Jalankan test terkait existing + kasus negatif: Harga berubah → quote baru sebelum bayar; eksternal sukses/commit ambigu → lookup dan rekonsiliasi; printer gagal → cetak ulang; simpan hasil aktual dan bukti DB/UI. | Fixture baseline aman; validasi produksi tetap BIZ-20; BIZ-25 ; Jika mandatory: AC terkait lulus pada scope dan lingkungan disahkan; existing code bukan bukti produksi.. |
| V2-TASK-097 — Regresi Pemulihan checkout / Naazmi | Pertahankan existing; periksa bukti E11 E12 E13 E35; audit GAP-051 IMPLEMENTED; Checkout prepare/commit, lookup hasil, transaksi penjualan/item/payment/ledger dan test HTTP ditemukan; hanya baseline tunai/QRIS manual.. Fokus satu perilaku: Persist attempt sebelum pengajuan; status lookup owner; hash konflik ditolak, tidak membayar lagi. Tidak mengimplementasi ulang fitur yang terbukti; jika gap baru, usulkan task terpisah. **AC:** Retry identik mengembalikan hasil awal; status tidak pasti tidak memicu bayar ulang. | Jalankan test terkait existing + kasus negatif: Harga berubah → quote baru sebelum bayar; eksternal sukses/commit ambigu → lookup dan rekonsiliasi; printer gagal → cetak ulang; simpan hasil aktual dan bukti DB/UI. | Fixture baseline aman; validasi produksi tetap BIZ-20 ; Jika mandatory: AC terkait lulus pada scope dan lingkungan disahkan; existing code bukan bukti produksi.. |

### V2-WP-010 — Review scope rilis dan keputusan arsitektur

- Prompt ID: `V2-WPP-010`; fase primer `PH-02`; fase terkait PH-02; modul/menu: Lintas modul.
- Existing: DEC/AGENTS/PRD lama dan CF-01–14 belum direkonsiliasi final.
- Target perubahan / scope: Satu gate scope yang tidak menganggap hasil demo sebagai produksi. 
- PIC utama: David; reviewer: Naazmi. PIC asal tetap dicatat pada subtask; reviewer backend untuk kontrak/data, QA untuk UI dan release evidence.
- Prioritas: P0; readiness: **CONDITIONAL**; progres awal: Backlog.
- Requirement: BR-18, BR-19, CT-01, CT-02, CT-03, CT-04, CT-05, FR-050; Feature: —; Gap: GAP-107.
- Dependensi paket: V2-WP-001, V2-WP-002, V2-WP-003.
- Estimasi: 3–4 jam total legacy (bukan estimasi kalender, revisi setelah spike).
- Syarat pembukaan: selesaikan dependensi paket yang relevan, review kontrak, dan keputusan bisnis pada subtask; DEFERRED memerlukan persetujuan scope. Untuk bagian provisional, hanya audit/fixture dengan izin; produksi tetap ditahan.
- Out of scope dan bukti: ketentuan bersama §4; tidak menambah fitur di luar subtask.
- Hasil minimum: seluruh subtask dalam scope yang disetujui memenuhi AC dan bukti di bawah; yang tidak dipilih tetap tercatat sebagai deferred dengan keputusan, bukan Done.

| Subtask / PIC asal | Scope dan acceptance criteria (legacy) | Pengujian minimum | Dependensi bisnis / syarat produksi |
| --- | --- | --- | --- |
| V2-TASK-019 — Review release scope dan rekonsiliasi DEC/AGENTS / David | Pisahkan mandatory/candidate/deferred, review CF, dependency and permission, catat SOP and approval; desain sementara sebelum observasi hanya bagian aman. **AC:** Scope table with owner/date/evidence; no assumed business decision. | Cross-document review + checklist gate; trace mandatory AC | BIZ-01–25 relevant to mandatory scope; pengelola ; Approved scope and open blockers list. |

### V2-WP-011 — Kontrak katalog, biaya, supplier, stok dan migrasi

- Prompt ID: `V2-WPP-011`; fase primer `PH-02`; fase terkait PH-02; modul/menu: Barang dan supplier, Manajemen Barang, Migrasi, Supplier/Inventaris.
- Existing: SQLite dan migrasi existing; target domain proposed.
- Target perubahan / scope: Satu kontrak data dan migrasi berurutan; mencegah perubahan skema per kartu. Satuan, konversi, paket/varian, HPP, pajak, diskon, faktur/opname dan rehearsal; tidak menjalankan migrasi nyata.
- PIC utama: David; reviewer: Rahmat. PIC asal tetap dicatat pada subtask; reviewer backend untuk kontrak/data, QA untuk UI dan release evidence.
- Prioritas: P0; readiness: **CONDITIONAL**; progres awal: Backlog.
- Requirement: BR-01, BR-02, BR-03, BR-04, BR-05, BR-06, BR-07, BR-08, BR-09, BR-10, CT-05, DM-01, DM-02, DM-03, DM-04, DM-05, FR-001, FR-002, FR-003, FR-004, FR-005, FR-006, FR-007, FR-008, FR-009, FR-010, FR-011, FR-012, FR-014, FR-015, FR-016, FR-017, FR-018, FR-019, FR-020, FR-021, FR-022, FR-052, FR-054, NFR-06, NFR-07; Feature: FEAT-IV-02, FEAT-IV-03, FEAT-PD-04, FEAT-PD-05, FEAT-PD-06, FEAT-PD-07, FEAT-PD-08, FEAT-PD-09, FEAT-PD-10, FEAT-PD-11, FEAT-PD-12, FEAT-SP-03, FEAT-SP-06, FEAT-SP-07, FEAT-SP-08, FEAT-SP-09, FEAT-SP-10, FEAT-SP-12; Gap: GAP-011, GAP-012, GAP-013, GAP-014, GAP-015, GAP-016, GAP-017, GAP-018, GAP-019, GAP-022, GAP-025, GAP-026, GAP-027, GAP-028, GAP-029, GAP-031, GAP-033, GAP-034, GAP-104, GAP-105, GAP-106.
- Dependensi paket: V2-WP-002.
- Estimasi: 12–16 jam total legacy (bukan estimasi kalender, revisi setelah spike).
- Syarat pembukaan: selesaikan dependensi paket yang relevan, review kontrak, dan keputusan bisnis pada subtask; DEFERRED memerlukan persetujuan scope. Untuk bagian provisional, hanya audit/fixture dengan izin; produksi tetap ditahan.
- Out of scope dan bukti: ketentuan bersama §4; tidak menambah fitur di luar subtask.
- Hasil minimum: seluruh subtask dalam scope yang disetujui memenuhi AC dan bukti di bawah; yang tidak dipilih tetap tercatat sebagai deferred dengan keputusan, bukan Done.

| Subtask / PIC asal | Scope dan acceptance criteria (legacy) | Pengujian minimum | Dependensi bisnis / syarat produksi |
| --- | --- | --- | --- |
| V2-TASK-020 — Review kontrak identitas jual dan migrasi katalog / David | Review BASE/UNIT/VARIANT/PACKAGE, unique barcode registry, movement component constraint, mapping old IDs, qty exact. **AC:** Draft DTO/data migration and tests with illustrative fixtures; approval status explicit. | Review ERD/SQL compatibility with 0001 and existing query; no migrations | BIZ-01–03; fixture rational only ; Approved BIZ and contract before coding. |
| V2-TASK-021 — Review kontrak harga, cost, pajak dan diskon / David | Define snapshot, gross/net compatibility, cost unknown, proposal vs price, discount rounding; no formula decision from examples. **AC:** Reviewed contract draft + fixtures and pending variables; migration plan does not rewrite historical price. | Walk example markup vs margin and invalid zero/overflow; no tax final | BIZ-04–07/08; HPP, tax status, approval ; Only approved formula/scope opens coding. |
| V2-TASK-022 — Review kontrak penerimaan, invoice, batch dan opname / David | Review draft approval, receipt cost/qty, batch tracking, attachment, count watermark/rebase, ledger and audit. **AC:** Per-domain contract and migration sequence, gates by SOP. | Review duplicate receipt, stale count and invalid attachment cases | BIZ-08, BIZ-10, BIZ-11 ; Approved SOP and role matrix. |
| V2-TASK-028 — Review migrasi versi 4 dan strategi rehearsal / David | Map additive vs rebuild, staging/row mapping and unknown cost, backup/restore and version compatibility. **AC:** Reviewed migration order and rollback plan, no SQL execution. | Static DDL review 0001–0004, mapping fixture and acceptance plan | BIZ-18, BIZ-19, BIZ-20; source schema available ; Approval and copy rehearsal before migration. |

### V2-WP-012 — Kontrak checkout, alokasi, piutang dan keuangan

- Prompt ID: `V2-WPP-012`; fase primer `PH-02`; fase terkait PH-02; modul/menu: Kasir dan pembayaran, Keuangan, Membership.
- Existing: Checkout dan shift existing; model member/cash ledger proposed.
- Target perubahan / scope: Satu review batas transaksi uang/stok/member; subkontrak checkout dahulu. Pastikan approval pengelola per aturan dan snapshot uang; alokasi dan piutang terpisah; tidak ada atomicity dengan EDC/QRIS.
- PIC utama: David; reviewer: Rahmat. PIC asal tetap dicatat pada subtask; reviewer backend untuk kontrak/data, QA untuk UI dan release evidence.
- Prioritas: P0; readiness: **CONDITIONAL**; progres awal: Backlog.
- Requirement: BR-11, BR-12, BR-13, BR-14, BR-15, BR-16, BR-17, FR-025, FR-026, FR-027, FR-028, FR-030, FR-031, FR-032, FR-033, FR-034, FR-035, FR-036, FR-037, FR-038, FR-039, FR-040, FR-041, FR-056, FR-057, FR-058, FR-059, FR-060, FR-061, NFR-02; Feature: FEAT-CS-04, FEAT-CS-05, FEAT-CS-06, FEAT-CS-07, FEAT-CS-12, FEAT-FN-01, FEAT-FN-02, FEAT-FN-08, FEAT-MB-01, FEAT-MB-04, FEAT-MB-07, FEAT-MB-08; Gap: GAP-043, GAP-044, GAP-045, GAP-046, GAP-051, GAP-053, GAP-056, GAP-059, GAP-060, GAP-065, GAP-066, GAP-072.
- Dependensi paket: V2-WP-002, V2-WP-011.
- Estimasi: 10–14 jam total legacy (bukan estimasi kalender, revisi setelah spike).
- Syarat pembukaan: selesaikan dependensi paket yang relevan, review kontrak, dan keputusan bisnis pada subtask; DEFERRED memerlukan persetujuan scope. Untuk bagian provisional, hanya audit/fixture dengan izin; produksi tetap ditahan.
- Out of scope dan bukti: ketentuan bersama §4; tidak menambah fitur di luar subtask.
- Hasil minimum: seluruh subtask dalam scope yang disetujui memenuhi AC dan bukti di bawah; yang tidak dipilih tetap tercatat sebagai deferred dengan keputusan, bukan Done.

| Subtask / PIC asal | Scope dan acceptance criteria (legacy) | Pengujian minimum | Dependensi bisnis / syarat produksi |
| --- | --- | --- | --- |
| V2-TASK-023 — Review checkout v2 dan pemulihan pembayaran eksternal / Rahmat | Review versioned prepare/commit/paymentPlan, exact sums, persisted claim, owner lookup, cash change, external ambiguity; preserve v1. **AC:** State diagram, DTO contract and test fixtures; unresolved external SOP blocks enable. | Walk crash-before/after commit, duplicate and stale quote; review no bank API | BIZ-25; QRIS/split SOP, partial failure, scope ; Approved SOP and migration/contract before v2. |
| V2-TASK-024 — Review model alokasi dan piutang terpisah / David | Define member identity, terms, two ledgers, settlement and actual cash evidence, carry-over policy interface. **AC:** Separate ledger constraints and atomic checkout contract; pending policy explicit. | Review illustrative credit vs allocation, partial settlement and duplicate evidence | BIZ-12–16; no final limits or cycle ; Approved membership scope and rules. |
| V2-TASK-025 — Review cash ledger, supplier payment dan closing snapshot / David | Define actual cash vs noncash, supplier references, approval payload, expected/declared/variance, close-race; separate member if in scope. **AC:** Reviewed formula interface, no final formula, snapshot/ledger invariants. | Review sample settlement only illustrative, no negative sales | BIZ-09, BIZ-17; formula setoran and approval ; Approved SOP, closing format and scope. |

### V2-WP-013 — Kontrak RBAC, ownership dan approval

- Prompt ID: `V2-WPP-013`; fase primer `PH-02`; fase terkait PH-02; modul/menu: Pengaturan dan keamanan.
- Existing: Dua role existing, STOCK_CREW target belum disahkan.
- Target perubahan / scope: Izin dan role perlu gate terpisah sebelum migrasi akun. 
- PIC utama: David; reviewer: Rahmat. PIC asal tetap dicatat pada subtask; reviewer backend untuk kontrak/data, QA untuk UI dan release evidence.
- Prioritas: P0; readiness: **CONDITIONAL**; progres awal: Backlog.
- Requirement: BR-18, CT-02, FR-042, FR-043, FR-044, NFR-03; Feature: FEAT-SE-01, FEAT-SE-10; Gap: GAP-085, GAP-094.
- Dependensi paket: V2-WP-002, V2-WP-004.
- Estimasi: 3–4 jam total legacy (bukan estimasi kalender, revisi setelah spike).
- Syarat pembukaan: selesaikan dependensi paket yang relevan, review kontrak, dan keputusan bisnis pada subtask; DEFERRED memerlukan persetujuan scope. Untuk bagian provisional, hanya audit/fixture dengan izin; produksi tetap ditahan.
- Out of scope dan bukti: ketentuan bersama §4; tidak menambah fitur di luar subtask.
- Hasil minimum: seluruh subtask dalam scope yang disetujui memenuhi AC dan bukti di bawah; yang tidak dipilih tetap tercatat sebagai deferred dengan keputusan, bukan Done.

| Subtask / PIC asal | Scope dan acceptance criteria (legacy) | Pengujian minimum | Dependensi bisnis / syarat produksi |
| --- | --- | --- | --- |
| V2-TASK-026 — Review permission matrix, role migration dan approval / David | Review 92 candidate rules, approve or keep deny, migration user role CHECK, owner/approval state, service/online boundary. **AC:** Signed decision per operation; PENDING stays denied, no role enabled. | Walk direct API role/ownership negative cases; no DB change | BIZ-21, BIZ-24; DEC-001/019 ; Pengelola/tim approval before role migration. |

### V2-WP-014 — Kontrak dataset dan akses monitoring

- Prompt ID: `V2-WPP-014`; fase primer `PH-02`; fase terkait PH-02; modul/menu: Monitoring Online.
- Existing: Sheets demo tersedia; Looker produksi belum terverifikasi.
- Target perubahan / scope: Satu dataset dan pembatasan dua profil read-only; tidak membangun backend custom. 
- PIC utama: Rahmat; reviewer: David. PIC asal tetap dicatat pada subtask; reviewer backend untuk kontrak/data, QA untuk UI dan release evidence.
- Prioritas: P1; readiness: **CONDITIONAL**; progres awal: Backlog.
- Requirement: CT-03, CT-04, FR-047, FR-048, FR-070, FR-071, FR-072, FR-073, FR-074, FR-075, NFR-04, NFR-05; Feature: FEAT-ON-01, FEAT-ON-02, FEAT-ON-06, FEAT-RP-11; Gap: GAP-084, GAP-095, GAP-096, GAP-100.
- Dependensi paket: V2-WP-002, V2-WP-007.
- Estimasi: 3–4 jam total legacy (bukan estimasi kalender, revisi setelah spike).
- Syarat pembukaan: selesaikan dependensi paket yang relevan, review kontrak, dan keputusan bisnis pada subtask; DEFERRED memerlukan persetujuan scope. Untuk bagian provisional, hanya audit/fixture dengan izin; produksi tetap ditahan.
- Out of scope dan bukti: ketentuan bersama §4; tidak menambah fitur di luar subtask.
- Hasil minimum: seluruh subtask dalam scope yang disetujui memenuhi AC dan bukti di bawah; yang tidak dipilih tetap tercatat sebagai deferred dengan keputusan, bukan Done.

| Subtask / PIC asal | Scope dan acceptance criteria (legacy) | Pengujian minimum | Dependensi bisnis / syarat produksi |
| --- | --- | --- | --- |
| V2-TASK-027 — Review dataset, receiver/outbox dan akses dua profil / Rahmat | Define minimal payload version/namespace/hash/ack, retry/quarantine, separate ACL data sources and freshness; optional cloud explicitly disabled. **AC:** Reviewed dataset dictionary, access tests and failure states; no deployment. | Mock ack/namespace/oversize and quota design review | BIZ-21/22; approved dataset, quotas ; Approved dataset/access and rollout before live. |

### V2-WP-015 — Migrasi role dan guard backend

- Prompt ID: `V2-WPP-015`; fase primer `PH-02`; fase terkait PH-02; modul/menu: Pengaturan dan Keamanan, Pengaturan dan keamanan.
- Existing: Role ADMIN/CASHIER dan route guards tersedia.
- Target perubahan / scope: Satu migrasi akun dan enforcement backend, tidak terpisah per izin. Periksa role CHECK, ownership, session invalidation, deny by default dan negative tests. STOCK_CREW tidak diaktifkan sebelum BIZ-21/24.
- PIC utama: Rahmat; reviewer: David. PIC asal tetap dicatat pada subtask; reviewer backend untuk kontrak/data, QA untuk UI dan release evidence.
- Prioritas: P0; readiness: **BLOCKED**; progres awal: Backlog.
- Requirement: BR-18, CT-02, FR-042, FR-043, FR-044, NFR-03; Feature: FEAT-SE-01; Gap: GAP-085.
- Dependensi paket: V2-WP-011, V2-WP-013.
- Estimasi: 7–11 jam total legacy (bukan estimasi kalender, revisi setelah spike).
- Syarat pembukaan: selesaikan dependensi paket yang relevan, review kontrak, dan keputusan bisnis pada subtask; DEFERRED memerlukan persetujuan scope. Untuk bagian provisional, hanya audit/fixture dengan izin; produksi tetap ditahan.
- Out of scope dan bukti: ketentuan bersama §4; tidak menambah fitur di luar subtask.
- Hasil minimum: seluruh subtask dalam scope yang disetujui memenuhi AC dan bukti di bawah; yang tidak dipilih tetap tercatat sebagai deferred dengan keputusan, bukan Done.

| Subtask / PIC asal | Scope dan acceptance criteria (legacy) | Pengujian minimum | Dependensi bisnis / syarat produksi |
| --- | --- | --- | --- |
| V2-TASK-029 — Siapkan domain Akun dan hak akses / Rahmat | Review role/permission mapping and exact migration contract from rbac-contract; prepare negative test fixtures, no new grant or migration. Open issues are explicit. **AC:** Matrix approved or pending denial recorded; all routes/object scope mapped; migration input approved. | Unit/integration: validasi input, role, replay, fixture dan kasus gagal Tidak sah → 401/403 tanpa mutasi; path berbahaya/cadangan rusak → tolak; compare DB/result. | BIZ-21; BIZ-21,24; scope dan kontrak terkait wajib direview. ; Approved scope/contract, data migration and domain tests; no enable before feature acceptance. |
| V2-TASK-031 — Migrasi role dan backend guard STOCK_CREW / Rahmat | After approval create additive/rebuild role migration on copy; backend enum/guards and tests; no frontend navigation yet. **AC:** Existing IDs/history preserved; only approved grants; pending denied; old sessions revoked/rechecked. | Migrate v4 copy, test direct HTTP wrong role, ownership, active/revoke | BIZ-21, BIZ-24; DEC reconciliation and explicit per-operation grant ; Approved matrix and migration tested. |

### V2-WP-016 — Navigasi role, akun dan workspace Kru Stok

- Prompt ID: `V2-WPP-016`; fase primer `PH-02`; fase terkait PH-02; modul/menu: Pengaturan dan Keamanan.
- Existing: Navigasi dan login existing; Kru Stok belum terbukti.
- Target perubahan / scope: Satu shell role-specific dan pengaturan akun, bukan redesign total. Tambahan subtask: shell 8/5/4, rute dan state berdasarkan izin backend, menu Kru Stok Dashboard/Barang/Penerimaan/Inventaris; reuse komponen, bukan membuka izin baru. Buktikan direct-call deny bersama Rahmat.
- PIC utama: Syafroni; reviewer: Naazmi. PIC asal tetap dicatat pada subtask; reviewer backend untuk kontrak/data, QA untuk UI dan release evidence.
- Prioritas: P0; readiness: **BLOCKED**; progres awal: Backlog.
- Requirement: BR-18, FR-042, FR-043, FR-044; Feature: FEAT-SE-01; Gap: GAP-085.
- Dependensi paket: V2-WP-015.
- Estimasi: 2–4 jam total legacy (bukan estimasi kalender, revisi setelah spike).
- Syarat pembukaan: selesaikan dependensi paket yang relevan, review kontrak, dan keputusan bisnis pada subtask; DEFERRED memerlukan persetujuan scope. Untuk bagian provisional, hanya audit/fixture dengan izin; produksi tetap ditahan.
- Out of scope dan bukti: ketentuan bersama §4; tidak menambah fitur di luar subtask.
- Hasil minimum: seluruh subtask dalam scope yang disetujui memenuhi AC dan bukti di bawah; yang tidak dipilih tetap tercatat sebagai deferred dengan keputusan, bukan Done.

| Subtask / PIC asal | Scope dan acceptance criteria (legacy) | Pengujian minimum | Dependensi bisnis / syarat produksi |
| --- | --- | --- | --- |
| V2-TASK-030 — Hubungkan dan uji Akun dan hak akses / Syafroni | Hubungkan navigasi 8/5/4 desktop dan guard UI sesuai matriks approved; backend guard harus sudah lulus. Jangan menjadikan menu sebagai authorization. Pertahankan PageId existing bila memungkinkan. **AC:** Role baru hanya setelah matriks izin disahkan; backend menolak akses langsung terlarang. | UI integration and direct API negative; Tidak sah → 401/403 tanpa mutasi; path berbahaya/cadangan rusak → tolak; compare UI with backend output. | BIZ-21; BIZ-21,24; scope dan kontrak terkait wajib direview. ; Feature AC and mandatory UAT; evidence from approved scope. |

### V2-WP-017 — Domain multi-satuan, barcode, paket dan varian

- Prompt ID: `V2-WPP-017`; fase primer `PH-03`; fase terkait PH-03, PH-04; modul/menu: Inventaris, Manajemen Barang.
- Existing: Produk, barcode dan ledger existing belum membuktikan multi-satuan target.
- Target perubahan / scope: Satu identitas jual dan konversi ledger, lintas PH-03/04. Gunakan migrasi additive/backfill, snapshot rasio, satuan dasar, harga per unit, bundle composition; uji rasio invalid, barcode collision dan histori tidak berubah.
- PIC utama: Rahmat; reviewer: David. PIC asal tetap dicatat pada subtask; reviewer backend untuk kontrak/data, QA untuk UI dan release evidence.
- Prioritas: P1; readiness: **BLOCKED**; progres awal: Backlog.
- Requirement: BR-01, BR-02, BR-03, FR-002, FR-003, FR-004, FR-005, FR-006, FR-007; Feature: FEAT-IV-02, FEAT-PD-04, FEAT-PD-05, FEAT-PD-06, FEAT-PD-07; Gap: GAP-011, GAP-012, GAP-013, GAP-014, GAP-033.
- Dependensi paket: V2-WP-011.
- Estimasi: 15–25 jam total legacy (bukan estimasi kalender, revisi setelah spike).
- Syarat pembukaan: selesaikan dependensi paket yang relevan, review kontrak, dan keputusan bisnis pada subtask; DEFERRED memerlukan persetujuan scope. Untuk bagian provisional, hanya audit/fixture dengan izin; produksi tetap ditahan.
- Out of scope dan bukti: ketentuan bersama §4; tidak menambah fitur di luar subtask.
- Hasil minimum: seluruh subtask dalam scope yang disetujui memenuhi AC dan bukti di bawah; yang tidak dipilih tetap tercatat sebagai deferred dengan keputusan, bukan Done.

| Subtask / PIC asal | Scope dan acceptance criteria (legacy) | Pengujian minimum | Dependensi bisnis / syarat produksi |
| --- | --- | --- | --- |
| V2-TASK-035 — Siapkan domain Satuan penjualan custom / Rahmat | Periksa simbol/tes aktual; jika target sudah ada, batasi pada bukti/regresi. Jika belum, setelah gate buat satu perubahan kontrak/domain/query yang diperlukan untuk: Simpan satuan dasar dan satuan jual opsional dengan rasio exact; jangan aktifkan rasio belum sah. Reuse existing, migrasi hanya di fixture setelah review; jangan membuat UI baru. E04 E05 E25; audit GAP-011 UNVERIFIED; Model dasar satu price_rp per produk dan barcode menunjuk produk; satuan, paket, varian dan konversi target tidak terbukti. Fondasi reusable bukan bukti fungsi target. **AC:** Produk tanpa satuan tambahan tetap dapat dijual. (bukti domain; belum acceptance UI). | Unit/integration: validasi input, role, replay, fixture dan kasus gagal Duplikat/rasio tidak sah ditolak; konflik harga minta refresh, draft dipertahankan; compare DB/result. | BIZ-01; BIZ-01–03; scope dan kontrak terkait wajib direview. ; Approved scope/contract, data migration and domain tests; no enable before feature acceptance. |
| V2-TASK-037 — Siapkan domain Harga per satuan / Rahmat | Periksa simbol/tes aktual; jika target sudah ada, batasi pada bukti/regresi. Jika belum, setelah gate buat satu perubahan kontrak/domain/query yang diperlukan untuk: Simpan harga per identitas satuan/varian dan barcode unik; scan mengembalikan harga snapshot benar. Reuse existing, migrasi hanya di fixture setelah review; jangan membuat UI baru. E04 E05 E25; audit GAP-012 UNVERIFIED; Model dasar satu price_rp per produk dan barcode menunjuk produk; satuan, paket, varian dan konversi target tidak terbukti. Fondasi reusable bukan bukti fungsi target. **AC:** Harga dan barcode satuan tampil konsisten pada transaksi sesuai aturan. (bukti domain; belum acceptance UI). | Unit/integration: validasi input, role, replay, fixture dan kasus gagal Duplikat/rasio tidak sah ditolak; konflik harga minta refresh, draft dipertahankan; compare DB/result. | BIZ-01; BIZ-02; BIZ-01–03; scope dan kontrak terkait wajib direview. ; Approved scope/contract, data migration and domain tests; no enable before feature acceptance. |
| V2-TASK-041 — Siapkan domain Varian penjualan / Rahmat | Periksa simbol/tes aktual; jika target sudah ada, batasi pada bukti/regresi. Jika belum, setelah gate buat satu perubahan kontrak/domain/query yang diperlukan untuk: Varian punya harga/identitas dan aturan dampak stok sendiri; jangan menyamakan dengan unit. Reuse existing, migrasi hanya di fixture setelah review; jangan membuat UI baru. E04 E05 E25; audit GAP-014 UNVERIFIED; Model dasar satu price_rp per produk dan barcode menunjuk produk; satuan, paket, varian dan konversi target tidak terbukti. Fondasi reusable bukan bukti fungsi target. **AC:** Varian terpilih menampilkan harga dan dampak persediaan sesuai aturan. (bukti domain; belum acceptance UI). | Unit/integration: validasi input, role, replay, fixture dan kasus gagal Duplikat/rasio tidak sah ditolak; konflik harga minta refresh, draft dipertahankan; compare DB/result. | BIZ-01; BIZ-03; BIZ-01–03; scope dan kontrak terkait wajib direview. ; Approved scope/contract, data migration and domain tests; no enable before feature acceptance. |
| V2-TASK-074 — Siapkan domain Konversi satuan / Rahmat | Periksa simbol/tes aktual; jika target sudah ada, batasi pada bukti/regresi. Jika belum, setelah gate buat satu perubahan kontrak/domain/query yang diperlukan untuk: Hitung qty dasar exact dari rasio versi; uji satuan tidak habis dibagi. Reuse existing, migrasi hanya di fixture setelah review; jangan membuat UI baru. E09 E10 E05; audit GAP-033 UNVERIFIED; Saldo dan koreksi dasar ada; konversi, sesi opname lengkap, batch/expiry belum dibuktikan. Fondasi reusable bukan bukti fungsi target. **AC:** Kuantitas stok dasar berkurang sesuai rasio dan pembulatan yang disahkan. (bukti domain; belum acceptance UI). | Unit/integration: validasi input, role, replay, fixture dan kasus gagal Selisih stale/invalid → review; batal draft tidak mengubah saldo; compare DB/result. | BIZ-01; BIZ-01–03,11; scope dan kontrak terkait wajib direview. ; Approved scope/contract, data migration and domain tests; no enable before feature acceptance. |
| V2-TASK-039 — Siapkan domain Produk paket / Rahmat | Periksa simbol/tes aktual; jika target sudah ada, batasi pada bukti/regresi. Jika belum, setelah gate buat satu perubahan kontrak/domain/query yang diperlukan untuk: Buat identitas paket dan komposisi versi; pilih komponen stok sesuai SOP, cegah siklus paket. Reuse existing, migrasi hanya di fixture setelah review; jangan membuat UI baru. E04 E05 E25; audit GAP-013 UNVERIFIED; Model dasar satu price_rp per produk dan barcode menunjuk produk; satuan, paket, varian dan konversi target tidak terbukti. Fondasi reusable bukan bukti fungsi target. **AC:** Kode paket unik dan komposisi yang disahkan menentukan mutasi stok. (bukti domain; belum acceptance UI). | Unit/integration: validasi input, role, replay, fixture dan kasus gagal Duplikat/rasio tidak sah ditolak; konflik harga minta refresh, draft dipertahankan; compare DB/result. | BIZ-01; BIZ-03; BIZ-01–03; scope dan kontrak terkait wajib direview. ; Approved scope/contract, data migration and domain tests; no enable before feature acceptance. |

### V2-WP-018 — Admin barang: satuan, barcode, paket dan varian

- Prompt ID: `V2-WPP-018`; fase primer `PH-03`; fase terkait PH-03, PH-04; modul/menu: Inventaris, Manajemen Barang.
- Existing: ProductsPage dan komponen katalog existing.
- Target perubahan / scope: Satu formulir barang dan konversi dengan kontrak domain yang sama. Satuan, harga, barcode, varian/paket dan preview konversi; tidak menghitung saldo otoritatif di UI.
- PIC utama: Syafroni; reviewer: Naazmi. PIC asal tetap dicatat pada subtask; reviewer backend untuk kontrak/data, QA untuk UI dan release evidence.
- Prioritas: P1; readiness: **BLOCKED**; progres awal: Backlog.
- Requirement: BR-01, BR-02, BR-03, FR-002, FR-003, FR-004, FR-005, FR-006, FR-007; Feature: FEAT-IV-02, FEAT-PD-04, FEAT-PD-05, FEAT-PD-06, FEAT-PD-07; Gap: GAP-011, GAP-012, GAP-013, GAP-014, GAP-033.
- Dependensi paket: V2-WP-017.
- Estimasi: 10–20 jam total legacy (bukan estimasi kalender, revisi setelah spike).
- Syarat pembukaan: selesaikan dependensi paket yang relevan, review kontrak, dan keputusan bisnis pada subtask; DEFERRED memerlukan persetujuan scope. Untuk bagian provisional, hanya audit/fixture dengan izin; produksi tetap ditahan.
- Out of scope dan bukti: ketentuan bersama §4; tidak menambah fitur di luar subtask.
- Hasil minimum: seluruh subtask dalam scope yang disetujui memenuhi AC dan bukti di bawah; yang tidak dipilih tetap tercatat sebagai deferred dengan keputusan, bukan Done.

| Subtask / PIC asal | Scope dan acceptance criteria (legacy) | Pengujian minimum | Dependensi bisnis / syarat produksi |
| --- | --- | --- | --- |
| V2-TASK-036 — Hubungkan dan uji Satuan penjualan custom / Syafroni | Hubungkan satu alur UI/read model ke kontrak terreview (atau verifikasi UI existing); gunakan komponen existing, error/loading/empty dan izin. Simpan satuan dasar dan satuan jual opsional dengan rasio exact; jangan aktifkan rasio belum sah. Jangan mengubah domain contract atau membuat role grant. **AC:** Produk tanpa satuan tambahan tetap dapat dijual. | UI integration and direct API negative; Duplikat/rasio tidak sah ditolak; konflik harga minta refresh, draft dipertahankan; compare UI with backend output. | BIZ-01; BIZ-01–03; scope dan kontrak terkait wajib direview. ; Feature AC and mandatory UAT; evidence from approved scope. |
| V2-TASK-038 — Hubungkan dan uji Harga per satuan / Syafroni | Hubungkan satu alur UI/read model ke kontrak terreview (atau verifikasi UI existing); gunakan komponen existing, error/loading/empty dan izin. Simpan harga per identitas satuan/varian dan barcode unik; scan mengembalikan harga snapshot benar. Jangan mengubah domain contract atau membuat role grant. **AC:** Harga dan barcode satuan tampil konsisten pada transaksi sesuai aturan. | UI integration and direct API negative; Duplikat/rasio tidak sah ditolak; konflik harga minta refresh, draft dipertahankan; compare UI with backend output. | BIZ-01; BIZ-02; BIZ-01–03; scope dan kontrak terkait wajib direview. ; Feature AC and mandatory UAT; evidence from approved scope. |
| V2-TASK-040 — Hubungkan dan uji Produk paket / Syafroni | Hubungkan satu alur UI/read model ke kontrak terreview (atau verifikasi UI existing); gunakan komponen existing, error/loading/empty dan izin. Buat identitas paket dan komposisi versi; pilih komponen stok sesuai SOP, cegah siklus paket. Jangan mengubah domain contract atau membuat role grant. **AC:** Kode paket unik dan komposisi yang disahkan menentukan mutasi stok. | UI integration and direct API negative; Duplikat/rasio tidak sah ditolak; konflik harga minta refresh, draft dipertahankan; compare UI with backend output. | BIZ-01; BIZ-03; BIZ-01–03; scope dan kontrak terkait wajib direview. ; Feature AC and mandatory UAT; evidence from approved scope. |
| V2-TASK-042 — Hubungkan dan uji Varian penjualan / Syafroni | Hubungkan satu alur UI/read model ke kontrak terreview (atau verifikasi UI existing); gunakan komponen existing, error/loading/empty dan izin. Varian punya harga/identitas dan aturan dampak stok sendiri; jangan menyamakan dengan unit. Jangan mengubah domain contract atau membuat role grant. **AC:** Varian terpilih menampilkan harga dan dampak persediaan sesuai aturan. | UI integration and direct API negative; Duplikat/rasio tidak sah ditolak; konflik harga minta refresh, draft dipertahankan; compare UI with backend output. | BIZ-01; BIZ-03; BIZ-01–03; scope dan kontrak terkait wajib direview. ; Feature AC and mandatory UAT; evidence from approved scope. |
| V2-TASK-075 — Hubungkan dan uji Konversi satuan / Syafroni | Hubungkan satu alur UI/read model ke kontrak terreview (atau verifikasi UI existing); gunakan komponen existing, error/loading/empty dan izin. Hitung qty dasar exact dari rasio versi; uji satuan tidak habis dibagi. Jangan mengubah domain contract atau membuat role grant. **AC:** Kuantitas stok dasar berkurang sesuai rasio dan pembulatan yang disahkan. | UI integration and direct API negative; Selisih stale/invalid → review; batal draft tidak mengubah saldo; compare UI with backend output. | BIZ-01; BIZ-01–03,11; scope dan kontrak terkait wajib direview. ; Feature AC and mandatory UAT; evidence from approved scope. |

### V2-WP-019 — Domain HPP, pajak, harga, approval dan diskon

- Prompt ID: `V2-WPP-019`; fase primer `PH-03`; fase terkait PH-03; modul/menu: Manajemen Barang.
- Existing: Harga jual integer dan audit harga existing; formula target pending.
- Target perubahan / scope: Satu pipeline cost/price/discount dengan snapshot dan approval. HPP/PPN/margin/markup/pembulatan disahkan dahulu; approval tidak otomatis; uji harga lama historis, diskon nominal/persen dan batas negatif.
- PIC utama: Rahmat; reviewer: David. PIC asal tetap dicatat pada subtask; reviewer backend untuk kontrak/data, QA untuk UI dan release evidence.
- Prioritas: P1; readiness: **BLOCKED**; progres awal: Backlog.
- Requirement: BR-04, BR-05, BR-06, BR-07, FR-008, FR-009, FR-010, FR-011, FR-012; Feature: FEAT-PD-08, FEAT-PD-09, FEAT-PD-10, FEAT-PD-11, FEAT-PD-12; Gap: GAP-015, GAP-016, GAP-017, GAP-018, GAP-019.
- Dependensi paket: V2-WP-011, V2-WP-023.
- Estimasi: 15–25 jam total legacy (bukan estimasi kalender, revisi setelah spike).
- Syarat pembukaan: selesaikan dependensi paket yang relevan, review kontrak, dan keputusan bisnis pada subtask; DEFERRED memerlukan persetujuan scope. Untuk bagian provisional, hanya audit/fixture dengan izin; produksi tetap ditahan.
- Out of scope dan bukti: ketentuan bersama §4; tidak menambah fitur di luar subtask.
- Hasil minimum: seluruh subtask dalam scope yang disetujui memenuhi AC dan bukti di bawah; yang tidak dipilih tetap tercatat sebagai deferred dengan keputusan, bukan Done.

| Subtask / PIC asal | Scope dan acceptance criteria (legacy) | Pengujian minimum | Dependensi bisnis / syarat produksi |
| --- | --- | --- | --- |
| V2-TASK-043 — Siapkan domain Margin dan markup / Rahmat | Periksa simbol/tes aktual; jika target sudah ada, batasi pada bukti/regresi. Jika belum, setelah gate buat satu perubahan kontrak/domain/query yang diperlukan untuk: Simulasi markup vs margin dengan denominator positif; hasil preview tidak menyimpan harga. Reuse existing, migrasi hanya di fixture setelah review; jangan membuat UI baru. E03 E04 E05; audit GAP-015 UNVERIFIED; Harga jual dasar ada; formula biaya, pajak, rekomendasi, workflow approval dan diskon produksi belum dibuktikan. **AC:** Markup terhadap biaya dibedakan dari margin terhadap harga jual. (bukti domain; belum acceptance UI). | Unit/integration: validasi input, role, replay, fixture dan kasus gagal Duplikat/rasio tidak sah ditolak; konflik harga minta refresh, draft dipertahankan; compare DB/result. | BIZ-04; BIZ-05; BIZ-06; BIZ-04–07; scope dan kontrak terkait wajib direview. ; Approved scope/contract, data migration and domain tests; no enable before feature acceptance. |
| V2-TASK-045 — Siapkan domain Perlakuan pajak / Rahmat | Periksa simbol/tes aktual; jika target sudah ada, batasi pada bukti/regresi. Jika belum, setelah gate buat satu perubahan kontrak/domain/query yang diperlukan untuk: Pilih perlakuan pajak tervalidasi, versi dan tanggal efektif; tidak hardcode 11%. Reuse existing, migrasi hanya di fixture setelah review; jangan membuat UI baru. E03 E04 E05; audit GAP-016 UNVERIFIED; Harga jual dasar ada; formula biaya, pajak, rekomendasi, workflow approval dan diskon produksi belum dibuktikan. **AC:** Tidak menggunakan tarif ilustratif sebagai default produksi; parameter tervalidasi. (bukti domain; belum acceptance UI). | Unit/integration: validasi input, role, replay, fixture dan kasus gagal Duplikat/rasio tidak sah ditolak; konflik harga minta refresh, draft dipertahankan; compare DB/result. | BIZ-04; BIZ-05; BIZ-06; BIZ-04–07; scope dan kontrak terkait wajib direview. ; Approved scope/contract, data migration and domain tests; no enable before feature acceptance. |
| V2-TASK-047 — Siapkan domain Rekomendasi harga jual / Rahmat | Periksa simbol/tes aktual; jika target sudah ada, batasi pada bukti/regresi. Jika belum, setelah gate buat satu perubahan kontrak/domain/query yang diperlukan untuk: Saran harga dari basis biaya/parameter disahkan; simpan hanya proposal, bukan harga efektif. Reuse existing, migrasi hanya di fixture setelah review; jangan membuat UI baru. E03 E04 E05; audit GAP-017 UNVERIFIED; Harga jual dasar ada; formula biaya, pajak, rekomendasi, workflow approval dan diskon produksi belum dibuktikan. **AC:** Simulasi tidak mengubah harga sebelum disetujui. (bukti domain; belum acceptance UI). | Unit/integration: validasi input, role, replay, fixture dan kasus gagal Duplikat/rasio tidak sah ditolak; konflik harga minta refresh, draft dipertahankan; compare DB/result. | BIZ-04; BIZ-05; BIZ-06; BIZ-04–07; scope dan kontrak terkait wajib direview. ; Approved scope/contract, data migration and domain tests; no enable before feature acceptance. |
| V2-TASK-049 — Siapkan domain Persetujuan perubahan harga / Rahmat | Periksa simbol/tes aktual; jika target sudah ada, batasi pada bukti/regresi. Jika belum, setelah gate buat satu perubahan kontrak/domain/query yang diperlukan untuk: Admin review harga usulan, catat before/after/reason/actor; update berikutnya bukan histori. Reuse existing, migrasi hanya di fixture setelah review; jangan membuat UI baru. E03 E04 E05; audit GAP-018 UNVERIFIED; Harga jual dasar ada; formula biaya, pajak, rekomendasi, workflow approval dan diskon produksi belum dibuktikan. **AC:** Perubahan harga melalui tindakan berizin; histori penjualan tidak berubah. (bukti domain; belum acceptance UI). | Unit/integration: validasi input, role, replay, fixture dan kasus gagal Duplikat/rasio tidak sah ditolak; konflik harga minta refresh, draft dipertahankan; compare DB/result. | BIZ-04; BIZ-05; BIZ-04–07; scope dan kontrak terkait wajib direview. ; Approved scope/contract, data migration and domain tests; no enable before feature acceptance. |
| V2-TASK-051 — Siapkan domain Diskon nominal dan persentase / Rahmat | Periksa simbol/tes aktual; jika target sudah ada, batasi pada bukti/regresi. Jika belum, setelah gate buat satu perubahan kontrak/domain/query yang diperlukan untuk: Simpan aturan nominal/persen dan batas, penumpukan serta izin; tolak total negatif. Reuse existing, migrasi hanya di fixture setelah review; jangan membuat UI baru. E03 E04 E05; audit GAP-019 UNVERIFIED; Harga jual dasar ada; formula biaya, pajak, rekomendasi, workflow approval dan diskon produksi belum dibuktikan. **AC:** Jenis dan batas diskon yang sah ditolak bila melampaui izin. (bukti domain; belum acceptance UI). | Unit/integration: validasi input, role, replay, fixture dan kasus gagal Duplikat/rasio tidak sah ditolak; konflik harga minta refresh, draft dipertahankan; compare DB/result. | BIZ-04; BIZ-07; BIZ-04–07; scope dan kontrak terkait wajib direview. ; Approved scope/contract, data migration and domain tests; no enable before feature acceptance. |

### V2-WP-020 — Admin harga, rekomendasi dan diskon

- Prompt ID: `V2-WPP-020`; fase primer `PH-03`; fase terkait PH-03; modul/menu: Manajemen Barang.
- Existing: Form harga barang existing.
- Target perubahan / scope: Satu workflow harga barang dan review perubahan. Tampilkan sumber cost dan status approval; jangan mengubah harga otomatis; uji invalid, konflik versi, batal, permission.
- PIC utama: Syafroni; reviewer: Naazmi. PIC asal tetap dicatat pada subtask; reviewer backend untuk kontrak/data, QA untuk UI dan release evidence.
- Prioritas: P1; readiness: **BLOCKED**; progres awal: Backlog.
- Requirement: BR-04, BR-05, BR-06, BR-07, FR-008, FR-009, FR-010, FR-011, FR-012; Feature: FEAT-PD-08, FEAT-PD-09, FEAT-PD-10, FEAT-PD-11, FEAT-PD-12; Gap: GAP-015, GAP-016, GAP-017, GAP-018, GAP-019.
- Dependensi paket: V2-WP-019.
- Estimasi: 10–20 jam total legacy (bukan estimasi kalender, revisi setelah spike).
- Syarat pembukaan: selesaikan dependensi paket yang relevan, review kontrak, dan keputusan bisnis pada subtask; DEFERRED memerlukan persetujuan scope. Untuk bagian provisional, hanya audit/fixture dengan izin; produksi tetap ditahan.
- Out of scope dan bukti: ketentuan bersama §4; tidak menambah fitur di luar subtask.
- Hasil minimum: seluruh subtask dalam scope yang disetujui memenuhi AC dan bukti di bawah; yang tidak dipilih tetap tercatat sebagai deferred dengan keputusan, bukan Done.

| Subtask / PIC asal | Scope dan acceptance criteria (legacy) | Pengujian minimum | Dependensi bisnis / syarat produksi |
| --- | --- | --- | --- |
| V2-TASK-044 — Hubungkan dan uji Margin dan markup / Syafroni | Hubungkan satu alur UI/read model ke kontrak terreview (atau verifikasi UI existing); gunakan komponen existing, error/loading/empty dan izin. Simulasi markup vs margin dengan denominator positif; hasil preview tidak menyimpan harga. Jangan mengubah domain contract atau membuat role grant. **AC:** Markup terhadap biaya dibedakan dari margin terhadap harga jual. | UI integration and direct API negative; Duplikat/rasio tidak sah ditolak; konflik harga minta refresh, draft dipertahankan; compare UI with backend output. | BIZ-04; BIZ-05; BIZ-06; BIZ-04–07; scope dan kontrak terkait wajib direview. ; Feature AC and mandatory UAT; evidence from approved scope. |
| V2-TASK-046 — Hubungkan dan uji Perlakuan pajak / Syafroni | Hubungkan satu alur UI/read model ke kontrak terreview (atau verifikasi UI existing); gunakan komponen existing, error/loading/empty dan izin. Pilih perlakuan pajak tervalidasi, versi dan tanggal efektif; tidak hardcode 11%. Jangan mengubah domain contract atau membuat role grant. **AC:** Tidak menggunakan tarif ilustratif sebagai default produksi; parameter tervalidasi. | UI integration and direct API negative; Duplikat/rasio tidak sah ditolak; konflik harga minta refresh, draft dipertahankan; compare UI with backend output. | BIZ-04; BIZ-05; BIZ-06; BIZ-04–07; scope dan kontrak terkait wajib direview. ; Feature AC and mandatory UAT; evidence from approved scope. |
| V2-TASK-048 — Hubungkan dan uji Rekomendasi harga jual / Syafroni | Hubungkan satu alur UI/read model ke kontrak terreview (atau verifikasi UI existing); gunakan komponen existing, error/loading/empty dan izin. Saran harga dari basis biaya/parameter disahkan; simpan hanya proposal, bukan harga efektif. Jangan mengubah domain contract atau membuat role grant. **AC:** Simulasi tidak mengubah harga sebelum disetujui. | UI integration and direct API negative; Duplikat/rasio tidak sah ditolak; konflik harga minta refresh, draft dipertahankan; compare UI with backend output. | BIZ-04; BIZ-05; BIZ-06; BIZ-04–07; scope dan kontrak terkait wajib direview. ; Feature AC and mandatory UAT; evidence from approved scope. |
| V2-TASK-050 — Hubungkan dan uji Persetujuan perubahan harga / Syafroni | Hubungkan satu alur UI/read model ke kontrak terreview (atau verifikasi UI existing); gunakan komponen existing, error/loading/empty dan izin. Admin review harga usulan, catat before/after/reason/actor; update berikutnya bukan histori. Jangan mengubah domain contract atau membuat role grant. **AC:** Perubahan harga melalui tindakan berizin; histori penjualan tidak berubah. | UI integration and direct API negative; Duplikat/rasio tidak sah ditolak; konflik harga minta refresh, draft dipertahankan; compare UI with backend output. | BIZ-04; BIZ-05; BIZ-04–07; scope dan kontrak terkait wajib direview. ; Feature AC and mandatory UAT; evidence from approved scope. |
| V2-TASK-052 — Hubungkan dan uji Diskon nominal dan persentase / Syafroni | Hubungkan satu alur UI/read model ke kontrak terreview (atau verifikasi UI existing); gunakan komponen existing, error/loading/empty dan izin. Simpan aturan nominal/persen dan batas, penumpukan serta izin; tolak total negatif. Jangan mengubah domain contract atau membuat role grant. **AC:** Jenis dan batas diskon yang sah ditolak bila melampaui izin. | UI integration and direct API negative; Duplikat/rasio tidak sah ditolak; konflik harga minta refresh, draft dipertahankan; compare UI with backend output. | BIZ-04; BIZ-07; BIZ-04–07; scope dan kontrak terkait wajib direview. ; Feature AC and mandatory UAT; evidence from approved scope. |

### V2-WP-021 — Supplier: penawaran dan histori harga backend

- Prompt ID: `V2-WPP-021`; fase primer `PH-03`; fase terkait PH-03, PH-04; modul/menu: Supplier dan Penerimaan.
- Existing: Supplier dan relasi existing; histori harga beli target belum terbukti.
- Target perubahan / scope: Relasi supplier, quotation dan price history berbagi sumber. Bandingkan unit yang setara; penawaran bukan HPP aktual; histori penerimaan tidak ditimpa.
- PIC utama: Rahmat; reviewer: David. PIC asal tetap dicatat pada subtask; reviewer backend untuk kontrak/data, QA untuk UI dan release evidence.
- Prioritas: P1; readiness: **BLOCKED**; progres awal: Backlog.
- Requirement: BR-04, FR-015, FR-054; Feature: FEAT-SP-03, FEAT-SP-04; Gap: GAP-022, GAP-023.
- Dependensi paket: V2-WP-008, V2-WP-011, V2-WP-017, V2-WP-023.
- Estimasi: 6–10 jam total legacy (bukan estimasi kalender, revisi setelah spike).
- Syarat pembukaan: selesaikan dependensi paket yang relevan, review kontrak, dan keputusan bisnis pada subtask; DEFERRED memerlukan persetujuan scope. Untuk bagian provisional, hanya audit/fixture dengan izin; produksi tetap ditahan.
- Out of scope dan bukti: ketentuan bersama §4; tidak menambah fitur di luar subtask.
- Hasil minimum: seluruh subtask dalam scope yang disetujui memenuhi AC dan bukti di bawah; yang tidak dipilih tetap tercatat sebagai deferred dengan keputusan, bukan Done.

| Subtask / PIC asal | Scope dan acceptance criteria (legacy) | Pengujian minimum | Dependensi bisnis / syarat produksi |
| --- | --- | --- | --- |
| V2-TASK-055 — Siapkan domain Perbandingan penawaran supplier / Rahmat | Periksa simbol/tes aktual; jika target sudah ada, batasi pada bukti/regresi. Jika belum, setelah gate buat satu perubahan kontrak/domain/query yang diperlukan untuk: Bandingkan penawaran dengan basis satuan dan tanggal setara; tidak mengubah HPP. Reuse existing, migrasi hanya di fixture setelah review; jangan membuat UI baru. E07 E08; audit GAP-023 UNVERIFIED; Penerimaan menyimpan receipt_items dengan product_id dan quantity; harga beli tidak ada pada INSERT yang diperiksa. Fondasi reusable bukan bukti fungsi target. **AC:** Harga penawaran dibedakan dari HPP aktual dan tanggal penawaran ditampilkan. (bukti domain; belum acceptance UI). | Unit/integration: validasi input, role, replay, fixture dan kasus gagal Selisih jumlah/faktur → tahan draft; retry identik tidak menggandakan stok; compare DB/result. | BIZ-04; BIZ-04–06,08; scope dan kontrak terkait wajib direview. ; Approved scope/contract, data migration and domain tests; no enable before feature acceptance. |
| V2-TASK-057 — Siapkan domain Riwayat harga beli / Rahmat | Periksa simbol/tes aktual; jika target sudah ada, batasi pada bukti/regresi. Jika belum, setelah gate buat satu perubahan kontrak/domain/query yang diperlukan untuk: Ambil snapshot biaya per receipt item; filter supplier/produk/satuan/waktu; jangan tebak biaya lama. Reuse existing, migrasi hanya di fixture setelah review; jangan membuat UI baru. E07 E08; audit GAP-022 UNVERIFIED; Penerimaan menyimpan receipt_items dengan product_id dan quantity; harga beli tidak ada pada INSERT yang diperiksa. Fondasi reusable bukan bukti fungsi target. **AC:** Harga beli per item dapat ditelusuri ke pemasok dan waktu. (bukti domain; belum acceptance UI). | Unit/integration: validasi input, role, replay, fixture dan kasus gagal Selisih jumlah/faktur → tahan draft; retry identik tidak menggandakan stok; compare DB/result. | BIZ-04; BIZ-04–06,08; scope dan kontrak terkait wajib direview. ; Approved scope/contract, data migration and domain tests; no enable before feature acceptance. |

### V2-WP-022 — Admin supplier: penawaran, histori dan notifikasi harga

- Prompt ID: `V2-WPP-022`; fase primer `PH-03`; fase terkait PH-03, PH-04, PH-08; modul/menu: Dashboard, Supplier dan Penerimaan.
- Existing: Master supplier existing; target penawaran/histori baru.
- Target perubahan / scope: Satu alur supplier/produk, notifikasi dashboard menggunakan query sama. 
- PIC utama: Syafroni; reviewer: Naazmi. PIC asal tetap dicatat pada subtask; reviewer backend untuk kontrak/data, QA untuk UI dan release evidence.
- Prioritas: P1; readiness: **BLOCKED**; progres awal: Backlog.
- Requirement: BR-04, FR-009, FR-010, FR-015, FR-054; Feature: FEAT-DB-04, FEAT-SP-03, FEAT-SP-04; Gap: GAP-004, GAP-022, GAP-023.
- Dependensi paket: V2-WP-011, V2-WP-021.
- Estimasi: 6–12 jam total legacy (bukan estimasi kalender, revisi setelah spike).
- Syarat pembukaan: selesaikan dependensi paket yang relevan, review kontrak, dan keputusan bisnis pada subtask; DEFERRED memerlukan persetujuan scope. Untuk bagian provisional, hanya audit/fixture dengan izin; produksi tetap ditahan.
- Out of scope dan bukti: ketentuan bersama §4; tidak menambah fitur di luar subtask.
- Hasil minimum: seluruh subtask dalam scope yang disetujui memenuhi AC dan bukti di bawah; yang tidak dipilih tetap tercatat sebagai deferred dengan keputusan, bukan Done.

| Subtask / PIC asal | Scope dan acceptance criteria (legacy) | Pengujian minimum | Dependensi bisnis / syarat produksi |
| --- | --- | --- | --- |
| V2-TASK-056 — Hubungkan dan uji Perbandingan penawaran supplier / Syafroni | Hubungkan satu alur UI/read model ke kontrak terreview (atau verifikasi UI existing); gunakan komponen existing, error/loading/empty dan izin. Bandingkan penawaran dengan basis satuan dan tanggal setara; tidak mengubah HPP. Jangan mengubah domain contract atau membuat role grant. **AC:** Harga penawaran dibedakan dari HPP aktual dan tanggal penawaran ditampilkan. | UI integration and direct API negative; Selisih jumlah/faktur → tahan draft; retry identik tidak menggandakan stok; compare UI with backend output. | BIZ-04; BIZ-04–06,08; scope dan kontrak terkait wajib direview. ; Feature AC and mandatory UAT; evidence from approved scope. |
| V2-TASK-058 — Hubungkan dan uji Riwayat harga beli / Syafroni | Hubungkan satu alur UI/read model ke kontrak terreview (atau verifikasi UI existing); gunakan komponen existing, error/loading/empty dan izin. Ambil snapshot biaya per receipt item; filter supplier/produk/satuan/waktu; jangan tebak biaya lama. Jangan mengubah domain contract atau membuat role grant. **AC:** Harga beli per item dapat ditelusuri ke pemasok dan waktu. | UI integration and direct API negative; Selisih jumlah/faktur → tahan draft; retry identik tidak menggandakan stok; compare UI with backend output. | BIZ-04; BIZ-04–06,08; scope dan kontrak terkait wajib direview. ; Feature AC and mandatory UAT; evidence from approved scope. |
| V2-TASK-148 — Validasi/selesaikan Notifikasi perubahan harga beli / Syafroni | Verifikasi fungsi yang ada dan tutup gap terukur setelah kontrak; Bandingkan harga beli baru dengan referensi sah supplier/produk/satuan; dedupe notifikasi; admin meninjau, tidak auto-update. E01 E02 E08; audit GAP-004 UNVERIFIED; Query penjualan/stok dasar tidak membuktikan HPP, notifikasi harga beli atau expiry.; gunakan fixture; jika implementasi sudah cukup, hanya tes/review. **AC:** Harga beli berubah memicu pengingat tanpa mengubah harga jual. | Uji kasus normal dan negatif: Tidak ada data → tampil kosong/0 sesuai definisi; data biaya belum valid → N/A, bukan laba nol; capture output/DB before-after or read-only query. | BIZ-04; BIZ-04–06, 08; batch/expiry; scope dan kontrak terkait wajib direview. ; Mandatory only if approved; AC, review and scope gate required. |

### V2-WP-023 — Domain penerimaan dan faktur pembelian

- Prompt ID: `V2-WPP-023`; fase primer `PH-04`; fase terkait PH-04; modul/menu: Supplier dan Penerimaan.
- Existing: Receiving service dan ledger existing, quantity dasar.
- Target perubahan / scope: Satu transaksi penerimaan dan dokumen faktur; approval terpisah dari commit bila SOP mewajibkan. Uji receipt key retry, rollback, supplier/qty/cost invalid, akses dan file attachment aman; faktur pajak bukan struk penjualan.
- PIC utama: Rahmat; reviewer: David. PIC asal tetap dicatat pada subtask; reviewer backend untuk kontrak/data, QA untuk UI dan release evidence.
- Prioritas: P0; readiness: **BLOCKED**; progres awal: Backlog.
- Requirement: BR-06, BR-08, BR-09, FR-014, FR-015, FR-017, FR-018, FR-023, FR-042, FR-055, NFR-02, NFR-03; Feature: FEAT-SP-05, FEAT-SP-06, FEAT-SP-08, FEAT-SP-09, FEAT-SP-10, FEAT-SP-11, FEAT-SP-12; Gap: GAP-024, GAP-025, GAP-027, GAP-028, GAP-029, GAP-030, GAP-031.
- Dependensi paket: V2-WP-008, V2-WP-011.
- Estimasi: 19–33 jam total legacy (bukan estimasi kalender, revisi setelah spike).
- Syarat pembukaan: selesaikan dependensi paket yang relevan, review kontrak, dan keputusan bisnis pada subtask; DEFERRED memerlukan persetujuan scope. Untuk bagian provisional, hanya audit/fixture dengan izin; produksi tetap ditahan.
- Out of scope dan bukti: ketentuan bersama §4; tidak menambah fitur di luar subtask.
- Hasil minimum: seluruh subtask dalam scope yang disetujui memenuhi AC dan bukti di bawah; yang tidak dipilih tetap tercatat sebagai deferred dengan keputusan, bukan Done.

| Subtask / PIC asal | Scope dan acceptance criteria (legacy) | Pengujian minimum | Dependensi bisnis / syarat produksi |
| --- | --- | --- | --- |
| V2-TASK-059 — Validasi/selesaikan Penerimaan melalui barcode / Rahmat | Verifikasi fungsi yang ada dan tutup gap terukur setelah kontrak; Scan barcode di draft penerimaan, tambahkan kuantitas yang benar tanpa commit. E07 E08 E13; audit GAP-024 UNVERIFIED; UI penerimaan dan service commit tersedia; kelengkapan scan dan riwayat target belum diuji. Fondasi reusable bukan bukti fungsi target.; gunakan fixture; jika implementasi sudah cukup, hanya tes/review. **AC:** Barcode menemukan barang yang benar tanpa commit sebelum konfirmasi. | Uji kasus normal dan negatif: Selisih jumlah/faktur → tahan draft; retry identik tidak menggandakan stok; capture output/DB before-after or read-only query. | BIZ-08 ; Mandatory only if approved; AC, review and scope gate required. |
| V2-TASK-060 — Siapkan domain Kuantitas dan harga pembelian / Rahmat | Periksa simbol/tes aktual; jika target sudah ada, batasi pada bukti/regresi. Jika belum, setelah gate buat satu perubahan kontrak/domain/query yang diperlukan untuk: Validasi kuantitas aktual dan harga beli satuan; biaya tidak disamakan harga jual. Reuse existing, migrasi hanya di fixture setelah review; jangan membuat UI baru. E07 E08; audit GAP-025 PARTIAL; Penerimaan menyimpan receipt_items dengan product_id dan quantity; harga beli tidak ada pada INSERT yang diperiksa. **AC:** Jumlah aktual dan harga tersimpan atomik dengan mutasi terkait. (bukti domain; belum acceptance UI). | Unit/integration: validasi input, role, replay, fixture dan kasus gagal Selisih jumlah/faktur → tahan draft; retry identik tidak menggandakan stok; compare DB/result. | BIZ-04; BIZ-08; BIZ-04–06,08; scope dan kontrak terkait wajib direview. ; Approved scope/contract, data migration and domain tests; no enable before feature acceptance. |
| V2-TASK-071 — Siapkan domain Persetujuan penerimaan / Rahmat | Periksa simbol/tes aktual; jika target sudah ada, batasi pada bukti/regresi. Jika belum, setelah gate buat satu perubahan kontrak/domain/query yang diperlukan untuk: Draft → diajukan → approval sah → commit; perubahan draft membatalkan persetujuan lama. Reuse existing, migrasi hanya di fixture setelah review; jangan membuat UI baru. E07 E08; audit GAP-031 UNVERIFIED; Penerimaan dasar belum membuktikan batch, expiry, faktur, lampiran dan persetujuan. **AC:** Konfirmasi UI tidak dianggap persetujuan SOP; hanya pihak berizin dapat commit. (bukti domain; belum acceptance UI). | Unit/integration: validasi input, role, replay, fixture dan kasus gagal Selisih jumlah/faktur → tahan draft; retry identik tidak menggandakan stok; compare DB/result. | BIZ-08; BIZ-21; BIZ-08,10,21; scope dan kontrak terkait wajib direview. ; Approved scope/contract, data migration and domain tests; no enable before feature acceptance. |
| V2-TASK-064 — Siapkan domain Faktur pembelian / Rahmat | Periksa simbol/tes aktual; jika target sudah ada, batasi pada bukti/regresi. Jika belum, setelah gate buat satu perubahan kontrak/domain/query yang diperlukan untuk: Simpan jenis dokumen PURCHASE_INVOICE dan rujukan penerimaan. Reuse existing, migrasi hanya di fixture setelah review; jangan membuat UI baru. E07 E08; audit GAP-027 UNVERIFIED; Penerimaan dasar belum membuktikan batch, expiry, faktur, lampiran dan persetujuan. **AC:** Metadata faktur pembelian terpisah dari faktur pajak. (bukti domain; belum acceptance UI). | Unit/integration: validasi input, role, replay, fixture dan kasus gagal Selisih jumlah/faktur → tahan draft; retry identik tidak menggandakan stok; compare DB/result. | BIZ-08; BIZ-10; BIZ-08,10,21; scope dan kontrak terkait wajib direview. ; Approved scope/contract, data migration and domain tests; no enable before feature acceptance. |
| V2-TASK-070 — Validasi/selesaikan Riwayat penerimaan / Rahmat | Verifikasi fungsi yang ada dan tutup gap terukur setelah kontrak; Riwayat mereferensikan penerimaan tersimpan dan pelaku. Riwayat mereferensikan penerimaan tersimpan dan pelaku. E07 E08 E13; audit GAP-030 PARTIAL; UI penerimaan dan service commit tersedia; kelengkapan scan dan riwayat target belum diuji.; gunakan fixture; jika implementasi sudah cukup, hanya tes/review. **AC:** Riwayat mereferensikan penerimaan tersimpan dan pelaku. | Uji kasus normal dan negatif: Selisih jumlah/faktur → tahan draft; retry identik tidak menggandakan stok; capture output/DB before-after or read-only query. | BIZ-08 ; Mandatory only if approved; AC, review and scope gate required. |
| V2-TASK-066 — Siapkan domain Faktur pajak / Rahmat | Periksa simbol/tes aktual; jika target sudah ada, batasi pada bukti/regresi. Jika belum, setelah gate buat satu perubahan kontrak/domain/query yang diperlukan untuk: Simpan jenis dokumen TAX_INVOICE secara terpisah dan terbatas izin. Reuse existing, migrasi hanya di fixture setelah review; jangan membuat UI baru. E07 E08; audit GAP-028 UNVERIFIED; Penerimaan dasar belum membuktikan batch, expiry, faktur, lampiran dan persetujuan. **AC:** Akses sesuai izin penerimaan, bukan menu kasir; perlakuan pajak tervalidasi. (bukti domain; belum acceptance UI). | Unit/integration: validasi input, role, replay, fixture dan kasus gagal Selisih jumlah/faktur → tahan draft; retry identik tidak menggandakan stok; compare DB/result. | BIZ-06; BIZ-08; BIZ-10; BIZ-08,10,21; scope dan kontrak terkait wajib direview. ; Approved scope/contract, data migration and domain tests; no enable before feature acceptance. |
| V2-TASK-068 — Siapkan domain Lampiran faktur / Rahmat | Periksa simbol/tes aktual; jika target sudah ada, batasi pada bukti/regresi. Jika belum, setelah gate buat satu perubahan kontrak/domain/query yang diperlukan untuk: Lampiran tervalidasi jenis/ukuran/hash, path privat dan retensi; tolak file eksekusi. Reuse existing, migrasi hanya di fixture setelah review; jangan membuat UI baru. E07 E08; audit GAP-029 UNVERIFIED; Penerimaan dasar belum membuktikan batch, expiry, faktur, lampiran dan persetujuan. **AC:** Foto/PDF valid dapat dibuka oleh pengguna berizin; file invalid ditolak. (bukti domain; belum acceptance UI). | Unit/integration: validasi input, role, replay, fixture dan kasus gagal Selisih jumlah/faktur → tahan draft; retry identik tidak menggandakan stok; compare DB/result. | BIZ-08; BIZ-10; BIZ-21; BIZ-08,10,21; scope dan kontrak terkait wajib direview. ; Approved scope/contract, data migration and domain tests; no enable before feature acceptance. |

### V2-WP-024 — Admin/Kru Stok: penerimaan dan faktur

- Prompt ID: `V2-WPP-024`; fase primer `PH-04`; fase terkait PH-04; modul/menu: Supplier dan Penerimaan.
- Existing: ReceivingPage existing.
- Target perubahan / scope: Satu alur scan penerimaan, histori, lampiran, approval sesuai role. Cek status draft/commit/approval dan error tanpa mutasi; gunakan guard backend; tidak melakukan approval di UI saja.
- PIC utama: Syafroni; reviewer: Naazmi. PIC asal tetap dicatat pada subtask; reviewer backend untuk kontrak/data, QA untuk UI dan release evidence.
- Prioritas: P1; readiness: **BLOCKED**; progres awal: Backlog.
- Requirement: BR-06, BR-08, BR-09, FR-014, FR-015, FR-017, FR-018, FR-042, NFR-02, NFR-03; Feature: FEAT-SP-06, FEAT-SP-08, FEAT-SP-09, FEAT-SP-10, FEAT-SP-12; Gap: GAP-025, GAP-027, GAP-028, GAP-029, GAP-031.
- Dependensi paket: V2-WP-023.
- Estimasi: 10–20 jam total legacy (bukan estimasi kalender, revisi setelah spike).
- Syarat pembukaan: selesaikan dependensi paket yang relevan, review kontrak, dan keputusan bisnis pada subtask; DEFERRED memerlukan persetujuan scope. Untuk bagian provisional, hanya audit/fixture dengan izin; produksi tetap ditahan.
- Out of scope dan bukti: ketentuan bersama §4; tidak menambah fitur di luar subtask.
- Hasil minimum: seluruh subtask dalam scope yang disetujui memenuhi AC dan bukti di bawah; yang tidak dipilih tetap tercatat sebagai deferred dengan keputusan, bukan Done.

| Subtask / PIC asal | Scope dan acceptance criteria (legacy) | Pengujian minimum | Dependensi bisnis / syarat produksi |
| --- | --- | --- | --- |
| V2-TASK-061 — Hubungkan dan uji Kuantitas dan harga pembelian / Syafroni | Hubungkan satu alur UI/read model ke kontrak terreview (atau verifikasi UI existing); gunakan komponen existing, error/loading/empty dan izin. Validasi kuantitas aktual dan harga beli satuan; biaya tidak disamakan harga jual. Jangan mengubah domain contract atau membuat role grant. **AC:** Jumlah aktual dan harga tersimpan atomik dengan mutasi terkait. | UI integration and direct API negative; Selisih jumlah/faktur → tahan draft; retry identik tidak menggandakan stok; compare UI with backend output. | BIZ-04; BIZ-08; BIZ-04–06,08; scope dan kontrak terkait wajib direview. ; Feature AC and mandatory UAT; evidence from approved scope. |
| V2-TASK-065 — Hubungkan dan uji Faktur pembelian / Syafroni | Hubungkan satu alur UI/read model ke kontrak terreview (atau verifikasi UI existing); gunakan komponen existing, error/loading/empty dan izin. Simpan jenis dokumen PURCHASE_INVOICE dan rujukan penerimaan. Jangan mengubah domain contract atau membuat role grant. **AC:** Metadata faktur pembelian terpisah dari faktur pajak. | UI integration and direct API negative; Selisih jumlah/faktur → tahan draft; retry identik tidak menggandakan stok; compare UI with backend output. | BIZ-08; BIZ-10; BIZ-08,10,21; scope dan kontrak terkait wajib direview. ; Feature AC and mandatory UAT; evidence from approved scope. |
| V2-TASK-067 — Hubungkan dan uji Faktur pajak / Syafroni | Hubungkan satu alur UI/read model ke kontrak terreview (atau verifikasi UI existing); gunakan komponen existing, error/loading/empty dan izin. Simpan jenis dokumen TAX_INVOICE secara terpisah dan terbatas izin. Jangan mengubah domain contract atau membuat role grant. **AC:** Akses sesuai izin penerimaan, bukan menu kasir; perlakuan pajak tervalidasi. | UI integration and direct API negative; Selisih jumlah/faktur → tahan draft; retry identik tidak menggandakan stok; compare UI with backend output. | BIZ-06; BIZ-08; BIZ-10; BIZ-08,10,21; scope dan kontrak terkait wajib direview. ; Feature AC and mandatory UAT; evidence from approved scope. |
| V2-TASK-069 — Hubungkan dan uji Lampiran faktur / Syafroni | Hubungkan satu alur UI/read model ke kontrak terreview (atau verifikasi UI existing); gunakan komponen existing, error/loading/empty dan izin. Lampiran tervalidasi jenis/ukuran/hash, path privat dan retensi; tolak file eksekusi. Jangan mengubah domain contract atau membuat role grant. **AC:** Foto/PDF valid dapat dibuka oleh pengguna berizin; file invalid ditolak. | UI integration and direct API negative; Selisih jumlah/faktur → tahan draft; retry identik tidak menggandakan stok; compare UI with backend output. | BIZ-08; BIZ-10; BIZ-21; BIZ-08,10,21; scope dan kontrak terkait wajib direview. ; Feature AC and mandatory UAT; evidence from approved scope. |
| V2-TASK-072 — Hubungkan dan uji Persetujuan penerimaan / Syafroni | Hubungkan satu alur UI/read model ke kontrak terreview (atau verifikasi UI existing); gunakan komponen existing, error/loading/empty dan izin. Draft → diajukan → approval sah → commit; perubahan draft membatalkan persetujuan lama. Jangan mengubah domain contract atau membuat role grant. **AC:** Konfirmasi UI tidak dianggap persetujuan SOP; hanya pihak berizin dapat commit. | UI integration and direct API negative; Selisih jumlah/faktur → tahan draft; retry identik tidak menggandakan stok; compare UI with backend output. | BIZ-08; BIZ-21; BIZ-08,10,21; scope dan kontrak terkait wajib direview. ; Feature AC and mandatory UAT; evidence from approved scope. |

### V2-WP-025 — Domain batch, expiry dan stock opname

- Prompt ID: `V2-WPP-025`; fase primer `PH-04`; fase terkait PH-04; modul/menu: Inventaris, Supplier dan Penerimaan.
- Existing: Ledger dan koreksi existing; batch dan opname belum terbukti.
- Target perubahan / scope: Dua subalur inventaris berbagi ledger, tetapi commit opname dan batch tetap transaksi terpisah. Subtask batch/expiry dapat dipisah PR dari opname. Hitung selisih dari snapshot, rescan, reason, audit; batch allocation sesuai SOP; tidak overwrite saldo.
- PIC utama: Rahmat; reviewer: David. PIC asal tetap dicatat pada subtask; reviewer backend untuk kontrak/data, QA untuk UI dan release evidence.
- Prioritas: P1; readiness: **BLOCKED**; progres awal: Backlog.
- Requirement: BR-08, BR-10, FR-016, FR-020, FR-021, FR-053; Feature: FEAT-IV-03, FEAT-IV-08, FEAT-SP-07; Gap: GAP-026, GAP-034, GAP-039.
- Dependensi paket: V2-WP-008, V2-WP-011, V2-WP-023.
- Estimasi: 9–15 jam total legacy (bukan estimasi kalender, revisi setelah spike).
- Syarat pembukaan: selesaikan dependensi paket yang relevan, review kontrak, dan keputusan bisnis pada subtask; DEFERRED memerlukan persetujuan scope. Untuk bagian provisional, hanya audit/fixture dengan izin; produksi tetap ditahan.
- Out of scope dan bukti: ketentuan bersama §4; tidak menambah fitur di luar subtask.
- Hasil minimum: seluruh subtask dalam scope yang disetujui memenuhi AC dan bukti di bawah; yang tidak dipilih tetap tercatat sebagai deferred dengan keputusan, bukan Done.

| Subtask / PIC asal | Scope dan acceptance criteria (legacy) | Pengujian minimum | Dependensi bisnis / syarat produksi |
| --- | --- | --- | --- |
| V2-TASK-062 — Siapkan domain Batch dan kedaluwarsa / Rahmat | Periksa simbol/tes aktual; jika target sudah ada, batasi pada bukti/regresi. Jika belum, setelah gate buat satu perubahan kontrak/domain/query yang diperlukan untuk: Catat lot dan tanggal kedaluwarsa; kebijakan alokasi batch menunggu SOP. Reuse existing, migrasi hanya di fixture setelah review; jangan membuat UI baru. E07 E08; audit GAP-026 UNVERIFIED; Penerimaan dasar belum membuktikan batch, expiry, faktur, lampiran dan persetujuan. **AC:** Tanggal dan identitas batch tersimpan sesuai SOP; barang tanpa batch ditangani sesuai aturan. (bukti domain; belum acceptance UI). | Unit/integration: validasi input, role, replay, fixture dan kasus gagal Selisih jumlah/faktur → tahan draft; retry identik tidak menggandakan stok; compare DB/result. | BIZ-04; BIZ-08; BIZ-08,10,21; scope dan kontrak terkait wajib direview. ; Approved scope/contract, data migration and domain tests; no enable before feature acceptance. |
| V2-TASK-076 — Siapkan domain Stock opname / Rahmat | Periksa simbol/tes aktual; jika target sudah ada, batasi pada bukti/regresi. Jika belum, setelah gate buat satu perubahan kontrak/domain/query yang diperlukan untuk: Buka sesi, simpan snapshot saldo dan hasil hitung fisik; scan tidak mengubah ledger. Reuse existing, migrasi hanya di fixture setelah review; jangan membuat UI baru. E09 E10 E05; audit GAP-034 UNVERIFIED; Saldo dan koreksi dasar ada; konversi, sesi opname lengkap, batch/expiry belum dibuktikan. Fondasi reusable bukan bukti fungsi target. **AC:** Sesi hitung dan hasil fisik tersimpan; selisih belum mengubah stok sebelum persetujuan. (bukti domain; belum acceptance UI). | Unit/integration: validasi input, role, replay, fixture dan kasus gagal Selisih stale/invalid → review; batal draft tidak mengubah saldo; compare DB/result. | BIZ-01; BIZ-11; BIZ-01–03,11; scope dan kontrak terkait wajib direview. ; Approved scope/contract, data migration and domain tests; no enable before feature acceptance. |
| V2-TASK-082 — Siapkan domain Pemantauan kedaluwarsa / Rahmat | Periksa simbol/tes aktual; jika target sudah ada, batasi pada bukti/regresi. Jika belum, setelah gate buat satu perubahan kontrak/domain/query yang diperlukan untuk: Query batch kedaluwarsa, ambang dan izin; tidak otomatis menghapus stok. Reuse existing, migrasi hanya di fixture setelah review; jangan membuat UI baru. E09 E10 E05; audit GAP-039 UNVERIFIED; Saldo dan koreksi dasar ada; konversi, sesi opname lengkap, batch/expiry belum dibuktikan. Fondasi reusable bukan bukti fungsi target. **AC:** Daftar batch dapat difilter berdasarkan tanggal yang disahkan. (bukti domain; belum acceptance UI). | Unit/integration: validasi input, role, replay, fixture dan kasus gagal Selisih stale/invalid → review; batal draft tidak mengubah saldo; compare DB/result. | BIZ-01; BIZ-04; BIZ-08; BIZ-01–03,11; scope dan kontrak terkait wajib direview. ; Approved scope/contract, data migration and domain tests; no enable before feature acceptance. |

### V2-WP-026 — Admin/Kru Stok: batch, opname dan peringatan expiry

- Prompt ID: `V2-WPP-026`; fase primer `PH-04`; fase terkait PH-04, PH-08; modul/menu: Dashboard, Inventaris, Supplier dan Penerimaan.
- Existing: Stock report dan adjustment existing.
- Target perubahan / scope: Satu workspace inventaris dan indikator dashboard memakai data domain sama. Tampilkan batch/expiry, hitung ulang, review selisih, persetujuan, audit, warning; jangan memperlakukan warning sebagai mutasi.
- PIC utama: Syafroni; reviewer: Naazmi. PIC asal tetap dicatat pada subtask; reviewer backend untuk kontrak/data, QA untuk UI dan release evidence.
- Prioritas: P1; readiness: **BLOCKED**; progres awal: Backlog.
- Requirement: BR-08, BR-10, FR-016, FR-020, FR-021, FR-053; Feature: FEAT-DB-06, FEAT-IV-03, FEAT-IV-08, FEAT-SP-07; Gap: GAP-006, GAP-026, GAP-034, GAP-039.
- Dependensi paket: V2-WP-011, V2-WP-025.
- Estimasi: 8–16 jam total legacy (bukan estimasi kalender, revisi setelah spike).
- Syarat pembukaan: selesaikan dependensi paket yang relevan, review kontrak, dan keputusan bisnis pada subtask; DEFERRED memerlukan persetujuan scope. Untuk bagian provisional, hanya audit/fixture dengan izin; produksi tetap ditahan.
- Out of scope dan bukti: ketentuan bersama §4; tidak menambah fitur di luar subtask.
- Hasil minimum: seluruh subtask dalam scope yang disetujui memenuhi AC dan bukti di bawah; yang tidak dipilih tetap tercatat sebagai deferred dengan keputusan, bukan Done.

| Subtask / PIC asal | Scope dan acceptance criteria (legacy) | Pengujian minimum | Dependensi bisnis / syarat produksi |
| --- | --- | --- | --- |
| V2-TASK-063 — Hubungkan dan uji Batch dan kedaluwarsa / Syafroni | Hubungkan satu alur UI/read model ke kontrak terreview (atau verifikasi UI existing); gunakan komponen existing, error/loading/empty dan izin. Catat lot dan tanggal kedaluwarsa; kebijakan alokasi batch menunggu SOP. Jangan mengubah domain contract atau membuat role grant. **AC:** Tanggal dan identitas batch tersimpan sesuai SOP; barang tanpa batch ditangani sesuai aturan. | UI integration and direct API negative; Selisih jumlah/faktur → tahan draft; retry identik tidak menggandakan stok; compare UI with backend output. | BIZ-04; BIZ-08; BIZ-08,10,21; scope dan kontrak terkait wajib direview. ; Feature AC and mandatory UAT; evidence from approved scope. |
| V2-TASK-077 — Hubungkan dan uji Stock opname / Syafroni | Hubungkan satu alur UI/read model ke kontrak terreview (atau verifikasi UI existing); gunakan komponen existing, error/loading/empty dan izin. Buka sesi, simpan snapshot saldo dan hasil hitung fisik; scan tidak mengubah ledger. Jangan mengubah domain contract atau membuat role grant. **AC:** Sesi hitung dan hasil fisik tersimpan; selisih belum mengubah stok sebelum persetujuan. | UI integration and direct API negative; Selisih stale/invalid → review; batal draft tidak mengubah saldo; compare UI with backend output. | BIZ-01; BIZ-11; BIZ-01–03,11; scope dan kontrak terkait wajib direview. ; Feature AC and mandatory UAT; evidence from approved scope. |
| V2-TASK-083 — Hubungkan dan uji Pemantauan kedaluwarsa / Syafroni | Hubungkan satu alur UI/read model ke kontrak terreview (atau verifikasi UI existing); gunakan komponen existing, error/loading/empty dan izin. Query batch kedaluwarsa, ambang dan izin; tidak otomatis menghapus stok. Jangan mengubah domain contract atau membuat role grant. **AC:** Daftar batch dapat difilter berdasarkan tanggal yang disahkan. | UI integration and direct API negative; Selisih stale/invalid → review; batal draft tidak mengubah saldo; compare UI with backend output. | BIZ-01; BIZ-04; BIZ-08; BIZ-01–03,11; scope dan kontrak terkait wajib direview. ; Feature AC and mandatory UAT; evidence from approved scope. |
| V2-TASK-150 — Validasi/selesaikan Peringatan kedaluwarsa / Syafroni | Verifikasi fungsi yang ada dan tutup gap terukur setelah kontrak; Pilih batch dan ambang hari yang disahkan; kelompokkan expired/near-expiry, tanpa mutasi otomatis. E01 E02 E08; audit GAP-006 UNVERIFIED; Query penjualan/stok dasar tidak membuktikan HPP, notifikasi harga beli atau expiry.; gunakan fixture; jika implementasi sudah cukup, hanya tes/review. **AC:** Batch mendekati tanggal kedaluwarsa muncul menurut ambang tervalidasi. | Uji kasus normal dan negatif: Tidak ada data → tampil kosong/0 sesuai definisi; data biaya belum valid → N/A, bukan laba nol; capture output/DB before-after or read-only query. | BIZ-04; BIZ-08; BIZ-04–06, 08; batch/expiry; scope dan kontrak terkait wajib direview. ; Mandatory only if approved; AC, review and scope gate required. |

### V2-WP-027 — Checkout backend: satuan, diskon, EDC dan split

- Prompt ID: `V2-WPP-027`; fase primer `PH-05`; fase terkait PH-05; modul/menu: Kasir dan Pembayaran.
- Existing: prepare/commit, retry, CASH/QRIS_MANUAL existing.
- Target perubahan / scope: Satu invariant total/payment/stock pada checkout; subalur metode pembayaran direview terpisah. Uji jumlah tender tepat, cash change hanya cash, split cash+QRIS, EDC eksternal, ambiguous external success/local failure, idempotency, rollback dan snapshot harga.
- PIC utama: Rahmat; reviewer: David. PIC asal tetap dicatat pada subtask; reviewer backend untuk kontrak/data, QA untuk UI dan release evidence.
- Prioritas: P1; readiness: **BLOCKED**; progres awal: Backlog.
- Requirement: BR-03, BR-07, BR-11, BR-12, FR-002, FR-004, FR-007, FR-011, FR-012, FR-027, FR-028, NFR-02; Feature: FEAT-CS-02, FEAT-CS-03, FEAT-CS-06, FEAT-CS-07; Gap: GAP-041, GAP-042, GAP-045, GAP-046.
- Dependensi paket: V2-WP-009, V2-WP-012, V2-WP-017, V2-WP-019.
- Estimasi: 12–20 jam total legacy (bukan estimasi kalender, revisi setelah spike).
- Syarat pembukaan: selesaikan dependensi paket yang relevan, review kontrak, dan keputusan bisnis pada subtask; DEFERRED memerlukan persetujuan scope. Untuk bagian provisional, hanya audit/fixture dengan izin; produksi tetap ditahan.
- Out of scope dan bukti: ketentuan bersama §4; tidak menambah fitur di luar subtask.
- Hasil minimum: seluruh subtask dalam scope yang disetujui memenuhi AC dan bukti di bawah; yang tidak dipilih tetap tercatat sebagai deferred dengan keputusan, bukan Done.

| Subtask / PIC asal | Scope dan acceptance criteria (legacy) | Pengujian minimum | Dependensi bisnis / syarat produksi |
| --- | --- | --- | --- |
| V2-TASK-085 — Siapkan domain Pemilihan satuan dan varian / Rahmat | Periksa simbol/tes aktual; jika target sudah ada, batasi pada bukti/regresi. Jika belum, setelah gate buat satu perubahan kontrak/domain/query yang diperlukan untuk: Pilihan satuan/varian menghasilkan harga dan stok yang tepat. Pilihan satuan/varian menghasilkan harga dan stok yang tepat. Reuse existing, migrasi hanya di fixture setelah review; jangan membuat UI baru. E11 E12 E25 E20; audit GAP-041 UNVERIFIED; Checkout baseline tersedia; model target multi-satuan, diskon disahkan, EDC, split, kredit dan alokasi belum dibuktikan. Fondasi reusable bukan bukti fungsi target. **AC:** Pilihan satuan/varian menghasilkan harga dan stok yang tepat. (bukti domain; belum acceptance UI). | Unit/integration: validasi input, role, replay, fixture dan kasus gagal Harga berubah → quote baru sebelum bayar; eksternal sukses/commit ambigu → lookup dan rekonsiliasi; printer gagal → cetak ulang; compare DB/result. | BIZ-01; BIZ-02; BIZ-03; BIZ-01–07,12–16,25; scope dan kontrak terkait wajib direview. ; Approved scope/contract, data migration and domain tests; no enable before feature acceptance. |
| V2-TASK-087 — Siapkan domain Diskon per barang / Rahmat | Periksa simbol/tes aktual; jika target sudah ada, batasi pada bukti/regresi. Jika belum, setelah gate buat satu perubahan kontrak/domain/query yang diperlukan untuk: Diskon nominal/persen sesuai izin dan total diverifikasi backend. Diskon nominal/persen sesuai izin dan total diverifikasi backend; promo DEMO bukan bukti kebijakan. Reuse existing, migrasi hanya di fixture setelah review; jangan membuat UI baru. E11 E12 E25 E20; audit GAP-042 UNVERIFIED; Checkout baseline tersedia; model target multi-satuan, diskon disahkan, EDC, split, kredit dan alokasi belum dibuktikan. Fondasi reusable bukan bukti fungsi target. **AC:** Diskon nominal/persen sesuai izin dan total diverifikasi backend; promo DEMO bukan bukti kebijakan. (bukti domain; belum acceptance UI). | Unit/integration: validasi input, role, replay, fixture dan kasus gagal Harga berubah → quote baru sebelum bayar; eksternal sukses/commit ambigu → lookup dan rekonsiliasi; printer gagal → cetak ulang; compare DB/result. | BIZ-01; BIZ-07; BIZ-01–07,12–16,25; scope dan kontrak terkait wajib direview. ; Approved scope/contract, data migration and domain tests; no enable before feature acceptance. |
| V2-TASK-091 — Siapkan domain Pencatatan kartu melalui EDC / Rahmat | Periksa simbol/tes aktual; jika target sudah ada, batasi pada bukti/regresi. Jika belum, setelah gate buat satu perubahan kontrak/domain/query yang diperlukan untuk: Masukkan nominal dan referensi EDC dari hasil sukses yang diperiksa; jangan simpan PAN/PIN. Reuse existing, migrasi hanya di fixture setelah review; jangan membuat UI baru. E11 E12 E25 E20; audit GAP-045 UNVERIFIED; Checkout baseline tersedia; model target multi-satuan, diskon disahkan, EDC, split, kredit dan alokasi belum dibuktikan. Fondasi reusable bukan bukti fungsi target. **AC:** Hasil eksternal sukses sesuai SOP dicatat tanpa API bank otomatis. (bukti domain; belum acceptance UI). | Unit/integration: validasi input, role, replay, fixture dan kasus gagal Harga berubah → quote baru sebelum bayar; eksternal sukses/commit ambigu → lookup dan rekonsiliasi; printer gagal → cetak ulang; compare DB/result. | BIZ-01; BIZ-25; BIZ-01–07,12–16,25; scope dan kontrak terkait wajib direview. ; Approved scope/contract, data migration and domain tests; no enable before feature acceptance. |
| V2-TASK-093 — Siapkan domain Split payment tunai dan QRIS / Rahmat | Periksa simbol/tes aktual; jika target sudah ada, batasi pada bukti/regresi. Jika belum, setelah gate buat satu perubahan kontrak/domain/query yang diperlukan untuk: Bagi total ke CASH dan QRIS_MANUAL; uang diterima dan kembalian hanya porsi tunai; jika porsi QRIS sudah sukses dan commit gagal, jangan tagih ulang. Reuse existing, migrasi hanya di fixture setelah review; jangan membuat UI baru. E11 E12 E25 E20; audit GAP-046 UNVERIFIED; Checkout baseline tersedia; model target multi-satuan, diskon disahkan, EDC, split, kredit dan alokasi belum dibuktikan. Fondasi reusable bukan bukti fungsi target. **AC:** Rp25.000 dapat dibagi Rp10.000 tunai dan Rp15.000 QRIS; total tepat dan tidak ganda. (bukti domain; belum acceptance UI). | Unit/integration: validasi input, role, replay, fixture dan kasus gagal Harga berubah → quote baru sebelum bayar; eksternal sukses/commit ambigu → lookup dan rekonsiliasi; printer gagal → cetak ulang; compare DB/result. | BIZ-01; BIZ-01–07,12–16,25; scope dan kontrak terkait wajib direview. ; Approved scope/contract, data migration and domain tests; no enable before feature acceptance. |

### V2-WP-028 — Kasir: keranjang multi-satuan dan metode pembayaran

- Prompt ID: `V2-WPP-028`; fase primer `PH-05`; fase terkait PH-05; modul/menu: Kasir dan Pembayaran.
- Existing: CashierPage existing.
- Target perubahan / scope: Satu user flow kasir dari scan sampai hasil commit. Uji keyboard/scanner, diskon, EDC dan split hanya yang disahkan; tampilkan status belum diketahui tanpa mendorong bayar ulang; backend authoritative.
- PIC utama: Syafroni; reviewer: Naazmi. PIC asal tetap dicatat pada subtask; reviewer backend untuk kontrak/data, QA untuk UI dan release evidence.
- Prioritas: P1; readiness: **BLOCKED**; progres awal: Backlog.
- Requirement: BR-03, BR-07, BR-11, BR-12, FR-002, FR-004, FR-007, FR-011, FR-012, FR-027, FR-028, NFR-02; Feature: FEAT-CS-02, FEAT-CS-03, FEAT-CS-06, FEAT-CS-07; Gap: GAP-041, GAP-042, GAP-045, GAP-046.
- Dependensi paket: V2-WP-027.
- Estimasi: 8–16 jam total legacy (bukan estimasi kalender, revisi setelah spike).
- Syarat pembukaan: selesaikan dependensi paket yang relevan, review kontrak, dan keputusan bisnis pada subtask; DEFERRED memerlukan persetujuan scope. Untuk bagian provisional, hanya audit/fixture dengan izin; produksi tetap ditahan.
- Out of scope dan bukti: ketentuan bersama §4; tidak menambah fitur di luar subtask.
- Hasil minimum: seluruh subtask dalam scope yang disetujui memenuhi AC dan bukti di bawah; yang tidak dipilih tetap tercatat sebagai deferred dengan keputusan, bukan Done.

| Subtask / PIC asal | Scope dan acceptance criteria (legacy) | Pengujian minimum | Dependensi bisnis / syarat produksi |
| --- | --- | --- | --- |
| V2-TASK-086 — Hubungkan dan uji Pemilihan satuan dan varian / Syafroni | Hubungkan satu alur UI/read model ke kontrak terreview (atau verifikasi UI existing); gunakan komponen existing, error/loading/empty dan izin. Pilihan satuan/varian menghasilkan harga dan stok yang tepat. Pilihan satuan/varian menghasilkan harga dan stok yang tepat. Jangan mengubah domain contract atau membuat role grant. **AC:** Pilihan satuan/varian menghasilkan harga dan stok yang tepat. | UI integration and direct API negative; Harga berubah → quote baru sebelum bayar; eksternal sukses/commit ambigu → lookup dan rekonsiliasi; printer gagal → cetak ulang; compare UI with backend output. | BIZ-01; BIZ-02; BIZ-03; BIZ-01–07,12–16,25; scope dan kontrak terkait wajib direview. Paket/varian hanya jika scope terkait; untuk unit-only gunakan irisan yang disahkan dan revisi dependency melalui review.; Feature AC and mandatory UAT; evidence from approved scope. |
| V2-TASK-088 — Hubungkan dan uji Diskon per barang / Syafroni | Hubungkan satu alur UI/read model ke kontrak terreview (atau verifikasi UI existing); gunakan komponen existing, error/loading/empty dan izin. Diskon nominal/persen sesuai izin dan total diverifikasi backend. Diskon nominal/persen sesuai izin dan total diverifikasi backend; promo DEMO bukan bukti kebijakan. Jangan mengubah domain contract atau membuat role grant. **AC:** Diskon nominal/persen sesuai izin dan total diverifikasi backend; promo DEMO bukan bukti kebijakan. | UI integration and direct API negative; Harga berubah → quote baru sebelum bayar; eksternal sukses/commit ambigu → lookup dan rekonsiliasi; printer gagal → cetak ulang; compare UI with backend output. | BIZ-01; BIZ-07; BIZ-01–07,12–16,25; scope dan kontrak terkait wajib direview. ; Feature AC and mandatory UAT; evidence from approved scope. |
| V2-TASK-092 — Hubungkan dan uji Pencatatan kartu melalui EDC / Syafroni | Hubungkan satu alur UI/read model ke kontrak terreview (atau verifikasi UI existing); gunakan komponen existing, error/loading/empty dan izin. Masukkan nominal dan referensi EDC dari hasil sukses yang diperiksa; jangan simpan PAN/PIN. Jangan mengubah domain contract atau membuat role grant. **AC:** Hasil eksternal sukses sesuai SOP dicatat tanpa API bank otomatis. | UI integration and direct API negative; Harga berubah → quote baru sebelum bayar; eksternal sukses/commit ambigu → lookup dan rekonsiliasi; printer gagal → cetak ulang; compare UI with backend output. | BIZ-01; BIZ-25; BIZ-01–07,12–16,25; scope dan kontrak terkait wajib direview. ; Feature AC and mandatory UAT; evidence from approved scope. |
| V2-TASK-094 — Hubungkan dan uji Split payment tunai dan QRIS / Syafroni | Hubungkan satu alur UI/read model ke kontrak terreview (atau verifikasi UI existing); gunakan komponen existing, error/loading/empty dan izin. Bagi total ke CASH dan QRIS_MANUAL; uang diterima dan kembalian hanya porsi tunai; jika porsi QRIS sudah sukses dan commit gagal, jangan tagih ulang. Jangan mengubah domain contract atau membuat role grant. **AC:** Rp25.000 dapat dibagi Rp10.000 tunai dan Rp15.000 QRIS; total tepat dan tidak ganda. | UI integration and direct API negative; Harga berubah → quote baru sebelum bayar; eksternal sukses/commit ambigu → lookup dan rekonsiliasi; printer gagal → cetak ulang; compare UI with backend output. | BIZ-01; BIZ-01–07,12–16,25; scope dan kontrak terkait wajib direview. ; Feature AC and mandatory UAT; evidence from approved scope. |

### V2-WP-029 — Identitas toko, struk dan riwayat

- Prompt ID: `V2-WPP-029`; fase primer `PH-05`; fase terkait PH-05, PH-08; modul/menu: Kasir dan Pembayaran, Pengaturan dan Keamanan.
- Existing: Struk/riwayat dan printer virtual existing.
- Target perubahan / scope: Satu alur pengaturan identitas dan output struk; Rahmat membantu kontrak cetak. Tidak mengklaim thermal printer lulus; cetak ulang dari transaksi tersimpan tanpa perubahan uang/stok; logo/tagline dan identitas di-review.
- PIC utama: Syafroni; reviewer: Rahmat. PIC asal tetap dicatat pada subtask; reviewer backend untuk kontrak/data, QA untuk UI dan release evidence.
- Prioritas: P0; readiness: **CONDITIONAL**; progres awal: Backlog.
- Requirement: FR-029, FR-030, FR-042, FR-067; Feature: FEAT-CS-10, FEAT-CS-11, FEAT-SE-02, FEAT-SE-03; Gap: GAP-049, GAP-050, GAP-086, GAP-087.
- Dependensi paket: V2-WP-012, V2-WP-013.
- Estimasi: 8–16 jam total legacy (bukan estimasi kalender, revisi setelah spike).
- Syarat pembukaan: selesaikan dependensi paket yang relevan, review kontrak, dan keputusan bisnis pada subtask; DEFERRED memerlukan persetujuan scope. Untuk bagian provisional, hanya audit/fixture dengan izin; produksi tetap ditahan.
- Out of scope dan bukti: ketentuan bersama §4; tidak menambah fitur di luar subtask.
- Hasil minimum: seluruh subtask dalam scope yang disetujui memenuhi AC dan bukti di bawah; yang tidak dipilih tetap tercatat sebagai deferred dengan keputusan, bukan Done.

| Subtask / PIC asal | Scope dan acceptance criteria (legacy) | Pengujian minimum | Dependensi bisnis / syarat produksi |
| --- | --- | --- | --- |
| V2-TASK-171 — Validasi/selesaikan Identitas toko / Syafroni | Verifikasi fungsi yang ada dan tutup gap terukur setelah kontrak; Identitas toko tervalidasi tampil konsisten tanpa mengubah transaksi lama. Identitas toko tervalidasi tampil konsisten tanpa mengubah transaksi lama. E16 E22; audit GAP-086 UNVERIFIED; Print service virtual; pengaturan identitas toko/logo/tagline dan perangkat final belum terbukti. Fondasi reusable bukan bukti fungsi target.; gunakan fixture; jika implementasi sudah cukup, hanya tes/review. **AC:** Identitas toko tervalidasi tampil konsisten tanpa mengubah transaksi lama. | Uji kasus normal dan negatif: Tidak sah → 401/403 tanpa mutasi; path berbahaya/cadangan rusak → tolak; capture output/DB before-after or read-only query. | BIZ-20 ; Mandatory only if approved; AC, review and scope gate required. |
| V2-TASK-098 — Validasi/selesaikan Logo dan tagline struk / Syafroni | Verifikasi fungsi yang ada dan tutup gap terukur setelah kontrak; Aset lokal resmi dan tagline disetujui. Aset lokal resmi dan tagline disetujui; uji hasil cetak. E16 E22; audit GAP-087 UNVERIFIED; Print service virtual; pengaturan identitas toko/logo/tagline dan perangkat final belum terbukti. Fondasi reusable bukan bukti fungsi target.; gunakan fixture; jika implementasi sudah cukup, hanya tes/review. **AC:** Aset lokal resmi dan tagline disetujui; uji hasil cetak. | Uji kasus normal dan negatif: Tidak sah → 401/403 tanpa mutasi; path berbahaya/cadangan rusak → tolak; capture output/DB before-after or read-only query. | BIZ-20 ; Mandatory only if approved; AC, review and scope gate required. |
| V2-TASK-095 — Validasi/selesaikan Struk identitas SAM Mart / Rahmat | Verifikasi fungsi yang ada dan tutup gap terukur setelah kontrak; Cetak nama/logo/tagline aset lokal yang disetujui; snapshot identitas bila perlu. E16 E42 E22; audit GAP-049 UNVERIFIED; Print service tersedia dengan adapter virtual default; identitas final, cetak ulang dan perangkat nyata belum dibuktikan penuh. Fondasi reusable bukan bukti fungsi target.; gunakan fixture; jika implementasi sudah cukup, hanya tes/review. **AC:** Logo dan tagline tervalidasi; struk tetap terbaca pada printer asli. | Uji kasus normal dan negatif: Harga berubah → quote baru sebelum bayar; eksternal sukses/commit ambigu → lookup dan rekonsiliasi; printer gagal → cetak ulang; capture output/DB before-after or read-only query. | BIZ-20 ; Mandatory only if approved; AC, review and scope gate required. |
| V2-TASK-096 — Validasi/selesaikan Riwayat dan cetak ulang / Rahmat | Verifikasi fungsi yang ada dan tutup gap terukur setelah kontrak; Cetak ulang memakai transaksi dan nomor yang sama tanpa mutasi baru. Cetak ulang memakai transaksi dan nomor yang sama tanpa mutasi baru. E16 E42 E22; audit GAP-050 PARTIAL; Print service tersedia dengan adapter virtual default; identitas final, cetak ulang dan perangkat nyata belum dibuktikan penuh.; gunakan fixture; jika implementasi sudah cukup, hanya tes/review. **AC:** Cetak ulang memakai transaksi dan nomor yang sama tanpa mutasi baru. | Uji kasus normal dan negatif: Harga berubah → quote baru sebelum bayar; eksternal sukses/commit ambigu → lookup dan rekonsiliasi; printer gagal → cetak ulang; capture output/DB before-after or read-only query. | BIZ-20; BIZ-21 ; Mandatory only if approved; AC, review and scope gate required. |

### V2-WP-030 — Domain master member dan identifikasi

- Prompt ID: `V2-WPP-030`; fase primer `PH-06`; fase terkait PH-06; modul/menu: Membership.
- Existing: Auth/katalog reusable; fungsi member belum terbukti.
- Target perubahan / scope: Satu master member dengan identitas dan kelompok. 
- PIC utama: Rahmat; reviewer: David. PIC asal tetap dicatat pada subtask; reviewer backend untuk kontrak/data, QA untuk UI dan release evidence.
- Prioritas: P1; readiness: **BLOCKED**; progres awal: Backlog.
- Requirement: BR-14, FR-034, FR-056; Feature: FEAT-MB-01, FEAT-MB-02, FEAT-MB-03; Gap: GAP-053, GAP-054, GAP-055.
- Dependensi paket: V2-WP-012.
- Estimasi: 9–15 jam total legacy (bukan estimasi kalender, revisi setelah spike).
- Syarat pembukaan: selesaikan dependensi paket yang relevan, review kontrak, dan keputusan bisnis pada subtask; DEFERRED memerlukan persetujuan scope. Untuk bagian provisional, hanya audit/fixture dengan izin; produksi tetap ditahan.
- Out of scope dan bukti: ketentuan bersama §4; tidak menambah fitur di luar subtask.
- Hasil minimum: seluruh subtask dalam scope yang disetujui memenuhi AC dan bukti di bawah; yang tidak dipilih tetap tercatat sebagai deferred dengan keputusan, bukan Done.

| Subtask / PIC asal | Scope dan acceptance criteria (legacy) | Pengujian minimum | Dependensi bisnis / syarat produksi |
| --- | --- | --- | --- |
| V2-TASK-103 — Siapkan domain Master member / Rahmat | Periksa simbol/tes aktual; jika target sudah ada, batasi pada bukti/regresi. Jika belum, setelah gate buat satu perubahan kontrak/domain/query yang diperlukan untuk: Identitas member unik dan kelayakan dapat diperiksa sesuai SOP. Identitas member unik dan kelayakan dapat diperiksa sesuai SOP. Reuse existing, migrasi hanya di fixture setelah review; jangan membuat UI baru. E05 E12 E25 E13; audit GAP-053 UNVERIFIED; Model core dan endpoint yang diperiksa tidak membuktikan ledger member, alokasi, piutang atau pelunasan; tidak ada enumerasi lengkap semua file/migrasi. **AC:** Identitas member unik dan kelayakan dapat diperiksa sesuai SOP. (bukti domain; belum acceptance UI). | Unit/integration: validasi input, role, replay, fixture dan kasus gagal Member tak valid/limit/saldo tidak cukup → tolak; bukti belum sah → tidak melunasi; compare DB/result. | BIZ-12; BIZ-12–16; identitas member dan SOP gaji; scope dan kontrak terkait wajib direview. ; Approved scope/contract, data migration and domain tests; no enable before feature acceptance. |
| V2-TASK-105 — Siapkan domain Identifikasi member / Rahmat | Periksa simbol/tes aktual; jika target sudah ada, batasi pada bukti/regresi. Jika belum, setelah gate buat satu perubahan kontrak/domain/query yang diperlukan untuk: Metode identifikasi sah menemukan member tepat tanpa kebocoran data. Metode identifikasi sah menemukan member tepat tanpa kebocoran data. Reuse existing, migrasi hanya di fixture setelah review; jangan membuat UI baru. E05 E12 E25 E13; audit GAP-054 UNVERIFIED; Model core dan endpoint yang diperiksa tidak membuktikan ledger member, alokasi, piutang atau pelunasan; tidak ada enumerasi lengkap semua file/migrasi. **AC:** Metode identifikasi sah menemukan member tepat tanpa kebocoran data. (bukti domain; belum acceptance UI). | Unit/integration: validasi input, role, replay, fixture dan kasus gagal Member tak valid/limit/saldo tidak cukup → tolak; bukti belum sah → tidak melunasi; compare DB/result. | BIZ-12; BIZ-12–16; identitas member dan SOP gaji; scope dan kontrak terkait wajib direview. ; Approved scope/contract, data migration and domain tests; no enable before feature acceptance. |
| V2-TASK-107 — Siapkan domain Pengelompokan member / Rahmat | Periksa simbol/tes aktual; jika target sudah ada, batasi pada bukti/regresi. Jika belum, setelah gate buat satu perubahan kontrak/domain/query yang diperlukan untuk: Kelompok dosen/karyawan hanya diterapkan setelah definisi disahkan. Kelompok dosen/karyawan hanya diterapkan setelah definisi disahkan. Reuse existing, migrasi hanya di fixture setelah review; jangan membuat UI baru. E05 E12 E25 E13; audit GAP-055 UNVERIFIED; Model core dan endpoint yang diperiksa tidak membuktikan ledger member, alokasi, piutang atau pelunasan; tidak ada enumerasi lengkap semua file/migrasi. **AC:** Kelompok dosen/karyawan hanya diterapkan setelah definisi disahkan. (bukti domain; belum acceptance UI). | Unit/integration: validasi input, role, replay, fixture dan kasus gagal Member tak valid/limit/saldo tidak cukup → tolak; bukti belum sah → tidak melunasi; compare DB/result. | BIZ-12; BIZ-12–16; identitas member dan SOP gaji; scope dan kontrak terkait wajib direview. ; Approved scope/contract, data migration and domain tests; no enable before feature acceptance. |

### V2-WP-031 — Admin/Kasir: master dan lookup member

- Prompt ID: `V2-WPP-031`; fase primer `PH-06`; fase terkait PH-06; modul/menu: Membership.
- Existing: Komponen form/search existing dapat dipakai, bukan bukti member.
- Target perubahan / scope: Satu formulir master dan lookup sesuai izin. 
- PIC utama: Syafroni; reviewer: Naazmi. PIC asal tetap dicatat pada subtask; reviewer backend untuk kontrak/data, QA untuk UI dan release evidence.
- Prioritas: P1; readiness: **BLOCKED**; progres awal: Backlog.
- Requirement: BR-14, FR-034, FR-056; Feature: FEAT-MB-01, FEAT-MB-02, FEAT-MB-03; Gap: GAP-053, GAP-054, GAP-055.
- Dependensi paket: V2-WP-030.
- Estimasi: 6–12 jam total legacy (bukan estimasi kalender, revisi setelah spike).
- Syarat pembukaan: selesaikan dependensi paket yang relevan, review kontrak, dan keputusan bisnis pada subtask; DEFERRED memerlukan persetujuan scope. Untuk bagian provisional, hanya audit/fixture dengan izin; produksi tetap ditahan.
- Out of scope dan bukti: ketentuan bersama §4; tidak menambah fitur di luar subtask.
- Hasil minimum: seluruh subtask dalam scope yang disetujui memenuhi AC dan bukti di bawah; yang tidak dipilih tetap tercatat sebagai deferred dengan keputusan, bukan Done.

| Subtask / PIC asal | Scope dan acceptance criteria (legacy) | Pengujian minimum | Dependensi bisnis / syarat produksi |
| --- | --- | --- | --- |
| V2-TASK-104 — Hubungkan dan uji Master member / Syafroni | Hubungkan satu alur UI/read model ke kontrak terreview (atau verifikasi UI existing); gunakan komponen existing, error/loading/empty dan izin. Identitas member unik dan kelayakan dapat diperiksa sesuai SOP. Identitas member unik dan kelayakan dapat diperiksa sesuai SOP. Jangan mengubah domain contract atau membuat role grant. **AC:** Identitas member unik dan kelayakan dapat diperiksa sesuai SOP. | UI integration and direct API negative; Member tak valid/limit/saldo tidak cukup → tolak; bukti belum sah → tidak melunasi; compare UI with backend output. | BIZ-12; BIZ-12–16; identitas member dan SOP gaji; scope dan kontrak terkait wajib direview. ; Feature AC and mandatory UAT; evidence from approved scope. |
| V2-TASK-106 — Hubungkan dan uji Identifikasi member / Syafroni | Hubungkan satu alur UI/read model ke kontrak terreview (atau verifikasi UI existing); gunakan komponen existing, error/loading/empty dan izin. Metode identifikasi sah menemukan member tepat tanpa kebocoran data. Metode identifikasi sah menemukan member tepat tanpa kebocoran data. Jangan mengubah domain contract atau membuat role grant. **AC:** Metode identifikasi sah menemukan member tepat tanpa kebocoran data. | UI integration and direct API negative; Member tak valid/limit/saldo tidak cukup → tolak; bukti belum sah → tidak melunasi; compare UI with backend output. | BIZ-12; BIZ-12–16; identitas member dan SOP gaji; scope dan kontrak terkait wajib direview. ; Feature AC and mandatory UAT; evidence from approved scope. |
| V2-TASK-108 — Hubungkan dan uji Pengelompokan member / Syafroni | Hubungkan satu alur UI/read model ke kontrak terreview (atau verifikasi UI existing); gunakan komponen existing, error/loading/empty dan izin. Kelompok dosen/karyawan hanya diterapkan setelah definisi disahkan. Kelompok dosen/karyawan hanya diterapkan setelah definisi disahkan. Jangan mengubah domain contract atau membuat role grant. **AC:** Kelompok dosen/karyawan hanya diterapkan setelah definisi disahkan. | UI integration and direct API negative; Member tak valid/limit/saldo tidak cukup → tolak; bukti belum sah → tidak melunasi; compare UI with backend output. | BIZ-12; BIZ-12–16; identitas member dan SOP gaji; scope dan kontrak terkait wajib direview. ; Feature AC and mandatory UAT; evidence from approved scope. |

### V2-WP-032 — Domain alokasi bulanan dan penggunaan pada checkout

- Prompt ID: `V2-WPP-032`; fase primer `PH-06`; fase terkait PH-06; modul/menu: Kasir dan Pembayaran, Membership.
- Existing: Checkout existing; ledger alokasi usulan.
- Target perubahan / scope: Satu ledger alokasi, top-up, sisa dan debit checkout. Tidak menyamakan alokasi dengan kas atau piutang; rollover dan sumber dana pending; retry tidak menggandakan debit.
- PIC utama: Rahmat; reviewer: David. PIC asal tetap dicatat pada subtask; reviewer backend untuk kontrak/data, QA untuk UI dan release evidence.
- Prioritas: P1; readiness: **BLOCKED**; progres awal: Backlog.
- Requirement: BR-15, FR-038, FR-039; Feature: FEAT-CS-09, FEAT-MB-04, FEAT-MB-05, FEAT-MB-06; Gap: GAP-048, GAP-056, GAP-057, GAP-058.
- Dependensi paket: V2-WP-009, V2-WP-012, V2-WP-030.
- Estimasi: 12–20 jam total legacy (bukan estimasi kalender, revisi setelah spike).
- Syarat pembukaan: selesaikan dependensi paket yang relevan, review kontrak, dan keputusan bisnis pada subtask; DEFERRED memerlukan persetujuan scope. Untuk bagian provisional, hanya audit/fixture dengan izin; produksi tetap ditahan.
- Out of scope dan bukti: ketentuan bersama §4; tidak menambah fitur di luar subtask.
- Hasil minimum: seluruh subtask dalam scope yang disetujui memenuhi AC dan bukti di bawah; yang tidak dipilih tetap tercatat sebagai deferred dengan keputusan, bukan Done.

| Subtask / PIC asal | Scope dan acceptance criteria (legacy) | Pengujian minimum | Dependensi bisnis / syarat produksi |
| --- | --- | --- | --- |
| V2-TASK-109 — Siapkan domain Alokasi belanja bulanan / Rahmat | Periksa simbol/tes aktual; jika target sudah ada, batasi pada bukti/regresi. Jika belum, setelah gate buat satu perubahan kontrak/domain/query yang diperlukan untuk: Alokasi per member/periode berdasarkan sumber sah; jangan otomatis mengisi tanggal kalender. Reuse existing, migrasi hanya di fixture setelah review; jangan membuat UI baru. E05 E12 E25 E13; audit GAP-056 UNVERIFIED; Model core dan endpoint yang diperiksa tidak membuktikan ledger member, alokasi, piutang atau pelunasan; tidak ada enumerasi lengkap semua file/migrasi. **AC:** Alokasi periode tercatat terpisah dari piutang. (bukti domain; belum acceptance UI). | Unit/integration: validasi input, role, replay, fixture dan kasus gagal Member tak valid/limit/saldo tidak cukup → tolak; bukti belum sah → tidak melunasi; compare DB/result. | BIZ-12; BIZ-13; BIZ-14; BIZ-16; BIZ-12–16; identitas member dan SOP gaji; scope dan kontrak terkait wajib direview. ; Approved scope/contract, data migration and domain tests; no enable before feature acceptance. |
| V2-TASK-111 — Siapkan domain Sisa alokasi / Rahmat | Periksa simbol/tes aktual; jika target sudah ada, batasi pada bukti/regresi. Jika belum, setelah gate buat satu perubahan kontrak/domain/query yang diperlukan untuk: Saldo = ledger alokasi masuk dikurangi penggunaan sah dan penyesuaian; bukan saldo piutang. Reuse existing, migrasi hanya di fixture setelah review; jangan membuat UI baru. E05 E12 E25 E13; audit GAP-057 UNVERIFIED; Model core dan endpoint yang diperiksa tidak membuktikan ledger member, alokasi, piutang atau pelunasan; tidak ada enumerasi lengkap semua file/migrasi. **AC:** Sisa alokasi sesuai ledger; reset/carry-over mengikuti kebijakan. (bukti domain; belum acceptance UI). | Unit/integration: validasi input, role, replay, fixture dan kasus gagal Member tak valid/limit/saldo tidak cukup → tolak; bukti belum sah → tidak melunasi; compare DB/result. | BIZ-12; BIZ-13; BIZ-14; BIZ-16; BIZ-12–16; identitas member dan SOP gaji; scope dan kontrak terkait wajib direview. ; Approved scope/contract, data migration and domain tests; no enable before feature acceptance. |
| V2-TASK-113 — Siapkan domain Penambahan alokasi / Rahmat | Periksa simbol/tes aktual; jika target sudah ada, batasi pada bukti/regresi. Jika belum, setelah gate buat satu perubahan kontrak/domain/query yang diperlukan untuk: Penambahan alokasi memerlukan sumber, nominal, pelaku dan approval; retry satu entry. Reuse existing, migrasi hanya di fixture setelah review; jangan membuat UI baru. E05 E12 E25 E13; audit GAP-058 UNVERIFIED; Model core dan endpoint yang diperiksa tidak membuktikan ledger member, alokasi, piutang atau pelunasan; tidak ada enumerasi lengkap semua file/migrasi. **AC:** Penambahan berizin tercatat dengan bukti dan periode. (bukti domain; belum acceptance UI). | Unit/integration: validasi input, role, replay, fixture dan kasus gagal Member tak valid/limit/saldo tidak cukup → tolak; bukti belum sah → tidak melunasi; compare DB/result. | BIZ-12; BIZ-13; BIZ-14; BIZ-16; BIZ-12–16; identitas member dan SOP gaji; scope dan kontrak terkait wajib direview. ; Approved scope/contract, data migration and domain tests; no enable before feature acceptance. |
| V2-TASK-101 — Siapkan domain Alokasi member / Rahmat | Periksa simbol/tes aktual; jika target sudah ada, batasi pada bukti/regresi. Jika belum, setelah gate buat satu perubahan kontrak/domain/query yang diperlukan untuk: Periksa saldo alokasi periode; debit alokasi saat sale final, jangan membuat piutang otomatis. Reuse existing, migrasi hanya di fixture setelah review; jangan membuat UI baru. E11 E12 E25 E20; audit GAP-048 UNVERIFIED; Checkout baseline tersedia; model target multi-satuan, diskon disahkan, EDC, split, kredit dan alokasi belum dibuktikan. Fondasi reusable bukan bukti fungsi target. **AC:** Penggunaan alokasi mengurangi ledger alokasi, tidak otomatis membuat piutang. (bukti domain; belum acceptance UI). | Unit/integration: validasi input, role, replay, fixture dan kasus gagal Harga berubah → quote baru sebelum bayar; eksternal sukses/commit ambigu → lookup dan rekonsiliasi; printer gagal → cetak ulang; compare DB/result. | BIZ-01; BIZ-13; BIZ-14; BIZ-16; BIZ-01–07,12–16,25; scope dan kontrak terkait wajib direview. ; Approved scope/contract, data migration and domain tests; no enable before feature acceptance. |

### V2-WP-033 — Domain kredit, piutang, pelunasan dan tagihan

- Prompt ID: `V2-WPP-033`; fase primer `PH-06`; fase terkait PH-06; modul/menu: Kasir dan Pembayaran, Membership.
- Existing: Checkout existing; ledger piutang belum terbukti.
- Target perubahan / scope: Satu receivable ledger, limit, repayment dan statement; pemotongan gaji hanya bukti SOP. Riwayat member lintas alokasi/kredit membaca ledger terpisah; potongan gaji tidak otomatis; uji partial repayment, duplicate, overpay dan rollback.
- PIC utama: Rahmat; reviewer: David. PIC asal tetap dicatat pada subtask; reviewer backend untuk kontrak/data, QA untuk UI dan release evidence.
- Prioritas: P1; readiness: **BLOCKED**; progres awal: Backlog.
- Requirement: BR-14, BR-16, FR-034, FR-035, FR-036, FR-037, FR-038, FR-057, FR-058; Feature: FEAT-CS-08, FEAT-MB-07, FEAT-MB-08, FEAT-MB-09, FEAT-MB-10, FEAT-MB-11, FEAT-MB-12; Gap: GAP-047, GAP-059, GAP-060, GAP-061, GAP-062, GAP-063, GAP-064.
- Dependensi paket: V2-WP-009, V2-WP-012, V2-WP-030, V2-WP-032.
- Estimasi: 21–35 jam total legacy (bukan estimasi kalender, revisi setelah spike).
- Syarat pembukaan: selesaikan dependensi paket yang relevan, review kontrak, dan keputusan bisnis pada subtask; DEFERRED memerlukan persetujuan scope. Untuk bagian provisional, hanya audit/fixture dengan izin; produksi tetap ditahan.
- Out of scope dan bukti: ketentuan bersama §4; tidak menambah fitur di luar subtask.
- Hasil minimum: seluruh subtask dalam scope yang disetujui memenuhi AC dan bukti di bawah; yang tidak dipilih tetap tercatat sebagai deferred dengan keputusan, bukan Done.

| Subtask / PIC asal | Scope dan acceptance criteria (legacy) | Pengujian minimum | Dependensi bisnis / syarat produksi |
| --- | --- | --- | --- |
| V2-TASK-121 — Siapkan domain Batas kredit dan jatuh tempo / Rahmat | Periksa simbol/tes aktual; jika target sudah ada, batasi pada bukti/regresi. Jika belum, setelah gate buat satu perubahan kontrak/domain/query yang diperlukan untuk: Batas dan jatuh tempo mengikuti kebijakan member yang sah; cek transaksi bersamaan dalam write transaction. Reuse existing, migrasi hanya di fixture setelah review; jangan membuat UI baru. E05 E12 E25 E13; audit GAP-062 UNVERIFIED; Model core dan endpoint yang diperiksa tidak membuktikan ledger member, alokasi, piutang atau pelunasan; tidak ada enumerasi lengkap semua file/migrasi. **AC:** Transaksi melampaui limit sah ditolak; tanggal tidak dikarang. (bukti domain; belum acceptance UI). | Unit/integration: validasi input, role, replay, fixture dan kasus gagal Member tak valid/limit/saldo tidak cukup → tolak; bukti belum sah → tidak melunasi; compare DB/result. | BIZ-12; BIZ-12–16; identitas member dan SOP gaji; scope dan kontrak terkait wajib direview. ; Approved scope/contract, data migration and domain tests; no enable before feature acceptance. |
| V2-TASK-115 — Siapkan domain Piutang kredit / Rahmat | Periksa simbol/tes aktual; jika target sudah ada, batasi pada bukti/regresi. Jika belum, setelah gate buat satu perubahan kontrak/domain/query yang diperlukan untuk: Piutang muncul dari sale kredit; saldo berdasarkan ledger debit/kredit dan bukti pelunasan. Reuse existing, migrasi hanya di fixture setelah review; jangan membuat UI baru. E05 E12 E25 E13; audit GAP-059 UNVERIFIED; Model core dan endpoint yang diperiksa tidak membuktikan ledger member, alokasi, piutang atau pelunasan; tidak ada enumerasi lengkap semua file/migrasi. **AC:** Saldo piutang bertambah sesuai transaksi kredit, tidak tercampur alokasi. (bukti domain; belum acceptance UI). | Unit/integration: validasi input, role, replay, fixture dan kasus gagal Member tak valid/limit/saldo tidak cukup → tolak; bukti belum sah → tidak melunasi; compare DB/result. | BIZ-12; BIZ-16; BIZ-12–16; identitas member dan SOP gaji; scope dan kontrak terkait wajib direview. ; Approved scope/contract, data migration and domain tests; no enable before feature acceptance. |
| V2-TASK-117 — Siapkan domain Pelunasan dan cicilan / Rahmat | Periksa simbol/tes aktual; jika target sudah ada, batasi pada bukti/regresi. Jika belum, setelah gate buat satu perubahan kontrak/domain/query yang diperlukan untuk: Pelunasan penuh/cicilan mengacu piutang yang sah; nominal tidak melebihi saldo tanpa prosedur yang disahkan. Reuse existing, migrasi hanya di fixture setelah review; jangan membuat UI baru. E05 E12 E25 E13; audit GAP-060 UNVERIFIED; Model core dan endpoint yang diperiksa tidak membuktikan ledger member, alokasi, piutang atau pelunasan; tidak ada enumerasi lengkap semua file/migrasi. **AC:** Pembayaran sah mengurangi piutang tepat satu kali; cicilan sesuai SOP. (bukti domain; belum acceptance UI). | Unit/integration: validasi input, role, replay, fixture dan kasus gagal Member tak valid/limit/saldo tidak cukup → tolak; bukti belum sah → tidak melunasi; compare DB/result. | BIZ-12; BIZ-15; BIZ-12–16; identitas member dan SOP gaji; scope dan kontrak terkait wajib direview. ; Approved scope/contract, data migration and domain tests; no enable before feature acceptance. |
| V2-TASK-099 — Siapkan domain Kredit member / Rahmat | Periksa simbol/tes aktual; jika target sudah ada, batasi pada bukti/regresi. Jika belum, setelah gate buat satu perubahan kontrak/domain/query yang diperlukan untuk: Member layak dan limit cukup; commit sale + piutang + stok, bukan cash inflow. Reuse existing, migrasi hanya di fixture setelah review; jangan membuat UI baru. E11 E12 E25 E20; audit GAP-047 UNVERIFIED; Checkout baseline tersedia; model target multi-satuan, diskon disahkan, EDC, split, kredit dan alokasi belum dibuktikan. Fondasi reusable bukan bukti fungsi target. **AC:** Penjualan kredit menghasilkan piutang, bukan kas masuk. (bukti domain; belum acceptance UI). | Unit/integration: validasi input, role, replay, fixture dan kasus gagal Harga berubah → quote baru sebelum bayar; eksternal sukses/commit ambigu → lookup dan rekonsiliasi; printer gagal → cetak ulang; compare DB/result. | BIZ-01; BIZ-12; BIZ-16; BIZ-01–07,12–16,25; scope dan kontrak terkait wajib direview. ; Approved scope/contract, data migration and domain tests; no enable before feature acceptance. |
| V2-TASK-123 — Siapkan domain Rekap tagihan / Rahmat | Periksa simbol/tes aktual; jika target sudah ada, batasi pada bukti/regresi. Jika belum, setelah gate buat satu perubahan kontrak/domain/query yang diperlukan untuk: Rekap hanya piutang outstanding menurut periode; bedakan tagihan dan penerimaan kas. Reuse existing, migrasi hanya di fixture setelah review; jangan membuat UI baru. E05 E12 E25 E13; audit GAP-063 UNVERIFIED; Model core dan endpoint yang diperiksa tidak membuktikan ledger member, alokasi, piutang atau pelunasan; tidak ada enumerasi lengkap semua file/migrasi. **AC:** Rekap cocok dengan saldo piutang per member dan periode. (bukti domain; belum acceptance UI). | Unit/integration: validasi input, role, replay, fixture dan kasus gagal Member tak valid/limit/saldo tidak cukup → tolak; bukti belum sah → tidak melunasi; compare DB/result. | BIZ-12; BIZ-15; BIZ-16; BIZ-12–16; identitas member dan SOP gaji; scope dan kontrak terkait wajib direview. ; Approved scope/contract, data migration and domain tests; no enable before feature acceptance. |
| V2-TASK-125 — Siapkan domain Potongan gaji / Rahmat | Periksa simbol/tes aktual; jika target sudah ada, batasi pada bukti/regresi. Jika belum, setelah gate buat satu perubahan kontrak/domain/query yang diperlukan untuk: Konfirmasi dokumen potongan gaji dan bukti penerimaan sebelum mencatat pelunasan; tidak pakai tanggal otomatis. Reuse existing, migrasi hanya di fixture setelah review; jangan membuat UI baru. E05 E12 E25 E13; audit GAP-064 UNVERIFIED; Model core dan endpoint yang diperiksa tidak membuktikan ledger member, alokasi, piutang atau pelunasan; tidak ada enumerasi lengkap semua file/migrasi. **AC:** Hanya bukti terkonfirmasi mengurangi piutang; tanggal 23/25 bukan trigger. (bukti domain; belum acceptance UI). | Unit/integration: validasi input, role, replay, fixture dan kasus gagal Member tak valid/limit/saldo tidak cukup → tolak; bukti belum sah → tidak melunasi; compare DB/result. | BIZ-12; BIZ-15; BIZ-12–16; identitas member dan SOP gaji; scope dan kontrak terkait wajib direview. ; Approved scope/contract, data migration and domain tests; no enable before feature acceptance. |
| V2-TASK-119 — Siapkan domain Riwayat transaksi member / Rahmat | Periksa simbol/tes aktual; jika target sudah ada, batasi pada bukti/regresi. Jika belum, setelah gate buat satu perubahan kontrak/domain/query yang diperlukan untuk: Riwayat menelusuri transaksi, alokasi dan pelunasan sesuai hak akses. Riwayat menelusuri transaksi, alokasi dan pelunasan sesuai hak akses. Reuse existing, migrasi hanya di fixture setelah review; jangan membuat UI baru. E05 E12 E25 E13; audit GAP-061 UNVERIFIED; Model core dan endpoint yang diperiksa tidak membuktikan ledger member, alokasi, piutang atau pelunasan; tidak ada enumerasi lengkap semua file/migrasi. **AC:** Riwayat menelusuri transaksi, alokasi dan pelunasan sesuai hak akses. (bukti domain; belum acceptance UI). | Unit/integration: validasi input, role, replay, fixture dan kasus gagal Member tak valid/limit/saldo tidak cukup → tolak; bukti belum sah → tidak melunasi; compare DB/result. | BIZ-12; BIZ-13; BIZ-15; BIZ-16; BIZ-12–16; identitas member dan SOP gaji; scope dan kontrak terkait wajib direview. ; Approved scope/contract, data migration and domain tests; no enable before feature acceptance. |

### V2-WP-034 — Admin/Kasir: alokasi, kredit, pelunasan dan tagihan

- Prompt ID: `V2-WPP-034`; fase primer `PH-06`; fase terkait PH-06; modul/menu: Kasir dan Pembayaran, Membership.
- Existing: Form/checkout reusable, UI member target baru.
- Target perubahan / scope: Satu workspace member dan metode bayar pada kasir, dengan subalur berbeda. Pisahkan tampilan sisa alokasi, piutang dan pelunasan; validasi otorisasi, limit, error dan bukti pembayaran; subalur dapat dipecah PR.
- PIC utama: Syafroni; reviewer: Naazmi. PIC asal tetap dicatat pada subtask; reviewer backend untuk kontrak/data, QA untuk UI dan release evidence.
- Prioritas: P1; readiness: **BLOCKED**; progres awal: Backlog.
- Requirement: BR-14, BR-15, BR-16, FR-034, FR-035, FR-036, FR-037, FR-038, FR-039, FR-057, FR-058; Feature: FEAT-CS-08, FEAT-CS-09, FEAT-MB-04, FEAT-MB-05, FEAT-MB-06, FEAT-MB-07, FEAT-MB-08, FEAT-MB-09, FEAT-MB-10, FEAT-MB-11, FEAT-MB-12; Gap: GAP-047, GAP-048, GAP-056, GAP-057, GAP-058, GAP-059, GAP-060, GAP-061, GAP-062, GAP-063, GAP-064.
- Dependensi paket: V2-WP-032, V2-WP-033.
- Estimasi: 22–44 jam total legacy (bukan estimasi kalender, revisi setelah spike).
- Syarat pembukaan: selesaikan dependensi paket yang relevan, review kontrak, dan keputusan bisnis pada subtask; DEFERRED memerlukan persetujuan scope. Untuk bagian provisional, hanya audit/fixture dengan izin; produksi tetap ditahan.
- Out of scope dan bukti: ketentuan bersama §4; tidak menambah fitur di luar subtask.
- Hasil minimum: seluruh subtask dalam scope yang disetujui memenuhi AC dan bukti di bawah; yang tidak dipilih tetap tercatat sebagai deferred dengan keputusan, bukan Done.

| Subtask / PIC asal | Scope dan acceptance criteria (legacy) | Pengujian minimum | Dependensi bisnis / syarat produksi |
| --- | --- | --- | --- |
| V2-TASK-110 — Hubungkan dan uji Alokasi belanja bulanan / Syafroni | Hubungkan satu alur UI/read model ke kontrak terreview (atau verifikasi UI existing); gunakan komponen existing, error/loading/empty dan izin. Alokasi per member/periode berdasarkan sumber sah; jangan otomatis mengisi tanggal kalender. Jangan mengubah domain contract atau membuat role grant. **AC:** Alokasi periode tercatat terpisah dari piutang. | UI integration and direct API negative; Member tak valid/limit/saldo tidak cukup → tolak; bukti belum sah → tidak melunasi; compare UI with backend output. | BIZ-12; BIZ-13; BIZ-14; BIZ-16; BIZ-12–16; identitas member dan SOP gaji; scope dan kontrak terkait wajib direview. ; Feature AC and mandatory UAT; evidence from approved scope. |
| V2-TASK-112 — Hubungkan dan uji Sisa alokasi / Syafroni | Hubungkan satu alur UI/read model ke kontrak terreview (atau verifikasi UI existing); gunakan komponen existing, error/loading/empty dan izin. Saldo = ledger alokasi masuk dikurangi penggunaan sah dan penyesuaian; bukan saldo piutang. Jangan mengubah domain contract atau membuat role grant. **AC:** Sisa alokasi sesuai ledger; reset/carry-over mengikuti kebijakan. | UI integration and direct API negative; Member tak valid/limit/saldo tidak cukup → tolak; bukti belum sah → tidak melunasi; compare UI with backend output. | BIZ-12; BIZ-13; BIZ-14; BIZ-16; BIZ-12–16; identitas member dan SOP gaji; scope dan kontrak terkait wajib direview. ; Feature AC and mandatory UAT; evidence from approved scope. |
| V2-TASK-114 — Hubungkan dan uji Penambahan alokasi / Syafroni | Hubungkan satu alur UI/read model ke kontrak terreview (atau verifikasi UI existing); gunakan komponen existing, error/loading/empty dan izin. Penambahan alokasi memerlukan sumber, nominal, pelaku dan approval; retry satu entry. Jangan mengubah domain contract atau membuat role grant. **AC:** Penambahan berizin tercatat dengan bukti dan periode. | UI integration and direct API negative; Member tak valid/limit/saldo tidak cukup → tolak; bukti belum sah → tidak melunasi; compare UI with backend output. | BIZ-12; BIZ-13; BIZ-14; BIZ-16; BIZ-12–16; identitas member dan SOP gaji; scope dan kontrak terkait wajib direview. ; Feature AC and mandatory UAT; evidence from approved scope. |
| V2-TASK-102 — Hubungkan dan uji Alokasi member / Syafroni | Hubungkan satu alur UI/read model ke kontrak terreview (atau verifikasi UI existing); gunakan komponen existing, error/loading/empty dan izin. Periksa saldo alokasi periode; debit alokasi saat sale final, jangan membuat piutang otomatis. Jangan mengubah domain contract atau membuat role grant. **AC:** Penggunaan alokasi mengurangi ledger alokasi, tidak otomatis membuat piutang. | UI integration and direct API negative; Harga berubah → quote baru sebelum bayar; eksternal sukses/commit ambigu → lookup dan rekonsiliasi; printer gagal → cetak ulang; compare UI with backend output. | BIZ-01; BIZ-13; BIZ-14; BIZ-16; BIZ-01–07,12–16,25; scope dan kontrak terkait wajib direview. ; Feature AC and mandatory UAT; evidence from approved scope. |
| V2-TASK-122 — Hubungkan dan uji Batas kredit dan jatuh tempo / Syafroni | Hubungkan satu alur UI/read model ke kontrak terreview (atau verifikasi UI existing); gunakan komponen existing, error/loading/empty dan izin. Batas dan jatuh tempo mengikuti kebijakan member yang sah; cek transaksi bersamaan dalam write transaction. Jangan mengubah domain contract atau membuat role grant. **AC:** Transaksi melampaui limit sah ditolak; tanggal tidak dikarang. | UI integration and direct API negative; Member tak valid/limit/saldo tidak cukup → tolak; bukti belum sah → tidak melunasi; compare UI with backend output. | BIZ-12; BIZ-12–16; identitas member dan SOP gaji; scope dan kontrak terkait wajib direview. ; Feature AC and mandatory UAT; evidence from approved scope. |
| V2-TASK-116 — Hubungkan dan uji Piutang kredit / Syafroni | Hubungkan satu alur UI/read model ke kontrak terreview (atau verifikasi UI existing); gunakan komponen existing, error/loading/empty dan izin. Piutang muncul dari sale kredit; saldo berdasarkan ledger debit/kredit dan bukti pelunasan. Jangan mengubah domain contract atau membuat role grant. **AC:** Saldo piutang bertambah sesuai transaksi kredit, tidak tercampur alokasi. | UI integration and direct API negative; Member tak valid/limit/saldo tidak cukup → tolak; bukti belum sah → tidak melunasi; compare UI with backend output. | BIZ-12; BIZ-16; BIZ-12–16; identitas member dan SOP gaji; scope dan kontrak terkait wajib direview. ; Feature AC and mandatory UAT; evidence from approved scope. |
| V2-TASK-118 — Hubungkan dan uji Pelunasan dan cicilan / Syafroni | Hubungkan satu alur UI/read model ke kontrak terreview (atau verifikasi UI existing); gunakan komponen existing, error/loading/empty dan izin. Pelunasan penuh/cicilan mengacu piutang yang sah; nominal tidak melebihi saldo tanpa prosedur yang disahkan. Jangan mengubah domain contract atau membuat role grant. **AC:** Pembayaran sah mengurangi piutang tepat satu kali; cicilan sesuai SOP. | UI integration and direct API negative; Member tak valid/limit/saldo tidak cukup → tolak; bukti belum sah → tidak melunasi; compare UI with backend output. | BIZ-12; BIZ-15; BIZ-12–16; identitas member dan SOP gaji; scope dan kontrak terkait wajib direview. ; Feature AC and mandatory UAT; evidence from approved scope. |
| V2-TASK-100 — Hubungkan dan uji Kredit member / Syafroni | Hubungkan satu alur UI/read model ke kontrak terreview (atau verifikasi UI existing); gunakan komponen existing, error/loading/empty dan izin. Member layak dan limit cukup; commit sale + piutang + stok, bukan cash inflow. Jangan mengubah domain contract atau membuat role grant. **AC:** Penjualan kredit menghasilkan piutang, bukan kas masuk. | UI integration and direct API negative; Harga berubah → quote baru sebelum bayar; eksternal sukses/commit ambigu → lookup dan rekonsiliasi; printer gagal → cetak ulang; compare UI with backend output. | BIZ-01; BIZ-12; BIZ-16; BIZ-01–07,12–16,25; scope dan kontrak terkait wajib direview. ; Feature AC and mandatory UAT; evidence from approved scope. |
| V2-TASK-120 — Hubungkan dan uji Riwayat transaksi member / Syafroni | Hubungkan satu alur UI/read model ke kontrak terreview (atau verifikasi UI existing); gunakan komponen existing, error/loading/empty dan izin. Riwayat menelusuri transaksi, alokasi dan pelunasan sesuai hak akses. Riwayat menelusuri transaksi, alokasi dan pelunasan sesuai hak akses. Jangan mengubah domain contract atau membuat role grant. **AC:** Riwayat menelusuri transaksi, alokasi dan pelunasan sesuai hak akses. | UI integration and direct API negative; Member tak valid/limit/saldo tidak cukup → tolak; bukti belum sah → tidak melunasi; compare UI with backend output. | BIZ-12; BIZ-13; BIZ-15; BIZ-16; BIZ-12–16; identitas member dan SOP gaji; scope dan kontrak terkait wajib direview. Integrasi kredit/alokasi hanya untuk metode member yang disetujui; histori pelunasan jika scope.; Feature AC and mandatory UAT; evidence from approved scope. |
| V2-TASK-124 — Hubungkan dan uji Rekap tagihan / Syafroni | Hubungkan satu alur UI/read model ke kontrak terreview (atau verifikasi UI existing); gunakan komponen existing, error/loading/empty dan izin. Rekap hanya piutang outstanding menurut periode; bedakan tagihan dan penerimaan kas. Jangan mengubah domain contract atau membuat role grant. **AC:** Rekap cocok dengan saldo piutang per member dan periode. | UI integration and direct API negative; Member tak valid/limit/saldo tidak cukup → tolak; bukti belum sah → tidak melunasi; compare UI with backend output. | BIZ-12; BIZ-15; BIZ-16; BIZ-12–16; identitas member dan SOP gaji; scope dan kontrak terkait wajib direview. ; Feature AC and mandatory UAT; evidence from approved scope. |
| V2-TASK-126 — Hubungkan dan uji Potongan gaji / Syafroni | Hubungkan satu alur UI/read model ke kontrak terreview (atau verifikasi UI existing); gunakan komponen existing, error/loading/empty dan izin. Konfirmasi dokumen potongan gaji dan bukti penerimaan sebelum mencatat pelunasan; tidak pakai tanggal otomatis. Jangan mengubah domain contract atau membuat role grant. **AC:** Hanya bukti terkonfirmasi mengurangi piutang; tanggal 23/25 bukan trigger. | UI integration and direct API negative; Member tak valid/limit/saldo tidak cukup → tolak; bukti belum sah → tidak melunasi; compare UI with backend output. | BIZ-12; BIZ-15; BIZ-12–16; identitas member dan SOP gaji; scope dan kontrak terkait wajib direview. ; Feature AC and mandatory UAT; evidence from approved scope. |

### V2-WP-035 — Domain kas masuk/keluar, supplier payment dan approval

- Prompt ID: `V2-WPP-035`; fase primer `PH-07`; fase terkait PH-07; modul/menu: Keuangan Operasional.
- Existing: Shift dan pembayaran existing; cash ledger target proposed.
- Target perubahan / scope: Satu cash ledger dan hubungan faktur, bukan transaksi penjualan negatif. Uji approval sebelum commit, invoice link, duplikasi, saldo kas, otorisasi dan rekonsiliasi; formula pending.
- PIC utama: Rahmat; reviewer: David. PIC asal tetap dicatat pada subtask; reviewer backend untuk kontrak/data, QA untuk UI dan release evidence.
- Prioritas: P1; readiness: **BLOCKED**; progres awal: Backlog.
- Requirement: BR-09, BR-17, BR-18, FR-017, FR-032, FR-040, FR-042, FR-059; Feature: FEAT-FN-01, FEAT-FN-02, FEAT-FN-03, FEAT-FN-04; Gap: GAP-065, GAP-066, GAP-067, GAP-068.
- Dependensi paket: V2-WP-012, V2-WP-023.
- Estimasi: 12–20 jam total legacy (bukan estimasi kalender, revisi setelah spike).
- Syarat pembukaan: selesaikan dependensi paket yang relevan, review kontrak, dan keputusan bisnis pada subtask; DEFERRED memerlukan persetujuan scope. Untuk bagian provisional, hanya audit/fixture dengan izin; produksi tetap ditahan.
- Out of scope dan bukti: ketentuan bersama §4; tidak menambah fitur di luar subtask.
- Hasil minimum: seluruh subtask dalam scope yang disetujui memenuhi AC dan bukti di bawah; yang tidak dipilih tetap tercatat sebagai deferred dengan keputusan, bukan Done.

| Subtask / PIC asal | Scope dan acceptance criteria (legacy) | Pengujian minimum | Dependensi bisnis / syarat produksi |
| --- | --- | --- | --- |
| V2-TASK-127 — Siapkan domain Kas masuk dan keluar / Rahmat | Periksa simbol/tes aktual; jika target sudah ada, batasi pada bukti/regresi. Jika belum, setelah gate buat satu perubahan kontrak/domain/query yang diperlukan untuk: Catat kas masuk/keluar operasional non-penjualan dengan referensi dan alasan. Reuse existing, migrasi hanya di fixture setelah review; jangan membuat UI baru. E12 E14 E15; audit GAP-065 UNVERIFIED; Checkout dan shift dasar tidak membuktikan ledger kas keluar, pembayaran faktur atau approval. **AC:** Kas fisik dipisahkan dari penjualan nonkas dan pengeluaran berreferensi. (bukti domain; belum acceptance UI). | Unit/integration: validasi input, role, replay, fixture dan kasus gagal Selisih → catat dan eskalasi; gagal tutup tetap aktif; retry hasil asli; compare DB/result. | BIZ-09; BIZ-17; BIZ-09,10,17,21; scope dan kontrak terkait wajib direview. ; Approved scope/contract, data migration and domain tests; no enable before feature acceptance. |
| V2-TASK-133 — Siapkan domain Hubungan pembayaran dan faktur / Rahmat | Periksa simbol/tes aktual; jika target sudah ada, batasi pada bukti/regresi. Jika belum, setelah gate buat satu perubahan kontrak/domain/query yang diperlukan untuk: Alokasikan pengeluaran ke faktur/penerimaan yang sah; hindari pembayaran ganda. Reuse existing, migrasi hanya di fixture setelah review; jangan membuat UI baru. E12 E14 E15; audit GAP-068 UNVERIFIED; Checkout dan shift dasar tidak membuktikan ledger kas keluar, pembayaran faktur atau approval. **AC:** Kas keluar dapat ditelusuri ke faktur/penerimaan yang sah. (bukti domain; belum acceptance UI). | Unit/integration: validasi input, role, replay, fixture dan kasus gagal Selisih → catat dan eskalasi; gagal tutup tetap aktif; retry hasil asli; compare DB/result. | BIZ-09; BIZ-10; BIZ-09,10,17,21; scope dan kontrak terkait wajib direview. ; Approved scope/contract, data migration and domain tests; no enable before feature acceptance. |
| V2-TASK-131 — Siapkan domain Persetujuan pengeluaran / Rahmat | Periksa simbol/tes aktual; jika target sudah ada, batasi pada bukti/regresi. Jika belum, setelah gate buat satu perubahan kontrak/domain/query yang diperlukan untuk: Pisahkan pemohon dan approver bila SOP mensyaratkan; approval tidak langsung mencatat uang. Reuse existing, migrasi hanya di fixture setelah review; jangan membuat UI baru. E12 E14 E15; audit GAP-067 UNVERIFIED; Checkout dan shift dasar tidak membuktikan ledger kas keluar, pembayaran faktur atau approval. **AC:** Pengeluaran tanpa izin ditolak; pelaku dan persetujuan dapat ditelusuri. (bukti domain; belum acceptance UI). | Unit/integration: validasi input, role, replay, fixture dan kasus gagal Selisih → catat dan eskalasi; gagal tutup tetap aktif; retry hasil asli; compare DB/result. | BIZ-09; BIZ-17; BIZ-21; BIZ-09,10,17,21; scope dan kontrak terkait wajib direview. ; Approved scope/contract, data migration and domain tests; no enable before feature acceptance. |
| V2-TASK-129 — Siapkan domain Pembayaran supplier dari kas / Rahmat | Periksa simbol/tes aktual; jika target sudah ada, batasi pada bukti/regresi. Jika belum, setelah gate buat satu perubahan kontrak/domain/query yang diperlukan untuk: Kas keluar supplier merujuk faktur/penerimaan dan approval; bukan transaksi negatif. Reuse existing, migrasi hanya di fixture setelah review; jangan membuat UI baru. E12 E14 E15; audit GAP-066 UNVERIFIED; Checkout dan shift dasar tidak membuktikan ledger kas keluar, pembayaran faktur atau approval. **AC:** Pembayaran supplier bukan penjualan negatif; tercatat sekali. (bukti domain; belum acceptance UI). | Unit/integration: validasi input, role, replay, fixture dan kasus gagal Selisih → catat dan eskalasi; gagal tutup tetap aktif; retry hasil asli; compare DB/result. | BIZ-09; BIZ-17; BIZ-09,10,17,21; scope dan kontrak terkait wajib direview. ; Approved scope/contract, data migration and domain tests; no enable before feature acceptance. |

### V2-WP-036 — Admin/Kasir: operasional kas dan persetujuan

- Prompt ID: `V2-WPP-036`; fase primer `PH-07`; fase terkait PH-07; modul/menu: Keuangan Operasional.
- Existing: Shift/akun existing reusable.
- Target perubahan / scope: Satu workspace kas operasional; beda pembuat dan penyetuju sesuai SOP. 
- PIC utama: Syafroni; reviewer: Naazmi. PIC asal tetap dicatat pada subtask; reviewer backend untuk kontrak/data, QA untuk UI dan release evidence.
- Prioritas: P1; readiness: **BLOCKED**; progres awal: Backlog.
- Requirement: BR-09, BR-17, BR-18, FR-017, FR-032, FR-040, FR-042, FR-059; Feature: FEAT-FN-01, FEAT-FN-02, FEAT-FN-03, FEAT-FN-04; Gap: GAP-065, GAP-066, GAP-067, GAP-068.
- Dependensi paket: V2-WP-035.
- Estimasi: 8–16 jam total legacy (bukan estimasi kalender, revisi setelah spike).
- Syarat pembukaan: selesaikan dependensi paket yang relevan, review kontrak, dan keputusan bisnis pada subtask; DEFERRED memerlukan persetujuan scope. Untuk bagian provisional, hanya audit/fixture dengan izin; produksi tetap ditahan.
- Out of scope dan bukti: ketentuan bersama §4; tidak menambah fitur di luar subtask.
- Hasil minimum: seluruh subtask dalam scope yang disetujui memenuhi AC dan bukti di bawah; yang tidak dipilih tetap tercatat sebagai deferred dengan keputusan, bukan Done.

| Subtask / PIC asal | Scope dan acceptance criteria (legacy) | Pengujian minimum | Dependensi bisnis / syarat produksi |
| --- | --- | --- | --- |
| V2-TASK-128 — Hubungkan dan uji Kas masuk dan keluar / Syafroni | Hubungkan satu alur UI/read model ke kontrak terreview (atau verifikasi UI existing); gunakan komponen existing, error/loading/empty dan izin. Catat kas masuk/keluar operasional non-penjualan dengan referensi dan alasan. Jangan mengubah domain contract atau membuat role grant. **AC:** Kas fisik dipisahkan dari penjualan nonkas dan pengeluaran berreferensi. | UI integration and direct API negative; Selisih → catat dan eskalasi; gagal tutup tetap aktif; retry hasil asli; compare UI with backend output. | BIZ-09; BIZ-17; BIZ-09,10,17,21; scope dan kontrak terkait wajib direview. ; Feature AC and mandatory UAT; evidence from approved scope. |
| V2-TASK-130 — Hubungkan dan uji Pembayaran supplier dari kas / Syafroni | Hubungkan satu alur UI/read model ke kontrak terreview (atau verifikasi UI existing); gunakan komponen existing, error/loading/empty dan izin. Kas keluar supplier merujuk faktur/penerimaan dan approval; bukan transaksi negatif. Jangan mengubah domain contract atau membuat role grant. **AC:** Pembayaran supplier bukan penjualan negatif; tercatat sekali. | UI integration and direct API negative; Selisih → catat dan eskalasi; gagal tutup tetap aktif; retry hasil asli; compare UI with backend output. | BIZ-09; BIZ-17; BIZ-09,10,17,21; scope dan kontrak terkait wajib direview. ; Feature AC and mandatory UAT; evidence from approved scope. |
| V2-TASK-132 — Hubungkan dan uji Persetujuan pengeluaran / Syafroni | Hubungkan satu alur UI/read model ke kontrak terreview (atau verifikasi UI existing); gunakan komponen existing, error/loading/empty dan izin. Pisahkan pemohon dan approver bila SOP mensyaratkan; approval tidak langsung mencatat uang. Jangan mengubah domain contract atau membuat role grant. **AC:** Pengeluaran tanpa izin ditolak; pelaku dan persetujuan dapat ditelusuri. | UI integration and direct API negative; Selisih → catat dan eskalasi; gagal tutup tetap aktif; retry hasil asli; compare UI with backend output. | BIZ-09; BIZ-17; BIZ-21; BIZ-09,10,17,21; scope dan kontrak terkait wajib direview. ; Feature AC and mandatory UAT; evidence from approved scope. |
| V2-TASK-134 — Hubungkan dan uji Hubungan pembayaran dan faktur / Syafroni | Hubungkan satu alur UI/read model ke kontrak terreview (atau verifikasi UI existing); gunakan komponen existing, error/loading/empty dan izin. Alokasikan pengeluaran ke faktur/penerimaan yang sah; hindari pembayaran ganda. Jangan mengubah domain contract atau membuat role grant. **AC:** Kas keluar dapat ditelusuri ke faktur/penerimaan yang sah. | UI integration and direct API negative; Selisih → catat dan eskalasi; gagal tutup tetap aktif; retry hasil asli; compare UI with backend output. | BIZ-09; BIZ-10; BIZ-09,10,17,21; scope dan kontrak terkait wajib direview. ; Feature AC and mandatory UAT; evidence from approved scope. |

### V2-WP-037 — Domain modal, rekap, selisih, setoran dan closing

- Prompt ID: `V2-WPP-037`; fase primer `PH-07`; fase terkait PH-07; modul/menu: Keuangan Operasional.
- Existing: Shift existing dan close preview; formula target pending.
- Target perubahan / scope: Satu snapshot close shift atomik dengan retry. Uji checkout vs close bersamaan, rekonsiliasi cash/QRIS/EDC/credit, supplier outflow, selisih, retry, dua shift dan struk closing.
- PIC utama: Rahmat; reviewer: David. PIC asal tetap dicatat pada subtask; reviewer backend untuk kontrak/data, QA untuk UI dan release evidence.
- Prioritas: P0; readiness: **BLOCKED**; progres awal: Backlog.
- Requirement: BR-13, BR-17, FR-031, FR-032, FR-041, FR-060, FR-061; Feature: FEAT-FN-05, FEAT-FN-06, FEAT-FN-07, FEAT-FN-08, FEAT-FN-09; Gap: GAP-069, GAP-070, GAP-071, GAP-072, GAP-073.
- Dependensi paket: V2-WP-009, V2-WP-012, V2-WP-035.
- Estimasi: 15–25 jam total legacy (bukan estimasi kalender, revisi setelah spike).
- Syarat pembukaan: selesaikan dependensi paket yang relevan, review kontrak, dan keputusan bisnis pada subtask; DEFERRED memerlukan persetujuan scope. Untuk bagian provisional, hanya audit/fixture dengan izin; produksi tetap ditahan.
- Out of scope dan bukti: ketentuan bersama §4; tidak menambah fitur di luar subtask.
- Hasil minimum: seluruh subtask dalam scope yang disetujui memenuhi AC dan bukti di bawah; yang tidak dipilih tetap tercatat sebagai deferred dengan keputusan, bukan Done.

| Subtask / PIC asal | Scope dan acceptance criteria (legacy) | Pengujian minimum | Dependensi bisnis / syarat produksi |
| --- | --- | --- | --- |
| V2-TASK-135 — Siapkan domain Modal awal shift / Rahmat | Periksa simbol/tes aktual; jika target sudah ada, batasi pada bukti/regresi. Jika belum, setelah gate buat satu perubahan kontrak/domain/query yang diperlukan untuk: Input modal awal pada pembukaan shift sesuai SOP; nol dan null memiliki arti berbeda. Reuse existing, migrasi hanya di fixture setelah review; jangan membuat UI baru. E05 E14 E15 E13; audit GAP-069 PARTIAL; Modal awal dan penutupan shift dasar tersedia; laporan final semua metode/kas keluar dan struk tutup shift belum dibuktikan. **AC:** Modal awal tersimpan pada shift; nilai kosong/nol sesuai SOP. (bukti domain; belum acceptance UI). | Unit/integration: validasi input, role, replay, fixture dan kasus gagal Selisih → catat dan eskalasi; gagal tutup tetap aktif; retry hasil asli; compare DB/result. | BIZ-17; BIZ-17,25; scope dan kontrak terkait wajib direview. ; Approved scope/contract, data migration and domain tests; no enable before feature acceptance. |
| V2-TASK-137 — Siapkan domain Rekap metode pembayaran / Rahmat | Periksa simbol/tes aktual; jika target sudah ada, batasi pada bukti/regresi. Jika belum, setelah gate buat satu perubahan kontrak/domain/query yang diperlukan untuk: Agregasi per metode committed; kredit/alokasi bukan kas fisik, EDC/QRIS terpisah. Reuse existing, migrasi hanya di fixture setelah review; jangan membuat UI baru. E05 E14 E15 E13; audit GAP-070 PARTIAL; Modal awal dan penutupan shift dasar tersedia; laporan final semua metode/kas keluar dan struk tutup shift belum dibuktikan. **AC:** Tunai, QRIS dan metode tambahan dalam scope tidak tercampur. (bukti domain; belum acceptance UI). | Unit/integration: validasi input, role, replay, fixture dan kasus gagal Selisih → catat dan eskalasi; gagal tutup tetap aktif; retry hasil asli; compare DB/result. | BIZ-09; BIZ-17; BIZ-17,25; scope dan kontrak terkait wajib direview. ; Approved scope/contract, data migration and domain tests; no enable before feature acceptance. |
| V2-TASK-139 — Siapkan domain Selisih kas / Rahmat | Periksa simbol/tes aktual; jika target sudah ada, batasi pada bukti/regresi. Jika belum, setelah gate buat satu perubahan kontrak/domain/query yang diperlukan untuk: Bandingkan kas deklarasi dengan ekspektasi menurut formula versi disahkan; simpan alasan selisih. Reuse existing, migrasi hanya di fixture setelah review; jangan membuat UI baru. E05 E14 E15 E13; audit GAP-071 PARTIAL; Modal awal dan penutupan shift dasar tersedia; laporan final semua metode/kas keluar dan struk tutup shift belum dibuktikan. **AC:** Kas hitung dibandingkan dengan kas ekspektasi menurut rumus sah. (bukti domain; belum acceptance UI). | Unit/integration: validasi input, role, replay, fixture dan kasus gagal Selisih → catat dan eskalasi; gagal tutup tetap aktif; retry hasil asli; compare DB/result. | BIZ-09; BIZ-17; BIZ-17,25; scope dan kontrak terkait wajib direview. ; Approved scope/contract, data migration and domain tests; no enable before feature acceptance. |
| V2-TASK-141 — Siapkan domain Setoran akhir shift / Rahmat | Periksa simbol/tes aktual; jika target sudah ada, batasi pada bukti/regresi. Jika belum, setelah gate buat satu perubahan kontrak/domain/query yang diperlukan untuk: Review snapshot semua komponen scope; tutup eksplisit dan idempoten, tanpa rumus final sebelum SOP. Reuse existing, migrasi hanya di fixture setelah review; jangan membuat UI baru. E05 E14 E15 E13; audit GAP-072 PARTIAL; Modal awal dan penutupan shift dasar tersedia; laporan final semua metode/kas keluar dan struk tutup shift belum dibuktikan. **AC:** Tutup eksplisit, ringkasan tersimpan; retry tidak menutup dua kali. (bukti domain; belum acceptance UI). | Unit/integration: validasi input, role, replay, fixture dan kasus gagal Selisih → catat dan eskalasi; gagal tutup tetap aktif; retry hasil asli; compare DB/result. | BIZ-09; BIZ-17; BIZ-17,25; scope dan kontrak terkait wajib direview. ; Approved scope/contract, data migration and domain tests; no enable before feature acceptance. |
| V2-TASK-143 — Siapkan domain Struk tutup shift / Rahmat | Periksa simbol/tes aktual; jika target sudah ada, batasi pada bukti/regresi. Jika belum, setelah gate buat satu perubahan kontrak/domain/query yang diperlukan untuk: Cetak dari snapshot closing tersimpan; gagal printer tidak membuka kembali shift. Reuse existing, migrasi hanya di fixture setelah review; jangan membuat UI baru. E05 E14 E15 E13; audit GAP-073 UNVERIFIED; Modal awal dan penutupan shift dasar tersedia; laporan final semua metode/kas keluar dan struk tutup shift belum dibuktikan. Fondasi reusable bukan bukti fungsi target. **AC:** Format mengikuti contoh asli dan mereferensikan shift tersimpan. (bukti domain; belum acceptance UI). | Unit/integration: validasi input, role, replay, fixture dan kasus gagal Selisih → catat dan eskalasi; gagal tutup tetap aktif; retry hasil asli; compare DB/result. | BIZ-17; BIZ-17,25; scope dan kontrak terkait wajib direview. ; Approved scope/contract, data migration and domain tests; no enable before feature acceptance. |

### V2-WP-038 — Kasir: shift, rekonsiliasi dan struk setoran

- Prompt ID: `V2-WPP-038`; fase primer `PH-07`; fase terkait PH-07; modul/menu: Keuangan Operasional.
- Existing: ShiftDemoPage existing.
- Target perubahan / scope: Satu alur buka/tutup shift dan receipt, bukan lima prompt. 
- PIC utama: Syafroni; reviewer: Naazmi. PIC asal tetap dicatat pada subtask; reviewer backend untuk kontrak/data, QA untuk UI dan release evidence.
- Prioritas: P0; readiness: **BLOCKED**; progres awal: Backlog.
- Requirement: BR-13, BR-17, FR-031, FR-032, FR-041, FR-060, FR-061; Feature: FEAT-FN-05, FEAT-FN-06, FEAT-FN-07, FEAT-FN-08, FEAT-FN-09; Gap: GAP-069, GAP-070, GAP-071, GAP-072, GAP-073.
- Dependensi paket: V2-WP-037.
- Estimasi: 10–20 jam total legacy (bukan estimasi kalender, revisi setelah spike).
- Syarat pembukaan: selesaikan dependensi paket yang relevan, review kontrak, dan keputusan bisnis pada subtask; DEFERRED memerlukan persetujuan scope. Untuk bagian provisional, hanya audit/fixture dengan izin; produksi tetap ditahan.
- Out of scope dan bukti: ketentuan bersama §4; tidak menambah fitur di luar subtask.
- Hasil minimum: seluruh subtask dalam scope yang disetujui memenuhi AC dan bukti di bawah; yang tidak dipilih tetap tercatat sebagai deferred dengan keputusan, bukan Done.

| Subtask / PIC asal | Scope dan acceptance criteria (legacy) | Pengujian minimum | Dependensi bisnis / syarat produksi |
| --- | --- | --- | --- |
| V2-TASK-136 — Hubungkan dan uji Modal awal shift / Syafroni | Hubungkan satu alur UI/read model ke kontrak terreview (atau verifikasi UI existing); gunakan komponen existing, error/loading/empty dan izin. Input modal awal pada pembukaan shift sesuai SOP; nol dan null memiliki arti berbeda. Jangan mengubah domain contract atau membuat role grant. **AC:** Modal awal tersimpan pada shift; nilai kosong/nol sesuai SOP. | UI integration and direct API negative; Selisih → catat dan eskalasi; gagal tutup tetap aktif; retry hasil asli; compare UI with backend output. | BIZ-17; BIZ-17,25; scope dan kontrak terkait wajib direview. ; Feature AC and mandatory UAT; evidence from approved scope. |
| V2-TASK-138 — Hubungkan dan uji Rekap metode pembayaran / Syafroni | Hubungkan satu alur UI/read model ke kontrak terreview (atau verifikasi UI existing); gunakan komponen existing, error/loading/empty dan izin. Agregasi per metode committed; kredit/alokasi bukan kas fisik, EDC/QRIS terpisah. Jangan mengubah domain contract atau membuat role grant. **AC:** Tunai, QRIS dan metode tambahan dalam scope tidak tercampur. | UI integration and direct API negative; Selisih → catat dan eskalasi; gagal tutup tetap aktif; retry hasil asli; compare UI with backend output. | BIZ-09; BIZ-17; BIZ-17,25; scope dan kontrak terkait wajib direview. EDC/split/member breakdown jika diwajibkan; baseline CASH/QRIS tetap independen.; Feature AC and mandatory UAT; evidence from approved scope. |
| V2-TASK-140 — Hubungkan dan uji Selisih kas / Syafroni | Hubungkan satu alur UI/read model ke kontrak terreview (atau verifikasi UI existing); gunakan komponen existing, error/loading/empty dan izin. Bandingkan kas deklarasi dengan ekspektasi menurut formula versi disahkan; simpan alasan selisih. Jangan mengubah domain contract atau membuat role grant. **AC:** Kas hitung dibandingkan dengan kas ekspektasi menurut rumus sah. | UI integration and direct API negative; Selisih → catat dan eskalasi; gagal tutup tetap aktif; retry hasil asli; compare UI with backend output. | BIZ-09; BIZ-17; BIZ-17,25; scope dan kontrak terkait wajib direview. ; Feature AC and mandatory UAT; evidence from approved scope. |
| V2-TASK-142 — Hubungkan dan uji Setoran akhir shift / Syafroni | Hubungkan satu alur UI/read model ke kontrak terreview (atau verifikasi UI existing); gunakan komponen existing, error/loading/empty dan izin. Review snapshot semua komponen scope; tutup eksplisit dan idempoten, tanpa rumus final sebelum SOP. Jangan mengubah domain contract atau membuat role grant. **AC:** Tutup eksplisit, ringkasan tersimpan; retry tidak menutup dua kali. | UI integration and direct API negative; Selisih → catat dan eskalasi; gagal tutup tetap aktif; retry hasil asli; compare UI with backend output. | BIZ-09; BIZ-17; BIZ-17,25; scope dan kontrak terkait wajib direview. Komponen cash/EDC/member hanya jika scope; jangan menghapus gate closing baseline.; Feature AC and mandatory UAT; evidence from approved scope. |
| V2-TASK-144 — Hubungkan dan uji Struk tutup shift / Syafroni | Hubungkan satu alur UI/read model ke kontrak terreview (atau verifikasi UI existing); gunakan komponen existing, error/loading/empty dan izin. Cetak dari snapshot closing tersimpan; gagal printer tidak membuka kembali shift. Jangan mengubah domain contract atau membuat role grant. **AC:** Format mengikuti contoh asli dan mereferensikan shift tersimpan. | UI integration and direct API negative; Selisih → catat dan eskalasi; gagal tutup tetap aktif; retry hasil asli; compare UI with backend output. | BIZ-17; BIZ-17,25; scope dan kontrak terkait wajib direview. ; Feature AC and mandatory UAT; evidence from approved scope. |

### V2-WP-039 — Regresi dashboard dan laporan existing

- Prompt ID: `V2-WPP-039`; fase primer `PH-08`; fase terkait PH-08; modul/menu: Dashboard, Laporan.
- Existing: Dashboard dan daily/stock/payment reports existing.
- Target perubahan / scope: Satu fixture laporan periode dan angka existing. 
- PIC utama: Naazmi; reviewer: Syafroni. PIC asal tetap dicatat pada subtask; reviewer backend untuk kontrak/data, QA untuk UI dan release evidence.
- Prioritas: P0; readiness: **READY**; progres awal: Backlog.
- Requirement: FR-045, FR-049; Feature: FEAT-DB-01, FEAT-RP-01; Gap: GAP-001, GAP-074.
- Dependensi paket: .
- Estimasi: 4–6 jam total legacy (bukan estimasi kalender, revisi setelah spike).
- Syarat pembukaan: selesaikan dependensi paket yang relevan, review kontrak, dan keputusan bisnis pada subtask; DEFERRED memerlukan persetujuan scope. Untuk bagian provisional, hanya audit/fixture dengan izin; produksi tetap ditahan.
- Out of scope dan bukti: ketentuan bersama §4; tidak menambah fitur di luar subtask.
- Hasil minimum: seluruh subtask dalam scope yang disetujui memenuhi AC dan bukti di bawah; yang tidak dipilih tetap tercatat sebagai deferred dengan keputusan, bukan Done.

| Subtask / PIC asal | Scope dan acceptance criteria (legacy) | Pengujian minimum | Dependensi bisnis / syarat produksi |
| --- | --- | --- | --- |
| V2-TASK-145 — Regresi Ringkasan penjualan per periode / Naazmi | Pertahankan existing; periksa bukti E01 E02; audit GAP-001 PARTIAL; Dashboard mengambil laporan harian dan stok; agregasi dasar tersedia, detail target dan tautan kartu belum dibuktikan seluruhnya.. Fokus satu perilaku: Filter periode menghasilkan omzet yang cocok dengan laporan transaksi tersimpan. Filter periode menghasilkan omzet yang cocok dengan laporan transaksi tersimpan. Tidak mengimplementasi ulang fitur yang terbukti; jika gap baru, usulkan task terpisah. **AC:** Filter periode menghasilkan omzet yang cocok dengan laporan transaksi tersimpan. | Jalankan test terkait existing + kasus negatif: Tidak ada data → tampil kosong/0 sesuai definisi; data biaya belum valid → N/A, bukan laba nol; simpan hasil aktual dan bukti DB/UI. | Fixture baseline aman; validasi produksi tetap Keputusan terkait pada REQUIREMENTS/PRD; tidak ada aturan baru untuk regresi baseline. ; Jika mandatory: AC terkait lulus pada scope dan lingkungan disahkan; existing code bukan bukti produksi.. |
| V2-TASK-152 — Regresi Laporan penjualan / Naazmi | Pertahankan existing; periksa bukti E02 E17 E42 E09; audit GAP-074 IMPLEMENTED; Laporan daily/stock tersedia via route dan UI; target perlu regresi terhadap ledger.. Fokus satu perilaku: Filter tanggal/shift cocok dengan transaksi lokal. Filter tanggal/shift cocok dengan transaksi lokal. Tidak mengimplementasi ulang fitur yang terbukti; jika gap baru, usulkan task terpisah. **AC:** Filter tanggal/shift cocok dengan transaksi lokal. | Jalankan test terkait existing + kasus negatif: Data kosong/stale → label; workbook asing/terkunci → gagal aman; online gagal → antrean; simpan hasil aktual dan bukti DB/UI. | Fixture baseline aman; validasi produksi tetap Keputusan terkait pada REQUIREMENTS/PRD; tidak ada aturan baru untuk regresi baseline. ; Jika mandatory: AC terkait lulus pada scope dan lingkungan disahkan; existing code bukan bukti produksi.. |

### V2-WP-040 — Dataset laporan desktop lintas domain

- Prompt ID: `V2-WPP-040`; fase primer `PH-08`; fase terkait PH-08; modul/menu: Laporan.
- Existing: Report service existing; profit, member, supplier, cash metrics target.
- Target perubahan / scope: Satu lapisan query laporan, bukan backend per kartu; subquery per ledger/domain. Tiap dataset hanya aktif setelah sumber transaksi dan definisi disahkan; reconcile ke SQLite, filter periode dan ownership; profit tidak dihitung dari omzet saja. Paket dapat dipecah PR per dataset.
- PIC utama: Rahmat; reviewer: David. PIC asal tetap dicatat pada subtask; reviewer backend untuk kontrak/data, QA untuk UI dan release evidence.
- Prioritas: P1; readiness: **BLOCKED**; progres awal: Backlog.
- Requirement: BR-04, BR-05, BR-06, BR-17, FR-008, FR-014, FR-015, FR-032, FR-034, FR-035, FR-036, FR-037, FR-038, FR-039, FR-040, FR-041, FR-045, FR-049, FR-052, FR-059, FR-062, FR-063, FR-064, FR-065; Feature: FEAT-RP-02, FEAT-RP-03, FEAT-RP-05, FEAT-RP-06, FEAT-RP-07, FEAT-RP-08, FEAT-RP-09; Gap: GAP-075, GAP-076, GAP-078, GAP-079, GAP-080, GAP-081, GAP-082.
- Dependensi paket: V2-WP-010, V2-WP-011, V2-WP-012, V2-WP-019, V2-WP-023, V2-WP-032, V2-WP-033, V2-WP-035, V2-WP-037, V2-WP-039.
- Estimasi: 21–35 jam total legacy (bukan estimasi kalender, revisi setelah spike).
- Syarat pembukaan: selesaikan dependensi paket yang relevan, review kontrak, dan keputusan bisnis pada subtask; DEFERRED memerlukan persetujuan scope. Untuk bagian provisional, hanya audit/fixture dengan izin; produksi tetap ditahan.
- Out of scope dan bukti: ketentuan bersama §4; tidak menambah fitur di luar subtask.
- Hasil minimum: seluruh subtask dalam scope yang disetujui memenuhi AC dan bukti di bawah; yang tidak dipilih tetap tercatat sebagai deferred dengan keputusan, bukan Done.

| Subtask / PIC asal | Scope dan acceptance criteria (legacy) | Pengujian minimum | Dependensi bisnis / syarat produksi |
| --- | --- | --- | --- |
| V2-TASK-153 — Siapkan domain Keuntungan dan margin / Rahmat | Periksa simbol/tes aktual; jika target sudah ada, batasi pada bukti/regresi. Jika belum, setelah gate buat satu perubahan kontrak/domain/query yang diperlukan untuk: Pisahkan omzet, HPP diketahui, laba kotor dan margin; missing cost tidak diperlakukan nol. Reuse existing, migrasi hanya di fixture setelah review; jangan membuat UI baru. E02 E17 E15; audit GAP-075 UNVERIFIED; Laporan penjualan/stok/pembayaran dasar ada; keuntungan, pembelian, ranking, member, piutang dan setoran lengkap belum terbukti. Fondasi reusable bukan bukti fungsi target. **AC:** Laba kotor menggunakan HPP tervalidasi, bukan harga supplier termurah. (bukti domain; belum acceptance UI). | Unit/integration: validasi input, role, replay, fixture dan kasus gagal Data kosong/stale → label; workbook asing/terkunci → gagal aman; online gagal → antrean; compare DB/result. | BIZ-04; BIZ-05; BIZ-06; BIZ-04–06,08,12–17; scope dan kontrak terkait wajib direview. ; Approved scope/contract, data migration and domain tests; no enable before feature acceptance. |
| V2-TASK-155 — Siapkan domain Pembelian per supplier / Rahmat | Periksa simbol/tes aktual; jika target sudah ada, batasi pada bukti/regresi. Jika belum, setelah gate buat satu perubahan kontrak/domain/query yang diperlukan untuk: Agregasi pembelian dari receipt cost snapshot per supplier; catat coverage harga lama. Reuse existing, migrasi hanya di fixture setelah review; jangan membuat UI baru. E02 E17 E15; audit GAP-076 UNVERIFIED; Laporan penjualan/stok/pembayaran dasar ada; keuntungan, pembelian, ranking, member, piutang dan setoran lengkap belum terbukti. Fondasi reusable bukan bukti fungsi target. **AC:** Agregasi per supplier cocok dengan penerimaan yang disahkan. (bukti domain; belum acceptance UI). | Unit/integration: validasi input, role, replay, fixture dan kasus gagal Data kosong/stale → label; workbook asing/terkunci → gagal aman; online gagal → antrean; compare DB/result. | BIZ-04; BIZ-08; BIZ-04–06,08,12–17; scope dan kontrak terkait wajib direview. ; Approved scope/contract, data migration and domain tests; no enable before feature acceptance. |
| V2-TASK-158 — Siapkan domain Produk terlaris / Rahmat | Periksa simbol/tes aktual; jika target sudah ada, batasi pada bukti/regresi. Jika belum, setelah gate buat satu perubahan kontrak/domain/query yang diperlukan untuk: Urutkan metrik terjual berdasarkan unit dasar atau omzet yang disahkan; periode dan tie-break jelas. Reuse existing, migrasi hanya di fixture setelah review; jangan membuat UI baru. E02 E17 E15; audit GAP-078 UNVERIFIED; Laporan penjualan/stok/pembayaran dasar ada; keuntungan, pembelian, ranking, member, piutang dan setoran lengkap belum terbukti. Fondasi reusable bukan bukti fungsi target. **AC:** Peringkat berdasarkan metrik dan periode yang disahkan; jumlah/omzet dibedakan. (bukti domain; belum acceptance UI). | Unit/integration: validasi input, role, replay, fixture dan kasus gagal Data kosong/stale → label; workbook asing/terkunci → gagal aman; online gagal → antrean; compare DB/result. | BIZ-04 ; Approved scope/contract, data migration and domain tests; no enable before feature acceptance. |
| V2-TASK-160 — Siapkan domain Laporan membership / Rahmat | Periksa simbol/tes aktual; jika target sudah ada, batasi pada bukti/regresi. Jika belum, setelah gate buat satu perubahan kontrak/domain/query yang diperlukan untuk: Agregasi ledger alokasi per periode tanpa data pribadi di luar izin. Reuse existing, migrasi hanya di fixture setelah review; jangan membuat UI baru. E02 E17 E15; audit GAP-079 UNVERIFIED; Laporan penjualan/stok/pembayaran dasar ada; keuntungan, pembelian, ranking, member, piutang dan setoran lengkap belum terbukti. Fondasi reusable bukan bukti fungsi target. **AC:** Ringkasan alokasi sesuai ledger dan akses. (bukti domain; belum acceptance UI). | Unit/integration: validasi input, role, replay, fixture dan kasus gagal Data kosong/stale → label; workbook asing/terkunci → gagal aman; online gagal → antrean; compare DB/result. | BIZ-04; BIZ-12; BIZ-13; BIZ-14; BIZ-16; BIZ-04–06,08,12–17; scope dan kontrak terkait wajib direview. ; Approved scope/contract, data migration and domain tests; no enable before feature acceptance. |
| V2-TASK-162 — Siapkan domain Piutang dan pelunasan / Rahmat | Periksa simbol/tes aktual; jika target sudah ada, batasi pada bukti/regresi. Jika belum, setelah gate buat satu perubahan kontrak/domain/query yang diperlukan untuk: Agregasi piutang dan bukti pelunasan, bukan penjualan tunai. Reuse existing, migrasi hanya di fixture setelah review; jangan membuat UI baru. E02 E17 E15; audit GAP-080 UNVERIFIED; Laporan penjualan/stok/pembayaran dasar ada; keuntungan, pembelian, ranking, member, piutang dan setoran lengkap belum terbukti. Fondasi reusable bukan bukti fungsi target. **AC:** Saldo awal, penambahan dan pelunasan dapat direkonsiliasi. (bukti domain; belum acceptance UI). | Unit/integration: validasi input, role, replay, fixture dan kasus gagal Data kosong/stale → label; workbook asing/terkunci → gagal aman; online gagal → antrean; compare DB/result. | BIZ-04; BIZ-12; BIZ-15; BIZ-16; BIZ-04–06,08,12–17; scope dan kontrak terkait wajib direview. ; Approved scope/contract, data migration and domain tests; no enable before feature acceptance. |
| V2-TASK-164 — Siapkan domain Keuangan operasional / Rahmat | Periksa simbol/tes aktual; jika target sudah ada, batasi pada bukti/regresi. Jika belum, setelah gate buat satu perubahan kontrak/domain/query yang diperlukan untuk: Kas fisik, nonkas dan pengeluaran disajikan terpisah. Kas fisik, nonkas dan pengeluaran disajikan terpisah. Reuse existing, migrasi hanya di fixture setelah review; jangan membuat UI baru. E02 E17 E15; audit GAP-081 UNVERIFIED; Laporan penjualan/stok/pembayaran dasar ada; keuntungan, pembelian, ranking, member, piutang dan setoran lengkap belum terbukti. Fondasi reusable bukan bukti fungsi target. **AC:** Kas fisik, nonkas dan pengeluaran disajikan terpisah. (bukti domain; belum acceptance UI). | Unit/integration: validasi input, role, replay, fixture dan kasus gagal Data kosong/stale → label; workbook asing/terkunci → gagal aman; online gagal → antrean; compare DB/result. | BIZ-04; BIZ-09; BIZ-17; BIZ-04–06,08,12–17; scope dan kontrak terkait wajib direview. ; Approved scope/contract, data migration and domain tests; no enable before feature acceptance. |
| V2-TASK-166 — Siapkan domain Setoran kasir / Rahmat | Periksa simbol/tes aktual; jika target sudah ada, batasi pada bukti/regresi. Jika belum, setelah gate buat satu perubahan kontrak/domain/query yang diperlukan untuk: Rekap per shift cocok dengan ringkasan tersimpan. Rekap per shift cocok dengan ringkasan tersimpan. Reuse existing, migrasi hanya di fixture setelah review; jangan membuat UI baru. E02 E17 E15; audit GAP-082 PARTIAL; Laporan penjualan/stok/pembayaran dasar ada; keuntungan, pembelian, ranking, member, piutang dan setoran lengkap belum terbukti. **AC:** Rekap per shift cocok dengan ringkasan tersimpan. (bukti domain; belum acceptance UI). | Unit/integration: validasi input, role, replay, fixture dan kasus gagal Data kosong/stale → label; workbook asing/terkunci → gagal aman; online gagal → antrean; compare DB/result. | BIZ-04; BIZ-17; BIZ-04–06,08,12–17; scope dan kontrak terkait wajib direview. ; Approved scope/contract, data migration and domain tests; no enable before feature acceptance. |

### V2-WP-041 — Dashboard dan laporan desktop Admin

- Prompt ID: `V2-WPP-041`; fase primer `PH-08`; fase terkait PH-08; modul/menu: Dashboard, Laporan.
- Existing: DashboardPage dan ReportsPage existing.
- Target perubahan / scope: Satu menu laporan dan dashboard, reuse query reviewed. Tampilkan rata-rata dengan denominator dan zero-case, profit/margin dengan cost sah, drill-down, filter, laporan supplier/member/kas/setoran; subalur yang belum disahkan tidak diaktifkan.
- PIC utama: Syafroni; reviewer: Naazmi. PIC asal tetap dicatat pada subtask; reviewer backend untuk kontrak/data, QA untuk UI dan release evidence.
- Prioritas: P1; readiness: **BLOCKED**; progres awal: Backlog.
- Requirement: BR-04, BR-05, BR-06, BR-17, FR-008, FR-014, FR-015, FR-032, FR-034, FR-035, FR-036, FR-037, FR-038, FR-039, FR-040, FR-041, FR-042, FR-045, FR-046, FR-049, FR-051, FR-052, FR-059, FR-062, FR-063, FR-064, FR-065; Feature: FEAT-DB-02, FEAT-DB-03, FEAT-DB-07, FEAT-RP-02, FEAT-RP-03, FEAT-RP-05, FEAT-RP-06, FEAT-RP-07, FEAT-RP-08, FEAT-RP-09; Gap: GAP-002, GAP-003, GAP-007, GAP-075, GAP-076, GAP-078, GAP-079, GAP-080, GAP-081, GAP-082.
- Dependensi paket: V2-WP-010, V2-WP-011, V2-WP-039, V2-WP-040.
- Estimasi: 20–40 jam total legacy (bukan estimasi kalender, revisi setelah spike).
- Syarat pembukaan: selesaikan dependensi paket yang relevan, review kontrak, dan keputusan bisnis pada subtask; DEFERRED memerlukan persetujuan scope. Untuk bagian provisional, hanya audit/fixture dengan izin; produksi tetap ditahan.
- Out of scope dan bukti: ketentuan bersama §4; tidak menambah fitur di luar subtask.
- Hasil minimum: seluruh subtask dalam scope yang disetujui memenuhi AC dan bukti di bawah; yang tidak dipilih tetap tercatat sebagai deferred dengan keputusan, bukan Done.

| Subtask / PIC asal | Scope dan acceptance criteria (legacy) | Pengujian minimum | Dependensi bisnis / syarat produksi |
| --- | --- | --- | --- |
| V2-TASK-146 — Validasi/selesaikan Jumlah dan rata-rata transaksi / Syafroni | Verifikasi fungsi yang ada dan tutup gap terukur setelah kontrak; Hitung COUNT sale final dan SUM(total)/COUNT pada filter identik; bila nol, nilai rata-rata N/A. E01 E02; audit GAP-002 PARTIAL; Dashboard mengambil laporan harian dan stok; agregasi dasar tersedia, detail target dan tautan kartu belum dibuktikan seluruhnya.; gunakan fixture; jika implementasi sudah cukup, hanya tes/review. **AC:** Jumlah cocok dengan transaksi; rata-rata memakai denominator yang disahkan, kosong bila nol. | Uji kasus normal dan negatif: Tidak ada data → tampil kosong/0 sesuai definisi; data biaya belum valid → N/A, bukan laba nol; capture output/DB before-after or read-only query. | Keputusan terkait pada REQUIREMENTS/PRD; tidak ada aturan baru untuk regresi baseline. ; Mandatory only if approved; AC, review and scope gate required. |
| V2-TASK-154 — Hubungkan dan uji Keuntungan dan margin / Syafroni | Hubungkan satu alur UI/read model ke kontrak terreview (atau verifikasi UI existing); gunakan komponen existing, error/loading/empty dan izin. Pisahkan omzet, HPP diketahui, laba kotor dan margin; missing cost tidak diperlakukan nol. Jangan mengubah domain contract atau membuat role grant. **AC:** Laba kotor menggunakan HPP tervalidasi, bukan harga supplier termurah. | UI integration and direct API negative; Data kosong/stale → label; workbook asing/terkunci → gagal aman; online gagal → antrean; compare UI with backend output. | BIZ-04; BIZ-05; BIZ-06; BIZ-04–06,08,12–17; scope dan kontrak terkait wajib direview. Cost and tax policy validated; unknown legacy cost shown, no profit claim.; Feature AC and mandatory UAT; evidence from approved scope. |
| V2-TASK-151 — Validasi/selesaikan Rincian dari kartu / Syafroni | Verifikasi fungsi yang ada dan tutup gap terukur setelah kontrak; Kartu mengirim periode/filter ke rincian berizin; rincian harus cocok dengan angka kartu. E01 E02; audit GAP-007 UNVERIFIED; Dashboard mengambil laporan harian dan stok; agregasi dasar tersedia, detail target dan tautan kartu belum dibuktikan seluruhnya. Fondasi reusable bukan bukti fungsi target.; gunakan fixture; jika implementasi sudah cukup, hanya tes/review. **AC:** Klik kartu membawa filter terkait ke rincian yang diizinkan. | Uji kasus normal dan negatif: Tidak ada data → tampil kosong/0 sesuai definisi; data biaya belum valid → N/A, bukan laba nol; capture output/DB before-after or read-only query. | BIZ-21 ; Mandatory only if approved; AC, review and scope gate required. |
| V2-TASK-156 — Hubungkan dan uji Pembelian per supplier / Syafroni | Hubungkan satu alur UI/read model ke kontrak terreview (atau verifikasi UI existing); gunakan komponen existing, error/loading/empty dan izin. Agregasi pembelian dari receipt cost snapshot per supplier; catat coverage harga lama. Jangan mengubah domain contract atau membuat role grant. **AC:** Agregasi per supplier cocok dengan penerimaan yang disahkan. | UI integration and direct API negative; Data kosong/stale → label; workbook asing/terkunci → gagal aman; online gagal → antrean; compare UI with backend output. | BIZ-04; BIZ-08; BIZ-04–06,08,12–17; scope dan kontrak terkait wajib direview. ; Feature AC and mandatory UAT; evidence from approved scope. |
| V2-TASK-159 — Hubungkan dan uji Produk terlaris / Syafroni | Hubungkan satu alur UI/read model ke kontrak terreview (atau verifikasi UI existing); gunakan komponen existing, error/loading/empty dan izin. Urutkan metrik terjual berdasarkan unit dasar atau omzet yang disahkan; periode dan tie-break jelas. Jangan mengubah domain contract atau membuat role grant. **AC:** Peringkat berdasarkan metrik dan periode yang disahkan; jumlah/omzet dibedakan. | UI integration and direct API negative; Data kosong/stale → label; workbook asing/terkunci → gagal aman; online gagal → antrean; compare UI with backend output. | BIZ-04 ; Feature AC and mandatory UAT; evidence from approved scope. |
| V2-TASK-161 — Hubungkan dan uji Laporan membership / Syafroni | Hubungkan satu alur UI/read model ke kontrak terreview (atau verifikasi UI existing); gunakan komponen existing, error/loading/empty dan izin. Agregasi ledger alokasi per periode tanpa data pribadi di luar izin. Jangan mengubah domain contract atau membuat role grant. **AC:** Ringkasan alokasi sesuai ledger dan akses. | UI integration and direct API negative; Data kosong/stale → label; workbook asing/terkunci → gagal aman; online gagal → antrean; compare UI with backend output. | BIZ-04; BIZ-12; BIZ-13; BIZ-14; BIZ-16; BIZ-04–06,08,12–17; scope dan kontrak terkait wajib direview. ; Feature AC and mandatory UAT; evidence from approved scope. |
| V2-TASK-163 — Hubungkan dan uji Piutang dan pelunasan / Syafroni | Hubungkan satu alur UI/read model ke kontrak terreview (atau verifikasi UI existing); gunakan komponen existing, error/loading/empty dan izin. Agregasi piutang dan bukti pelunasan, bukan penjualan tunai. Jangan mengubah domain contract atau membuat role grant. **AC:** Saldo awal, penambahan dan pelunasan dapat direkonsiliasi. | UI integration and direct API negative; Data kosong/stale → label; workbook asing/terkunci → gagal aman; online gagal → antrean; compare UI with backend output. | BIZ-04; BIZ-12; BIZ-15; BIZ-16; BIZ-04–06,08,12–17; scope dan kontrak terkait wajib direview. ; Feature AC and mandatory UAT; evidence from approved scope. |
| V2-TASK-165 — Hubungkan dan uji Keuangan operasional / Syafroni | Hubungkan satu alur UI/read model ke kontrak terreview (atau verifikasi UI existing); gunakan komponen existing, error/loading/empty dan izin. Kas fisik, nonkas dan pengeluaran disajikan terpisah. Kas fisik, nonkas dan pengeluaran disajikan terpisah. Jangan mengubah domain contract atau membuat role grant. **AC:** Kas fisik, nonkas dan pengeluaran disajikan terpisah. | UI integration and direct API negative; Data kosong/stale → label; workbook asing/terkunci → gagal aman; online gagal → antrean; compare UI with backend output. | BIZ-04; BIZ-09; BIZ-17; BIZ-04–06,08,12–17; scope dan kontrak terkait wajib direview. ; Feature AC and mandatory UAT; evidence from approved scope. |
| V2-TASK-167 — Hubungkan dan uji Setoran kasir / Syafroni | Hubungkan satu alur UI/read model ke kontrak terreview (atau verifikasi UI existing); gunakan komponen existing, error/loading/empty dan izin. Rekap per shift cocok dengan ringkasan tersimpan. Rekap per shift cocok dengan ringkasan tersimpan. Jangan mengubah domain contract atau membuat role grant. **AC:** Rekap per shift cocok dengan ringkasan tersimpan. | UI integration and direct API negative; Data kosong/stale → label; workbook asing/terkunci → gagal aman; online gagal → antrean; compare UI with backend output. | BIZ-04; BIZ-17; BIZ-04–06,08,12–17; scope dan kontrak terkait wajib direview. ; Feature AC and mandatory UAT; evidence from approved scope. |
| V2-TASK-147 — Validasi/selesaikan Laba kotor dan margin / Syafroni | Verifikasi fungsi yang ada dan tutup gap terukur setelah kontrak; Gunakan pendapatan netto dan snapshot HPP tervalidasi; tampilkan cakupan transaksi yang belum punya HPP. E01 E02 E08; audit GAP-003 UNVERIFIED; Query penjualan/stok dasar tidak membuktikan HPP, notifikasi harga beli atau expiry.; gunakan fixture; jika implementasi sudah cukup, hanya tes/review. **AC:** Nilai hanya tampil setelah HPP dan formula margin disahkan; rekonsiliasi ke laporan. | Uji kasus normal dan negatif: Tidak ada data → tampil kosong/0 sesuai definisi; data biaya belum valid → N/A, bukan laba nol; capture output/DB before-after or read-only query. | BIZ-04; BIZ-05; BIZ-06; BIZ-04–06, 08; batch/expiry; scope dan kontrak terkait wajib direview. ; Mandatory only if approved; AC, review and scope gate required. |

### V2-WP-042 — Sinkronisasi dataset Google Sheets dan status lokal

- Prompt ID: `V2-WPP-042`; fase primer `PH-08`; fase terkait PH-08; modul/menu: Laporan, Monitoring Online, Pengaturan dan Keamanan.
- Existing: Sheets demo existing, bukan monitoring produksi.
- Target perubahan / scope: Satu jalur SQLite→antrean→Sheets serta status UI, Syafroni membantu UI. Uji dedupe, last sync, retry/backoff, offline, namespace, deployment receiver, kuota; data sensitif diminimalkan; tidak memblokir commit lokal.
- PIC utama: Rahmat; reviewer: David. PIC asal tetap dicatat pada subtask; reviewer backend untuk kontrak/data, QA untuk UI dan release evidence.
- Prioritas: P1; readiness: **CONDITIONAL**; progres awal: Backlog.
- Requirement: FR-047, NFR-04, NFR-05; Feature: FEAT-ON-06, FEAT-RP-11, FEAT-SE-05; Gap: GAP-084, GAP-089, GAP-100.
- Dependensi paket: V2-WP-007, V2-WP-014.
- Estimasi: 9–17 jam total legacy (bukan estimasi kalender, revisi setelah spike).
- Syarat pembukaan: selesaikan dependensi paket yang relevan, review kontrak, dan keputusan bisnis pada subtask; DEFERRED memerlukan persetujuan scope. Untuk bagian provisional, hanya audit/fixture dengan izin; produksi tetap ditahan.
- Out of scope dan bukti: ketentuan bersama §4; tidak menambah fitur di luar subtask.
- Hasil minimum: seluruh subtask dalam scope yang disetujui memenuhi AC dan bukti di bawah; yang tidak dipilih tetap tercatat sebagai deferred dengan keputusan, bukan Done.

| Subtask / PIC asal | Scope dan acceptance criteria (legacy) | Pengujian minimum | Dependensi bisnis / syarat produksi |
| --- | --- | --- | --- |
| V2-TASK-172 — Validasi/selesaikan Integrasi online / Syafroni | Verifikasi fungsi yang ada dan tutup gap terukur setelah kontrak; Konfigurasi integrasi opt-in per environment dan database; tidak menampilkan secret. E21 E22 E23; audit GAP-089 PARTIAL; Admin config Sheets/Excel tersedia; tidak terbatas hanya pada sandbox berdasarkan wiring CLI dan route.; gunakan fixture; jika implementasi sudah cukup, hanya tes/review. **AC:** Konfigurasi berizin, rahasia terlindungi, status uji berbeda dari status sinkronisasi. | Uji kasus normal dan negatif: Tidak sah → 401/403 tanpa mutasi; path berbahaya/cadangan rusak → tolak; capture output/DB before-after or read-only query. | Keputusan terkait pada REQUIREMENTS/PRD; tidak ada aturan baru untuk regresi baseline. ; Mandatory only if approved; AC, review and scope gate required. |
| V2-TASK-169 — Siapkan domain Sinkronisasi Google Sheets / Rahmat | Periksa simbol/tes aktual; jika target sudah ada, batasi pada bukti/regresi. Jika belum, setelah gate buat satu perubahan kontrak/domain/query yang diperlukan untuk: Worker kirim data turunan committed, idempoten; ack cocok identitas; retry tanpa checkout baru. Reuse existing, migrasi hanya di fixture setelah review; jangan membuat UI baru. E19 E20 E21 E36 E44; audit GAP-084 PARTIAL; Queue persisten, config v2, receiver dan skenario retry ada; deployment dan ketepatan produksi belum terverifikasi. **AC:** Antrean gagal dapat dipulihkan tanpa duplikasi; data lokal tetap otoritatif. (bukti domain; belum acceptance UI). | Unit/integration: validasi input, role, replay, fixture dan kasus gagal Data kosong/stale → label; workbook asing/terkunci → gagal aman; online gagal → antrean; compare DB/result. | Keputusan terkait pada REQUIREMENTS/PRD; tidak ada aturan baru untuk regresi baseline. ; Approved scope/contract, data migration and domain tests; no enable before feature acceptance. |
| V2-TASK-170 — Hubungkan dan uji Sinkronisasi Google Sheets / Syafroni | Hubungkan satu alur UI/read model ke kontrak terreview (atau verifikasi UI existing); gunakan komponen existing, error/loading/empty dan izin. Worker kirim data turunan committed, idempoten; ack cocok identitas; retry tanpa checkout baru. Jangan mengubah domain contract atau membuat role grant. **AC:** Antrean gagal dapat dipulihkan tanpa duplikasi; data lokal tetap otoritatif. | UI integration and direct API negative; Data kosong/stale → label; workbook asing/terkunci → gagal aman; online gagal → antrean; compare UI with backend output. | Keputusan terkait pada REQUIREMENTS/PRD; tidak ada aturan baru untuk regresi baseline. ; Feature AC and mandatory UAT; evidence from approved scope. |
| V2-TASK-184 — Validasi/selesaikan Waktu sinkronisasi terakhir / Rahmat | Verifikasi fungsi yang ada dan tutup gap terukur setelah kontrak; Tampilkan waktu ack terakhir berhasil dan umur data; bukan waktu klik sync. E19 E21 E44; audit GAP-100 UNVERIFIED; Queue dan konfigurasi Sheets ada; definisi freshness dashboard end-to-end belum terbukti. Fondasi reusable bukan bukti fungsi target.; gunakan fixture; jika implementasi sudah cukup, hanya tes/review. **AC:** Waktu sukses terakhir dan data basi dibedakan dari waktu membuka dashboard. | Uji kasus normal dan negatif: Offline/kuota → status stale dan retry; rejected permanen ditangani tanpa menghambat checkout; capture output/DB before-after or read-only query. | Keputusan terkait pada REQUIREMENTS/PRD; tidak ada aturan baru untuk regresi baseline. ; Mandatory only if approved; AC, review and scope gate required. |

### V2-WP-043 — Konfigurasi Looker Studio Manajer dan Owner

- Prompt ID: `V2-WPP-043`; fase primer `PH-08`; fase terkait PH-08; modul/menu: Monitoring Online.
- Existing: Looker produksi belum terverifikasi.
- Target perubahan / scope: Satu konfigurasi dua profil dan dataset grafik/periode/target; bukan custom backend. Rahmat menyiapkan dataset bila diperlukan; Manajer 5 kelompok dan Owner 3, read-only, akses silang ditolak, last sync jelas; target penjualan hanya bila disetujui.
- PIC utama: Naazmi; reviewer: Rahmat. PIC asal tetap dicatat pada subtask; reviewer backend untuk kontrak/data, QA untuk UI dan release evidence.
- Prioritas: P1; readiness: **BLOCKED**; progres awal: Backlog.
- Requirement: CT-04, FR-047, FR-048, FR-049, FR-070, FR-071, FR-072; Feature: FEAT-ON-01, FEAT-ON-02, FEAT-ON-03, FEAT-ON-04, FEAT-ON-05; Gap: GAP-095, GAP-096, GAP-097, GAP-098, GAP-099.
- Dependensi paket: V2-WP-014, V2-WP-042.
- Estimasi: 25–45 jam total legacy (bukan estimasi kalender, revisi setelah spike).
- Syarat pembukaan: selesaikan dependensi paket yang relevan, review kontrak, dan keputusan bisnis pada subtask; DEFERRED memerlukan persetujuan scope. Untuk bagian provisional, hanya audit/fixture dengan izin; produksi tetap ditahan.
- Out of scope dan bukti: ketentuan bersama §4; tidak menambah fitur di luar subtask.
- Hasil minimum: seluruh subtask dalam scope yang disetujui memenuhi AC dan bukti di bawah; yang tidak dipilih tetap tercatat sebagai deferred dengan keputusan, bukan Done.

| Subtask / PIC asal | Scope dan acceptance criteria (legacy) | Pengujian minimum | Dependensi bisnis / syarat produksi |
| --- | --- | --- | --- |
| V2-TASK-174 — Siapkan domain Dashboard Manajer / Rahmat | Periksa sumber data dan permission platform; setelah gate buat dataset/query/definisi indikator terbatas untuk: Dataset terperinci Manajer hanya sesuai scope; audit akun dan akses data pribadi. Reuse existing, migrasi hanya di fixture setelah review; jangan membuat UI baru. E20 E44 CTX; audit GAP-095 UNVERIFIED; PoC Looker Studio hanya laporan koordinator; data sales Sheets tidak membuktikan dashboard produksi dan pemisahan akses. **AC:** Profil rinci read-only hanya menampilkan data yang berwenang. (bukti domain; belum acceptance UI). | Unit/integration: validasi input, role, replay, fixture dan kasus gagal Offline/kuota → status stale dan retry; rejected permanen ditangani tanpa menghambat checkout; compare DB/result. | BIZ-21; BIZ-22; BIZ-21,22; scope online; scope dan kontrak terkait wajib direview. ; Approved scope/contract, data migration and domain tests; no enable before feature acceptance. |
| V2-TASK-176 — Siapkan domain Executive dashboard Owner / Rahmat | Periksa sumber data dan permission platform; setelah gate buat dataset/query/definisi indikator terbatas untuk: Dataset Owner agregat; larang drill-through ke detail member/kasir yang tidak diizinkan. Reuse existing, migrasi hanya di fixture setelah review; jangan membuat UI baru. E20 E44 CTX; audit GAP-096 UNVERIFIED; PoC Looker Studio hanya laporan koordinator; data sales Sheets tidak membuktikan dashboard produksi dan pemisahan akses. **AC:** Profil ringkas read-only dengan akses terpisah dari Manajer. (bukti domain; belum acceptance UI). | Unit/integration: validasi input, role, replay, fixture dan kasus gagal Offline/kuota → status stale dan retry; rejected permanen ditangani tanpa menghambat checkout; compare DB/result. | BIZ-21; BIZ-22; BIZ-21,22; scope online; scope dan kontrak terkait wajib direview. ; Approved scope/contract, data migration and domain tests; no enable before feature acceptance. |
| V2-TASK-175 — Hubungkan dan uji Dashboard Manajer / Naazmi | Hubungkan satu alur UI/read model ke kontrak terreview (atau verifikasi UI existing); gunakan komponen existing, error/loading/empty dan izin. Dataset terperinci Manajer hanya sesuai scope; audit akun dan akses data pribadi. Jangan mengubah domain contract atau membuat role grant. **AC:** Profil rinci read-only hanya menampilkan data yang berwenang. | UI integration and direct API negative; Offline/kuota → status stale dan retry; rejected permanen ditangani tanpa menghambat checkout; compare UI with backend output. | BIZ-21; BIZ-22; BIZ-21,22; scope online; scope dan kontrak terkait wajib direview. ; Feature AC and mandatory UAT; evidence from approved scope. |
| V2-TASK-177 — Hubungkan dan uji Executive dashboard Owner / Naazmi | Hubungkan satu alur UI/read model ke kontrak terreview (atau verifikasi UI existing); gunakan komponen existing, error/loading/empty dan izin. Dataset Owner agregat; larang drill-through ke detail member/kasir yang tidak diizinkan. Jangan mengubah domain contract atau membuat role grant. **AC:** Profil ringkas read-only dengan akses terpisah dari Manajer. | UI integration and direct API negative; Offline/kuota → status stale dan retry; rejected permanen ditangani tanpa menghambat checkout; compare UI with backend output. | BIZ-21; BIZ-22; BIZ-21,22; scope online; scope dan kontrak terkait wajib direview. ; Feature AC and mandatory UAT; evidence from approved scope. |
| V2-TASK-178 — Siapkan domain Grafik dan persentase performa / Rahmat | Periksa sumber data dan permission platform; setelah gate buat dataset/query/definisi indikator terbatas untuk: Grafik memakai periode dan penyebut yang sama; label data stale. Reuse existing, migrasi hanya di fixture setelah review; jangan membuat UI baru. E20 E44 CTX; audit GAP-097 UNVERIFIED; PoC Looker Studio hanya laporan koordinator; data sales Sheets tidak membuktikan dashboard produksi dan pemisahan akses. **AC:** Grafik cocok dengan dataset, denominator jelas, nol tidak menimbulkan persentase palsu. (bukti domain; belum acceptance UI). | Unit/integration: validasi input, role, replay, fixture dan kasus gagal Offline/kuota → status stale dan retry; rejected permanen ditangani tanpa menghambat checkout; compare DB/result. | BIZ-21; BIZ-21,22; scope online; scope dan kontrak terkait wajib direview. ; Approved scope/contract, data migration and domain tests; no enable before feature acceptance. |
| V2-TASK-182 — Siapkan domain Target penjualan / Rahmat | Periksa sumber data dan permission platform; setelah gate buat dataset/query/definisi indikator terbatas untuk: Ambil target dari sumber yang disahkan, tidak menyediakan remote edit. Reuse existing, migrasi hanya di fixture setelah review; jangan membuat UI baru. E20 E44 CTX; audit GAP-099 UNVERIFIED; PoC Looker Studio hanya laporan koordinator; data sales Sheets tidak membuktikan dashboard produksi dan pemisahan akses. **AC:** Target hanya ditampilkan dari sumber yang disahkan; tidak ada remote write. (bukti domain; belum acceptance UI). | Unit/integration: validasi input, role, replay, fixture dan kasus gagal Offline/kuota → status stale dan retry; rejected permanen ditangani tanpa menghambat checkout; compare DB/result. | BIZ-21; BIZ-21,22; scope online; scope dan kontrak terkait wajib direview. ; Approved scope/contract, data migration and domain tests; no enable before feature acceptance. |
| V2-TASK-179 — Hubungkan dan uji Grafik dan persentase performa / Naazmi | Hubungkan satu alur UI/read model ke kontrak terreview (atau verifikasi UI existing); gunakan komponen existing, error/loading/empty dan izin. Grafik memakai periode dan penyebut yang sama; label data stale. Jangan mengubah domain contract atau membuat role grant. **AC:** Grafik cocok dengan dataset, denominator jelas, nol tidak menimbulkan persentase palsu. | UI integration and direct API negative; Offline/kuota → status stale dan retry; rejected permanen ditangani tanpa menghambat checkout; compare UI with backend output. | BIZ-21; BIZ-21,22; scope online; scope dan kontrak terkait wajib direview. ; Feature AC and mandatory UAT; evidence from approved scope. |
| V2-TASK-183 — Hubungkan dan uji Target penjualan / Naazmi | Hubungkan satu alur UI/read model ke kontrak terreview (atau verifikasi UI existing); gunakan komponen existing, error/loading/empty dan izin. Ambil target dari sumber yang disahkan, tidak menyediakan remote edit. Jangan mengubah domain contract atau membuat role grant. **AC:** Target hanya ditampilkan dari sumber yang disahkan; tidak ada remote write. | UI integration and direct API negative; Offline/kuota → status stale dan retry; rejected permanen ditangani tanpa menghambat checkout; compare UI with backend output. | BIZ-21; BIZ-21,22; scope online; scope dan kontrak terkait wajib direview. ; Feature AC and mandatory UAT; evidence from approved scope. |
| V2-TASK-180 — Siapkan domain Perbandingan antarperiode / Rahmat | Periksa sumber data dan permission platform; setelah gate buat dataset/query/definisi indikator terbatas untuk: Bandingkan periode sepadan, tampilkan basis dan data yang belum sinkron. Reuse existing, migrasi hanya di fixture setelah review; jangan membuat UI baru. E20 E44 CTX; audit GAP-098 UNVERIFIED; PoC Looker Studio hanya laporan koordinator; data sales Sheets tidak membuktikan dashboard produksi dan pemisahan akses. **AC:** Periode pembanding konsisten dan data belum sinkron ditandai. (bukti domain; belum acceptance UI). | Unit/integration: validasi input, role, replay, fixture dan kasus gagal Offline/kuota → status stale dan retry; rejected permanen ditangani tanpa menghambat checkout; compare DB/result. | BIZ-21; BIZ-21,22; scope online; scope dan kontrak terkait wajib direview. ; Approved scope/contract, data migration and domain tests; no enable before feature acceptance. |
| V2-TASK-181 — Hubungkan dan uji Perbandingan antarperiode / Naazmi | Hubungkan satu alur UI/read model ke kontrak terreview (atau verifikasi UI existing); gunakan komponen existing, error/loading/empty dan izin. Bandingkan periode sepadan, tampilkan basis dan data yang belum sinkron. Jangan mengubah domain contract atau membuat role grant. **AC:** Periode pembanding konsisten dan data belum sinkron ditandai. | UI integration and direct API negative; Offline/kuota → status stale dan retry; rejected permanen ditangani tanpa menghambat checkout; compare UI with backend output. | BIZ-21; BIZ-21,22; scope online; scope dan kontrak terkait wajib direview. ; Feature AC and mandatory UAT; evidence from approved scope. |

### V2-WP-044 — Evaluasi integrasi opsional Telegram dan Drive

- Prompt ID: `V2-WPP-044`; fase primer `PH-08`; fase terkait PH-08; modul/menu: Monitoring Online.
- Existing: Belum disetujui.
- Target perubahan / scope: Keduanya studi kelayakan opsional, bukan satu implementasi. Pisahkan evaluasi notifikasi dan backup terenkripsi; jangan aktifkan tanpa scope, kuota, privasi, pemulihan dan approval.
- PIC utama: David; reviewer: Rahmat. PIC asal tetap dicatat pada subtask; reviewer backend untuk kontrak/data, QA untuk UI dan release evidence.
- Prioritas: P2; readiness: **DEFERRED**; progres awal: Backlog.
- Requirement: CT-03, FR-073, FR-074, NFR-03, NFR-04, NFR-06; Feature: FEAT-ON-07, FEAT-ON-08; Gap: GAP-101, GAP-102.
- Dependensi paket: .
- Estimasi: 4–6 jam total legacy (bukan estimasi kalender, revisi setelah spike).
- Syarat pembukaan: selesaikan dependensi paket yang relevan, review kontrak, dan keputusan bisnis pada subtask; DEFERRED memerlukan persetujuan scope. Untuk bagian provisional, hanya audit/fixture dengan izin; produksi tetap ditahan.
- Out of scope dan bukti: ketentuan bersama §4; tidak menambah fitur di luar subtask.
- Hasil minimum: seluruh subtask dalam scope yang disetujui memenuhi AC dan bukti di bawah; yang tidak dipilih tetap tercatat sebagai deferred dengan keputusan, bukan Done.

| Subtask / PIC asal | Scope dan acceptance criteria (legacy) | Pengujian minimum | Dependensi bisnis / syarat produksi |
| --- | --- | --- | --- |
| V2-TASK-185 — Evaluasi Telegram Bot / David | Evaluasi kebutuhan dan gap nyata, biaya, keamanan, SOP. Tidak implementasi, tidak mengaktifkan fitur. Notifikasi operasional terpilih dengan rate limit, redaksi dan opt-in; tidak mengirim data member/secret. **AC:** Notifikasi hanya data yang diizinkan; tidak menghambat transaksi lokal. Hanya spesifikasi/rekomendasi sampai review. | Review bukti kebutuhan, risiko dan opsi; tidak runtime | BIZ-21; scope baru wajib disahkan ; Buka hanya lewat persetujuan perubahan scope. |
| V2-TASK-186 — Evaluasi Backup terenkripsi Google Drive / David | Evaluasi kebutuhan dan gap nyata, biaya, keamanan, SOP. Tidak implementasi, tidak mengaktifkan fitur. Enkripsi backup sebelum upload, uji kunci/restore dan retensi; bukan pengganti backup lokal. **AC:** Enkripsi, akses, kuota dan restore diuji; bukan pengganti backup lokal. Hanya spesifikasi/rekomendasi sampai review. | Review bukti kebutuhan, risiko dan opsi; tidak runtime | BIZ-21; scope baru wajib disahkan ; Buka hanya lewat persetujuan perubahan scope. |

### V2-WP-045 — Konfigurasi printer dan uji perangkat toko/installer

- Prompt ID: `V2-WPP-045`; fase primer `PH-09`; fase terkait PH-09; modul/menu: Desktop, Pengaturan dan Keamanan.
- Existing: Adapter virtual dan installer demo existing.
- Target perubahan / scope: Satu sesi hardware nyata, konfigurasi dan bukti installer; Syafroni/Rahmat membantu. Uji PC Windows, scanner, printer thermal, drawer, offline, restart, upgrade dan data/config tidak tertimpa; jangan menyatakan produksi jika perangkat belum tersedia.
- PIC utama: Naazmi; reviewer: Syafroni. PIC asal tetap dicatat pada subtask; reviewer backend untuk kontrak/data, QA untuk UI dan release evidence.
- Prioritas: P0; readiness: **BLOCKED**; progres awal: Backlog.
- Requirement: DM-05, FR-030, FR-068, NFR-01, NFR-07; Feature: FEAT-CS-01, FEAT-CS-10, FEAT-SE-04, FEAT-SE-09; Gap: GAP-088, GAP-105.
- Dependensi paket: V2-WP-002, V2-WP-003, V2-WP-011.
- Estimasi: 6–10 jam total legacy (bukan estimasi kalender, revisi setelah spike).
- Syarat pembukaan: selesaikan dependensi paket yang relevan, review kontrak, dan keputusan bisnis pada subtask; DEFERRED memerlukan persetujuan scope. Untuk bagian provisional, hanya audit/fixture dengan izin; produksi tetap ditahan.
- Out of scope dan bukti: ketentuan bersama §4; tidak menambah fitur di luar subtask.
- Hasil minimum: seluruh subtask dalam scope yang disetujui memenuhi AC dan bukti di bawah; yang tidak dipilih tetap tercatat sebagai deferred dengan keputusan, bukan Done.

| Subtask / PIC asal | Scope dan acceptance criteria (legacy) | Pengujian minimum | Dependensi bisnis / syarat produksi |
| --- | --- | --- | --- |
| V2-TASK-189 — Validasi/selesaikan Konfigurasi printer / Syafroni | Verifikasi fungsi yang ada dan tutup gap terukur setelah kontrak; Pilih perangkat/adapter yang diuji, cetak test slip tanpa sale. E16 E22; audit GAP-088 UNVERIFIED; Print service virtual; pengaturan identitas toko/logo/tagline dan perangkat final belum terbukti. Fondasi reusable bukan bukti fungsi target.; gunakan fixture; jika implementasi sudah cukup, hanya tes/review. **AC:** Printer tujuan dapat dipilih/diuji sesuai desain; gagal cetak tidak membatalkan sale. | Uji kasus normal dan negatif: Tidak sah → 401/403 tanpa mutasi; path berbahaya/cadangan rusak → tolak; capture output/DB before-after or read-only query. | BIZ-20; BIZ-20; contoh struk; scope dan kontrak terkait wajib direview. ; Mandatory only if approved; AC, review and scope gate required. |
| V2-TASK-193 — Uji PC toko, scanner, printer, cash drawer dan installer / Naazmi | Test authorized PC cold offline, installer fresh/upgrade, scanner leading zero and focus, real printer/reprint, drawer behavior only if SOP. Record startup/memory/disk without fixed invented targets. **AC:** Physical model/driver/Windows, results and blockers documented; no data loss on upgrade. | Offline cold start, two shifts, printer disconnected and reprint, restore copy; benchmark | BIZ-20, BIZ-24; permission physical hardware ; Pass on actual target and approved deployment. |

### V2-WP-046 — Staging, mapping dan rekonsiliasi migrasi Ritelteam

- Prompt ID: `V2-WPP-046`; fase primer `PH-09`; fase terkait PH-09; modul/menu: Migrasi.
- Existing: Ekspor Ritelteam belum diverifikasi.
- Target perubahan / scope: Mapping ekspor dan saldo memerlukan review bisnis tersendiri. Izin data, schema mapping, SKU/barcode/unit/supplier/stok/harga/member/piutang, duplikat dan selisih; gunakan sampel tersamarkan.
- PIC utama: David; reviewer: Rahmat. PIC asal tetap dicatat pada subtask; reviewer backend untuk kontrak/data, QA untuk UI dan release evidence.
- Prioritas: P0; readiness: **BLOCKED**; progres awal: Backlog.
- Requirement: DM-01, DM-02, DM-03; Feature: FEAT-IV-01, FEAT-MB-01, FEAT-PD-01; Gap: GAP-104.
- Dependensi paket: V2-WP-002, V2-WP-011.
- Estimasi: 4–6 jam total legacy (bukan estimasi kalender, revisi setelah spike).
- Syarat pembukaan: selesaikan dependensi paket yang relevan, review kontrak, dan keputusan bisnis pada subtask; DEFERRED memerlukan persetujuan scope. Untuk bagian provisional, hanya audit/fixture dengan izin; produksi tetap ditahan.
- Out of scope dan bukti: ketentuan bersama §4; tidak menambah fitur di luar subtask.
- Hasil minimum: seluruh subtask dalam scope yang disetujui memenuhi AC dan bukti di bawah; yang tidak dipilih tetap tercatat sebagai deferred dengan keputusan, bukan Done.

| Subtask / PIC asal | Scope dan acceptance criteria (legacy) | Pengujian minimum | Dependensi bisnis / syarat produksi |
| --- | --- | --- | --- |
| V2-TASK-190 — Siapkan staging dan mapping ekspor Ritelteam / David | Create dry-run staging row map, validate SKU/barcode/price/stock, supplier/member if approved; unknown and duplicates quarantined. **AC:** Reconciliation report per row, no silent defaults; repeat import no duplicates. | Fixture malformed and duplicate row, leading-zero barcode, missing FK, unknown HPP | BIZ-18, BIZ-19; export authorized and mapping approved ; Authorized sample, mapping and reconciliation signed. |

### V2-WP-047 — Rehearsal migrasi dan rollback

- Prompt ID: `V2-WPP-047`; fase primer `PH-09`; fase terkait PH-09; modul/menu: Migrasi.
- Existing: Migrasi SQLite existing; cutover Ritelteam belum terbukti.
- Target perubahan / scope: Eksekusi pada salinan setelah mapping review; berbeda dari desain. Backup pre-migration, dry run, backfill, rekonsiliasi, rollback dan repeatability; tidak menyentuh produksi.
- PIC utama: Rahmat; reviewer: Naazmi. PIC asal tetap dicatat pada subtask; reviewer backend untuk kontrak/data, QA untuk UI dan release evidence.
- Prioritas: P0; readiness: **BLOCKED**; progres awal: Backlog.
- Requirement: DM-02, DM-03, DM-04, NFR-06, NFR-07; Feature: FEAT-SE-07, FEAT-SE-08; Gap: GAP-104, GAP-106.
- Dependensi paket: V2-WP-005, V2-WP-046.
- Estimasi: 4–6 jam total legacy (bukan estimasi kalender, revisi setelah spike).
- Syarat pembukaan: selesaikan dependensi paket yang relevan, review kontrak, dan keputusan bisnis pada subtask; DEFERRED memerlukan persetujuan scope. Untuk bagian provisional, hanya audit/fixture dengan izin; produksi tetap ditahan.
- Out of scope dan bukti: ketentuan bersama §4; tidak menambah fitur di luar subtask.
- Hasil minimum: seluruh subtask dalam scope yang disetujui memenuhi AC dan bukti di bawah; yang tidak dipilih tetap tercatat sebagai deferred dengan keputusan, bukan Done.

| Subtask / PIC asal | Scope dan acceptance criteria (legacy) | Pengujian minimum | Dependensi bisnis / syarat produksi |
| --- | --- | --- | --- |
| V2-TASK-191 — Rehearsal migrasi pada salinan dan rollback / Rahmat | Create consistent backup, run reviewed migrations only on isolated copy, backfill and compare counts/totals/FK, simulate failure and restore. **AC:** Report source/target counts and discrepancies, rollback preserves original; no migration real DB. | Empty/v4 copy migration, corruption/interrupt, rollback, integrity_check/foreign_key_check | BIZ-19; scope/mapping approved; copy and binary compatibility ; Pengelola approves reconciliation and runbook. |

### V2-WP-048 — Regresi kandidat rilis dan UAT teknis

- Prompt ID: `V2-WPP-048`; fase primer `PH-09`; fase terkait PH-09; modul/menu: Lintas modul.
- Existing: 507/507 historis bukan hasil saat ini.
- Target perubahan / scope: Satu release suite terpin setelah mandatory scope, hardware dan rehearsal. Jalankan seluruh suite existing relevan, tes fitur wajib dan negative paths; matriks bukti commit/installer/fixture; jangan menutup gate dari tes parsial.
- PIC utama: Naazmi; reviewer: Rahmat. PIC asal tetap dicatat pada subtask; reviewer backend untuk kontrak/data, QA untuk UI dan release evidence.
- Prioritas: P0; readiness: **BLOCKED**; progres awal: Backlog.
- Requirement: CT-05, NFR-01, NFR-02, NFR-03, NFR-04, NFR-05, NFR-06, NFR-07, NFR-08; Feature: —; Gap: GAP-107.
- Dependensi paket: V2-WP-003, V2-WP-004, V2-WP-005, V2-WP-006, V2-WP-008, V2-WP-009, V2-WP-010, V2-WP-039, V2-WP-045, V2-WP-047.
- Estimasi: 4–6 jam total legacy (bukan estimasi kalender, revisi setelah spike).
- Syarat pembukaan: selesaikan dependensi paket yang relevan, review kontrak, dan keputusan bisnis pada subtask; DEFERRED memerlukan persetujuan scope. Untuk bagian provisional, hanya audit/fixture dengan izin; produksi tetap ditahan.
- Out of scope dan bukti: ketentuan bersama §4; tidak menambah fitur di luar subtask.
- Hasil minimum: seluruh subtask dalam scope yang disetujui memenuhi AC dan bukti di bawah; yang tidak dipilih tetap tercatat sebagai deferred dengan keputusan, bukan Done.

| Subtask / PIC asal | Scope dan acceptance criteria (legacy) | Pengujian minimum | Dependensi bisnis / syarat produksi |
| --- | --- | --- | --- |
| V2-TASK-194 — Jalankan suite regresi kandidat rilis terpin / Naazmi | Run backend/frontend/desktop suite, typecheck/build and required per-feature GWT incl payment/stock/permissions; freeze mandatory ID list. Dependency on every mandatory feature task added after scope review (not on optional all 103). **AC:** All mandatory AC actual evidence and no unresolved critical risk; FAIL/blocker retained; approved deferrals. | Record commands, SHA, environment, counts only actual, negative/hardware tests linked | Scope mandatory approved, candidate build reviewed ; Required for GO; historical 507/507 not enough. |

### V2-WP-049 — Pelatihan operator, UAT pengelola dan GO/NO-GO

- Prompt ID: `V2-WPP-049`; fase primer `PH-09`; fase terkait PH-09; modul/menu: Lintas modul.
- Existing: Demo TASK-036 bukan GO produksi.
- Target perubahan / scope: Satu keputusan cutover setelah pelatihan dan UAT; tetap dua gate eksplisit. Naazmi memimpin UAT; pengelola mengesahkan hasil dan rollback/fallback. Tidak cutover jika satu gate kritis gagal. Januari bersyarat.
- PIC utama: David; reviewer: Naazmi. PIC asal tetap dicatat pada subtask; reviewer backend untuk kontrak/data, QA untuk UI dan release evidence.
- Prioritas: P0; readiness: **BLOCKED**; progres awal: Backlog.
- Requirement: CT-05, DM-04, DM-05, FR-031, FR-032, NFR-06, NFR-07; Feature: —; Gap: GAP-107.
- Dependensi paket: V2-WP-005, V2-WP-045, V2-WP-047, V2-WP-048, V2-WP-051.
- Estimasi: 5–7 jam total legacy (bukan estimasi kalender, revisi setelah spike).
- Syarat pembukaan: selesaikan dependensi paket yang relevan, review kontrak, dan keputusan bisnis pada subtask; DEFERRED memerlukan persetujuan scope. Untuk bagian provisional, hanya audit/fixture dengan izin; produksi tetap ditahan.
- Out of scope dan bukti: ketentuan bersama §4; tidak menambah fitur di luar subtask.
- Hasil minimum: seluruh subtask dalam scope yang disetujui memenuhi AC dan bukti di bawah; yang tidak dipilih tetap tercatat sebagai deferred dengan keputusan, bukan Done.

| Subtask / PIC asal | Scope dan acceptance criteria (legacy) | Pengujian minimum | Dependensi bisnis / syarat produksi |
| --- | --- | --- | --- |
| V2-TASK-195 — Latih operator dan uji alur dengan pengelola / Naazmi | Use scope-approved training fixtures, SOP shift, scan, payment ambiguity, stock correction and rollback drill; capture acceptance/feedback. **AC:** UAT signed or rejected; unknown rules remain pending; no fake approval. | Operator runs normal/failure scenarios; record evidence and unresolved risks | BIZ-23 and authorized operator UAT schedule ; Pengelola accepts operational SOP/mandatory scope. |
| V2-TASK-196 — Putuskan GO/NO-GO dan cutover bersyarat / David | Review release SHA/artifact hash, results, data reconciliation, rollback, old subscription fallback, actual cutover date and signoff. No production actions in draft. **AC:** Decision written GO only if all gates pass; otherwise NO-GO with action/owner. | Review release checklist and evidence completeness; rehearse rollback separately | BIZ-23; approval pengelola, mandatory scope, no critical blockers ; Written approval and rollback plan; January only conditional. |

### V2-WP-050 — Evaluasi retur, void, refund dan dashboard custom

- Prompt ID: `V2-WPP-050`; fase primer `PH-10`; fase terkait PH-10; modul/menu: Kasir dan Pembayaran, Monitoring Online.
- Existing: SOP retur/refund dan kebutuhan custom dashboard pending.
- Target perubahan / scope: Studi scope lanjutan, bukan implementasi. Jika retur wajib operasional, eskalasi scope sebelum GO; Apps Script receiver berbeda dari custom dashboard.
- PIC utama: David; reviewer: Rahmat. PIC asal tetap dicatat pada subtask; reviewer backend untuk kontrak/data, QA untuk UI dan release evidence.
- Prioritas: P2; readiness: **DEFERRED**; progres awal: Backlog.
- Requirement: BR-19, CT-03, CT-04, FR-047, FR-048, FR-050, FR-075; Feature: FEAT-CS-13, FEAT-ON-09; Gap: GAP-052, GAP-103.
- Dependensi paket: .
- Estimasi: 4–6 jam total legacy (bukan estimasi kalender, revisi setelah spike).
- Syarat pembukaan: selesaikan dependensi paket yang relevan, review kontrak, dan keputusan bisnis pada subtask; DEFERRED memerlukan persetujuan scope. Untuk bagian provisional, hanya audit/fixture dengan izin; produksi tetap ditahan.
- Out of scope dan bukti: ketentuan bersama §4; tidak menambah fitur di luar subtask.
- Hasil minimum: seluruh subtask dalam scope yang disetujui memenuhi AC dan bukti di bawah; yang tidak dipilih tetap tercatat sebagai deferred dengan keputusan, bukan Done.

| Subtask / PIC asal | Scope dan acceptance criteria (legacy) | Pengujian minimum | Dependensi bisnis / syarat produksi |
| --- | --- | --- | --- |
| V2-TASK-197 — Evaluasi Retur void refund / David | Evaluasi kebutuhan dan gap nyata, biaya, keamanan, SOP. Tidak implementasi, tidak mengaktifkan fitur. Dokumentasikan SOP retur/void/refund dan reversal yang direferensikan; tidak hapus histori atau aktifkan tanpa approval. **AC:** SOP dan otorisasi disahkan sebelum pengembangan; histori tidak dihapus. Hanya spesifikasi/rekomendasi sampai review. | Review bukti kebutuhan, risiko dan opsi; tidak runtime | Keputusan terkait pada REQUIREMENTS/PRD; tidak ada aturan baru untuk regresi baseline.; scope baru wajib disahkan ; Buka hanya lewat persetujuan perubahan scope. |
| V2-TASK-198 — Evaluasi Custom dashboard Apps Script / David | Evaluasi kebutuhan dan gap nyata, biaya, keamanan, SOP. Tidak implementasi, tidak mengaktifkan fitur. Evaluasi gap Looker nyata, kebutuhan/biaya/akses; custom dashboard tetap deferred. **AC:** Hanya dipilih jika Looker Studio tidak memenuhi kebutuhan dan review biaya/keamanan lulus. Hanya spesifikasi/rekomendasi sampai review. | Review bukti kebutuhan, risiko dan opsi; tidak runtime | BIZ-21; BIZ-22; scope baru wajib disahkan ; Buka hanya lewat persetujuan perubahan scope. |

### V2-WP-051 — Runbook dukungan dan triage pascarilis

- Prompt ID: `V2-WPP-051`; fase primer `PH-10`; fase terkait PH-10; modul/menu: Lintas modul.
- Existing: Handover draft dan risiko existing.
- Target perubahan / scope: Satu runbook sebelum cutover, bukan fitur baru. 
- PIC utama: Naazmi; reviewer: David. PIC asal tetap dicatat pada subtask; reviewer backend untuk kontrak/data, QA untuk UI dan release evidence.
- Prioritas: P1; readiness: **READY**; progres awal: Backlog.
- Requirement: CT-03, CT-05, NFR-06, NFR-07; Feature: —; Gap: —.
- Dependensi paket: .
- Estimasi: 2–3 jam total legacy (bukan estimasi kalender, revisi setelah spike).
- Syarat pembukaan: selesaikan dependensi paket yang relevan, review kontrak, dan keputusan bisnis pada subtask; DEFERRED memerlukan persetujuan scope. Untuk bagian provisional, hanya audit/fixture dengan izin; produksi tetap ditahan.
- Out of scope dan bukti: ketentuan bersama §4; tidak menambah fitur di luar subtask.
- Hasil minimum: seluruh subtask dalam scope yang disetujui memenuhi AC dan bukti di bawah; yang tidak dipilih tetap tercatat sebagai deferred dengan keputusan, bukan Done.

| Subtask / PIC asal | Scope dan acceptance criteria (legacy) | Pengujian minimum | Dependensi bisnis / syarat produksi |
| --- | --- | --- | --- |
| V2-TASK-199 — Susun runbook dukungan dan triage pascarilis / Naazmi | Prepare severity triage, issue/evidence redaction, backup owner, metrics, review cadence, and escalation route; no production monitoring today. **AC:** Document who handles incident and how to collect evidence without private data. | Walk tabletop scenario printer failure and backup issue | Operational cadence after approval; plan independent ; Runbook reviewed before GO; execution after GO. |

### V2-WP-052 — Evaluasi penggunaan dan optimasi pascarilis

- Prompt ID: `V2-WPP-052`; fase primer `PH-10`; fase terkait PH-10; modul/menu: Lintas modul.
- Existing: Belum ada produksi terverifikasi.
- Target perubahan / scope: Pekerjaan berdasarkan bukti setelah GO. 
- PIC utama: David; reviewer: Naazmi. PIC asal tetap dicatat pada subtask; reviewer backend untuk kontrak/data, QA untuk UI dan release evidence.
- Prioritas: P2; readiness: **DEFERRED**; progres awal: Backlog.
- Requirement: CT-03, NFR-07, NFR-08; Feature: FEAT-ON-09; Gap: GAP-103.
- Dependensi paket: V2-WP-049, V2-WP-051.
- Estimasi: 2–4 jam total legacy (bukan estimasi kalender, revisi setelah spike).
- Syarat pembukaan: selesaikan dependensi paket yang relevan, review kontrak, dan keputusan bisnis pada subtask; DEFERRED memerlukan persetujuan scope. Untuk bagian provisional, hanya audit/fixture dengan izin; produksi tetap ditahan.
- Out of scope dan bukti: ketentuan bersama §4; tidak menambah fitur di luar subtask.
- Hasil minimum: seluruh subtask dalam scope yang disetujui memenuhi AC dan bukti di bawah; yang tidak dipilih tetap tercatat sebagai deferred dengan keputusan, bukan Done.

| Subtask / PIC asal | Scope dan acceptance criteria (legacy) | Pengujian minimum | Dependensi bisnis / syarat produksi |
| --- | --- | --- | --- |
| V2-TASK-200 — Evaluasi penggunaan dan optimasi berdasarkan bukti / David | Review actual metrics and incident reports after go-live, prioritize fixes; no new app or custom dashboard absent approved gap. **AC:** Backlog justified by real usage and risk; no invented benchmarks. | Compare actual monitored metrics and regression baselines | GO, authorized production evidence ; Only after GO and explicit new scope. |

## 5. Pemetaan seluruh 200 task V2 legacy

Task ID/Prompt ID lama tidak aktif sebagai unit tracker V2; tetap referensi audit. Kolom subtask = judul dan ID lama; PIC asal dan PIC paket dibedakan. Semua status mapping adalah CONSOLIDATED atau DEFERRED; bukan status progres.

| Task ID lama | Prompt lama | Package ID | Subtask | Requirement ID | Feature ID | Gap ID | PIC asal → PIC paket | Alasan penggabungan | Status pemetaan |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| V2-TASK-001 | V2-P001 | V2-WP-001 | Rekonsiliasi dokumen dan tracker V2 | CT-01, CT-02, CT-03, CT-04, CT-05, NFR-08 | — | — | David → David | Satu keluaran review dokumen dan struktur tracker, tanpa mengubah sheet. | CONSOLIDATED |
| V2-TASK-002 | V2-P002 | V2-WP-002 | Siapkan izin, checklist dan bukti observasi | CT-02, CT-05, DM-01, DM-05 | — | GAP-104, GAP-105, GAP-107 | Naazmi → David | Satu agenda observasi dan register keputusan; Naazmi mendampingi bukti, Rahmat perangkat, Syafroni UI. | CONSOLIDATED |
| V2-TASK-003 | V2-P003 | V2-WP-002 | Validasi topologi, role dan perangkat | CT-02, DM-05, FR-042, FR-043, NFR-03, NFR-07 | FEAT-SE-01, FEAT-SE-04 | GAP-085, GAP-105 | Naazmi → David | Satu agenda observasi dan register keputusan; Naazmi mendampingi bukti, Rahmat perangkat, Syafroni UI. | CONSOLIDATED |
| V2-TASK-004 | V2-P004 | V2-WP-002 | Validasi satuan, harga, penerimaan dan opname | BR-01, BR-02, BR-03, BR-04, BR-05, BR-06, BR-07, BR-08, BR-09, BR-10, FR-002, FR-003, FR-004, FR-005, FR-006, FR-007, FR-008, FR-009, FR-010, FR-011, FR-012, FR-014, FR-015, FR-016, FR-017, FR-018, FR-020, FR-021 | — | — | David → David | Satu agenda observasi dan register keputusan; Naazmi mendampingi bukti, Rahmat perangkat, Syafroni UI. | CONSOLIDATED |
| V2-TASK-005 | V2-P005 | V2-WP-002 | Validasi pembayaran, member dan setoran | BR-11, BR-12, BR-13, BR-14, BR-15, BR-16, BR-17, BR-19, FR-027, FR-028, FR-032, FR-034, FR-035, FR-036, FR-037, FR-038, FR-039, FR-040, FR-041, FR-050 | — | — | David → David | Satu agenda observasi dan register keputusan; Naazmi mendampingi bukti, Rahmat perangkat, Syafroni UI. | CONSOLIDATED |
| V2-TASK-006 | V2-P006 | V2-WP-002 | Validasi ekspor, laporan dan target cutover | CT-03, CT-04, CT-05, DM-01, DM-02, DM-03, DM-04, FR-047, FR-048 | FEAT-ON-01, FEAT-ON-02 | GAP-104, GAP-107 | David → David | Satu agenda observasi dan register keputusan; Naazmi mendampingi bukti, Rahmat perangkat, Syafroni UI. | CONSOLIDATED |
| V2-TASK-007 | V2-P007 | V2-WP-003 | Revalidasi HEAD dan risiko PR #59 | NFR-01, NFR-02, NFR-03, NFR-05, NFR-06, NFR-07 | — | — | Naazmi → Naazmi | Satu baseline bukti terpin dan fixture isolasi; smoke memakai fixture yang sama. | CONSOLIDATED |
| V2-TASK-008 | V2-P008 | V2-WP-003 | Siapkan fixture sandbox dan protokol bukti | NFR-01, NFR-02, NFR-05, NFR-06 | FEAT-SE-09 | GAP-093 | Naazmi → Naazmi | Satu baseline bukti terpin dan fixture isolasi; smoke memakai fixture yang sama. | CONSOLIDATED |
| V2-TASK-009 | V2-P009 | V2-WP-003 | Uji smoke cold start offline dan pemulihan proses | CT-01, NFR-01, NFR-02, NFR-07 | FEAT-CS-04, FEAT-CS-12, FEAT-SE-10 | GAP-043, GAP-051, GAP-094 | Naazmi → Naazmi | Satu baseline bukti terpin dan fixture isolasi; smoke memakai fixture yang sama. | CONSOLIDATED |
| V2-TASK-010 | V2-P010 | V2-WP-006 | Reproduksi Excel overwrite race pada fixture | FR-066, NFR-03 | FEAT-RP-10 | GAP-083 | Naazmi → Rahmat | Satu risiko file dan satu jalur implementasi/test, bukan tiga prompt. | CONSOLIDATED |
| V2-TASK-011 | V2-P011 | V2-WP-006 | Rancang publication Excel yang tidak menimpa file asing | FR-066, NFR-03 | FEAT-RP-10 | GAP-083 | Rahmat → Rahmat | Satu risiko file dan satu jalur implementasi/test, bukan tiga prompt. | CONSOLIDATED |
| V2-TASK-012 | V2-P012 | V2-WP-007 | Revalidasi antrean, receiver, legacy binding dan non-sandbox config | FR-047, FR-066, NFR-03, NFR-04, NFR-05 | FEAT-ON-06, FEAT-RP-11, FEAT-SE-05 | GAP-084, GAP-089, GAP-100, GAP-106 | Rahmat → Rahmat | Kontrak identitas, receiver dan retry berkaitan langsung; pisahkan rollout online baru. | CONSOLIDATED |
| V2-TASK-013 | V2-P013 | V2-WP-004 | Review transport lokal, auth reset dan ACL sandbox | FR-042, FR-044, NFR-03, NFR-05 | FEAT-SE-01, FEAT-SE-09, FEAT-SE-10 | GAP-085, GAP-093, GAP-094 | Rahmat → Rahmat | Satu rangkaian guard, sesi, akses negatif dan bukti audit. | CONSOLIDATED |
| V2-TASK-014 | V2-P014 | V2-WP-005 | Regresi Backup lokal | NFR-06 | FEAT-SE-07 | GAP-091 | Naazmi → Naazmi | Satu fixture backup/recovery dan rekonsiliasi konfigurasi sinkronisasi. | CONSOLIDATED |
| V2-TASK-015 | V2-P015 | V2-WP-005 | Regresi Restore | DM-04, NFR-06 | FEAT-SE-08 | GAP-092 | Naazmi → Naazmi | Satu fixture backup/recovery dan rekonsiliasi konfigurasi sinkronisasi. | CONSOLIDATED |
| V2-TASK-016 | V2-P016 | V2-WP-003 | Regresi Isolasi sandbox | NFR-05 | FEAT-SE-09 | GAP-093 | Naazmi → Naazmi | Satu baseline bukti terpin dan fixture isolasi; smoke memakai fixture yang sama. | CONSOLIDATED |
| V2-TASK-017 | V2-P017 | V2-WP-004 | Regresi Login dan ganti sandi | FR-044, NFR-03 | FEAT-SE-10 | GAP-094 | Naazmi → Rahmat | Satu rangkaian guard, sesi, akses negatif dan bukti audit. | CONSOLIDATED |
| V2-TASK-018 | V2-P018 | V2-WP-009 | Revalidasi fokus scanner setelah buka shift | FR-023, NFR-08 | FEAT-CS-01 | GAP-040 | Syafroni → Naazmi | Satu alur scan→bayar→commit→recovery; Syafroni menangani fokus jika terbukti. | CONSOLIDATED |
| V2-TASK-019 | V2-P019 | V2-WP-010 | Review release scope dan rekonsiliasi DEC/AGENTS | BR-18, BR-19, CT-01, CT-02, CT-03, CT-04, CT-05, FR-050 | — | GAP-107 | David → David | Satu gate scope yang tidak menganggap hasil demo sebagai produksi. | CONSOLIDATED |
| V2-TASK-020 | V2-P020 | V2-WP-011 | Review kontrak identitas jual dan migrasi katalog | BR-01, BR-02, BR-03, DM-02, FR-001, FR-002, FR-003, FR-004, FR-005, FR-006, FR-007 | FEAT-IV-02, FEAT-PD-04, FEAT-PD-05, FEAT-PD-06, FEAT-PD-07 | GAP-011, GAP-012, GAP-013, GAP-014, GAP-033 | David → David | Satu kontrak data dan migrasi berurutan; mencegah perubahan skema per kartu. | CONSOLIDATED |
| V2-TASK-021 | V2-P021 | V2-WP-011 | Review kontrak harga, cost, pajak dan diskon | BR-04, BR-05, BR-06, BR-07, FR-008, FR-009, FR-010, FR-011, FR-012, FR-015, FR-052, FR-054 | FEAT-PD-08, FEAT-PD-09, FEAT-PD-10, FEAT-PD-11, FEAT-PD-12, FEAT-SP-03 | GAP-015, GAP-016, GAP-017, GAP-018, GAP-019, GAP-022 | David → David | Satu kontrak data dan migrasi berurutan; mencegah perubahan skema per kartu. | CONSOLIDATED |
| V2-TASK-022 | V2-P022 | V2-WP-011 | Review kontrak penerimaan, invoice, batch dan opname | BR-08, BR-09, BR-10, FR-014, FR-015, FR-016, FR-017, FR-018, FR-019, FR-020, FR-021, FR-022 | FEAT-IV-03, FEAT-SP-06, FEAT-SP-07, FEAT-SP-08, FEAT-SP-09, FEAT-SP-10, FEAT-SP-12 | GAP-025, GAP-026, GAP-027, GAP-028, GAP-029, GAP-031, GAP-034 | David → David | Satu kontrak data dan migrasi berurutan; mencegah perubahan skema per kartu. | CONSOLIDATED |
| V2-TASK-023 | V2-P023 | V2-WP-012 | Review checkout v2 dan pemulihan pembayaran eksternal | BR-11, BR-12, BR-13, FR-025, FR-026, FR-027, FR-028, FR-030, FR-031, FR-033, NFR-02 | FEAT-CS-04, FEAT-CS-05, FEAT-CS-06, FEAT-CS-07, FEAT-CS-12 | GAP-043, GAP-044, GAP-045, GAP-046, GAP-051 | Rahmat → David | Satu review batas transaksi uang/stok/member; subkontrak checkout dahulu. | CONSOLIDATED |
| V2-TASK-024 | V2-P024 | V2-WP-012 | Review model alokasi dan piutang terpisah | BR-14, BR-15, BR-16, FR-034, FR-035, FR-036, FR-037, FR-038, FR-039, FR-056, FR-057, FR-058 | FEAT-MB-01, FEAT-MB-04, FEAT-MB-07, FEAT-MB-08 | GAP-053, GAP-056, GAP-059, GAP-060 | David → David | Satu review batas transaksi uang/stok/member; subkontrak checkout dahulu. | CONSOLIDATED |
| V2-TASK-025 | V2-P025 | V2-WP-012 | Review cash ledger, supplier payment dan closing snapshot | BR-17, FR-032, FR-040, FR-041, FR-059, FR-060, FR-061 | FEAT-FN-01, FEAT-FN-02, FEAT-FN-08 | GAP-065, GAP-066, GAP-072 | David → David | Satu review batas transaksi uang/stok/member; subkontrak checkout dahulu. | CONSOLIDATED |
| V2-TASK-026 | V2-P026 | V2-WP-013 | Review permission matrix, role migration dan approval | BR-18, CT-02, FR-042, FR-043, FR-044, NFR-03 | FEAT-SE-01, FEAT-SE-10 | GAP-085, GAP-094 | David → David | Izin dan role perlu gate terpisah sebelum migrasi akun. | CONSOLIDATED |
| V2-TASK-027 | V2-P027 | V2-WP-014 | Review dataset, receiver/outbox dan akses dua profil | CT-03, CT-04, FR-047, FR-048, FR-070, FR-071, FR-072, FR-073, FR-074, FR-075, NFR-04, NFR-05 | FEAT-ON-01, FEAT-ON-02, FEAT-ON-06, FEAT-RP-11 | GAP-084, GAP-095, GAP-096, GAP-100 | Rahmat → Rahmat | Satu dataset dan pembatasan dua profil read-only; tidak membangun backend custom. | CONSOLIDATED |
| V2-TASK-028 | V2-P028 | V2-WP-011 | Review migrasi versi 4 dan strategi rehearsal | CT-05, DM-01, DM-02, DM-03, DM-04, DM-05, NFR-06, NFR-07 | — | GAP-104, GAP-105, GAP-106 | David → David | Satu kontrak data dan migrasi berurutan; mencegah perubahan skema per kartu. | CONSOLIDATED |
| V2-TASK-029 | V2-P029 | V2-WP-015 | Siapkan domain Akun dan hak akses | BR-18, FR-042, FR-043, FR-044 | FEAT-SE-01 | GAP-085 | Rahmat → Rahmat | Satu migrasi akun dan enforcement backend, tidak terpisah per izin. | CONSOLIDATED |
| V2-TASK-030 | V2-P030 | V2-WP-016 | Hubungkan dan uji Akun dan hak akses | BR-18, FR-042, FR-043, FR-044 | FEAT-SE-01 | GAP-085 | Syafroni → Syafroni | Satu shell role-specific dan pengaturan akun, bukan redesign total. | CONSOLIDATED |
| V2-TASK-031 | V2-P031 | V2-WP-015 | Migrasi role dan backend guard STOCK_CREW | BR-18, CT-02, FR-042, FR-043, NFR-03 | FEAT-SE-01 | GAP-085 | Rahmat → Rahmat | Satu migrasi akun dan enforcement backend, tidak terpisah per izin. | CONSOLIDATED |
| V2-TASK-032 | V2-P032 | V2-WP-008 | Regresi Daftar dan detail barang | FR-001, FR-023 | FEAT-PD-01 | GAP-008 | Naazmi → Naazmi | Satu fixture barang-supplier-stok untuk regresi lintas menu; periksa semua tes sumber. | CONSOLIDATED |
| V2-TASK-033 | V2-P033 | V2-WP-008 | Regresi Pencarian nama dan barcode | BR-02, FR-023, FR-024 | FEAT-PD-02 | GAP-009 | Naazmi → Naazmi | Satu fixture barang-supplier-stok untuk regresi lintas menu; periksa semua tes sumber. | CONSOLIDATED |
| V2-TASK-034 | V2-P034 | V2-WP-008 | Regresi Kategori barang | FR-001 | FEAT-PD-03 | GAP-010 | Naazmi → Naazmi | Satu fixture barang-supplier-stok untuk regresi lintas menu; periksa semua tes sumber. | CONSOLIDATED |
| V2-TASK-035 | V2-P035 | V2-WP-017 | Siapkan domain Satuan penjualan custom | BR-01, FR-002 | FEAT-PD-04 | GAP-011 | Rahmat → Rahmat | Satu identitas jual dan konversi ledger, lintas PH-03/04. | CONSOLIDATED |
| V2-TASK-036 | V2-P036 | V2-WP-018 | Hubungkan dan uji Satuan penjualan custom | BR-01, FR-002 | FEAT-PD-04 | GAP-011 | Syafroni → Syafroni | Satu formulir barang dan konversi dengan kontrak domain yang sama. | CONSOLIDATED |
| V2-TASK-037 | V2-P037 | V2-WP-017 | Siapkan domain Harga per satuan | BR-02, FR-004 | FEAT-PD-05 | GAP-012 | Rahmat → Rahmat | Satu identitas jual dan konversi ledger, lintas PH-03/04. | CONSOLIDATED |
| V2-TASK-038 | V2-P038 | V2-WP-018 | Hubungkan dan uji Harga per satuan | BR-02, FR-004 | FEAT-PD-05 | GAP-012 | Syafroni → Syafroni | Satu formulir barang dan konversi dengan kontrak domain yang sama. | CONSOLIDATED |
| V2-TASK-039 | V2-P039 | V2-WP-017 | Siapkan domain Produk paket | BR-03, FR-005, FR-006 | FEAT-PD-06 | GAP-013 | Rahmat → Rahmat | Satu identitas jual dan konversi ledger, lintas PH-03/04. | CONSOLIDATED |
| V2-TASK-040 | V2-P040 | V2-WP-018 | Hubungkan dan uji Produk paket | BR-03, FR-005, FR-006 | FEAT-PD-06 | GAP-013 | Syafroni → Syafroni | Satu formulir barang dan konversi dengan kontrak domain yang sama. | CONSOLIDATED |
| V2-TASK-041 | V2-P041 | V2-WP-017 | Siapkan domain Varian penjualan | BR-03, FR-007 | FEAT-PD-07 | GAP-014 | Rahmat → Rahmat | Satu identitas jual dan konversi ledger, lintas PH-03/04. | CONSOLIDATED |
| V2-TASK-042 | V2-P042 | V2-WP-018 | Hubungkan dan uji Varian penjualan | BR-03, FR-007 | FEAT-PD-07 | GAP-014 | Syafroni → Syafroni | Satu formulir barang dan konversi dengan kontrak domain yang sama. | CONSOLIDATED |
| V2-TASK-043 | V2-P043 | V2-WP-019 | Siapkan domain Margin dan markup | BR-04, BR-05, FR-008 | FEAT-PD-08 | GAP-015 | Rahmat → Rahmat | Satu pipeline cost/price/discount dengan snapshot dan approval. | CONSOLIDATED |
| V2-TASK-044 | V2-P044 | V2-WP-020 | Hubungkan dan uji Margin dan markup | BR-04, BR-05, FR-008 | FEAT-PD-08 | GAP-015 | Syafroni → Syafroni | Satu workflow harga barang dan review perubahan. | CONSOLIDATED |
| V2-TASK-045 | V2-P045 | V2-WP-019 | Siapkan domain Perlakuan pajak | BR-06, FR-008 | FEAT-PD-09 | GAP-016 | Rahmat → Rahmat | Satu pipeline cost/price/discount dengan snapshot dan approval. | CONSOLIDATED |
| V2-TASK-046 | V2-P046 | V2-WP-020 | Hubungkan dan uji Perlakuan pajak | BR-06, FR-008 | FEAT-PD-09 | GAP-016 | Syafroni → Syafroni | Satu workflow harga barang dan review perubahan. | CONSOLIDATED |
| V2-TASK-047 | V2-P047 | V2-WP-019 | Siapkan domain Rekomendasi harga jual | BR-04, BR-05, BR-06, FR-008 | FEAT-PD-10 | GAP-017 | Rahmat → Rahmat | Satu pipeline cost/price/discount dengan snapshot dan approval. | CONSOLIDATED |
| V2-TASK-048 | V2-P048 | V2-WP-020 | Hubungkan dan uji Rekomendasi harga jual | BR-04, BR-05, BR-06, FR-008 | FEAT-PD-10 | GAP-017 | Syafroni → Syafroni | Satu workflow harga barang dan review perubahan. | CONSOLIDATED |
| V2-TASK-049 | V2-P049 | V2-WP-019 | Siapkan domain Persetujuan perubahan harga | BR-05, FR-009, FR-010 | FEAT-PD-11 | GAP-018 | Rahmat → Rahmat | Satu pipeline cost/price/discount dengan snapshot dan approval. | CONSOLIDATED |
| V2-TASK-050 | V2-P050 | V2-WP-020 | Hubungkan dan uji Persetujuan perubahan harga | BR-05, FR-009, FR-010 | FEAT-PD-11 | GAP-018 | Syafroni → Syafroni | Satu workflow harga barang dan review perubahan. | CONSOLIDATED |
| V2-TASK-051 | V2-P051 | V2-WP-019 | Siapkan domain Diskon nominal dan persentase | BR-07, FR-011, FR-012 | FEAT-PD-12 | GAP-019 | Rahmat → Rahmat | Satu pipeline cost/price/discount dengan snapshot dan approval. | CONSOLIDATED |
| V2-TASK-052 | V2-P052 | V2-WP-020 | Hubungkan dan uji Diskon nominal dan persentase | BR-07, FR-011, FR-012 | FEAT-PD-12 | GAP-019 | Syafroni → Syafroni | Satu workflow harga barang dan review perubahan. | CONSOLIDATED |
| V2-TASK-053 | V2-P053 | V2-WP-008 | Regresi Master supplier | FR-001, FR-013, FR-014 | FEAT-SP-01 | GAP-020 | Naazmi → Naazmi | Satu fixture barang-supplier-stok untuk regresi lintas menu; periksa semua tes sumber. | CONSOLIDATED |
| V2-TASK-054 | V2-P054 | V2-WP-008 | Regresi Multi-supplier produk | BR-08, FR-013 | FEAT-SP-02 | GAP-021 | Naazmi → Naazmi | Satu fixture barang-supplier-stok untuk regresi lintas menu; periksa semua tes sumber. | CONSOLIDATED |
| V2-TASK-055 | V2-P055 | V2-WP-021 | Siapkan domain Perbandingan penawaran supplier | BR-04, FR-015, FR-054 | FEAT-SP-04 | GAP-023 | Rahmat → Rahmat | Relasi supplier, quotation dan price history berbagi sumber. | CONSOLIDATED |
| V2-TASK-056 | V2-P056 | V2-WP-022 | Hubungkan dan uji Perbandingan penawaran supplier | BR-04, FR-015, FR-054 | FEAT-SP-04 | GAP-023 | Syafroni → Syafroni | Satu alur supplier/produk, notifikasi dashboard menggunakan query sama. | CONSOLIDATED |
| V2-TASK-057 | V2-P057 | V2-WP-021 | Siapkan domain Riwayat harga beli | FR-015 | FEAT-SP-03 | GAP-022 | Rahmat → Rahmat | Relasi supplier, quotation dan price history berbagi sumber. | CONSOLIDATED |
| V2-TASK-058 | V2-P058 | V2-WP-022 | Hubungkan dan uji Riwayat harga beli | FR-015 | FEAT-SP-03 | GAP-022 | Syafroni → Syafroni | Satu alur supplier/produk, notifikasi dashboard menggunakan query sama. | CONSOLIDATED |
| V2-TASK-059 | V2-P059 | V2-WP-023 | Validasi/selesaikan Penerimaan melalui barcode | BR-08, FR-014, FR-023, FR-055 | FEAT-SP-05 | GAP-024 | Rahmat → Rahmat | Satu transaksi penerimaan dan dokumen faktur; approval terpisah dari commit bila SOP mewajibkan. | CONSOLIDATED |
| V2-TASK-060 | V2-P060 | V2-WP-023 | Siapkan domain Kuantitas dan harga pembelian | FR-014, FR-015, NFR-02 | FEAT-SP-06 | GAP-025 | Rahmat → Rahmat | Satu transaksi penerimaan dan dokumen faktur; approval terpisah dari commit bila SOP mewajibkan. | CONSOLIDATED |
| V2-TASK-061 | V2-P061 | V2-WP-024 | Hubungkan dan uji Kuantitas dan harga pembelian | FR-014, FR-015, NFR-02 | FEAT-SP-06 | GAP-025 | Syafroni → Syafroni | Satu alur scan penerimaan, histori, lampiran, approval sesuai role. | CONSOLIDATED |
| V2-TASK-062 | V2-P062 | V2-WP-025 | Siapkan domain Batch dan kedaluwarsa | BR-08, FR-016 | FEAT-SP-07 | GAP-026 | Rahmat → Rahmat | Dua subalur inventaris berbagi ledger, tetapi commit opname dan batch tetap transaksi terpisah. | CONSOLIDATED |
| V2-TASK-063 | V2-P063 | V2-WP-026 | Hubungkan dan uji Batch dan kedaluwarsa | BR-08, FR-016 | FEAT-SP-07 | GAP-026 | Syafroni → Syafroni | Satu workspace inventaris dan indikator dashboard memakai data domain sama. | CONSOLIDATED |
| V2-TASK-064 | V2-P064 | V2-WP-023 | Siapkan domain Faktur pembelian | BR-09, FR-017 | FEAT-SP-08 | GAP-027 | Rahmat → Rahmat | Satu transaksi penerimaan dan dokumen faktur; approval terpisah dari commit bila SOP mewajibkan. | CONSOLIDATED |
| V2-TASK-065 | V2-P065 | V2-WP-024 | Hubungkan dan uji Faktur pembelian | BR-09, FR-017 | FEAT-SP-08 | GAP-027 | Syafroni → Syafroni | Satu alur scan penerimaan, histori, lampiran, approval sesuai role. | CONSOLIDATED |
| V2-TASK-066 | V2-P066 | V2-WP-023 | Siapkan domain Faktur pajak | BR-06, BR-09, FR-017 | FEAT-SP-09 | GAP-028 | Rahmat → Rahmat | Satu transaksi penerimaan dan dokumen faktur; approval terpisah dari commit bila SOP mewajibkan. | CONSOLIDATED |
| V2-TASK-067 | V2-P067 | V2-WP-024 | Hubungkan dan uji Faktur pajak | BR-06, BR-09, FR-017 | FEAT-SP-09 | GAP-028 | Syafroni → Syafroni | Satu alur scan penerimaan, histori, lampiran, approval sesuai role. | CONSOLIDATED |
| V2-TASK-068 | V2-P068 | V2-WP-023 | Siapkan domain Lampiran faktur | FR-018, NFR-03 | FEAT-SP-10 | GAP-029 | Rahmat → Rahmat | Satu transaksi penerimaan dan dokumen faktur; approval terpisah dari commit bila SOP mewajibkan. | CONSOLIDATED |
| V2-TASK-069 | V2-P069 | V2-WP-024 | Hubungkan dan uji Lampiran faktur | FR-018, NFR-03 | FEAT-SP-10 | GAP-029 | Syafroni → Syafroni | Satu alur scan penerimaan, histori, lampiran, approval sesuai role. | CONSOLIDATED |
| V2-TASK-070 | V2-P070 | V2-WP-023 | Validasi/selesaikan Riwayat penerimaan | FR-014, FR-015 | FEAT-SP-11 | GAP-030 | Rahmat → Rahmat | Satu transaksi penerimaan dan dokumen faktur; approval terpisah dari commit bila SOP mewajibkan. | CONSOLIDATED |
| V2-TASK-071 | V2-P071 | V2-WP-023 | Siapkan domain Persetujuan penerimaan | BR-08, FR-014, FR-042 | FEAT-SP-12 | GAP-031 | Rahmat → Rahmat | Satu transaksi penerimaan dan dokumen faktur; approval terpisah dari commit bila SOP mewajibkan. | CONSOLIDATED |
| V2-TASK-072 | V2-P072 | V2-WP-024 | Hubungkan dan uji Persetujuan penerimaan | BR-08, FR-014, FR-042 | FEAT-SP-12 | GAP-031 | Syafroni → Syafroni | Satu alur scan penerimaan, histori, lampiran, approval sesuai role. | CONSOLIDATED |
| V2-TASK-073 | V2-P073 | V2-WP-008 | Regresi Saldo persediaan | FR-001, FR-019 | FEAT-IV-01 | GAP-032 | Naazmi → Naazmi | Satu fixture barang-supplier-stok untuk regresi lintas menu; periksa semua tes sumber. | CONSOLIDATED |
| V2-TASK-074 | V2-P074 | V2-WP-017 | Siapkan domain Konversi satuan | BR-01, FR-003 | FEAT-IV-02 | GAP-033 | Rahmat → Rahmat | Satu identitas jual dan konversi ledger, lintas PH-03/04. | CONSOLIDATED |
| V2-TASK-075 | V2-P075 | V2-WP-018 | Hubungkan dan uji Konversi satuan | BR-01, FR-003 | FEAT-IV-02 | GAP-033 | Syafroni → Syafroni | Satu formulir barang dan konversi dengan kontrak domain yang sama. | CONSOLIDATED |
| V2-TASK-076 | V2-P076 | V2-WP-025 | Siapkan domain Stock opname | BR-10, FR-020, FR-021 | FEAT-IV-03 | GAP-034 | Rahmat → Rahmat | Dua subalur inventaris berbagi ledger, tetapi commit opname dan batch tetap transaksi terpisah. | CONSOLIDATED |
| V2-TASK-077 | V2-P077 | V2-WP-026 | Hubungkan dan uji Stock opname | BR-10, FR-020, FR-021 | FEAT-IV-03 | GAP-034 | Syafroni → Syafroni | Satu workspace inventaris dan indikator dashboard memakai data domain sama. | CONSOLIDATED |
| V2-TASK-078 | V2-P078 | V2-WP-008 | Regresi Koreksi stok | BR-10, FR-022, NFR-02 | FEAT-IV-04 | GAP-035 | Naazmi → Naazmi | Satu fixture barang-supplier-stok untuk regresi lintas menu; periksa semua tes sumber. | CONSOLIDATED |
| V2-TASK-079 | V2-P079 | V2-WP-008 | Regresi Mutasi masuk dan keluar | FR-019, NFR-02 | FEAT-IV-05 | GAP-036 | Naazmi → Naazmi | Satu fixture barang-supplier-stok untuk regresi lintas menu; periksa semua tes sumber. | CONSOLIDATED |
| V2-TASK-080 | V2-P080 | V2-WP-008 | Regresi Identitas petugas mutasi | FR-019, FR-022, NFR-03 | FEAT-IV-06 | GAP-037 | Naazmi → Naazmi | Satu fixture barang-supplier-stok untuk regresi lintas menu; periksa semua tes sumber. | CONSOLIDATED |
| V2-TASK-081 | V2-P081 | V2-WP-008 | Regresi Alasan perubahan | BR-10, FR-022 | FEAT-IV-07 | GAP-038 | Naazmi → Naazmi | Satu fixture barang-supplier-stok untuk regresi lintas menu; periksa semua tes sumber. | CONSOLIDATED |
| V2-TASK-082 | V2-P082 | V2-WP-025 | Siapkan domain Pemantauan kedaluwarsa | BR-08, FR-016, FR-053 | FEAT-IV-08 | GAP-039 | Rahmat → Rahmat | Dua subalur inventaris berbagi ledger, tetapi commit opname dan batch tetap transaksi terpisah. | CONSOLIDATED |
| V2-TASK-083 | V2-P083 | V2-WP-026 | Hubungkan dan uji Pemantauan kedaluwarsa | BR-08, FR-016, FR-053 | FEAT-IV-08 | GAP-039 | Syafroni → Syafroni | Satu workspace inventaris dan indikator dashboard memakai data domain sama. | CONSOLIDATED |
| V2-TASK-084 | V2-P084 | V2-WP-009 | Regresi Checkout melalui barcode | FR-023, FR-025, NFR-01, NFR-02 | FEAT-CS-01 | GAP-040 | Naazmi → Naazmi | Satu alur scan→bayar→commit→recovery; Syafroni menangani fokus jika terbukti. | CONSOLIDATED |
| V2-TASK-085 | V2-P085 | V2-WP-027 | Siapkan domain Pemilihan satuan dan varian | BR-03, FR-002, FR-004, FR-007 | FEAT-CS-02 | GAP-041 | Rahmat → Rahmat | Satu invariant total/payment/stock pada checkout; subalur metode pembayaran direview terpisah. | CONSOLIDATED |
| V2-TASK-086 | V2-P086 | V2-WP-028 | Hubungkan dan uji Pemilihan satuan dan varian | BR-03, FR-002, FR-004, FR-007 | FEAT-CS-02 | GAP-041 | Syafroni → Syafroni | Satu user flow kasir dari scan sampai hasil commit. | CONSOLIDATED |
| V2-TASK-087 | V2-P087 | V2-WP-027 | Siapkan domain Diskon per barang | BR-07, FR-011, FR-012 | FEAT-CS-03 | GAP-042 | Rahmat → Rahmat | Satu invariant total/payment/stock pada checkout; subalur metode pembayaran direview terpisah. | CONSOLIDATED |
| V2-TASK-088 | V2-P088 | V2-WP-028 | Hubungkan dan uji Diskon per barang | BR-07, FR-011, FR-012 | FEAT-CS-03 | GAP-042 | Syafroni → Syafroni | Satu user flow kasir dari scan sampai hasil commit. | CONSOLIDATED |
| V2-TASK-089 | V2-P089 | V2-WP-009 | Regresi Tunai | BR-13, FR-025 | FEAT-CS-04 | GAP-043 | Naazmi → Naazmi | Satu alur scan→bayar→commit→recovery; Syafroni menangani fokus jika terbukti. | CONSOLIDATED |
| V2-TASK-090 | V2-P090 | V2-WP-009 | Regresi QRIS manual | BR-11, FR-026 | FEAT-CS-05 | GAP-044 | Naazmi → Naazmi | Satu alur scan→bayar→commit→recovery; Syafroni menangani fokus jika terbukti. | CONSOLIDATED |
| V2-TASK-091 | V2-P091 | V2-WP-027 | Siapkan domain Pencatatan kartu melalui EDC | BR-11, FR-027 | FEAT-CS-06 | GAP-045 | Rahmat → Rahmat | Satu invariant total/payment/stock pada checkout; subalur metode pembayaran direview terpisah. | CONSOLIDATED |
| V2-TASK-092 | V2-P092 | V2-WP-028 | Hubungkan dan uji Pencatatan kartu melalui EDC | BR-11, FR-027 | FEAT-CS-06 | GAP-045 | Syafroni → Syafroni | Satu user flow kasir dari scan sampai hasil commit. | CONSOLIDATED |
| V2-TASK-093 | V2-P093 | V2-WP-027 | Siapkan domain Split payment tunai dan QRIS | BR-12, FR-028, NFR-02 | FEAT-CS-07 | GAP-046 | Rahmat → Rahmat | Satu invariant total/payment/stock pada checkout; subalur metode pembayaran direview terpisah. | CONSOLIDATED |
| V2-TASK-094 | V2-P094 | V2-WP-028 | Hubungkan dan uji Split payment tunai dan QRIS | BR-12, FR-028, NFR-02 | FEAT-CS-07 | GAP-046 | Syafroni → Syafroni | Satu user flow kasir dari scan sampai hasil commit. | CONSOLIDATED |
| V2-TASK-095 | V2-P095 | V2-WP-029 | Validasi/selesaikan Struk identitas SAM Mart | FR-029, FR-030 | FEAT-CS-10 | GAP-049 | Rahmat → Syafroni | Satu alur pengaturan identitas dan output struk; Rahmat membantu kontrak cetak. | CONSOLIDATED |
| V2-TASK-096 | V2-P096 | V2-WP-029 | Validasi/selesaikan Riwayat dan cetak ulang | FR-030, FR-042 | FEAT-CS-11 | GAP-050 | Rahmat → Syafroni | Satu alur pengaturan identitas dan output struk; Rahmat membantu kontrak cetak. | CONSOLIDATED |
| V2-TASK-097 | V2-P097 | V2-WP-009 | Regresi Pemulihan checkout | FR-033, NFR-02 | FEAT-CS-12 | GAP-051 | Naazmi → Naazmi | Satu alur scan→bayar→commit→recovery; Syafroni menangani fokus jika terbukti. | CONSOLIDATED |
| V2-TASK-098 | V2-P098 | V2-WP-029 | Validasi/selesaikan Logo dan tagline struk | FR-029 | FEAT-SE-03 | GAP-087 | Syafroni → Syafroni | Satu alur pengaturan identitas dan output struk; Rahmat membantu kontrak cetak. | CONSOLIDATED |
| V2-TASK-099 | V2-P099 | V2-WP-033 | Siapkan domain Kredit member | BR-14, FR-034, FR-035 | FEAT-CS-08 | GAP-047 | Rahmat → Rahmat | Satu receivable ledger, limit, repayment dan statement; pemotongan gaji hanya bukti SOP. | CONSOLIDATED |
| V2-TASK-100 | V2-P100 | V2-WP-034 | Hubungkan dan uji Kredit member | BR-14, FR-034, FR-035 | FEAT-CS-08 | GAP-047 | Syafroni → Syafroni | Satu workspace member dan metode bayar pada kasir, dengan subalur berbeda. | CONSOLIDATED |
| V2-TASK-101 | V2-P101 | V2-WP-032 | Siapkan domain Alokasi member | BR-15, FR-038, FR-039 | FEAT-CS-09 | GAP-048 | Rahmat → Rahmat | Satu ledger alokasi, top-up, sisa dan debit checkout. | CONSOLIDATED |
| V2-TASK-102 | V2-P102 | V2-WP-034 | Hubungkan dan uji Alokasi member | BR-15, FR-038, FR-039 | FEAT-CS-09 | GAP-048 | Syafroni → Syafroni | Satu workspace member dan metode bayar pada kasir, dengan subalur berbeda. | CONSOLIDATED |
| V2-TASK-103 | V2-P103 | V2-WP-030 | Siapkan domain Master member | BR-14, FR-034 | FEAT-MB-01 | GAP-053 | Rahmat → Rahmat | Satu master member dengan identitas dan kelompok. | CONSOLIDATED |
| V2-TASK-104 | V2-P104 | V2-WP-031 | Hubungkan dan uji Master member | BR-14, FR-034 | FEAT-MB-01 | GAP-053 | Syafroni → Syafroni | Satu formulir master dan lookup sesuai izin. | CONSOLIDATED |
| V2-TASK-105 | V2-P105 | V2-WP-030 | Siapkan domain Identifikasi member | BR-14, FR-034 | FEAT-MB-02 | GAP-054 | Rahmat → Rahmat | Satu master member dengan identitas dan kelompok. | CONSOLIDATED |
| V2-TASK-106 | V2-P106 | V2-WP-031 | Hubungkan dan uji Identifikasi member | BR-14, FR-034 | FEAT-MB-02 | GAP-054 | Syafroni → Syafroni | Satu formulir master dan lookup sesuai izin. | CONSOLIDATED |
| V2-TASK-107 | V2-P107 | V2-WP-030 | Siapkan domain Pengelompokan member | FR-034, FR-056 | FEAT-MB-03 | GAP-055 | Rahmat → Rahmat | Satu master member dengan identitas dan kelompok. | CONSOLIDATED |
| V2-TASK-108 | V2-P108 | V2-WP-031 | Hubungkan dan uji Pengelompokan member | FR-034, FR-056 | FEAT-MB-03 | GAP-055 | Syafroni → Syafroni | Satu formulir master dan lookup sesuai izin. | CONSOLIDATED |
| V2-TASK-109 | V2-P109 | V2-WP-032 | Siapkan domain Alokasi belanja bulanan | BR-15, FR-038, FR-039 | FEAT-MB-04 | GAP-056 | Rahmat → Rahmat | Satu ledger alokasi, top-up, sisa dan debit checkout. | CONSOLIDATED |
| V2-TASK-110 | V2-P110 | V2-WP-034 | Hubungkan dan uji Alokasi belanja bulanan | BR-15, FR-038, FR-039 | FEAT-MB-04 | GAP-056 | Syafroni → Syafroni | Satu workspace member dan metode bayar pada kasir, dengan subalur berbeda. | CONSOLIDATED |
| V2-TASK-111 | V2-P111 | V2-WP-032 | Siapkan domain Sisa alokasi | BR-15, FR-038, FR-039 | FEAT-MB-05 | GAP-057 | Rahmat → Rahmat | Satu ledger alokasi, top-up, sisa dan debit checkout. | CONSOLIDATED |
| V2-TASK-112 | V2-P112 | V2-WP-034 | Hubungkan dan uji Sisa alokasi | BR-15, FR-038, FR-039 | FEAT-MB-05 | GAP-057 | Syafroni → Syafroni | Satu workspace member dan metode bayar pada kasir, dengan subalur berbeda. | CONSOLIDATED |
| V2-TASK-113 | V2-P113 | V2-WP-032 | Siapkan domain Penambahan alokasi | BR-15, FR-038 | FEAT-MB-06 | GAP-058 | Rahmat → Rahmat | Satu ledger alokasi, top-up, sisa dan debit checkout. | CONSOLIDATED |
| V2-TASK-114 | V2-P114 | V2-WP-034 | Hubungkan dan uji Penambahan alokasi | BR-15, FR-038 | FEAT-MB-06 | GAP-058 | Syafroni → Syafroni | Satu workspace member dan metode bayar pada kasir, dengan subalur berbeda. | CONSOLIDATED |
| V2-TASK-115 | V2-P115 | V2-WP-033 | Siapkan domain Piutang kredit | BR-14, FR-035 | FEAT-MB-07 | GAP-059 | Rahmat → Rahmat | Satu receivable ledger, limit, repayment dan statement; pemotongan gaji hanya bukti SOP. | CONSOLIDATED |
| V2-TASK-116 | V2-P116 | V2-WP-034 | Hubungkan dan uji Piutang kredit | BR-14, FR-035 | FEAT-MB-07 | GAP-059 | Syafroni → Syafroni | Satu workspace member dan metode bayar pada kasir, dengan subalur berbeda. | CONSOLIDATED |
| V2-TASK-117 | V2-P117 | V2-WP-033 | Siapkan domain Pelunasan dan cicilan | BR-16, FR-036 | FEAT-MB-08 | GAP-060 | Rahmat → Rahmat | Satu receivable ledger, limit, repayment dan statement; pemotongan gaji hanya bukti SOP. | CONSOLIDATED |
| V2-TASK-118 | V2-P118 | V2-WP-034 | Hubungkan dan uji Pelunasan dan cicilan | BR-16, FR-036 | FEAT-MB-08 | GAP-060 | Syafroni → Syafroni | Satu workspace member dan metode bayar pada kasir, dengan subalur berbeda. | CONSOLIDATED |
| V2-TASK-119 | V2-P119 | V2-WP-033 | Siapkan domain Riwayat transaksi member | FR-034, FR-035, FR-036, FR-038, FR-057 | FEAT-MB-09 | GAP-061 | Rahmat → Rahmat | Satu receivable ledger, limit, repayment dan statement; pemotongan gaji hanya bukti SOP. | CONSOLIDATED |
| V2-TASK-120 | V2-P120 | V2-WP-034 | Hubungkan dan uji Riwayat transaksi member | FR-034, FR-035, FR-036, FR-038, FR-057 | FEAT-MB-09 | GAP-061 | Syafroni → Syafroni | Satu workspace member dan metode bayar pada kasir, dengan subalur berbeda. | CONSOLIDATED |
| V2-TASK-121 | V2-P121 | V2-WP-033 | Siapkan domain Batas kredit dan jatuh tempo | BR-14, FR-034 | FEAT-MB-10 | GAP-062 | Rahmat → Rahmat | Satu receivable ledger, limit, repayment dan statement; pemotongan gaji hanya bukti SOP. | CONSOLIDATED |
| V2-TASK-122 | V2-P122 | V2-WP-034 | Hubungkan dan uji Batas kredit dan jatuh tempo | BR-14, FR-034 | FEAT-MB-10 | GAP-062 | Syafroni → Syafroni | Satu workspace member dan metode bayar pada kasir, dengan subalur berbeda. | CONSOLIDATED |
| V2-TASK-123 | V2-P123 | V2-WP-033 | Siapkan domain Rekap tagihan | BR-14, FR-035, FR-036, FR-058 | FEAT-MB-11 | GAP-063 | Rahmat → Rahmat | Satu receivable ledger, limit, repayment dan statement; pemotongan gaji hanya bukti SOP. | CONSOLIDATED |
| V2-TASK-124 | V2-P124 | V2-WP-034 | Hubungkan dan uji Rekap tagihan | BR-14, FR-035, FR-036, FR-058 | FEAT-MB-11 | GAP-063 | Syafroni → Syafroni | Satu workspace member dan metode bayar pada kasir, dengan subalur berbeda. | CONSOLIDATED |
| V2-TASK-125 | V2-P125 | V2-WP-033 | Siapkan domain Potongan gaji | BR-16, FR-037 | FEAT-MB-12 | GAP-064 | Rahmat → Rahmat | Satu receivable ledger, limit, repayment dan statement; pemotongan gaji hanya bukti SOP. | CONSOLIDATED |
| V2-TASK-126 | V2-P126 | V2-WP-034 | Hubungkan dan uji Potongan gaji | BR-16, FR-037 | FEAT-MB-12 | GAP-064 | Syafroni → Syafroni | Satu workspace member dan metode bayar pada kasir, dengan subalur berbeda. | CONSOLIDATED |
| V2-TASK-127 | V2-P127 | V2-WP-035 | Siapkan domain Kas masuk dan keluar | BR-17, FR-032, FR-040, FR-059 | FEAT-FN-01 | GAP-065 | Rahmat → Rahmat | Satu cash ledger dan hubungan faktur, bukan transaksi penjualan negatif. | CONSOLIDATED |
| V2-TASK-128 | V2-P128 | V2-WP-036 | Hubungkan dan uji Kas masuk dan keluar | BR-17, FR-032, FR-040, FR-059 | FEAT-FN-01 | GAP-065 | Syafroni → Syafroni | Satu workspace kas operasional; beda pembuat dan penyetuju sesuai SOP. | CONSOLIDATED |
| V2-TASK-129 | V2-P129 | V2-WP-035 | Siapkan domain Pembayaran supplier dari kas | BR-17, FR-040 | FEAT-FN-02 | GAP-066 | Rahmat → Rahmat | Satu cash ledger dan hubungan faktur, bukan transaksi penjualan negatif. | CONSOLIDATED |
| V2-TASK-130 | V2-P130 | V2-WP-036 | Hubungkan dan uji Pembayaran supplier dari kas | BR-17, FR-040 | FEAT-FN-02 | GAP-066 | Syafroni → Syafroni | Satu workspace kas operasional; beda pembuat dan penyetuju sesuai SOP. | CONSOLIDATED |
| V2-TASK-131 | V2-P131 | V2-WP-035 | Siapkan domain Persetujuan pengeluaran | BR-17, BR-18, FR-040, FR-042 | FEAT-FN-03 | GAP-067 | Rahmat → Rahmat | Satu cash ledger dan hubungan faktur, bukan transaksi penjualan negatif. | CONSOLIDATED |
| V2-TASK-132 | V2-P132 | V2-WP-036 | Hubungkan dan uji Persetujuan pengeluaran | BR-17, BR-18, FR-040, FR-042 | FEAT-FN-03 | GAP-067 | Syafroni → Syafroni | Satu workspace kas operasional; beda pembuat dan penyetuju sesuai SOP. | CONSOLIDATED |
| V2-TASK-133 | V2-P133 | V2-WP-035 | Siapkan domain Hubungan pembayaran dan faktur | BR-09, FR-017, FR-040 | FEAT-FN-04 | GAP-068 | Rahmat → Rahmat | Satu cash ledger dan hubungan faktur, bukan transaksi penjualan negatif. | CONSOLIDATED |
| V2-TASK-134 | V2-P134 | V2-WP-036 | Hubungkan dan uji Hubungan pembayaran dan faktur | BR-09, FR-017, FR-040 | FEAT-FN-04 | GAP-068 | Syafroni → Syafroni | Satu workspace kas operasional; beda pembuat dan penyetuju sesuai SOP. | CONSOLIDATED |
| V2-TASK-135 | V2-P135 | V2-WP-037 | Siapkan domain Modal awal shift | BR-13, FR-031, FR-060 | FEAT-FN-05 | GAP-069 | Rahmat → Rahmat | Satu snapshot close shift atomik dengan retry. | CONSOLIDATED |
| V2-TASK-136 | V2-P136 | V2-WP-038 | Hubungkan dan uji Modal awal shift | BR-13, FR-031, FR-060 | FEAT-FN-05 | GAP-069 | Syafroni → Syafroni | Satu alur buka/tutup shift dan receipt, bukan lima prompt. | CONSOLIDATED |
| V2-TASK-137 | V2-P137 | V2-WP-037 | Siapkan domain Rekap metode pembayaran | BR-17, FR-032, FR-041 | FEAT-FN-06 | GAP-070 | Rahmat → Rahmat | Satu snapshot close shift atomik dengan retry. | CONSOLIDATED |
| V2-TASK-138 | V2-P138 | V2-WP-038 | Hubungkan dan uji Rekap metode pembayaran | BR-17, FR-032, FR-041 | FEAT-FN-06 | GAP-070 | Syafroni → Syafroni | Satu alur buka/tutup shift dan receipt, bukan lima prompt. | CONSOLIDATED |
| V2-TASK-139 | V2-P139 | V2-WP-037 | Siapkan domain Selisih kas | BR-17, FR-032, FR-041, FR-061 | FEAT-FN-07 | GAP-071 | Rahmat → Rahmat | Satu snapshot close shift atomik dengan retry. | CONSOLIDATED |
| V2-TASK-140 | V2-P140 | V2-WP-038 | Hubungkan dan uji Selisih kas | BR-17, FR-032, FR-041, FR-061 | FEAT-FN-07 | GAP-071 | Syafroni → Syafroni | Satu alur buka/tutup shift dan receipt, bukan lima prompt. | CONSOLIDATED |
| V2-TASK-141 | V2-P141 | V2-WP-037 | Siapkan domain Setoran akhir shift | BR-13, BR-17, FR-032, FR-041 | FEAT-FN-08 | GAP-072 | Rahmat → Rahmat | Satu snapshot close shift atomik dengan retry. | CONSOLIDATED |
| V2-TASK-142 | V2-P142 | V2-WP-038 | Hubungkan dan uji Setoran akhir shift | BR-13, BR-17, FR-032, FR-041 | FEAT-FN-08 | GAP-072 | Syafroni → Syafroni | Satu alur buka/tutup shift dan receipt, bukan lima prompt. | CONSOLIDATED |
| V2-TASK-143 | V2-P143 | V2-WP-037 | Siapkan domain Struk tutup shift | FR-032, FR-041 | FEAT-FN-09 | GAP-073 | Rahmat → Rahmat | Satu snapshot close shift atomik dengan retry. | CONSOLIDATED |
| V2-TASK-144 | V2-P144 | V2-WP-038 | Hubungkan dan uji Struk tutup shift | FR-032, FR-041 | FEAT-FN-09 | GAP-073 | Syafroni → Syafroni | Satu alur buka/tutup shift dan receipt, bukan lima prompt. | CONSOLIDATED |
| V2-TASK-145 | V2-P145 | V2-WP-039 | Regresi Ringkasan penjualan per periode | FR-045, FR-049 | FEAT-DB-01 | GAP-001 | Naazmi → Naazmi | Satu fixture laporan periode dan angka existing. | CONSOLIDATED |
| V2-TASK-146 | V2-P146 | V2-WP-041 | Validasi/selesaikan Jumlah dan rata-rata transaksi | FR-045, FR-049, FR-051 | FEAT-DB-02 | GAP-002 | Syafroni → Syafroni | Satu menu laporan dan dashboard, reuse query reviewed. | CONSOLIDATED |
| V2-TASK-147 | V2-P147 | V2-WP-041 | Validasi/selesaikan Laba kotor dan margin | BR-04, BR-05, BR-06, FR-008, FR-052 | FEAT-DB-03 | GAP-003 | Syafroni → Syafroni | Satu menu laporan dan dashboard, reuse query reviewed. | CONSOLIDATED |
| V2-TASK-148 | V2-P148 | V2-WP-022 | Validasi/selesaikan Notifikasi perubahan harga beli | FR-009, FR-010 | FEAT-DB-04 | GAP-004 | Syafroni → Syafroni | Satu alur supplier/produk, notifikasi dashboard menggunakan query sama. | CONSOLIDATED |
| V2-TASK-149 | V2-P149 | V2-WP-008 | Regresi Peringatan stok minimum | FR-019, FR-045 | FEAT-DB-05 | GAP-005 | Naazmi → Naazmi | Satu fixture barang-supplier-stok untuk regresi lintas menu; periksa semua tes sumber. | CONSOLIDATED |
| V2-TASK-150 | V2-P150 | V2-WP-026 | Validasi/selesaikan Peringatan kedaluwarsa | BR-08, FR-016, FR-053 | FEAT-DB-06 | GAP-006 | Syafroni → Syafroni | Satu workspace inventaris dan indikator dashboard memakai data domain sama. | CONSOLIDATED |
| V2-TASK-151 | V2-P151 | V2-WP-041 | Validasi/selesaikan Rincian dari kartu | FR-042, FR-046 | FEAT-DB-07 | GAP-007 | Syafroni → Syafroni | Satu menu laporan dan dashboard, reuse query reviewed. | CONSOLIDATED |
| V2-TASK-152 | V2-P152 | V2-WP-039 | Regresi Laporan penjualan | FR-045, FR-049 | FEAT-RP-01 | GAP-074 | Naazmi → Naazmi | Satu fixture laporan periode dan angka existing. | CONSOLIDATED |
| V2-TASK-153 | V2-P153 | V2-WP-040 | Siapkan domain Keuntungan dan margin | BR-04, BR-05, BR-06, FR-008, FR-052 | FEAT-RP-02 | GAP-075 | Rahmat → Rahmat | Satu lapisan query laporan, bukan backend per kartu; subquery per ledger/domain. | CONSOLIDATED |
| V2-TASK-154 | V2-P154 | V2-WP-041 | Hubungkan dan uji Keuntungan dan margin | BR-04, BR-05, BR-06, FR-008, FR-052 | FEAT-RP-02 | GAP-075 | Syafroni → Syafroni | Satu menu laporan dan dashboard, reuse query reviewed. | CONSOLIDATED |
| V2-TASK-155 | V2-P155 | V2-WP-040 | Siapkan domain Pembelian per supplier | FR-014, FR-015, FR-062 | FEAT-RP-03 | GAP-076 | Rahmat → Rahmat | Satu lapisan query laporan, bukan backend per kartu; subquery per ledger/domain. | CONSOLIDATED |
| V2-TASK-156 | V2-P156 | V2-WP-041 | Hubungkan dan uji Pembelian per supplier | FR-014, FR-015, FR-062 | FEAT-RP-03 | GAP-076 | Syafroni → Syafroni | Satu menu laporan dan dashboard, reuse query reviewed. | CONSOLIDATED |
| V2-TASK-157 | V2-P157 | V2-WP-008 | Regresi Persediaan dan mutasi | FR-019, FR-022 | FEAT-RP-04 | GAP-077 | Naazmi → Naazmi | Satu fixture barang-supplier-stok untuk regresi lintas menu; periksa semua tes sumber. | CONSOLIDATED |
| V2-TASK-158 | V2-P158 | V2-WP-040 | Siapkan domain Produk terlaris | FR-045, FR-049, FR-063 | FEAT-RP-05 | GAP-078 | Rahmat → Rahmat | Satu lapisan query laporan, bukan backend per kartu; subquery per ledger/domain. | CONSOLIDATED |
| V2-TASK-159 | V2-P159 | V2-WP-041 | Hubungkan dan uji Produk terlaris | FR-045, FR-049, FR-063 | FEAT-RP-05 | GAP-078 | Syafroni → Syafroni | Satu menu laporan dan dashboard, reuse query reviewed. | CONSOLIDATED |
| V2-TASK-160 | V2-P160 | V2-WP-040 | Siapkan domain Laporan membership | FR-034, FR-038, FR-039, FR-064 | FEAT-RP-06 | GAP-079 | Rahmat → Rahmat | Satu lapisan query laporan, bukan backend per kartu; subquery per ledger/domain. | CONSOLIDATED |
| V2-TASK-161 | V2-P161 | V2-WP-041 | Hubungkan dan uji Laporan membership | FR-034, FR-038, FR-039, FR-064 | FEAT-RP-06 | GAP-079 | Syafroni → Syafroni | Satu menu laporan dan dashboard, reuse query reviewed. | CONSOLIDATED |
| V2-TASK-162 | V2-P162 | V2-WP-040 | Siapkan domain Piutang dan pelunasan | FR-035, FR-036, FR-037, FR-065 | FEAT-RP-07 | GAP-080 | Rahmat → Rahmat | Satu lapisan query laporan, bukan backend per kartu; subquery per ledger/domain. | CONSOLIDATED |
| V2-TASK-163 | V2-P163 | V2-WP-041 | Hubungkan dan uji Piutang dan pelunasan | FR-035, FR-036, FR-037, FR-065 | FEAT-RP-07 | GAP-080 | Syafroni → Syafroni | Satu menu laporan dan dashboard, reuse query reviewed. | CONSOLIDATED |
| V2-TASK-164 | V2-P164 | V2-WP-040 | Siapkan domain Keuangan operasional | BR-17, FR-032, FR-040, FR-059 | FEAT-RP-08 | GAP-081 | Rahmat → Rahmat | Satu lapisan query laporan, bukan backend per kartu; subquery per ledger/domain. | CONSOLIDATED |
| V2-TASK-165 | V2-P165 | V2-WP-041 | Hubungkan dan uji Keuangan operasional | BR-17, FR-032, FR-040, FR-059 | FEAT-RP-08 | GAP-081 | Syafroni → Syafroni | Satu menu laporan dan dashboard, reuse query reviewed. | CONSOLIDATED |
| V2-TASK-166 | V2-P166 | V2-WP-040 | Siapkan domain Setoran kasir | FR-032, FR-041 | FEAT-RP-09 | GAP-082 | Rahmat → Rahmat | Satu lapisan query laporan, bukan backend per kartu; subquery per ledger/domain. | CONSOLIDATED |
| V2-TASK-167 | V2-P167 | V2-WP-041 | Hubungkan dan uji Setoran kasir | FR-032, FR-041 | FEAT-RP-09 | GAP-082 | Syafroni → Syafroni | Satu menu laporan dan dashboard, reuse query reviewed. | CONSOLIDATED |
| V2-TASK-168 | V2-P168 | V2-WP-006 | Validasi/selesaikan Ekspor Excel lokal | FR-049, FR-066, NFR-01 | FEAT-RP-10 | GAP-083 | Naazmi → Rahmat | Satu risiko file dan satu jalur implementasi/test, bukan tiga prompt. | CONSOLIDATED |
| V2-TASK-169 | V2-P169 | V2-WP-042 | Siapkan domain Sinkronisasi Google Sheets | FR-047, NFR-04, NFR-05 | FEAT-RP-11 | GAP-084 | Rahmat → Rahmat | Satu jalur SQLite→antrean→Sheets serta status UI, Syafroni membantu UI. | CONSOLIDATED |
| V2-TASK-170 | V2-P170 | V2-WP-042 | Hubungkan dan uji Sinkronisasi Google Sheets | FR-047, NFR-04, NFR-05 | FEAT-RP-11 | GAP-084 | Syafroni → Rahmat | Satu jalur SQLite→antrean→Sheets serta status UI, Syafroni membantu UI. | CONSOLIDATED |
| V2-TASK-171 | V2-P171 | V2-WP-029 | Validasi/selesaikan Identitas toko | FR-029, FR-067 | FEAT-SE-02 | GAP-086 | Syafroni → Syafroni | Satu alur pengaturan identitas dan output struk; Rahmat membantu kontrak cetak. | CONSOLIDATED |
| V2-TASK-172 | V2-P172 | V2-WP-042 | Validasi/selesaikan Integrasi online | FR-047, NFR-04, NFR-05 | FEAT-SE-05 | GAP-089 | Syafroni → Rahmat | Satu jalur SQLite→antrean→Sheets serta status UI, Syafroni membantu UI. | CONSOLIDATED |
| V2-TASK-173 | V2-P173 | V2-WP-004 | Regresi Audit aktivitas | FR-010, FR-022, FR-042, FR-069, NFR-03 | FEAT-SE-06 | GAP-090 | Naazmi → Rahmat | Satu rangkaian guard, sesi, akses negatif dan bukti audit. | CONSOLIDATED |
| V2-TASK-174 | V2-P174 | V2-WP-043 | Siapkan domain Dashboard Manajer | CT-04, FR-047, FR-048 | FEAT-ON-01 | GAP-095 | Rahmat → Naazmi | Satu konfigurasi dua profil dan dataset grafik/periode/target; bukan custom backend. | CONSOLIDATED |
| V2-TASK-175 | V2-P175 | V2-WP-043 | Hubungkan dan uji Dashboard Manajer | CT-04, FR-047, FR-048 | FEAT-ON-01 | GAP-095 | Naazmi → Naazmi | Satu konfigurasi dua profil dan dataset grafik/periode/target; bukan custom backend. | CONSOLIDATED |
| V2-TASK-176 | V2-P176 | V2-WP-043 | Siapkan domain Executive dashboard Owner | CT-04, FR-047, FR-048 | FEAT-ON-02 | GAP-096 | Rahmat → Naazmi | Satu konfigurasi dua profil dan dataset grafik/periode/target; bukan custom backend. | CONSOLIDATED |
| V2-TASK-177 | V2-P177 | V2-WP-043 | Hubungkan dan uji Executive dashboard Owner | CT-04, FR-047, FR-048 | FEAT-ON-02 | GAP-096 | Naazmi → Naazmi | Satu konfigurasi dua profil dan dataset grafik/periode/target; bukan custom backend. | CONSOLIDATED |
| V2-TASK-178 | V2-P178 | V2-WP-043 | Siapkan domain Grafik dan persentase performa | FR-047, FR-048, FR-070 | FEAT-ON-03 | GAP-097 | Rahmat → Naazmi | Satu konfigurasi dua profil dan dataset grafik/periode/target; bukan custom backend. | CONSOLIDATED |
| V2-TASK-179 | V2-P179 | V2-WP-043 | Hubungkan dan uji Grafik dan persentase performa | FR-047, FR-048, FR-070 | FEAT-ON-03 | GAP-097 | Naazmi → Naazmi | Satu konfigurasi dua profil dan dataset grafik/periode/target; bukan custom backend. | CONSOLIDATED |
| V2-TASK-180 | V2-P180 | V2-WP-043 | Siapkan domain Perbandingan antarperiode | FR-047, FR-048, FR-049, FR-071 | FEAT-ON-04 | GAP-098 | Rahmat → Naazmi | Satu konfigurasi dua profil dan dataset grafik/periode/target; bukan custom backend. | CONSOLIDATED |
| V2-TASK-181 | V2-P181 | V2-WP-043 | Hubungkan dan uji Perbandingan antarperiode | FR-047, FR-048, FR-049, FR-071 | FEAT-ON-04 | GAP-098 | Naazmi → Naazmi | Satu konfigurasi dua profil dan dataset grafik/periode/target; bukan custom backend. | CONSOLIDATED |
| V2-TASK-182 | V2-P182 | V2-WP-043 | Siapkan domain Target penjualan | FR-047, FR-048, FR-072 | FEAT-ON-05 | GAP-099 | Rahmat → Naazmi | Satu konfigurasi dua profil dan dataset grafik/periode/target; bukan custom backend. | CONSOLIDATED |
| V2-TASK-183 | V2-P183 | V2-WP-043 | Hubungkan dan uji Target penjualan | FR-047, FR-048, FR-072 | FEAT-ON-05 | GAP-099 | Naazmi → Naazmi | Satu konfigurasi dua profil dan dataset grafik/periode/target; bukan custom backend. | CONSOLIDATED |
| V2-TASK-184 | V2-P184 | V2-WP-042 | Validasi/selesaikan Waktu sinkronisasi terakhir | FR-047, NFR-04 | FEAT-ON-06 | GAP-100 | Rahmat → Rahmat | Satu jalur SQLite→antrean→Sheets serta status UI, Syafroni membantu UI. | CONSOLIDATED |
| V2-TASK-185 | V2-P185 | V2-WP-044 | Evaluasi Telegram Bot | CT-03, FR-073, NFR-03, NFR-04 | FEAT-ON-07 | GAP-101 | David → David | Keduanya studi kelayakan opsional, bukan satu implementasi. | DEFERRED — scope belum aktif |
| V2-TASK-186 | V2-P186 | V2-WP-044 | Evaluasi Backup terenkripsi Google Drive | CT-03, FR-074, NFR-03, NFR-06 | FEAT-ON-08 | GAP-102 | David → David | Keduanya studi kelayakan opsional, bukan satu implementasi. | DEFERRED — scope belum aktif |
| V2-TASK-187 | V2-P187 | V2-WP-007 | Uji dan tangani permanent rejection pada antrean | FR-047, NFR-04, NFR-05 | FEAT-ON-06, FEAT-RP-11 | GAP-084, GAP-100 | Rahmat → Rahmat | Kontrak identitas, receiver dan retry berkaitan langsung; pisahkan rollout online baru. | CONSOLIDATED |
| V2-TASK-188 | V2-P188 | V2-WP-007 | Verifikasi identitas sync presisi milidetik | FR-047, NFR-04, NFR-05 | FEAT-RP-11 | GAP-084 | Rahmat → Rahmat | Kontrak identitas, receiver dan retry berkaitan langsung; pisahkan rollout online baru. | CONSOLIDATED |
| V2-TASK-189 | V2-P189 | V2-WP-045 | Validasi/selesaikan Konfigurasi printer | DM-05, FR-030, FR-068, NFR-07 | FEAT-SE-04 | GAP-088 | Syafroni → Naazmi | Satu sesi hardware nyata, konfigurasi dan bukti installer; Syafroni/Rahmat membantu. | CONSOLIDATED |
| V2-TASK-190 | V2-P190 | V2-WP-046 | Siapkan staging dan mapping ekspor Ritelteam | DM-01, DM-02, DM-03 | FEAT-IV-01, FEAT-MB-01, FEAT-PD-01 | GAP-104 | David → David | Mapping ekspor dan saldo memerlukan review bisnis tersendiri. | CONSOLIDATED |
| V2-TASK-191 | V2-P191 | V2-WP-047 | Rehearsal migrasi pada salinan dan rollback | DM-02, DM-03, DM-04, NFR-06, NFR-07 | FEAT-SE-07, FEAT-SE-08 | GAP-104, GAP-106 | Rahmat → Rahmat | Eksekusi pada salinan setelah mapping review; berbeda dari desain. | CONSOLIDATED |
| V2-TASK-192 | V2-P192 | V2-WP-005 | Latihan restore operasional terpisah dan identitas sync | DM-04, NFR-04, NFR-06 | FEAT-RP-11, FEAT-SE-07, FEAT-SE-08 | GAP-106 | Rahmat → Naazmi | Satu fixture backup/recovery dan rekonsiliasi konfigurasi sinkronisasi. | CONSOLIDATED |
| V2-TASK-193 | V2-P193 | V2-WP-045 | Uji PC toko, scanner, printer, cash drawer dan installer | DM-05, NFR-01, NFR-07 | FEAT-CS-01, FEAT-CS-10, FEAT-SE-04, FEAT-SE-09 | GAP-105 | Naazmi → Naazmi | Satu sesi hardware nyata, konfigurasi dan bukti installer; Syafroni/Rahmat membantu. | CONSOLIDATED |
| V2-TASK-194 | V2-P194 | V2-WP-048 | Jalankan suite regresi kandidat rilis terpin | CT-05, NFR-01, NFR-02, NFR-03, NFR-04, NFR-05, NFR-06, NFR-07, NFR-08 | — | GAP-107 | Naazmi → Naazmi | Satu release suite terpin setelah mandatory scope, hardware dan rehearsal. | CONSOLIDATED |
| V2-TASK-195 | V2-P195 | V2-WP-049 | Latih operator dan uji alur dengan pengelola | CT-05, DM-04, DM-05, FR-031, FR-032 | — | GAP-107 | Naazmi → David | Satu keputusan cutover setelah pelatihan dan UAT; tetap dua gate eksplisit. | CONSOLIDATED |
| V2-TASK-196 | V2-P196 | V2-WP-049 | Putuskan GO/NO-GO dan cutover bersyarat | CT-05, DM-04, NFR-06, NFR-07 | — | GAP-107 | David → David | Satu keputusan cutover setelah pelatihan dan UAT; tetap dua gate eksplisit. | CONSOLIDATED |
| V2-TASK-197 | V2-P197 | V2-WP-050 | Evaluasi Retur void refund | BR-19, FR-050 | FEAT-CS-13 | GAP-052 | David → David | Studi scope lanjutan, bukan implementasi. | DEFERRED — scope belum aktif |
| V2-TASK-198 | V2-P198 | V2-WP-050 | Evaluasi Custom dashboard Apps Script | CT-03, CT-04, FR-047, FR-048, FR-075 | FEAT-ON-09 | GAP-103 | David → David | Studi scope lanjutan, bukan implementasi. | DEFERRED — scope belum aktif |
| V2-TASK-199 | V2-P199 | V2-WP-051 | Susun runbook dukungan dan triage pascarilis | CT-03, CT-05, NFR-06, NFR-07 | — | — | Naazmi → Naazmi | Satu runbook sebelum cutover, bukan fitur baru. | CONSOLIDATED |
| V2-TASK-200 | V2-P200 | V2-WP-052 | Evaluasi penggunaan dan optimasi berdasarkan bukti | CT-03, NFR-07, NFR-08 | FEAT-ON-09 | GAP-103 | David → David | Pekerjaan berdasarkan bukti setelah GO. | DEFERRED — scope belum aktif |

## 6. Dependency graph dan perubahan edge

DAG paket berikut adalah hasil kontraksi dependency legacy setelah perubahan edge eksplisit. Panah dari prerequisite ke dependent. Phase gate tetap mengikuti ROADMAP. Untuk paket lintas fase, kontrak subdomain dapat direview bertahap; jangan menunggu UI untuk menyiapkan API. Review integrasi final tetap wajib. Paket yang mengandung subtask independen dapat menjalankan subtask itu sebelum seluruh dependensi paket selesai dengan izin reviewer; status paket belum Done.

```mermaid
flowchart LR
 W001["WP-001 Rekonsiliasi baseline dokumen dan spesifikasi tracker"]
 W002["WP-002 Persiapan dan pelaksanaan validasi lapangan"]
 W003["WP-003 Audit HEAD, regresi sandbox dan startup offline"]
 W004["WP-004 Regresi keamanan lokal dan audit aktivitas"]
 W005["WP-005 Regresi backup, restore dan pemulihan operasional"]
 W006["WP-006 Reproduksi dan remediasi publikasi Excel lokal"]
 W007["WP-007 Audit dan stabilisasi antrean Sheets existing"]
 W008["WP-008 Regresi katalog, supplier dan ledger existing"]
 W009["WP-009 Regresi alur kasir existing dan fokus scanner"]
 W010["WP-010 Review scope rilis dan keputusan arsitektur"]
 W011["WP-011 Kontrak katalog, biaya, supplier, stok dan migrasi"]
 W012["WP-012 Kontrak checkout, alokasi, piutang dan keuangan"]
 W013["WP-013 Kontrak RBAC, ownership dan approval"]
 W014["WP-014 Kontrak dataset dan akses monitoring"]
 W015["WP-015 Migrasi role dan guard backend"]
 W016["WP-016 Navigasi role, akun dan workspace Kru Stok"]
 W017["WP-017 Domain multi-satuan, barcode, paket dan varian"]
 W018["WP-018 Admin barang: satuan, barcode, paket dan varian"]
 W019["WP-019 Domain HPP, pajak, harga, approval dan diskon"]
 W020["WP-020 Admin harga, rekomendasi dan diskon"]
 W021["WP-021 Supplier: penawaran dan histori harga backend"]
 W022["WP-022 Admin supplier: penawaran, histori dan notifikasi harga"]
 W023["WP-023 Domain penerimaan dan faktur pembelian"]
 W024["WP-024 Admin/Kru Stok: penerimaan dan faktur"]
 W025["WP-025 Domain batch, expiry dan stock opname"]
 W026["WP-026 Admin/Kru Stok: batch, opname dan peringatan expiry"]
 W027["WP-027 Checkout backend: satuan, diskon, EDC dan split"]
 W028["WP-028 Kasir: keranjang multi-satuan dan metode pembayaran"]
 W029["WP-029 Identitas toko, struk dan riwayat"]
 W030["WP-030 Domain master member dan identifikasi"]
 W031["WP-031 Admin/Kasir: master dan lookup member"]
 W032["WP-032 Domain alokasi bulanan dan penggunaan pada checkout"]
 W033["WP-033 Domain kredit, piutang, pelunasan dan tagihan"]
 W034["WP-034 Admin/Kasir: alokasi, kredit, pelunasan dan tagihan"]
 W035["WP-035 Domain kas masuk/keluar, supplier payment dan approval"]
 W036["WP-036 Admin/Kasir: operasional kas dan persetujuan"]
 W037["WP-037 Domain modal, rekap, selisih, setoran dan closing"]
 W038["WP-038 Kasir: shift, rekonsiliasi dan struk setoran"]
 W039["WP-039 Regresi dashboard dan laporan existing"]
 W040["WP-040 Dataset laporan desktop lintas domain"]
 W041["WP-041 Dashboard dan laporan desktop Admin"]
 W042["WP-042 Sinkronisasi dataset Google Sheets dan status lokal"]
 W043["WP-043 Konfigurasi Looker Studio Manajer dan Owner"]
 W044["WP-044 Evaluasi integrasi opsional Telegram dan Drive"]
 W045["WP-045 Konfigurasi printer dan uji perangkat toko/installer"]
 W046["WP-046 Staging, mapping dan rekonsiliasi migrasi Ritelteam"]
 W047["WP-047 Rehearsal migrasi dan rollback"]
 W048["WP-048 Regresi kandidat rilis dan UAT teknis"]
 W049["WP-049 Pelatihan operator, UAT pengelola dan GO/NO-GO"]
 W050["WP-050 Evaluasi retur, void, refund dan dashboard custom"]
 W051["WP-051 Runbook dukungan dan triage pascarilis"]
 W052["WP-052 Evaluasi penggunaan dan optimasi pascarilis"]
 W003 --> W004
 W007 --> W005
 W001 --> W010
 W002 --> W010
 W003 --> W010
 W002 --> W011
 W002 --> W012
 W011 --> W012
 W002 --> W013
 W004 --> W013
 W002 --> W014
 W007 --> W014
 W011 --> W015
 W013 --> W015
 W015 --> W016
 W011 --> W017
 W017 --> W018
 W011 --> W019
 W023 --> W019
 W019 --> W020
 W008 --> W021
 W011 --> W021
 W017 --> W021
 W023 --> W021
 W011 --> W022
 W021 --> W022
 W008 --> W023
 W011 --> W023
 W023 --> W024
 W008 --> W025
 W011 --> W025
 W023 --> W025
 W011 --> W026
 W025 --> W026
 W009 --> W027
 W012 --> W027
 W017 --> W027
 W019 --> W027
 W027 --> W028
 W012 --> W029
 W013 --> W029
 W012 --> W030
 W030 --> W031
 W009 --> W032
 W012 --> W032
 W030 --> W032
 W009 --> W033
 W012 --> W033
 W030 --> W033
 W032 --> W033
 W032 --> W034
 W033 --> W034
 W012 --> W035
 W023 --> W035
 W035 --> W036
 W009 --> W037
 W012 --> W037
 W035 --> W037
 W037 --> W038
 W010 --> W040
 W011 --> W040
 W012 --> W040
 W019 --> W040
 W023 --> W040
 W032 --> W040
 W033 --> W040
 W035 --> W040
 W037 --> W040
 W039 --> W040
 W010 --> W041
 W011 --> W041
 W039 --> W041
 W040 --> W041
 W007 --> W042
 W014 --> W042
 W014 --> W043
 W042 --> W043
 W002 --> W045
 W003 --> W045
 W011 --> W045
 W002 --> W046
 W011 --> W046
 W005 --> W047
 W046 --> W047
 W003 --> W048
 W004 --> W048
 W005 --> W048
 W006 --> W048
 W008 --> W048
 W009 --> W048
 W010 --> W048
 W039 --> W048
 W045 --> W048
 W047 --> W048
 W005 --> W049
 W045 --> W049
 W047 --> W049
 W048 --> W049
 W051 --> W049
 W049 --> W052
 W051 --> W052
```

Urutan topologis sah: V2-WP-001, V2-WP-002, V2-WP-003, V2-WP-007, V2-WP-006, V2-WP-008, V2-WP-009, V2-WP-039, V2-WP-044, V2-WP-051, V2-WP-050, V2-WP-011, V2-WP-004, V2-WP-010, V2-WP-005, V2-WP-014, V2-WP-012, V2-WP-017, V2-WP-023, V2-WP-045, V2-WP-046, V2-WP-013, V2-WP-042, V2-WP-030, V2-WP-018, V2-WP-019, V2-WP-021, V2-WP-024, V2-WP-025, V2-WP-035, V2-WP-047, V2-WP-015, V2-WP-029, V2-WP-043, V2-WP-031, V2-WP-032, V2-WP-020, V2-WP-027, V2-WP-022, V2-WP-026, V2-WP-036, V2-WP-037, V2-WP-048, V2-WP-016, V2-WP-033, V2-WP-028, V2-WP-038, V2-WP-049, V2-WP-034, V2-WP-040, V2-WP-052, V2-WP-041. Ini bukan tanggal jadwal atau kewajiban urut serial.

### Change register dependensi

Dependensi backend yang sebelumnya menunjuk hasil UI diganti dengan kontrak/service backend yang mendasari UI itu. Semua UI legacy tetap di paket integrasi dan harus lulus AC sebelum rilis. Penggantian ini usulan review, bukan penghapusan kebutuhan.

| Subtask | Dependensi lama | Dependensi baru | Alasan / gate pengganti |
| --- | --- | --- | --- |
| V2-TASK-037 | V2-TASK-036 | V2-TASK-035 | Kontrak backend reviewed, bukan menunggu integrasi UI; uji integrasi tetap wajib. |
| V2-TASK-039 | V2-TASK-036 | V2-TASK-035 | Kontrak backend reviewed, bukan menunggu integrasi UI; uji integrasi tetap wajib. |
| V2-TASK-039 | V2-TASK-075 | V2-TASK-074 | Kontrak backend reviewed, bukan menunggu integrasi UI; uji integrasi tetap wajib. |
| V2-TASK-041 | V2-TASK-036 | V2-TASK-035 | Kontrak backend reviewed, bukan menunggu integrasi UI; uji integrasi tetap wajib. |
| V2-TASK-043 | V2-TASK-061 | V2-TASK-060 | Kontrak backend reviewed, bukan menunggu integrasi UI; uji integrasi tetap wajib. |
| V2-TASK-045 | V2-TASK-061 | V2-TASK-060 | Kontrak backend reviewed, bukan menunggu integrasi UI; uji integrasi tetap wajib. |
| V2-TASK-047 | V2-TASK-044 | V2-TASK-043 | Kontrak backend reviewed, bukan menunggu integrasi UI; uji integrasi tetap wajib. |
| V2-TASK-047 | V2-TASK-046 | V2-TASK-045 | Kontrak backend reviewed, bukan menunggu integrasi UI; uji integrasi tetap wajib. |
| V2-TASK-049 | V2-TASK-048 | V2-TASK-047 | Kontrak backend reviewed, bukan menunggu integrasi UI; uji integrasi tetap wajib. |
| V2-TASK-051 | V2-TASK-050 | V2-TASK-049 | Kontrak backend reviewed, bukan menunggu integrasi UI; uji integrasi tetap wajib. |
| V2-TASK-055 | V2-TASK-036 | V2-TASK-035 | Kontrak backend reviewed, bukan menunggu integrasi UI; uji integrasi tetap wajib. |
| V2-TASK-057 | V2-TASK-061 | V2-TASK-060 | Kontrak backend reviewed, bukan menunggu integrasi UI; uji integrasi tetap wajib. |
| V2-TASK-062 | V2-TASK-061 | V2-TASK-060 | Kontrak backend reviewed, bukan menunggu integrasi UI; uji integrasi tetap wajib. |
| V2-TASK-064 | V2-TASK-061 | V2-TASK-060 | Kontrak backend reviewed, bukan menunggu integrasi UI; uji integrasi tetap wajib. |
| V2-TASK-066 | V2-TASK-065 | V2-TASK-064 | Kontrak backend reviewed, bukan menunggu integrasi UI; uji integrasi tetap wajib. |
| V2-TASK-068 | V2-TASK-065 | V2-TASK-064 | Kontrak backend reviewed, bukan menunggu integrasi UI; uji integrasi tetap wajib. |
| V2-TASK-068 | V2-TASK-067 | V2-TASK-066 | Kontrak backend reviewed, bukan menunggu integrasi UI; uji integrasi tetap wajib. |
| V2-TASK-070 | V2-TASK-061 | V2-TASK-060 | Kontrak backend reviewed, bukan menunggu integrasi UI; uji integrasi tetap wajib. |
| V2-TASK-074 | V2-TASK-036 | V2-TASK-035 | Kontrak backend reviewed, bukan menunggu integrasi UI; uji integrasi tetap wajib. |
| V2-TASK-082 | V2-TASK-063 | V2-TASK-062 | Kontrak backend reviewed, bukan menunggu integrasi UI; uji integrasi tetap wajib. |
| V2-TASK-085 | V2-TASK-038 | V2-TASK-037 | Kontrak backend reviewed, bukan menunggu integrasi UI; uji integrasi tetap wajib. |
| V2-TASK-085 | V2-TASK-040 | V2-TASK-039 | Kontrak backend reviewed, bukan menunggu integrasi UI; uji integrasi tetap wajib. |
| V2-TASK-085 | V2-TASK-042 | V2-TASK-041 | Kontrak backend reviewed, bukan menunggu integrasi UI; uji integrasi tetap wajib. |
| V2-TASK-085 | V2-TASK-075 | V2-TASK-074 | Kontrak backend reviewed, bukan menunggu integrasi UI; uji integrasi tetap wajib. |
| V2-TASK-087 | V2-TASK-052 | V2-TASK-051 | Kontrak backend reviewed, bukan menunggu integrasi UI; uji integrasi tetap wajib. |
| V2-TASK-099 | V2-TASK-116 | V2-TASK-115 | Kontrak backend reviewed, bukan menunggu integrasi UI; uji integrasi tetap wajib. |
| V2-TASK-099 | V2-TASK-122 | V2-TASK-121 | Kontrak backend reviewed, bukan menunggu integrasi UI; uji integrasi tetap wajib. |
| V2-TASK-101 | V2-TASK-110 | V2-TASK-109 | Kontrak backend reviewed, bukan menunggu integrasi UI; uji integrasi tetap wajib. |
| V2-TASK-101 | V2-TASK-112 | V2-TASK-111 | Kontrak backend reviewed, bukan menunggu integrasi UI; uji integrasi tetap wajib. |
| V2-TASK-105 | V2-TASK-104 | V2-TASK-103 | Kontrak backend reviewed, bukan menunggu integrasi UI; uji integrasi tetap wajib. |
| V2-TASK-107 | V2-TASK-104 | V2-TASK-103 | Kontrak backend reviewed, bukan menunggu integrasi UI; uji integrasi tetap wajib. |
| V2-TASK-109 | V2-TASK-104 | V2-TASK-103 | Kontrak backend reviewed, bukan menunggu integrasi UI; uji integrasi tetap wajib. |
| V2-TASK-111 | V2-TASK-110 | V2-TASK-109 | Kontrak backend reviewed, bukan menunggu integrasi UI; uji integrasi tetap wajib. |
| V2-TASK-113 | V2-TASK-110 | V2-TASK-109 | Kontrak backend reviewed, bukan menunggu integrasi UI; uji integrasi tetap wajib. |
| V2-TASK-115 | V2-TASK-104 | V2-TASK-103 | Kontrak backend reviewed, bukan menunggu integrasi UI; uji integrasi tetap wajib. |
| V2-TASK-115 | V2-TASK-122 | V2-TASK-121 | Kontrak backend reviewed, bukan menunggu integrasi UI; uji integrasi tetap wajib. |
| V2-TASK-117 | V2-TASK-116 | V2-TASK-115 | Kontrak backend reviewed, bukan menunggu integrasi UI; uji integrasi tetap wajib. |
| V2-TASK-119 | V2-TASK-100 | V2-TASK-099 | Kontrak backend reviewed, bukan menunggu integrasi UI; uji integrasi tetap wajib. |
| V2-TASK-119 | V2-TASK-102 | V2-TASK-101 | Kontrak backend reviewed, bukan menunggu integrasi UI; uji integrasi tetap wajib. |
| V2-TASK-119 | V2-TASK-118 | V2-TASK-117 | Kontrak backend reviewed, bukan menunggu integrasi UI; uji integrasi tetap wajib. |
| V2-TASK-121 | V2-TASK-104 | V2-TASK-103 | Kontrak backend reviewed, bukan menunggu integrasi UI; uji integrasi tetap wajib. |
| V2-TASK-123 | V2-TASK-116 | V2-TASK-115 | Kontrak backend reviewed, bukan menunggu integrasi UI; uji integrasi tetap wajib. |
| V2-TASK-123 | V2-TASK-118 | V2-TASK-117 | Kontrak backend reviewed, bukan menunggu integrasi UI; uji integrasi tetap wajib. |
| V2-TASK-125 | V2-TASK-118 | V2-TASK-117 | Kontrak backend reviewed, bukan menunggu integrasi UI; uji integrasi tetap wajib. |
| V2-TASK-129 | V2-TASK-128 | V2-TASK-127 | Kontrak backend reviewed, bukan menunggu integrasi UI; uji integrasi tetap wajib. |
| V2-TASK-129 | V2-TASK-132 | V2-TASK-131 | Kontrak backend reviewed, bukan menunggu integrasi UI; uji integrasi tetap wajib. |
| V2-TASK-129 | V2-TASK-134 | V2-TASK-133 | Kontrak backend reviewed, bukan menunggu integrasi UI; uji integrasi tetap wajib. |
| V2-TASK-131 | V2-TASK-128 | V2-TASK-127 | Kontrak backend reviewed, bukan menunggu integrasi UI; uji integrasi tetap wajib. |
| V2-TASK-133 | V2-TASK-065 | V2-TASK-064 | Kontrak backend reviewed, bukan menunggu integrasi UI; uji integrasi tetap wajib. |
| V2-TASK-139 | V2-TASK-128 | V2-TASK-127 | Kontrak backend reviewed, bukan menunggu integrasi UI; uji integrasi tetap wajib. |
| V2-TASK-139 | V2-TASK-136 | V2-TASK-135 | Kontrak backend reviewed, bukan menunggu integrasi UI; uji integrasi tetap wajib. |
| V2-TASK-139 | V2-TASK-138 | V2-TASK-137 | Kontrak backend reviewed, bukan menunggu integrasi UI; uji integrasi tetap wajib. |
| V2-TASK-141 | V2-TASK-140 | V2-TASK-139 | Kontrak backend reviewed, bukan menunggu integrasi UI; uji integrasi tetap wajib. |
| V2-TASK-143 | V2-TASK-142 | V2-TASK-141 | Kontrak backend reviewed, bukan menunggu integrasi UI; uji integrasi tetap wajib. |
| V2-TASK-153 | V2-TASK-061 | V2-TASK-060 | Kontrak backend reviewed, bukan menunggu integrasi UI; uji integrasi tetap wajib. |
| V2-TASK-153 | V2-TASK-044 | V2-TASK-043 | Kontrak backend reviewed, bukan menunggu integrasi UI; uji integrasi tetap wajib. |
| V2-TASK-155 | V2-TASK-061 | V2-TASK-060 | Kontrak backend reviewed, bukan menunggu integrasi UI; uji integrasi tetap wajib. |
| V2-TASK-160 | V2-TASK-112 | V2-TASK-111 | Kontrak backend reviewed, bukan menunggu integrasi UI; uji integrasi tetap wajib. |
| V2-TASK-162 | V2-TASK-118 | V2-TASK-117 | Kontrak backend reviewed, bukan menunggu integrasi UI; uji integrasi tetap wajib. |
| V2-TASK-164 | V2-TASK-128 | V2-TASK-127 | Kontrak backend reviewed, bukan menunggu integrasi UI; uji integrasi tetap wajib. |
| V2-TASK-166 | V2-TASK-142 | V2-TASK-141 | Kontrak backend reviewed, bukan menunggu integrasi UI; uji integrasi tetap wajib. |
| V2-TASK-187 | V2-TASK-027 | Gate internal kontrak V2-WP-014 | Repro/audit existing boleh dimulai; perubahan protokol target menunggu kontrak dataset dan review pada paket rollout. |
| V2-TASK-188 | V2-TASK-027 | Gate internal kontrak V2-WP-014 | Repro/audit existing boleh dimulai; perubahan protokol target menunggu kontrak dataset dan review pada paket rollout. |

Tambahan edge: V2-WP-049 menunggu runbook V2-WP-051; V2-WP-048 menunggu bukti baseline sandbox, keamanan, katalog/ledger, kasir, laporan dan Excel. Jika Excel tidak masuk scope produksi, bukti bahwa fitur berisiko dinonaktifkan dan keputusan scope resmi menggantikan gate remediasi Excel; bukan mengabaikan risiko. Release suite juga menunggu semua paket/subtask mandatory yang dipilih setelah observasi (tambahkan edge aktual lewat change register dan validasi DAG).

Critical path sementara: audit/observasi → scope/kontrak data/RBAC → master data dan ledger mandatory → checkout dan closing → staging/rehearsal + hardware + recovery → suite release → UAT/pelatihan → GO/NO-GO. Member/online hanya masuk jika mandatory. Tidak dilakukan CPM durasi karena scope dan kapasitas belum disahkan.

## 7. Legacy 41 task MVP

Tabel mempertahankan seluruh 41 ID dan judul lama yang diperiksa dari TASKS v0.2.1 (ringkasan judul panjang 037–041). Ini carry-over/regression/enhancement crosswalk, bukan pernyataan old task Done. Riwayat lengkap termasuk AC lama berada di permalink versi existing dan tab lama.

| Legacy ID | Pekerjaan historis | Legacy V2 successor(s) | Perlakuan |
| --- | --- | --- | --- |
| TASK-001 | Tetapkan kontrak irisan pertama | V2-TASK-019, V2-TASK-020, V2-TASK-023 | Review evidence; tidak duplikasi implementasi, status lama tetap di tracker existing |
| TASK-002 | Konfirmasi pembayaran dan setoran | V2-TASK-005, V2-TASK-025 | Review evidence; tidak duplikasi implementasi, status lama tetap di tracker existing |
| TASK-003 | Konfirmasi aturan stok dan data awal | V2-TASK-004, V2-TASK-006 | Review evidence; tidak duplikasi implementasi, status lama tetap di tracker existing |
| TASK-004 | Konfirmasi akses dan serah terima | V2-TASK-003, V2-TASK-026 | Review evidence; tidak duplikasi implementasi, status lama tetap di tracker existing |
| TASK-005 | Inventarisasi perangkat kasir | V2-TASK-003, V2-TASK-193 | Review evidence; tidak duplikasi implementasi, status lama tetap di tracker existing |
| TASK-006 | Siapkan fixture dan bukti uji | V2-TASK-008 | Review evidence; tidak duplikasi implementasi, status lama tetap di tracker existing |
| TASK-007 | Buat kerangka layar lokal | V2-TASK-009, V2-TASK-017 | Review evidence; tidak duplikasi implementasi, status lama tetap di tracker existing |
| TASK-008 | Siapkan SQLite dan migrasi inti | V2-TASK-028, V2-TASK-191 | Review evidence; tidak duplikasi implementasi, status lama tetap di tracker existing |
| TASK-009 | Implementasikan akses dan akun lokal | V2-TASK-013, V2-TASK-017 | Review evidence; tidak duplikasi implementasi, status lama tetap di tracker existing |
| TASK-010 | Implementasikan master produk dan lookup | V2-TASK-032, V2-TASK-033 | Review evidence; tidak duplikasi implementasi, status lama tetap di tracker existing |
| TASK-011 | Hubungkan layar login dan akun | V2-TASK-017, V2-TASK-030 | Review evidence; tidak duplikasi implementasi, status lama tetap di tracker existing |
| TASK-012 | Buat katalog admin dan keranjang | V2-TASK-032, V2-TASK-084 | Review evidence; tidak duplikasi implementasi, status lama tetap di tracker existing |
| TASK-013 | Uji akses dan katalog terintegrasi | V2-TASK-013, V2-TASK-033 | Review evidence; tidak duplikasi implementasi, status lama tetap di tracker existing |
| TASK-014 | Persistensikan pembukaan shift | V2-TASK-009, V2-TASK-136 | Review evidence; tidak duplikasi implementasi, status lama tetap di tracker existing |
| TASK-015 | Siapkan ledger dan saldo awal uji | V2-TASK-073, V2-TASK-190 | Review evidence; tidak duplikasi implementasi, status lama tetap di tracker existing |
| TASK-016 | Simpan checkout atomik dengan retry | V2-TASK-089, V2-TASK-097 | Review evidence; tidak duplikasi implementasi, status lama tetap di tracker existing |
| TASK-017 | Hubungkan shift dan checkout kasir | V2-TASK-009, V2-TASK-084 | Review evidence; tidak duplikasi implementasi, status lama tetap di tracker existing |
| TASK-018 | Buktikan irisan pertama offline | V2-TASK-009, V2-TASK-194 | Review evidence; tidak duplikasi implementasi, status lama tetap di tracker existing |
| TASK-019 | Pulihkan hasil checkout | V2-TASK-097 | Review evidence; tidak duplikasi implementasi, status lama tetap di tracker existing |
| TASK-020 | Tampilkan pemulihan checkout | V2-TASK-097 | Review evidence; tidak duplikasi implementasi, status lama tetap di tracker existing |
| TASK-021 | Cetak dari transaksi tersimpan | V2-TASK-095, V2-TASK-096, V2-TASK-193 | Review evidence; tidak duplikasi implementasi, status lama tetap di tracker existing |
| TASK-022 | Simpan penutupan dan ringkasan shift | V2-TASK-142 | Review evidence; tidak duplikasi implementasi, status lama tetap di tracker existing |
| TASK-023 | Buat layar penutupan shift | V2-TASK-142, V2-TASK-144 | Review evidence; tidak duplikasi implementasi, status lama tetap di tracker existing |
| TASK-024 | Uji restart, printer, dan dua shift | V2-TASK-009, V2-TASK-193 | Review evidence; tidak duplikasi implementasi, status lama tetap di tracker existing |
| TASK-025 | Simpan penerimaan dan mutasinya | V2-TASK-061, V2-TASK-070 | Review evidence; tidak duplikasi implementasi, status lama tetap di tracker existing |
| TASK-026 | Sediakan query laporan dasar | V2-TASK-152, V2-TASK-157 | Review evidence; tidak duplikasi implementasi, status lama tetap di tracker existing |
| TASK-027 | Buat layar penerimaan dan laporan | V2-TASK-070, V2-TASK-152 | Review evidence; tidak duplikasi implementasi, status lama tetap di tracker existing |
| TASK-028 | Buat cadangan dan validasi restore lokal | V2-TASK-014, V2-TASK-015 | Review evidence; tidak duplikasi implementasi, status lama tetap di tracker existing |
| TASK-029 | Uji penerimaan, laporan, dan cadangan | V2-TASK-078, V2-TASK-015, V2-TASK-194 | Review evidence; tidak duplikasi implementasi, status lama tetap di tracker existing |
| TASK-030 | Review runbook pemulihan dan cutover | V2-TASK-192, V2-TASK-196 | Review evidence; tidak duplikasi implementasi, status lama tetap di tracker existing |
| TASK-031 | Evaluasi Electron di Windows | V2-TASK-193 | Review evidence; tidak duplikasi implementasi, status lama tetap di tracker existing |
| TASK-032 | Review dan pilih baseline wrapper | V2-TASK-193, V2-TASK-019 | Review evidence; tidak duplikasi implementasi, status lama tetap di tracker existing |
| TASK-033 | Paketkan installer dan pembaruan | V2-TASK-016, V2-TASK-193 | Review evidence; tidak duplikasi implementasi, status lama tetap di tracker existing |
| TASK-034 | Kunci fixture dan kebijakan pilot | V2-TASK-019, V2-TASK-195 | Review evidence; tidak duplikasi implementasi, status lama tetap di tracker existing |
| TASK-035 | Uji terima pada PC tujuan | V2-TASK-193, V2-TASK-194 | Review evidence; tidak duplikasi implementasi, status lama tetap di tracker existing |
| TASK-036 | Putuskan kesiapan pilot | V2-TASK-196 | Review evidence; tidak duplikasi implementasi, status lama tetap di tracker existing |
| TASK-037 | QRIS manual: verifikasi, catatan kasir/waktu, UI, laporan terpisah | V2-TASK-090, V2-TASK-023 | Review evidence; tidak duplikasi implementasi, status lama tetap di tracker existing |
| TASK-038 | Migrasi data lama: ekspor, mapping, impor, rekonsiliasi | V2-TASK-190, V2-TASK-191 | Review evidence; tidak duplikasi implementasi, status lama tetap di tracker existing |
| TASK-039 | Koreksi stok admin dengan ledger dan audit | V2-TASK-078 | Review evidence; tidak duplikasi implementasi, status lama tetap di tracker existing |
| TASK-040 | Dashboard minimum admin | V2-TASK-145, V2-TASK-149 | Review evidence; tidak duplikasi implementasi, status lama tetap di tracker existing |
| TASK-041 | Uji paralel, rollback, berita acara GO/NO-GO | V2-TASK-195, V2-TASK-196 | Review evidence; tidak duplikasi implementasi, status lama tetap di tracker existing |

Seluruh successor V2-TASK pada tabel di atas dapat ditelusuri ke WP di §5. TASK-036 dilaporkan mencapai demo, tidak berarti status GO produksi. Riwayat spreadsheet tidak diubah.

## 8. Traceability dan validasi cakupan

| ID | Paket | Subtask legacy |
| --- | --- | --- |
| BR-01 | V2-WP-002, V2-WP-011, V2-WP-017, V2-WP-018 | V2-TASK-004, V2-TASK-020, V2-TASK-035, V2-TASK-036, V2-TASK-074, V2-TASK-075 |
| BR-02 | V2-WP-002, V2-WP-008, V2-WP-011, V2-WP-017, V2-WP-018 | V2-TASK-004, V2-TASK-020, V2-TASK-033, V2-TASK-037, V2-TASK-038 |
| BR-03 | V2-WP-002, V2-WP-011, V2-WP-017, V2-WP-018, V2-WP-027, V2-WP-028 | V2-TASK-004, V2-TASK-020, V2-TASK-039, V2-TASK-040, V2-TASK-041, V2-TASK-042, V2-TASK-085, V2-TASK-086 |
| BR-04 | V2-WP-002, V2-WP-011, V2-WP-019, V2-WP-020, V2-WP-021, V2-WP-022, V2-WP-040, V2-WP-041 | V2-TASK-004, V2-TASK-021, V2-TASK-043, V2-TASK-044, V2-TASK-047, V2-TASK-048, V2-TASK-055, V2-TASK-056, V2-TASK-147, V2-TASK-153, V2-TASK-154 |
| BR-05 | V2-WP-002, V2-WP-011, V2-WP-019, V2-WP-020, V2-WP-040, V2-WP-041 | V2-TASK-004, V2-TASK-021, V2-TASK-043, V2-TASK-044, V2-TASK-047, V2-TASK-048, V2-TASK-049, V2-TASK-050, V2-TASK-147, V2-TASK-153, V2-TASK-154 |
| BR-06 | V2-WP-002, V2-WP-011, V2-WP-019, V2-WP-020, V2-WP-023, V2-WP-024, V2-WP-040, V2-WP-041 | V2-TASK-004, V2-TASK-021, V2-TASK-045, V2-TASK-046, V2-TASK-047, V2-TASK-048, V2-TASK-066, V2-TASK-067, V2-TASK-147, V2-TASK-153, V2-TASK-154 |
| BR-07 | V2-WP-002, V2-WP-011, V2-WP-019, V2-WP-020, V2-WP-027, V2-WP-028 | V2-TASK-004, V2-TASK-021, V2-TASK-051, V2-TASK-052, V2-TASK-087, V2-TASK-088 |
| BR-08 | V2-WP-002, V2-WP-008, V2-WP-011, V2-WP-023, V2-WP-024, V2-WP-025, V2-WP-026 | V2-TASK-004, V2-TASK-022, V2-TASK-054, V2-TASK-059, V2-TASK-062, V2-TASK-063, V2-TASK-071, V2-TASK-072, V2-TASK-082, V2-TASK-083, V2-TASK-150 |
| BR-09 | V2-WP-002, V2-WP-011, V2-WP-023, V2-WP-024, V2-WP-035, V2-WP-036 | V2-TASK-004, V2-TASK-022, V2-TASK-064, V2-TASK-065, V2-TASK-066, V2-TASK-067, V2-TASK-133, V2-TASK-134 |
| BR-10 | V2-WP-002, V2-WP-008, V2-WP-011, V2-WP-025, V2-WP-026 | V2-TASK-004, V2-TASK-022, V2-TASK-076, V2-TASK-077, V2-TASK-078, V2-TASK-081 |
| BR-11 | V2-WP-002, V2-WP-009, V2-WP-012, V2-WP-027, V2-WP-028 | V2-TASK-005, V2-TASK-023, V2-TASK-090, V2-TASK-091, V2-TASK-092 |
| BR-12 | V2-WP-002, V2-WP-012, V2-WP-027, V2-WP-028 | V2-TASK-005, V2-TASK-023, V2-TASK-093, V2-TASK-094 |
| BR-13 | V2-WP-002, V2-WP-009, V2-WP-012, V2-WP-037, V2-WP-038 | V2-TASK-005, V2-TASK-023, V2-TASK-089, V2-TASK-135, V2-TASK-136, V2-TASK-141, V2-TASK-142 |
| BR-14 | V2-WP-002, V2-WP-012, V2-WP-030, V2-WP-031, V2-WP-033, V2-WP-034 | V2-TASK-005, V2-TASK-024, V2-TASK-099, V2-TASK-100, V2-TASK-103, V2-TASK-104, V2-TASK-105, V2-TASK-106, V2-TASK-115, V2-TASK-116, V2-TASK-121, V2-TASK-122, V2-TASK-123, V2-TASK-124 |
| BR-15 | V2-WP-002, V2-WP-012, V2-WP-032, V2-WP-034 | V2-TASK-005, V2-TASK-024, V2-TASK-101, V2-TASK-102, V2-TASK-109, V2-TASK-110, V2-TASK-111, V2-TASK-112, V2-TASK-113, V2-TASK-114 |
| BR-16 | V2-WP-002, V2-WP-012, V2-WP-033, V2-WP-034 | V2-TASK-005, V2-TASK-024, V2-TASK-117, V2-TASK-118, V2-TASK-125, V2-TASK-126 |
| BR-17 | V2-WP-002, V2-WP-012, V2-WP-035, V2-WP-036, V2-WP-037, V2-WP-038, V2-WP-040, V2-WP-041 | V2-TASK-005, V2-TASK-025, V2-TASK-127, V2-TASK-128, V2-TASK-129, V2-TASK-130, V2-TASK-131, V2-TASK-132, V2-TASK-137, V2-TASK-138, V2-TASK-139, V2-TASK-140, V2-TASK-141, V2-TASK-142, V2-TASK-164, V2-TASK-165 |
| BR-18 | V2-WP-010, V2-WP-013, V2-WP-015, V2-WP-016, V2-WP-035, V2-WP-036 | V2-TASK-019, V2-TASK-026, V2-TASK-029, V2-TASK-030, V2-TASK-031, V2-TASK-131, V2-TASK-132 |
| BR-19 | V2-WP-002, V2-WP-010, V2-WP-050 | V2-TASK-005, V2-TASK-019, V2-TASK-197 |
| CT-01 | V2-WP-001, V2-WP-003, V2-WP-010 | V2-TASK-001, V2-TASK-009, V2-TASK-019 |
| CT-02 | V2-WP-001, V2-WP-002, V2-WP-010, V2-WP-013, V2-WP-015 | V2-TASK-001, V2-TASK-002, V2-TASK-003, V2-TASK-019, V2-TASK-026, V2-TASK-031 |
| CT-03 | V2-WP-001, V2-WP-002, V2-WP-010, V2-WP-014, V2-WP-044, V2-WP-050, V2-WP-051, V2-WP-052 | V2-TASK-001, V2-TASK-006, V2-TASK-019, V2-TASK-027, V2-TASK-185, V2-TASK-186, V2-TASK-198, V2-TASK-199, V2-TASK-200 |
| CT-04 | V2-WP-001, V2-WP-002, V2-WP-010, V2-WP-014, V2-WP-043, V2-WP-050 | V2-TASK-001, V2-TASK-006, V2-TASK-019, V2-TASK-027, V2-TASK-174, V2-TASK-175, V2-TASK-176, V2-TASK-177, V2-TASK-198 |
| CT-05 | V2-WP-001, V2-WP-002, V2-WP-010, V2-WP-011, V2-WP-048, V2-WP-049, V2-WP-051 | V2-TASK-001, V2-TASK-002, V2-TASK-006, V2-TASK-019, V2-TASK-028, V2-TASK-194, V2-TASK-195, V2-TASK-196, V2-TASK-199 |
| DM-01 | V2-WP-002, V2-WP-011, V2-WP-046 | V2-TASK-002, V2-TASK-006, V2-TASK-028, V2-TASK-190 |
| DM-02 | V2-WP-002, V2-WP-011, V2-WP-046, V2-WP-047 | V2-TASK-006, V2-TASK-020, V2-TASK-028, V2-TASK-190, V2-TASK-191 |
| DM-03 | V2-WP-002, V2-WP-011, V2-WP-046, V2-WP-047 | V2-TASK-006, V2-TASK-028, V2-TASK-190, V2-TASK-191 |
| DM-04 | V2-WP-002, V2-WP-005, V2-WP-011, V2-WP-047, V2-WP-049 | V2-TASK-006, V2-TASK-015, V2-TASK-028, V2-TASK-191, V2-TASK-192, V2-TASK-195, V2-TASK-196 |
| DM-05 | V2-WP-002, V2-WP-011, V2-WP-045, V2-WP-049 | V2-TASK-002, V2-TASK-003, V2-TASK-028, V2-TASK-189, V2-TASK-193, V2-TASK-195 |
| FR-001 | V2-WP-008, V2-WP-011 | V2-TASK-020, V2-TASK-032, V2-TASK-034, V2-TASK-053, V2-TASK-073 |
| FR-002 | V2-WP-002, V2-WP-011, V2-WP-017, V2-WP-018, V2-WP-027, V2-WP-028 | V2-TASK-004, V2-TASK-020, V2-TASK-035, V2-TASK-036, V2-TASK-085, V2-TASK-086 |
| FR-003 | V2-WP-002, V2-WP-011, V2-WP-017, V2-WP-018 | V2-TASK-004, V2-TASK-020, V2-TASK-074, V2-TASK-075 |
| FR-004 | V2-WP-002, V2-WP-011, V2-WP-017, V2-WP-018, V2-WP-027, V2-WP-028 | V2-TASK-004, V2-TASK-020, V2-TASK-037, V2-TASK-038, V2-TASK-085, V2-TASK-086 |
| FR-005 | V2-WP-002, V2-WP-011, V2-WP-017, V2-WP-018 | V2-TASK-004, V2-TASK-020, V2-TASK-039, V2-TASK-040 |
| FR-006 | V2-WP-002, V2-WP-011, V2-WP-017, V2-WP-018 | V2-TASK-004, V2-TASK-020, V2-TASK-039, V2-TASK-040 |
| FR-007 | V2-WP-002, V2-WP-011, V2-WP-017, V2-WP-018, V2-WP-027, V2-WP-028 | V2-TASK-004, V2-TASK-020, V2-TASK-041, V2-TASK-042, V2-TASK-085, V2-TASK-086 |
| FR-008 | V2-WP-002, V2-WP-011, V2-WP-019, V2-WP-020, V2-WP-040, V2-WP-041 | V2-TASK-004, V2-TASK-021, V2-TASK-043, V2-TASK-044, V2-TASK-045, V2-TASK-046, V2-TASK-047, V2-TASK-048, V2-TASK-147, V2-TASK-153, V2-TASK-154 |
| FR-009 | V2-WP-002, V2-WP-011, V2-WP-019, V2-WP-020, V2-WP-022 | V2-TASK-004, V2-TASK-021, V2-TASK-049, V2-TASK-050, V2-TASK-148 |
| FR-010 | V2-WP-002, V2-WP-004, V2-WP-011, V2-WP-019, V2-WP-020, V2-WP-022 | V2-TASK-004, V2-TASK-021, V2-TASK-049, V2-TASK-050, V2-TASK-148, V2-TASK-173 |
| FR-011 | V2-WP-002, V2-WP-011, V2-WP-019, V2-WP-020, V2-WP-027, V2-WP-028 | V2-TASK-004, V2-TASK-021, V2-TASK-051, V2-TASK-052, V2-TASK-087, V2-TASK-088 |
| FR-012 | V2-WP-002, V2-WP-011, V2-WP-019, V2-WP-020, V2-WP-027, V2-WP-028 | V2-TASK-004, V2-TASK-021, V2-TASK-051, V2-TASK-052, V2-TASK-087, V2-TASK-088 |
| FR-013 | V2-WP-008 | V2-TASK-053, V2-TASK-054 |
| FR-014 | V2-WP-002, V2-WP-008, V2-WP-011, V2-WP-023, V2-WP-024, V2-WP-040, V2-WP-041 | V2-TASK-004, V2-TASK-022, V2-TASK-053, V2-TASK-059, V2-TASK-060, V2-TASK-061, V2-TASK-070, V2-TASK-071, V2-TASK-072, V2-TASK-155, V2-TASK-156 |
| FR-015 | V2-WP-002, V2-WP-011, V2-WP-021, V2-WP-022, V2-WP-023, V2-WP-024, V2-WP-040, V2-WP-041 | V2-TASK-004, V2-TASK-021, V2-TASK-022, V2-TASK-055, V2-TASK-056, V2-TASK-057, V2-TASK-058, V2-TASK-060, V2-TASK-061, V2-TASK-070, V2-TASK-155, V2-TASK-156 |
| FR-016 | V2-WP-002, V2-WP-011, V2-WP-025, V2-WP-026 | V2-TASK-004, V2-TASK-022, V2-TASK-062, V2-TASK-063, V2-TASK-082, V2-TASK-083, V2-TASK-150 |
| FR-017 | V2-WP-002, V2-WP-011, V2-WP-023, V2-WP-024, V2-WP-035, V2-WP-036 | V2-TASK-004, V2-TASK-022, V2-TASK-064, V2-TASK-065, V2-TASK-066, V2-TASK-067, V2-TASK-133, V2-TASK-134 |
| FR-018 | V2-WP-002, V2-WP-011, V2-WP-023, V2-WP-024 | V2-TASK-004, V2-TASK-022, V2-TASK-068, V2-TASK-069 |
| FR-019 | V2-WP-008, V2-WP-011 | V2-TASK-022, V2-TASK-073, V2-TASK-079, V2-TASK-080, V2-TASK-149, V2-TASK-157 |
| FR-020 | V2-WP-002, V2-WP-011, V2-WP-025, V2-WP-026 | V2-TASK-004, V2-TASK-022, V2-TASK-076, V2-TASK-077 |
| FR-021 | V2-WP-002, V2-WP-011, V2-WP-025, V2-WP-026 | V2-TASK-004, V2-TASK-022, V2-TASK-076, V2-TASK-077 |
| FR-022 | V2-WP-004, V2-WP-008, V2-WP-011 | V2-TASK-022, V2-TASK-078, V2-TASK-080, V2-TASK-081, V2-TASK-157, V2-TASK-173 |
| FR-023 | V2-WP-008, V2-WP-009, V2-WP-023 | V2-TASK-018, V2-TASK-032, V2-TASK-033, V2-TASK-059, V2-TASK-084 |
| FR-024 | V2-WP-008 | V2-TASK-033 |
| FR-025 | V2-WP-009, V2-WP-012 | V2-TASK-023, V2-TASK-084, V2-TASK-089 |
| FR-026 | V2-WP-009, V2-WP-012 | V2-TASK-023, V2-TASK-090 |
| FR-027 | V2-WP-002, V2-WP-012, V2-WP-027, V2-WP-028 | V2-TASK-005, V2-TASK-023, V2-TASK-091, V2-TASK-092 |
| FR-028 | V2-WP-002, V2-WP-012, V2-WP-027, V2-WP-028 | V2-TASK-005, V2-TASK-023, V2-TASK-093, V2-TASK-094 |
| FR-029 | V2-WP-029 | V2-TASK-095, V2-TASK-098, V2-TASK-171 |
| FR-030 | V2-WP-012, V2-WP-029, V2-WP-045 | V2-TASK-023, V2-TASK-095, V2-TASK-096, V2-TASK-189 |
| FR-031 | V2-WP-012, V2-WP-037, V2-WP-038, V2-WP-049 | V2-TASK-023, V2-TASK-135, V2-TASK-136, V2-TASK-195 |
| FR-032 | V2-WP-002, V2-WP-012, V2-WP-035, V2-WP-036, V2-WP-037, V2-WP-038, V2-WP-040, V2-WP-041, V2-WP-049 | V2-TASK-005, V2-TASK-025, V2-TASK-127, V2-TASK-128, V2-TASK-137, V2-TASK-138, V2-TASK-139, V2-TASK-140, V2-TASK-141, V2-TASK-142, V2-TASK-143, V2-TASK-144, V2-TASK-164, V2-TASK-165, V2-TASK-166, V2-TASK-167, V2-TASK-195 |
| FR-033 | V2-WP-009, V2-WP-012 | V2-TASK-023, V2-TASK-097 |
| FR-034 | V2-WP-002, V2-WP-012, V2-WP-030, V2-WP-031, V2-WP-033, V2-WP-034, V2-WP-040, V2-WP-041 | V2-TASK-005, V2-TASK-024, V2-TASK-099, V2-TASK-100, V2-TASK-103, V2-TASK-104, V2-TASK-105, V2-TASK-106, V2-TASK-107, V2-TASK-108, V2-TASK-119, V2-TASK-120, V2-TASK-121, V2-TASK-122, V2-TASK-160, V2-TASK-161 |
| FR-035 | V2-WP-002, V2-WP-012, V2-WP-033, V2-WP-034, V2-WP-040, V2-WP-041 | V2-TASK-005, V2-TASK-024, V2-TASK-099, V2-TASK-100, V2-TASK-115, V2-TASK-116, V2-TASK-119, V2-TASK-120, V2-TASK-123, V2-TASK-124, V2-TASK-162, V2-TASK-163 |
| FR-036 | V2-WP-002, V2-WP-012, V2-WP-033, V2-WP-034, V2-WP-040, V2-WP-041 | V2-TASK-005, V2-TASK-024, V2-TASK-117, V2-TASK-118, V2-TASK-119, V2-TASK-120, V2-TASK-123, V2-TASK-124, V2-TASK-162, V2-TASK-163 |
| FR-037 | V2-WP-002, V2-WP-012, V2-WP-033, V2-WP-034, V2-WP-040, V2-WP-041 | V2-TASK-005, V2-TASK-024, V2-TASK-125, V2-TASK-126, V2-TASK-162, V2-TASK-163 |
| FR-038 | V2-WP-002, V2-WP-012, V2-WP-032, V2-WP-033, V2-WP-034, V2-WP-040, V2-WP-041 | V2-TASK-005, V2-TASK-024, V2-TASK-101, V2-TASK-102, V2-TASK-109, V2-TASK-110, V2-TASK-111, V2-TASK-112, V2-TASK-113, V2-TASK-114, V2-TASK-119, V2-TASK-120, V2-TASK-160, V2-TASK-161 |
| FR-039 | V2-WP-002, V2-WP-012, V2-WP-032, V2-WP-034, V2-WP-040, V2-WP-041 | V2-TASK-005, V2-TASK-024, V2-TASK-101, V2-TASK-102, V2-TASK-109, V2-TASK-110, V2-TASK-111, V2-TASK-112, V2-TASK-160, V2-TASK-161 |
| FR-040 | V2-WP-002, V2-WP-012, V2-WP-035, V2-WP-036, V2-WP-040, V2-WP-041 | V2-TASK-005, V2-TASK-025, V2-TASK-127, V2-TASK-128, V2-TASK-129, V2-TASK-130, V2-TASK-131, V2-TASK-132, V2-TASK-133, V2-TASK-134, V2-TASK-164, V2-TASK-165 |
| FR-041 | V2-WP-002, V2-WP-012, V2-WP-037, V2-WP-038, V2-WP-040, V2-WP-041 | V2-TASK-005, V2-TASK-025, V2-TASK-137, V2-TASK-138, V2-TASK-139, V2-TASK-140, V2-TASK-141, V2-TASK-142, V2-TASK-143, V2-TASK-144, V2-TASK-166, V2-TASK-167 |
| FR-042 | V2-WP-002, V2-WP-004, V2-WP-013, V2-WP-015, V2-WP-016, V2-WP-023, V2-WP-024, V2-WP-029, V2-WP-035, V2-WP-036, V2-WP-041 | V2-TASK-003, V2-TASK-013, V2-TASK-026, V2-TASK-029, V2-TASK-030, V2-TASK-031, V2-TASK-071, V2-TASK-072, V2-TASK-096, V2-TASK-131, V2-TASK-132, V2-TASK-151, V2-TASK-173 |
| FR-043 | V2-WP-002, V2-WP-013, V2-WP-015, V2-WP-016 | V2-TASK-003, V2-TASK-026, V2-TASK-029, V2-TASK-030, V2-TASK-031 |
| FR-044 | V2-WP-004, V2-WP-013, V2-WP-015, V2-WP-016 | V2-TASK-013, V2-TASK-017, V2-TASK-026, V2-TASK-029, V2-TASK-030 |
| FR-045 | V2-WP-008, V2-WP-039, V2-WP-040, V2-WP-041 | V2-TASK-145, V2-TASK-146, V2-TASK-149, V2-TASK-152, V2-TASK-158, V2-TASK-159 |
| FR-046 | V2-WP-041 | V2-TASK-151 |
| FR-047 | V2-WP-002, V2-WP-007, V2-WP-014, V2-WP-042, V2-WP-043, V2-WP-050 | V2-TASK-006, V2-TASK-012, V2-TASK-027, V2-TASK-169, V2-TASK-170, V2-TASK-172, V2-TASK-174, V2-TASK-175, V2-TASK-176, V2-TASK-177, V2-TASK-178, V2-TASK-179, V2-TASK-180, V2-TASK-181, V2-TASK-182, V2-TASK-183, V2-TASK-184, V2-TASK-187, V2-TASK-188, V2-TASK-198 |
| FR-048 | V2-WP-002, V2-WP-014, V2-WP-043, V2-WP-050 | V2-TASK-006, V2-TASK-027, V2-TASK-174, V2-TASK-175, V2-TASK-176, V2-TASK-177, V2-TASK-178, V2-TASK-179, V2-TASK-180, V2-TASK-181, V2-TASK-182, V2-TASK-183, V2-TASK-198 |
| FR-049 | V2-WP-006, V2-WP-039, V2-WP-040, V2-WP-041, V2-WP-043 | V2-TASK-145, V2-TASK-146, V2-TASK-152, V2-TASK-158, V2-TASK-159, V2-TASK-168, V2-TASK-180, V2-TASK-181 |
| FR-050 | V2-WP-002, V2-WP-010, V2-WP-050 | V2-TASK-005, V2-TASK-019, V2-TASK-197 |
| FR-051 | V2-WP-041 | V2-TASK-146 |
| FR-052 | V2-WP-011, V2-WP-040, V2-WP-041 | V2-TASK-021, V2-TASK-147, V2-TASK-153, V2-TASK-154 |
| FR-053 | V2-WP-025, V2-WP-026 | V2-TASK-082, V2-TASK-083, V2-TASK-150 |
| FR-054 | V2-WP-011, V2-WP-021, V2-WP-022 | V2-TASK-021, V2-TASK-055, V2-TASK-056 |
| FR-055 | V2-WP-023 | V2-TASK-059 |
| FR-056 | V2-WP-012, V2-WP-030, V2-WP-031 | V2-TASK-024, V2-TASK-107, V2-TASK-108 |
| FR-057 | V2-WP-012, V2-WP-033, V2-WP-034 | V2-TASK-024, V2-TASK-119, V2-TASK-120 |
| FR-058 | V2-WP-012, V2-WP-033, V2-WP-034 | V2-TASK-024, V2-TASK-123, V2-TASK-124 |
| FR-059 | V2-WP-012, V2-WP-035, V2-WP-036, V2-WP-040, V2-WP-041 | V2-TASK-025, V2-TASK-127, V2-TASK-128, V2-TASK-164, V2-TASK-165 |
| FR-060 | V2-WP-012, V2-WP-037, V2-WP-038 | V2-TASK-025, V2-TASK-135, V2-TASK-136 |
| FR-061 | V2-WP-012, V2-WP-037, V2-WP-038 | V2-TASK-025, V2-TASK-139, V2-TASK-140 |
| FR-062 | V2-WP-040, V2-WP-041 | V2-TASK-155, V2-TASK-156 |
| FR-063 | V2-WP-040, V2-WP-041 | V2-TASK-158, V2-TASK-159 |
| FR-064 | V2-WP-040, V2-WP-041 | V2-TASK-160, V2-TASK-161 |
| FR-065 | V2-WP-040, V2-WP-041 | V2-TASK-162, V2-TASK-163 |
| FR-066 | V2-WP-006, V2-WP-007 | V2-TASK-010, V2-TASK-011, V2-TASK-012, V2-TASK-168 |
| FR-067 | V2-WP-029 | V2-TASK-171 |
| FR-068 | V2-WP-045 | V2-TASK-189 |
| FR-069 | V2-WP-004 | V2-TASK-173 |
| FR-070 | V2-WP-014, V2-WP-043 | V2-TASK-027, V2-TASK-178, V2-TASK-179 |
| FR-071 | V2-WP-014, V2-WP-043 | V2-TASK-027, V2-TASK-180, V2-TASK-181 |
| FR-072 | V2-WP-014, V2-WP-043 | V2-TASK-027, V2-TASK-182, V2-TASK-183 |
| FR-073 | V2-WP-014, V2-WP-044 | V2-TASK-027, V2-TASK-185 |
| FR-074 | V2-WP-014, V2-WP-044 | V2-TASK-027, V2-TASK-186 |
| FR-075 | V2-WP-014, V2-WP-050 | V2-TASK-027, V2-TASK-198 |
| NFR-01 | V2-WP-003, V2-WP-006, V2-WP-009, V2-WP-045, V2-WP-048 | V2-TASK-007, V2-TASK-008, V2-TASK-009, V2-TASK-084, V2-TASK-168, V2-TASK-193, V2-TASK-194 |
| NFR-02 | V2-WP-003, V2-WP-008, V2-WP-009, V2-WP-012, V2-WP-023, V2-WP-024, V2-WP-027, V2-WP-028, V2-WP-048 | V2-TASK-007, V2-TASK-008, V2-TASK-009, V2-TASK-023, V2-TASK-060, V2-TASK-061, V2-TASK-078, V2-TASK-079, V2-TASK-084, V2-TASK-093, V2-TASK-094, V2-TASK-097, V2-TASK-194 |
| NFR-03 | V2-WP-002, V2-WP-003, V2-WP-004, V2-WP-006, V2-WP-007, V2-WP-008, V2-WP-013, V2-WP-015, V2-WP-023, V2-WP-024, V2-WP-044, V2-WP-048 | V2-TASK-003, V2-TASK-007, V2-TASK-010, V2-TASK-011, V2-TASK-012, V2-TASK-013, V2-TASK-017, V2-TASK-026, V2-TASK-031, V2-TASK-068, V2-TASK-069, V2-TASK-080, V2-TASK-173, V2-TASK-185, V2-TASK-186, V2-TASK-194 |
| NFR-04 | V2-WP-005, V2-WP-007, V2-WP-014, V2-WP-042, V2-WP-044, V2-WP-048 | V2-TASK-012, V2-TASK-027, V2-TASK-169, V2-TASK-170, V2-TASK-172, V2-TASK-184, V2-TASK-185, V2-TASK-187, V2-TASK-188, V2-TASK-192, V2-TASK-194 |
| NFR-05 | V2-WP-003, V2-WP-004, V2-WP-007, V2-WP-014, V2-WP-042, V2-WP-048 | V2-TASK-007, V2-TASK-008, V2-TASK-012, V2-TASK-013, V2-TASK-016, V2-TASK-027, V2-TASK-169, V2-TASK-170, V2-TASK-172, V2-TASK-187, V2-TASK-188, V2-TASK-194 |
| NFR-06 | V2-WP-003, V2-WP-005, V2-WP-011, V2-WP-044, V2-WP-047, V2-WP-048, V2-WP-049, V2-WP-051 | V2-TASK-007, V2-TASK-008, V2-TASK-014, V2-TASK-015, V2-TASK-028, V2-TASK-186, V2-TASK-191, V2-TASK-192, V2-TASK-194, V2-TASK-196, V2-TASK-199 |
| NFR-07 | V2-WP-002, V2-WP-003, V2-WP-011, V2-WP-045, V2-WP-047, V2-WP-048, V2-WP-049, V2-WP-051, V2-WP-052 | V2-TASK-003, V2-TASK-007, V2-TASK-009, V2-TASK-028, V2-TASK-189, V2-TASK-191, V2-TASK-193, V2-TASK-194, V2-TASK-196, V2-TASK-199, V2-TASK-200 |
| NFR-08 | V2-WP-001, V2-WP-009, V2-WP-048, V2-WP-052 | V2-TASK-001, V2-TASK-018, V2-TASK-194, V2-TASK-200 |
| FEAT-CS-01 | V2-WP-009, V2-WP-045 | V2-TASK-018, V2-TASK-084, V2-TASK-193 |
| FEAT-CS-02 | V2-WP-027, V2-WP-028 | V2-TASK-085, V2-TASK-086 |
| FEAT-CS-03 | V2-WP-027, V2-WP-028 | V2-TASK-087, V2-TASK-088 |
| FEAT-CS-04 | V2-WP-003, V2-WP-009, V2-WP-012 | V2-TASK-009, V2-TASK-023, V2-TASK-089 |
| FEAT-CS-05 | V2-WP-009, V2-WP-012 | V2-TASK-023, V2-TASK-090 |
| FEAT-CS-06 | V2-WP-012, V2-WP-027, V2-WP-028 | V2-TASK-023, V2-TASK-091, V2-TASK-092 |
| FEAT-CS-07 | V2-WP-012, V2-WP-027, V2-WP-028 | V2-TASK-023, V2-TASK-093, V2-TASK-094 |
| FEAT-CS-08 | V2-WP-033, V2-WP-034 | V2-TASK-099, V2-TASK-100 |
| FEAT-CS-09 | V2-WP-032, V2-WP-034 | V2-TASK-101, V2-TASK-102 |
| FEAT-CS-10 | V2-WP-029, V2-WP-045 | V2-TASK-095, V2-TASK-193 |
| FEAT-CS-11 | V2-WP-029 | V2-TASK-096 |
| FEAT-CS-12 | V2-WP-003, V2-WP-009, V2-WP-012 | V2-TASK-009, V2-TASK-023, V2-TASK-097 |
| FEAT-CS-13 | V2-WP-050 | V2-TASK-197 |
| FEAT-DB-01 | V2-WP-039 | V2-TASK-145 |
| FEAT-DB-02 | V2-WP-041 | V2-TASK-146 |
| FEAT-DB-03 | V2-WP-041 | V2-TASK-147 |
| FEAT-DB-04 | V2-WP-022 | V2-TASK-148 |
| FEAT-DB-05 | V2-WP-008 | V2-TASK-149 |
| FEAT-DB-06 | V2-WP-026 | V2-TASK-150 |
| FEAT-DB-07 | V2-WP-041 | V2-TASK-151 |
| FEAT-FN-01 | V2-WP-012, V2-WP-035, V2-WP-036 | V2-TASK-025, V2-TASK-127, V2-TASK-128 |
| FEAT-FN-02 | V2-WP-012, V2-WP-035, V2-WP-036 | V2-TASK-025, V2-TASK-129, V2-TASK-130 |
| FEAT-FN-03 | V2-WP-035, V2-WP-036 | V2-TASK-131, V2-TASK-132 |
| FEAT-FN-04 | V2-WP-035, V2-WP-036 | V2-TASK-133, V2-TASK-134 |
| FEAT-FN-05 | V2-WP-037, V2-WP-038 | V2-TASK-135, V2-TASK-136 |
| FEAT-FN-06 | V2-WP-037, V2-WP-038 | V2-TASK-137, V2-TASK-138 |
| FEAT-FN-07 | V2-WP-037, V2-WP-038 | V2-TASK-139, V2-TASK-140 |
| FEAT-FN-08 | V2-WP-012, V2-WP-037, V2-WP-038 | V2-TASK-025, V2-TASK-141, V2-TASK-142 |
| FEAT-FN-09 | V2-WP-037, V2-WP-038 | V2-TASK-143, V2-TASK-144 |
| FEAT-IV-01 | V2-WP-008, V2-WP-046 | V2-TASK-073, V2-TASK-190 |
| FEAT-IV-02 | V2-WP-011, V2-WP-017, V2-WP-018 | V2-TASK-020, V2-TASK-074, V2-TASK-075 |
| FEAT-IV-03 | V2-WP-011, V2-WP-025, V2-WP-026 | V2-TASK-022, V2-TASK-076, V2-TASK-077 |
| FEAT-IV-04 | V2-WP-008 | V2-TASK-078 |
| FEAT-IV-05 | V2-WP-008 | V2-TASK-079 |
| FEAT-IV-06 | V2-WP-008 | V2-TASK-080 |
| FEAT-IV-07 | V2-WP-008 | V2-TASK-081 |
| FEAT-IV-08 | V2-WP-025, V2-WP-026 | V2-TASK-082, V2-TASK-083 |
| FEAT-MB-01 | V2-WP-012, V2-WP-030, V2-WP-031, V2-WP-046 | V2-TASK-024, V2-TASK-103, V2-TASK-104, V2-TASK-190 |
| FEAT-MB-02 | V2-WP-030, V2-WP-031 | V2-TASK-105, V2-TASK-106 |
| FEAT-MB-03 | V2-WP-030, V2-WP-031 | V2-TASK-107, V2-TASK-108 |
| FEAT-MB-04 | V2-WP-012, V2-WP-032, V2-WP-034 | V2-TASK-024, V2-TASK-109, V2-TASK-110 |
| FEAT-MB-05 | V2-WP-032, V2-WP-034 | V2-TASK-111, V2-TASK-112 |
| FEAT-MB-06 | V2-WP-032, V2-WP-034 | V2-TASK-113, V2-TASK-114 |
| FEAT-MB-07 | V2-WP-012, V2-WP-033, V2-WP-034 | V2-TASK-024, V2-TASK-115, V2-TASK-116 |
| FEAT-MB-08 | V2-WP-012, V2-WP-033, V2-WP-034 | V2-TASK-024, V2-TASK-117, V2-TASK-118 |
| FEAT-MB-09 | V2-WP-033, V2-WP-034 | V2-TASK-119, V2-TASK-120 |
| FEAT-MB-10 | V2-WP-033, V2-WP-034 | V2-TASK-121, V2-TASK-122 |
| FEAT-MB-11 | V2-WP-033, V2-WP-034 | V2-TASK-123, V2-TASK-124 |
| FEAT-MB-12 | V2-WP-033, V2-WP-034 | V2-TASK-125, V2-TASK-126 |
| FEAT-ON-01 | V2-WP-002, V2-WP-014, V2-WP-043 | V2-TASK-006, V2-TASK-027, V2-TASK-174, V2-TASK-175 |
| FEAT-ON-02 | V2-WP-002, V2-WP-014, V2-WP-043 | V2-TASK-006, V2-TASK-027, V2-TASK-176, V2-TASK-177 |
| FEAT-ON-03 | V2-WP-043 | V2-TASK-178, V2-TASK-179 |
| FEAT-ON-04 | V2-WP-043 | V2-TASK-180, V2-TASK-181 |
| FEAT-ON-05 | V2-WP-043 | V2-TASK-182, V2-TASK-183 |
| FEAT-ON-06 | V2-WP-007, V2-WP-014, V2-WP-042 | V2-TASK-012, V2-TASK-027, V2-TASK-184, V2-TASK-187 |
| FEAT-ON-07 | V2-WP-044 | V2-TASK-185 |
| FEAT-ON-08 | V2-WP-044 | V2-TASK-186 |
| FEAT-ON-09 | V2-WP-050, V2-WP-052 | V2-TASK-198, V2-TASK-200 |
| FEAT-PD-01 | V2-WP-008, V2-WP-046 | V2-TASK-032, V2-TASK-190 |
| FEAT-PD-02 | V2-WP-008 | V2-TASK-033 |
| FEAT-PD-03 | V2-WP-008 | V2-TASK-034 |
| FEAT-PD-04 | V2-WP-011, V2-WP-017, V2-WP-018 | V2-TASK-020, V2-TASK-035, V2-TASK-036 |
| FEAT-PD-05 | V2-WP-011, V2-WP-017, V2-WP-018 | V2-TASK-020, V2-TASK-037, V2-TASK-038 |
| FEAT-PD-06 | V2-WP-011, V2-WP-017, V2-WP-018 | V2-TASK-020, V2-TASK-039, V2-TASK-040 |
| FEAT-PD-07 | V2-WP-011, V2-WP-017, V2-WP-018 | V2-TASK-020, V2-TASK-041, V2-TASK-042 |
| FEAT-PD-08 | V2-WP-011, V2-WP-019, V2-WP-020 | V2-TASK-021, V2-TASK-043, V2-TASK-044 |
| FEAT-PD-09 | V2-WP-011, V2-WP-019, V2-WP-020 | V2-TASK-021, V2-TASK-045, V2-TASK-046 |
| FEAT-PD-10 | V2-WP-011, V2-WP-019, V2-WP-020 | V2-TASK-021, V2-TASK-047, V2-TASK-048 |
| FEAT-PD-11 | V2-WP-011, V2-WP-019, V2-WP-020 | V2-TASK-021, V2-TASK-049, V2-TASK-050 |
| FEAT-PD-12 | V2-WP-011, V2-WP-019, V2-WP-020 | V2-TASK-021, V2-TASK-051, V2-TASK-052 |
| FEAT-RP-01 | V2-WP-039 | V2-TASK-152 |
| FEAT-RP-02 | V2-WP-040, V2-WP-041 | V2-TASK-153, V2-TASK-154 |
| FEAT-RP-03 | V2-WP-040, V2-WP-041 | V2-TASK-155, V2-TASK-156 |
| FEAT-RP-04 | V2-WP-008 | V2-TASK-157 |
| FEAT-RP-05 | V2-WP-040, V2-WP-041 | V2-TASK-158, V2-TASK-159 |
| FEAT-RP-06 | V2-WP-040, V2-WP-041 | V2-TASK-160, V2-TASK-161 |
| FEAT-RP-07 | V2-WP-040, V2-WP-041 | V2-TASK-162, V2-TASK-163 |
| FEAT-RP-08 | V2-WP-040, V2-WP-041 | V2-TASK-164, V2-TASK-165 |
| FEAT-RP-09 | V2-WP-040, V2-WP-041 | V2-TASK-166, V2-TASK-167 |
| FEAT-RP-10 | V2-WP-006 | V2-TASK-010, V2-TASK-011, V2-TASK-168 |
| FEAT-RP-11 | V2-WP-005, V2-WP-007, V2-WP-014, V2-WP-042 | V2-TASK-012, V2-TASK-027, V2-TASK-169, V2-TASK-170, V2-TASK-187, V2-TASK-188, V2-TASK-192 |
| FEAT-SE-01 | V2-WP-002, V2-WP-004, V2-WP-013, V2-WP-015, V2-WP-016 | V2-TASK-003, V2-TASK-013, V2-TASK-026, V2-TASK-029, V2-TASK-030, V2-TASK-031 |
| FEAT-SE-02 | V2-WP-029 | V2-TASK-171 |
| FEAT-SE-03 | V2-WP-029 | V2-TASK-098 |
| FEAT-SE-04 | V2-WP-002, V2-WP-045 | V2-TASK-003, V2-TASK-189, V2-TASK-193 |
| FEAT-SE-05 | V2-WP-007, V2-WP-042 | V2-TASK-012, V2-TASK-172 |
| FEAT-SE-06 | V2-WP-004 | V2-TASK-173 |
| FEAT-SE-07 | V2-WP-005, V2-WP-047 | V2-TASK-014, V2-TASK-191, V2-TASK-192 |
| FEAT-SE-08 | V2-WP-005, V2-WP-047 | V2-TASK-015, V2-TASK-191, V2-TASK-192 |
| FEAT-SE-09 | V2-WP-003, V2-WP-004, V2-WP-045 | V2-TASK-008, V2-TASK-013, V2-TASK-016, V2-TASK-193 |
| FEAT-SE-10 | V2-WP-003, V2-WP-004, V2-WP-013 | V2-TASK-009, V2-TASK-013, V2-TASK-017, V2-TASK-026 |
| FEAT-SP-01 | V2-WP-008 | V2-TASK-053 |
| FEAT-SP-02 | V2-WP-008 | V2-TASK-054 |
| FEAT-SP-03 | V2-WP-011, V2-WP-021, V2-WP-022 | V2-TASK-021, V2-TASK-057, V2-TASK-058 |
| FEAT-SP-04 | V2-WP-021, V2-WP-022 | V2-TASK-055, V2-TASK-056 |
| FEAT-SP-05 | V2-WP-023 | V2-TASK-059 |
| FEAT-SP-06 | V2-WP-011, V2-WP-023, V2-WP-024 | V2-TASK-022, V2-TASK-060, V2-TASK-061 |
| FEAT-SP-07 | V2-WP-011, V2-WP-025, V2-WP-026 | V2-TASK-022, V2-TASK-062, V2-TASK-063 |
| FEAT-SP-08 | V2-WP-011, V2-WP-023, V2-WP-024 | V2-TASK-022, V2-TASK-064, V2-TASK-065 |
| FEAT-SP-09 | V2-WP-011, V2-WP-023, V2-WP-024 | V2-TASK-022, V2-TASK-066, V2-TASK-067 |
| FEAT-SP-10 | V2-WP-011, V2-WP-023, V2-WP-024 | V2-TASK-022, V2-TASK-068, V2-TASK-069 |
| FEAT-SP-11 | V2-WP-023 | V2-TASK-070 |
| FEAT-SP-12 | V2-WP-011, V2-WP-023, V2-WP-024 | V2-TASK-022, V2-TASK-071, V2-TASK-072 |
| GAP-001 | V2-WP-039 | V2-TASK-145 |
| GAP-002 | V2-WP-041 | V2-TASK-146 |
| GAP-003 | V2-WP-041 | V2-TASK-147 |
| GAP-004 | V2-WP-022 | V2-TASK-148 |
| GAP-005 | V2-WP-008 | V2-TASK-149 |
| GAP-006 | V2-WP-026 | V2-TASK-150 |
| GAP-007 | V2-WP-041 | V2-TASK-151 |
| GAP-008 | V2-WP-008 | V2-TASK-032 |
| GAP-009 | V2-WP-008 | V2-TASK-033 |
| GAP-010 | V2-WP-008 | V2-TASK-034 |
| GAP-011 | V2-WP-011, V2-WP-017, V2-WP-018 | V2-TASK-020, V2-TASK-035, V2-TASK-036 |
| GAP-012 | V2-WP-011, V2-WP-017, V2-WP-018 | V2-TASK-020, V2-TASK-037, V2-TASK-038 |
| GAP-013 | V2-WP-011, V2-WP-017, V2-WP-018 | V2-TASK-020, V2-TASK-039, V2-TASK-040 |
| GAP-014 | V2-WP-011, V2-WP-017, V2-WP-018 | V2-TASK-020, V2-TASK-041, V2-TASK-042 |
| GAP-015 | V2-WP-011, V2-WP-019, V2-WP-020 | V2-TASK-021, V2-TASK-043, V2-TASK-044 |
| GAP-016 | V2-WP-011, V2-WP-019, V2-WP-020 | V2-TASK-021, V2-TASK-045, V2-TASK-046 |
| GAP-017 | V2-WP-011, V2-WP-019, V2-WP-020 | V2-TASK-021, V2-TASK-047, V2-TASK-048 |
| GAP-018 | V2-WP-011, V2-WP-019, V2-WP-020 | V2-TASK-021, V2-TASK-049, V2-TASK-050 |
| GAP-019 | V2-WP-011, V2-WP-019, V2-WP-020 | V2-TASK-021, V2-TASK-051, V2-TASK-052 |
| GAP-020 | V2-WP-008 | V2-TASK-053 |
| GAP-021 | V2-WP-008 | V2-TASK-054 |
| GAP-022 | V2-WP-011, V2-WP-021, V2-WP-022 | V2-TASK-021, V2-TASK-057, V2-TASK-058 |
| GAP-023 | V2-WP-021, V2-WP-022 | V2-TASK-055, V2-TASK-056 |
| GAP-024 | V2-WP-023 | V2-TASK-059 |
| GAP-025 | V2-WP-011, V2-WP-023, V2-WP-024 | V2-TASK-022, V2-TASK-060, V2-TASK-061 |
| GAP-026 | V2-WP-011, V2-WP-025, V2-WP-026 | V2-TASK-022, V2-TASK-062, V2-TASK-063 |
| GAP-027 | V2-WP-011, V2-WP-023, V2-WP-024 | V2-TASK-022, V2-TASK-064, V2-TASK-065 |
| GAP-028 | V2-WP-011, V2-WP-023, V2-WP-024 | V2-TASK-022, V2-TASK-066, V2-TASK-067 |
| GAP-029 | V2-WP-011, V2-WP-023, V2-WP-024 | V2-TASK-022, V2-TASK-068, V2-TASK-069 |
| GAP-030 | V2-WP-023 | V2-TASK-070 |
| GAP-031 | V2-WP-011, V2-WP-023, V2-WP-024 | V2-TASK-022, V2-TASK-071, V2-TASK-072 |
| GAP-032 | V2-WP-008 | V2-TASK-073 |
| GAP-033 | V2-WP-011, V2-WP-017, V2-WP-018 | V2-TASK-020, V2-TASK-074, V2-TASK-075 |
| GAP-034 | V2-WP-011, V2-WP-025, V2-WP-026 | V2-TASK-022, V2-TASK-076, V2-TASK-077 |
| GAP-035 | V2-WP-008 | V2-TASK-078 |
| GAP-036 | V2-WP-008 | V2-TASK-079 |
| GAP-037 | V2-WP-008 | V2-TASK-080 |
| GAP-038 | V2-WP-008 | V2-TASK-081 |
| GAP-039 | V2-WP-025, V2-WP-026 | V2-TASK-082, V2-TASK-083 |
| GAP-040 | V2-WP-009 | V2-TASK-018, V2-TASK-084 |
| GAP-041 | V2-WP-027, V2-WP-028 | V2-TASK-085, V2-TASK-086 |
| GAP-042 | V2-WP-027, V2-WP-028 | V2-TASK-087, V2-TASK-088 |
| GAP-043 | V2-WP-003, V2-WP-009, V2-WP-012 | V2-TASK-009, V2-TASK-023, V2-TASK-089 |
| GAP-044 | V2-WP-009, V2-WP-012 | V2-TASK-023, V2-TASK-090 |
| GAP-045 | V2-WP-012, V2-WP-027, V2-WP-028 | V2-TASK-023, V2-TASK-091, V2-TASK-092 |
| GAP-046 | V2-WP-012, V2-WP-027, V2-WP-028 | V2-TASK-023, V2-TASK-093, V2-TASK-094 |
| GAP-047 | V2-WP-033, V2-WP-034 | V2-TASK-099, V2-TASK-100 |
| GAP-048 | V2-WP-032, V2-WP-034 | V2-TASK-101, V2-TASK-102 |
| GAP-049 | V2-WP-029 | V2-TASK-095 |
| GAP-050 | V2-WP-029 | V2-TASK-096 |
| GAP-051 | V2-WP-003, V2-WP-009, V2-WP-012 | V2-TASK-009, V2-TASK-023, V2-TASK-097 |
| GAP-052 | V2-WP-050 | V2-TASK-197 |
| GAP-053 | V2-WP-012, V2-WP-030, V2-WP-031 | V2-TASK-024, V2-TASK-103, V2-TASK-104 |
| GAP-054 | V2-WP-030, V2-WP-031 | V2-TASK-105, V2-TASK-106 |
| GAP-055 | V2-WP-030, V2-WP-031 | V2-TASK-107, V2-TASK-108 |
| GAP-056 | V2-WP-012, V2-WP-032, V2-WP-034 | V2-TASK-024, V2-TASK-109, V2-TASK-110 |
| GAP-057 | V2-WP-032, V2-WP-034 | V2-TASK-111, V2-TASK-112 |
| GAP-058 | V2-WP-032, V2-WP-034 | V2-TASK-113, V2-TASK-114 |
| GAP-059 | V2-WP-012, V2-WP-033, V2-WP-034 | V2-TASK-024, V2-TASK-115, V2-TASK-116 |
| GAP-060 | V2-WP-012, V2-WP-033, V2-WP-034 | V2-TASK-024, V2-TASK-117, V2-TASK-118 |
| GAP-061 | V2-WP-033, V2-WP-034 | V2-TASK-119, V2-TASK-120 |
| GAP-062 | V2-WP-033, V2-WP-034 | V2-TASK-121, V2-TASK-122 |
| GAP-063 | V2-WP-033, V2-WP-034 | V2-TASK-123, V2-TASK-124 |
| GAP-064 | V2-WP-033, V2-WP-034 | V2-TASK-125, V2-TASK-126 |
| GAP-065 | V2-WP-012, V2-WP-035, V2-WP-036 | V2-TASK-025, V2-TASK-127, V2-TASK-128 |
| GAP-066 | V2-WP-012, V2-WP-035, V2-WP-036 | V2-TASK-025, V2-TASK-129, V2-TASK-130 |
| GAP-067 | V2-WP-035, V2-WP-036 | V2-TASK-131, V2-TASK-132 |
| GAP-068 | V2-WP-035, V2-WP-036 | V2-TASK-133, V2-TASK-134 |
| GAP-069 | V2-WP-037, V2-WP-038 | V2-TASK-135, V2-TASK-136 |
| GAP-070 | V2-WP-037, V2-WP-038 | V2-TASK-137, V2-TASK-138 |
| GAP-071 | V2-WP-037, V2-WP-038 | V2-TASK-139, V2-TASK-140 |
| GAP-072 | V2-WP-012, V2-WP-037, V2-WP-038 | V2-TASK-025, V2-TASK-141, V2-TASK-142 |
| GAP-073 | V2-WP-037, V2-WP-038 | V2-TASK-143, V2-TASK-144 |
| GAP-074 | V2-WP-039 | V2-TASK-152 |
| GAP-075 | V2-WP-040, V2-WP-041 | V2-TASK-153, V2-TASK-154 |
| GAP-076 | V2-WP-040, V2-WP-041 | V2-TASK-155, V2-TASK-156 |
| GAP-077 | V2-WP-008 | V2-TASK-157 |
| GAP-078 | V2-WP-040, V2-WP-041 | V2-TASK-158, V2-TASK-159 |
| GAP-079 | V2-WP-040, V2-WP-041 | V2-TASK-160, V2-TASK-161 |
| GAP-080 | V2-WP-040, V2-WP-041 | V2-TASK-162, V2-TASK-163 |
| GAP-081 | V2-WP-040, V2-WP-041 | V2-TASK-164, V2-TASK-165 |
| GAP-082 | V2-WP-040, V2-WP-041 | V2-TASK-166, V2-TASK-167 |
| GAP-083 | V2-WP-006 | V2-TASK-010, V2-TASK-011, V2-TASK-168 |
| GAP-084 | V2-WP-007, V2-WP-014, V2-WP-042 | V2-TASK-012, V2-TASK-027, V2-TASK-169, V2-TASK-170, V2-TASK-187, V2-TASK-188 |
| GAP-085 | V2-WP-002, V2-WP-004, V2-WP-013, V2-WP-015, V2-WP-016 | V2-TASK-003, V2-TASK-013, V2-TASK-026, V2-TASK-029, V2-TASK-030, V2-TASK-031 |
| GAP-086 | V2-WP-029 | V2-TASK-171 |
| GAP-087 | V2-WP-029 | V2-TASK-098 |
| GAP-088 | V2-WP-045 | V2-TASK-189 |
| GAP-089 | V2-WP-007, V2-WP-042 | V2-TASK-012, V2-TASK-172 |
| GAP-090 | V2-WP-004 | V2-TASK-173 |
| GAP-091 | V2-WP-005 | V2-TASK-014 |
| GAP-092 | V2-WP-005 | V2-TASK-015 |
| GAP-093 | V2-WP-003, V2-WP-004 | V2-TASK-008, V2-TASK-013, V2-TASK-016 |
| GAP-094 | V2-WP-003, V2-WP-004, V2-WP-013 | V2-TASK-009, V2-TASK-013, V2-TASK-017, V2-TASK-026 |
| GAP-095 | V2-WP-014, V2-WP-043 | V2-TASK-027, V2-TASK-174, V2-TASK-175 |
| GAP-096 | V2-WP-014, V2-WP-043 | V2-TASK-027, V2-TASK-176, V2-TASK-177 |
| GAP-097 | V2-WP-043 | V2-TASK-178, V2-TASK-179 |
| GAP-098 | V2-WP-043 | V2-TASK-180, V2-TASK-181 |
| GAP-099 | V2-WP-043 | V2-TASK-182, V2-TASK-183 |
| GAP-100 | V2-WP-007, V2-WP-014, V2-WP-042 | V2-TASK-012, V2-TASK-027, V2-TASK-184, V2-TASK-187 |
| GAP-101 | V2-WP-044 | V2-TASK-185 |
| GAP-102 | V2-WP-044 | V2-TASK-186 |
| GAP-103 | V2-WP-050, V2-WP-052 | V2-TASK-198, V2-TASK-200 |
| GAP-104 | V2-WP-002, V2-WP-011, V2-WP-046, V2-WP-047 | V2-TASK-002, V2-TASK-006, V2-TASK-028, V2-TASK-190, V2-TASK-191 |
| GAP-105 | V2-WP-002, V2-WP-011, V2-WP-045 | V2-TASK-002, V2-TASK-003, V2-TASK-028, V2-TASK-193 |
| GAP-106 | V2-WP-005, V2-WP-007, V2-WP-011, V2-WP-047 | V2-TASK-012, V2-TASK-028, V2-TASK-191, V2-TASK-192 |
| GAP-107 | V2-WP-002, V2-WP-010, V2-WP-048, V2-WP-049 | V2-TASK-002, V2-TASK-006, V2-TASK-019, V2-TASK-194, V2-TASK-195, V2-TASK-196 |

Validasi struktural: 200/200 legacy task tepat satu paket; 52 pasangan WP/Prompt unik; 112/112 requirement, 103/103 fitur, 107/107 gap; 24 DEMO dan 25 BIZ pada REQUIREMENTS tetap ada; 11 fase primer/sekunder; DAG paket lulus topological sort, tidak ada siklus internal subtask pada graf yang direvisi. Pemetaan adalah coverage, bukan fulfillment. Audit semantik dan persetujuan manusia tetap diperlukan.

## 9. Kapasitas, PIC dan pelaksanaan

| Fase primer | Paket |
| --- | --- |
| PH-00 | 2 |
| PH-01 | 6 |
| PH-02 | 7 |
| PH-03 | 7 |
| PH-04 | 4 |
| PH-05 | 3 |
| PH-06 | 5 |
| PH-07 | 4 |
| PH-08 | 6 |
| PH-09 | 5 |
| PH-10 | 3 |

| PIC utama | Paket | Jam legacy dalam paket (bukan jam personal) |
| --- | --- | --- |
| David | 11 | 64–90 |
| Syafroni | 13 | 128–256 |
| Rahmat | 19 | 214–354 |
| Naazmi | 9 | 92–146 |

| Readiness | Paket |
| --- | --- |
| READY | 5 |
| CONDITIONAL | 13 |
| BLOCKED | 31 |
| DEFERRED | 3 |

Total indikatif penjumlahan estimasi legacy 498–846 jam, belum dikalibrasi; konsolidasi mengurangi administrasi 148 unit (74%), bukan pengurangan effort dengan persentase sama. Asumsi ROADMAP 12 jam × 4 anggota × 4 minggu = 192 jam bruto, 134,4 jam efektif setelah cadangan 30%; jangan menjanjikan backlog penuh Januari. PIC backend/front berat; WIP satu irisan aktif per anggota, QA dan reviewer mengikuti increment; estimasi per subtask setelah baseline, scope dan dependency review. Paket besar dipecah PR per subalur namun tetap satu WP/prompt.

Sebelum observasi: mulai V2-WP-001, V2-WP-008, V2-WP-009, V2-WP-039, V2-WP-051 setelah DoR. Bagian independen dari V2-WP-002, V2-WP-003, V2-WP-004, V2-WP-005, V2-WP-006, V2-WP-007, V2-WP-010, V2-WP-011, V2-WP-012, V2-WP-013, V2-WP-014, V2-WP-029, V2-WP-042 hanya yang dinyatakan aman pada kartu (izin/checklist, fixture, audit, draft/runbook); tidak mengaktifkan SOP. Setelah observasi: review BIZ dan scope, buka kontrak yang disahkan, baru domain dan UI terkait. BLOCKED dibuka per subtask setelah bukti keputusan, kontrak, dan dependency; DEFERRED hanya melalui perubahan scope. Jika observasi tertunda, lanjut stabilisasi dan persiapan, tahan kebijakan uang, stok, role, migrasi dan go-live.

## 10. Definition of Ready / Done dan gate produksi

DoR: source/HEAD dan Package ID dan Subtask ID jelas; PIC/reviewer; scope/AC kecil; dependensi coding selesai atau bagian aman tertulis; keputusan BIZ/DEC yang diperlukan disahkan atau fixture provisional diberi label; target root sandbox and data synthetic; kontrak API/skema/izin reviewed; rollback/test plan; tidak ada conflict mandatory yang belum dijawab. READY bukan izin commit atau produksi. CONDITIONAL hanya bagian independen; BLOCKED harus punya alasan dan kondisi pembukaan di kartu; DEFERRED tidak dieksekusi.

DoD: diff/artefak minimal dan fokus, no destructive operation, AC normal/negative dan regresi yang relevan lulus (actual evidence); code owner/reviewer menyetujui; data/invariant dan RBAC diverifikasi; migration rollback pada copy jika terkait; docs/decision IDs diperbarui melalui review; PR link dan hasil tes jelas; package/subtask progress Done only after review. Business UAT and hardware/production are separate gate. Jika test tidak jalan → partial/blocked, jangan mengganti expected dengan observed.

Gate produksi tidak dikurangi: baseline/installer operasional terpin; sandbox/data/config/log/backup/namespace terisolasi; RBAC dan ownership negatif; perangkat PC toko, scanner, thermal printer, cash drawer; cold start offline dan crash recovery; retry pembayaran eksternal ambigu; backup/restore terpisah; mapping migrasi dan rekonsiliasi saldo/stok/member yang disahkan; semua AC mandatory, uji paralel, UAT pengelola, pelatihan operator, fallback/rollback, berita acara GO/NO-GO, runbook dukungan awal. Jika scope belum disahkan atau satu gate kritis gagal, NO-GO; Januari 2027 bersyarat. Semua fase 00–10 dan gate asal ROADMAP tetap berlaku. Tidak menjalankan cutover pada tahap dokumentasi.

## 11. Tracker dan prompt V2

Spreadsheet HAHAHA: [existing tracker](https://docs.google.com/spreadsheets/d/1D9luf6n2STOOsTSR3lOkdUTf2WmD4NPe7K51hcRqT9o/edit). ROADMAP v0.1.1 records 8 existing tabs and 41 legacy tasks; no spreadsheet modification/recheck today. After 12 drafts reviewed, create only two new tabs and preserve all historical sheets and rows. TASKS.md is source of specification, spreadsheet is daily status. Namespace aktif V2-WP-xxx dan V2-WPP-xxx; V2-TASK/V2-P adalah legacy konsolidasi, CF-10 tetap terbuka terhadap ROADMAP sumber. Satu paket/satu prompt stabil; subtask ditulis dalam scope prompt dan legacy mapping. No prompt complete per task generated in this work.

| ROADMAP & TASK V2 column | Source / meaning |
| --- | --- |
| Urutan | Topological ordering of dependency DAG; may differ from phase index |
| Prompt ID | V2-WPP-xxx |
| Task ID | V2-WP-xxx |
| Fase/modul | PH-xx and module |
| Pekerjaan | Title |
| Pemilik | PIC |
| Reviewer | Reviewer |
| Mulai | Actual/target after agreement; blank until known |
| Target | Conditional date |
| Prioritas | P0/P1/P2 |
| Readiness | READY/CONDITIONAL/BLOCKED/DEFERRED |
| Status task | Backlog/To do/In progress/Review/Done; readiness separate |
| Dependensi coding | Package IDs |
| Dependensi keputusan bisnis | BIZ/DEC + decision evidence |
| Requirement/Feature ID | Stable source IDs |
| Hasil minimum | Acceptance/result |
| Link PR | Actual link only |
| Bukti tes | Actual sanitized evidence |
| Catatan/blocker | Reason and opening condition |
| Syarat produksi | Scope/UAT gate |
| Tambahan opsional | Gap ID, legacy ID, doc version, estimation, updated at, mandatory/candidate/deferred status |

| PROMPT AI V2 column | Source / meaning |
| --- | --- |
| Prompt ID | One per package |
| Task ID | Same mapping |
| Pemilik | PIC |
| Pekerjaan | Outcome |
| Dependensi | Coding + decision |
| Tes minimum | Package card and subtask tests |
| Branch contoh | feat/v2-wp-xxx-short-slug or fix/test/docs |
| Prompt lengkap siap salin | Future step; generate from task after review |
| Kategori | Task category |
| Syarat produksi | Gate |
| Status kesiapan prompt | Draft/Review/Ready/Blocked; distinct task progress |
| Tambahan opsional | Version, doc refs, gap/feature IDs, blocker, last update |

Workflow: David reviews specs and creates tabs only when authorized; assign owner and reviewer; use topological order and readiness; prompt template from HANDOVER; copy exact package and relevant subtask; run branch and tests, request review; update spreadsheet daily after evidence; if spec changes update TASKS/decision source via review and version, then reconcile sheet. Preserve old dashboard formula/tab data; no edits made in this work.

## 12. Konflik dan keputusan terbuka

| ID | Issue | Action |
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
| CF-10 | ROADMAP contoh TASK-V2/PROMPT-V2 dan kolom berbeda dari master prompt | TASKS menggunakan V2-WP/V2-WPP (V2-TASK/V2-P legacy) sesuai master; pertahankan kolom master plus kolom opsional fase, legacy, gap, versi, tanggal update. Sinkronkan ROADMAP setelah persetujuan. |
| CF-11 | GAP §7 H09 DEFECT statis vs ROADMAP §4 semua historis UNVERIFIED | Gunakan bukti statis GAP; reproduce baru tetap pending, bukan insiden produksi. |
| CF-12 | Inter target vs Segoe UI token aktual | Syafroni: Inter lokal hanya setelah review dan uji; jangan redesign massal. |
| CF-13 | AUTHORIZATION addendum BUG-207 menyatakan tidak ada reset sandi akun lain; UI AccountsPage mempunyai resetAccountPassword | Rahmat: periksa handler dan policy reset; jangan mengaktifkan hak baru dari UI. |
| CF-14 | Sumber lama memakai CONTEXT dan SCOPE/AC; PROJECT-CONTEXT dan register baru masih draft | David: rekonsiliasi AGENTS/DEC/SCOPE/API_CONTRACT, tanpa mengganti histori. |

Setiap paket BLOCKED memiliki dependensi, keputusan dan kondisi pembukaan per subtask. Paket konsolidasi berstatus draft, task owner assignments proposed (not agreed schedules). Release scope selection will add explicit mandatory task dependencies to release-suite; not yet populated because would invent scope. Scope changes recorded and reviewers approve. Do not update prior sources until instructed.

## 13. References dan batas audit

Sumber lokal dibaca kembali dari file aktual (v0.1.1):

- `PROJECT-CONTEXT.md` (SHA-256 `8bad795a9552deb0cd8821a7051089cd99b892cfb82ef71b068888c35e1a230f`).
- `REQUIREMENTS.md` (SHA-256 `1c8bba6f1643fac525ce3e6a9f267a8402c76f8629162abd6c24ed5909f1a740`).
- `FEATURES.md` (SHA-256 `13f9b2057a3943600ef171e48720260210d8b2006001d22e2caed32eb9f30b6d`).
- `ROADMAP.md` (SHA-256 `ba8c1e988bce6e0c8efc6fd98530ced2c13c03f6047616006919e9f0dd53a170`).
- `OBSERVATION-CHECKLIST.md` (SHA-256 `e8ec83870a449265bc02f02efb92d2cdc80d4a3ebcc191e0ed3a84ac5d5b906e`).
- `GAP-ANALYSIS.md` (SHA-256 `5e630a1ce9c5a82e0287d6760266770374bdd2ae6a1073d3f8130c4101b782a7`).

Dokumen paket desain (versi draft): `PRD.md` v0.4.0; `DATABASE.md` v0.3.0; `ARCHITECTURE.md` v0.3.0; `AUTHORIZATION.md` v0.3.0; `HANDOVER.md` v0.1.1.

- [AGENTS.md (baseline historis)](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/AGENTS.md).
- [README.md (baseline historis)](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/README.md).
- [docs/product/DECISIONS.md (baseline historis)](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/docs/product/DECISIONS.md).
- [docs/product/PRD.md (baseline historis)](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/docs/product/PRD.md).
- [docs/architecture/DATABASE.md (baseline historis)](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/docs/architecture/DATABASE.md).
- [docs/architecture/ARCHITECTURE.md (baseline historis)](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/docs/architecture/ARCHITECTURE.md).
- [docs/security/AUTHORIZATION.md (baseline historis)](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/docs/security/AUTHORIZATION.md).
- [docs/product/TASKS.md (baseline historis)](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/a30b184f8a4eedf10ba465530d3f3e62a089d5a7/docs/product/TASKS.md).
- [PR #59](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/pull/59) — checkpoint demo; 507/507 dilaporkan, bukan tes baru.
- [Spreadsheet HAHAHA existing (not modified)](https://docs.google.com/spreadsheets/d/1D9luf6n2STOOsTSR3lOkdUTf2WmD4NPe7K51hcRqT9o/edit)
- ROADMAP §5–§14: phase and gate; OBSERVATION-CHECKLIST §7–§12: pending questions.

GLOBAL DOCUMENTATION INSTRUCTIONS dan teks terpisah PROMPT 07–12 tidak ditemukan melalui pemeriksaan konteks; master prompt yang dilampirkan menjadi spesifikasi pengganti. ChatPRD template mengembalikan FORBIDDEN, sehingga penyusunan Markdown dilakukan langsung. Audit v0.3.0 sebelumnya memeriksa file/simbol terpilih dan empat migrasi. Pada konsolidasi ini HEAD master diverifikasi ulang sama dengan snapshot; AGENTS, DECISIONS, backend/package.json, frontend/src/app/navigation.ts, backend/src/checkout/service.ts, backend/src/reports/excelSync.ts dan desktop/builder-sandbox.json diperiksa ulang. Tidak mengaudit seluruh kode atau menjalankan tes.

SHA-256 12 sumber sebelum konsolidasi (hash file UTF-8 yang dibaca):

| File | SHA-256 |
| --- | --- |
| ARCHITECTURE.md | `99361f2897ca3de7482e329f72423636da551a089f953aab277f98c25216ce37` |
| AUTHORIZATION.md | `0f21274332d5cea14e00fa1d1dea6b44e427e48c512772cf5fff6c628a08465d` |
| DATABASE.md | `79bcf4eeaf4f4bb0fbfe4b79a6b6c8e4ad9cd219b6935e9d56d6ba1293978fb9` |
| FEATURES.md | `13f9b2057a3943600ef171e48720260210d8b2006001d22e2caed32eb9f30b6d` |
| GAP-ANALYSIS.md | `5e630a1ce9c5a82e0287d6760266770374bdd2ae6a1073d3f8130c4101b782a7` |
| HANDOVER.md | `cb8d8c2af357cc409f06e6818babd0a32221967b40176f98026c69d9cbcf7645` |
| OBSERVATION-CHECKLIST.md | `e8ec83870a449265bc02f02efb92d2cdc80d4a3ebcc191e0ed3a84ac5d5b906e` |
| PRD.md | `9d4a5bac6fac9b5756b85a947d4681aac255d9c72e61904d09a8451eee44bc69` |
| PROJECT-CONTEXT.md | `8bad795a9552deb0cd8821a7051089cd99b892cfb82ef71b068888c35e1a230f` |
| REQUIREMENTS.md | `1c8bba6f1643fac525ce3e6a9f267a8402c76f8629162abd6c24ed5909f1a740` |
| ROADMAP.md | `ba8c1e988bce6e0c8efc6fd98530ced2c13c03f6047616006919e9f0dd53a170` |
| TASKS.md | `6716b41129f9d075d46350336f70f925cb2a7c3b964ca43bf139a03bb677ff09` |

## 14. Revision History

| Versi | Tanggal / sumber | Perubahan |
| --- | --- | --- |
| 0.2.1 | 11 Nov 2026 | 41 task backlog aktif pada rencana 14 hari; gate final dan addendum task 037–041; status historis bukan progres sekarang. |
| 0.3.0 | 3 Des 2026 | Backlog V2 200 task, distinct prompt IDs, DAG, 41 legacy crosswalk, tracker columns and scope gate. |
| 0.4.0 | 4 Des 2026 | Konsolidasi 200 task menjadi 52 WP, mapping legacy, DAG, pengujian dan gate tetap; namespace V2-WP/V2-WPP; sinkronisasi HANDOVER. |

Versi lama tetap tersedia pada permalink commit di References; tidak dihapus atau ditimpa pada repository.
