# FEATURE-INVENTORY — SAM Mart POS V2


## 1. Document Control

| Atribut | Nilai |
| --- | --- |
| Versi | 0.1.0 |
| Status | DRAFT — CONSOLIDATED FEATURE INVENTORY, PENDING AUDIT AND REVIEW |
| Tanggal | 8 Desember 2026 |
| Proyek | SAM Mart POS — SAM Mart Universitas Muhammadiyah Riau |
| Tim | David (koordinator, analisis, database dan review); Syafroni (frontend); Rahmat (backend/integrasi); Naazmi (QA/dokumentasi) |
| Metode | AI-assisted software engineering; enhancement existing, bukan greenfield |
| HEAD master pada pemeriksaan awal A-02 | 09d990f56f157328da40327a3cff90b8c2cf4bc2 |
| Sumber observasi | OBSERVATION-RESULTS.md v0.1.1 — ringkasan, foto asli pending |
| Demo | 14 Desember 2026, sandbox; kandidat, bukan kelulusan |
| Go-live | Januari 2027, bersyarat |
| Biaya | Target langganan software Rp0 dalam batas penggunaan sah |
| Batas | Dokumen inventaris saja; A-03 belum dimulai; bukan otorisasi implementasi |


## 2. Executive Summary

Inventaris mengelompokkan 501 butir minimum pada master prompt menjadi 201 kemampuan kanonis (termasuk 8 kemampuan tambahan yang memperjelas baseline, ADD dan laporan koordinator). Pengelompokan bukan penghapusan kemampuan: setiap subkemampuan sumber dicatat di §9 dan crosswalk. Seluruh 112 requirement, 103 FEAT, 107 GAP, 24 DEMO, 25 BIZ, 86 F, 44 NOT dan 30 ADD mendapat hubungan kandidat atau disposisi. Enam OBS tetap belum dipetakan. Tidak ada klaim lulus tes baru. Cakupan perencanaan tidak berarti izin produksi.

SAM Mart POS adalah peningkatan aplikasi yang sudah didemokan, bukan pembangunan ulang. Koordinator melaporkan omzet sekitar Rp900 juta, tetapi periode dan dokumen keuangan belum diverifikasi; informasi hanya menunjukkan pentingnya keandalan, bukan dasar sizing transaksi. Prioritas utama: uang, stok, utang, piutang, akses, backup dan recovery. Retur, tempo, konsinyasi, multi-outlet, analitik dan pemeliharaan dipertahankan sebagai cakupan bertahap.

| Dimensi | Kategori | Jumlah |
| --- | --- | --- |
| Implementasi | IMPLEMENTED REPORTED | 13 |
| Implementasi | NOT APPLICABLE | 1 |
| Implementasi | PARTIAL | 33 |
| Implementasi | PLANNED | 24 |
| Implementasi | UNKNOWN | 130 |
| Prioritas kandidat | P0 | 118 |
| Prioritas kandidat | P1 | 65 |
| Prioritas kandidat | P2 | 16 |
| Prioritas kandidat | P3 | 2 |
| Target rilis kandidat | COMMERCIAL | 10 |
| Target rilis kandidat | DEMO | 18 |
| Target rilis kandidat | FUTURE | 20 |
| Target rilis kandidat | PRODUCTION | 153 |
| Cakupan | APPROVED FOR PLANNING | 127 |
| Cakupan | DEFERRED ACTIVATION | 10 |
| Cakupan | EXISTING BASELINE | 42 |
| Cakupan | PROPOSED | 22 |


## 3. Purpose and Scope

Tujuan: satu register kemampuan kanonis untuk rekonsiliasi kebutuhan, audit A-03 dan review keputusan A-04/Batch B. Domain bersifat analitis, bukan penambahan menu. Sumber legacy dan ID historis tidak diubah. Transaksi lokal Electron/React/Vite/TypeScript/Node.js/SQLite dipertahankan; Express disebut dalam arah baseline, tetapi implementasi HTTP Node existing perlu verifikasi A-03. Satu PC kasir dan dua shift adalah baseline/laporan, bukan bukti jumlah PC aktual. Sandbox terpisah, tidak ada LAN, distributed database atau API bank otomatis. Google Sheets/Looker Studio kandidat monitoring bisnis, Apps Script/Telegram kandidat teknis; data lokal tetap utama. UI hijau-putih modern minimalist enterprise, Inter lokal jika tersedia.

Tidak termasuk: perubahan kode/database/repository/spreadsheet/dokumen sumber; audit kode komprehensif, eksekusi tes, validasi foto asli, persetujuan pajak, limit kredit, konsinyasi, akses teknis atau scope go-live. Tidak menambah akuntansi buku besar, split bill, remote execution atau akses tulis Manajer tanpa keputusan resmi. Evaluasi akses tulis merupakan kandidat, bukan implementasi.


## 4. Source Inventory

Repository dibaca pada awal A-02 secara read-only melalui connector; master mengembalikan SHA di atas. Kelanjutan ini tidak mengulang pengambilan 16 dokumen. 12 file lokal identik byte-per-byte dengan Git blob SHA yang telah diterima (pemeriksaan SHA-1 format blob Git); seluruh isi file tersedia, dibaca oleh proses ekstraksi dan ditinjau bagian relevan. FULLY READ di sini berarti teks lengkap diperoleh dan tersedia untuk ekstraksi, bukan klaim review semantik setiap kalimat. Empat sumber lainnya hanya cuplikan yang masih tersedia; tidak mengklaim telah memeriksa bagian yang tidak terlihat.

| Path / sumber | Versi | Status akses | Blob SHA (jika repo) | Catatan |
| --- | --- | --- | --- | --- |
| PROJECT-CONTEXT.md | 0.1.1 | FULLY READ | 0399229e7b3885a9f5aac9c099aae6248fba7eea | Salinan lokal cocok Git blob; versi sama dengan baseline |
| docs/product/REQUIREMENTS.md | 0.1.1 | FULLY READ | f3bdd71c518ae93d627577ae2a55b78384be4591 | Salinan lokal cocok Git blob; versi sama dengan baseline |
| docs/product/FEATURES.md | 0.1.1 | FULLY READ | dae9359e88cba1550ce9eb4e868d3e707adf8a62 | Salinan lokal cocok Git blob; versi sama dengan baseline |
| docs/product/PRD.md | 0.4.0 | FULLY READ | 0b1e027f8d18b18a7115cf9fbada667ff0f729d1 | Salinan lokal cocok Git blob; versi sama dengan baseline |
| docs/architecture/DATABASE.md | 0.3.0 | FULLY READ | 24a4df90458188e47f7105bd537eee4e1104a676 | Salinan lokal cocok Git blob; versi sama dengan baseline |
| docs/architecture/ARCHITECTURE.md | 0.3.0 | FULLY READ | 3a04ae585a9e02702db0335c3d1fc046e00b1395 | Salinan lokal cocok Git blob; versi sama dengan baseline |
| docs/security/AUTHORIZATION.md | 0.3.0 | FULLY READ | 0ddd8921831081802061e617e903fe6f03917580 | Salinan lokal cocok Git blob; versi sama dengan baseline |
| docs/product/TASKS.md | 0.4.0 | FULLY READ | 4cf966af3cf5f03ef4c6e4964b1ee281647a0fc1 | Salinan lokal cocok Git blob; versi sama dengan baseline |
| docs/product/ROADMAP.md | 0.1.1 | FULLY READ | 92998f42aa4cc3c60e7c04f839e1a5244a4a89cb | Salinan lokal cocok Git blob; versi sama dengan baseline |
| docs/research/GAP-ANALYSIS.md | 0.1.1 | FULLY READ | 8780776ddca3334fdba243c4889b9872006d0a47 | Salinan lokal cocok Git blob; versi sama dengan baseline |
| docs/research/OBSERVATION-CHECKLIST.md | 0.1.1 | FULLY READ | a397fc03b02e8e4b38b7f6dade2f522d4abc4e4b | Salinan lokal cocok Git blob; versi sama dengan baseline |
| docs/HANDOVER.md | 0.1.1 | FULLY READ | 81fdcfa18e962e433fb1fc8b6da9bf3fc6cf6fba | Salinan lokal cocok Git blob; versi sama dengan baseline |
| docs/product/DECISIONS.md | 0.2.3 | PARTIALLY READ | 4731d02d67e0fb6b1ee9ff40b6fe3147c4f01f8c | Cuplikan Document Control/akhir dan keputusan yang telah terlihat; versi cocok |
| AGENTS.md | Tidak tercantum pada cuplikan | PARTIALLY READ | 6601696985551c1b97b3d295115475e0c17c0086 | Cuplikan awal/akhir; isi penuh tidak tersedia di konteks lanjutan |
| README.md | Tidak tercantum pada cuplikan | PARTIALLY READ | 99f96ba4ad43db046ae7986471dd829c33ee454c | Cuplikan awal/akhir; README masih konteks MVP |
| CONTEXT.md | 0.1.0 | PARTIALLY READ | 35824d98c90fc9368e335605d04f7c85c7c9cc29 | Cuplikan awal/akhir; historis |
| OBSERVATION-RESULTS.md (lokal) | 0.1.1 | FULLY READ | — | Document Control diperiksa; register dan status kandidat |
| Master prompt A-02 (pasted text) | — | FULLY READ | — | 501 butir minimum; aturan konsolidasi dan output |
| Klarifikasi koordinator A-02 | — | FULLY READ | — | 52 baseline + 4 kandidat tracker; bukan hasil akses sheet |
| Foto asli dan catatan mentah RitelTeam | — | NOT AVAILABLE | — | Tidak dilampirkan; ringkasan saja |
| Spreadsheet HAHAHA | — | NOT CHECKED | — | 56 WP dilaporkan, tanpa pembacaan langsung pada A-02 |
| Source code runtime / hasil tes terbaru | — | NOT CHECKED | — | Cakupan A-03; bukti historis GAP saja |


## 5. Consolidation Methodology

1) Ekstrak 501 butir DOM-01–20 dari master prompt. 2) Gabungkan subfungsi dalam satu kemampuan yang berbagi outcome, batas integritas dan kriteria uji; gunakan cross-reference lintas domain untuk alias. 3) Buat pemetaan manual FR/BR/NFR/DM/CT, FEAT, F/NOT/ADD dan GAP; DEMO/BIZ/POS diturunkan melalui crosswalk requirement sumber, WP dari kartu paket/subtask dan tautan kandidat eksplisit. 4) Pertahankan bukti OBS sebagai relasi kandidat yang diwarisi dari A-01. 5) Tandai status implementasi historis/reported, partial, unknown atau planned tanpa mengangkat status menjadi verified. 6) Lakukan pemeriksaan ID, hitungan, himpunan dan pemetaan. Review semantik manusia tetap diperlukan.

Deduplikasi bukan penggabungan domain ke satu menu. Misalnya barcode identitas produk (DOM-02) berbeda dari operasi scanner fisik (DOM-15); stok ledger (DOM-06) berbeda dari transfer antar-outlet (DOM-07). Retur transaksi asli tidak digabung dengan koreksi harga. Konfigurasi struk berbeda dari pencetakan transaksi committed. Alokasi, piutang, loyalty, saldo tunai terpisah. Analitik rekomendasi tidak otomatis commit PO. Pembayaran tempo adalah procurement; ledger utang adalah finance; laporan hanya membaca sumber. Uji dan SOP dicatat sebagai kemampuan kualitas/operasional, bukan menu.


## 6. Existing Baseline Preservation

| Register | Jumlah aktual | Disposisi |
| --- | --- | --- |
| FR requirement | 75 | ID asli dipertahankan |
| NFR requirement | 8 | ID asli dipertahankan |
| BR requirement | 19 | ID asli dipertahankan |
| DM requirement | 5 | ID asli dipertahankan |
| CT requirement | 5 | ID asli dipertahankan |
| Total requirement | 112 | Matriks §19 |
| Feature ID | 103 | Matriks §20 |
| Gap register | 107 | Matriks §20 |
| DEMO | 24 | Matriks §23 |
| BIZ | 25 | Matriks §23 |
| Fase | 11 | PH-00–PH-10 tetap; roadmap tidak direvisi |
| Task MVP | 41 | Riwayat §24; tidak diasumsikan Done |
| Task V2 legacy | 200 | Subtask dalam 52 paket; riwayat tidak diubah |
| WP repository | 52 | 52 paket TASKS.md v0.4.0 |
| WP tracker menurut koordinator | 56 | WP-053–056 kandidat, spreadsheet NOT CHECKED |
| OBS | 114 | 114 ID, bukan 114 foto unik |
| F | 86 | 86 temuan |
| NOT | 44 | 44 notulensi |
| ADD | 30 | 30 kebutuhan |
| U | 27 | 27 ketidakpastian A-01 |

Change register A-02: CH-A02-01 angka 56 pada master prompt dipisah menjadi 52 baseline repository dan 4 kandidat laporan koordinator; Batch C merekonsiliasi. CH-A02-02 tiga role desktop pada baseline sebelumnya tetap historis; empat role merupakan arah perencanaan, bukan hak akses final. CH-A02-03 HEAD 09d990f… berbeda dari snapshot audit statis a30b184f…; status code tetap historis. CH-A02-04 cakupan retur, konsinyasi dan multi-outlet meluas sebagai rencana; aktivasi belum disetujui. CH-A02-05 namespace INV baru tidak mengganti FR/FEAT/POS/DEMO/BIZ/GAP/TASK. Tidak ada perubahan makna ID lama.


## 7. Inventory Classification

| Domain | Nama | Butir sumber | Kemampuan kanonis |
| --- | --- | --- | --- |
| DOM-01 | Identity, Authentication & Authorization | 21 | 12 |
| DOM-02 | Product Catalog & Master Data | 25 | 12 |
| DOM-03 | Pricing, Discount, Promotion & Tax | 27 | 14 |
| DOM-04 | Supplier Management | 13 | 4 |
| DOM-05 | Procurement & Purchasing | 23 | 9 |
| DOM-06 | Inventory & Stock Management | 24 | 11 |
| DOM-07 | Multi-Outlet & Stock Transfer | 16 | 6 |
| DOM-08 | Cashier & Checkout | 36 | 18 |
| DOM-09 | Return, Refund & Transaction Correction | 19 | 5 |
| DOM-10 | Membership, Credit & Loyalty | 23 | 8 |
| DOM-11 | Financial Operations | 22 | 9 |
| DOM-12 | Shift & Cash Settlement | 21 | 6 |
| DOM-13 | Operational Reports | 34 | 17 |
| DOM-14 | Analytics & Replenishment | 24 | 5 |
| DOM-15 | Hardware, Printing & User Experience | 30 | 10 |
| DOM-16 | Reliability, Backup & Recovery | 27 | 12 |
| DOM-17 | Online Monitoring & Integrations | 19 | 12 |
| DOM-18 | Migration & Data Management | 24 | 8 |
| DOM-19 | Performance, Scalability & Quality | 28 | 9 |
| DOM-20 | System Administration, Maintenance & Commercial Readiness | 45 | 14 |

Domain = pengelompokan analitis. Capability = outcome unik dengan satu ID dan pengujian; feature/subfeature = rincian fungsi; BR = aturan bisnis; NFR = kualitas; integration = boundary eksternal; test scenario = bukti yang harus dihasilkan; procedure = proses berwenang; release gate = persyaratan kelulusan. Subkemampuan dari domain lain yang berbagi capability dicatat sebagai alias dengan ID kanonis, tidak dihitung dua kali.


## 8. Identifier and Status Model

INV-DOMxx-xxx berurutan per domain; stabil setelah review, ID tidak didaur ulang. Referensi ke sumber adalah hubungan spesifikasi/implikasi, tidak membuktikan pemenuhan. Cakupan: EXISTING BASELINE, APPROVED FOR PLANNING (arah koordinator), PROPOSED, DEFERRED ACTIVATION, OUT OF SCOPE (alasan wajib). Implementasi: IMPLEMENTED VERIFIED hanya setelah bukti aktual diperiksa; IMPLEMENTED REPORTED = dokumentasi/bukti historis melaporkan baseline; PARTIAL = target memiliki subset yang dilaporkan ada, sisa perlu audit; NOT IMPLEMENTED CONFIRMED hanya setelah pemeriksaan memadai; PLANNED = usulan eksplisit, bukan konfirmasi tidak ada kode; UNKNOWN = belum cukup bukti; NOT APPLICABLE = evaluasi/keputusan tanpa implementasi saat ini. Tidak ada status IMPLEMENTED VERIFIED atau NOT IMPLEMENTED CONFIRMED yang diklaim.

Validasi: VERIFIED, PENDING VALIDATION, BLOCKED, NOT RUN, NOT APPLICABLE. Keputusan: ACCEPTED EXISTING (hanya fungsi baseline, tidak mengesahkan perluasan), COORDINATOR APPROVED FOR PLANNING, PROPOSED TECHNICAL DESIGN, PENDING BUSINESS APPROVAL, PENDING TECHNICAL REVIEW, SUPERSEDED WITH TRACEABILITY. APPROVED FOR PLANNING berarti kemampuan masuk rencana; decision tetap pending desain/SOP. Semua AC di §9 merupakan kandidat, pengujian aktual NOT RUN kecuali evaluasi yang tidak memerlukan kode. P0 kritis, P1 penting, P2 optimasi, P3 opsional; target DEMO/PRODUCTION/COMMERCIAL/FUTURE terpisah. Tidak semua P0 wajib demo. Readiness pengerjaan READY/CONDITIONAL/BLOCKED/DEFERRED di TASKS tidak ditimpa oleh status ini.


## 9. Feature Inventory — DOM-01 sampai DOM-20

Register utama dan detail memakai ID yang sama. Deskripsi = nama kemampuan dan rincian subkemampuan sumber; AC merinci batas fungsi dan perilaku gagal. Aktor adalah kandidat, bukan izin. Dependensi merupakan relasi kontrak/konseptual, bukan DAG implementasi; siklus domain diselesaikan dengan kontrak dan staging pada Batch B/C. Referensi historis diambil dari mapping spesifikasi, bukan bukti semua target telah ada. Bukti OBS hanya ringkasan kandidat.


### DOM-01 — Identity, Authentication & Authorization

| Inventory ID | Kemampuan dan subkemampuan sumber | Existing reference | Observation reference | ADD | Aktor target |
| --- | --- | --- | --- | --- | --- |
| INV-DOM01-001 | Login, setup awal dan sesi lokal — DOM-01: Login dan logout; DOM-01: Setup akun awal; DOM-01: Pengelolaan sesi | FEAT-SE-10, FR-044, GAP-094, NFR-03, POS-01.01, POS-01.02, POS-01.03, POS-01.04 | F77, NOT-014, OBS2-087 | — | Admin / Kasir / Kru Stok / System Admin / profil online sesuai fungsi |
| INV-DOM01-002 | Ganti dan reset password — DOM-01: Penggantian password; DOM-01: Reset password | FEAT-SE-10, GAP-094 | F34, F36, OBS2-041, OBS2-043, OBS2-045 | — | Admin / Kasir / Kru Stok / System Admin / profil online sesuai fungsi |
| INV-DOM01-003 | Pemulihan akun darurat — DOM-01: Pemulihan akun darurat; DOM-20: Emergency account recovery | — | — | ADD-026 | Admin / Kasir / Kru Stok / System Admin / profil online sesuai fungsi |
| INV-DOM01-004 | Siklus hidup akun — DOM-01: Pengelolaan akun aktif dan nonaktif | FEAT-SE-01, FR-044, GAP-085, POS-01.01, POS-01.02, POS-01.04 | F36, NOT-014, NOT-026, OBS2-043, OBS2-045 | — | Admin / Kasir / Kru Stok / System Admin / profil online sesuai fungsi |
| INV-DOM01-005 | RBAC dan izin granular role bisnis desktop — DOM-01: Role-based access control; DOM-01: Permission granular per fungsi; DOM-01: ADMIN; DOM-01: CASHIER; DOM-01: STOCK_CREW | BR-18, CT-02, FEAT-SE-01, FR-042, FR-043, GAP-085, NFR-03, POS-01.02, POS-01.03, POS-07.03 | F31, F35, F37, NOT-026, OBS1-015, OBS2-035, OBS2-036, OBS2-042, OBS2-044, OBS2-047 | — | Admin / Kasir / Kru Stok / System Admin / profil online sesuai fungsi |
| INV-DOM01-006 | Ownership resource — DOM-01: Akses berdasarkan ownership | BR-18, FR-042, POS-01.03, POS-07.03 | — | — | Admin / Kasir / Kru Stok / System Admin / profil online sesuai fungsi |
| INV-DOM01-007 | Approval workflow — DOM-01: Approval workflow | BR-18, FEAT-FN-03, FEAT-SP-12, GAP-031, GAP-067, POS-01.03, POS-07.03 | — | — | Admin / Kasir / Kru Stok / System Admin / profil online sesuai fungsi |
| INV-DOM01-008 | Audit akun dan aksi sensitif — DOM-01: Audit aktivitas akun | FEAT-SE-06, FR-069, GAP-090, NFR-03, POS-01.02, POS-01.03, POS-01.04 | — | — | Admin / Kasir / Kru Stok / System Admin / profil online sesuai fungsi |
| INV-DOM01-009 | Pembatasan percobaan login — DOM-01: Pembatasan percobaan login | — | — | — | Admin / Kasir / Kru Stok / System Admin / profil online sesuai fungsi |
| INV-DOM01-010 | SYSTEM_ADMIN dan pemisahan akun teknis — DOM-01: Pemisahan akun operasional dan akun teknis; DOM-01: SYSTEM_ADMIN; DOM-20: System Administrator lokal | — | — | ADD-017, ADD-022 | Admin / Kasir / Kru Stok / System Admin / profil online sesuai fungsi |
| INV-DOM01-011 | Profil bisnis online read-only — DOM-01: Profil online Manajer; DOM-01: Profil online Owner | CT-04, FEAT-ON-01, FEAT-ON-02, FR-048, GAP-095, GAP-096 | — | — | Admin / Kasir / Kru Stok / System Admin / profil online sesuai fungsi |
| INV-DOM01-012 | Autentikasi Developer Portal independen — DOM-01: Autentikasi Developer Portal yang terpisah; DOM-20: Autentikasi Developer Portal | — | — | ADD-023 | Admin / Kasir / Kru Stok / System Admin / profil online sesuai fungsi |

| Inventory ID | Scope | Implementasi | Validasi | Keputusan | Prioritas | Rilis |
| --- | --- | --- | --- | --- | --- | --- |
| INV-DOM01-001 | EXISTING BASELINE | IMPLEMENTED REPORTED | NOT RUN | ACCEPTED EXISTING | P0 | DEMO |
| INV-DOM01-002 | EXISTING BASELINE | PARTIAL | NOT RUN | PENDING BUSINESS APPROVAL | P0 | PRODUCTION |
| INV-DOM01-003 | APPROVED FOR PLANNING | UNKNOWN | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P0 | PRODUCTION |
| INV-DOM01-004 | EXISTING BASELINE | IMPLEMENTED REPORTED | NOT RUN | ACCEPTED EXISTING | P0 | DEMO |
| INV-DOM01-005 | APPROVED FOR PLANNING | PARTIAL | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P0 | PRODUCTION |
| INV-DOM01-006 | APPROVED FOR PLANNING | UNKNOWN | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P0 | PRODUCTION |
| INV-DOM01-007 | APPROVED FOR PLANNING | UNKNOWN | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P0 | PRODUCTION |
| INV-DOM01-008 | APPROVED FOR PLANNING | UNKNOWN | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P0 | PRODUCTION |
| INV-DOM01-009 | PROPOSED | PLANNED | NOT RUN | PENDING TECHNICAL REVIEW | P0 | PRODUCTION |
| INV-DOM01-010 | APPROVED FOR PLANNING | PLANNED | NOT RUN | PENDING TECHNICAL REVIEW | P0 | PRODUCTION |
| INV-DOM01-011 | APPROVED FOR PLANNING | UNKNOWN | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P0 | PRODUCTION |
| INV-DOM01-012 | PROPOSED | PLANNED | NOT RUN | PENDING TECHNICAL REVIEW | P0 | COMMERCIAL |

| Inventory ID | Dependensi kontrak | Acceptance criteria awal (NOT RUN) | Risiko | Keputusan terbuka / validasi |
| --- | --- | --- | --- | --- |
| INV-DOM01-001 | INV-DOM01-004 | Setup hanya ketika belum ada akun; kredensial salah ditolak; logout mencabut sesi tetapi tidak menutup shift; restart memerlukan autentikasi kembali. | Akses tak sah atau kehilangan sesi shift | BIZ: BIZ-21; —; Review teknis dan audit A-03; tidak memberi izin produksi. |
| INV-DOM01-002 | INV-DOM01-001, INV-DOM01-005 | Ganti memerlukan sandi lama; reset oleh pihak berizin tidak menampilkan sandi dan mencabut sesi sesuai kebijakan; percobaan tidak sah ditolak. | Pengambilalihan akun | Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM01-003 | INV-DOM01-005, INV-DOM20-009 | Simulasikan kehilangan akses seluruh admin dengan prosedur berotorisasi dan audit, tanpa password universal atau ketergantungan satu developer. | Bypass autentikasi | Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM01-004 | INV-DOM01-001 | Akun nonaktif tidak dapat login; transaksi lama tetap merujuk ID pelaku; akun tidak dihapus jika memiliki histori. | Orphan histori dan akses aktif | Review teknis dan audit A-03; tidak memberi izin produksi. |
| INV-DOM01-005 | INV-DOM01-001, INV-DOM01-004 | ADMIN/CASHIER baseline dan STOCK_CREW target dipetakan per operasi; permintaan endpoint langsung tanpa izin ditolak, termasuk permission pending; UI mengikuti izin, bukan pengganti guard. | Eskalasi privilege | BIZ: BIZ-21, BIZ-24; OD-A02-02, OD-A02-15; Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM01-006 | INV-DOM01-005, INV-DOM12-001 | Kasir A tidak dapat commit atau menutup shift B tanpa prosedur takeover yang disahkan; negative test lintas akun. | Akses transaksi orang lain | BIZ: BIZ-21; OD-A02-02; Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM01-007 | INV-DOM01-005 | Ajukan dan putuskan approval dengan pelaku, alasan, status dan referensi; commit tidak boleh melewati approval yang diwajibkan. | Perubahan tak sah | BIZ: BIZ-21; —; Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM01-008 | INV-DOM01-004, INV-DOM01-005 | Perubahan izin, reset, login dan aksi administratif tercatat tanpa password/token; pengguna tanpa izin tidak dapat membaca audit. | Tidak dapat menelusuri pelaku | BIZ: BIZ-21; —; Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM01-009 | INV-DOM01-001, INV-DOM01-003 | Uji percobaan berulang dengan ambang kandidat yang direview; akun sah tetap memiliki mekanisme pemulihan aman; log tidak mengandung rahasia. | Brute force atau penguncian tidak wajar | Review teknis dan audit A-03; tidak memberi izin produksi. |
| INV-DOM01-010 | INV-DOM01-005, INV-DOM20-001 | Akun teknis lokal hanya memiliki diagnostik/maintenance yang disetujui; tidak otomatis membaca transaksi, mengubah saldo, menghapus histori atau masuk portal remote. | Privilege teknis berlebihan | BIZ: BIZ-21; OD-A02-15, OD-A02-27; Review teknis dan audit A-03; tidak memberi izin produksi. |
| INV-DOM01-011 | INV-DOM01-005, INV-DOM17-004 | Akses Manajer terperinci dan Owner ringkasan dipisah pada sumber/dataset; uji akun silang dan larang perubahan transaksi dari online. | Kebocoran dan remote write | BIZ: BIZ-21, BIZ-22; —; Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM01-012 | INV-DOM20-005, INV-DOM20-007 | Akun desktop tidak menjadi kredensial portal; token instalasi dibatasi dan dapat dicabut; akses tenant lain ditolak. | Akses remote tak sah | BIZ: BIZ-21; OD-A02-16; Review teknis dan audit A-03; tidak memberi izin produksi. |

| Inventory ID | Catatan bukti historis (bukan audit baru) | WP kandidat |
| --- | --- | --- |
| INV-DOM01-001 | GAP-094: IMPLEMENTED | V2-WP-003, V2-WP-004, V2-WP-013, V2-WP-048 |
| INV-DOM01-002 | GAP-094: IMPLEMENTED | V2-WP-003, V2-WP-004, V2-WP-013 |
| INV-DOM01-003 | Tidak ada status fitur historis yang tepat pada pemetaan ini; audit A-03 diperlukan. | — |
| INV-DOM01-004 | GAP-085: CONFLICT | V2-WP-002, V2-WP-004, V2-WP-013, V2-WP-015, V2-WP-016 |
| INV-DOM01-005 | GAP-085: CONFLICT | V2-WP-001, V2-WP-002, V2-WP-004, V2-WP-010, V2-WP-013, V2-WP-015, V2-WP-016, V2-WP-048 |
| INV-DOM01-006 | Tidak ada status fitur historis yang tepat pada pemetaan ini; audit A-03 diperlukan. | V2-WP-010, V2-WP-013 |
| INV-DOM01-007 | GAP-031: UNVERIFIED; GAP-067: UNVERIFIED | V2-WP-010, V2-WP-011, V2-WP-013, V2-WP-023, V2-WP-024, V2-WP-035, V2-WP-036 |
| INV-DOM01-008 | GAP-090: IMPLEMENTED | V2-WP-004, V2-WP-048 |
| INV-DOM01-009 | Tidak ada status fitur historis yang tepat pada pemetaan ini; audit A-03 diperlukan. | — |
| INV-DOM01-010 | Tidak ada status fitur historis yang tepat pada pemetaan ini; audit A-03 diperlukan. | — |
| INV-DOM01-011 | GAP-095: UNVERIFIED; GAP-096: UNVERIFIED | V2-WP-001, V2-WP-002, V2-WP-010, V2-WP-014, V2-WP-043 |
| INV-DOM01-012 | Tidak ada status fitur historis yang tepat pada pemetaan ini; audit A-03 diperlukan. | — |


### DOM-02 — Product Catalog & Master Data

| Inventory ID | Kemampuan dan subkemampuan sumber | Existing reference | Observation reference | ADD | Aktor target |
| --- | --- | --- | --- | --- | --- |
| INV-DOM02-001 | Master produk dan identitas stabil — DOM-02: Daftar barang; DOM-02: Tambah dan edit produk; DOM-02: Penonaktifan produk; DOM-02: Kode produk; DOM-02: SKU | FEAT-PD-01, FR-001, GAP-008, POS-02.01 | F08, F11, OBS1-004, OBS2-011, OBS2-012 | — | Admin / Kru Stok; Kasir baca sesuai izin |
| INV-DOM02-002 | Kategori dan departemen — DOM-02: Kategori dan departemen | FEAT-PD-03, FR-001, GAP-010, POS-02.01 | F05, F08, F21, OBS1-004, OBS2-009, OBS2-011, OBS2-012, OBS2-025, OBS2-026 | — | Admin / Kru Stok; Kasir baca sesuai izin |
| INV-DOM02-003 | Identitas barcode per produk dan satuan — DOM-02: Multi-barcode; DOM-02: Barcode per satuan; DOM-02: Barcode dengan leading zero; DOM-15: Dukungan leading zero | BR-02, FEAT-PD-02, FEAT-PD-05, FR-004, GAP-009, GAP-012, POS-02.02 | — | ADD-002 | Admin / Kru Stok; Kasir baca sesuai izin |
| INV-DOM02-004 | Multi-satuan dan konversi kemasan — DOM-02: Multi-satuan; DOM-02: Konversi PCS, dus, renteng, pak dan satuan lain | BR-01, BR-03, FEAT-IV-02, FEAT-PD-04, FR-002, FR-003, GAP-011, GAP-033, POS-03.06 | F03, F08, F26, F72, NOT-002, OBS1-004, OBS2-008, OBS2-011, OBS2-012, OBS2-024, OBS2-039, OBS2-082 | — | Admin / Kru Stok; Kasir baca sesuai izin |
| INV-DOM02-005 | Varian produk — DOM-02: Varian produk | BR-03, FEAT-PD-07, FR-007, GAP-014 | F10, OBS2-024 | — | Admin / Kru Stok; Kasir baca sesuai izin |
| INV-DOM02-006 | Bundle dan komposisi paket — DOM-02: Paket atau bundle | BR-03, FEAT-PD-06, FR-005, FR-006, GAP-013 | F19, OBS2-023 | — | Admin / Kru Stok; Kasir baca sesuai izin |
| INV-DOM02-007 | Jasa atau produk nonstok — DOM-02: Produk jasa atau nonstok | — | F22, OBS2-027 | — | Admin / Kru Stok; Kasir baca sesuai izin |
| INV-DOM02-008 | Master diskon — DOM-02: Master diskon apabila relevan dengan model bisnis | — | F22, OBS2-027 | — | Admin / Kru Stok; Kasir baca sesuai izin |
| INV-DOM02-009 | Lokasi rak — DOM-02: Lokasi rak | — | NOT-042 | — | Admin / Kru Stok; Kasir baca sesuai izin |
| INV-DOM02-010 | Pencarian dan filter katalog — DOM-02: Pencarian produk; DOM-02: Filter berdasarkan supplier; DOM-02: Filter berdasarkan kategori | FEAT-PD-02, FR-023, GAP-009, POS-02.02, POS-03.01 | F16, F60, NOT-034, OBS2-019, OBS2-020, OBS2-071 | — | Admin / Kru Stok; Kasir baca sesuai izin |
| INV-DOM02-011 | Histori siklus produk — DOM-02: Riwayat produk baru; DOM-02: Riwayat penggantian dan penonaktifan | — | F13, OBS1-007, OBS2-016 | — | Admin / Kru Stok; Kasir baca sesuai izin |
| INV-DOM02-012 | Label harga dan barcode stiker — DOM-02: Cetak label harga; DOM-02: Cetak barcode stiker; DOM-02: Konfigurasi ukuran dan isi label; DOM-15: Barcode stiker | — | F25, F27, OBS2-031, OBS2-039, OBS2-040 | — | Admin / Kru Stok; Kasir baca sesuai izin |

| Inventory ID | Scope | Implementasi | Validasi | Keputusan | Prioritas | Rilis |
| --- | --- | --- | --- | --- | --- | --- |
| INV-DOM02-001 | EXISTING BASELINE | PARTIAL | NOT RUN | PENDING BUSINESS APPROVAL | P0 | DEMO |
| INV-DOM02-002 | EXISTING BASELINE | PARTIAL | NOT RUN | PENDING BUSINESS APPROVAL | P1 | PRODUCTION |
| INV-DOM02-003 | APPROVED FOR PLANNING | PARTIAL | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P0 | PRODUCTION |
| INV-DOM02-004 | APPROVED FOR PLANNING | UNKNOWN | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P0 | PRODUCTION |
| INV-DOM02-005 | APPROVED FOR PLANNING | UNKNOWN | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P1 | PRODUCTION |
| INV-DOM02-006 | APPROVED FOR PLANNING | UNKNOWN | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P0 | PRODUCTION |
| INV-DOM02-007 | APPROVED FOR PLANNING | UNKNOWN | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P2 | FUTURE |
| INV-DOM02-008 | APPROVED FOR PLANNING | UNKNOWN | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P1 | PRODUCTION |
| INV-DOM02-009 | APPROVED FOR PLANNING | UNKNOWN | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P1 | PRODUCTION |
| INV-DOM02-010 | EXISTING BASELINE | PARTIAL | NOT RUN | PENDING BUSINESS APPROVAL | P1 | DEMO |
| INV-DOM02-011 | APPROVED FOR PLANNING | UNKNOWN | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P1 | PRODUCTION |
| INV-DOM02-012 | APPROVED FOR PLANNING | UNKNOWN | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P2 | FUTURE |

| Inventory ID | Dependensi kontrak | Acceptance criteria awal (NOT RUN) | Risiko | Keputusan terbuka / validasi |
| --- | --- | --- | --- | --- |
| INV-DOM02-001 | INV-DOM01-005 | Buat/edit/nonaktifkan produk; kode unik dalam namespace sah; histori penjualan tetap dapat dibaca setelah nonaktif; SKU tidak otomatis sama dengan barcode. | Duplikasi atau kehilangan histori | Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM02-002 | INV-DOM02-001 | Kategori/departemen berkode dapat dicari dan dinonaktifkan tanpa mengubah histori; kode bentrok ditolak. | Salah klasifikasi dan laporan | Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM02-003 | INV-DOM02-001, INV-DOM02-004 | Beberapa barcode yang sah dapat menunjuk produk; simpan sebagai teks, pertahankan leading zero; scan ambigu ditolak dan barcode satuan mengembalikan satuan tepat. | Barang/harga salah | BIZ: BIZ-02; —; Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM02-004 | INV-DOM02-001, INV-DOM06-001 | Fixture dus 24 dan 40 PCS pada produk berbeda menghasilkan konversi masing-masing; rasio positif, satuan dasar stabil, tidak gunakan rasio universal. | Saldo salah | BIZ: BIZ-01, BIZ-03; —; Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM02-005 | INV-DOM02-001, INV-DOM02-004 | Varian dapat mempunyai identitas dan harga berbeda; aturan stok bersama/terpisah harus eksplisit dan diuji sebelum aktivasi. | Stok varian tercampur | BIZ: BIZ-03; —; Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM02-006 | INV-DOM02-004, INV-DOM06-001 | Paket berkode unik merujuk komponen; commit satu paket mengurangi semua komponen secara atomik; gagal satu komponen rollback semua. | Stok komponen salah | BIZ: BIZ-03; —; Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM02-007 | INV-DOM02-001, INV-DOM03-004 | Jasa sah dapat dijual tanpa mutasi persediaan; transaksi tetap tercatat dengan tipe dan kebijakan pajak sah. | Ledger palsu | Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM02-008 | INV-DOM01-007, INV-DOM03-005 | Definisi diskon berkode, status dan periode efektif disimpan; aturan izin serta basis hitung divalidasi sebelum penggunaan. | Diskon tidak sah | Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM02-009 | INV-DOM06-007 | Produk dapat dikaitkan dengan rak yang valid; perpindahan lokasi tidak mengubah saldo; sesi opname dapat difilter rak. | Opname salah cakupan | Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM02-010 | INV-DOM02-001, INV-DOM04-002 | Cari nama/kode/barcode; filter supplier dan kategori menghasilkan produk relevan tanpa duplikasi; tampilkan empty state. | Produk salah atau lambat | Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM02-011 | INV-DOM01-008, INV-DOM02-001 | Rekam produk baru, perubahan identitas dan penggantian/nonaktif dengan waktu dan pelaku; jangan mengganti referensi transaksi lama. | Histori tak dapat diaudit | Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM02-012 | INV-DOM02-003, INV-DOM03-001, INV-DOM15-002 | Preview dan cetak label produk/satuan dengan harga efektif, ukuran dan isi sah; scan ulang barcode tercetak cocok termasuk leading zero. | Label harga/barcode keliru | Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |

| Inventory ID | Catatan bukti historis (bukan audit baru) | WP kandidat |
| --- | --- | --- |
| INV-DOM02-001 | GAP-008: IMPLEMENTED | V2-WP-008, V2-WP-046 |
| INV-DOM02-002 | GAP-010: IMPLEMENTED | V2-WP-008 |
| INV-DOM02-003 | GAP-009: IMPLEMENTED; GAP-012: UNVERIFIED | V2-WP-008, V2-WP-011, V2-WP-017, V2-WP-018 |
| INV-DOM02-004 | GAP-011: UNVERIFIED; GAP-033: UNVERIFIED | V2-WP-011, V2-WP-017, V2-WP-018 |
| INV-DOM02-005 | GAP-014: UNVERIFIED | V2-WP-011, V2-WP-017, V2-WP-018 |
| INV-DOM02-006 | GAP-013: UNVERIFIED | V2-WP-011, V2-WP-017, V2-WP-018 |
| INV-DOM02-007 | Tidak ada status fitur historis yang tepat pada pemetaan ini; audit A-03 diperlukan. | — |
| INV-DOM02-008 | Tidak ada status fitur historis yang tepat pada pemetaan ini; audit A-03 diperlukan. | — |
| INV-DOM02-009 | Tidak ada status fitur historis yang tepat pada pemetaan ini; audit A-03 diperlukan. | — |
| INV-DOM02-010 | GAP-009: IMPLEMENTED | V2-WP-008 |
| INV-DOM02-011 | Tidak ada status fitur historis yang tepat pada pemetaan ini; audit A-03 diperlukan. | — |
| INV-DOM02-012 | Tidak ada status fitur historis yang tepat pada pemetaan ini; audit A-03 diperlukan. | — |

Subkemampuan domain ini yang menggunakan capability kanonis domain lain (tidak dihitung ulang):

| Butir | Subkemampuan | Capability |
| --- | --- | --- |
| 22 | Impor master secara massal | INV-DOM18-005 |


### DOM-03 — Pricing, Discount, Promotion & Tax

| Inventory ID | Kemampuan dan subkemampuan sumber | Existing reference | Observation reference | ADD | Aktor target |
| --- | --- | --- | --- | --- | --- |
| INV-DOM03-001 | Harga beli, jual, satuan dan paket — DOM-03: Harga beli; DOM-03: Harga jual; DOM-03: Harga per satuan; DOM-03: Harga paket | FEAT-PD-05, FR-004, GAP-012 | F09, OBS2-013, OBS2-022 | ADD-003 | Admin / Kasir sesuai izin |
| INV-DOM03-002 | Harga grosir bertingkat — DOM-03: Harga grosir bertingkat | — | F10, F20, F26, OBS2-024, OBS2-039, OBS2-082 | — | Admin / Kasir sesuai izin |
| INV-DOM03-003 | Harga khusus kelompok member — DOM-03: Harga kelompok member; DOM-10: Harga khusus member; DOM-10: Diskon kelompok member | — | F10, F30, F55, OBS2-024, OBS2-034 | — | Admin / Kasir sesuai izin |
| INV-DOM03-004 | Pajak dan harga inclusive/exclusive — DOM-03: Harga sebelum pajak; DOM-03: Harga termasuk pajak; DOM-03: Konfigurasi pajak menurut produk dan periode efektif; DOM-03: PPN included atau excluded | BR-06, FEAT-PD-09, FR-008, GAP-016 | F09, OBS2-013, OBS2-022 | ADD-003 | Admin / Kasir sesuai izin |
| INV-DOM03-005 | Diskon item dan transaksi — DOM-03: Diskon nominal dan persentase; DOM-03: Diskon per barang; DOM-03: Diskon seluruh baris; DOM-08: Diskon barang; DOM-08: Diskon transaksi apabila disetujui | BR-07, FEAT-CS-03, FEAT-PD-12, FR-011, FR-012, GAP-019, GAP-042 | F55, F81, NOT-036, OBS2-090 | — | Admin / Kasir sesuai izin |
| INV-DOM03-006 | Diskon supplier dan faktur — DOM-03: Diskon faktur; DOM-03: Diskon supplier | — | F04, NOT-012, NOT-018, OBS2-001, OBS2-008 | — | Admin / Kasir sesuai izin |
| INV-DOM03-007 | Promo berkode, periode dan histori — DOM-03: Kode promo; DOM-03: Periode promo; DOM-03: Histori promo; DOM-08: Kode promo | — | F24, NOT-037, OBS2-030 | — | Admin / Kasir sesuai izin |
| INV-DOM03-008 | Open price — DOM-03: Open price | — | F09, OBS2-013, OBS2-022 | — | Admin / Kasir sesuai izin |
| INV-DOM03-009 | Markup dan margin — DOM-03: Markup; DOM-03: Margin | BR-05, FEAT-PD-08, FR-008, GAP-015 | F18, NOT-019, OBS2-013, OBS2-022 | — | Admin / Kasir sesuai izin |
| INV-DOM03-010 | HPP dan snapshot biaya — DOM-03: HPP | BR-04 | — | — | Admin / Kasir sesuai izin |
| INV-DOM03-011 | Rekomendasi harga jual — DOM-03: Rekomendasi harga jual | FEAT-PD-10, FR-008, GAP-017 | — | — | Admin / Kasir sesuai izin |
| INV-DOM03-012 | Konfirmasi, notifikasi dan audit perubahan harga — DOM-03: Konfirmasi perubahan harga; DOM-03: Audit perubahan harga; DOM-05: Konfirmasi perubahan harga setelah pembelian | BR-05, FEAT-DB-04, FEAT-PD-11, FR-009, FR-010, GAP-004, GAP-018, POS-02.03, POS-03.03 | F15, F84, NOT-019, OBS1-008, OBS2-018, OBS2-094 | ADD-009 | Admin / Kasir sesuai izin |
| INV-DOM03-013 | Kebijakan harga di bawah HPP — DOM-03: Kebijakan harga di bawah HPP | — | F23, OBS2-028 | ADD-012 | Admin / Kasir sesuai izin |
| INV-DOM03-014 | Prioritas aturan harga — DOM-03: Prioritas dan kombinasi aturan harga | BR-07 | — | — | Admin / Kasir sesuai izin |

| Inventory ID | Scope | Implementasi | Validasi | Keputusan | Prioritas | Rilis |
| --- | --- | --- | --- | --- | --- | --- |
| INV-DOM03-001 | EXISTING BASELINE | PARTIAL | NOT RUN | PENDING BUSINESS APPROVAL | P0 | PRODUCTION |
| INV-DOM03-002 | APPROVED FOR PLANNING | UNKNOWN | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P1 | PRODUCTION |
| INV-DOM03-003 | APPROVED FOR PLANNING | UNKNOWN | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P1 | PRODUCTION |
| INV-DOM03-004 | APPROVED FOR PLANNING | UNKNOWN | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P0 | PRODUCTION |
| INV-DOM03-005 | APPROVED FOR PLANNING | UNKNOWN | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P1 | PRODUCTION |
| INV-DOM03-006 | APPROVED FOR PLANNING | UNKNOWN | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P1 | PRODUCTION |
| INV-DOM03-007 | APPROVED FOR PLANNING | UNKNOWN | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P1 | PRODUCTION |
| INV-DOM03-008 | APPROVED FOR PLANNING | UNKNOWN | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P2 | FUTURE |
| INV-DOM03-009 | APPROVED FOR PLANNING | UNKNOWN | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P1 | PRODUCTION |
| INV-DOM03-010 | APPROVED FOR PLANNING | UNKNOWN | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P0 | PRODUCTION |
| INV-DOM03-011 | APPROVED FOR PLANNING | UNKNOWN | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P1 | PRODUCTION |
| INV-DOM03-012 | APPROVED FOR PLANNING | UNKNOWN | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P0 | PRODUCTION |
| INV-DOM03-013 | APPROVED FOR PLANNING | UNKNOWN | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P1 | PRODUCTION |
| INV-DOM03-014 | APPROVED FOR PLANNING | UNKNOWN | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P0 | PRODUCTION |

| Inventory ID | Dependensi kontrak | Acceptance criteria awal (NOT RUN) | Risiko | Keputusan terbuka / validasi |
| --- | --- | --- | --- | --- |
| INV-DOM03-001 | INV-DOM02-004, INV-DOM02-006, INV-DOM05-004 | Harga per identitas penjualan disimpan eksak dengan waktu efektif; harga historis transaksi tidak ikut berubah; harga paket tidak tertukar dengan komponen. | Salah tagih | BIZ: BIZ-02; OD-A02-19; Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM03-002 | INV-DOM02-004, INV-DOM03-014 | Fixture di bawah/tepat/di atas minimum kuantitas memilih tier sesuai satuan dan kebijakan sah; konflik tier ditolak. | Harga grosir salah | Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM03-003 | INV-DOM03-014, INV-DOM10-002 | Member kelompok sah mendapat harga efektif yang benar; nonmember tidak; histori harga tersimpan saat checkout. | Diskriminasi harga tidak sah | Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM03-004 | INV-DOM03-001, INV-DOM05-004 | Fixture tarif yang disahkan pada periode efektif menghasilkan harga/netto/pajak konsisten; simpan dasar dan hasil per transaksi; tarif tidak ditetapkan dari foto. | Pajak dan total salah | BIZ: BIZ-04, BIZ-05, BIZ-06; OD-A02-06; Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM03-005 | INV-DOM01-007, INV-DOM03-014 | Uji nominal/persentase, item/all-line sesuai izin; total tidak negatif; snapshot alokasi diskon dapat direkonsiliasi; diskon transaksi menunggu SOP. | Kerugian atau pembulatan | BIZ: BIZ-07; —; Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM03-006 | INV-DOM05-004 | Diskon supplier/per faktur dialokasikan menurut kontrak dan metode pembulatan sah; total detail cocok dengan faktur. | HPP/utang salah | Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM03-007 | INV-DOM01-007, INV-DOM03-014 | Kode promo aktif pada periode sah saja; transaksi menyimpan versi aturan dan diskon; edit promo tidak mengubah transaksi lama. | Promo kadaluarsa atau ganda | Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM03-008 | INV-DOM01-005, INV-DOM03-013 | Harga manual hanya untuk produk/role yang diizinkan, alasan tercatat; harga invalid ditolak sebelum commit. | Manipulasi harga | Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM03-009 | INV-DOM03-010 | Fixture biaya 2.905 dan jual 3.500 menghasilkan selisih 595, markup 20,48% dan margin 17%; penyebut nol ditangani; label tidak tertukar. | Harga rekomendasi menyesatkan | BIZ: BIZ-04, BIZ-05, BIZ-06; OD-A02-07; Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM03-010 | INV-DOM05-002, INV-DOM05-004, INV-DOM06-001 | Metode costing dipilih pengelola dan diuji pada penerimaan, penjualan, retur; biaya historis tidak berubah; penawaran bukan HPP. | Laba dan valuasi salah | BIZ: BIZ-04; OD-A02-06; Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM03-011 | INV-DOM03-004, INV-DOM03-009, INV-DOM03-012 | Simulasi biaya/markup/margin/pajak terpisah dari perubahan harga; harga rekomendasi hanya tersimpan melalui persetujuan yang sah. | Auto perubahan harga tanpa izin | BIZ: BIZ-04, BIZ-05, BIZ-06; OD-A02-07; Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM03-012 | INV-DOM01-007, INV-DOM03-001, INV-DOM04-003 | Perubahan harga beli memicu pengingat; tampilkan lama/baru dan alasan; admin menyetujui harga jual; catat pelaku/waktu efektif, transaksi lama tetap sama. | Harga berubah tanpa review | BIZ: BIZ-05; —; Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM03-013 | INV-DOM01-007, INV-DOM03-010 | Fixture harga di bawah biaya mengikuti kebijakan yang disahkan (tolak/perlu approval); guard backend tidak bisa dilewati. | Penjualan rugi tak sah | Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM03-014 | INV-DOM03-004, INV-DOM03-005 | Uji kombinasi tier, member, promo, diskon dan pajak dengan matriks prioritas disetujui; konflik menghasilkan keputusan deterministik atau penolakan. | Diskon/pajak ganda | BIZ: BIZ-07; —; Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |

| Inventory ID | Catatan bukti historis (bukan audit baru) | WP kandidat |
| --- | --- | --- |
| INV-DOM03-001 | GAP-012: UNVERIFIED | V2-WP-011, V2-WP-017, V2-WP-018 |
| INV-DOM03-002 | Tidak ada status fitur historis yang tepat pada pemetaan ini; audit A-03 diperlukan. | — |
| INV-DOM03-003 | Tidak ada status fitur historis yang tepat pada pemetaan ini; audit A-03 diperlukan. | — |
| INV-DOM03-004 | GAP-016: UNVERIFIED | V2-WP-011, V2-WP-019, V2-WP-020 |
| INV-DOM03-005 | GAP-019: UNVERIFIED; GAP-042: UNVERIFIED | V2-WP-011, V2-WP-019, V2-WP-020, V2-WP-027, V2-WP-028 |
| INV-DOM03-006 | Tidak ada status fitur historis yang tepat pada pemetaan ini; audit A-03 diperlukan. | — |
| INV-DOM03-007 | Tidak ada status fitur historis yang tepat pada pemetaan ini; audit A-03 diperlukan. | — |
| INV-DOM03-008 | Tidak ada status fitur historis yang tepat pada pemetaan ini; audit A-03 diperlukan. | — |
| INV-DOM03-009 | GAP-015: UNVERIFIED | V2-WP-011, V2-WP-019, V2-WP-020 |
| INV-DOM03-010 | Tidak ada status fitur historis yang tepat pada pemetaan ini; audit A-03 diperlukan. | V2-WP-011, V2-WP-019 |
| INV-DOM03-011 | GAP-017: UNVERIFIED | V2-WP-011, V2-WP-019, V2-WP-020 |
| INV-DOM03-012 | GAP-004: UNVERIFIED; GAP-018: UNVERIFIED | V2-WP-011, V2-WP-019, V2-WP-020, V2-WP-022 |
| INV-DOM03-013 | Tidak ada status fitur historis yang tepat pada pemetaan ini; audit A-03 diperlukan. | — |
| INV-DOM03-014 | Tidak ada status fitur historis yang tepat pada pemetaan ini; audit A-03 diperlukan. | V2-WP-019 |


### DOM-04 — Supplier Management

| Inventory ID | Kemampuan dan subkemampuan sumber | Existing reference | Observation reference | ADD | Aktor target |
| --- | --- | --- | --- | --- | --- |
| INV-DOM04-001 | Master supplier dan principal — DOM-04: Master supplier; DOM-04: Kode supplier berbentuk teks; DOM-04: Nama dan identitas supplier; DOM-04: Principal; DOM-04: Informasi kontak; DOM-04: Informasi perpajakan yang diperlukan; DOM-04: Status supplier; DOM-04: Pencarian dan filter supplier | FEAT-SP-01, FR-013, GAP-020, POS-02.01 | F17, F28, NOT-015, NOT-016, OBS2-021, OBS2-029, OBS2-032 | — | Admin / Kru Stok sesuai izin |
| INV-DOM04-002 | Relasi multi-supplier produk — DOM-04: Relasi supplier dengan produk | FEAT-SP-02, FR-013, GAP-021, POS-02.01 | NOT-034 | — | Admin / Kru Stok sesuai izin |
| INV-DOM04-003 | Histori harga dan supplier terakhir — DOM-04: Histori harga supplier; DOM-04: Supplier terakhir | BR-04, FEAT-SP-03, FEAT-SP-04, FR-015, FR-054, GAP-022, GAP-023 | — | — | Admin / Kru Stok sesuai izin |
| INV-DOM04-004 | Histori transaksi supplier — DOM-04: Riwayat pembelian; DOM-04: Riwayat retur | — | NOT-022 | — | Admin / Kru Stok sesuai izin |

| Inventory ID | Scope | Implementasi | Validasi | Keputusan | Prioritas | Rilis |
| --- | --- | --- | --- | --- | --- | --- |
| INV-DOM04-001 | EXISTING BASELINE | PARTIAL | NOT RUN | PENDING BUSINESS APPROVAL | P1 | DEMO |
| INV-DOM04-002 | EXISTING BASELINE | IMPLEMENTED REPORTED | NOT RUN | ACCEPTED EXISTING | P1 | DEMO |
| INV-DOM04-003 | APPROVED FOR PLANNING | UNKNOWN | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P1 | PRODUCTION |
| INV-DOM04-004 | APPROVED FOR PLANNING | UNKNOWN | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P1 | PRODUCTION |

| Inventory ID | Dependensi kontrak | Acceptance criteria awal (NOT RUN) | Risiko | Keputusan terbuka / validasi |
| --- | --- | --- | --- | --- |
| INV-DOM04-001 | INV-DOM01-005 | ID stabil dan kode teks, nama, principal, kontak/pajak seperlunya; status aktif dan filter dapat diuji; referensi lama tetap valid saat nonaktif. | Duplikasi dan privasi | Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM04-002 | INV-DOM02-001, INV-DOM04-001 | Satu produk terhubung ke beberapa supplier tanpa menggandakan produk; pencarian berdasarkan supplier tidak menggandakan saldo. | Duplikasi master | Review teknis dan audit A-03; tidak memberi izin produksi. |
| INV-DOM04-003 | INV-DOM02-004, INV-DOM05-002 | Harga beli per item, supplier, satuan, waktu dan faktur tercatat; supplier terakhir berdasarkan transaksi sah; bandingkan penawaran untuk satuan setara tanpa mengubah HPP. | Harga beli atau supplier salah | BIZ: BIZ-04; —; Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM04-004 | INV-DOM05-009, INV-DOM09-003 | Telusuri penerimaan, faktur dan retur per supplier dengan referensi asli; histori tetap tersedia setelah supplier nonaktif. | Tagihan tidak terlacak | Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |

| Inventory ID | Catatan bukti historis (bukan audit baru) | WP kandidat |
| --- | --- | --- |
| INV-DOM04-001 | GAP-020: IMPLEMENTED | V2-WP-008 |
| INV-DOM04-002 | GAP-021: IMPLEMENTED | V2-WP-008 |
| INV-DOM04-003 | GAP-022: UNVERIFIED; GAP-023: UNVERIFIED | V2-WP-011, V2-WP-021, V2-WP-022 |
| INV-DOM04-004 | Tidak ada status fitur historis yang tepat pada pemetaan ini; audit A-03 diperlukan. | — |


### DOM-05 — Procurement & Purchasing

| Inventory ID | Kemampuan dan subkemampuan sumber | Existing reference | Observation reference | ADD | Aktor target |
| --- | --- | --- | --- | --- | --- |
| INV-DOM05-001 | Purchase order dan approval — DOM-05: Purchase order; DOM-05: Persetujuan purchase order | — | F71, NOT-015, OBS2-081 | — | Admin / Kru Stok; approval berizin |
| INV-DOM05-002 | Penerimaan barang dan referensi PO — DOM-05: Penerimaan barang; DOM-05: Penerimaan berdasarkan PO; DOM-05: Penerimaan parsial; DOM-05: Penerimaan tanpa PO apabila diizinkan; DOM-05: Satuan pembelian | BR-08, FEAT-SP-05, FEAT-SP-06, FEAT-SP-12, FR-014, FR-055, GAP-024, GAP-025, GAP-031, NFR-02, POS-03.05, POS-03.06, POS-03.08, POS-04.01, POS-06.02, POS-06.03, POS-07.01, POS-07.02 | — | ADD-002 | Admin / Kru Stok; approval berizin |
| INV-DOM05-003 | Metadata faktur dan faktur pajak — DOM-05: Nomor faktur supplier; DOM-05: Tanggal faktur; DOM-05: Tanggal input; DOM-05: Tanggal jatuh tempo; DOM-05: Faktur pajak | BR-09, FEAT-SP-08, FEAT-SP-09, FEAT-SP-10, FR-017, FR-018, GAP-027, GAP-028, GAP-029 | NOT-001, NOT-015, NOT-028, NOT-039 | — | Admin / Kru Stok; approval berizin |
| INV-DOM05-004 | Perhitungan faktur pembelian eksak — DOM-05: Diskon dan pajak pembelian; DOM-05: Harga satuan pecahan; DOM-05: Total faktur | FEAT-SP-06, GAP-025 | F04, F82, NOT-001, NOT-012, NOT-015, NOT-018, OBS2-001, OBS2-008, OBS2-091 | ADD-003 | Admin / Kru Stok; approval berizin |
| INV-DOM05-005 | Pratinjau dan cetak faktur — DOM-05: Pratinjau dan cetak faktur | — | F70, OBS2-080 | — | Admin / Kru Stok; approval berizin |
| INV-DOM05-006 | Pembelian tunai dan tempo — DOM-05: Pembelian tunai; DOM-05: Pembelian tempo; DOM-11: Pembelian tempo | — | F02, OBS2-001, OBS2-007, OBS2-008, OBS2-089 | — | Admin / Kru Stok; approval berizin |
| INV-DOM05-007 | Konsinyasi — DOM-05: Konsinyasi | — | F07, F86, OBS1-011, OBS2-007, OBS2-097 | — | Admin / Kru Stok; approval berizin |
| INV-DOM05-008 | Draft dan recovery penerimaan — DOM-05: Draft penerimaan; DOM-05: Recovery proses penerimaan | — | — | — | Admin / Kru Stok; approval berizin |
| INV-DOM05-009 | Histori pembelian — DOM-05: Histori pembelian | FEAT-SP-11, GAP-030 | NOT-033 | — | Admin / Kru Stok; approval berizin |

| Inventory ID | Scope | Implementasi | Validasi | Keputusan | Prioritas | Rilis |
| --- | --- | --- | --- | --- | --- | --- |
| INV-DOM05-001 | APPROVED FOR PLANNING | UNKNOWN | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P1 | PRODUCTION |
| INV-DOM05-002 | EXISTING BASELINE | PARTIAL | NOT RUN | PENDING BUSINESS APPROVAL | P0 | PRODUCTION |
| INV-DOM05-003 | APPROVED FOR PLANNING | UNKNOWN | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P0 | PRODUCTION |
| INV-DOM05-004 | APPROVED FOR PLANNING | UNKNOWN | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P0 | PRODUCTION |
| INV-DOM05-005 | APPROVED FOR PLANNING | UNKNOWN | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P1 | PRODUCTION |
| INV-DOM05-006 | APPROVED FOR PLANNING | UNKNOWN | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P0 | PRODUCTION |
| INV-DOM05-007 | DEFERRED ACTIVATION | UNKNOWN | BLOCKED | PENDING BUSINESS APPROVAL | P1 | FUTURE |
| INV-DOM05-008 | APPROVED FOR PLANNING | UNKNOWN | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P0 | PRODUCTION |
| INV-DOM05-009 | EXISTING BASELINE | PARTIAL | NOT RUN | PENDING BUSINESS APPROVAL | P1 | PRODUCTION |

| Inventory ID | Dependensi kontrak | Acceptance criteria awal (NOT RUN) | Risiko | Keputusan terbuka / validasi |
| --- | --- | --- | --- | --- |
| INV-DOM05-001 | INV-DOM01-007, INV-DOM04-001 | PO berstatus draft/disetujui/ditutup dengan item, satuan, supplier, kuantitas; approval tercatat; PO sendiri tidak mengubah stok. | Komitmen pembelian keliru | Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM05-002 | INV-DOM02-004, INV-DOM05-001, INV-DOM06-001 | Penerimaan melalui scan atau lookup; validasi jumlah aktual/satuan/supplier, termasuk parsial dan tanpa PO hanya jika sah; ledger bertambah sekali, sisa PO benar. | Stok ganda atau over-receipt | BIZ: BIZ-08; —; Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM05-003 | INV-DOM01-005, INV-DOM04-001 | Nomor faktur, tanggal faktur/input/tempo dan faktur pajak berbeda; duplikasi sesuai aturan supplier ditolak; lampiran foto/PDF opsional dengan izin dan retensi. | Tagihan ganda atau data pajak salah | BIZ: BIZ-10; OD-A02-28; Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM05-004 | INV-DOM02-004, INV-DOM03-004, INV-DOM03-006 | Fixture harga satuan pecahan, diskon dan pajak dengan skala yang disahkan menghasilkan total detail dan faktur yang cocok; tidak gunakan float tak terkendali. | Selisih uang dan HPP | BIZ: —; OD-A02-06, OD-A02-19; Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM05-005 | INV-DOM05-003, INV-DOM15-002 | Preview dokumen tersimpan menampilkan rincian, total, supplier dan tanggal; cetak tidak mengubah pembelian. | Dokumen tidak sesuai | Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM05-006 | INV-DOM05-003, INV-DOM11-002 | Pisahkan kewajiban yang dibayar langsung dari faktur tempo; tempo mencatat jatuh tempo dan utang tanpa menciptakan kas keluar fiktif. | Utang dan kas keliru | Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM05-007 | INV-DOM04-001, INV-DOM06-001, INV-DOM11-008 | Pisahkan kepemilikan barang, penjualan dan kewajiban penyelesaian; fixture barang konsinyasi tidak masuk valuasi milik sendiri sebelum aturan sah. | Aset/utang salah | BIZ: —; OD-A02-12, OD-A02-21; Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM05-008 | INV-DOM05-002, INV-DOM16-001 | Crash sebelum commit menawarkan draft berizin; crash setelah commit menemukan penerimaan tersimpan tanpa mutasi ulang. | Stok ganda atau draft hilang | Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM05-009 | INV-DOM05-003, INV-DOM05-004 | Filter supplier, tanggal faktur/input dan status; rincian menuju faktur asli, bukan hasil edit histori. | Histori tidak dapat direkonsiliasi | Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |

| Inventory ID | Catatan bukti historis (bukan audit baru) | WP kandidat |
| --- | --- | --- |
| INV-DOM05-001 | Tidak ada status fitur historis yang tepat pada pemetaan ini; audit A-03 diperlukan. | — |
| INV-DOM05-002 | GAP-024: UNVERIFIED; GAP-025: PARTIAL; GAP-031: UNVERIFIED | V2-WP-011, V2-WP-023, V2-WP-024, V2-WP-048 |
| INV-DOM05-003 | GAP-027: UNVERIFIED; GAP-028: UNVERIFIED; GAP-029: UNVERIFIED | V2-WP-011, V2-WP-023, V2-WP-024 |
| INV-DOM05-004 | GAP-025: PARTIAL | V2-WP-011, V2-WP-023, V2-WP-024 |
| INV-DOM05-005 | Tidak ada status fitur historis yang tepat pada pemetaan ini; audit A-03 diperlukan. | — |
| INV-DOM05-006 | Tidak ada status fitur historis yang tepat pada pemetaan ini; audit A-03 diperlukan. | V2-WP-055 |
| INV-DOM05-007 | Tidak ada status fitur historis yang tepat pada pemetaan ini; audit A-03 diperlukan. | V2-WP-054 |
| INV-DOM05-008 | Tidak ada status fitur historis yang tepat pada pemetaan ini; audit A-03 diperlukan. | — |
| INV-DOM05-009 | GAP-030: PARTIAL | V2-WP-023 |

Subkemampuan domain ini yang menggunakan capability kanonis domain lain (tidak dihitung ulang):

| Butir | Subkemampuan | Capability |
| --- | --- | --- |
| 17 | Konfirmasi perubahan harga setelah pembelian | INV-DOM03-012 |


### DOM-06 — Inventory & Stock Management

| Inventory ID | Kemampuan dan subkemampuan sumber | Existing reference | Observation reference | ADD | Aktor target |
| --- | --- | --- | --- | --- | --- |
| INV-DOM06-001 | Saldo dasar dan inventory ledger — DOM-06: Stok tersedia; DOM-06: Satuan dasar stok; DOM-06: Inventory ledger | FEAT-IV-01, FR-003, FR-019, GAP-032, NFR-02, POS-03.05, POS-03.06, POS-03.08, POS-04.01, POS-06.02, POS-06.03, POS-07.02, POS-08.02 | — | — | Admin / Kru Stok; Kasir baca sesuai izin |
| INV-DOM06-002 | Kartu stok dan histori mutasi — DOM-06: Kartu stok; DOM-06: Histori barang masuk dan keluar; DOM-13: Kartu stok | FEAT-IV-05, FEAT-IV-06, FEAT-RP-04, FR-019, GAP-036, GAP-037, GAP-077, POS-03.06, POS-07.02, POS-08.02 | F01, NOT-033, OBS2-004, OBS2-005, OBS2-006 | — | Admin / Kru Stok; Kasir baca sesuai izin |
| INV-DOM06-003 | Koreksi stok dan audit — DOM-06: Koreksi stok positif dan negatif; DOM-06: Riwayat koreksi; DOM-06: Audit perubahan stok | BR-10, FEAT-IV-04, FEAT-IV-06, FEAT-IV-07, FR-022, GAP-035, GAP-037, GAP-038, POS-07.03, POS-08.02 | F48, OBS2-056 | — | Admin / Kru Stok; Kasir baca sesuai izin |
| INV-DOM06-004 | Ambang stok minimum dan notifikasi — DOM-06: Stok minimum; DOM-06: Notifikasi stok rendah | FEAT-DB-05, GAP-005 | — | ADD-009 | Admin / Kru Stok; Kasir baca sesuai izin |
| INV-DOM06-005 | Kebijakan stok kosong dan negatif — DOM-06: Kebijakan stok kosong; DOM-06: Kebijakan stok negatif | — | F23, OBS2-028 | ADD-012 | Admin / Kru Stok; Kasir baca sesuai izin |
| INV-DOM06-006 | Batch, kedaluwarsa dan peringatan — DOM-06: Batch barang; DOM-06: Tanggal kedaluwarsa | FEAT-DB-06, FEAT-IV-08, FEAT-SP-07, FR-016, FR-053, GAP-006, GAP-026, GAP-039 | — | ADD-009 | Admin / Kru Stok; Kasir baca sesuai izin |
| INV-DOM06-007 | Sesi stock opname per rak — DOM-06: Stock opname per rak; DOM-06: Sesi opname; DOM-06: Petugas penghitung dan input | FEAT-IV-03, FR-020, GAP-034 | F39, F45, NOT-042, OBS1-009, OBS1-010, OBS2-049, OBS2-053 | ADD-002 | Admin / Kru Stok; Kasir baca sesuai izin |
| INV-DOM06-008 | Pembatasan transaksi saat opname — DOM-06: Pembekuan stok atau pembatasan transaksi | — | F39, F44, NOT-041, OBS1-009, OBS1-010, OBS2-049, OBS2-052 | — | Admin / Kru Stok; Kasir baca sesuai izin |
| INV-DOM06-009 | Resume, approval dan koreksi opname — DOM-06: Resume opname; DOM-06: Review dan persetujuan selisih; DOM-06: Koreksi hasil opname | BR-10, FEAT-IV-03, FR-021, GAP-034, POS-07.03 | F39, F46, OBS1-009, OBS1-010, OBS2-049, OBS2-054 | — | Admin / Kru Stok; Kasir baca sesuai izin |
| INV-DOM06-010 | Valuasi persediaan dan histori nilai — DOM-06: Penilaian persediaan; DOM-06: Histori nilai persediaan | — | F14, OBS2-017 | — | Admin / Kru Stok; Kasir baca sesuai izin |
| INV-DOM06-011 | Recovery produk atau departemen — DOM-06: Recovery data produk atau departemen | — | F39, F50, OBS1-009, OBS1-010, OBS2-049, OBS2-058 | — | Admin / Kru Stok; Kasir baca sesuai izin |

| Inventory ID | Scope | Implementasi | Validasi | Keputusan | Prioritas | Rilis |
| --- | --- | --- | --- | --- | --- | --- |
| INV-DOM06-001 | EXISTING BASELINE | IMPLEMENTED REPORTED | NOT RUN | ACCEPTED EXISTING | P0 | DEMO |
| INV-DOM06-002 | APPROVED FOR PLANNING | PARTIAL | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P0 | PRODUCTION |
| INV-DOM06-003 | EXISTING BASELINE | PARTIAL | NOT RUN | PENDING BUSINESS APPROVAL | P0 | DEMO |
| INV-DOM06-004 | APPROVED FOR PLANNING | PARTIAL | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P1 | PRODUCTION |
| INV-DOM06-005 | APPROVED FOR PLANNING | UNKNOWN | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P0 | PRODUCTION |
| INV-DOM06-006 | APPROVED FOR PLANNING | UNKNOWN | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P1 | PRODUCTION |
| INV-DOM06-007 | APPROVED FOR PLANNING | UNKNOWN | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P1 | PRODUCTION |
| INV-DOM06-008 | APPROVED FOR PLANNING | UNKNOWN | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P0 | PRODUCTION |
| INV-DOM06-009 | APPROVED FOR PLANNING | UNKNOWN | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P0 | PRODUCTION |
| INV-DOM06-010 | APPROVED FOR PLANNING | UNKNOWN | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P1 | PRODUCTION |
| INV-DOM06-011 | APPROVED FOR PLANNING | UNKNOWN | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P0 | PRODUCTION |

| Inventory ID | Dependensi kontrak | Acceptance criteria awal (NOT RUN) | Risiko | Keputusan terbuka / validasi |
| --- | --- | --- | --- | --- |
| INV-DOM06-001 | INV-DOM02-004, INV-DOM16-005 | Setiap commit berreferensi menghasilkan delta satuan dasar; saldo = saldo awal + mutasi; kegagalan rollback; rekonsiliasi per produk. | Stok korup | BIZ: BIZ-01; —; Review teknis dan audit A-03; tidak memberi izin produksi. |
| INV-DOM06-002 | INV-DOM06-001 | Tampilkan saldo awal, delta masuk/keluar bertanda, saldo akhir, sumber, waktu, pelaku; hasil cocok ledger pada cutoff. | Saldo tidak terlacak | Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM06-003 | INV-DOM01-007, INV-DOM06-001 | Koreksi positif/negatif beralasan dan berizin mencatat sebelum/sesudah, pelaku dan waktu; batal tidak membuat mutasi; audit tidak dapat diubah operator. | Manipulasi stok | BIZ: BIZ-11; —; Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM06-004 | INV-DOM06-001, INV-DOM20-004 | Ambang per produk disetujui; status menipis dan notifikasi mengikuti saldo; fixture demo tidak menjadi default SOP. | Peringatan keliru | Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM06-005 | INV-DOM01-005, INV-DOM06-001 | Uji kuantitas melebihi saldo, concurrent checkout dan role tak berizin; backend menolak atau mengizinkan hanya sesuai aturan sah. | Overselling | Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM06-006 | INV-DOM03-010, INV-DOM05-002 | Batch ditautkan ke penerimaan; tanggal valid; laporan dan alert memakai ambang yang disahkan; metode pengeluaran batch belum final. | Barang kadaluarsa | BIZ: BIZ-04; —; Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM06-007 | INV-DOM02-009, INV-DOM06-001 | Buka sesi per rak/cakupan; catat petugas penghitung dan input, scan ulang serta kuantitas fisik; draft tidak mengubah ledger. | Salah hitung fisik | BIZ: BIZ-11; —; Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM06-008 | INV-DOM06-007, INV-DOM08-015 | Uji transaksi bersamaan dalam cakupan beku; transaksi di luar cakupan mengikuti SOP; reset tidak berarti hapus histori atau nolkan stok massal. | Race dan kehilangan data | BIZ: —; OD-A02-04; Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM06-009 | INV-DOM01-007, INV-DOM06-007, INV-DOM06-008 | Bandingkan fisik dengan saldo sistem pada cutoff; selisih dan nilai tampil; approval menghasilkan satu koreksi berreferensi, bukan overwrite saldo. | Koreksi ganda | BIZ: BIZ-11; OD-A02-04; Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM06-010 | INV-DOM03-010, INV-DOM05-007, INV-DOM06-001 | Kuantitas dan HPP sah pada cutoff menghasilkan nilai yang dapat direkonsiliasi; barang konsinyasi dibedakan; histori tetap stabil. | Salah nilai aset | Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM06-011 | INV-DOM02-002, INV-DOM16-010 | Pemulihan melalui salinan tervalidasi dan mekanisme koreksi; uji referential integrity dan histori; larang reset destruktif tanpa prosedur sah. | Hilang histori | Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |

| Inventory ID | Catatan bukti historis (bukan audit baru) | WP kandidat |
| --- | --- | --- |
| INV-DOM06-001 | GAP-032: PARTIAL | V2-WP-008, V2-WP-046, V2-WP-048 |
| INV-DOM06-002 | GAP-036: PARTIAL; GAP-037: PARTIAL; GAP-077: IMPLEMENTED | V2-WP-008 |
| INV-DOM06-003 | GAP-035: IMPLEMENTED; GAP-037: PARTIAL; GAP-038: PARTIAL | V2-WP-008 |
| INV-DOM06-004 | GAP-005: PARTIAL | V2-WP-008 |
| INV-DOM06-005 | Tidak ada status fitur historis yang tepat pada pemetaan ini; audit A-03 diperlukan. | — |
| INV-DOM06-006 | GAP-006: UNVERIFIED; GAP-026: UNVERIFIED; GAP-039: UNVERIFIED | V2-WP-011, V2-WP-025, V2-WP-026 |
| INV-DOM06-007 | GAP-034: UNVERIFIED | V2-WP-011, V2-WP-025, V2-WP-026 |
| INV-DOM06-008 | Tidak ada status fitur historis yang tepat pada pemetaan ini; audit A-03 diperlukan. | — |
| INV-DOM06-009 | GAP-034: UNVERIFIED | V2-WP-011, V2-WP-025, V2-WP-026 |
| INV-DOM06-010 | Tidak ada status fitur historis yang tepat pada pemetaan ini; audit A-03 diperlukan. | — |
| INV-DOM06-011 | Tidak ada status fitur historis yang tepat pada pemetaan ini; audit A-03 diperlukan. | — |


### DOM-07 — Multi-Outlet & Stock Transfer

| Inventory ID | Kemampuan dan subkemampuan sumber | Existing reference | Observation reference | ADD | Aktor target |
| --- | --- | --- | --- | --- | --- |
| INV-DOM07-001 | Master outlet dan namespace identitas — DOM-07: Master outlet; DOM-07: Identitas outlet; DOM-07: Kode produk atau faktur dalam cakupan outlet | — | NOT-017, NOT-030 | — | Admin / Kru Stok / layanan transfer (target) |
| INV-DOM07-002 | Pengiriman, penerimaan dan barang dalam perjalanan — DOM-07: Mutasi barang keluar; DOM-07: Mutasi barang masuk; DOM-07: Surat pengiriman; DOM-07: Status pengiriman; DOM-07: Status penerimaan; DOM-07: Rekonsiliasi barang dalam perjalanan | — | F06, F85, NOT-024, OBS2-005, OBS2-095, OBS2-096 | — | Admin / Kru Stok / layanan transfer (target) |
| INV-DOM07-003 | Pembatalan mutasi — DOM-07: Pembatalan pengiriman | — | F40, OBS2-050 | — | Admin / Kru Stok / layanan transfer (target) |
| INV-DOM07-004 | Laporan mutasi antar-outlet — DOM-07: Laporan mutasi per outlet; DOM-07: Laporan mutasi per produk | — | F85, OBS2-095, OBS2-096 | — | Admin / Kru Stok / layanan transfer (target) |
| INV-DOM07-005 | Copy dan impor master outlet — DOM-07: Copy master data antar-outlet; DOM-07: Impor master outlet baru | — | F47, OBS2-055 | — | Admin / Kru Stok / layanan transfer (target) |
| INV-DOM07-006 | Isolasi dan desain konsistensi multi-outlet — DOM-07: Isolasi data antar-outlet; DOM-07: Rencana sinkronisasi multi-outlet | CT-02, GAP-105 | — | — | Admin / Kru Stok / layanan transfer (target) |

| Inventory ID | Scope | Implementasi | Validasi | Keputusan | Prioritas | Rilis |
| --- | --- | --- | --- | --- | --- | --- |
| INV-DOM07-001 | DEFERRED ACTIVATION | UNKNOWN | BLOCKED | PENDING BUSINESS APPROVAL | P2 | FUTURE |
| INV-DOM07-002 | DEFERRED ACTIVATION | UNKNOWN | BLOCKED | PENDING BUSINESS APPROVAL | P2 | FUTURE |
| INV-DOM07-003 | DEFERRED ACTIVATION | UNKNOWN | BLOCKED | PENDING BUSINESS APPROVAL | P2 | FUTURE |
| INV-DOM07-004 | DEFERRED ACTIVATION | UNKNOWN | BLOCKED | PENDING BUSINESS APPROVAL | P2 | FUTURE |
| INV-DOM07-005 | DEFERRED ACTIVATION | UNKNOWN | BLOCKED | PENDING BUSINESS APPROVAL | P2 | FUTURE |
| INV-DOM07-006 | DEFERRED ACTIVATION | PLANNED | BLOCKED | PENDING TECHNICAL REVIEW | P0 | FUTURE |

| Inventory ID | Dependensi kontrak | Acceptance criteria awal (NOT RUN) | Risiko | Keputusan terbuka / validasi |
| --- | --- | --- | --- | --- |
| INV-DOM07-001 | INV-DOM02-001, INV-DOM18-004 | Outlet memiliki ID unik; aturan kode produk/faktur per outlet tervalidasi, data outlet lain tidak tertukar. | Benturan identitas | BIZ: —; OD-A02-28; Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM07-002 | INV-DOM06-001, INV-DOM07-001, INV-DOM07-006 | Transfer punya asal/tujuan, surat, status serta qty; kirim/terima berreferensi, qty dalam perjalanan direkonsiliasi; tidak menduplikasi saldo. | Stok hilang/ganda antar-outlet | BIZ: —; OD-A02-01; Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM07-003 | INV-DOM01-007, INV-DOM07-002 | Pembatalan sesuai status dan izin; transfer yang telah diterima memerlukan mekanisme reversal yang sah; histori tetap ada. | Stok negatif dan duplikasi | Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM07-004 | INV-DOM07-002, INV-DOM13-014 | Filter outlet/produk menampilkan pengiriman, penerimaan, saldo perjalanan dan sumber; tidak menyamakan ledger lokal dengan transfer. | Selisih antar-outlet tersembunyi | Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM07-005 | INV-DOM07-001, INV-DOM18-004 | Preview copy hanya entitas master yang dipilih; ID dipetakan, duplikat dilaporkan, histori transaksi tidak disalin sebagai transaksi baru. | Kontaminasi data | Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM07-006 | INV-DOM07-001, INV-DOM17-006 | Skenario data lintas outlet dan konflik disimulasikan; rancangan disetujui sebelum aktivasi; baseline tetap satu PC tanpa LAN atau distributed database. | Kebocoran dan konflik sinkronisasi | BIZ: BIZ-21, BIZ-24; OD-A02-01, OD-A02-27; Review teknis dan audit A-03; tidak memberi izin produksi. |

| Inventory ID | Catatan bukti historis (bukan audit baru) | WP kandidat |
| --- | --- | --- |
| INV-DOM07-001 | Tidak ada status fitur historis yang tepat pada pemetaan ini; audit A-03 diperlukan. | — |
| INV-DOM07-002 | Tidak ada status fitur historis yang tepat pada pemetaan ini; audit A-03 diperlukan. | — |
| INV-DOM07-003 | Tidak ada status fitur historis yang tepat pada pemetaan ini; audit A-03 diperlukan. | — |
| INV-DOM07-004 | Tidak ada status fitur historis yang tepat pada pemetaan ini; audit A-03 diperlukan. | — |
| INV-DOM07-005 | Tidak ada status fitur historis yang tepat pada pemetaan ini; audit A-03 diperlukan. | — |
| INV-DOM07-006 | Tidak ada status fitur historis yang tepat pada pemetaan ini; audit A-03 diperlukan. | V2-WP-001, V2-WP-002, V2-WP-010 |


### DOM-08 — Cashier & Checkout

| Inventory ID | Kemampuan dan subkemampuan sumber | Existing reference | Observation reference | ADD | Aktor target |
| --- | --- | --- | --- | --- | --- |
| INV-DOM08-001 | Workspace kasir dan identitas shift — DOM-08: Buka halaman kasir; DOM-08: Identitas kasir dan shift | — | F53, OBS2-066, OBS2-068 | — | Kasir / backend lokal |
| INV-DOM08-002 | Lookup scan/nama dan fokus kasir — DOM-08: Input barcode; DOM-08: Pencarian barang berdasarkan nama; DOM-08: Informasi harga dan stok; DOM-08: Pergantian fokus input barcode | FEAT-CS-01, FR-023, FR-024, GAP-040, POS-02.02, POS-03.01 | F16, F60, F61, OBS2-019, OBS2-020, OBS2-071, OBS2-072 | — | Kasir / backend lokal |
| INV-DOM08-003 | Pemilihan satuan saat checkout — DOM-08: Pemilihan satuan | FEAT-CS-02, GAP-041 | — | — | Kasir / backend lokal |
| INV-DOM08-004 | Keranjang dan perubahan item — DOM-08: Keranjang belanja; DOM-08: Perubahan kuantitas; DOM-08: Penghapusan item | — | F62, NOT-005, OBS2-073 | — | Kasir / backend lokal |
| INV-DOM08-005 | Pemilihan member pada kasir — DOM-08: Pemilihan member | — | F63, NOT-003, OBS2-074 | — | Kasir / backend lokal |
| INV-DOM08-006 | Kalkulasi dan validasi checkout — DOM-08: Kalkulasi harga; DOM-08: Validasi stok dan harga | FR-025, POS-03.02, POS-03.03, POS-03.04, POS-03.05, POS-03.06, POS-03.07 | F62, OBS2-073 | ADD-003 | Kasir / backend lokal |
| INV-DOM08-007 | Pembayaran tunai dan kembalian — DOM-08: Pembayaran tunai; DOM-08: Perhitungan kembalian | FEAT-CS-04, FR-025, GAP-043, POS-03.02, POS-03.03, POS-03.04, POS-03.05, POS-03.06, POS-03.07 | F75, NOT-008, OBS2-085 | — | Kasir / backend lokal |
| INV-DOM08-008 | QRIS manual — DOM-08: QRIS | BR-11, FEAT-CS-05, FR-026, GAP-044, POS-03.04, POS-03.09 | NOT-008 | — | Kasir / backend lokal |
| INV-DOM08-009 | Transfer bank manual — DOM-08: Transfer bank | — | F59, NOT-008, OBS2-037, OBS2-069 | — | Kasir / backend lokal |
| INV-DOM08-010 | Debit EDC — DOM-08: Debit EDC | BR-11, FEAT-CS-06, FR-027, GAP-045, POS-03.04, POS-03.09 | — | — | Kasir / backend lokal |
| INV-DOM08-011 | Checkout kredit dan alokasi member — DOM-08: Pembayaran kredit member | FEAT-CS-08, FEAT-CS-09, FR-035, GAP-047, GAP-048 | — | — | Kasir / backend lokal |
| INV-DOM08-012 | Master metode pembayaran nonkas — DOM-08: Master metode pembayaran nontunai | — | F32, F33, F59, NOT-009, OBS2-037, OBS2-038, OBS2-069 | — | Kasir / backend lokal |
| INV-DOM08-013 | Split payment — DOM-08: Split payment | BR-12, FEAT-CS-07, FR-028, GAP-046, POS-03.04 | — | — | Kasir / backend lokal |
| INV-DOM08-014 | Konfirmasi pembayaran eksternal ambigu — DOM-08: Konfirmasi pembayaran eksternal | BR-11, FR-026, FR-027, POS-03.04, POS-03.09 | — | — | Kasir / backend lokal |
| INV-DOM08-015 | Nomor transaksi, commit atomik dan idempotensi — DOM-08: Nomor transaksi; DOM-08: Commit transaksi atomik; DOM-08: Idempotency; DOM-08: Pencegahan transaksi ganda | NFR-02, POS-03.05, POS-03.06, POS-03.08, POS-04.01, POS-06.02, POS-06.03, POS-07.02 | — | — | Kasir / backend lokal |
| INV-DOM08-016 | Recovery checkout committed — DOM-08: Recovery checkout; DOM-16: Pemulihan checkout | FEAT-CS-12, FR-033, GAP-051, POS-03.03, POS-03.07, POS-04.01, POS-04.02 | F49, NOT-044, OBS2-057 | ADD-001 | Kasir / backend lokal |
| INV-DOM08-017 | AutoSave dan pemulihan draft keranjang — DOM-08: AutoSave keranjang; DOM-08: Pemulihan draft | — | — | ADD-001 | Kasir / backend lokal |
| INV-DOM08-018 | Struk transaksi, cetak ulang dan histori — DOM-08: Cetak struk; DOM-08: Cetak ulang struk; DOM-08: Riwayat transaksi | FEAT-CS-10, FEAT-CS-11, FR-030, GAP-049, GAP-050, POS-04.03 | — | — | Kasir / backend lokal |

| Inventory ID | Scope | Implementasi | Validasi | Keputusan | Prioritas | Rilis |
| --- | --- | --- | --- | --- | --- | --- |
| INV-DOM08-001 | EXISTING BASELINE | IMPLEMENTED REPORTED | NOT RUN | ACCEPTED EXISTING | P0 | DEMO |
| INV-DOM08-002 | EXISTING BASELINE | PARTIAL | NOT RUN | PENDING BUSINESS APPROVAL | P0 | DEMO |
| INV-DOM08-003 | APPROVED FOR PLANNING | UNKNOWN | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P0 | PRODUCTION |
| INV-DOM08-004 | EXISTING BASELINE | IMPLEMENTED REPORTED | NOT RUN | ACCEPTED EXISTING | P0 | DEMO |
| INV-DOM08-005 | APPROVED FOR PLANNING | UNKNOWN | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P1 | PRODUCTION |
| INV-DOM08-006 | EXISTING BASELINE | PARTIAL | NOT RUN | PENDING BUSINESS APPROVAL | P0 | PRODUCTION |
| INV-DOM08-007 | EXISTING BASELINE | IMPLEMENTED REPORTED | NOT RUN | ACCEPTED EXISTING | P0 | DEMO |
| INV-DOM08-008 | EXISTING BASELINE | IMPLEMENTED REPORTED | NOT RUN | ACCEPTED EXISTING | P0 | DEMO |
| INV-DOM08-009 | APPROVED FOR PLANNING | UNKNOWN | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P1 | PRODUCTION |
| INV-DOM08-010 | APPROVED FOR PLANNING | UNKNOWN | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P0 | PRODUCTION |
| INV-DOM08-011 | APPROVED FOR PLANNING | UNKNOWN | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P0 | PRODUCTION |
| INV-DOM08-012 | APPROVED FOR PLANNING | UNKNOWN | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P1 | PRODUCTION |
| INV-DOM08-013 | APPROVED FOR PLANNING | UNKNOWN | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P0 | PRODUCTION |
| INV-DOM08-014 | APPROVED FOR PLANNING | UNKNOWN | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P0 | PRODUCTION |
| INV-DOM08-015 | EXISTING BASELINE | IMPLEMENTED REPORTED | NOT RUN | ACCEPTED EXISTING | P0 | DEMO |
| INV-DOM08-016 | EXISTING BASELINE | IMPLEMENTED REPORTED | NOT RUN | ACCEPTED EXISTING | P0 | DEMO |
| INV-DOM08-017 | APPROVED FOR PLANNING | UNKNOWN | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P0 | PRODUCTION |
| INV-DOM08-018 | EXISTING BASELINE | PARTIAL | NOT RUN | PENDING BUSINESS APPROVAL | P0 | PRODUCTION |

| Inventory ID | Dependensi kontrak | Acceptance criteria awal (NOT RUN) | Risiko | Keputusan terbuka / validasi |
| --- | --- | --- | --- | --- |
| INV-DOM08-001 | INV-DOM01-001, INV-DOM12-001 | Kasir aktif melihat identitas sesi dan shift miliknya; checkout ditolak ketika tidak ada shift atau ownership tidak sah. | Transaksi salah operator | Review teknis dan audit A-03; tidak memberi izin produksi. |
| INV-DOM08-002 | INV-DOM02-003, INV-DOM02-010, INV-DOM15-001 | Scan/barcode manual dan nama mengembalikan barang, harga, stok sesuai izin; scanner beruntun tidak menggandakan input; fokus pulih setelah dialog. | Salah item dan duplikasi | Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM08-003 | INV-DOM02-004, INV-DOM02-005, INV-DOM03-001 | Satuan dan varian terpilih menentukan harga dan kuantitas dasar; fixture barcode unit dan pemilihan manual menghasilkan hasil sama. | Harga dan stok salah | Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM08-004 | INV-DOM08-002, INV-DOM08-006 | Tambah, ubah kuantitas dan hapus item pada draft; jumlah tidak valid ditolak; perubahan belum commit tidak mengubah stok. | Draft mengubah stok | Review teknis dan audit A-03; tidak memberi izin produksi. |
| INV-DOM08-005 | INV-DOM03-003, INV-DOM10-001 | Identifikasi member sebelum barang atau sesuai SOP; ganti member menghitung ulang aturan harga yang sah; data pribadi ditampilkan minimal. | Salah kredit/member | Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM08-006 | INV-DOM03-014, INV-DOM06-001, INV-DOM08-004 | Hitung total dari snapshot harga, qty, diskon/pajak disahkan; server menolak stok/harga stale, total UI dan backend harus cocok. | Kerugian uang/stok | Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM08-007 | INV-DOM08-006, INV-DOM12-001 | Uang diterima minimal total tunai; kembalian = selisih eksak; kurang bayar ditolak; nominal kas benar pada laporan. | Salah kembalian | Review teknis dan audit A-03; tidak memberi izin produksi. |
| INV-DOM08-008 | INV-DOM08-014, INV-DOM12-001 | Kasir verifikasi nominal/status merchant sebelum commit; tidak menampilkan kembalian; gagal atau ambigu tidak dianggap lunas. | Pembayaran tanpa penerimaan | BIZ: BIZ-25; —; Review teknis dan audit A-03; tidak memberi izin produksi. |
| INV-DOM08-009 | INV-DOM08-012, INV-DOM08-014 | Simpan metode dan referensi yang sah setelah verifikasi bukti; transfer bukan tunai; jangan integrasikan API bank otomatis. | Pembayaran palsu | Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM08-010 | INV-DOM08-012, INV-DOM08-014 | Catat hasil EDC eksternal sesuai SOP, bukan API bank; uji sukses, gagal, ambigu, nominal tidak cocok. | Bayar ganda | BIZ: BIZ-25; —; Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM08-011 | INV-DOM08-015, INV-DOM10-003, INV-DOM10-007 | Penjualan kredit menghasilkan piutang; penggunaan alokasi merujuk ledger berbeda; transaksi tidak dihitung sebagai tunai; cek kelayakan sah. | Saldo member/uang salah | BIZ: BIZ-12, BIZ-16; —; Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM08-012 | INV-DOM01-005, INV-DOM11-006 | Kode stabil untuk QRIS, transfer, debit dan kategori card; status nonaktif tidak mengubah histori; tipe mempengaruhi rekonsiliasi. | Kategori pembayaran salah | Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM08-013 | INV-DOM08-007, INV-DOM08-008, INV-DOM08-014 | Awal tunai+QRIS saja sesuai baseline pending; jumlah bagian = total; kembalian hanya bagian tunai; status ambigu mencegah retry buta. | Pembayaran ganda atau kurang | BIZ: —; OD-A02-08, OD-A02-14; Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM08-014 | INV-DOM08-015, INV-DOM16-002 | Pisahkan belum bayar, diverifikasi, gagal, ambigu dan commit lokal; jika eksternal sukses tetapi tulis lokal gagal, rekonsiliasi manual berotorisasi sebelum retry; tidak klaim atomik bank/SQLite. | Uang terdebit tanpa transaksi | BIZ: BIZ-25; OD-A02-08; Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM08-015 | INV-DOM06-001, INV-DOM08-006, INV-DOM16-005 | Attempt ID stabil; duplicate retry identik mengembalikan hasil sama, payload berbeda ditolak; sales/items/payments/ledger commit bersama; rollback bila salah satu gagal. | Penjualan/stock ganda | BIZ: —; OD-A02-05; Review teknis dan audit A-03; tidak memberi izin produksi. |
| INV-DOM08-016 | INV-DOM08-014, INV-DOM08-015, INV-DOM16-002 | Setelah crash setelah commit, cari hasil berdasarkan attempt ID dan tampilkan status asli; jangan mengulang pembayaran eksternal atau mutasi. | Transaksi ganda | Review teknis dan audit A-03; tidak memberi izin produksi. |
| INV-DOM08-017 | INV-DOM08-016, INV-DOM16-001 | Draft dipersistenkan per akun/shift; setelah restart pulihkan hanya draft belum commit dan validasi ulang harga/stok; draft tidak jadi bukti pembayaran. | Draft stale atau transaksi fiktif | Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM08-018 | INV-DOM08-015, INV-DOM15-002, INV-DOM15-006 | Cetak dari snapshot committed; printer gagal tidak membatalkan penjualan; reprint identik dengan penanda sesuai SOP dan tanpa commit ulang; filter histori berizin. | Struk salah dan duplikasi | Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |

| Inventory ID | Catatan bukti historis (bukan audit baru) | WP kandidat |
| --- | --- | --- |
| INV-DOM08-001 | Tidak ada status fitur historis yang tepat pada pemetaan ini; audit A-03 diperlukan. | — |
| INV-DOM08-002 | GAP-040: IMPLEMENTED | V2-WP-009, V2-WP-045 |
| INV-DOM08-003 | GAP-041: UNVERIFIED | V2-WP-027, V2-WP-028 |
| INV-DOM08-004 | Tidak ada status fitur historis yang tepat pada pemetaan ini; audit A-03 diperlukan. | V2-WP-028 |
| INV-DOM08-005 | Tidak ada status fitur historis yang tepat pada pemetaan ini; audit A-03 diperlukan. | V2-WP-031 |
| INV-DOM08-006 | Tidak ada status fitur historis yang tepat pada pemetaan ini; audit A-03 diperlukan. | — |
| INV-DOM08-007 | GAP-043: IMPLEMENTED | V2-WP-003, V2-WP-009, V2-WP-012 |
| INV-DOM08-008 | GAP-044: IMPLEMENTED | V2-WP-009, V2-WP-012 |
| INV-DOM08-009 | Tidak ada status fitur historis yang tepat pada pemetaan ini; audit A-03 diperlukan. | — |
| INV-DOM08-010 | GAP-045: UNVERIFIED | V2-WP-012, V2-WP-027, V2-WP-028 |
| INV-DOM08-011 | GAP-047: UNVERIFIED; GAP-048: UNVERIFIED | V2-WP-032, V2-WP-033, V2-WP-034 |
| INV-DOM08-012 | Tidak ada status fitur historis yang tepat pada pemetaan ini; audit A-03 diperlukan. | — |
| INV-DOM08-013 | GAP-046: UNVERIFIED | V2-WP-012, V2-WP-027, V2-WP-028 |
| INV-DOM08-014 | Tidak ada status fitur historis yang tepat pada pemetaan ini; audit A-03 diperlukan. | V2-WP-012 |
| INV-DOM08-015 | Tidak ada status fitur historis yang tepat pada pemetaan ini; audit A-03 diperlukan. | V2-WP-009, V2-WP-048 |
| INV-DOM08-016 | GAP-051: IMPLEMENTED | V2-WP-003, V2-WP-009, V2-WP-012 |
| INV-DOM08-017 | Tidak ada status fitur historis yang tepat pada pemetaan ini; audit A-03 diperlukan. | — |
| INV-DOM08-018 | GAP-049: UNVERIFIED; GAP-050: PARTIAL | V2-WP-029, V2-WP-045 |

Subkemampuan domain ini yang menggunakan capability kanonis domain lain (tidak dihitung ulang):

| Butir | Subkemampuan | Capability |
| --- | --- | --- |
| 11 | Diskon barang | INV-DOM03-005 |
| 12 | Diskon transaksi apabila disetujui | INV-DOM03-005 |
| 13 | Kode promo | INV-DOM03-007 |
| 35 | Shortcut keyboard | INV-DOM15-007 |


### DOM-09 — Return, Refund & Transaction Correction

| Inventory ID | Kemampuan dan subkemampuan sumber | Existing reference | Observation reference | ADD | Aktor target |
| --- | --- | --- | --- | --- | --- |
| INV-DOM09-001 | Retur penjualan berbasis transaksi asli — DOM-09: Retur penjualan; DOM-09: Pencarian struk asli; DOM-09: Retur sebagian; DOM-09: Retur seluruh barang; DOM-09: Validasi kuantitas retur | BR-19, FEAT-CS-13, FR-050, GAP-052, POS-03.08 | F65, F66, NOT-006, OBS2-075, OBS2-076 | — | Kasir / Admin / Kru Stok sesuai SOP |
| INV-DOM09-002 | Dampak retur penjualan pada pembayaran, piutang dan stok — DOM-09: Refund pembayaran; DOM-09: Koreksi piutang akibat retur; DOM-09: Pengembalian stok yang layak jual; DOM-09: Penanganan barang rusak | FEAT-CS-13, GAP-052 | F65, NOT-006, OBS2-075, OBS2-076 | — | Kasir / Admin / Kru Stok sesuai SOP |
| INV-DOM09-003 | Retur pembelian dan kompensasi supplier — DOM-09: Retur pembelian; DOM-09: Referensi faktur pembelian asli; DOM-09: Penggantian barang oleh supplier; DOM-09: Kompensasi nilai atau pengurangan tagihan; DOM-09: Histori retur supplier | — | F83, NOT-001, NOT-020, NOT-021, NOT-022, OBS2-092, OBS2-093, OBS2-098 | — | Kasir / Admin / Kru Stok sesuai SOP |
| INV-DOM09-004 | Approval dan rekonsiliasi retur — DOM-09: Rekonsiliasi stok, kas dan laporan; DOM-09: Approval retur; DOM-09: Alasan dan audit retur | BR-19, POS-03.08 | F67, OBS1-003, OBS2-077 | — | Kasir / Admin / Kru Stok sesuai SOP |
| INV-DOM09-005 | Void draft dan reversal committed — DOM-09: Void sebelum commit; DOM-09: Reversal setelah commit | BR-19, FEAT-CS-13, FR-050, GAP-052, POS-03.08 | — | — | Kasir / Admin / Kru Stok sesuai SOP |

| Inventory ID | Scope | Implementasi | Validasi | Keputusan | Prioritas | Rilis |
| --- | --- | --- | --- | --- | --- | --- |
| INV-DOM09-001 | APPROVED FOR PLANNING | UNKNOWN | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P0 | PRODUCTION |
| INV-DOM09-002 | APPROVED FOR PLANNING | UNKNOWN | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P0 | PRODUCTION |
| INV-DOM09-003 | APPROVED FOR PLANNING | UNKNOWN | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P0 | PRODUCTION |
| INV-DOM09-004 | APPROVED FOR PLANNING | UNKNOWN | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P0 | PRODUCTION |
| INV-DOM09-005 | APPROVED FOR PLANNING | UNKNOWN | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P0 | PRODUCTION |

| Inventory ID | Dependensi kontrak | Acceptance criteria awal (NOT RUN) | Risiko | Keputusan terbuka / validasi |
| --- | --- | --- | --- | --- |
| INV-DOM09-001 | INV-DOM01-007, INV-DOM08-015 | Cari struk asli; retur sebagian/penuh dibatasi qty tersisa setelah retur sebelumnya; transaksi asli tetap utuh; setiap retur ber-ID baru. | Refund/stock ganda | BIZ: —; OD-A02-03; Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM09-002 | INV-DOM06-001, INV-DOM09-001, INV-DOM10-004 | Fixture tunai/nonkas/kredit menghasilkan reversal yang tepat sesuai SOP; barang layak jual kembali ledger, rusak dipisahkan; refund eksternal diverifikasi. | Uang dan stok salah | Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM09-003 | INV-DOM04-004, INV-DOM05-002, INV-DOM11-003 | Referensikan faktur/item asli dan qty tersisa; bedakan penggantian barang dari kompensasi/tagihan; histori supplier dapat ditelusuri. | Utang atau stok ganda | BIZ: —; OD-A02-03; Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM09-004 | INV-DOM01-007, INV-DOM09-001, INV-DOM09-003 | Alasan, pelaku dan persetujuan dicatat; rekonsiliasi stok, kas, piutang/utang dan laporan sebelum/sesudah; transaksi sumber tidak diedit. | Fraud dan laporan tidak cocok | BIZ: —; OD-A02-03; Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM09-005 | INV-DOM08-015, INV-DOM09-004 | Void sebelum commit tidak mengubah saldo; transaksi committed hanya dikoreksi dengan reversal/retur berreferensi dan izin, tidak dihapus. | Hapus histori atau reversal ganda | Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |

| Inventory ID | Catatan bukti historis (bukan audit baru) | WP kandidat |
| --- | --- | --- |
| INV-DOM09-001 | GAP-052: DEFERRED | V2-WP-010, V2-WP-050 |
| INV-DOM09-002 | GAP-052: DEFERRED | V2-WP-050 |
| INV-DOM09-003 | Tidak ada status fitur historis yang tepat pada pemetaan ini; audit A-03 diperlukan. | — |
| INV-DOM09-004 | Tidak ada status fitur historis yang tepat pada pemetaan ini; audit A-03 diperlukan. | V2-WP-010 |
| INV-DOM09-005 | GAP-052: DEFERRED | V2-WP-010, V2-WP-050 |


### DOM-10 — Membership, Credit & Loyalty

| Inventory ID | Kemampuan dan subkemampuan sumber | Existing reference | Observation reference | ADD | Aktor target |
| --- | --- | --- | --- | --- | --- |
| INV-DOM10-001 | Master, registrasi dan lookup member — DOM-10: Master member; DOM-10: Registrasi member; DOM-10: Registrasi member melalui kasir apabila diizinkan; DOM-10: Pencarian member; DOM-10: Informasi member | FEAT-MB-01, FEAT-MB-02, FR-034, GAP-053, GAP-054 | F31, NOT-004, NOT-038, OBS1-015, OBS2-035, OBS2-036 | — | Admin / Kasir sesuai izin |
| INV-DOM10-002 | Kelompok member — DOM-10: Kelompok member | FEAT-MB-03, FR-056, GAP-055 | F29, NOT-004, NOT-038, OBS2-033, OBS2-035 | — | Admin / Kasir sesuai izin |
| INV-DOM10-003 | Kelayakan kredit, batas dan persetujuan — DOM-10: Kredit member; DOM-10: Batas kredit; DOM-10: Persetujuan kredit | BR-14, FEAT-MB-10, FR-034, GAP-062 | F69, NOT-010, NOT-038 | — | Admin / Kasir sesuai izin |
| INV-DOM10-004 | Ledger piutang dan saldo member — DOM-10: Piutang member; DOM-10: Saldo awal dan saldo akhir | BR-15, FEAT-CS-08, FEAT-MB-07, FR-035, GAP-047, GAP-059 | F57, F63, NOT-004, NOT-010, OBS1-002, OBS2-065, OBS2-074 | — | Admin / Kasir sesuai izin |
| INV-DOM10-005 | Pelunasan penuh/sebagian dan histori — DOM-10: Pelunasan piutang; DOM-10: Pembayaran sebagian; DOM-10: Histori pembayaran piutang | BR-16, FEAT-MB-08, FEAT-MB-12, FR-036, FR-037, GAP-060, GAP-064 | F64, OBS2-078 | — | Admin / Kasir sesuai izin |
| INV-DOM10-006 | Histori dan laporan member — DOM-10: Histori pembelian member; DOM-10: Laporan per member; DOM-10: Laporan per kelompok atau perusahaan; DOM-13: Laporan berdasarkan member; DOM-13: Laporan berdasarkan kelompok member | FEAT-MB-09, FEAT-MB-11, FEAT-RP-06, FR-057, FR-058, GAP-061, GAP-063, GAP-079 | F54, F55, F56, F73, NOT-032, OBS2-062, OBS2-064, OBS2-067, OBS2-083 | — | Admin / Kasir sesuai izin |
| INV-DOM10-007 | Alokasi bulanan, sisa dan penambahan — DOM-10: Alokasi bulanan; DOM-10: Sisa alokasi; DOM-10: Penambahan alokasi | BR-15, FEAT-CS-09, FEAT-MB-04, FEAT-MB-05, FEAT-MB-06, FR-038, FR-039, GAP-048, GAP-056, GAP-057, GAP-058 | — | — | Admin / Kasir sesuai izin |
| INV-DOM10-008 | Loyalty point opsional — DOM-10: Loyalty point | — | NOT-007 | — | Admin / Kasir sesuai izin |

| Inventory ID | Scope | Implementasi | Validasi | Keputusan | Prioritas | Rilis |
| --- | --- | --- | --- | --- | --- | --- |
| INV-DOM10-001 | APPROVED FOR PLANNING | UNKNOWN | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P1 | PRODUCTION |
| INV-DOM10-002 | APPROVED FOR PLANNING | UNKNOWN | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P1 | PRODUCTION |
| INV-DOM10-003 | APPROVED FOR PLANNING | UNKNOWN | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P0 | PRODUCTION |
| INV-DOM10-004 | APPROVED FOR PLANNING | UNKNOWN | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P0 | PRODUCTION |
| INV-DOM10-005 | APPROVED FOR PLANNING | UNKNOWN | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P0 | PRODUCTION |
| INV-DOM10-006 | APPROVED FOR PLANNING | UNKNOWN | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P1 | PRODUCTION |
| INV-DOM10-007 | APPROVED FOR PLANNING | UNKNOWN | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P0 | PRODUCTION |
| INV-DOM10-008 | DEFERRED ACTIVATION | UNKNOWN | BLOCKED | PENDING BUSINESS APPROVAL | P3 | FUTURE |

| Inventory ID | Dependensi kontrak | Acceptance criteria awal (NOT RUN) | Risiko | Keputusan terbuka / validasi |
| --- | --- | --- | --- | --- |
| INV-DOM10-001 | INV-DOM01-005, INV-DOM18-002 | Identitas unik, data minimal, status dan metode lookup sah; registrasi via kasir hanya jika diizinkan; pencarian tidak menampilkan data di luar scope. | Data pribadi bocor/salah member | BIZ: BIZ-12; —; Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM10-002 | INV-DOM10-001 | Kelompok berkode dan status sah; perubahan keanggotaan tidak mengubah histori transaksi; harga kelompok memakai waktu efektif. | Harga/kelompok salah | Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM10-003 | INV-DOM01-007, INV-DOM10-001, INV-DOM10-004 | Kredit ditolak bila tidak layak atau melewati limit sah; approval berjejak; limit/masa berlaku belum ditetapkan. | Piutang tak tertagih | BIZ: BIZ-12; —; Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM10-004 | INV-DOM08-015, INV-DOM10-003 | Saldo awal + kredit - pelunasan ± koreksi = saldo akhir; alokasi/poin tidak masuk piutang; sumber transaksi dapat ditelusuri. | Saldo salah | BIZ: BIZ-12, BIZ-13, BIZ-14, BIZ-16; OD-A02-13; Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM10-005 | INV-DOM10-004, INV-DOM11-005 | Pembayaran berreferensi mengurangi piutang tepat satu kali, tidak menambah penjualan; simpan bukti metode, termasuk potongan gaji yang telah dikonfirmasi bila sah. | Pembayaran tercatat dua kali | BIZ: BIZ-15; OD-A02-13; Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM10-006 | INV-DOM10-004, INV-DOM10-007, INV-DOM13-012 | Filter member/kelompok/perusahaan/periode; drill-down ke penjualan, alokasi dan pelunasan sesuai izin; rekap tagihan cocok piutang. | Kebocoran dan rekap salah | Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM10-007 | INV-DOM08-015, INV-DOM10-001 | Ledger alokasi terpisah; tambah/pakai/akhir bulan menghasilkan saldo sesuai kebijakan carry-over yang disahkan; tidak dianggap piutang atau kas. | Saldo alokasi salah | BIZ: BIZ-13, BIZ-14, BIZ-16; OD-A02-13; Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM10-008 | INV-DOM03-014, INV-DOM10-001 | Jika diaktifkan, poin mempunyai ledger, syarat akrual/penukaran dan expiry sah; tidak dianggap uang atau alokasi; saat nonaktif tidak mempengaruhi checkout. | Kewajiban poin salah | Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |

| Inventory ID | Catatan bukti historis (bukan audit baru) | WP kandidat |
| --- | --- | --- |
| INV-DOM10-001 | GAP-053: UNVERIFIED; GAP-054: UNVERIFIED | V2-WP-012, V2-WP-030, V2-WP-031, V2-WP-046 |
| INV-DOM10-002 | GAP-055: UNVERIFIED | V2-WP-030, V2-WP-031 |
| INV-DOM10-003 | GAP-062: UNVERIFIED | V2-WP-033, V2-WP-034 |
| INV-DOM10-004 | GAP-047: UNVERIFIED; GAP-059: UNVERIFIED | V2-WP-012, V2-WP-033, V2-WP-034 |
| INV-DOM10-005 | GAP-060: UNVERIFIED; GAP-064: UNVERIFIED | V2-WP-012, V2-WP-033, V2-WP-034 |
| INV-DOM10-006 | GAP-061: UNVERIFIED; GAP-063: UNVERIFIED; GAP-079: UNVERIFIED | V2-WP-033, V2-WP-034, V2-WP-040, V2-WP-041 |
| INV-DOM10-007 | GAP-048: UNVERIFIED; GAP-056: UNVERIFIED; GAP-057: UNVERIFIED; GAP-058: UNVERIFIED | V2-WP-012, V2-WP-032, V2-WP-034 |
| INV-DOM10-008 | Tidak ada status fitur historis yang tepat pada pemetaan ini; audit A-03 diperlukan. | — |

Subkemampuan domain ini yang menggunakan capability kanonis domain lain (tidak dihitung ulang):

| Butir | Subkemampuan | Capability |
| --- | --- | --- |
| 7 | Harga khusus member | INV-DOM03-003 |
| 8 | Diskon kelompok member | INV-DOM03-003 |


### DOM-11 — Financial Operations

| Inventory ID | Kemampuan dan subkemampuan sumber | Existing reference | Observation reference | ADD | Aktor target |
| --- | --- | --- | --- | --- | --- |
| INV-DOM11-001 | Kas masuk dan keluar operasional — DOM-11: Kas masuk; DOM-11: Kas keluar | FEAT-FN-01, FEAT-FN-03, FR-059, GAP-065, GAP-067 | — | — | Admin / Kasir / backend lokal |
| INV-DOM11-002 | Pembayaran supplier — DOM-11: Pembayaran supplier | BR-17, FEAT-FN-02, FEAT-FN-04, FR-040, GAP-066, GAP-068, POS-06.01 | — | — | Admin / Kasir / backend lokal |
| INV-DOM11-003 | Utang supplier, pelunasan dan aging — DOM-11: Utang supplier; DOM-11: Pelunasan utang; DOM-11: Pelunasan sebagian; DOM-11: Saldo utang; DOM-11: Aging utang | — | F02, F79, OBS1-011, OBS2-001, OBS2-007, OBS2-008, OBS2-089, OBS2-099 | — | Admin / Kasir / backend lokal |
| INV-DOM11-004 | Aging piutang dan pengingat jatuh tempo — DOM-11: Aging piutang; DOM-11: Pengingat jatuh tempo | FEAT-MB-10, GAP-062 | NOT-028 | ADD-009 | Admin / Kasir / backend lokal |
| INV-DOM11-005 | Referensi pembayaran dan laporan penyelesaian — DOM-11: Laporan pembayaran yang diselesaikan; DOM-11: Referensi pembayaran | FEAT-FN-04, GAP-068 | NOT-029, NOT-039, NOT-040 | — | Admin / Kasir / backend lokal |
| INV-DOM11-006 | Rekonsiliasi pembayaran per metode — DOM-11: Rekonsiliasi tunai; DOM-11: Rekonsiliasi QRIS; DOM-11: Rekonsiliasi transfer; DOM-11: Rekonsiliasi debit; DOM-11: Rekonsiliasi kredit | FEAT-FN-06, GAP-070 | NOT-009 | ADD-005 | Admin / Kasir / backend lokal |
| INV-DOM11-007 | Rekonsiliasi pajak — DOM-11: Rekonsiliasi pajak | — | — | — | Admin / Kasir / backend lokal |
| INV-DOM11-008 | Penyelesaian konsinyasi — DOM-11: Penyelesaian konsinyasi | — | F07, OBS2-007, OBS2-097 | — | Admin / Kasir / backend lokal |
| INV-DOM11-009 | Koreksi keuangan berjejak — DOM-11: Koreksi transaksi keuangan yang terlacak | — | — | — | Admin / Kasir / backend lokal |

| Inventory ID | Scope | Implementasi | Validasi | Keputusan | Prioritas | Rilis |
| --- | --- | --- | --- | --- | --- | --- |
| INV-DOM11-001 | APPROVED FOR PLANNING | UNKNOWN | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P0 | PRODUCTION |
| INV-DOM11-002 | APPROVED FOR PLANNING | UNKNOWN | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P0 | PRODUCTION |
| INV-DOM11-003 | APPROVED FOR PLANNING | UNKNOWN | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P0 | PRODUCTION |
| INV-DOM11-004 | APPROVED FOR PLANNING | UNKNOWN | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P1 | PRODUCTION |
| INV-DOM11-005 | APPROVED FOR PLANNING | UNKNOWN | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P0 | PRODUCTION |
| INV-DOM11-006 | APPROVED FOR PLANNING | UNKNOWN | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P0 | PRODUCTION |
| INV-DOM11-007 | APPROVED FOR PLANNING | UNKNOWN | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P0 | PRODUCTION |
| INV-DOM11-008 | DEFERRED ACTIVATION | UNKNOWN | BLOCKED | PENDING BUSINESS APPROVAL | P1 | FUTURE |
| INV-DOM11-009 | APPROVED FOR PLANNING | UNKNOWN | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P0 | PRODUCTION |

| Inventory ID | Dependensi kontrak | Acceptance criteria awal (NOT RUN) | Risiko | Keputusan terbuka / validasi |
| --- | --- | --- | --- | --- |
| INV-DOM11-001 | INV-DOM01-007, INV-DOM12-001 | Setiap arus kas fisik mempunyai jenis, referensi, pelaku dan nominal; bukan penjualan negatif; approval sesuai SOP dan rekonsiliasi shift. | Kas tidak seimbang | Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM11-002 | INV-DOM11-001, INV-DOM11-003 | Pembayaran dari laci hanya oleh pihak berizin dengan referensi faktur, nominal dan bukti; catat sebagai kas keluar, bukan retur/penjualan negatif. | Kas keluar tanpa bukti | BIZ: BIZ-09, BIZ-17; —; Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM11-003 | INV-DOM05-006, INV-DOM11-005 | Faktur tempo menghasilkan kewajiban; pembayaran penuh/sebagian mengurangi saldo sekali; aging mengikuti tanggal jatuh tempo dan cutoff sah. | Utang ganda atau terlewat | BIZ: —; OD-A02-21; Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM11-004 | INV-DOM10-004, INV-DOM11-003, INV-DOM20-004 | Daftar saldo terbuka menurut cutoff/tempo; pengingat hanya kepada pihak berizin, tidak mengubah saldo; overdue tidak disimpulkan tanpa tanggal. | Tagihan terlewat atau privasi | Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM11-005 | INV-DOM10-005, INV-DOM11-003 | Pembayaran memiliki ID dan referensi faktur/piutang; laporan lunas terpisah dari saldo terbuka; uji alokasi pembayaran sah. | Pelunasan salah faktur | Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM11-006 | INV-DOM08-012, INV-DOM10-004, INV-DOM12-002 | Uji fixture tunai, QRIS, transfer, debit dan kredit; pisahkan penerimaan fisik, eksternal, piutang dan pelunasan; hasil cocok dengan bukti dan laporan. | Penggelapan/selisih | BIZ: —; OD-A02-08; Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM11-007 | INV-DOM03-004, INV-DOM05-004 | Jumlah pajak dari snapshot detail cocok dengan faktur/laporan; nilai kosong dibedakan dari nol; aturan tarif dan pembulatan menunggu review. | Salah laporan pajak | Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM11-008 | INV-DOM05-007, INV-DOM06-001 | Rekonsiliasi barang milik supplier, penjualan dan jumlah yang harus diselesaikan; komisi/periode/retur tidak diasumsikan; aktivasi setelah SOP sah. | Kewajiban salah | BIZ: —; OD-A02-12; Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM11-009 | INV-DOM01-007, INV-DOM09-004, INV-DOM13-014 | Koreksi menggunakan referensi asli, alasan, izin dan entri lawan bila sah; dilarang mengubah saldo langsung atau mengedit laporan. | Fraud dan laporan salah | BIZ: —; OD-A02-09; Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |

| Inventory ID | Catatan bukti historis (bukan audit baru) | WP kandidat |
| --- | --- | --- |
| INV-DOM11-001 | GAP-065: UNVERIFIED; GAP-067: UNVERIFIED | V2-WP-012, V2-WP-035, V2-WP-036 |
| INV-DOM11-002 | GAP-066: UNVERIFIED; GAP-068: UNVERIFIED | V2-WP-012, V2-WP-035, V2-WP-036 |
| INV-DOM11-003 | Tidak ada status fitur historis yang tepat pada pemetaan ini; audit A-03 diperlukan. | V2-WP-055 |
| INV-DOM11-004 | GAP-062: UNVERIFIED | V2-WP-033, V2-WP-034, V2-WP-055 |
| INV-DOM11-005 | GAP-068: UNVERIFIED | V2-WP-035, V2-WP-036 |
| INV-DOM11-006 | GAP-070: PARTIAL | V2-WP-037, V2-WP-038 |
| INV-DOM11-007 | Tidak ada status fitur historis yang tepat pada pemetaan ini; audit A-03 diperlukan. | — |
| INV-DOM11-008 | Tidak ada status fitur historis yang tepat pada pemetaan ini; audit A-03 diperlukan. | V2-WP-054 |
| INV-DOM11-009 | Tidak ada status fitur historis yang tepat pada pemetaan ini; audit A-03 diperlukan. | — |

Subkemampuan domain ini yang menggunakan capability kanonis domain lain (tidak dihitung ulang):

| Butir | Subkemampuan | Capability |
| --- | --- | --- |
| 3 | Modal awal kasir | INV-DOM12-001 |
| 6 | Pembelian tempo | INV-DOM05-006 |


### DOM-12 — Shift & Cash Settlement

| Inventory ID | Kemampuan dan subkemampuan sumber | Existing reference | Observation reference | ADD | Aktor target |
| --- | --- | --- | --- | --- | --- |
| INV-DOM12-001 | Pembukaan shift, modal dan kepemilikan — DOM-12: Buka shift; DOM-12: Modal awal; DOM-12: Identitas operator; DOM-12: Shift aktif; DOM-12: Validasi kepemilikan shift; DOM-12: Pergantian shift; DOM-11: Modal awal kasir | BR-13, CT-01, FEAT-FN-05, FR-031, FR-060, GAP-069, POS-03.02, POS-05.01, POS-05.02, POS-06.02 | F52, NOT-007, NOT-013, OBS2-061, OBS2-070 | — | Kasir / Admin berizin |
| INV-DOM12-002 | Ringkasan metode, kas fisik, setoran dan selisih — DOM-12: Ringkasan transaksi; DOM-12: Total pembayaran per metode; DOM-12: Setoran kasir; DOM-12: Kas fisik; DOM-12: Penerimaan pelunasan piutang; DOM-12: Pengeluaran pembayaran supplier; DOM-12: Retur; DOM-12: Selisih kas | BR-17, FEAT-FN-06, FEAT-FN-07, FEAT-FN-08, FR-032, FR-041, FR-061, GAP-070, GAP-071, GAP-072, POS-06.01, POS-06.02, POS-06.03 | F67, F76, NOT-007, OBS1-003, OBS2-077, OBS2-086 | — | Kasir / Admin berizin |
| INV-DOM12-003 | Penutupan shift dan approval selisih — DOM-12: Alasan selisih; DOM-12: Approval penutupan shift; DOM-12: Tutup shift | BR-13, FEAT-FN-07, FEAT-FN-08, FR-032, GAP-071, GAP-072, POS-05.01, POS-05.02, POS-06.01, POS-06.02, POS-06.03 | — | — | Kasir / Admin berizin |
| INV-DOM12-004 | Cetak setoran dan histori shift — DOM-12: Cetak setoran; DOM-12: Histori shift | FEAT-FN-09, FR-041, GAP-073, POS-06.01 | — | — | Kasir / Admin berizin |
| INV-DOM12-005 | Recovery shift — DOM-12: Recovery shift | BR-13, FR-031, POS-03.02, POS-05.01, POS-05.02, POS-06.02 | — | — | Kasir / Admin berizin |
| INV-DOM12-006 | Sinkronisasi saat pergantian shift — DOM-12: Sinkronisasi saat pergantian shift | — | — | — | Kasir / Admin berizin |

| Inventory ID | Scope | Implementasi | Validasi | Keputusan | Prioritas | Rilis |
| --- | --- | --- | --- | --- | --- | --- |
| INV-DOM12-001 | EXISTING BASELINE | PARTIAL | NOT RUN | PENDING BUSINESS APPROVAL | P0 | PRODUCTION |
| INV-DOM12-002 | EXISTING BASELINE | PARTIAL | NOT RUN | PENDING BUSINESS APPROVAL | P0 | PRODUCTION |
| INV-DOM12-003 | EXISTING BASELINE | PARTIAL | NOT RUN | PENDING BUSINESS APPROVAL | P0 | PRODUCTION |
| INV-DOM12-004 | APPROVED FOR PLANNING | UNKNOWN | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P1 | PRODUCTION |
| INV-DOM12-005 | EXISTING BASELINE | IMPLEMENTED REPORTED | NOT RUN | ACCEPTED EXISTING | P0 | DEMO |
| INV-DOM12-006 | APPROVED FOR PLANNING | UNKNOWN | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P1 | PRODUCTION |

| Inventory ID | Dependensi kontrak | Acceptance criteria awal (NOT RUN) | Risiko | Keputusan terbuka / validasi |
| --- | --- | --- | --- | --- |
| INV-DOM12-001 | INV-DOM01-006, INV-DOM16-005 | Simpan modal awal dan operator saat buka; satu shift aktif baseline; logout/restart tidak menutup shift; pergantian eksplisit, dua shift dilaporkan bukan batas teknis final. | Shift ganda/salah modal | BIZ: BIZ-17; —; Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM12-002 | INV-DOM09-004, INV-DOM11-001, INV-DOM11-006 | Ringkasan memisahkan tunai/QRIS/transfer/EDC/kredit/alokasi, pelunasan, kas keluar dan retur; masukkan kas hitung fisik dan hitung selisih dengan formula sah; contoh 822.000+95.000=917.000 bukan total universal. | Setoran tidak cocok | BIZ: BIZ-09, BIZ-17; —; Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM12-003 | INV-DOM01-007, INV-DOM08-015, INV-DOM12-002 | Simpan alasan selisih, approval bila disyaratkan; commit checkout dan closing berurutan; retry closing tidak menggandakan setoran dan transaksi setelah close ditolak. | Shift tidak seimbang | BIZ: BIZ-17; —; Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM12-004 | INV-DOM12-003, INV-DOM15-002 | Cetak snapshot shift final, histori dapat difilter dan dicetak ulang oleh pihak berizin; cetak gagal tidak mengubah closing. | Struk setoran salah | BIZ: BIZ-17; —; Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM12-005 | INV-DOM12-001, INV-DOM16-002 | Crash/logout/restart memulihkan status shift tersimpan tanpa membuat shift baru; status committed dan belum commit dibedakan. | Shift hilang atau ganda | BIZ: BIZ-17; —; Review teknis dan audit A-03; tidak memberi izin produksi. |
| INV-DOM12-006 | INV-DOM12-003, INV-DOM17-001 | Closing menyisakan antrean durable bila offline; pengiriman retry setelah online; kegagalan sync tidak mengubah closing. | Kasir tertahan cloud | Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |

| Inventory ID | Catatan bukti historis (bukan audit baru) | WP kandidat |
| --- | --- | --- |
| INV-DOM12-001 | GAP-069: PARTIAL | V2-WP-001, V2-WP-010, V2-WP-037, V2-WP-038, V2-WP-049 |
| INV-DOM12-002 | GAP-070: PARTIAL; GAP-071: PARTIAL; GAP-072: PARTIAL | V2-WP-012, V2-WP-037, V2-WP-038, V2-WP-049 |
| INV-DOM12-003 | GAP-071: PARTIAL; GAP-072: PARTIAL | V2-WP-012, V2-WP-037, V2-WP-038, V2-WP-049 |
| INV-DOM12-004 | GAP-073: UNVERIFIED | V2-WP-037, V2-WP-038 |
| INV-DOM12-005 | Tidak ada status fitur historis yang tepat pada pemetaan ini; audit A-03 diperlukan. | V2-WP-049 |
| INV-DOM12-006 | Tidak ada status fitur historis yang tepat pada pemetaan ini; audit A-03 diperlukan. | — |


### DOM-13 — Operational Reports

| Inventory ID | Kemampuan dan subkemampuan sumber | Existing reference | Observation reference | ADD | Aktor target |
| --- | --- | --- | --- | --- | --- |
| INV-DOM13-001 | Dashboard Admin dan indikator ringkas — DOM-13: Dashboard admin | FEAT-DB-01, FEAT-DB-02, FEAT-DB-03, FR-045, FR-051, GAP-001, GAP-002, GAP-003, POS-08.03 | — | ADD-004 | Admin / pembaca berizin |
| INV-DOM13-002 | Laporan penjualan menurut periode, metode, kasir dan perangkat — DOM-13: Laporan penjualan harian; DOM-13: Laporan penjualan per periode; DOM-13: Laporan penjualan per bulan; DOM-13: Laporan berdasarkan metode pembayaran; DOM-13: Laporan berdasarkan kasir dan shift; DOM-13: Laporan berdasarkan perangkat; DOM-13: Filter tanggal dan periode | FEAT-DB-01, FEAT-RP-01, FR-049, GAP-001, GAP-074, POS-08.01 | F51, F68, F74, NOT-011, NOT-023, NOT-027, NOT-032, OBS1-005, OBS2-060, OBS2-084 | ADD-004 | Admin / pembaca berizin |
| INV-DOM13-003 | Laporan barang terjual dan produk terlaris — DOM-13: Laporan barang terjual | FEAT-RP-05, FR-063, GAP-078 | F11, NOT-027, OBS2-012 | ADD-004 | Admin / pembaca berizin |
| INV-DOM13-004 | Laporan pembelian dan barang dibeli — DOM-13: Laporan pembelian harian; DOM-13: Laporan pembelian per periode; DOM-13: Laporan barang dibeli; DOM-13: Laporan berdasarkan supplier; DOM-13: Laporan berdasarkan departemen | FEAT-RP-03, FR-062, GAP-076 | F41, F78, NOT-023, NOT-027, NOT-031, OBS2-002, OBS2-003, OBS2-046, OBS2-088 | ADD-004 | Admin / pembaca berizin |
| INV-DOM13-005 | Laporan tempo, utang dan konsinyasi — DOM-13: Laporan pembelian tempo; DOM-13: Laporan konsinyasi; DOM-13: Laporan utang | — | F79, F80, F86, OBS1-011, OBS2-007, OBS2-089, OBS2-097, OBS2-099 | ADD-004 | Admin / pembaca berizin |
| INV-DOM13-006 | Laporan retur penjualan dan pembelian — DOM-13: Laporan retur penjualan; DOM-13: Laporan retur pembelian | — | — | ADD-004 | Admin / pembaca berizin |
| INV-DOM13-007 | Laporan piutang dan pelunasan — DOM-13: Laporan piutang | FEAT-MB-11, FEAT-RP-07, FR-058, FR-065, GAP-063, GAP-080 | F57, F73, OBS1-002, OBS2-065, OBS2-083 | ADD-004 | Admin / pembaca berizin |
| INV-DOM13-008 | Laporan setoran kasir — DOM-13: Laporan setoran | FEAT-RP-09, GAP-082 | — | ADD-004 | Admin / pembaca berizin |
| INV-DOM13-009 | Laporan aktivitas, harga dan siklus produk — DOM-13: Laporan aktivitas produk; DOM-13: Laporan perubahan harga; DOM-13: Laporan produk baru dan nonaktif | — | F12, F13, F15, NOT-035, OBS1-006, OBS1-007, OBS1-008, OBS2-014, OBS2-016, OBS2-018, OBS2-094 | ADD-004 | Admin / pembaca berizin |
| INV-DOM13-010 | Laporan valuasi dan opname — DOM-13: Laporan nilai persediaan; DOM-13: Laporan stock opname | — | F46, OBS1-010, OBS2-054 | ADD-004 | Admin / pembaca berizin |
| INV-DOM13-011 | Laporan mutasi lokal — DOM-13: Laporan mutasi | FEAT-RP-04, GAP-077 | — | ADD-004 | Admin / pembaca berizin |
| INV-DOM13-012 | Drill-down ke transaksi sumber — DOM-13: Drill-down ke transaksi sumber | FEAT-DB-07, FR-046, GAP-007 | — | — | Admin / pembaca berizin |
| INV-DOM13-013 | Ekspor dan cetak laporan read-only — DOM-13: Ekspor laporan; DOM-13: Cetak laporan | — | NOT-011 | — | Admin / pembaca berizin |
| INV-DOM13-014 | Rekonsiliasi lintas laporan — DOM-13: Rekonsiliasi lintas laporan | — | F80, NOT-011, OBS2-089, OBS2-099 | ADD-005 | Admin / pembaca berizin |
| INV-DOM13-015 | Laporan laba kotor dan margin aktual — Kemampuan tambahan eksplisit dari baseline/ADD/klarifikasi; lihat AC. | FEAT-DB-03, FEAT-RP-02, FR-052, GAP-003, GAP-075 | F51, OBS1-005, OBS2-060 | ADD-004 | Admin / pembaca berizin |
| INV-DOM13-016 | Laporan keuangan operasional — Kemampuan tambahan eksplisit dari baseline/ADD/klarifikasi; lihat AC. | FEAT-RP-08, GAP-081 | — | ADD-004 | Admin / pembaca berizin |
| INV-DOM13-017 | Laporan penggunaan dan sisa alokasi — Kemampuan tambahan eksplisit dari baseline/ADD/klarifikasi; lihat AC. | FEAT-RP-06, FR-064, GAP-079 | — | ADD-004 | Admin / pembaca berizin |

| Inventory ID | Scope | Implementasi | Validasi | Keputusan | Prioritas | Rilis |
| --- | --- | --- | --- | --- | --- | --- |
| INV-DOM13-001 | EXISTING BASELINE | PARTIAL | NOT RUN | PENDING BUSINESS APPROVAL | P1 | PRODUCTION |
| INV-DOM13-002 | EXISTING BASELINE | PARTIAL | NOT RUN | PENDING BUSINESS APPROVAL | P0 | PRODUCTION |
| INV-DOM13-003 | APPROVED FOR PLANNING | UNKNOWN | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P1 | PRODUCTION |
| INV-DOM13-004 | APPROVED FOR PLANNING | UNKNOWN | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P1 | PRODUCTION |
| INV-DOM13-005 | APPROVED FOR PLANNING | UNKNOWN | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P1 | PRODUCTION |
| INV-DOM13-006 | APPROVED FOR PLANNING | UNKNOWN | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P1 | PRODUCTION |
| INV-DOM13-007 | APPROVED FOR PLANNING | UNKNOWN | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P0 | PRODUCTION |
| INV-DOM13-008 | APPROVED FOR PLANNING | UNKNOWN | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P0 | PRODUCTION |
| INV-DOM13-009 | APPROVED FOR PLANNING | UNKNOWN | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P1 | PRODUCTION |
| INV-DOM13-010 | APPROVED FOR PLANNING | UNKNOWN | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P1 | PRODUCTION |
| INV-DOM13-011 | APPROVED FOR PLANNING | UNKNOWN | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P1 | PRODUCTION |
| INV-DOM13-012 | APPROVED FOR PLANNING | UNKNOWN | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P1 | PRODUCTION |
| INV-DOM13-013 | EXISTING BASELINE | PARTIAL | NOT RUN | PENDING BUSINESS APPROVAL | P0 | PRODUCTION |
| INV-DOM13-014 | APPROVED FOR PLANNING | UNKNOWN | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P0 | PRODUCTION |
| INV-DOM13-015 | APPROVED FOR PLANNING | UNKNOWN | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P1 | PRODUCTION |
| INV-DOM13-016 | APPROVED FOR PLANNING | UNKNOWN | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P1 | PRODUCTION |
| INV-DOM13-017 | APPROVED FOR PLANNING | UNKNOWN | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P1 | PRODUCTION |

| Inventory ID | Dependensi kontrak | Acceptance criteria awal (NOT RUN) | Risiko | Keputusan terbuka / validasi |
| --- | --- | --- | --- | --- |
| INV-DOM13-001 | INV-DOM03-010, INV-DOM13-002, INV-DOM13-012 | Ringkasan omzet, jumlah dan rata-rata transaksi, metode, stok, shift, profit dan alert memakai periode/denominator sah; nol transaksi tidak menghasilkan NaN; drill-down berizin. | Indikator menyesatkan | Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM13-002 | INV-DOM08-015, INV-DOM12-001 | Filter tanggal bisnis/hari/bulan/shift/perangkat/metode menghasilkan transaksi final yang sama dengan sumber; label perangkat bukan bukti jumlah PC. | Laporan penjualan salah | Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM13-003 | INV-DOM03-010, INV-DOM13-002 | Agregasi qty, netto, frekuensi, laba bila HPP sah; urutkan berdasarkan metrik eksplisit; retur ditangani menurut definisi sah. | Ranking dan laba salah | Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM13-004 | INV-DOM05-009, INV-DOM09-003 | Filter harian/periode/supplier/departemen dan tanggal faktur/input; drill-down ke item, qty, diskon/pajak, retur; nilai cocok dengan faktur. | Pembelian tidak cocok | Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM13-005 | INV-DOM11-003, INV-DOM11-008 | Pisahkan faktur tempo, lunas, saldo utang dan konsinyasi; invalid/null/nol dibedakan, tidak tampil NaN; aging berdasarkan tanggal sah. | Salah kewajiban | BIZ: —; OD-A02-29; Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM13-006 | INV-DOM09-004 | Agregasi retur dengan referensi transaksi/faktur asli; nilai dan qty bertanda sesuai definisi; filter supplier/periode dan cocok dengan ledger. | Retur hilang dalam laporan | Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM13-007 | INV-DOM10-004, INV-DOM10-005 | Saldo awal, kredit, pembayaran, koreksi dan saldo akhir per member/periode cocok dengan ledger piutang; tidak mencampur alokasi. | Tagihan tidak cocok | Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM13-008 | INV-DOM12-002, INV-DOM12-003 | Filter shift/operator menampilkan snapshot metode dan kas fisik; total cocok dengan closing, tidak dapat diedit dari laporan. | Setoran salah | Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM13-009 | INV-DOM02-011, INV-DOM03-012, INV-DOM06-002 | Filter periode/departemen; aktivitas masuk/terjual, perubahan harga lama/baru serta produk baru/nonaktif merujuk log dan sumber. | Audit produk hilang | Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM13-010 | INV-DOM06-009, INV-DOM06-010 | Sajikan qty, basis HPP/cutoff dan nilai, fisik/sistem/selisih opname; laporan tidak menerapkan koreksi. | Nilai persediaan salah | Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM13-011 | INV-DOM06-002 | Tampilkan ledger masuk/keluar menurut produk, sumber dan waktu; laporan antar-outlet adalah kemampuan terpisah. | Saldo tidak terlacak | Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM13-012 | INV-DOM01-005, INV-DOM13-002 | Klik ringkasan membuka rincian dengan filter yang sama; ID sumber sah; backend menolak akses tanpa izin. | Rincian tidak cocok atau bocor | Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM13-013 | INV-DOM13-002, INV-DOM15-002, INV-DOM17-003 | Ekspor/cetak dari filter dan snapshot yang sama, tanpa mengubah data transaksi; cegah formula injection dan overwrite file tidak berwenang; uji file terkunci. | Kehilangan file dan salah laporan | Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM13-014 | INV-DOM06-001, INV-DOM11-006, INV-DOM13-002 | Fixture penjualan/pembelian/retur/ledger/kas/piutang/utang menghasilkan total konsisten; mismatch memiliki referensi dan diagnosis, bukan edit angka laporan. | Keuangan tidak dapat diaudit | BIZ: —; OD-A02-09; Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM13-015 | INV-DOM03-010, INV-DOM13-002 | Hitung pendapatan bersih dan HPP snapshot berdasarkan transaksi final dan retur sesuai definisi sah; margin memakai pendapatan sebagai pembagi, nol ditangani; cocok dengan dashboard. | Profitabilitas salah | Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM13-016 | INV-DOM11-001, INV-DOM12-002 | Rekap kas masuk/keluar dan pembayaran supplier berreferensi, terpisah dari penjualan dan nonkas; cocok dengan shift dan ledger. | Kas dan pendapatan tercampur | Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM13-017 | INV-DOM10-006, INV-DOM10-007 | Sajikan saldo awal, penambahan, pemakaian dan sisa alokasi terpisah dari piutang; periode dan filter member berizin. | Saldo alokasi salah | Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |

| Inventory ID | Catatan bukti historis (bukan audit baru) | WP kandidat |
| --- | --- | --- |
| INV-DOM13-001 | GAP-001: PARTIAL; GAP-002: PARTIAL; GAP-003: UNVERIFIED | V2-WP-039, V2-WP-041 |
| INV-DOM13-002 | GAP-001: PARTIAL; GAP-074: IMPLEMENTED | V2-WP-039, V2-WP-040 |
| INV-DOM13-003 | GAP-078: UNVERIFIED | V2-WP-040, V2-WP-041 |
| INV-DOM13-004 | GAP-076: UNVERIFIED | V2-WP-040, V2-WP-041 |
| INV-DOM13-005 | Tidak ada status fitur historis yang tepat pada pemetaan ini; audit A-03 diperlukan. | — |
| INV-DOM13-006 | Tidak ada status fitur historis yang tepat pada pemetaan ini; audit A-03 diperlukan. | — |
| INV-DOM13-007 | GAP-063: UNVERIFIED; GAP-080: UNVERIFIED | V2-WP-033, V2-WP-034, V2-WP-040, V2-WP-041 |
| INV-DOM13-008 | GAP-082: PARTIAL | V2-WP-040, V2-WP-041 |
| INV-DOM13-009 | Tidak ada status fitur historis yang tepat pada pemetaan ini; audit A-03 diperlukan. | — |
| INV-DOM13-010 | Tidak ada status fitur historis yang tepat pada pemetaan ini; audit A-03 diperlukan. | — |
| INV-DOM13-011 | GAP-077: IMPLEMENTED | V2-WP-008 |
| INV-DOM13-012 | GAP-007: UNVERIFIED | V2-WP-041 |
| INV-DOM13-013 | Tidak ada status fitur historis yang tepat pada pemetaan ini; audit A-03 diperlukan. | — |
| INV-DOM13-014 | Tidak ada status fitur historis yang tepat pada pemetaan ini; audit A-03 diperlukan. | V2-WP-040 |
| INV-DOM13-015 | GAP-003: UNVERIFIED; GAP-075: UNVERIFIED | V2-WP-040, V2-WP-041 |
| INV-DOM13-016 | GAP-081: UNVERIFIED | V2-WP-040, V2-WP-041 |
| INV-DOM13-017 | GAP-079: UNVERIFIED | V2-WP-040, V2-WP-041 |

Subkemampuan domain ini yang menggunakan capability kanonis domain lain (tidak dihitung ulang):

| Butir | Subkemampuan | Capability |
| --- | --- | --- |
| 9 | Laporan berdasarkan member | INV-DOM10-006 |
| 10 | Laporan berdasarkan kelompok member | INV-DOM10-006 |
| 23 | Kartu stok | INV-DOM06-002 |


### DOM-14 — Analytics & Replenishment

| Inventory ID | Kemampuan dan subkemampuan sumber | Existing reference | Observation reference | ADD | Aktor target |
| --- | --- | --- | --- | --- | --- |
| INV-DOM14-001 | Pareto multi-metrik — DOM-14: Pareto berdasarkan omzet; DOM-14: Pareto berdasarkan laba; DOM-14: Pareto berdasarkan kuantitas; DOM-14: Persentase kumulatif; DOM-14: Ambang analisis yang dapat dikonfigurasi | — | F42, F58, NOT-043, OBS1-001, OBS2-059, OBS2-063 | — | Admin / analis berizin |
| INV-DOM14-002 | Last Pareto dan histori analisis — DOM-14: Last Pareto; DOM-14: Histori hasil analisis | — | F43, OBS2-051 | — | Admin / analis berizin |
| INV-DOM14-003 | ABC, pergerakan stok dan aging — DOM-14: ABC analysis; DOM-14: Fast-moving stock; DOM-14: Slow-moving stock; DOM-14: Dead stock; DOM-14: Stock aging; DOM-14: Frekuensi penjualan | — | — | — | Admin / analis berizin |
| INV-DOM14-004 | Rekomendasi replenishment — DOM-14: Rata-rata kebutuhan barang; DOM-14: Safety stock; DOM-14: Reorder point; DOM-14: Rekomendasi kuantitas pembelian; DOM-14: Pertimbangan lead time; DOM-14: Pertimbangan stok tersedia; DOM-14: Pertimbangan PO terbuka; DOM-14: Pertimbangan barang dalam perjalanan; DOM-14: Pembulatan berdasarkan kemasan dan minimum order | — | F43, OBS2-051 | — | Admin / analis berizin |
| INV-DOM14-005 | Draft PO dari rekomendasi — DOM-14: Pembuatan draft PO dari rekomendasi; DOM-14: Persetujuan admin | — | — | — | Admin / analis berizin |

| Inventory ID | Scope | Implementasi | Validasi | Keputusan | Prioritas | Rilis |
| --- | --- | --- | --- | --- | --- | --- |
| INV-DOM14-001 | APPROVED FOR PLANNING | UNKNOWN | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P2 | FUTURE |
| INV-DOM14-002 | APPROVED FOR PLANNING | UNKNOWN | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P2 | FUTURE |
| INV-DOM14-003 | PROPOSED | PLANNED | NOT RUN | PENDING TECHNICAL REVIEW | P2 | FUTURE |
| INV-DOM14-004 | PROPOSED | PLANNED | NOT RUN | PENDING TECHNICAL REVIEW | P2 | FUTURE |
| INV-DOM14-005 | PROPOSED | PLANNED | NOT RUN | PENDING TECHNICAL REVIEW | P2 | FUTURE |

| Inventory ID | Dependensi kontrak | Acceptance criteria awal (NOT RUN) | Risiko | Keputusan terbuka / validasi |
| --- | --- | --- | --- | --- |
| INV-DOM14-001 | INV-DOM03-010, INV-DOM13-003 | Urutkan produk menurut omzet, laba atau qty dengan definisi sah; hitung persentase kumulatif dan ambang konfigurabel; total nol ditangani; tidak memaksakan 80/20. | Prioritas pembelian salah | BIZ: —; OD-A02-29; Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM14-002 | INV-DOM14-001 | Simpan versi hasil, metrik, periode dan parameter; gunakan hasil sebelumnya sebagai masukan, bukan formula RitelTeam yang dianggap diketahui. | Analisis stale | BIZ: —; OD-A02-29; Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM14-003 | INV-DOM06-002, INV-DOM13-003 | Klasifikasi fast/slow/dead dan ABC memakai definisi/cutoff sah; aging dan frekuensi dapat ditelusuri ke mutasi; data tak lengkap ditandai. | Klasifikasi salah | Review teknis dan audit A-03; tidak memberi izin produksi. |
| INV-DOM14-004 | INV-DOM05-001, INV-DOM06-001, INV-DOM07-002, INV-DOM14-001 | Fixture rata-rata kebutuhan, lead time, safety stock, reorder point, stok tersedia, komitmen, PO terbuka dan barang perjalanan menghasilkan qty >=0; kemasan/min order dibulatkan menurut aturan sah; tidak membeli otomatis. | Overstock atau stockout | Review teknis dan audit A-03; tidak memberi izin produksi. |
| INV-DOM14-005 | INV-DOM05-001, INV-DOM14-004 | Rekomendasi yang dipilih menghasilkan draft PO dengan sumber analisis; admin review qty/supplier sebelum approval; belum mengubah stok. | PO tak sah | Review teknis dan audit A-03; tidak memberi izin produksi. |

| Inventory ID | Catatan bukti historis (bukan audit baru) | WP kandidat |
| --- | --- | --- |
| INV-DOM14-001 | Tidak ada status fitur historis yang tepat pada pemetaan ini; audit A-03 diperlukan. | — |
| INV-DOM14-002 | Tidak ada status fitur historis yang tepat pada pemetaan ini; audit A-03 diperlukan. | — |
| INV-DOM14-003 | Tidak ada status fitur historis yang tepat pada pemetaan ini; audit A-03 diperlukan. | — |
| INV-DOM14-004 | Tidak ada status fitur historis yang tepat pada pemetaan ini; audit A-03 diperlukan. | — |
| INV-DOM14-005 | Tidak ada status fitur historis yang tepat pada pemetaan ini; audit A-03 diperlukan. | — |


### DOM-15 — Hardware, Printing & User Experience

| Inventory ID | Kemampuan dan subkemampuan sumber | Existing reference | Observation reference | ADD | Aktor target |
| --- | --- | --- | --- | --- | --- |
| INV-DOM15-001 | Scanner USB HID dan input manual lintas modul — DOM-15: Barcode scanner USB HID; DOM-15: Input barcode manual | DM-05, FEAT-SP-05, GAP-024, GAP-105, POS-10.01 | — | ADD-002 | Operator / Admin / System Admin teknis |
| INV-DOM15-002 | Konfigurasi printer, preview dan test print — DOM-15: Printer struk; DOM-15: Pemilihan printer; DOM-15: Ukuran kertas; DOM-15: Test print; DOM-15: Pratinjau cetak; DOM-15: Status printer; DOM-15: Penanganan printer offline; DOM-15: Pengaturan jumlah salinan | DM-05, FEAT-SE-04, FR-068, GAP-088, GAP-105, POS-04.03, POS-10.01 | F38, OBS2-048 | ADD-014 | Operator / Admin / System Admin teknis |
| INV-DOM15-003 | Cetak otomatis dan ulang setelah commit — DOM-15: Cetak otomatis setelah commit; DOM-15: Cetak ulang | FR-030, POS-04.03 | — | — | Operator / Admin / System Admin teknis |
| INV-DOM15-004 | Dukungan printer label — DOM-15: Printer label | — | — | — | Operator / Admin / System Admin teknis |
| INV-DOM15-005 | Cash drawer — DOM-15: Cash drawer jika perangkat tersedia | DM-05, GAP-105, POS-10.01 | — | — | Operator / Admin / System Admin teknis |
| INV-DOM15-006 | Identitas toko dan versi template struk — DOM-15: Logo struk; DOM-15: Header struk; DOM-15: Footer struk; DOM-15: Informasi toko; DOM-15: Isi struk yang dapat dikonfigurasi; DOM-15: Informasi wajib transaksi; DOM-15: Versi template struk; DOM-20: Pengaturan identitas toko | FEAT-CS-10, FEAT-SE-02, FEAT-SE-03, FR-029, FR-067, GAP-049, GAP-086, GAP-087, POS-04.03 | F38, NOT-025, OBS2-048 | ADD-012, ADD-013 | Operator / Admin / System Admin teknis |
| INV-DOM15-007 | Shortcut dan navigasi keyboard — DOM-15: Shortcut keyboard; DOM-15: Navigasi keyboard; DOM-08: Shortcut keyboard | — | NOT-016 | ADD-011 | Operator / Admin / System Admin teknis |
| INV-DOM15-008 | Progress dan state antarmuka — DOM-15: Indikator progres; DOM-15: Loading, empty state dan error state; DOM-19: Progress indicator | — | — | ADD-020 | Operator / Admin / System Admin teknis |
| INV-DOM15-009 | Pencegahan input ganda — DOM-15: Pencegahan input ganda | — | — | — | Operator / Admin / System Admin teknis |
| INV-DOM15-010 | Aksesibilitas dan preferensi operator — DOM-15: Aksesibilitas antarmuka; DOM-15: Pengaturan preferensi operator | NFR-08 | F37, OBS2-047 | — | Operator / Admin / System Admin teknis |

| Inventory ID | Scope | Implementasi | Validasi | Keputusan | Prioritas | Rilis |
| --- | --- | --- | --- | --- | --- | --- |
| INV-DOM15-001 | APPROVED FOR PLANNING | UNKNOWN | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P0 | PRODUCTION |
| INV-DOM15-002 | EXISTING BASELINE | PARTIAL | NOT RUN | PENDING BUSINESS APPROVAL | P0 | PRODUCTION |
| INV-DOM15-003 | EXISTING BASELINE | PARTIAL | NOT RUN | PENDING BUSINESS APPROVAL | P0 | PRODUCTION |
| INV-DOM15-004 | APPROVED FOR PLANNING | UNKNOWN | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P2 | FUTURE |
| INV-DOM15-005 | APPROVED FOR PLANNING | UNKNOWN | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P0 | PRODUCTION |
| INV-DOM15-006 | APPROVED FOR PLANNING | UNKNOWN | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P1 | PRODUCTION |
| INV-DOM15-007 | APPROVED FOR PLANNING | UNKNOWN | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P1 | PRODUCTION |
| INV-DOM15-008 | APPROVED FOR PLANNING | UNKNOWN | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P1 | PRODUCTION |
| INV-DOM15-009 | APPROVED FOR PLANNING | UNKNOWN | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P0 | PRODUCTION |
| INV-DOM15-010 | APPROVED FOR PLANNING | UNKNOWN | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P1 | PRODUCTION |

| Inventory ID | Dependensi kontrak | Acceptance criteria awal (NOT RUN) | Risiko | Keputusan terbuka / validasi |
| --- | --- | --- | --- | --- |
| INV-DOM15-001 | INV-DOM02-003, INV-DOM08-002 | Uji scanner nyata pada checkout, penerimaan dan opname; input manual fallback, scan cepat dan fokus benar; leading zero tidak hilang. | Input salah atau macet | BIZ: BIZ-20; —; Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM15-002 | INV-DOM01-005, INV-DOM08-018 | Pilih perangkat/kertas/jumlah salinan; preview dan test print tidak membuat transaksi; printer offline menampilkan status gagal dan opsi retry aman. | Struk gagal atau salah printer | BIZ: BIZ-20; —; Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM15-003 | INV-DOM08-018, INV-DOM15-002 | Cetak hanya transaksi committed; kegagalan printer tidak rollback penjualan; cetak ulang tidak mengulang transaksi; salinan sesuai SOP. | Penjualan ganda karena print | Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM15-004 | INV-DOM02-012, INV-DOM15-002 | Uji format label pada printer yang disetujui, termasuk resolusi dan keterbacaan barcode; fallback tanpa mengganggu transaksi. | Label tidak terbaca | Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM15-005 | INV-DOM01-005, INV-DOM08-007 | Buka laci hanya pada aksi yang diizinkan dengan perangkat kompatibel; gagal buka tidak mengubah nominal atau mengulang checkout. | Kas tidak aman | BIZ: BIZ-20; —; Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM15-006 | INV-DOM01-007, INV-DOM08-018 | Logo lokal, tagline/header/footer, identitas toko dan isi dapat dikonfigurasi; informasi wajib tidak hilang; snapshot versi menjaga reprint histori. | Struk tak sah dan histori berubah | Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM15-007 | INV-DOM08-004, INV-DOM15-001 | Uji kandidat F2–F10/Esc/Enter, fokus dan konflik Windows/Electron/scanner; tidak ada shortcut commit tanpa validasi/konfirmasi; daftar final oleh operator. | Commit tak sengaja | Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM15-008 | INV-DOM16-005, INV-DOM19-002 | Laporan/impor/backup berat menampilkan progress atau status tak tentu yang jujur, empty/error state, tidak membekukan UI; cancel hanya bila aman. | Operator mengulang aksi | Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM15-009 | INV-DOM08-015, INV-DOM15-001 | Uji klik ganda, scan cepat dan retry; tombol pending tidak mengganti idempotency backend, operasi selesai hanya sekali. | Duplikasi | Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM15-010 | INV-DOM01-005, INV-DOM15-007 | Keyboard/fokus terlihat, label/kontras terbaca; preferensi lokal tidak mengubah kebijakan akses; reuse UI hijau-putih, Inter lokal jika tersedia. | Kesalahan operator | Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |

| Inventory ID | Catatan bukti historis (bukan audit baru) | WP kandidat |
| --- | --- | --- |
| INV-DOM15-001 | GAP-024: UNVERIFIED | V2-WP-009, V2-WP-023, V2-WP-045, V2-WP-049 |
| INV-DOM15-002 | GAP-088: UNVERIFIED | V2-WP-002, V2-WP-045, V2-WP-049 |
| INV-DOM15-003 | Tidak ada status fitur historis yang tepat pada pemetaan ini; audit A-03 diperlukan. | — |
| INV-DOM15-004 | Tidak ada status fitur historis yang tepat pada pemetaan ini; audit A-03 diperlukan. | — |
| INV-DOM15-005 | Tidak ada status fitur historis yang tepat pada pemetaan ini; audit A-03 diperlukan. | V2-WP-045, V2-WP-049 |
| INV-DOM15-006 | GAP-049: UNVERIFIED; GAP-086: UNVERIFIED; GAP-087: UNVERIFIED | V2-WP-029, V2-WP-045 |
| INV-DOM15-007 | Tidak ada status fitur historis yang tepat pada pemetaan ini; audit A-03 diperlukan. | — |
| INV-DOM15-008 | Tidak ada status fitur historis yang tepat pada pemetaan ini; audit A-03 diperlukan. | — |
| INV-DOM15-009 | Tidak ada status fitur historis yang tepat pada pemetaan ini; audit A-03 diperlukan. | — |
| INV-DOM15-010 | Tidak ada status fitur historis yang tepat pada pemetaan ini; audit A-03 diperlukan. | V2-WP-001, V2-WP-016, V2-WP-048 |

Subkemampuan domain ini yang menggunakan capability kanonis domain lain (tidak dihitung ulang):

| Butir | Subkemampuan | Capability |
| --- | --- | --- |
| 3 | Dukungan leading zero | INV-DOM02-003 |
| 14 | Barcode stiker | INV-DOM02-012 |


### DOM-16 — Reliability, Backup & Recovery

| Inventory ID | Kemampuan dan subkemampuan sumber | Existing reference | Observation reference | ADD | Aktor target |
| --- | --- | --- | --- | --- | --- |
| INV-DOM16-001 | AutoSave draft lintas modul — DOM-16: AutoSave draft | — | NOT-044 | ADD-001 | Backend lokal / System Admin / Admin berizin |
| INV-DOM16-002 | Crash recovery dan gangguan daya — DOM-16: Automatic Crash Recovery; DOM-16: Deteksi penutupan tidak normal; DOM-16: Penanganan gangguan daya | — | F49, NOT-044, OBS2-057 | ADD-001 | Backend lokal / System Admin / Admin berizin |
| INV-DOM16-003 | Recovery draft penerimaan, PO, opname, retur dan mutasi — DOM-16: Pemulihan draft penerimaan; DOM-16: Pemulihan draft PO; DOM-16: Pemulihan sesi opname; DOM-16: Pemulihan proses retur atau mutasi yang belum commit | — | — | ADD-001 | Backend lokal / System Admin / Admin berizin |
| INV-DOM16-004 | Database integrity dan foreign-key check — DOM-16: Database integrity check; DOM-16: Foreign key check | — | — | ADD-010 | Backend lokal / System Admin / Admin berizin |
| INV-DOM16-005 | Atomicity SQLite dan operasi lokal offline — DOM-16: SQLite transaction atomicity | CT-01, NFR-01, NFR-02, POS-01.01, POS-03.05, POS-03.06, POS-03.08, POS-04.01, POS-04.02, POS-05.01, POS-06.02, POS-06.03, POS-07.02 | — | — | Backend lokal / System Admin / Admin berizin |
| INV-DOM16-006 | Disk penuh dan kegagalan tulis — DOM-16: Penanganan disk penuh; DOM-16: Penanganan kegagalan penulisan | — | — | — | Backend lokal / System Admin / Admin berizin |
| INV-DOM16-007 | Backup lokal, jadwal dan retensi — DOM-16: Backup manual; DOM-16: Backup terjadwal; DOM-16: Backup lokal; DOM-16: Retensi backup | FEAT-SE-07, GAP-091, NFR-06, POS-09.01, POS-09.02 | — | — | Backend lokal / System Admin / Admin berizin |
| INV-DOM16-008 | Backup eksternal terenkripsi — DOM-16: Backup eksternal terenkripsi; DOM-17: Cadangan eksternal melalui layanan yang disetujui | FEAT-ON-08, FR-074, GAP-102 | — | — | Backend lokal / System Admin / Admin berizin |
| INV-DOM16-009 | Verifikasi backup dan restore test — DOM-16: Verifikasi backup; DOM-16: Restore test | DM-04, FEAT-SE-08, GAP-092, GAP-106, NFR-06, POS-09.01, POS-09.02, POS-10.02, POS-10.03 | — | — | Backend lokal / System Admin / Admin berizin |
| INV-DOM16-010 | Restore operasional terotorisasi — DOM-16: Restore operasional | FEAT-SE-08, GAP-092, GAP-106 | F49, OBS2-057 | ADD-025 | Backend lokal / System Admin / Admin berizin |
| INV-DOM16-011 | Recovery update dan rollback versi — DOM-16: Recovery setelah pembaruan; DOM-16: Rollback; DOM-20: Rollback versi | NFR-07, POS-10.01, POS-10.02 | — | ADD-008, ADD-016, ADD-027 | Backend lokal / System Admin / Admin berizin |
| INV-DOM16-012 | BCP, DRP, RPO dan RTO — DOM-16: Disaster Recovery Plan; DOM-16: Business Continuity Plan; DOM-16: Recovery point objective dan recovery time objective; DOM-20: Business Continuity Plan; DOM-20: Disaster Recovery Plan | — | — | ADD-024, ADD-025, ADD-030 | Backend lokal / System Admin / Admin berizin |

| Inventory ID | Scope | Implementasi | Validasi | Keputusan | Prioritas | Rilis |
| --- | --- | --- | --- | --- | --- | --- |
| INV-DOM16-001 | APPROVED FOR PLANNING | UNKNOWN | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P0 | PRODUCTION |
| INV-DOM16-002 | EXISTING BASELINE | PARTIAL | NOT RUN | PENDING BUSINESS APPROVAL | P0 | PRODUCTION |
| INV-DOM16-003 | APPROVED FOR PLANNING | UNKNOWN | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P0 | PRODUCTION |
| INV-DOM16-004 | APPROVED FOR PLANNING | UNKNOWN | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P0 | PRODUCTION |
| INV-DOM16-005 | EXISTING BASELINE | IMPLEMENTED REPORTED | NOT RUN | ACCEPTED EXISTING | P0 | DEMO |
| INV-DOM16-006 | APPROVED FOR PLANNING | UNKNOWN | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P0 | PRODUCTION |
| INV-DOM16-007 | EXISTING BASELINE | PARTIAL | NOT RUN | PENDING BUSINESS APPROVAL | P0 | PRODUCTION |
| INV-DOM16-008 | PROPOSED | UNKNOWN | NOT RUN | PENDING TECHNICAL REVIEW | P1 | COMMERCIAL |
| INV-DOM16-009 | EXISTING BASELINE | PARTIAL | NOT RUN | PENDING BUSINESS APPROVAL | P0 | PRODUCTION |
| INV-DOM16-010 | APPROVED FOR PLANNING | UNKNOWN | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P0 | PRODUCTION |
| INV-DOM16-011 | APPROVED FOR PLANNING | UNKNOWN | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P0 | PRODUCTION |
| INV-DOM16-012 | APPROVED FOR PLANNING | UNKNOWN | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P0 | PRODUCTION |

| Inventory ID | Dependensi kontrak | Acceptance criteria awal (NOT RUN) | Risiko | Keputusan terbuka / validasi |
| --- | --- | --- | --- | --- |
| INV-DOM16-001 | INV-DOM01-006, INV-DOM16-005 | Simpan draft ber-ID, pemilik, waktu dan versi; setelah restart tawarkan resume dengan revalidasi; draft belum commit tidak memengaruhi uang atau stok. | Draft hilang atau menjadi transaksi palsu | BIZ: —; OD-A02-05; Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM16-002 | INV-DOM08-014, INV-DOM08-015, INV-DOM16-005 | Simulasikan proses mati sebelum/sesudah commit serta penutupan tidak normal; status tersimpan dapat dipulihkan, transaksi ambigu masuk rekonsiliasi; tidak menjamin zero loss. | Transaksi hilang/ganda | BIZ: —; OD-A02-05; Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM16-003 | INV-DOM05-002, INV-DOM06-007, INV-DOM07-002, INV-DOM09-001, INV-DOM16-001, INV-DOM16-002 | Pulihkan draft per modul dengan pemilik dan versi; validasi ulang status/qty sebelum commit; jika operasi sudah commit tampilkan hasil, bukan draft untuk commit ulang. | Mutasi ganda | Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM16-004 | INV-DOM16-005, INV-DOM16-009 | Jalankan pemeriksaan pada salinan/lingkungan sah; hasil gagal menghalangi restore/update yang tidak aman, laporkan tanpa membocorkan data. | Korupsi referensial | Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM16-005 | INV-DOM06-001, INV-DOM08-015 | Uji rollback pada gagal tulis di tengah transaksi; transaksi lokal tetap berjalan tanpa internet; commit uang, stok dan piutang konsisten; tidak atomik dengan bank/cloud. | Korupsi transaksi | BIZ: —; OD-A02-23; Review teknis dan audit A-03; tidak memberi izin produksi. |
| INV-DOM16-006 | INV-DOM08-014, INV-DOM16-005 | Simulasikan kapasitas habis dan write error; rollback atau recovery terverifikasi; tampilkan kegagalan tanpa menyatakan sukses; tidak retry pembayaran eksternal buta. | Data rusak atau uang hilang | Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM16-007 | INV-DOM16-005, INV-DOM18-008 | Backup manual/jadwal membuat salinan konsisten, lokasi terisolasi dan retensi disahkan; histori operasional tidak dihapus oleh retensi backup; kegagalan terlihat. | Backup tak tersedia | Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM16-008 | INV-DOM16-007, INV-DOM16-009, INV-DOM17-009 | Backup terenkripsi hanya dengan izin, kunci dipulihkan oleh petugas cadangan, verifikasi hash dan restore test; kuota/retensi layanan disahkan; tidak kirim DB default lewat telemetri. | Kehilangan/kebocoran data | Review teknis dan audit A-03; tidak memberi izin produksi. |
| INV-DOM16-009 | INV-DOM16-004, INV-DOM16-007 | Backup rusak/hash mismatch ditolak; restore ke lokasi terpisah dan periksa integrity/foreign keys serta saldo; tidak menimpa produksi. | Backup palsu | BIZ: BIZ-19, BIZ-23; —; Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM16-010 | INV-DOM01-007, INV-DOM16-009, INV-DOM17-001 | Setelah approval, rehearsal dan cadangan pra-restore, pulihkan database/config/namespace yang diperlukan, rekonsiliasi saldo dan queue; rollback jika mismatch; tidak menimpa otomatis. | Data produksi hilang | Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM16-011 | INV-DOM16-009, INV-DOM18-007, INV-DOM20-008 | Gagal update/migrasi memicu prosedur recovery; validasi kompatibilitas schema dan installer lama, backup sebelum update, data tidak hilang; rollback bukan downgrade buta. | Database tidak terbaca | BIZ: —; OD-A02-18; Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM16-012 | INV-DOM16-010, INV-DOM20-010 | Dokumentasikan alur saat outage, PIC cadangan, backup/restore dan eskalasi; uji rehearsal; RPO/RTO ditetapkan bersama pengelola, bukan dijanjikan. | Operasional berhenti lama | Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |

| Inventory ID | Catatan bukti historis (bukan audit baru) | WP kandidat |
| --- | --- | --- |
| INV-DOM16-001 | Tidak ada status fitur historis yang tepat pada pemetaan ini; audit A-03 diperlukan. | — |
| INV-DOM16-002 | Tidak ada status fitur historis yang tepat pada pemetaan ini; audit A-03 diperlukan. | — |
| INV-DOM16-003 | Tidak ada status fitur historis yang tepat pada pemetaan ini; audit A-03 diperlukan. | — |
| INV-DOM16-004 | Tidak ada status fitur historis yang tepat pada pemetaan ini; audit A-03 diperlukan. | — |
| INV-DOM16-005 | Tidak ada status fitur historis yang tepat pada pemetaan ini; audit A-03 diperlukan. | V2-WP-001, V2-WP-003, V2-WP-010, V2-WP-048 |
| INV-DOM16-006 | Tidak ada status fitur historis yang tepat pada pemetaan ini; audit A-03 diperlukan. | — |
| INV-DOM16-007 | GAP-091: PARTIAL | V2-WP-005, V2-WP-047, V2-WP-048, V2-WP-049, V2-WP-051 |
| INV-DOM16-008 | GAP-102: DEFERRED | V2-WP-044 |
| INV-DOM16-009 | GAP-092: PARTIAL | V2-WP-005, V2-WP-047, V2-WP-048, V2-WP-049, V2-WP-051 |
| INV-DOM16-010 | GAP-092: PARTIAL | V2-WP-005, V2-WP-047 |
| INV-DOM16-011 | Tidak ada status fitur historis yang tepat pada pemetaan ini; audit A-03 diperlukan. | V2-WP-048, V2-WP-049, V2-WP-051 |
| INV-DOM16-012 | Tidak ada status fitur historis yang tepat pada pemetaan ini; audit A-03 diperlukan. | V2-WP-051 |

Subkemampuan domain ini yang menggunakan capability kanonis domain lain (tidak dihitung ulang):

| Butir | Subkemampuan | Capability |
| --- | --- | --- |
| 4 | Pemulihan checkout | INV-DOM08-016 |


### DOM-17 — Online Monitoring & Integrations

| Inventory ID | Kemampuan dan subkemampuan sumber | Existing reference | Observation reference | ADD | Aktor target |
| --- | --- | --- | --- | --- | --- |
| INV-DOM17-001 | Durable outbox, retry dan deduplikasi — DOM-17: Durable outbox; DOM-17: Retry sinkronisasi; DOM-17: Idempotency sinkronisasi; DOM-17: Status antrean sinkronisasi | FEAT-RP-11, GAP-084, GAP-106, NFR-01, NFR-04, POS-01.01, POS-04.02 | — | — | Layanan sync / Manajer / Owner / Admin berizin |
| INV-DOM17-002 | Google Sheets dataset bisnis — DOM-17: Google Sheets integration | FEAT-RP-11, FEAT-SE-05, FR-047, GAP-084, GAP-089 | — | — | Layanan sync / Manajer / Owner / Admin berizin |
| INV-DOM17-003 | Excel lokal dan publikasi aman — DOM-17: Ekspor Excel | FEAT-RP-10, FR-066, GAP-083 | — | — | Layanan sync / Manajer / Owner / Admin berizin |
| INV-DOM17-004 | Looker Studio dan dashboard Manajer/Owner — DOM-17: Looker Studio; DOM-17: Monitoring Manajer; DOM-17: Monitoring Owner | FEAT-ON-01, FEAT-ON-02, FEAT-ON-03, FEAT-ON-04, FEAT-ON-05, FR-047, FR-048, FR-070, FR-071, FR-072, GAP-095, GAP-096, GAP-097, GAP-098, GAP-099 | — | — | Layanan sync / Manajer / Owner / Admin berizin |
| INV-DOM17-005 | Kesegaran data dan last successful sync — DOM-17: Kesegaran data; DOM-17: Penanda last successful sync | FEAT-ON-06, GAP-100, NFR-04 | — | — | Layanan sync / Manajer / Owner / Admin berizin |
| INV-DOM17-006 | Isolasi akses monitoring online — DOM-17: Isolasi akses online | CT-04, FEAT-SE-05, GAP-089 | — | — | Layanan sync / Manajer / Owner / Admin berizin |
| INV-DOM17-007 | Rekonsiliasi lokal dan hasil sinkronisasi — DOM-17: Rekonsiliasi data lokal dan hasil sinkronisasi | — | — | — | Layanan sync / Manajer / Owner / Admin berizin |
| INV-DOM17-008 | Telegram dan notifikasi operasional — DOM-17: Telegram Bot; DOM-17: Notifikasi kegagalan | FEAT-ON-07, FR-073, GAP-101 | — | ADD-009 | Layanan sync / Manajer / Owner / Admin berizin |
| INV-DOM17-009 | Kuota, biaya dan retensi online — DOM-17: Pengendalian kuota; DOM-17: Retensi data online | CT-03 | — | — | Layanan sync / Manajer / Owner / Admin berizin |
| INV-DOM17-010 | Pemisahan monitoring bisnis dan teknis — DOM-17: Pemisahan monitoring bisnis dan monitoring teknis | — | — | ADD-023 | Layanan sync / Manajer / Owner / Admin berizin |
| INV-DOM17-011 | Evaluasi dashboard Apps Script bisnis custom — Kemampuan tambahan eksplisit dari baseline/ADD/klarifikasi; lihat AC. | FEAT-ON-09, FR-075, GAP-103 | — | — | Layanan sync / Manajer / Owner / Admin berizin |
| INV-DOM17-012 | Evaluasi akses tulis Manajer — Kemampuan tambahan eksplisit dari baseline/ADD/klarifikasi; lihat AC. | CT-04 | — | — | Layanan sync / Manajer / Owner / Admin berizin |

| Inventory ID | Scope | Implementasi | Validasi | Keputusan | Prioritas | Rilis |
| --- | --- | --- | --- | --- | --- | --- |
| INV-DOM17-001 | EXISTING BASELINE | PARTIAL | NOT RUN | PENDING BUSINESS APPROVAL | P0 | PRODUCTION |
| INV-DOM17-002 | EXISTING BASELINE | PARTIAL | NOT RUN | PENDING BUSINESS APPROVAL | P1 | PRODUCTION |
| INV-DOM17-003 | EXISTING BASELINE | PARTIAL | NOT RUN | PENDING BUSINESS APPROVAL | P0 | PRODUCTION |
| INV-DOM17-004 | APPROVED FOR PLANNING | UNKNOWN | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P1 | PRODUCTION |
| INV-DOM17-005 | EXISTING BASELINE | PARTIAL | NOT RUN | PENDING BUSINESS APPROVAL | P1 | PRODUCTION |
| INV-DOM17-006 | APPROVED FOR PLANNING | UNKNOWN | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P0 | PRODUCTION |
| INV-DOM17-007 | APPROVED FOR PLANNING | UNKNOWN | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P1 | PRODUCTION |
| INV-DOM17-008 | PROPOSED | UNKNOWN | NOT RUN | PENDING TECHNICAL REVIEW | P2 | COMMERCIAL |
| INV-DOM17-009 | APPROVED FOR PLANNING | UNKNOWN | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P1 | PRODUCTION |
| INV-DOM17-010 | PROPOSED | PLANNED | NOT RUN | PENDING TECHNICAL REVIEW | P0 | COMMERCIAL |
| INV-DOM17-011 | DEFERRED ACTIVATION | UNKNOWN | BLOCKED | PENDING TECHNICAL REVIEW | P3 | FUTURE |
| INV-DOM17-012 | PROPOSED | NOT APPLICABLE | NOT APPLICABLE | PENDING BUSINESS APPROVAL | P2 | FUTURE |

| Inventory ID | Dependensi kontrak | Acceptance criteria awal (NOT RUN) | Risiko | Keputusan terbuka / validasi |
| --- | --- | --- | --- | --- |
| INV-DOM17-001 | INV-DOM08-015, INV-DOM18-008 | Putus jaringan/restart; antrean persisten, retry terukur dan kunci idempotensi; ack tepat target/namespace; tidak menggandakan row atau memblokir checkout. | Data hilang/ganda | Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM17-002 | INV-DOM17-001, INV-DOM17-006 | Kirim dataset minimum yang disahkan melalui receiver; validasi schema, identitas instalasi, formula injection dan deduplikasi; kegagalan kuota tidak menghambat lokal. | Kebocoran/saldo salah | BIZ: —; OD-A02-11; Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM17-003 | INV-DOM13-002, INV-DOM18-008 | Ekspor terfilter; uji file target diganti di sela ownership check dan rename, file terkunci dan konflik path; jangan timpa workbook asing; transaksi tetap sama. | Overwrite file eksternal | BIZ: —; OD-A02-25; Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM17-004 | INV-DOM01-011, INV-DOM17-002 | Dataset role terpisah, dashboard terperinci/ringkas read-only; persentase memiliki denominator, perbandingan periode setara, target penjualan berasal dari sumber disahkan; akses silang ditolak. | Data bisnis bocor atau menyesatkan | BIZ: BIZ-21; —; Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM17-005 | INV-DOM17-001, INV-DOM17-002 | Tampilkan waktu sukses terakhir dan status stale saat offline; gagal sync tidak dilabeli sukses atau data nol; bedakan waktu bisnis dan waktu pengiriman. | Keputusan dari data usang | Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM17-006 | INV-DOM01-011, INV-DOM18-008 | Uji sumber/dataset dan akses akun terpisah; tanpa URL publik berisi data privat; tidak menyediakan tulis bisnis dari online; kandidat WP-056 evaluasi saja. | Akses tidak sah | BIZ: BIZ-22; OD-A02-22; Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM17-007 | INV-DOM13-014, INV-DOM17-001, INV-DOM17-002 | Bandingkan jumlah, nilai, ID dan watermark lokal vs online; mismatch dapat ditelusuri; data lokal tetap sumber kebenaran. | Laporan online salah | Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM17-008 | INV-DOM17-009, INV-DOM20-003 | Notifikasi terpilih kepada penerima berizin, redaksi data dan token; retry dibatasi, tidak mengirim detail member/pembayaran; offline tidak memblokir checkout. | Privasi dan spam | Review teknis dan audit A-03; tidak memberi izin produksi. |
| INV-DOM17-009 | INV-DOM17-002, INV-DOM20-011 | Uji perilaku limit, antrean dan retensi; verifikasi syarat komersial, kapasitas dan biaya sebelum aktivasi; fallback lokal; tidak jamin gratis selamanya. | Layanan berhenti | BIZ: —; OD-A02-11, OD-A02-17; Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM17-010 | INV-DOM01-012, INV-DOM20-007 | Dataset, autentikasi, token dan retensi berbeda; payload teknis tidak membawa transaksi/PII secara default; uji penolakan silang. | Ekspos data bisnis | Review teknis dan audit A-03; tidak memberi izin produksi. |
| INV-DOM17-011 | INV-DOM17-004, INV-DOM17-009 | Catat gap Looker Studio dan biaya/kuota/akses; hanya rekomendasi bila kebutuhan disetujui; bukan receiver sinkronisasi atau portal teknis. | Backend dashboard tanpa kebutuhan | Review teknis dan audit A-03; tidak memberi izin produksi. |
| INV-DOM17-012 | INV-DOM01-011, INV-DOM17-006 | Dokumentasikan kebutuhan, alternatif read-only, approval, threat model dan dampak offline; baseline tetap read-only, tidak implementasikan akses tulis tanpa keputusan resmi. | Remote write tanpa otorisasi | BIZ: BIZ-22; OD-A02-21, OD-A02-22; Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |

| Inventory ID | Catatan bukti historis (bukan audit baru) | WP kandidat |
| --- | --- | --- |
| INV-DOM17-001 | GAP-084: PARTIAL | V2-WP-005, V2-WP-007, V2-WP-014, V2-WP-042, V2-WP-048 |
| INV-DOM17-002 | GAP-084: PARTIAL; GAP-089: PARTIAL | V2-WP-005, V2-WP-007, V2-WP-014, V2-WP-042 |
| INV-DOM17-003 | GAP-083: DEFECT | V2-WP-006 |
| INV-DOM17-004 | GAP-095: UNVERIFIED; GAP-096: UNVERIFIED; GAP-097: UNVERIFIED; GAP-098: UNVERIFIED; GAP-099: UNVERIFIED | V2-WP-002, V2-WP-014, V2-WP-043 |
| INV-DOM17-005 | GAP-100: UNVERIFIED | V2-WP-007, V2-WP-014, V2-WP-042, V2-WP-048 |
| INV-DOM17-006 | GAP-089: PARTIAL | V2-WP-001, V2-WP-007, V2-WP-010, V2-WP-014, V2-WP-042 |
| INV-DOM17-007 | Tidak ada status fitur historis yang tepat pada pemetaan ini; audit A-03 diperlukan. | — |
| INV-DOM17-008 | GAP-101: DEFERRED | V2-WP-044 |
| INV-DOM17-009 | Tidak ada status fitur historis yang tepat pada pemetaan ini; audit A-03 diperlukan. | V2-WP-001, V2-WP-010, V2-WP-051 |
| INV-DOM17-010 | Tidak ada status fitur historis yang tepat pada pemetaan ini; audit A-03 diperlukan. | — |
| INV-DOM17-011 | GAP-103: DEFERRED | V2-WP-050, V2-WP-052 |
| INV-DOM17-012 | Tidak ada status fitur historis yang tepat pada pemetaan ini; audit A-03 diperlukan. | V2-WP-001, V2-WP-010, V2-WP-056 |

Subkemampuan domain ini yang menggunakan capability kanonis domain lain (tidak dihitung ulang):

| Butir | Subkemampuan | Capability |
| --- | --- | --- |
| 16 | Cadangan eksternal melalui layanan yang disetujui | INV-DOM16-008 |


### DOM-18 — Migration & Data Management

| Inventory ID | Kemampuan dan subkemampuan sumber | Existing reference | Observation reference | ADD | Aktor target |
| --- | --- | --- | --- | --- | --- |
| INV-DOM18-001 | Ekspor resmi dan arsip RitelTeam — DOM-18: Ekspor data dari sistem lama melalui akses resmi; DOM-18: Arsip sistem lama | DM-01, GAP-104, POS-10.03 | — | — | Admin / System Admin / tim migrasi berizin |
| INV-DOM18-002 | Mapping master produk, barcode, unit, supplier, member dan harga — DOM-18: Pemetaan master produk; DOM-18: Pemetaan barcode; DOM-18: Pemetaan satuan; DOM-18: Pemetaan supplier; DOM-18: Pemetaan member; DOM-18: Pemetaan harga | DM-02, GAP-104, POS-10.03 | — | — | Admin / System Admin / tim migrasi berizin |
| INV-DOM18-003 | Mapping persediaan, utang, piutang, saldo dan histori — DOM-18: Pemetaan persediaan; DOM-18: Pemetaan utang; DOM-18: Pemetaan piutang; DOM-18: Saldo awal; DOM-18: Pemetaan histori transaksi apabila dibutuhkan | DM-02, DM-03, GAP-104, POS-10.03 | — | — | Admin / System Admin / tim migrasi berizin |
| INV-DOM18-004 | Validasi, deduplikasi, preview dan dry run impor — DOM-18: Validasi data; DOM-18: Deduplikasi; DOM-18: Preview impor; DOM-18: Dry run; DOM-18: Pelaporan kesalahan impor | DM-02, POS-10.03 | — | ADD-007 | Admin / System Admin / tim migrasi berizin |
| INV-DOM18-005 | Impor massal batch — DOM-18: Impor batch; DOM-02: Impor master secara massal | DM-03, POS-10.03 | — | ADD-007 | Admin / System Admin / tim migrasi berizin |
| INV-DOM18-006 | Rekonsiliasi dan rehearsal migrasi — DOM-18: Rekonsiliasi jumlah dan nilai; DOM-18: Migration rehearsal | DM-04, GAP-104, POS-09.02, POS-10.02, POS-10.03 | — | — | Admin / System Admin / tim migrasi berizin |
| INV-DOM18-007 | Cutover dan rollback migrasi — DOM-18: Cutover; DOM-18: Rollback migrasi | CT-05, DM-04, GAP-104, POS-09.02, POS-10.02, POS-10.03 | — | ADD-027 | Admin / System Admin / tim migrasi berizin |
| INV-DOM18-008 | Isolasi sandbox dan produksi — DOM-18: Isolasi data produksi dan sandbox | FEAT-SE-09, GAP-093, NFR-05 | — | — | Admin / System Admin / tim migrasi berizin |

| Inventory ID | Scope | Implementasi | Validasi | Keputusan | Prioritas | Rilis |
| --- | --- | --- | --- | --- | --- | --- |
| INV-DOM18-001 | APPROVED FOR PLANNING | UNKNOWN | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P0 | PRODUCTION |
| INV-DOM18-002 | APPROVED FOR PLANNING | UNKNOWN | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P0 | PRODUCTION |
| INV-DOM18-003 | APPROVED FOR PLANNING | UNKNOWN | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P0 | PRODUCTION |
| INV-DOM18-004 | APPROVED FOR PLANNING | UNKNOWN | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P0 | PRODUCTION |
| INV-DOM18-005 | APPROVED FOR PLANNING | UNKNOWN | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P0 | PRODUCTION |
| INV-DOM18-006 | APPROVED FOR PLANNING | UNKNOWN | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P0 | PRODUCTION |
| INV-DOM18-007 | APPROVED FOR PLANNING | UNKNOWN | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P0 | PRODUCTION |
| INV-DOM18-008 | EXISTING BASELINE | IMPLEMENTED REPORTED | NOT RUN | ACCEPTED EXISTING | P0 | DEMO |

| Inventory ID | Dependensi kontrak | Acceptance criteria awal (NOT RUN) | Risiko | Keputusan terbuka / validasi |
| --- | --- | --- | --- | --- |
| INV-DOM18-001 | INV-DOM01-005 | Dokumentasikan izin, format, cakupan, checksum, tanggal ekspor dan arsip read-only; tidak mengambil data tanpa otorisasi. | Data tidak lengkap atau tak sah | BIZ: BIZ-18; —; Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM18-002 | INV-DOM02-003, INV-DOM04-001, INV-DOM10-001, INV-DOM18-001 | Staging memetakan ID lama ke ID stabil; leading zero, rasio, relasi dan data pribadi minimal terjaga; referensi tak valid ditolak. | Master rusak | BIZ: BIZ-19; —; Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM18-003 | INV-DOM06-001, INV-DOM10-004, INV-DOM11-003, INV-DOM18-002 | Cutoff dan scope histori disahkan; saldo stok/utang/piutang/alokasi terpisah; bukti saldo awal dan mapping transaksi dapat direkonsiliasi. | Saldo pembuka salah | BIZ: BIZ-19; —; Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM18-004 | INV-DOM18-002, INV-DOM18-003 | Fixture duplikat, FK invalid, barcode ambigu, nilai tak valid menghasilkan laporan per baris; dry run tidak menulis produksi; preview jumlah/nilai. | Impor salah diam-diam | BIZ: BIZ-19; —; Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM18-005 | INV-DOM15-008, INV-DOM16-005, INV-DOM18-004 | Impor ber-ID batch dan checkpoint; rollback atau resume tanpa duplikasi; laporan sukses/gagal per item dan indikator progress. | Impor parsial tak terlacak | BIZ: BIZ-19; —; Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM18-006 | INV-DOM16-009, INV-DOM18-005 | Bandingkan count, stok, uang, utang/piutang dan referensi pada fixture/salinan berizin; mismatch menghalangi cutover; bukti ditandatangani pihak berwenang. | Saldo pembuka keliru | BIZ: BIZ-19, BIZ-23; —; Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM18-007 | INV-DOM16-010, INV-DOM18-006, INV-DOM20-010 | Simpan backup dan cutoff; uji migrasi gagal dan rollback dengan schema kompatibel; jangan membuka transaksi baru sebelum GO pengelola; prosedur mencakup transaksi selama pilot. | Kehilangan data dan downtime | BIZ: BIZ-19, BIZ-23; —; Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM18-008 | INV-DOM16-007, INV-DOM17-006 | Application ID, userData, DB, config, log, backup, installer dan tujuan sync berbeda; uji path silang/junction, namespace, marker build; data produksi tidak masuk fixture. | Kontaminasi produksi | BIZ: —; OD-A02-24; Review teknis dan audit A-03; tidak memberi izin produksi. |

| Inventory ID | Catatan bukti historis (bukan audit baru) | WP kandidat |
| --- | --- | --- |
| INV-DOM18-001 | Tidak ada status fitur historis yang tepat pada pemetaan ini; audit A-03 diperlukan. | V2-WP-046 |
| INV-DOM18-002 | Tidak ada status fitur historis yang tepat pada pemetaan ini; audit A-03 diperlukan. | V2-WP-011, V2-WP-046 |
| INV-DOM18-003 | Tidak ada status fitur historis yang tepat pada pemetaan ini; audit A-03 diperlukan. | V2-WP-046 |
| INV-DOM18-004 | Tidak ada status fitur historis yang tepat pada pemetaan ini; audit A-03 diperlukan. | V2-WP-046 |
| INV-DOM18-005 | Tidak ada status fitur historis yang tepat pada pemetaan ini; audit A-03 diperlukan. | — |
| INV-DOM18-006 | Tidak ada status fitur historis yang tepat pada pemetaan ini; audit A-03 diperlukan. | V2-WP-047, V2-WP-049 |
| INV-DOM18-007 | Tidak ada status fitur historis yang tepat pada pemetaan ini; audit A-03 diperlukan. | V2-WP-001, V2-WP-010, V2-WP-047, V2-WP-048, V2-WP-049, V2-WP-051 |
| INV-DOM18-008 | GAP-093: IMPLEMENTED | V2-WP-003, V2-WP-004, V2-WP-045, V2-WP-048 |


### DOM-19 — Performance, Scalability & Quality

| Inventory ID | Kemampuan dan subkemampuan sumber | Existing reference | Observation reference | ADD | Aktor target |
| --- | --- | --- | --- | --- | --- |
| INV-DOM19-001 | Kapasitas, lookup, pagination dan optimasi query — DOM-19: Kapasitas katalog 50.000 produk; DOM-19: Pencarian barcode yang efisien; DOM-19: Pencarian nama produk; DOM-19: Pagination; DOM-19: Query optimization; DOM-19: Index optimization; DOM-19: Profiling; DOM-19: Pengelolaan histori transaksi besar | NFR-07, POS-10.01, POS-10.02 | F61, OBS2-072 | ADD-006 | QA / tim teknis / pengelola untuk UAT |
| INV-DOM19-002 | Pekerjaan berat tanpa memblokir UI — DOM-19: Proses laporan tanpa membekukan UI; DOM-19: Proses impor tanpa membekukan UI; DOM-19: Proses backup tanpa membekukan UI | — | — | ADD-006, ADD-020 | QA / tim teknis / pengelola untuk UAT |
| INV-DOM19-003 | Suite automated, unit, integration, E2E dan regression — DOM-19: Automated testing; DOM-19: Unit testing; DOM-19: Integration testing; DOM-19: End-to-end testing; DOM-19: Regression testing | — | — | — | QA / tim teknis / pengelola untuk UAT |
| INV-DOM19-004 | Performance, stress, soak dan endurance testing — DOM-19: Performance testing; DOM-19: Stress testing; DOM-19: Soak dan endurance testing | — | — | ADD-006, ADD-015 | QA / tim teknis / pengelola untuk UAT |
| INV-DOM19-005 | Pengujian fault dan perangkat — DOM-19: Power failure testing; DOM-19: Hardware testing | CT-02, DM-05, GAP-105, NFR-07, POS-10.01, POS-10.02 | F68, OBS2-084 | ADD-015 | QA / tim teknis / pengelola untuk UAT |
| INV-DOM19-006 | Security regression — DOM-19: Security testing | — | — | ADD-015 | QA / tim teknis / pengelola untuk UAT |
| INV-DOM19-007 | Financial reconciliation testing — DOM-19: Financial reconciliation testing | — | — | ADD-015 | QA / tim teknis / pengelola untuk UAT |
| INV-DOM19-008 | Uji migrasi, backup invalid, update dan rollback — DOM-19: Migration testing; DOM-19: Update dan rollback testing | — | — | ADD-015 | QA / tim teknis / pengelola untuk UAT |
| INV-DOM19-009 | UAT dan pilot operasional — DOM-19: UAT; DOM-19: Pilot testing | CT-05, GAP-107, POS-10.03 | — | ADD-015, ADD-027 | QA / tim teknis / pengelola untuk UAT |

| Inventory ID | Scope | Implementasi | Validasi | Keputusan | Prioritas | Rilis |
| --- | --- | --- | --- | --- | --- | --- |
| INV-DOM19-001 | PROPOSED | PLANNED | NOT RUN | PENDING TECHNICAL REVIEW | P1 | PRODUCTION |
| INV-DOM19-002 | APPROVED FOR PLANNING | UNKNOWN | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P1 | PRODUCTION |
| INV-DOM19-003 | EXISTING BASELINE | PARTIAL | NOT RUN | PENDING BUSINESS APPROVAL | P0 | PRODUCTION |
| INV-DOM19-004 | PROPOSED | PLANNED | NOT RUN | PENDING TECHNICAL REVIEW | P0 | PRODUCTION |
| INV-DOM19-005 | PROPOSED | PLANNED | NOT RUN | PENDING TECHNICAL REVIEW | P0 | PRODUCTION |
| INV-DOM19-006 | PROPOSED | PLANNED | NOT RUN | PENDING TECHNICAL REVIEW | P0 | PRODUCTION |
| INV-DOM19-007 | PROPOSED | PLANNED | NOT RUN | PENDING TECHNICAL REVIEW | P0 | PRODUCTION |
| INV-DOM19-008 | PROPOSED | PLANNED | NOT RUN | PENDING TECHNICAL REVIEW | P0 | PRODUCTION |
| INV-DOM19-009 | PROPOSED | PLANNED | NOT RUN | PENDING TECHNICAL REVIEW | P0 | PRODUCTION |

| Inventory ID | Dependensi kontrak | Acceptance criteria awal (NOT RUN) | Risiko | Keputusan terbuka / validasi |
| --- | --- | --- | --- | --- |
| INV-DOM19-001 | INV-DOM02-010, INV-DOM13-002, INV-DOM14-001 | Benchmark 50 ribu produk awal dan fixture 100 ribu produk/200 ribu barcode/5 juta detail; ukur lookup, pencarian, paging, query/index dan histori dengan hardware, cache, percentile dan periode terdokumentasi; target kandidat <100/<300/<500 ms dan Pareto <3 detik bukan hasil. | UI lambat atau transaksi tertahan | BIZ: —; OD-A02-30; Review teknis dan audit A-03; tidak memberi izin produksi. |
| INV-DOM19-002 | INV-DOM15-008, INV-DOM16-007, INV-DOM18-005 | Saat laporan/impor/backup berat, event UI tetap responsif, progres/hasil benar; cancel hanya aman; tidak memutus commit atau mengulang operasi. | Hang dan duplikasi | Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM19-003 | INV-DOM01-005, INV-DOM06-001, INV-DOM08-015 | Jalankan suite existing relevan serta fixture baru pada SHA/rilis tercatat; tiap alur uang/stok dan izin memiliki expected/actual; tes gagal memblokir gate terkait; hasil belum tersedia. | Regresi tidak terdeteksi | BIZ: —; OD-A02-24; Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM19-004 | INV-DOM19-001, INV-DOM19-003 | Tetapkan dataset, beban, durasi, percentile, memori/storage dan batas error; jalankan uji volume/penggunaan lama, rekam kebocoran/hang; status NOT RUN. | Degradasi jangka panjang | BIZ: —; OD-A02-30; Review teknis dan audit A-03; tidak memberi izin produksi. |
| INV-DOM19-005 | INV-DOM15-001, INV-DOM15-002, INV-DOM16-002, INV-DOM16-006, INV-DOM17-001 | Uji gangguan daya, disk penuh/write error, crash sebelum/sesudah commit, printer/scanner gagal dan jaringan putus; uang/stok tidak ganda; log expected/actual per kondisi. | Korupsi dan downtime | BIZ: BIZ-20, BIZ-21, BIZ-24; OD-A02-27; Review teknis dan audit A-03; tidak memberi izin produksi. |
| INV-DOM19-006 | INV-DOM01-005, INV-DOM18-008, INV-DOM20-009 | Uji unauthenticated, privilege escalation, ownership, sandbox silang, token/PII redaction, remote support dan akses tenant; gagal kritis memblokir rilis. | Akses ilegal | Review teknis dan audit A-03; tidak memberi izin produksi. |
| INV-DOM19-007 | INV-DOM08-014, INV-DOM13-014 | Fixture tunai/nonkas/kredit/alokasi/retur/utang dan stock ledger; uji status eksternal ambigu serta total lintas laporan; selisih dijelaskan. | Uang dan stok tak seimbang | Review teknis dan audit A-03; tidak memberi izin produksi. |
| INV-DOM19-008 | INV-DOM16-009, INV-DOM16-011, INV-DOM18-006 | Rehearsal pada salinan; periksa integrity dan saldo sebelum/sesudah, backup rusak ditolak, update gagal dapat dipulihkan; rekam versi dan checksum. | Kehilangan data saat rilis | Review teknis dan audit A-03; tidak memberi izin produksi. |
| INV-DOM19-009 | INV-DOM18-007, INV-DOM19-003, INV-DOM19-005 | Operator menjalankan skenario hari pertama dengan perangkat nyata dan data yang diizinkan; persetujuan pengelola, temuan, workaround sah dan rollback tercatat; bukan PASS saat ini. | Go-live tanpa kesiapan | BIZ: BIZ-23; OD-A02-10, OD-A02-20, OD-A02-26; Review teknis dan audit A-03; tidak memberi izin produksi. |

| Inventory ID | Catatan bukti historis (bukan audit baru) | WP kandidat |
| --- | --- | --- |
| INV-DOM19-001 | Tidak ada status fitur historis yang tepat pada pemetaan ini; audit A-03 diperlukan. | V2-WP-048, V2-WP-049, V2-WP-051, V2-WP-052 |
| INV-DOM19-002 | Tidak ada status fitur historis yang tepat pada pemetaan ini; audit A-03 diperlukan. | — |
| INV-DOM19-003 | Tidak ada status fitur historis yang tepat pada pemetaan ini; audit A-03 diperlukan. | V2-WP-003, V2-WP-048 |
| INV-DOM19-004 | Tidak ada status fitur historis yang tepat pada pemetaan ini; audit A-03 diperlukan. | — |
| INV-DOM19-005 | Tidak ada status fitur historis yang tepat pada pemetaan ini; audit A-03 diperlukan. | V2-WP-001, V2-WP-010, V2-WP-045, V2-WP-048, V2-WP-049, V2-WP-051 |
| INV-DOM19-006 | Tidak ada status fitur historis yang tepat pada pemetaan ini; audit A-03 diperlukan. | V2-WP-004 |
| INV-DOM19-007 | Tidak ada status fitur historis yang tepat pada pemetaan ini; audit A-03 diperlukan. | — |
| INV-DOM19-008 | Tidak ada status fitur historis yang tepat pada pemetaan ini; audit A-03 diperlukan. | — |
| INV-DOM19-009 | Tidak ada status fitur historis yang tepat pada pemetaan ini; audit A-03 diperlukan. | V2-WP-001, V2-WP-002, V2-WP-010, V2-WP-048, V2-WP-049, V2-WP-051 |

Subkemampuan domain ini yang menggunakan capability kanonis domain lain (tidak dihitung ulang):

| Butir | Subkemampuan | Capability |
| --- | --- | --- |
| 12 | Progress indicator | INV-DOM15-008 |


### DOM-20 — System Administration, Maintenance & Commercial Readiness

| Inventory ID | Kemampuan dan subkemampuan sumber | Existing reference | Observation reference | ADD | Aktor target |
| --- | --- | --- | --- | --- | --- |
| INV-DOM20-001 | System Control Center dan health lokal — DOM-20: System Control Center; DOM-20: System health dashboard; DOM-20: Application version; DOM-20: Database health; DOM-20: Storage health; DOM-20: Backup health; DOM-20: Printer health apabila dapat dideteksi; DOM-20: Sync health | — | — | ADD-010, ADD-018, ADD-021 | System Admin / tim dukungan / pengelola sesuai izin |
| INV-DOM20-002 | Log teknis, audit dan rotasi — DOM-20: Error log; DOM-20: Audit log; DOM-20: Log rotation | FEAT-SE-06, FR-069, GAP-090, POS-01.04 | — | — | System Admin / tim dukungan / pengelola sesuai izin |
| INV-DOM20-003 | Support bundle dan redaction — DOM-20: Support bundle; DOM-20: Redaction data sensitif | NFR-03, POS-01.02, POS-01.03 | — | ADD-021 | System Admin / tim dukungan / pengelola sesuai izin |
| INV-DOM20-004 | Feature flags dan konfigurasi teknis — DOM-20: Feature flags; DOM-20: Pengaturan sistem | — | — | ADD-012, ADD-019 | System Admin / tim dukungan / pengelola sesuai izin |
| INV-DOM20-005 | Registrasi instalasi dan isolasi pelanggan — DOM-20: Registrasi instalasi; DOM-20: Identitas perangkat unik; DOM-20: Aktivasi monitoring dengan persetujuan; DOM-20: Pengelolaan instalasi pelanggan; DOM-20: Isolasi data pelanggan | — | — | ADD-023 | System Admin / tim dukungan / pengelola sesuai izin |
| INV-DOM20-006 | Heartbeat, last seen dan stale — DOM-20: Heartbeat; DOM-20: Last seen; DOM-20: Status stale atau offline | — | — | ADD-023 | System Admin / tim dukungan / pengelola sesuai izin |
| INV-DOM20-007 | Developer Control Center dan notifikasi teknis — DOM-20: Developer Control Center online; DOM-20: Notifikasi gangguan teknis | — | — | ADD-023, ADD-028 | System Admin / tim dukungan / pengelola sesuai izin |
| INV-DOM20-008 | Distribusi, verifikasi update dan migrasi versi — DOM-20: Distribusi pembaruan; DOM-20: Verifikasi paket pembaruan; DOM-20: Backup sebelum pembaruan; DOM-20: Database migration saat pembaruan | NFR-07, POS-10.01, POS-10.02 | — | ADD-008, ADD-016 | System Admin / tim dukungan / pengelola sesuai izin |
| INV-DOM20-009 | Remote support atas persetujuan dan audit — DOM-20: Remote support berdasarkan persetujuan; DOM-20: Pencabutan akses teknis; DOM-20: Audit sesi pemeliharaan | — | — | ADD-022 | System Admin / tim dukungan / pengelola sesuai izin |
| INV-DOM20-010 | Troubleshooting, pemeliharaan, dukungan dan serah terima — DOM-20: Dokumentasi troubleshooting; DOM-20: SOP pemeliharaan; DOM-20: Monitoring pascarilis; DOM-20: Petugas teknis cadangan; DOM-20: Serah terima tanggung jawab | — | — | ADD-024, ADD-028, ADD-029, ADD-030 | System Admin / tim dukungan / pengelola sesuai izin |
| INV-DOM20-011 | Evaluasi biaya, kuota dan penggunaan komersial — DOM-20: Pengendalian biaya dan kuota | CT-03 | — | ADD-023 | System Admin / tim dukungan / pengelola sesuai izin |
| INV-DOM20-012 | Pengamanan penutupan aplikasi — Kemampuan tambahan eksplisit dari baseline/ADD/klarifikasi; lihat AC. | — | — | — | System Admin / tim dukungan / pengelola sesuai izin |
| INV-DOM20-013 | Gate rilis dan konfigurasi installer — Kemampuan tambahan eksplisit dari baseline/ADD/klarifikasi; lihat AC. | CT-05, GAP-107, POS-10.03 | — | — | System Admin / tim dukungan / pengelola sesuai izin |
| INV-DOM20-014 | Pusat notifikasi operasional lokal — Kemampuan tambahan eksplisit dari baseline/ADD/klarifikasi; lihat AC. | — | — | ADD-009 | System Admin / tim dukungan / pengelola sesuai izin |

| Inventory ID | Scope | Implementasi | Validasi | Keputusan | Prioritas | Rilis |
| --- | --- | --- | --- | --- | --- | --- |
| INV-DOM20-001 | APPROVED FOR PLANNING | PLANNED | NOT RUN | PENDING TECHNICAL REVIEW | P1 | PRODUCTION |
| INV-DOM20-002 | EXISTING BASELINE | PARTIAL | NOT RUN | PENDING BUSINESS APPROVAL | P0 | PRODUCTION |
| INV-DOM20-003 | PROPOSED | PLANNED | NOT RUN | PENDING TECHNICAL REVIEW | P0 | COMMERCIAL |
| INV-DOM20-004 | APPROVED FOR PLANNING | UNKNOWN | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P0 | PRODUCTION |
| INV-DOM20-005 | PROPOSED | PLANNED | NOT RUN | PENDING TECHNICAL REVIEW | P0 | COMMERCIAL |
| INV-DOM20-006 | PROPOSED | PLANNED | NOT RUN | PENDING TECHNICAL REVIEW | P1 | COMMERCIAL |
| INV-DOM20-007 | APPROVED FOR PLANNING | PLANNED | NOT RUN | PENDING TECHNICAL REVIEW | P1 | COMMERCIAL |
| INV-DOM20-008 | APPROVED FOR PLANNING | UNKNOWN | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P0 | PRODUCTION |
| INV-DOM20-009 | PROPOSED | PLANNED | NOT RUN | PENDING TECHNICAL REVIEW | P0 | COMMERCIAL |
| INV-DOM20-010 | APPROVED FOR PLANNING | UNKNOWN | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P0 | PRODUCTION |
| INV-DOM20-011 | PROPOSED | PLANNED | NOT RUN | PENDING TECHNICAL REVIEW | P1 | COMMERCIAL |
| INV-DOM20-012 | PROPOSED | PLANNED | NOT RUN | PENDING TECHNICAL REVIEW | P0 | PRODUCTION |
| INV-DOM20-013 | APPROVED FOR PLANNING | UNKNOWN | PENDING VALIDATION | PENDING BUSINESS APPROVAL | P0 | PRODUCTION |
| INV-DOM20-014 | APPROVED FOR PLANNING | PLANNED | NOT RUN | PENDING TECHNICAL REVIEW | P1 | PRODUCTION |

| Inventory ID | Dependensi kontrak | Acceptance criteria awal (NOT RUN) | Risiko | Keputusan terbuka / validasi |
| --- | --- | --- | --- | --- |
| INV-DOM20-001 | INV-DOM01-010, INV-DOM16-004, INV-DOM17-001 | Tampilkan versi, integrity DB, kapasitas disk, status backup, printer bila tersedia, sync queue; bedakan unknown dan sehat; akun teknis tidak mengakses data bisnis otomatis. | Diagnosis keliru atau kebocoran | BIZ: —; OD-A02-15; Review teknis dan audit A-03; tidak memberi izin produksi. |
| INV-DOM20-002 | INV-DOM01-008, INV-DOM20-003 | Log terstruktur memuat waktu, kode error, correlation ID dan pelaku; rotasi menjaga retensi audit yang disahkan; rahasia disamarkan; audit tak dihapus operator. | Rahasia bocor atau audit hilang | Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM20-003 | INV-DOM01-010, INV-DOM20-002 | Ekspor bundle hanya atas izin dengan preview manifest, redaksi PII/password/token dan transaksi; fixture sensitif tidak muncul; tidak otomatis kirim DB. | Kebocoran data | BIZ: BIZ-21; OD-A02-16; Review teknis dan audit A-03; tidak memberi izin produksi. |
| INV-DOM20-004 | INV-DOM01-005, INV-DOM18-008 | Flag default aman, perubahan berizin dan audit; flag tidak melewati guard backend atau menghapus histori; konfigurasi sandbox terpisah. | Fitur pending aktif tanpa izin | Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM20-005 | INV-DOM01-012, INV-DOM17-010 | ID instalasi/perangkat unik, kredensial minimum berbeda, opt-in dan revoke; uji cross-tenant; akun lokal tidak memberi akses remote; hanya metadata teknis sah. | Akses tenant lain | Review teknis dan audit A-03; tidak memberi izin produksi. |
| INV-DOM20-006 | INV-DOM17-001, INV-DOM20-005 | Simulasi offline dan retry: portal menampilkan last seen/status stale, tidak menyimpulkan rusak/sehat dari jaringan; heartbeat tidak memblokir lokal. | Diagnosis salah dan gangguan kasir | Review teknis dan audit A-03; tidak memberi izin produksi. |
| INV-DOM20-007 | INV-DOM01-012, INV-DOM20-006, INV-DOM20-011 | Portal auth terpisah, hanya versi/last seen/backup/storage/integrity/error disamarkan/queue/printer bila ada; tidak kirim password/token/SQLite/PII/histori pembayaran default; kandidat Sheets/Apps Script/Telegram diuji kuota/keamanan. | Ekspos data dan ketergantungan cloud | Review teknis dan audit A-03; tidak memberi izin produksi. |
| INV-DOM20-008 | INV-DOM16-009, INV-DOM16-011, INV-DOM18-006 | Paket dari kanal disetujui diverifikasi integritas/asli; backup dan check kompatibilitas schema sebelum update; instalasi gagal tidak menimpa data; verifikasi biaya signing/ketentuan distribusi. | Installer palsu atau data rusak | BIZ: —; OD-A02-18; Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM20-009 | INV-DOM01-010, INV-DOM20-005 | Quick Assist atau alat sah hanya atas persetujuan yang dapat dicabut; identitas teknisi, durasi, tujuan dan aksi sensitif dicatat; uji pencabutan; tidak ada backdoor/remote execution agent/password universal. | Akses teknis liar | BIZ: —; OD-A02-16; Review teknis dan audit A-03; tidak memberi izin produksi. |
| INV-DOM20-010 | INV-DOM16-012, INV-DOM20-009 | Runbook mencakup incident triage, eskalasi, monitoring pascarilis, petugas cadangan, akses yang dapat dicabut, update dokumentasi; simulasi pergantian penanggung jawab tanpa bergantung pada satu developer. | Layanan tidak berkelanjutan | Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM20-011 | INV-DOM17-009, INV-DOM20-007 | Dokumentasikan batas, penggunaan diizinkan, autentikasi, privacy dan biaya aktual kandidat layanan; fallback saat kuota habis; Rp0 hanya biaya langganan target, bukan semua biaya. | Biaya tak terduga atau pelanggaran ketentuan | BIZ: —; OD-A02-17; Review teknis dan audit A-03; tidak memberi izin produksi. |
| INV-DOM20-012 | INV-DOM08-014, INV-DOM12-005, INV-DOM16-002 | Uji penutupan ketika draft belum commit, pembayaran ambigu, transaksi committed dan job backup/sync aktif; konfirmasi sesuai risiko, recovery aman; penutupan tidak otomatis menutup shift. | Draft hilang atau pembayaran ganda | BIZ: —; OD-A02-21; Review teknis dan audit A-03; tidak memberi izin produksi. |
| INV-DOM20-013 | INV-DOM18-008, INV-DOM19-009, INV-DOM20-008 | Pisahkan sandbox dan installer operasional; audit scope, UAT, perangkat, migrasi, rollback dan persetujuan sebelum GO; komersial perlu verifikasi distribusi, support, registrasi dan ketentuan. | Rilis prematur | BIZ: BIZ-23; OD-A02-10, OD-A02-20; Review pengelola atas kebijakan yang disebut AC; desain dan implementasi A-03/A-04. |
| INV-DOM20-014 | INV-DOM03-012, INV-DOM06-004, INV-DOM06-006, INV-DOM11-004, INV-DOM17-005 | Alert stok, expiry, perubahan harga, jatuh tempo, backup/sync gagal memiliki kategori, waktu, tingkat, sumber dan penerima berizin; status baca tidak mengubah transaksi; deduplikasi kejadian dan uji offline. | Alert kritis terlewat atau data bocor | Review teknis dan audit A-03; tidak memberi izin produksi. |

| Inventory ID | Catatan bukti historis (bukan audit baru) | WP kandidat |
| --- | --- | --- |
| INV-DOM20-001 | Tidak ada status fitur historis yang tepat pada pemetaan ini; audit A-03 diperlukan. | — |
| INV-DOM20-002 | GAP-090: IMPLEMENTED | V2-WP-004 |
| INV-DOM20-003 | Tidak ada status fitur historis yang tepat pada pemetaan ini; audit A-03 diperlukan. | V2-WP-048 |
| INV-DOM20-004 | Tidak ada status fitur historis yang tepat pada pemetaan ini; audit A-03 diperlukan. | — |
| INV-DOM20-005 | Tidak ada status fitur historis yang tepat pada pemetaan ini; audit A-03 diperlukan. | — |
| INV-DOM20-006 | Tidak ada status fitur historis yang tepat pada pemetaan ini; audit A-03 diperlukan. | — |
| INV-DOM20-007 | Tidak ada status fitur historis yang tepat pada pemetaan ini; audit A-03 diperlukan. | — |
| INV-DOM20-008 | Tidak ada status fitur historis yang tepat pada pemetaan ini; audit A-03 diperlukan. | V2-WP-048, V2-WP-049, V2-WP-051 |
| INV-DOM20-009 | Tidak ada status fitur historis yang tepat pada pemetaan ini; audit A-03 diperlukan. | — |
| INV-DOM20-010 | Tidak ada status fitur historis yang tepat pada pemetaan ini; audit A-03 diperlukan. | V2-WP-051, V2-WP-052 |
| INV-DOM20-011 | Tidak ada status fitur historis yang tepat pada pemetaan ini; audit A-03 diperlukan. | V2-WP-001, V2-WP-010, V2-WP-051 |
| INV-DOM20-012 | Tidak ada status fitur historis yang tepat pada pemetaan ini; audit A-03 diperlukan. | V2-WP-053 |
| INV-DOM20-013 | Tidak ada status fitur historis yang tepat pada pemetaan ini; audit A-03 diperlukan. | V2-WP-001, V2-WP-010, V2-WP-048, V2-WP-049, V2-WP-051 |
| INV-DOM20-014 | Tidak ada status fitur historis yang tepat pada pemetaan ini; audit A-03 diperlukan. | — |

Subkemampuan domain ini yang menggunakan capability kanonis domain lain (tidak dihitung ulang):

| Butir | Subkemampuan | Capability |
| --- | --- | --- |
| 1 | System Administrator lokal | INV-DOM01-010 |
| 17 | Pengaturan identitas toko | INV-DOM15-006 |
| 25 | Autentikasi Developer Portal | INV-DOM01-012 |
| 31 | Rollback versi | INV-DOM16-011 |
| 35 | Emergency account recovery | INV-DOM01-003 |
| 41 | Business Continuity Plan | INV-DOM16-012 |
| 42 | Disaster Recovery Plan | INV-DOM16-012 |


## 10. Cross-Domain Integrity Requirements

**Uang.** Gunakan representasi eksak dan aturan rounding yang disahkan; total detail, pajak/diskon dan pembayaran harus cocok. Histori snapshot harga/biaya; pelunasan bukan penjualan; retur/refund berreferensi. Pembayaran eksternal ambigu perlu rekonsiliasi, bukan retry buta.

**Persediaan.** Konversi rasio per produk; ledger delta berreferensi; koreksi append-only. Bundle mengurangi komponen atomik; retur mempertimbangkan qty kumulatif. Mutasi antar-outlet belum aktif dan tidak diasumsikan LAN.

**Akun dan akses.** Backend enforce permission, ownership dan default deny; audit pelaku tindakan sensitif. Recovery tidak bypass auth; sandbox tidak menyentuh data produksi.

**Pemulihan.** Draft berbeda committed; recovery tidak duplikasi. Restore diverifikasi terpisah; update menjaga schema/data; rollback kompatibel; monitoring tidak memblokir lokal.

**Laporan.** Read-only pada transaksi sumber; cutoff tanggal bisnis dan periode konsisten, drill-down berizin. Rekonsiliasi mismatch ditelusuri; null/invalid/nol/tidak tersedia berbeda; NaN bukan angka keuangan valid.


## 11. Security and Authorization Capabilities

Empat role target: SYSTEM_ADMIN, ADMIN, CASHIER, STOCK_CREW. Dua role existing historis ADMIN/CASHIER; tiga role target sebelumnya pada AUTHORIZATION v0.3.0; empat merupakan arah terbaru. Manajer dan Owner profil online read-only, Developer Portal auth terpisah. BIZ-24 tetap topologi, bukan jumlah role. Hak granular A-04 dan Batch B. SYSTEM_ADMIN tidak otomatis membaca transaksi, menghapus histori, mengubah saldo, atau membuka remote. Backend guard tetap wajib; deny by default; approval dan ownership; sandi/token tidak dalam log. Negative test wajib untuk unauthenticated, privilege escalation, ownership, role cross-tenant, sandbox isolation dan support revoke. WP-056 hanya evaluasi.


## 12. System Administrator and Developer Control Center

Pusat kendali lokal menyediakan status versi, DB/foreign-key integrity, storage, backup, printer jika didukung, error redacted dan sync queue. Portal teknis independen; registrasi instalasi/perangkat dengan ID unik dan kredensial terbatas, opt-in, revoke, audit. Heartbeat stale saat jaringan tidak tersedia; status last seen tidak membuktikan sehat/rusak. Payload tidak berisi password, token, SQLite, identitas member, histori transaksi/pembayaran secara default. Support bundle hanya dengan izin dan preview redaksi. Petugas cadangan/recovery tidak bergantung pada satu pengembang. Quick Assist atau alat sah hanya atas persetujuan, tanpa backdoor/password universal/remote execution tersembunyi.

Kandidat: Electron/SQLite lokal → telemetri keluar saat online → Apps Script receiver/Web App dan Sheets status teknis; Telegram notifikasi; GitHub kandidat distribusi. Pisahkan dari Sheets/Looker bisnis. Verifikasi ketentuan penggunaan komersial, kuota, autentikasi, retensi, keamanan, biaya distribusi dan code signing sebelum implementasi; tidak ada jaminan gratis selamanya. Monitoring bukan dependensi transaksi offline.


## 13. Reliability and Recovery Capabilities

AC kandidat: draft checkout/penerimaan/PO/opname/retur/mutasi, crash sebelum/sesudah commit, status pembayaran ambigu, printer gagal setelah commit, sync tertunda. Uji daya, disk penuh, write failure, printer/scanner, network, backup invalid/restore, migration/update/rollback, rekonsiliasi uang/stok/utang/piutang, security regression, soak/endurance/stress/volume, UAT/pilot. Semua NOT RUN. RPO/RTO dan retensi ditentukan bersama pengelola, BCP/DRP memuat operator/petugas cadangan, prosedur manual dan eskalasi. Tidak menjanjikan zero data loss. Pengamanan penutupan aplikasi kandidat WP-053; tidak otomatis menutup shift atau membuang draft/pekerjaan penting.


## 14. Hardware and Operator Experience

Scanner HID dan manual lintas modul, leading zero sebagai teks; verifikasi PC, model/driver, printer struk/label dan cash drawer aktual; identitas perangkat bukan jumlah fisik. Printer test/preview, kertas, jumlah salinan, retry setelah commit, template struk berversi dengan identitas/logo/header/footer/informasi wajib. Shortcut kandidat F2 pencarian, F3 informasi, F4 member, F5 qty, F6 diskon, F7 pembayaran piutang, F8 checkout, F9 histori, F10 reprint, Esc tutup dialog, Enter kontekstual. Uji konflik Windows/Electron/HID dan kontrol input; final oleh operator; tidak shortcut commit tanpa validasi/konfirmasi. Progress, loading/empty/error, preferensi, aksesibilitas dan pencegahan klik ganda.


## 15. Performance and Scalability

Kapasitas target awal 50.000 produk; benchmark kandidat 100.000 produk, 200.000 barcode, 5 juta detail transaksi sintetis. Target lookup <100 ms, nama <300 ms, halaman katalog <500 ms, Pareto <3 detik hanya usulan. Definisikan spesifikasi PC, versi build, dataset, periode laporan, cache cold/warm, pengulangan, percentile (misalnya p95 sebagai kandidat), toleransi error, memory/storage sebelum AC final. Tidak ada benchmark yang dijalankan. Profiling query/index/pagination; job berat responsif, progress jujur dan cancel aman; soak/stress serta fault/security test wajib sesuai release scope.


## 16. Reporting and Analytics

Laporan Admin per tanggal/shift/perangkat/metode/supplier/departemen/member/kelompok, barang terjual/dibeli, tempo, konsinyasi, retur, utang/piutang, setoran, stok, nilai persediaan, opname, mutasi, audit harga. Drill-down dan ekspor/cetak read-only; rekap alokasi tidak dicampur piutang. Pareto omzet/laba/qty dan kumulatif, Last Pareto dengan versi/periode; tidak memaksakan 80/20 atau menebak formula RitelTeam. ABC, fast/slow/dead, aging, reorder point dan safety stock merupakan kandidat tambahan. Formula kandidat: kebutuhan target = rata-rata kebutuhan harian × (lead time + safety days); rekomendasi = max(0, kebutuhan target − persediaan yang diperhitungkan). Definisikan stok tersedia/komitmen/PO terbuka/in transit, satuan dan MOQ; draft PO hanya setelah review. F58 adalah referensi eksternal, bukan bukti aplikasi. F80 indikasi NaN, penyebab teknis belum diketahui.


## 17. Migration and Data Management

Izin ekspor resmi, format dan kelengkapan pending. Staging mapping produk/barcode/satuan/supplier/member/harga/persediaan/utang/piutang/saldo awal/histori sesuai scope, validasi/deduplikasi, preview/dry run, batch import dan error report, rekonsiliasi jumlah/nilai dan rehearsal, cutover/rollback/arsip. Gunakan fixture anonim, jangan data produksi tanpa izin. Migrasi aditif/kompatibel sesuai keputusan; backup sebelum update, integrity/foreign-key checks, rekonsiliasi queue dan saldo. Sandbox dan produksi terisolasi pada application ID/path/config/log/backup/installer/namespace. Tidak menjalankan migrasi.


## 18. Release Readiness Classification

| Gate | Kriteria kandidat | Target | Status |
| --- | --- | --- | --- |
| DEMO | Sandbox terisolasi, fixture anonim, alur terpilih dan hasil tes kandidat; bukan seluruh inventaris | 14 Desember 2026 | PENDING VALIDATION |
| PRODUCTION | Scope hari pertama disahkan; transaksi offline, saldo/migrasi, perangkat, recovery, backup/restore, UAT, pilot, rollback, approval | Januari 2027 bersyarat | PENDING VALIDATION |
| COMMERCIAL | Distribusi dan update, pelanggan/instalasi terisolasi, akses teknis aman, support cadangan, ketentuan/kuota/biaya | Belum ditetapkan | PROPOSED |
| FUTURE | Aktivasi fitur perlu kontrak dan review bisnis/teknis (mis. multi-outlet/analitik opsional) | Tidak dijanjikan | PENDING VALIDATION |

Rilis kandidat pada register bukan keputusan GO. Fitur operasional hari pertama tidak boleh ditunda tanpa solusi yang disetujui pengelola. DEMO bukan production; commercial memerlukan tambahan gate. Target P0 tidak berarti demo wajib.


## 19. Existing Requirement Coverage Matrix

112 requirement dipetakan langsung pada fungsi terkait; bukan bukti implementasi. BR/NFR/DM/CT adalah aturan/gate yang mengikat capability, bukan fitur pengguna. Judul/teks asli dipertahankan. POS crosswalk dari PRD diturunkan melalui requirement, bukan mengganti POS.

| Requirement ID | Deskripsi sumber | Inventory ID | Status mapping |
| --- | --- | --- | --- |
| FR-001 | Kelola katalog terpusat di SQLite dengan kategori dan identitas produk unik. | INV-DOM02-001, INV-DOM02-002 | CANDIDATE MAPPED — review semantik |
| FR-002 | Definisikan satuan penjualan custom opsional per produk. | INV-DOM02-004 | CANDIDATE MAPPED — review semantik |
| FR-003 | Konversikan kuantitas penjualan ke satuan stok dasar. | INV-DOM02-004, INV-DOM06-001 | CANDIDATE MAPPED — review semantik |
| FR-004 | Kelola harga jual dan barcode untuk satuan yang disetujui. | INV-DOM02-003, INV-DOM03-001 | CANDIDATE MAPPED — review semantik |
| FR-005 | Kelola produk paket dengan kode tersendiri. | INV-DOM02-006 | CANDIDATE MAPPED — review semantik |
| FR-006 | Catat pengurangan stok komponen paket berdasarkan komposisi yang disetujui. | INV-DOM02-006 | CANDIDATE MAPPED — review semantik |
| FR-007 | Kelola varian penjualan dan harga masing-masing. | INV-DOM02-005 | CANDIDATE MAPPED — review semantik |
| FR-008 | Tampilkan simulasi harga berdasarkan biaya dan parameter yang disahkan. | INV-DOM03-004, INV-DOM03-009, INV-DOM03-011 | CANDIDATE MAPPED — review semantik |
| FR-009 | Berikan pengingat saat harga beli berubah. | INV-DOM03-012 | CANDIDATE MAPPED — review semantik |
| FR-010 | Simpan perubahan harga jual hanya setelah tindakan Admin dan audit. | INV-DOM03-012 | CANDIDATE MAPPED — review semantik |
| FR-011 | Dukung diskon nominal pada item sesuai izin. | INV-DOM03-005 | CANDIDATE MAPPED — review semantik |
| FR-012 | Dukung diskon persentase pada item sesuai izin. | INV-DOM03-005 | CANDIDATE MAPPED — review semantik |
| FR-013 | Hubungkan satu produk dengan beberapa supplier tanpa menggandakan identitas produk. Master supplier harus dapat dibuat dan dirujuk melalui identitas stabil; status aktif dan perubahan mengikuti izin. | INV-DOM04-001, INV-DOM04-002 | CANDIDATE MAPPED — review semantik |
| FR-014 | Catat barang, jumlah aktual, supplier, waktu dan petugas pada penerimaan. | INV-DOM05-002 | CANDIDATE MAPPED — review semantik |
| FR-015 | Simpan harga beli per item penerimaan dan tampilkan riwayat menurut supplier, barang dan waktu. | INV-DOM04-003 | CANDIDATE MAPPED — review semantik |
| FR-016 | Catat batch dan kedaluwarsa bila diperlukan. | INV-DOM06-006 | CANDIDATE MAPPED — review semantik |
| FR-017 | Catat metadata faktur pembelian terpisah dari faktur pajak pada penerimaan. | INV-DOM05-003 | CANDIDATE MAPPED — review semantik |
| FR-018 | Lampirkan foto atau PDF faktur jika disetujui. | INV-DOM05-003 | CANDIDATE MAPPED — review semantik |
| FR-019 | Tampilkan riwayat perubahan stok dengan jumlah, sumber, waktu dan pelaku. Tampilkan saldo persediaan dari ledger, selain riwayat perubahan. | INV-DOM06-001, INV-DOM06-002 | CANDIDATE MAPPED — review semantik |
| FR-020 | Catat sesi stock opname dan hasil hitung fisik melalui scan ulang atau input yang diizinkan. | INV-DOM06-007 | CANDIDATE MAPPED — review semantik |
| FR-021 | Ajukan dan terapkan selisih opname setelah persetujuan yang disahkan. | INV-DOM06-009 | CANDIDATE MAPPED — review semantik |
| FR-022 | Catat koreksi stok dengan saldo sebelum/sesudah, alasan, waktu dan petugas. | INV-DOM06-003 | CANDIDATE MAPPED — review semantik |
| FR-023 | Cari produk melalui barcode atau pencarian manual. | INV-DOM02-010, INV-DOM08-002 | CANDIDATE MAPPED — review semantik |
| FR-024 | Tampilkan informasi tambahan produk saat scan menurut role. | INV-DOM08-002 | CANDIDATE MAPPED — review semantik |
| FR-025 | Pertahankan checkout tunai dengan validasi shift, harga, keranjang dan nominal. | INV-DOM08-006, INV-DOM08-007 | CANDIDATE MAPPED — review semantik |
| FR-026 | Catat QRIS manual setelah kasir memeriksa status sukses dan nominal di kanal merchant. | INV-DOM08-008, INV-DOM08-014 | CANDIDATE MAPPED — review semantik |
| FR-027 | Catat pembayaran kartu berdasarkan hasil transaksi EDC, tanpa API bank otomatis. | INV-DOM08-010, INV-DOM08-014 | CANDIDATE MAPPED — review semantik |
| FR-028 | Dukung split payment hanya tunai dan QRIS pada cakupan awal. | INV-DOM08-013 | CANDIDATE MAPPED — review semantik |
| FR-029 | Tampilkan logo SAM Mart dan identitas struk pelanggan yang disetujui. Logo dan tagline referensi Belanja Kita-Waqaf Kita memakai aset lokal setelah disahkan. | INV-DOM15-006 | CANDIDATE MAPPED — review semantik |
| FR-030 | Cetak dan cetak ulang struk dari transaksi tersimpan. | INV-DOM08-018, INV-DOM15-003 | CANDIDATE MAPPED — review semantik |
| FR-031 | Buka shift eksplisit dan pulihkan shift aktif setelah restart/logout. | INV-DOM12-001, INV-DOM12-005 | CANDIDATE MAPPED — review semantik |
| FR-032 | Tutup shift eksplisit dan simpan ringkasan yang memisahkan metode pembayaran dan kas keluar. | INV-DOM12-002, INV-DOM12-003 | CANDIDATE MAPPED — review semantik |
| FR-033 | Pulihkan status checkout menggunakan identitas upaya stabil. | INV-DOM08-016 | CANDIDATE MAPPED — review semantik |
| FR-034 | Kelola identitas member dan kelayakan kredit berdasarkan aturan sah. Identifikasi member melalui metode yang disahkan; jangan menampilkan data pribadi melebihi izin. | INV-DOM10-001, INV-DOM10-003 | CANDIDATE MAPPED — review semantik |
| FR-035 | Catat penjualan kredit sebagai piutang member, bukan penerimaan kas. | INV-DOM08-011, INV-DOM10-004 | CANDIDATE MAPPED — review semantik |
| FR-036 | Catat pelunasan penuh atau cicilan dengan bukti pembayaran sesuai SOP. | INV-DOM10-005 | CANDIDATE MAPPED — review semantik |
| FR-037 | Catat bukti potongan gaji yang telah dikonfirmasi sebagai pelunasan. | INV-DOM10-005 | CANDIDATE MAPPED — review semantik |
| FR-038 | Kelola alokasi belanja bulanan terpisah dari ledger piutang. | INV-DOM10-007 | CANDIDATE MAPPED — review semantik |
| FR-039 | Terapkan kebijakan sisa alokasi saat pergantian bulan hanya setelah disahkan. | INV-DOM10-007 | CANDIDATE MAPPED — review semantik |
| FR-040 | Catat pembayaran supplier dari laci sebagai kas keluar dengan referensi penerimaan/faktur dan persetujuan. | INV-DOM11-002 | CANDIDATE MAPPED — review semantik |
| FR-041 | Sediakan form/struk setoran yang memisahkan tunai, QRIS, EDC, kredit, alokasi dan kas keluar yang masuk scope. Struk tutup shift berasal dari snapshot shift tersimpan dan menggunakan format yang disahkan. | INV-DOM12-002, INV-DOM12-004 | CANDIDATE MAPPED — review semantik |
| FR-042 | Terapkan izin per operasi dan ownership di backend. | INV-DOM01-005, INV-DOM01-006 | CANDIDATE MAPPED — review semantik |
| FR-043 | Sediakan role desktop Kru Stok dengan menu sesuai hak yang disahkan. | INV-DOM01-005 | CANDIDATE MAPPED — review semantik |
| FR-044 | Pertahankan autentikasi lokal akun aktif dan pengelolaan akun oleh Admin. | INV-DOM01-001, INV-DOM01-004 | CANDIDATE MAPPED — review semantik |
| FR-045 | Tampilkan ringkasan lokal penjualan, transaksi, metode pembayaran, stok dan shift. | INV-DOM13-001 | CANDIDATE MAPPED — review semantik |
| FR-046 | Sediakan kartu ringkasan yang membuka rincian sesuai izin. | INV-DOM13-012 | CANDIDATE MAPPED — review semantik |
| FR-047 | Kirim data laporan yang disetujui dari SQLite ke Sheets untuk Looker Studio. | INV-DOM17-002, INV-DOM17-004 | CANDIDATE MAPPED — review semantik |
| FR-048 | Pisahkan profil read-only Manajer terperinci dan Owner ringkasan. | INV-DOM01-011, INV-DOM17-004 | CANDIDATE MAPPED — review semantik |
| FR-049 | Tampilkan laporan penjualan per tanggal dan shift dari transaksi tersimpan. | INV-DOM13-002 | CANDIDATE MAPPED — review semantik |
| FR-050 | Catat kebutuhan retur, void dan refund untuk penentuan scope terpisah. | INV-DOM09-001, INV-DOM09-005 | CANDIDATE MAPPED — review semantik |
| FR-051 | Hitung rata-rata nilai transaksi dari penjualan final pada periode terpilih. | INV-DOM13-001 | CANDIDATE MAPPED — review semantik |
| FR-052 | Sajikan laba kotor dan margin penjualan dari pendapatan dan HPP aktual yang tervalidasi. | INV-DOM13-015 | CANDIDATE MAPPED — review semantik |
| FR-053 | Tampilkan daftar batch menurut kedaluwarsa dan peringatan ketika masuk ambang yang disahkan. | INV-DOM06-006 | CANDIDATE MAPPED — review semantik |
| FR-054 | Bandingkan penawaran supplier untuk barang dan satuan yang sama tanpa mengubah HPP. | INV-DOM04-003 | CANDIDATE MAPPED — review semantik |
| FR-055 | Cari item penerimaan melalui barcode sebelum mengonfirmasi draft. | INV-DOM05-002 | CANDIDATE MAPPED — review semantik |
| FR-056 | Kelompokkan member berdasarkan kategori yang disahkan. | INV-DOM10-002 | CANDIDATE MAPPED — review semantik |
| FR-057 | Sajikan riwayat transaksi member yang menelusuri penjualan, alokasi dan pelunasan sesuai izin. | INV-DOM10-006 | CANDIDATE MAPPED — review semantik |
| FR-058 | Sajikan rekap tagihan per member dan periode dari piutang yang belum dilunasi. | INV-DOM10-006, INV-DOM13-007 | CANDIDATE MAPPED — review semantik |
| FR-059 | Catat dan sajikan pergerakan kas fisik operasional berreferensi, terpisah dari pembayaran nonkas. | INV-DOM11-001 | CANDIDATE MAPPED — review semantik |
| FR-060 | Simpan modal awal pada shift saat pembukaan sesuai SOP. | INV-DOM12-001 | CANDIDATE MAPPED — review semantik |
| FR-061 | Hitung dan catat selisih antara kas fisik terhitung dan kas ekspektasi saat penutupan. | INV-DOM12-002 | CANDIDATE MAPPED — review semantik |
| FR-062 | Sajikan agregasi penerimaan dan nilai pembelian per supplier dan periode. | INV-DOM13-004 | CANDIDATE MAPPED — review semantik |
| FR-063 | Urutkan produk terlaris menurut metrik dan periode yang dipilih. | INV-DOM13-003 | CANDIDATE MAPPED — review semantik |
| FR-064 | Sajikan ringkasan penggunaan dan sisa alokasi member dari ledger alokasi. | INV-DOM13-017 | CANDIDATE MAPPED — review semantik |
| FR-065 | Sajikan mutasi piutang dan pelunasan per member serta periode. | INV-DOM13-007 | CANDIDATE MAPPED — review semantik |
| FR-066 | Ekspor laporan penjualan terfilter ke workbook Excel lokal tanpa mengubah transaksi. | INV-DOM17-003 | CANDIDATE MAPPED — review semantik |
| FR-067 | Kelola identitas toko yang disetujui untuk tampilan dan dokumen terkait. | INV-DOM15-006 | CANDIDATE MAPPED — review semantik |
| FR-068 | Sediakan konfigurasi dan uji printer lokal yang kompatibel. | INV-DOM15-002 | CANDIDATE MAPPED — review semantik |
| FR-069 | Sajikan riwayat audit aksi kritis kepada pengguna berizin. | INV-DOM01-008, INV-DOM20-002 | CANDIDATE MAPPED — review semantik |
| FR-070 | Visualisasikan indikator performa yang disahkan beserta persentase yang memiliki penyebut jelas. | INV-DOM17-004 | CANDIDATE MAPPED — review semantik |
| FR-071 | Bandingkan indikator antarperiode yang sepadan dan tandai data belum sinkron. | INV-DOM17-004 | CANDIDATE MAPPED — review semantik |
| FR-072 | Tampilkan target penjualan dari sumber yang disahkan tanpa menyediakan remote write. | INV-DOM17-004 | CANDIDATE MAPPED — review semantik |
| FR-073 | Kirim notifikasi operasional terpilih melalui Telegram Bot bila disetujui dalam scope. | INV-DOM17-008 | CANDIDATE MAPPED — review semantik |
| FR-074 | Sediakan cadangan terenkripsi ke Google Drive bila disetujui sebagai lapisan tambahan. | INV-DOM16-008 | CANDIDATE MAPPED — review semantik |
| FR-075 | Evaluasi dashboard Apps Script custom hanya jika Looker Studio tidak memenuhi kebutuhan yang disahkan. | INV-DOM17-011 | CANDIDATE MAPPED — review semantik |
| BR-01 | Satuan dasar, rasio dan pembulatan harus disahkan sebelum konversi produksi. | INV-DOM02-004 | CANDIDATE MAPPED — review semantik |
| BR-02 | Barcode harus menunjuk identitas penjualan yang tidak ambigu. | INV-DOM02-003 | CANDIDATE MAPPED — review semantik |
| BR-03 | Bedakan satuan, paket komponen dan varian; dampak stok ditetapkan per jenis. | INV-DOM02-004, INV-DOM02-005, INV-DOM02-006 | CANDIDATE MAPPED — review semantik |
| BR-04 | HPP aktual berbeda dari penawaran supplier termurah; metode costing belum dipilih. | INV-DOM03-010, INV-DOM04-003 | CANDIDATE MAPPED — review semantik |
| BR-05 | Markup terhadap biaya dan margin terhadap harga jual dibedakan; harga jual hanya berubah lewat review. | INV-DOM03-009, INV-DOM03-012 | CANDIDATE MAPPED — review semantik |
| BR-06 | Perlakuan pajak mengikuti status dan ketentuan yang tervalidasi, bukan angka ilustratif. | INV-DOM03-004 | CANDIDATE MAPPED — review semantik |
| BR-07 | Diskon memerlukan izin, batas dan aturan kombinasi yang sah. | INV-DOM03-005, INV-DOM03-014 | CANDIDATE MAPPED — review semantik |
| BR-08 | Penerimaan mengikuti SOP pemeriksaan, selisih dan persetujuan; barang identik diperkirakan digabung. | INV-DOM05-002 | CANDIDATE MAPPED — review semantik |
| BR-09 | Pisahkan faktur pembelian dari faktur pajak; akses pada pengelolaan penerimaan sesuai izin. | INV-DOM05-003 | CANDIDATE MAPPED — review semantik |
| BR-10 | Selisih opname tidak otomatis menjadi koreksi; koreksi perlu alasan dan audit. | INV-DOM06-003, INV-DOM06-009 | CANDIDATE MAPPED — review semantik |
| BR-11 | QRIS manual dan EDC hanya dicatat lunas setelah hasil eksternal sukses sesuai SOP. | INV-DOM08-008, INV-DOM08-010, INV-DOM08-014 | CANDIDATE MAPPED — review semantik |
| BR-12 | Split awal hanya tunai dan QRIS; jumlah alokasi pembayaran harus sama dengan total tagihan. | INV-DOM08-013 | CANDIDATE MAPPED — review semantik |
| BR-13 | Shift bertahan saat logout/restart dan ditutup eksplisit oleh pihak berizin. | INV-DOM12-001, INV-DOM12-003, INV-DOM12-005 | CANDIDATE MAPPED — review semantik |
| BR-14 | Kredit hanya untuk member layak dengan limit dan jatuh tempo yang disahkan. | INV-DOM10-003 | CANDIDATE MAPPED — review semantik |
| BR-15 | Alokasi bulanan dan piutang terpisah; carry-over/reset menunggu kebijakan. | INV-DOM10-004, INV-DOM10-007 | CANDIDATE MAPPED — review semantik |
| BR-16 | Pelunasan penuh/cicilan/potongan gaji berdasarkan bukti sah, bukan tanggal kalender. | INV-DOM10-005 | CANDIDATE MAPPED — review semantik |
| BR-17 | Kas keluar supplier bukan penjualan negatif; setoran memisahkan kas fisik dan metode nonkas. | INV-DOM11-002, INV-DOM12-002 | CANDIDATE MAPPED — review semantik |
| BR-18 | Hak akses, ownership dan pemisahan tugas disahkan; deny by default. | INV-DOM01-005, INV-DOM01-006, INV-DOM01-007 | CANDIDATE MAPPED — review semantik |
| BR-19 | Retur/refund/void tidak menghapus histori dan memerlukan SOP terpisah. | INV-DOM09-001, INV-DOM09-004, INV-DOM09-005 | CANDIDATE MAPPED — review semantik |
| NFR-01 | Jalur transaksi lokal tetap bekerja tanpa internet. | INV-DOM16-005, INV-DOM17-001 | CANDIDATE MAPPED — review semantik |
| NFR-02 | Jaga commit atomik dan idempotensi transaksi, penerimaan dan mutasi. | INV-DOM05-002, INV-DOM06-001, INV-DOM08-015, INV-DOM16-005 | CANDIDATE MAPPED — review semantik |
| NFR-03 | Lindungi sesi, data pribadi dan akses melalui least privilege, audit dan penyimpanan rahasia aman. | INV-DOM01-001, INV-DOM01-005, INV-DOM01-008, INV-DOM20-003 | CANDIDATE MAPPED — review semantik |
| NFR-04 | Kegagalan sync tidak menghambat checkout; retry dan indikator waktu sync terakhir tersedia. | INV-DOM17-001, INV-DOM17-005 | CANDIDATE MAPPED — review semantik |
| NFR-05 | Isolasi data, konfigurasi dan tujuan sync sandbox dari produksi. | INV-DOM18-008 | CANDIDATE MAPPED — review semantik |
| NFR-06 | Buat backup konsisten dan uji restore pada lingkungan terpisah. | INV-DOM16-007, INV-DOM16-009 | CANDIDATE MAPPED — review semantik |
| NFR-07 | Uji installer dan kinerja pada PC tujuan serta pertahankan data saat update. | INV-DOM16-011, INV-DOM19-001, INV-DOM19-005, INV-DOM20-008 | CANDIDATE MAPPED — review semantik |
| NFR-08 | Gunakan kembali desain existing hijau-putih, Inter dan komponen yang sesuai. | INV-DOM15-010 | CANDIDATE MAPPED — review semantik |
| DM-01 | Inventarisasi format ekspor Ritelteam dan kolom yang tersedia. | INV-DOM18-001 | CANDIDATE MAPPED — review semantik |
| DM-02 | Petakan dan validasi data barang, barcode, harga dan saldo awal. | INV-DOM18-002, INV-DOM18-003, INV-DOM18-004 | CANDIDATE MAPPED — review semantik |
| DM-03 | Impor data tambahan yang termasuk scope setelah pemetaan dan persetujuan. | INV-DOM18-003, INV-DOM18-005 | CANDIDATE MAPPED — review semantik |
| DM-04 | Siapkan rehearsal cutover, backup, rollback dan rekonsiliasi akhir. | INV-DOM16-009, INV-DOM18-006, INV-DOM18-007 | CANDIDATE MAPPED — review semantik |
| DM-05 | Uji PC, printer, scanner dan cash drawer fisik tujuan. | INV-DOM15-001, INV-DOM15-002, INV-DOM15-005, INV-DOM19-005 | CANDIDATE MAPPED — review semantik |
| CT-01 | SQLite lokal adalah sumber utama; baseline satu PC kasir, dua shift berurutan. | INV-DOM12-001, INV-DOM16-005 | CANDIDATE MAPPED — review semantik |
| CT-02 | Validasi topologi Admin dan Kru Stok sebelum desain bergantung perangkat; tidak mengasumsikan LAN/multi-PC. | INV-DOM01-005, INV-DOM07-006, INV-DOM19-005 | CANDIDATE MAPPED — review semantik |
| CT-03 | Target biaya layanan perangkat lunak Rp0 dalam batas kuota gratis. | INV-DOM17-009, INV-DOM20-011 | CANDIDATE MAPPED — review semantik |
| CT-04 | Monitoring awal read-only; persetujuan jarak jauh tidak termasuk scope awal. | INV-DOM01-011, INV-DOM17-006, INV-DOM17-012 | CANDIDATE MAPPED — review semantik |
| CT-05 | Go-live hanya setelah scope, AC, UAT, migrasi dan perangkat disetujui. | INV-DOM18-007, INV-DOM19-009, INV-DOM20-013 | CANDIDATE MAPPED — review semantik |

| POS ID historis | Deskripsi sumber | Requirement sumber | Inventory ID |
| --- | --- | --- | --- |
| POS-01.01 | Autentikasi lokal akun aktif offline | FR-044, NFR-01 | INV-DOM01-001, INV-DOM01-004, INV-DOM16-005, INV-DOM17-001 |
| POS-01.02 | Tolak kredensial salah/akun nonaktif | FR-044, NFR-03 | INV-DOM01-001, INV-DOM01-004, INV-DOM01-005, INV-DOM01-008, INV-DOM20-003 |
| POS-01.03 | Matriks backend dan ownership | FR-042, BR-18, NFR-03 | INV-DOM01-001, INV-DOM01-005, INV-DOM01-006, INV-DOM01-007, INV-DOM01-008, INV-DOM20-003 |
| POS-01.04 | Admin kelola akun dan audit | FR-044, FR-069 | INV-DOM01-001, INV-DOM01-004, INV-DOM01-008, INV-DOM20-002 |
| POS-02.01 | Master produk/kategori/supplier | FR-001, FR-013 | INV-DOM02-001, INV-DOM02-002, INV-DOM04-001, INV-DOM04-002 |
| POS-02.02 | Barcode satu produk aktif | FR-023, BR-02 | INV-DOM02-003, INV-DOM02-010, INV-DOM08-002 |
| POS-02.03 | Harga baru untuk transaksi berikutnya, audit | FR-010 | INV-DOM03-012 |
| POS-03.01 | Scan/cari manual | FR-023, FR-024 | INV-DOM02-010, INV-DOM08-002 |
| POS-03.02 | Checkout shift aktif pemilik dan keranjang valid | FR-025, FR-031 | INV-DOM08-006, INV-DOM08-007, INV-DOM12-001, INV-DOM12-005 |
| POS-03.03 | Periksa ulang harga, konfirmasi total baru | FR-010, FR-025, FR-033 | INV-DOM03-012, INV-DOM08-006, INV-DOM08-007, INV-DOM08-016 |
| POS-03.04 | Hanya metode pembayaran yang disahkan | FR-025, FR-026, FR-027, FR-028, BR-11, BR-12 | INV-DOM08-006, INV-DOM08-007, INV-DOM08-008, INV-DOM08-010, INV-DOM08-013, INV-DOM08-014 |
| POS-03.05 | Commit penjualan/item/pembayaran/mutasi atomik | NFR-02, FR-025 | INV-DOM05-002, INV-DOM06-001, INV-DOM08-006, INV-DOM08-007, INV-DOM08-015, INV-DOM16-005 |
| POS-03.06 | Validasi stok saat commit | FR-003, FR-019, FR-025, NFR-02 | INV-DOM02-004, INV-DOM05-002, INV-DOM06-001, INV-DOM06-002, INV-DOM08-006, INV-DOM08-007, INV-DOM08-015, INV-DOM16-005 |
| POS-03.07 | Batal draft tanpa mutasi | FR-025, FR-033 | INV-DOM08-006, INV-DOM08-007, INV-DOM08-016 |
| POS-03.08 | Lindungi transaksi final dari hapus/ubah langsung | FR-050, BR-19, NFR-02 | INV-DOM05-002, INV-DOM06-001, INV-DOM08-015, INV-DOM09-001, INV-DOM09-004, INV-DOM09-005, INV-DOM16-005 |
| POS-03.09 | QRIS merchant sukses dan nominal cocok | FR-026, BR-11 | INV-DOM08-008, INV-DOM08-010, INV-DOM08-014 |
| POS-04.01 | Idempotensi identitas checkout | FR-033, NFR-02 | INV-DOM05-002, INV-DOM06-001, INV-DOM08-015, INV-DOM08-016, INV-DOM16-005 |
| POS-04.02 | Pulihkan status checkout setelah restart | FR-033, NFR-01 | INV-DOM08-016, INV-DOM16-005, INV-DOM17-001 |
| POS-04.03 | Cetak hanya transaksi final; cetak ulang | FR-029, FR-030, FR-068 | INV-DOM08-018, INV-DOM15-002, INV-DOM15-003, INV-DOM15-006 |
| POS-05.01 | Buka shift eksplisit, satu aktif | FR-031, BR-13, CT-01 | INV-DOM12-001, INV-DOM12-003, INV-DOM12-005, INV-DOM16-005 |
| POS-05.02 | Persistensi shift | FR-031, BR-13 | INV-DOM12-001, INV-DOM12-003, INV-DOM12-005 |
| POS-06.01 | Ringkasan per metode, setoran/selisih sesuai SOP | FR-032, FR-041, FR-061, BR-17 | INV-DOM11-002, INV-DOM12-002, INV-DOM12-003, INV-DOM12-004 |
| POS-06.02 | Tutup shift eksplisit dan urut dengan checkout | FR-032, BR-13, NFR-02 | INV-DOM05-002, INV-DOM06-001, INV-DOM08-015, INV-DOM12-001, INV-DOM12-002, INV-DOM12-003, INV-DOM12-005, INV-DOM16-005 |
| POS-06.03 | Tutup gagal tetap aktif; retry hasil asli | FR-032, NFR-02 | INV-DOM05-002, INV-DOM06-001, INV-DOM08-015, INV-DOM12-002, INV-DOM12-003, INV-DOM16-005 |
| POS-07.01 | Penerimaan supplier/barang/jumlah/waktu/petugas | FR-014, BR-08 | INV-DOM05-002 |
| POS-07.02 | Penerimaan dan mutasi atomik | FR-014, FR-019, NFR-02 | INV-DOM05-002, INV-DOM06-001, INV-DOM06-002, INV-DOM08-015, INV-DOM16-005 |
| POS-07.03 | Koreksi ADMIN dengan ledger dan alasan | FR-022, BR-10, BR-18 | INV-DOM01-005, INV-DOM01-006, INV-DOM01-007, INV-DOM06-003, INV-DOM06-009 |
| POS-08.01 | Laporan tanggal/shift dan zona | FR-049 | INV-DOM13-002 |
| POS-08.02 | Saldo dan mutasi dengan sumber | FR-019, FR-022 | INV-DOM06-001, INV-DOM06-002, INV-DOM06-003 |
| POS-08.03 | Dashboard minimum admin | FR-045 | INV-DOM13-001 |
| POS-09.01 | Backup konsisten | NFR-06 | INV-DOM16-007, INV-DOM16-009 |
| POS-09.02 | Restore uji terpisah | NFR-06, DM-04 | INV-DOM16-007, INV-DOM16-009, INV-DOM18-006, INV-DOM18-007 |
| POS-10.01 | Installer di PC tujuan | NFR-07, DM-05 | INV-DOM15-001, INV-DOM15-002, INV-DOM15-005, INV-DOM16-011, INV-DOM19-001, INV-DOM19-005, INV-DOM20-008 |
| POS-10.02 | Update menjaga DB/config | NFR-07, DM-04 | INV-DOM16-009, INV-DOM16-011, INV-DOM18-006, INV-DOM18-007, INV-DOM19-001, INV-DOM19-005, INV-DOM20-008 |
| POS-10.03 | Migrasi dan cutover rekonsiliasi | DM-01, DM-02, DM-03, DM-04, CT-05 | INV-DOM16-009, INV-DOM18-001, INV-DOM18-002, INV-DOM18-003, INV-DOM18-004, INV-DOM18-005, INV-DOM18-006, INV-DOM18-007, INV-DOM19-009, INV-DOM20-013 |


## 20. Existing Feature Coverage Matrix

| Feature ID | Nama sumber | Inventory ID | Catatan |
| --- | --- | --- | --- |
| FEAT-DB-01 | Ringkasan penjualan per periode | INV-DOM13-001, INV-DOM13-002 | CANDIDATE MAPPED — target, bukan pemenuhan |
| FEAT-DB-02 | Jumlah dan rata-rata transaksi | INV-DOM13-001 | CANDIDATE MAPPED — target, bukan pemenuhan |
| FEAT-DB-03 | Laba kotor dan margin | INV-DOM13-001, INV-DOM13-015 | CANDIDATE MAPPED — target, bukan pemenuhan |
| FEAT-DB-04 | Notifikasi perubahan harga beli | INV-DOM03-012 | CANDIDATE MAPPED — target, bukan pemenuhan |
| FEAT-DB-05 | Peringatan stok minimum | INV-DOM06-004 | CANDIDATE MAPPED — target, bukan pemenuhan |
| FEAT-DB-06 | Peringatan kedaluwarsa | INV-DOM06-006 | CANDIDATE MAPPED — target, bukan pemenuhan |
| FEAT-DB-07 | Rincian dari kartu | INV-DOM13-012 | CANDIDATE MAPPED — target, bukan pemenuhan |
| FEAT-PD-01 | Daftar dan detail barang | INV-DOM02-001 | CANDIDATE MAPPED — target, bukan pemenuhan |
| FEAT-PD-02 | Pencarian nama dan barcode | INV-DOM02-003, INV-DOM02-010 | CANDIDATE MAPPED — target, bukan pemenuhan |
| FEAT-PD-03 | Kategori barang | INV-DOM02-002 | CANDIDATE MAPPED — target, bukan pemenuhan |
| FEAT-PD-04 | Satuan penjualan custom | INV-DOM02-004 | CANDIDATE MAPPED — target, bukan pemenuhan |
| FEAT-PD-05 | Harga per satuan | INV-DOM02-003, INV-DOM03-001 | CANDIDATE MAPPED — target, bukan pemenuhan |
| FEAT-PD-06 | Produk paket | INV-DOM02-006 | CANDIDATE MAPPED — target, bukan pemenuhan |
| FEAT-PD-07 | Varian penjualan | INV-DOM02-005 | CANDIDATE MAPPED — target, bukan pemenuhan |
| FEAT-PD-08 | Margin dan markup | INV-DOM03-009 | CANDIDATE MAPPED — target, bukan pemenuhan |
| FEAT-PD-09 | Perlakuan pajak | INV-DOM03-004 | CANDIDATE MAPPED — target, bukan pemenuhan |
| FEAT-PD-10 | Rekomendasi harga jual | INV-DOM03-011 | CANDIDATE MAPPED — target, bukan pemenuhan |
| FEAT-PD-11 | Persetujuan perubahan harga | INV-DOM03-012 | CANDIDATE MAPPED — target, bukan pemenuhan |
| FEAT-PD-12 | Diskon nominal dan persentase | INV-DOM03-005 | CANDIDATE MAPPED — target, bukan pemenuhan |
| FEAT-SP-01 | Master supplier | INV-DOM04-001 | CANDIDATE MAPPED — target, bukan pemenuhan |
| FEAT-SP-02 | Multi-supplier produk | INV-DOM04-002 | CANDIDATE MAPPED — target, bukan pemenuhan |
| FEAT-SP-03 | Riwayat harga beli | INV-DOM04-003 | CANDIDATE MAPPED — target, bukan pemenuhan |
| FEAT-SP-04 | Perbandingan penawaran supplier | INV-DOM04-003 | CANDIDATE MAPPED — target, bukan pemenuhan |
| FEAT-SP-05 | Penerimaan melalui barcode | INV-DOM05-002, INV-DOM15-001 | CANDIDATE MAPPED — target, bukan pemenuhan |
| FEAT-SP-06 | Kuantitas dan harga pembelian | INV-DOM05-002, INV-DOM05-004 | CANDIDATE MAPPED — target, bukan pemenuhan |
| FEAT-SP-07 | Batch dan kedaluwarsa | INV-DOM06-006 | CANDIDATE MAPPED — target, bukan pemenuhan |
| FEAT-SP-08 | Faktur pembelian | INV-DOM05-003 | CANDIDATE MAPPED — target, bukan pemenuhan |
| FEAT-SP-09 | Faktur pajak | INV-DOM05-003 | CANDIDATE MAPPED — target, bukan pemenuhan |
| FEAT-SP-10 | Lampiran faktur | INV-DOM05-003 | CANDIDATE MAPPED — target, bukan pemenuhan |
| FEAT-SP-11 | Riwayat penerimaan | INV-DOM05-009 | CANDIDATE MAPPED — target, bukan pemenuhan |
| FEAT-SP-12 | Persetujuan penerimaan | INV-DOM01-007, INV-DOM05-002 | CANDIDATE MAPPED — target, bukan pemenuhan |
| FEAT-IV-01 | Saldo persediaan | INV-DOM06-001 | CANDIDATE MAPPED — target, bukan pemenuhan |
| FEAT-IV-02 | Konversi satuan | INV-DOM02-004 | CANDIDATE MAPPED — target, bukan pemenuhan |
| FEAT-IV-03 | Stock opname | INV-DOM06-007, INV-DOM06-009 | CANDIDATE MAPPED — target, bukan pemenuhan |
| FEAT-IV-04 | Koreksi stok | INV-DOM06-003 | CANDIDATE MAPPED — target, bukan pemenuhan |
| FEAT-IV-05 | Mutasi masuk dan keluar | INV-DOM06-002 | CANDIDATE MAPPED — target, bukan pemenuhan |
| FEAT-IV-06 | Identitas petugas mutasi | INV-DOM06-002, INV-DOM06-003 | CANDIDATE MAPPED — target, bukan pemenuhan |
| FEAT-IV-07 | Alasan perubahan | INV-DOM06-003 | CANDIDATE MAPPED — target, bukan pemenuhan |
| FEAT-IV-08 | Pemantauan kedaluwarsa | INV-DOM06-006 | CANDIDATE MAPPED — target, bukan pemenuhan |
| FEAT-CS-01 | Checkout melalui barcode | INV-DOM08-002 | CANDIDATE MAPPED — target, bukan pemenuhan |
| FEAT-CS-02 | Pemilihan satuan dan varian | INV-DOM08-003 | CANDIDATE MAPPED — target, bukan pemenuhan |
| FEAT-CS-03 | Diskon per barang | INV-DOM03-005 | CANDIDATE MAPPED — target, bukan pemenuhan |
| FEAT-CS-04 | Tunai | INV-DOM08-007 | CANDIDATE MAPPED — target, bukan pemenuhan |
| FEAT-CS-05 | QRIS manual | INV-DOM08-008 | CANDIDATE MAPPED — target, bukan pemenuhan |
| FEAT-CS-06 | Pencatatan kartu melalui EDC | INV-DOM08-010 | CANDIDATE MAPPED — target, bukan pemenuhan |
| FEAT-CS-07 | Split payment tunai dan QRIS | INV-DOM08-013 | CANDIDATE MAPPED — target, bukan pemenuhan |
| FEAT-CS-08 | Kredit member | INV-DOM08-011, INV-DOM10-004 | CANDIDATE MAPPED — target, bukan pemenuhan |
| FEAT-CS-09 | Alokasi member | INV-DOM08-011, INV-DOM10-007 | CANDIDATE MAPPED — target, bukan pemenuhan |
| FEAT-CS-10 | Struk identitas SAM Mart | INV-DOM08-018, INV-DOM15-006 | CANDIDATE MAPPED — target, bukan pemenuhan |
| FEAT-CS-11 | Riwayat dan cetak ulang | INV-DOM08-018 | CANDIDATE MAPPED — target, bukan pemenuhan |
| FEAT-CS-12 | Pemulihan checkout | INV-DOM08-016 | CANDIDATE MAPPED — target, bukan pemenuhan |
| FEAT-CS-13 | Retur void refund | INV-DOM09-001, INV-DOM09-002, INV-DOM09-005 | CANDIDATE MAPPED — target, bukan pemenuhan |
| FEAT-MB-01 | Master member | INV-DOM10-001 | CANDIDATE MAPPED — target, bukan pemenuhan |
| FEAT-MB-02 | Identifikasi member | INV-DOM10-001 | CANDIDATE MAPPED — target, bukan pemenuhan |
| FEAT-MB-03 | Pengelompokan member | INV-DOM10-002 | CANDIDATE MAPPED — target, bukan pemenuhan |
| FEAT-MB-04 | Alokasi belanja bulanan | INV-DOM10-007 | CANDIDATE MAPPED — target, bukan pemenuhan |
| FEAT-MB-05 | Sisa alokasi | INV-DOM10-007 | CANDIDATE MAPPED — target, bukan pemenuhan |
| FEAT-MB-06 | Penambahan alokasi | INV-DOM10-007 | CANDIDATE MAPPED — target, bukan pemenuhan |
| FEAT-MB-07 | Piutang kredit | INV-DOM10-004 | CANDIDATE MAPPED — target, bukan pemenuhan |
| FEAT-MB-08 | Pelunasan dan cicilan | INV-DOM10-005 | CANDIDATE MAPPED — target, bukan pemenuhan |
| FEAT-MB-09 | Riwayat transaksi member | INV-DOM10-006 | CANDIDATE MAPPED — target, bukan pemenuhan |
| FEAT-MB-10 | Batas kredit dan jatuh tempo | INV-DOM10-003, INV-DOM11-004 | CANDIDATE MAPPED — target, bukan pemenuhan |
| FEAT-MB-11 | Rekap tagihan | INV-DOM10-006, INV-DOM13-007 | CANDIDATE MAPPED — target, bukan pemenuhan |
| FEAT-MB-12 | Potongan gaji | INV-DOM10-005 | CANDIDATE MAPPED — target, bukan pemenuhan |
| FEAT-FN-01 | Kas masuk dan keluar | INV-DOM11-001 | CANDIDATE MAPPED — target, bukan pemenuhan |
| FEAT-FN-02 | Pembayaran supplier dari kas | INV-DOM11-002 | CANDIDATE MAPPED — target, bukan pemenuhan |
| FEAT-FN-03 | Persetujuan pengeluaran | INV-DOM01-007, INV-DOM11-001 | CANDIDATE MAPPED — target, bukan pemenuhan |
| FEAT-FN-04 | Hubungan pembayaran dan faktur | INV-DOM11-002, INV-DOM11-005 | CANDIDATE MAPPED — target, bukan pemenuhan |
| FEAT-FN-05 | Modal awal shift | INV-DOM12-001 | CANDIDATE MAPPED — target, bukan pemenuhan |
| FEAT-FN-06 | Rekap metode pembayaran | INV-DOM11-006, INV-DOM12-002 | CANDIDATE MAPPED — target, bukan pemenuhan |
| FEAT-FN-07 | Selisih kas | INV-DOM12-002, INV-DOM12-003 | CANDIDATE MAPPED — target, bukan pemenuhan |
| FEAT-FN-08 | Setoran akhir shift | INV-DOM12-002, INV-DOM12-003 | CANDIDATE MAPPED — target, bukan pemenuhan |
| FEAT-FN-09 | Struk tutup shift | INV-DOM12-004 | CANDIDATE MAPPED — target, bukan pemenuhan |
| FEAT-RP-01 | Laporan penjualan | INV-DOM13-002 | CANDIDATE MAPPED — target, bukan pemenuhan |
| FEAT-RP-02 | Keuntungan dan margin | INV-DOM13-015 | CANDIDATE MAPPED — target, bukan pemenuhan |
| FEAT-RP-03 | Pembelian per supplier | INV-DOM13-004 | CANDIDATE MAPPED — target, bukan pemenuhan |
| FEAT-RP-04 | Persediaan dan mutasi | INV-DOM06-002, INV-DOM13-011 | CANDIDATE MAPPED — target, bukan pemenuhan |
| FEAT-RP-05 | Produk terlaris | INV-DOM13-003 | CANDIDATE MAPPED — target, bukan pemenuhan |
| FEAT-RP-06 | Laporan membership | INV-DOM10-006, INV-DOM13-017 | CANDIDATE MAPPED — target, bukan pemenuhan |
| FEAT-RP-07 | Piutang dan pelunasan | INV-DOM13-007 | CANDIDATE MAPPED — target, bukan pemenuhan |
| FEAT-RP-08 | Keuangan operasional | INV-DOM13-016 | CANDIDATE MAPPED — target, bukan pemenuhan |
| FEAT-RP-09 | Setoran kasir | INV-DOM13-008 | CANDIDATE MAPPED — target, bukan pemenuhan |
| FEAT-RP-10 | Ekspor Excel lokal | INV-DOM17-003 | CANDIDATE MAPPED — target, bukan pemenuhan |
| FEAT-RP-11 | Sinkronisasi Google Sheets | INV-DOM17-001, INV-DOM17-002 | CANDIDATE MAPPED — target, bukan pemenuhan |
| FEAT-SE-01 | Akun dan hak akses | INV-DOM01-004, INV-DOM01-005 | CANDIDATE MAPPED — target, bukan pemenuhan |
| FEAT-SE-02 | Identitas toko | INV-DOM15-006 | CANDIDATE MAPPED — target, bukan pemenuhan |
| FEAT-SE-03 | Logo dan tagline struk | INV-DOM15-006 | CANDIDATE MAPPED — target, bukan pemenuhan |
| FEAT-SE-04 | Konfigurasi printer | INV-DOM15-002 | CANDIDATE MAPPED — target, bukan pemenuhan |
| FEAT-SE-05 | Integrasi online | INV-DOM17-002, INV-DOM17-006 | CANDIDATE MAPPED — target, bukan pemenuhan |
| FEAT-SE-06 | Audit aktivitas | INV-DOM01-008, INV-DOM20-002 | CANDIDATE MAPPED — target, bukan pemenuhan |
| FEAT-SE-07 | Backup lokal | INV-DOM16-007 | CANDIDATE MAPPED — target, bukan pemenuhan |
| FEAT-SE-08 | Restore | INV-DOM16-009, INV-DOM16-010 | CANDIDATE MAPPED — target, bukan pemenuhan |
| FEAT-SE-09 | Isolasi sandbox | INV-DOM18-008 | CANDIDATE MAPPED — target, bukan pemenuhan |
| FEAT-SE-10 | Login dan ganti sandi | INV-DOM01-001, INV-DOM01-002 | CANDIDATE MAPPED — target, bukan pemenuhan |
| FEAT-ON-01 | Dashboard Manajer | INV-DOM01-011, INV-DOM17-004 | CANDIDATE MAPPED — target, bukan pemenuhan |
| FEAT-ON-02 | Executive dashboard Owner | INV-DOM01-011, INV-DOM17-004 | CANDIDATE MAPPED — target, bukan pemenuhan |
| FEAT-ON-03 | Grafik dan persentase performa | INV-DOM17-004 | CANDIDATE MAPPED — target, bukan pemenuhan |
| FEAT-ON-04 | Perbandingan antarperiode | INV-DOM17-004 | CANDIDATE MAPPED — target, bukan pemenuhan |
| FEAT-ON-05 | Target penjualan | INV-DOM17-004 | CANDIDATE MAPPED — target, bukan pemenuhan |
| FEAT-ON-06 | Waktu sinkronisasi terakhir | INV-DOM17-005 | CANDIDATE MAPPED — target, bukan pemenuhan |
| FEAT-ON-07 | Telegram Bot | INV-DOM17-008 | CANDIDATE MAPPED — target, bukan pemenuhan |
| FEAT-ON-08 | Backup terenkripsi Google Drive | INV-DOM16-008 | CANDIDATE MAPPED — target, bukan pemenuhan |
| FEAT-ON-09 | Custom dashboard Apps Script | INV-DOM17-011 | CANDIDATE MAPPED — target, bukan pemenuhan |

Gap register historis: tidak mengganti severity, status bukti, atau hasil audit lama; A-03 harus memeriksa ulang kode. Crosswalk 107 GAP termasuk lintas fitur.

| Gap ID | Feature / cakupan sumber | Status historis | Inventory ID |
| --- | --- | --- | --- |
| GAP-001 | FEAT-DB-01 | PARTIAL | INV-DOM13-001, INV-DOM13-002 |
| GAP-002 | FEAT-DB-02 | PARTIAL | INV-DOM13-001 |
| GAP-003 | FEAT-DB-03 | UNVERIFIED | INV-DOM13-001, INV-DOM13-015 |
| GAP-004 | FEAT-DB-04 | UNVERIFIED | INV-DOM03-012 |
| GAP-005 | FEAT-DB-05 | PARTIAL | INV-DOM06-004 |
| GAP-006 | FEAT-DB-06 | UNVERIFIED | INV-DOM06-006 |
| GAP-007 | FEAT-DB-07 | UNVERIFIED | INV-DOM13-012 |
| GAP-008 | FEAT-PD-01 | IMPLEMENTED | INV-DOM02-001 |
| GAP-009 | FEAT-PD-02 | IMPLEMENTED | INV-DOM02-003, INV-DOM02-010 |
| GAP-010 | FEAT-PD-03 | IMPLEMENTED | INV-DOM02-002 |
| GAP-011 | FEAT-PD-04 | UNVERIFIED | INV-DOM02-004 |
| GAP-012 | FEAT-PD-05 | UNVERIFIED | INV-DOM02-003, INV-DOM03-001 |
| GAP-013 | FEAT-PD-06 | UNVERIFIED | INV-DOM02-006 |
| GAP-014 | FEAT-PD-07 | UNVERIFIED | INV-DOM02-005 |
| GAP-015 | FEAT-PD-08 | UNVERIFIED | INV-DOM03-009 |
| GAP-016 | FEAT-PD-09 | UNVERIFIED | INV-DOM03-004 |
| GAP-017 | FEAT-PD-10 | UNVERIFIED | INV-DOM03-011 |
| GAP-018 | FEAT-PD-11 | UNVERIFIED | INV-DOM03-012 |
| GAP-019 | FEAT-PD-12 | UNVERIFIED | INV-DOM03-005 |
| GAP-020 | FEAT-SP-01 | IMPLEMENTED | INV-DOM04-001 |
| GAP-021 | FEAT-SP-02 | IMPLEMENTED | INV-DOM04-002 |
| GAP-022 | FEAT-SP-03 | UNVERIFIED | INV-DOM04-003 |
| GAP-023 | FEAT-SP-04 | UNVERIFIED | INV-DOM04-003 |
| GAP-024 | FEAT-SP-05 | UNVERIFIED | INV-DOM05-002, INV-DOM15-001 |
| GAP-025 | FEAT-SP-06 | PARTIAL | INV-DOM05-002, INV-DOM05-004 |
| GAP-026 | FEAT-SP-07 | UNVERIFIED | INV-DOM06-006 |
| GAP-027 | FEAT-SP-08 | UNVERIFIED | INV-DOM05-003 |
| GAP-028 | FEAT-SP-09 | UNVERIFIED | INV-DOM05-003 |
| GAP-029 | FEAT-SP-10 | UNVERIFIED | INV-DOM05-003 |
| GAP-030 | FEAT-SP-11 | PARTIAL | INV-DOM05-009 |
| GAP-031 | FEAT-SP-12 | UNVERIFIED | INV-DOM01-007, INV-DOM05-002 |
| GAP-032 | FEAT-IV-01 | PARTIAL | INV-DOM06-001 |
| GAP-033 | FEAT-IV-02 | UNVERIFIED | INV-DOM02-004 |
| GAP-034 | FEAT-IV-03 | UNVERIFIED | INV-DOM06-007, INV-DOM06-009 |
| GAP-035 | FEAT-IV-04 | IMPLEMENTED | INV-DOM06-003 |
| GAP-036 | FEAT-IV-05 | PARTIAL | INV-DOM06-002 |
| GAP-037 | FEAT-IV-06 | PARTIAL | INV-DOM06-002, INV-DOM06-003 |
| GAP-038 | FEAT-IV-07 | PARTIAL | INV-DOM06-003 |
| GAP-039 | FEAT-IV-08 | UNVERIFIED | INV-DOM06-006 |
| GAP-040 | FEAT-CS-01 | IMPLEMENTED | INV-DOM08-002 |
| GAP-041 | FEAT-CS-02 | UNVERIFIED | INV-DOM08-003 |
| GAP-042 | FEAT-CS-03 | UNVERIFIED | INV-DOM03-005 |
| GAP-043 | FEAT-CS-04 | IMPLEMENTED | INV-DOM08-007 |
| GAP-044 | FEAT-CS-05 | IMPLEMENTED | INV-DOM08-008 |
| GAP-045 | FEAT-CS-06 | UNVERIFIED | INV-DOM08-010 |
| GAP-046 | FEAT-CS-07 | UNVERIFIED | INV-DOM08-013 |
| GAP-047 | FEAT-CS-08 | UNVERIFIED | INV-DOM08-011, INV-DOM10-004 |
| GAP-048 | FEAT-CS-09 | UNVERIFIED | INV-DOM08-011, INV-DOM10-007 |
| GAP-049 | FEAT-CS-10 | UNVERIFIED | INV-DOM08-018, INV-DOM15-006 |
| GAP-050 | FEAT-CS-11 | PARTIAL | INV-DOM08-018 |
| GAP-051 | FEAT-CS-12 | IMPLEMENTED | INV-DOM08-016 |
| GAP-052 | FEAT-CS-13 | DEFERRED | INV-DOM09-001, INV-DOM09-002, INV-DOM09-005 |
| GAP-053 | FEAT-MB-01 | UNVERIFIED | INV-DOM10-001 |
| GAP-054 | FEAT-MB-02 | UNVERIFIED | INV-DOM10-001 |
| GAP-055 | FEAT-MB-03 | UNVERIFIED | INV-DOM10-002 |
| GAP-056 | FEAT-MB-04 | UNVERIFIED | INV-DOM10-007 |
| GAP-057 | FEAT-MB-05 | UNVERIFIED | INV-DOM10-007 |
| GAP-058 | FEAT-MB-06 | UNVERIFIED | INV-DOM10-007 |
| GAP-059 | FEAT-MB-07 | UNVERIFIED | INV-DOM10-004 |
| GAP-060 | FEAT-MB-08 | UNVERIFIED | INV-DOM10-005 |
| GAP-061 | FEAT-MB-09 | UNVERIFIED | INV-DOM10-006 |
| GAP-062 | FEAT-MB-10 | UNVERIFIED | INV-DOM10-003, INV-DOM11-004 |
| GAP-063 | FEAT-MB-11 | UNVERIFIED | INV-DOM10-006, INV-DOM13-007 |
| GAP-064 | FEAT-MB-12 | UNVERIFIED | INV-DOM10-005 |
| GAP-065 | FEAT-FN-01 | UNVERIFIED | INV-DOM11-001 |
| GAP-066 | FEAT-FN-02 | UNVERIFIED | INV-DOM11-002 |
| GAP-067 | FEAT-FN-03 | UNVERIFIED | INV-DOM01-007, INV-DOM11-001 |
| GAP-068 | FEAT-FN-04 | UNVERIFIED | INV-DOM11-002, INV-DOM11-005 |
| GAP-069 | FEAT-FN-05 | PARTIAL | INV-DOM12-001 |
| GAP-070 | FEAT-FN-06 | PARTIAL | INV-DOM11-006, INV-DOM12-002 |
| GAP-071 | FEAT-FN-07 | PARTIAL | INV-DOM12-002, INV-DOM12-003 |
| GAP-072 | FEAT-FN-08 | PARTIAL | INV-DOM12-002, INV-DOM12-003 |
| GAP-073 | FEAT-FN-09 | UNVERIFIED | INV-DOM12-004 |
| GAP-074 | FEAT-RP-01 | IMPLEMENTED | INV-DOM13-002 |
| GAP-075 | FEAT-RP-02 | UNVERIFIED | INV-DOM13-015 |
| GAP-076 | FEAT-RP-03 | UNVERIFIED | INV-DOM13-004 |
| GAP-077 | FEAT-RP-04 | IMPLEMENTED | INV-DOM06-002, INV-DOM13-011 |
| GAP-078 | FEAT-RP-05 | UNVERIFIED | INV-DOM13-003 |
| GAP-079 | FEAT-RP-06 | UNVERIFIED | INV-DOM10-006, INV-DOM13-017 |
| GAP-080 | FEAT-RP-07 | UNVERIFIED | INV-DOM13-007 |
| GAP-081 | FEAT-RP-08 | UNVERIFIED | INV-DOM13-016 |
| GAP-082 | FEAT-RP-09 | PARTIAL | INV-DOM13-008 |
| GAP-083 | FEAT-RP-10 | DEFECT | INV-DOM17-003 |
| GAP-084 | FEAT-RP-11 | PARTIAL | INV-DOM17-001, INV-DOM17-002 |
| GAP-085 | FEAT-SE-01 | CONFLICT | INV-DOM01-004, INV-DOM01-005 |
| GAP-086 | FEAT-SE-02 | UNVERIFIED | INV-DOM15-006 |
| GAP-087 | FEAT-SE-03 | UNVERIFIED | INV-DOM15-006 |
| GAP-088 | FEAT-SE-04 | UNVERIFIED | INV-DOM15-002 |
| GAP-089 | FEAT-SE-05 | PARTIAL | INV-DOM17-002, INV-DOM17-006 |
| GAP-090 | FEAT-SE-06 | IMPLEMENTED | INV-DOM01-008, INV-DOM20-002 |
| GAP-091 | FEAT-SE-07 | PARTIAL | INV-DOM16-007 |
| GAP-092 | FEAT-SE-08 | PARTIAL | INV-DOM16-009, INV-DOM16-010 |
| GAP-093 | FEAT-SE-09 | IMPLEMENTED | INV-DOM18-008 |
| GAP-094 | FEAT-SE-10 | IMPLEMENTED | INV-DOM01-001, INV-DOM01-002 |
| GAP-095 | FEAT-ON-01 | UNVERIFIED | INV-DOM01-011, INV-DOM17-004 |
| GAP-096 | FEAT-ON-02 | UNVERIFIED | INV-DOM01-011, INV-DOM17-004 |
| GAP-097 | FEAT-ON-03 | UNVERIFIED | INV-DOM17-004 |
| GAP-098 | FEAT-ON-04 | UNVERIFIED | INV-DOM17-004 |
| GAP-099 | FEAT-ON-05 | UNVERIFIED | INV-DOM17-004 |
| GAP-100 | FEAT-ON-06 | UNVERIFIED | INV-DOM17-005 |
| GAP-101 | FEAT-ON-07 | DEFERRED | INV-DOM17-008 |
| GAP-102 | FEAT-ON-08 | DEFERRED | INV-DOM16-008 |
| GAP-103 | FEAT-ON-09 | DEFERRED | INV-DOM17-011 |
| GAP-104 | Migrasi Ritelteam; runner migrasi internal ada E33 E38, ekspor lama belum diperiksa | UNVERIFIED; saldo awal salah; Critical | INV-DOM18-001, INV-DOM18-002, INV-DOM18-003, INV-DOM18-006, INV-DOM18-007 |
| GAP-105 | Perangkat/topologi target; E16 E29 hanya kode/packaging | UNVERIFIED; operasi inti terganggu; Critical | INV-DOM07-006, INV-DOM15-001, INV-DOM15-002, INV-DOM15-005, INV-DOM19-005 |
| GAP-106 | Restore end-to-end; E27 E44 belum membuktikan config/queue recovery | PARTIAL; kehilangan data/duplikasi; Critical | INV-DOM16-009, INV-DOM16-010, INV-DOM17-001 |
| GAP-107 | GO/NO-GO; PR59 hanya DEMO | UNVERIFIED; cutover prematur; Critical | INV-DOM19-009, INV-DOM20-013 |


## 21. Observation and Field Notes Coverage Matrix

F/NOT → capability adalah implikasi target, bukan relasi verifikasi visual. Status A-01 tetap. OBS → capability diwarisi melalui F; tidak membuat pasangan foto baru. F58 eksternal. F55 dan F69 tidak memiliki bukti persis. NOT-001/030/039 perlu klarifikasi. 114 ID OBS dipertahankan, enam MAPPING PENDING tanpa pasangan F; tidak menyimpulkan jumlah foto unik.

| F ID | Temuan sumber | OBS terkait (kandidat A-01) | Inventory ID | Disposisi |
| --- | --- | --- | --- | --- |
| F01 | Kartu stok dan histori mutasi | OBS2-004, OBS2-005, OBS2-006 | INV-DOM06-002 | CANDIDATE MAPPED; PENDING VALIDATION |
| F02 | Pembelian tempo | OBS2-001, OBS2-007, OBS2-008, OBS2-089 | INV-DOM05-006, INV-DOM11-003 | CANDIDATE MAPPED; PENDING VALIDATION |
| F03 | Multi-satuan | OBS2-008, OBS2-082 | INV-DOM02-004 | CANDIDATE MAPPED; PENDING VALIDATION |
| F04 | Pajak dan diskon pembelian | OBS2-001, OBS2-008 | INV-DOM03-006, INV-DOM05-004 | CANDIDATE MAPPED; PENDING VALIDATION |
| F05 | Kode departemen | OBS2-009 | INV-DOM02-002 | CANDIDATE MAPPED; PENDING VALIDATION |
| F06 | Mutasi antar-outlet | OBS2-005, OBS2-096 | INV-DOM07-002 | CANDIDATE MAPPED; PENDING VALIDATION |
| F07 | Konsinyasi | OBS2-007, OBS2-097 | INV-DOM05-007, INV-DOM11-008 | CANDIDATE MAPPED; PENDING VALIDATION |
| F08 | Master produk komprehensif | OBS1-004, OBS2-011, OBS2-012 | INV-DOM02-001, INV-DOM02-002, INV-DOM02-004 | CANDIDATE MAPPED; PENDING VALIDATION |
| F09 | Harga dasar, pajak dan open price | OBS2-013, OBS2-022 | INV-DOM03-001, INV-DOM03-004, INV-DOM03-008 | CANDIDATE MAPPED; PENDING VALIDATION |
| F10 | Harga grosir, kelompok harga dan varian | OBS2-024 | INV-DOM02-005, INV-DOM03-002, INV-DOM03-003 | CANDIDATE MAPPED; PENDING VALIDATION |
| F11 | Daftar produk dengan informasi analitis | OBS2-012 | INV-DOM02-001, INV-DOM13-003 | CANDIDATE MAPPED; PENDING VALIDATION |
| F12 | Aktivitas produk | OBS1-006, OBS2-014 | INV-DOM13-009 | CANDIDATE MAPPED; PENDING VALIDATION |
| F13 | Histori produk baru dan penggantian | OBS1-007, OBS2-016 | INV-DOM02-011, INV-DOM13-009 | CANDIDATE MAPPED; PENDING VALIDATION |
| F14 | Penilaian persediaan | OBS2-017 | INV-DOM06-010 | CANDIDATE MAPPED; PENDING VALIDATION |
| F15 | Audit perubahan harga | OBS1-008, OBS2-018, OBS2-094 | INV-DOM03-012, INV-DOM13-009 | CANDIDATE MAPPED; PENDING VALIDATION |
| F16 | Pemilihan produk | OBS2-019, OBS2-020 | INV-DOM02-010, INV-DOM08-002 | CANDIDATE MAPPED; PENDING VALIDATION |
| F17 | Master supplier dan principal | OBS2-021, OBS2-029, OBS2-032 | INV-DOM04-001 | CANDIDATE MAPPED; PENDING VALIDATION |
| F18 | Indikasi perbedaan markup dan margin | OBS2-013, OBS2-022 | INV-DOM03-009 | CANDIDATE MAPPED; PENDING VALIDATION |
| F19 | Struktur paket produk | OBS2-023 | INV-DOM02-006 | CANDIDATE MAPPED; PENDING VALIDATION |
| F20 | Konfigurasi grosir | OBS2-024 | INV-DOM03-002 | CANDIDATE MAPPED; PENDING VALIDATION |
| F21 | Master departemen | OBS2-025, OBS2-026 | INV-DOM02-002 | CANDIDATE MAPPED; PENDING VALIDATION |
| F22 | Master jasa dan diskon | OBS2-027 | INV-DOM02-007, INV-DOM02-008 | CANDIDATE MAPPED; PENDING VALIDATION |
| F23 | Kebijakan stok kosong dan harga di bawah HPP | OBS2-028 | INV-DOM03-013, INV-DOM06-005 | CANDIDATE MAPPED; PENDING VALIDATION |
| F24 | Promo berdasarkan periode | OBS2-030 | INV-DOM03-007 | CANDIDATE MAPPED; PENDING VALIDATION |
| F25 | Cetak label harga | OBS2-031, OBS2-039 | INV-DOM02-012 | CANDIDATE MAPPED; PENDING VALIDATION |
| F26 | Konversi kemasan dan harga grosir | OBS2-024, OBS2-039, OBS2-082 | INV-DOM02-004, INV-DOM03-002 | CANDIDATE MAPPED; PENDING VALIDATION |
| F27 | Cetak barcode stiker | OBS2-031, OBS2-040 | INV-DOM02-012 | CANDIDATE MAPPED; PENDING VALIDATION |
| F28 | Identitas supplier berbentuk teks | OBS2-021 | INV-DOM04-001 | CANDIDATE MAPPED; PENDING VALIDATION |
| F29 | Kelompok member | OBS2-033, OBS2-035 | INV-DOM10-002 | CANDIDATE MAPPED; PENDING VALIDATION |
| F30 | Harga khusus kelompok member | OBS2-034 | INV-DOM03-003 | CANDIDATE MAPPED; PENDING VALIDATION |
| F31 | Kualitas dan privasi data member | OBS1-015, OBS2-035, OBS2-036 | INV-DOM01-005, INV-DOM10-001 | CANDIDATE MAPPED; PENDING VALIDATION |
| F32 | Card sebagai kategori pembayaran nontunai | OBS2-037, OBS2-038, OBS2-069 | INV-DOM08-012 | CANDIDATE MAPPED; PENDING VALIDATION |
| F33 | Master metode pembayaran card | OBS2-037, OBS2-038 | INV-DOM08-012 | CANDIDATE MAPPED; PENDING VALIDATION |
| F34 | Penggantian password | OBS2-041 | INV-DOM01-002 | CANDIDATE MAPPED; PENDING VALIDATION |
| F35 | Izin menu per pengguna | OBS2-042, OBS2-044 | INV-DOM01-005 | CANDIDATE MAPPED; PENDING VALIDATION |
| F36 | Pengelolaan akun | OBS2-043, OBS2-045 | INV-DOM01-002, INV-DOM01-004 | CANDIDATE MAPPED; PENDING VALIDATION |
| F37 | Struktur navigasi aplikasi | OBS2-047 | INV-DOM01-005, INV-DOM15-010 | CANDIDATE MAPPED; PENDING VALIDATION |
| F38 | Konfigurasi printer dan isi struk | OBS2-048 | INV-DOM15-002, INV-DOM15-006 | CANDIDATE MAPPED; PENDING VALIDATION |
| F39 | Enam fungsi stock opname dan recovery | OBS1-009, OBS1-010, OBS2-049 | INV-DOM06-007, INV-DOM06-008, INV-DOM06-009, INV-DOM06-011 | CANDIDATE MAPPED; PENDING VALIDATION |
| F40 | Pembatalan pengiriman mutasi | OBS2-050 | INV-DOM07-003 | CANDIDATE MAPPED; PENDING VALIDATION |
| F41 | Laporan pembelian harian | OBS2-046 | INV-DOM13-004 | CANDIDATE MAPPED; PENDING VALIDATION |
| F42 | Pareto | OBS1-001, OBS2-059 | INV-DOM14-001 | CANDIDATE MAPPED; PENDING VALIDATION |
| F43 | Last Pareto dan rekomendasi pembelian | OBS2-051 | INV-DOM14-002, INV-DOM14-004 | CANDIDATE MAPPED; PENDING VALIDATION |
| F44 | Reset stok berdasarkan departemen dan periode | OBS2-052 | INV-DOM06-008 | CANDIDATE MAPPED; PENDING VALIDATION |
| F45 | Pemisahan petugas opname | OBS2-053 | INV-DOM06-007 | CANDIDATE MAPPED; PENDING VALIDATION |
| F46 | Penilaian selisih opname | OBS1-010, OBS2-054 | INV-DOM06-009, INV-DOM13-010 | CANDIDATE MAPPED; PENDING VALIDATION |
| F47 | Copy master data antar-outlet | OBS2-055 | INV-DOM07-005 | CANDIDATE MAPPED; PENDING VALIDATION |
| F48 | Revisi stok terpisah | OBS2-056 | INV-DOM06-003 | CANDIDATE MAPPED; PENDING VALIDATION |
| F49 | Recovery transaksi | OBS2-057 | INV-DOM08-016, INV-DOM16-002, INV-DOM16-010 | CANDIDATE MAPPED; PENDING VALIDATION |
| F50 | Recovery departemen | OBS2-058 | INV-DOM06-011 | CANDIDATE MAPPED; PENDING VALIDATION |
| F51 | Laporan penjualan bulanan | OBS1-005, OBS2-060 | INV-DOM13-002, INV-DOM13-015 | CANDIDATE MAPPED; PENDING VALIDATION |
| F52 | Konfirmasi shift | OBS2-061, OBS2-070 | INV-DOM12-001 | CANDIDATE MAPPED; PENDING VALIDATION |
| F53 | Struktur checkout dan identitas perangkat | OBS2-066, OBS2-068 | INV-DOM08-001 | CANDIDATE MAPPED; PENDING VALIDATION |
| F54 | Histori barang yang dibeli member | OBS2-062 | INV-DOM10-006 | CANDIDATE MAPPED; PENDING VALIDATION |
| F55 | Diskon dan nilai transaksi member | MAPPING PENDING | INV-DOM03-003, INV-DOM03-005, INV-DOM10-006 | Bukti persis MAPPING PENDING; hanya implikasi target. |
| F56 | Penjualan berdasarkan kelompok | OBS2-064, OBS2-067 | INV-DOM10-006 | CANDIDATE MAPPED; PENDING VALIDATION |
| F57 | Rekonsiliasi piutang | OBS1-002, OBS2-065 | INV-DOM10-004, INV-DOM13-007 | CANDIDATE MAPPED; PENDING VALIDATION |
| F58 | Referensi eksternal Pareto | OBS2-063 | INV-DOM14-001 | Referensi konseptual eksternal; bukan bukti RitelTeam. |
| F59 | Bukti kategori pembayaran transfer | OBS2-037, OBS2-069 | INV-DOM08-009, INV-DOM08-012 | CANDIDATE MAPPED; PENDING VALIDATION |
| F60 | Lookup produk | OBS2-020, OBS2-071 | INV-DOM02-010, INV-DOM08-002 | CANDIDATE MAPPED; PENDING VALIDATION |
| F61 | Pencarian produk berdasarkan nama | OBS2-072 | INV-DOM08-002, INV-DOM19-001 | CANDIDATE MAPPED; PENDING VALIDATION |
| F62 | Perubahan kuantitas | OBS2-073 | INV-DOM08-004, INV-DOM08-006 | CANDIDATE MAPPED; PENDING VALIDATION |
| F63 | Informasi piutang pada kasir | OBS2-074 | INV-DOM08-005, INV-DOM10-004 | CANDIDATE MAPPED; PENDING VALIDATION |
| F64 | Pembayaran piutang member | OBS2-078 | INV-DOM10-005 | CANDIDATE MAPPED; PENDING VALIDATION |
| F65 | Retur penjualan terpisah | OBS2-075, OBS2-076 | INV-DOM09-001, INV-DOM09-002 | CANDIDATE MAPPED; PENDING VALIDATION |
| F66 | Referensi transaksi asli pada retur | OBS2-076 | INV-DOM09-001 | CANDIDATE MAPPED; PENDING VALIDATION |
| F67 | Setoran dengan arus kas negatif | OBS1-003, OBS2-077 | INV-DOM09-004, INV-DOM12-002 | CANDIDATE MAPPED; PENDING VALIDATION |
| F68 | Identitas perangkat, bukan bukti jumlah PC | OBS2-084 | INV-DOM13-002, INV-DOM19-005 | Identitas perangkat tidak membuktikan topologi; verifikasi fisik. |
| F69 | Transaksi kredit member dalam jumlah besar | MAPPING PENDING | INV-DOM10-003 | Bukti persis MAPPING PENDING; limit tidak disimpulkan. |
| F70 | Pratinjau cetak faktur | OBS2-080 | INV-DOM05-005 | CANDIDATE MAPPED; PENDING VALIDATION |
| F71 | Purchase order | OBS2-081 | INV-DOM05-001 | CANDIDATE MAPPED; PENDING VALIDATION |
| F72 | Konversi satuan produk | OBS2-082 | INV-DOM02-004 | CANDIDATE MAPPED; PENDING VALIDATION |
| F73 | Drill-down transaksi kredit | OBS2-083 | INV-DOM10-006, INV-DOM13-007 | CANDIDATE MAPPED; PENDING VALIDATION |
| F74 | Laporan penjualan harian | OBS2-084 | INV-DOM13-002 | CANDIDATE MAPPED; PENDING VALIDATION |
| F75 | Jumlah pembayaran tunai dan kembalian | OBS2-085 | INV-DOM08-007 | CANDIDATE MAPPED; PENDING VALIDATION |
| F76 | Rekonsiliasi setoran kasir | OBS1-003, OBS2-077, OBS2-086 | INV-DOM12-002 | CANDIDATE MAPPED; PENDING VALIDATION |
| F77 | Halaman utama dan autentikasi | OBS2-087 | INV-DOM01-001 | CANDIDATE MAPPED; PENDING VALIDATION |
| F78 | Laporan pembelian per supplier | OBS2-002, OBS2-003, OBS2-088 | INV-DOM13-004 | CANDIDATE MAPPED; PENDING VALIDATION |
| F79 | Laporan pembelian tempo | OBS1-011, OBS2-007, OBS2-089, OBS2-099 | INV-DOM11-003, INV-DOM13-005 | CANDIDATE MAPPED; PENDING VALIDATION |
| F80 | Anomali nilai NaN | OBS2-089, OBS2-099 | INV-DOM13-005, INV-DOM13-014 | Indikasi NaN; penyebab tidak diketahui. |
| F81 | Diskon seluruh baris barang | OBS2-090 | INV-DOM03-005 | CANDIDATE MAPPED; PENDING VALIDATION |
| F82 | Presisi harga satuan | OBS2-091 | INV-DOM05-004 | CANDIDATE MAPPED; PENDING VALIDATION |
| F83 | Retur pembelian berdasarkan faktur | OBS2-092, OBS2-093, OBS2-098 | INV-DOM09-003 | CANDIDATE MAPPED; PENDING VALIDATION |
| F84 | Konfirmasi perubahan harga | OBS2-094 | INV-DOM03-012 | CANDIDATE MAPPED; PENDING VALIDATION |
| F85 | Mutasi antar-outlet | OBS2-095, OBS2-096 | INV-DOM07-002, INV-DOM07-004 | CANDIDATE MAPPED; PENDING VALIDATION |
| F86 | Konsinyasi pada laporan pembelian | OBS1-011, OBS2-007, OBS2-097 | INV-DOM05-007, INV-DOM13-005 | CANDIDATE MAPPED; PENDING VALIDATION |

| NOT ID | Catatan sumber | Inventory ID | Disposisi |
| --- | --- | --- | --- |
| NOT-001 | Informasi jumlah faktur dan kaitannya dengan nilai barang atau pengembalian barang; interpretasi perlu dikonfirmasi. | INV-DOM05-003, INV-DOM05-004, INV-DOM09-003 | Makna jumlah faktur belum jelas; pemetaan kandidat, konfirmasi pengelola. |
| NOT-002 | Pemilihan kuantitas berdasarkan kemasan seperti dus dan renteng. | INV-DOM02-004 | REPORTED; pemetaan kandidat, SOP pending |
| NOT-003 | Pemilihan member sebelum memasukkan barang. | INV-DOM08-005 | REPORTED; pemetaan kandidat, SOP pending |
| NOT-004 | Informasi nama, kelompok dan utang member. | INV-DOM10-001, INV-DOM10-002, INV-DOM10-004 | REPORTED; pemetaan kandidat, SOP pending |
| NOT-005 | Perubahan kuantitas barang pada keranjang. | INV-DOM08-004 | REPORTED; pemetaan kandidat, SOP pending |
| NOT-006 | Retur penjualan setelah transaksi tersimpan untuk memperbaiki stok dan laporan. | INV-DOM09-001, INV-DOM09-002 | REPORTED; pemetaan kandidat, SOP pending |
| NOT-007 | Laporan setoran kasir, pergantian shift, tunai, member dan kemungkinan poin; poin belum digunakan. | INV-DOM10-008, INV-DOM12-001, INV-DOM12-002 | REPORTED; pemetaan kandidat, SOP pending |
| NOT-008 | Pemisahan QRIS, bank dan tunai. | INV-DOM08-007, INV-DOM08-008, INV-DOM08-009 | REPORTED; pemetaan kandidat, SOP pending |
| NOT-009 | Pemisahan kategori card, QRIS dan tunai. | INV-DOM08-012, INV-DOM11-006 | REPORTED; pemetaan kandidat, SOP pending |
| NOT-010 | Utang atau kredit member. | INV-DOM10-003, INV-DOM10-004 | REPORTED; pemetaan kandidat, SOP pending |
| NOT-011 | Laporan berdasarkan tanggal, dapat dicetak dan tidak diedit langsung. | INV-DOM13-002, INV-DOM13-013, INV-DOM13-014 | REPORTED; pemetaan kandidat, SOP pending |
| NOT-012 | Diskon pembelian dalam jumlah besar. | INV-DOM03-006, INV-DOM05-004 | REPORTED; pemetaan kandidat, SOP pending |
| NOT-013 | Dua shift per hari. | INV-DOM12-001 | REPORTED; pemetaan kandidat, SOP pending |
| NOT-014 | Login menggunakan akun masing-masing. | INV-DOM01-001, INV-DOM01-004 | REPORTED; pemetaan kandidat, SOP pending |
| NOT-015 | Pembelian mencakup supplier, PO, tanggal faktur, nomor faktur dan pajak. | INV-DOM04-001, INV-DOM05-001, INV-DOM05-003, INV-DOM05-004 | REPORTED; pemetaan kandidat, SOP pending |
| NOT-016 | Pemilihan supplier menggunakan daftar; keterbatasan input keyboard pada aplikasi lama. | INV-DOM04-001, INV-DOM15-007 | REPORTED; pemetaan kandidat, SOP pending |
| NOT-017 | Penggunaan kode berdasarkan outlet. | INV-DOM07-001 | REPORTED; pemetaan kandidat, SOP pending |
| NOT-018 | Diskon supplier dan PPN. | INV-DOM03-006, INV-DOM05-004 | REPORTED; pemetaan kandidat, SOP pending |
| NOT-019 | Konfirmasi perubahan harga, harga lama, harga baru dan persentase keuntungan. | INV-DOM03-009, INV-DOM03-012 | REPORTED; pemetaan kandidat, SOP pending |
| NOT-020 | Retur pembelian berupa penggantian barang atau kompensasi nilai. | INV-DOM09-003 | REPORTED; pemetaan kandidat, SOP pending |
| NOT-021 | Retur berdasarkan faktur dan kuantitas pembelian asli. | INV-DOM09-003 | REPORTED; pemetaan kandidat, SOP pending |
| NOT-022 | Histori retur per supplier. | INV-DOM04-004, INV-DOM09-003 | REPORTED; pemetaan kandidat, SOP pending |
| NOT-023 | Pemilihan tanggal otomatis pada pencarian. | INV-DOM13-002, INV-DOM13-004 | REPORTED; pemetaan kandidat, SOP pending |
| NOT-024 | Mutasi digunakan apabila terdapat cabang; belum digunakan secara aktif. | INV-DOM07-002 | REPORTED; pemetaan kandidat, SOP pending |
| NOT-025 | Pengaturan logo, header dan footer struk. | INV-DOM15-006 | REPORTED; pemetaan kandidat, SOP pending |
| NOT-026 | Pengaturan akun dan akses menu pengguna. | INV-DOM01-004, INV-DOM01-005 | REPORTED; pemetaan kandidat, SOP pending |
| NOT-027 | Laporan berdasarkan hari, barang dan supplier. | INV-DOM13-002, INV-DOM13-003, INV-DOM13-004 | REPORTED; pemetaan kandidat, SOP pending |
| NOT-028 | Jatuh tempo faktur dan kebutuhan pengingat pembayaran. | INV-DOM05-003, INV-DOM11-004 | REPORTED; pemetaan kandidat, SOP pending |
| NOT-029 | Pemisahan laporan pembayaran yang telah diselesaikan. | INV-DOM11-005 | REPORTED; pemetaan kandidat, SOP pending |
| NOT-030 | Kode berdasarkan klien; aturan pembentukan kode perlu dikonfirmasi. | INV-DOM07-001 | Aturan kode klien belum jelas; namespace kandidat, konfirmasi. |
| NOT-031 | Laporan pembelian berdasarkan departemen dan supplier. | INV-DOM13-004 | REPORTED; pemetaan kandidat, SOP pending |
| NOT-032 | Laporan berdasarkan waktu, periode dan perusahaan. | INV-DOM10-006, INV-DOM13-002 | REPORTED; pemetaan kandidat, SOP pending |
| NOT-033 | Kartu stok dan histori pembelian serta penambahan barang. | INV-DOM05-009, INV-DOM06-002 | REPORTED; pemetaan kandidat, SOP pending |
| NOT-034 | Pencarian daftar produk berdasarkan supplier. | INV-DOM02-010, INV-DOM04-002 | REPORTED; pemetaan kandidat, SOP pending |
| NOT-035 | Aktivitas produk dan histori barang masuk atau terjual. | INV-DOM13-009 | REPORTED; pemetaan kandidat, SOP pending |
| NOT-036 | Diskon per barang pada kasir. | INV-DOM03-005 | REPORTED; pemetaan kandidat, SOP pending |
| NOT-037 | Kode promo berdasarkan periode dengan histori yang tetap tersedia. | INV-DOM03-007 | REPORTED; pemetaan kandidat, SOP pending |
| NOT-038 | Kelompok member, penggunaan kredit dan registrasi member pada kasir. | INV-DOM10-001, INV-DOM10-002, INV-DOM10-003 | REPORTED; pemetaan kandidat, SOP pending |
| NOT-039 | Kode faktur edisi sebagai referensi pencatatan; makna perlu dikonfirmasi. | INV-DOM05-003, INV-DOM11-005 | Makna kode faktur edisi pending, bukan field final. |
| NOT-040 | Nomor faktur transaksi sebagai referensi pembayaran. | INV-DOM11-005 | REPORTED; pemetaan kandidat, SOP pending |
| NOT-041 | Reset stok disertai pembatasan transaksi selama pekerjaan opname. | INV-DOM06-008 | Reset/pembekuan bukan penghapusan histori. |
| NOT-042 | Stock opname berdasarkan rak. | INV-DOM02-009, INV-DOM06-007 | REPORTED; pemetaan kandidat, SOP pending |
| NOT-043 | Pareto sebagai analisis prioritas produk; formula sebenarnya perlu dikonfirmasi. | INV-DOM14-001 | Formula Pareto RitelTeam tidak diketahui. |
| NOT-044 | AutoSave dan pemulihan ketika listrik padam. | INV-DOM08-016, INV-DOM16-001, INV-DOM16-002 | REPORTED; pemetaan kandidat, SOP pending |

| OBS ID | Deskripsi ringkasan | F terkait sumber | Inventory ID | Disposisi |
| --- | --- | --- | --- | --- |
| OBS1-001 | Laporan barang terjual, kuantitas, harga, netto, laba, frekuensi, stok dan Pareto | F42 (kandidat) | INV-DOM14-001 | MAPPING PENDING; kandidat diwarisi A-01 |
| OBS1-002 | Laporan penjualan member, tunai, card, kredit, pembayaran dan saldo | F57 (kandidat) | INV-DOM10-004, INV-DOM13-007 | MAPPING PENDING; kandidat diwarisi A-01 |
| OBS1-003 | Setoran shift, metode pembayaran, retur dan selisih | F67, F76 (kandidat) | INV-DOM09-004, INV-DOM12-002 | MAPPING PENDING; kandidat diwarisi A-01 |
| OBS1-004 | Formulir master produk | F08 (kandidat) | INV-DOM02-001, INV-DOM02-002, INV-DOM02-004 | MAPPING PENDING; kandidat diwarisi A-01 |
| OBS1-005 | Laporan penjualan per periode | F51 (kandidat) | INV-DOM13-002, INV-DOM13-015 | MAPPING PENDING; kandidat diwarisi A-01 |
| OBS1-006 | Aktivitas produk | F12 (kandidat) | INV-DOM13-009 | MAPPING PENDING; kandidat diwarisi A-01 |
| OBS1-007 | Riwayat produk baru dan penghapusan atau penggantian | F13 (kandidat) | INV-DOM02-011, INV-DOM13-009 | MAPPING PENDING; kandidat diwarisi A-01 |
| OBS1-008 | Riwayat perubahan harga | F15 (kandidat) | INV-DOM03-012, INV-DOM13-009 | MAPPING PENDING; kandidat diwarisi A-01 |
| OBS1-009 | Input stock opname | F39 (kandidat) | INV-DOM06-007, INV-DOM06-008, INV-DOM06-009, INV-DOM06-011 | MAPPING PENDING; kandidat diwarisi A-01 |
| OBS1-010 | Resume stock opname | F39, F46 (kandidat) | INV-DOM06-007, INV-DOM06-008, INV-DOM06-009, INV-DOM06-011, INV-DOM13-010 | MAPPING PENDING; kandidat diwarisi A-01 |
| OBS1-011 | Laporan pembelian, tempo dan konsinyasi | F79, F86 (kandidat) | INV-DOM05-007, INV-DOM11-003, INV-DOM13-005 | MAPPING PENDING; kandidat diwarisi A-01 |
| OBS1-012 | Ekspor laporan pembelian ke Excel | MAPPING PENDING | — | MAPPING PENDING; belum ada pasangan F, jangan mengarang |
| OBS1-013 | Laporan barang dibeli | MAPPING PENDING | — | MAPPING PENDING; belum ada pasangan F, jangan mengarang |
| OBS1-014 | Rincian kuantitas pembelian | MAPPING PENDING | — | MAPPING PENDING; belum ada pasangan F, jangan mengarang |
| OBS1-015 | Catatan tambahan mengenai akses identitas member; bukan foto | F31 (kandidat) | INV-DOM01-005, INV-DOM10-001 | MAPPING PENDING; kandidat diwarisi A-01 |
| OBS2-001 | Detail faktur pembelian, supplier, tanggal, tempo, PPN, faktur pajak, petugas dan rincian barang. | F02, F04 (kandidat) | INV-DOM03-006, INV-DOM05-004, INV-DOM05-006, INV-DOM11-003 | MAPPING PENDING; kandidat diwarisi A-01 |
| OBS2-002 | Laporan barang dibeli berdasarkan departemen dan supplier, termasuk retur. | F78 (kandidat) | INV-DOM13-004 | MAPPING PENDING; kandidat diwarisi A-01 |
| OBS2-003 | Laporan pembelian per supplier. | F78 (kandidat) | INV-DOM13-004 | MAPPING PENDING; kandidat diwarisi A-01 |
| OBS2-004 | Kartu stok kosong. | F01 (kandidat) | INV-DOM06-002 | MAPPING PENDING; kandidat diwarisi A-01 |
| OBS2-005 | Laporan mutasi pengiriman, penerimaan dan per produk. | F01, F06 (kandidat) | INV-DOM06-002, INV-DOM07-002 | MAPPING PENDING; kandidat diwarisi A-01 |
| OBS2-006 | Kartu stok dengan saldo awal, penjualan, pembelian, mutasi, revisi dan opname. | F01 (kandidat) | INV-DOM06-002 | MAPPING PENDING; kandidat diwarisi A-01 |
| OBS2-007 | Laporan pembelian per periode, tempo dan konsinyasi. | F02, F07, F79, F86 (kandidat) | INV-DOM05-006, INV-DOM05-007, INV-DOM11-003, INV-DOM11-008, INV-DOM13-005 | MAPPING PENDING; kandidat diwarisi A-01 |
| OBS2-008 | Input pembelian, faktur, tempo, PCS/DUS, diskon dan PPN. | F02, F03, F04 (kandidat) | INV-DOM02-004, INV-DOM03-006, INV-DOM05-004, INV-DOM05-006, INV-DOM11-003 | MAPPING PENDING; kandidat diwarisi A-01 |
| OBS2-009 | Pemilihan departemen dengan kode. | F05 (kandidat) | INV-DOM02-002 | MAPPING PENDING; kandidat diwarisi A-01 |
| OBS2-010 | Laporan barang dibeli tanpa hasil. | MAPPING PENDING | — | MAPPING PENDING; belum ada pasangan F, jangan mengarang |
| OBS2-011 | Master produk, jasa, diskon, paket, promo dan pengaturan. | F08 (kandidat) | INV-DOM02-001, INV-DOM02-002, INV-DOM02-004 | MAPPING PENDING; kandidat diwarisi A-01 |
| OBS2-012 | Daftar produk dengan stok, HPP, supplier, histori pembelian dan penjualan. | F08, F11 (kandidat) | INV-DOM02-001, INV-DOM02-002, INV-DOM02-004, INV-DOM13-003 | MAPPING PENDING; kandidat diwarisi A-01 |
| OBS2-013 | Harga sebelum dan sesudah pajak serta margin. | F09, F18 (kandidat) | INV-DOM03-001, INV-DOM03-004, INV-DOM03-008, INV-DOM03-009 | MAPPING PENDING; kandidat diwarisi A-01 |
| OBS2-014 | Aktivitas produk berdasarkan departemen dan periode. | F12 (kandidat) | INV-DOM13-009 | MAPPING PENDING; kandidat diwarisi A-01 |
| OBS2-015 | Pemilihan departemen. | MAPPING PENDING | — | MAPPING PENDING; belum ada pasangan F, jangan mengarang |
| OBS2-016 | Laporan produk baru dan penggantian atau penghapusan. | F13 (kandidat) | INV-DOM02-011, INV-DOM13-009 | MAPPING PENDING; kandidat diwarisi A-01 |
| OBS2-017 | Penilaian nilai persediaan berdasarkan HPP. | F14 (kandidat) | INV-DOM06-010 | MAPPING PENDING; kandidat diwarisi A-01 |
| OBS2-018 | Riwayat perubahan harga beli dan jual. | F15 (kandidat) | INV-DOM03-012, INV-DOM13-009 | MAPPING PENDING; kandidat diwarisi A-01 |
| OBS2-019 | Formulir pencarian produk kosong. | F16 (kandidat) | INV-DOM02-010, INV-DOM08-002 | MAPPING PENDING; kandidat diwarisi A-01 |
| OBS2-020 | Hasil pencarian produk berdasarkan kode, barcode dan kemasan. | F16, F60 (kandidat) | INV-DOM02-010, INV-DOM08-002 | MAPPING PENDING; kandidat diwarisi A-01 |
| OBS2-021 | Master supplier dan informasi kontak serta principal. | F17, F28 (kandidat) | INV-DOM04-001 | MAPPING PENDING; kandidat diwarisi A-01 |
| OBS2-022 | Contoh harga beli, harga jual, pajak dan persentase keuntungan. | F09, F18 (kandidat) | INV-DOM03-001, INV-DOM03-004, INV-DOM03-008, INV-DOM03-009 | MAPPING PENDING; kandidat diwarisi A-01 |
| OBS2-023 | Paket produk dengan komponen dan kuantitas. | F19 (kandidat) | INV-DOM02-006 | MAPPING PENDING; kandidat diwarisi A-01 |
| OBS2-024 | Pengaturan harga grosir berdasarkan kuantitas dan kemasan. | F10, F20, F26 (kandidat) | INV-DOM02-004, INV-DOM02-005, INV-DOM03-002, INV-DOM03-003 | MAPPING PENDING; kandidat diwarisi A-01 |
| OBS2-025 | Edit departemen. | F21 (kandidat) | INV-DOM02-002 | MAPPING PENDING; kandidat diwarisi A-01 |
| OBS2-026 | Daftar departemen. | F21 (kandidat) | INV-DOM02-002 | MAPPING PENDING; kandidat diwarisi A-01 |
| OBS2-027 | Master jasa dan diskon. | F22 (kandidat) | INV-DOM02-007, INV-DOM02-008 | MAPPING PENDING; kandidat diwarisi A-01 |
| OBS2-028 | Pengaturan kebijakan transaksi stok kosong dan harga di bawah HPP. | F23 (kandidat) | INV-DOM03-013, INV-DOM06-005 | MAPPING PENDING; kandidat diwarisi A-01 |
| OBS2-029 | Formulir supplier. | F17 (kandidat) | INV-DOM04-001 | MAPPING PENDING; kandidat diwarisi A-01 |
| OBS2-030 | Promo produk berdasarkan periode. | F24 (kandidat) | INV-DOM03-007 | MAPPING PENDING; kandidat diwarisi A-01 |
| OBS2-031 | Pengaturan cetak label harga dan barcode stiker. | F25, F27 (kandidat) | INV-DOM02-012 | MAPPING PENDING; kandidat diwarisi A-01 |
| OBS2-032 | Daftar supplier. | F17 (kandidat) | INV-DOM04-001 | MAPPING PENDING; kandidat diwarisi A-01 |
| OBS2-033 | Kelompok member. | F29 (kandidat) | INV-DOM10-002 | MAPPING PENDING; kandidat diwarisi A-01 |
| OBS2-034 | Harga atau diskon khusus kelompok member. | F30 (kandidat) | INV-DOM03-003 | MAPPING PENDING; kandidat diwarisi A-01 |
| OBS2-035 | Daftar member berdasarkan kelompok. | F29, F31 (kandidat) | INV-DOM01-005, INV-DOM10-001, INV-DOM10-002 | MAPPING PENDING; kandidat diwarisi A-01 |
| OBS2-036 | Master member. | F31 (kandidat) | INV-DOM01-005, INV-DOM10-001 | MAPPING PENDING; kandidat diwarisi A-01 |
| OBS2-037 | Master card, termasuk QRIS BRI, Transfer BRI dan Debit EDC. | F32, F33, F59 (kandidat) | INV-DOM08-009, INV-DOM08-012 | MAPPING PENDING; kandidat diwarisi A-01 |
| OBS2-038 | Pengaturan identitas metode pembayaran card. | F32, F33 (kandidat) | INV-DOM08-012 | MAPPING PENDING; kandidat diwarisi A-01 |
| OBS2-039 | Pratinjau label harga satuan dan kemasan. | F25, F26 (kandidat) | INV-DOM02-004, INV-DOM02-012, INV-DOM03-002 | MAPPING PENDING; kandidat diwarisi A-01 |
| OBS2-040 | Pratinjau barcode stiker. | F27 (kandidat) | INV-DOM02-012 | MAPPING PENDING; kandidat diwarisi A-01 |
| OBS2-041 | Penggantian password. | F34 (kandidat) | INV-DOM01-002 | MAPPING PENDING; kandidat diwarisi A-01 |
| OBS2-042 | Daftar akun dan akses menu. | F35 (kandidat) | INV-DOM01-005 | MAPPING PENDING; kandidat diwarisi A-01 |
| OBS2-043 | Pengelolaan akun. | F36 (kandidat) | INV-DOM01-002, INV-DOM01-004 | MAPPING PENDING; kandidat diwarisi A-01 |
| OBS2-044 | Pengaturan akses menu per pengguna. | F35 (kandidat) | INV-DOM01-005 | MAPPING PENDING; kandidat diwarisi A-01 |
| OBS2-045 | Daftar administrator atau akun berwenang. | F36 (kandidat) | INV-DOM01-002, INV-DOM01-004 | MAPPING PENDING; kandidat diwarisi A-01 |
| OBS2-046 | Laporan pembelian harian. | F41 (kandidat) | INV-DOM13-004 | MAPPING PENDING; kandidat diwarisi A-01 |
| OBS2-047 | Struktur menu utama. | F37 (kandidat) | INV-DOM01-005, INV-DOM15-010 | MAPPING PENDING; kandidat diwarisi A-01 |
| OBS2-048 | Pengaturan printer, logo, header dan footer struk. | F38 (kandidat) | INV-DOM15-002, INV-DOM15-006 | MAPPING PENDING; kandidat diwarisi A-01 |
| OBS2-049 | Menu reset stok, input opname, resume, revisi, copy dan recovery data. | F39 (kandidat) | INV-DOM06-007, INV-DOM06-008, INV-DOM06-009, INV-DOM06-011 | MAPPING PENDING; kandidat diwarisi A-01 |
| OBS2-050 | Pencarian pembatalan pengiriman mutasi. | F40 (kandidat) | INV-DOM07-003 | MAPPING PENDING; kandidat diwarisi A-01 |
| OBS2-051 | Last Pareto dan bantuan perencanaan pembelian. | F43 (kandidat) | INV-DOM14-002, INV-DOM14-004 | MAPPING PENDING; kandidat diwarisi A-01 |
| OBS2-052 | Reset data stok berdasarkan tanggal dan departemen. | F44 (kandidat) | INV-DOM06-008 | MAPPING PENDING; kandidat diwarisi A-01 |
| OBS2-053 | Input opname, petugas penghitung dan petugas input. | F45 (kandidat) | INV-DOM06-007 | MAPPING PENDING; kandidat diwarisi A-01 |
| OBS2-054 | Resume opname, jumlah sistem, jumlah fisik, selisih dan nilai. | F46 (kandidat) | INV-DOM06-009, INV-DOM13-010 | MAPPING PENDING; kandidat diwarisi A-01 |
| OBS2-055 | Copy data antar-outlet untuk inisialisasi master. | F47 (kandidat) | INV-DOM07-005 | MAPPING PENDING; kandidat diwarisi A-01 |
| OBS2-056 | Revisi stok positif atau negatif. | F48 (kandidat) | INV-DOM06-003 | MAPPING PENDING; kandidat diwarisi A-01 |
| OBS2-057 | Recovery data transaksi berdasarkan tanggal. | F49 (kandidat) | INV-DOM08-016, INV-DOM16-002, INV-DOM16-010 | MAPPING PENDING; kandidat diwarisi A-01 |
| OBS2-058 | Recovery data departemen. | F50 (kandidat) | INV-DOM06-011 | MAPPING PENDING; kandidat diwarisi A-01 |
| OBS2-059 | Pareto untuk skala prioritas produk berdasarkan penjualan. | F42 (kandidat) | INV-DOM14-001 | MAPPING PENDING; kandidat diwarisi A-01 |
| OBS2-060 | Laporan penjualan berdasarkan periode, termasuk tunai, card, kredit, netto dan laba. | F51 (kandidat) | INV-DOM13-002, INV-DOM13-015 | MAPPING PENDING; kandidat diwarisi A-01 |
| OBS2-061 | Konfirmasi tanggal dan shift. | F52 (kandidat) | INV-DOM12-001 | MAPPING PENDING; kandidat diwarisi A-01 |
| OBS2-062 | Detail barang yang dibeli member. | F54 (kandidat) | INV-DOM10-006 | MAPPING PENDING; kandidat diwarisi A-01 |
| OBS2-063 | Referensi eksternal mengenai prinsip Pareto; bukan bukti fungsi aplikasi. | F58 (kandidat) | INV-DOM14-001 | MAPPING PENDING; kandidat diwarisi A-01 |
| OBS2-064 | Laporan penjualan per kelompok atau perusahaan. | F56 (kandidat) | INV-DOM10-006 | MAPPING PENDING; kandidat diwarisi A-01 |
| OBS2-065 | Laporan piutang dengan saldo awal, kredit, pembayaran dan saldo akhir. | F57 (kandidat) | INV-DOM10-004, INV-DOM13-007 | MAPPING PENDING; kandidat diwarisi A-01 |
| OBS2-066 | Halaman checkout kosong. | F53 (kandidat) | INV-DOM08-001 | MAPPING PENDING; kandidat diwarisi A-01 |
| OBS2-067 | Laporan penjualan per kelompok atau perusahaan. | F56 (kandidat) | INV-DOM10-006 | MAPPING PENDING; kandidat diwarisi A-01 |
| OBS2-068 | Halaman checkout, identitas kasir, shift dan pembayaran. | F53 (kandidat) | INV-DOM08-001 | MAPPING PENDING; kandidat diwarisi A-01 |
| OBS2-069 | Detail pembayaran card, termasuk QRIS dan transfer. | F32, F59 (kandidat) | INV-DOM08-009, INV-DOM08-012 | MAPPING PENDING; kandidat diwarisi A-01 |
| OBS2-070 | Konfirmasi tanggal dan shift. | F52 (kandidat) | INV-DOM12-001 | MAPPING PENDING; kandidat diwarisi A-01 |
| OBS2-071 | Informasi produk, barcode, harga dan stok. | F60 (kandidat) | INV-DOM02-010, INV-DOM08-002 | MAPPING PENDING; kandidat diwarisi A-01 |
| OBS2-072 | Pencarian barang berdasarkan nama. | F61 (kandidat) | INV-DOM08-002, INV-DOM19-001 | MAPPING PENDING; kandidat diwarisi A-01 |
| OBS2-073 | Perubahan kuantitas keranjang. | F62 (kandidat) | INV-DOM08-004, INV-DOM08-006 | MAPPING PENDING; kandidat diwarisi A-01 |
| OBS2-074 | Informasi member dan piutang. | F63 (kandidat) | INV-DOM08-005, INV-DOM10-004 | MAPPING PENDING; kandidat diwarisi A-01 |
| OBS2-075 | Pencarian transaksi untuk retur penjualan. | F65 (kandidat) | INV-DOM09-001, INV-DOM09-002 | MAPPING PENDING; kandidat diwarisi A-01 |
| OBS2-076 | Detail retur penjualan yang merujuk transaksi asli. | F65, F66 (kandidat) | INV-DOM09-001, INV-DOM09-002 | MAPPING PENDING; kandidat diwarisi A-01 |
| OBS2-077 | Setoran shift dengan nilai retur negatif. | F67, F76 (kandidat) | INV-DOM09-004, INV-DOM12-002 | MAPPING PENDING; kandidat diwarisi A-01 |
| OBS2-078 | Formulir pembayaran piutang member ketika halaman kasir terbuka. | F64 (kandidat) | INV-DOM10-005 | MAPPING PENDING; kandidat diwarisi A-01 |
| OBS2-079 | Detail transaksi kredit member. | MAPPING PENDING | — | MAPPING PENDING; belum ada pasangan F, jangan mengarang |
| OBS2-080 | Pratinjau cetak faktur. | F70 (kandidat) | INV-DOM05-005 | MAPPING PENDING; kandidat diwarisi A-01 |
| OBS2-081 | Formulir purchase order. | F71 (kandidat) | INV-DOM05-001 | MAPPING PENDING; kandidat diwarisi A-01 |
| OBS2-082 | Contoh konversi kemasan PCS/DUS. | F03, F26, F72 (kandidat) | INV-DOM02-004, INV-DOM03-002 | MAPPING PENDING; kandidat diwarisi A-01 |
| OBS2-083 | Rincian transaksi kredit member. | F73 (kandidat) | INV-DOM10-006, INV-DOM13-007 | MAPPING PENDING; kandidat diwarisi A-01 |
| OBS2-084 | Laporan penjualan harian berdasarkan tanggal, shift dan perangkat. | F68, F74 (kandidat) | INV-DOM13-002, INV-DOM19-005 | MAPPING PENDING; kandidat diwarisi A-01 |
| OBS2-085 | Transaksi tunai, jumlah pembayaran dan kembalian. | F75 (kandidat) | INV-DOM08-007 | MAPPING PENDING; kandidat diwarisi A-01 |
| OBS2-086 | Contoh rekap setoran kasir. | F76 (kandidat) | INV-DOM12-002 | MAPPING PENDING; kandidat diwarisi A-01 |
| OBS2-087 | Halaman utama dan identitas akun. | F77 (kandidat) | INV-DOM01-001 | MAPPING PENDING; kandidat diwarisi A-01 |
| OBS2-088 | Laporan pembelian per supplier berdasarkan tanggal faktur dan tanggal input. | F78 (kandidat) | INV-DOM13-004 | MAPPING PENDING; kandidat diwarisi A-01 |
| OBS2-089 | Laporan pembelian tempo dengan tampilan nilai NaN. | F02, F79, F80 (kandidat) | INV-DOM05-006, INV-DOM11-003, INV-DOM13-005, INV-DOM13-014 | MAPPING PENDING; kandidat diwarisi A-01 |
| OBS2-090 | Diskon persentase untuk seluruh baris barang. | F81 (kandidat) | INV-DOM03-005 | MAPPING PENDING; kandidat diwarisi A-01 |
| OBS2-091 | Harga satuan pecahan dan perhitungan pembelian. | F82 (kandidat) | INV-DOM05-004 | MAPPING PENDING; kandidat diwarisi A-01 |
| OBS2-092 | Pencarian retur pembelian. | F83 (kandidat) | INV-DOM09-003 | MAPPING PENDING; kandidat diwarisi A-01 |
| OBS2-093 | Pemilihan faktur asli untuk retur pembelian. | F83 (kandidat) | INV-DOM09-003 | MAPPING PENDING; kandidat diwarisi A-01 |
| OBS2-094 | Konfirmasi perubahan harga setelah pembelian. | F15, F84 (kandidat) | INV-DOM03-012, INV-DOM13-009 | MAPPING PENDING; kandidat diwarisi A-01 |
| OBS2-095 | Pencarian mutasi. | F85 (kandidat) | INV-DOM07-002, INV-DOM07-004 | MAPPING PENDING; kandidat diwarisi A-01 |
| OBS2-096 | Formulir mutasi dengan outlet asal dan tujuan. | F06, F85 (kandidat) | INV-DOM07-002, INV-DOM07-004 | MAPPING PENDING; kandidat diwarisi A-01 |
| OBS2-097 | Laporan pembelian, retur dan konsinyasi. | F07, F86 (kandidat) | INV-DOM05-007, INV-DOM11-008, INV-DOM13-005 | MAPPING PENDING; kandidat diwarisi A-01 |
| OBS2-098 | Detail retur pembelian berdasarkan faktur asli. | F83 (kandidat) | INV-DOM09-003 | MAPPING PENDING; kandidat diwarisi A-01 |
| OBS2-099 | Tampilan laporan tempo yang secara visual dilaporkan menyerupai OBS2-089. | F79, F80 (kandidat) | INV-DOM11-003, INV-DOM13-005, INV-DOM13-014 | MAPPING PENDING; kandidat diwarisi A-01 |


## 22. Additional Requirements Coverage Matrix

| ADD ID | Kebutuhan sumber | Inventory ID | Cakupan | Keputusan | Implementasi/tes |
| --- | --- | --- | --- | --- | --- |
| ADD-001 | AutoSave dan Automatic Crash Recovery | INV-DOM08-016, INV-DOM08-017, INV-DOM16-001, INV-DOM16-002, INV-DOM16-003 | APPROVED FOR PLANNING | PENDING VALIDATION — bisnis dan desain | Target belum diaudit; NOT RUN |
| ADD-002 | Barcode scanner lintas modul | INV-DOM02-003, INV-DOM05-002, INV-DOM06-007, INV-DOM15-001 | APPROVED FOR PLANNING | PENDING VALIDATION — bisnis dan desain | Target belum diaudit; NOT RUN |
| ADD-003 | Perhitungan pajak, harga dan faktur otomatis | INV-DOM03-001, INV-DOM03-004, INV-DOM05-004, INV-DOM08-006 | APPROVED FOR PLANNING | PENDING VALIDATION — bisnis dan desain | Target belum diaudit; NOT RUN |
| ADD-004 | Laporan admin komprehensif | INV-DOM13-001, INV-DOM13-002, INV-DOM13-003, INV-DOM13-004, INV-DOM13-005, INV-DOM13-006, INV-DOM13-007, INV-DOM13-008, INV-DOM13-009, INV-DOM13-010, INV-DOM13-011, INV-DOM13-015, INV-DOM13-016, INV-DOM13-017 | APPROVED FOR PLANNING | PENDING VALIDATION — bisnis dan desain | Target belum diaudit; NOT RUN |
| ADD-005 | Rekonsiliasi antarlaporan | INV-DOM11-006, INV-DOM13-014 | APPROVED FOR PLANNING | PENDING VALIDATION — bisnis dan desain | Target belum diaudit; NOT RUN |
| ADD-006 | Scalability dan performance | INV-DOM19-001, INV-DOM19-002, INV-DOM19-004 | APPROVED FOR PLANNING | PENDING VALIDATION — bisnis dan desain | Target belum diaudit; NOT RUN |
| ADD-007 | Impor data massal | INV-DOM18-004, INV-DOM18-005 | APPROVED FOR PLANNING | PENDING VALIDATION — bisnis dan desain | Target belum diaudit; NOT RUN |
| ADD-008 | Pembaruan aplikasi tanpa kehilangan data | INV-DOM16-011, INV-DOM20-008 | APPROVED FOR PLANNING | PENDING VALIDATION — bisnis dan desain | Target belum diaudit; NOT RUN |
| ADD-009 | Pusat notifikasi operasional | INV-DOM03-012, INV-DOM06-004, INV-DOM06-006, INV-DOM11-004, INV-DOM17-008, INV-DOM20-014 | APPROVED FOR PLANNING | PENDING VALIDATION — bisnis dan desain | Target belum diaudit; NOT RUN |
| ADD-010 | Diagnostik kesehatan sistem | INV-DOM16-004, INV-DOM20-001 | APPROVED FOR PLANNING | PENDING VALIDATION — bisnis dan desain | Target belum diaudit; NOT RUN |
| ADD-011 | Shortcut keyboard | INV-DOM15-007 | APPROVED FOR PLANNING | PENDING VALIDATION — bisnis dan desain | Target belum diaudit; NOT RUN |
| ADD-012 | Pengaturan identitas dan kebijakan toko | INV-DOM03-013, INV-DOM06-005, INV-DOM15-006, INV-DOM20-004 | APPROVED FOR PLANNING | PENDING VALIDATION — bisnis dan desain | Target belum diaudit; NOT RUN |
| ADD-013 | Pengaturan isi dan template struk | INV-DOM15-006 | APPROVED FOR PLANNING | PENDING VALIDATION — bisnis dan desain | Target belum diaudit; NOT RUN |
| ADD-014 | Konfigurasi printer dan test print | INV-DOM15-002 | APPROVED FOR PLANNING | PENDING VALIDATION — bisnis dan desain | Target belum diaudit; NOT RUN |
| ADD-015 | Pengujian keandalan jangka panjang | INV-DOM19-004, INV-DOM19-005, INV-DOM19-006, INV-DOM19-007, INV-DOM19-008, INV-DOM19-009 | APPROVED FOR PLANNING | PENDING VALIDATION — bisnis dan desain | Target belum diaudit; NOT RUN |
| ADD-016 | Rollback dan pemulihan setelah pembaruan | INV-DOM16-011, INV-DOM20-008 | APPROVED FOR PLANNING | PENDING VALIDATION — bisnis dan desain | Target belum diaudit; NOT RUN |
| ADD-017 | System Administrator atau Super Admin | INV-DOM01-010 | APPROVED FOR PLANNING | PENDING VALIDATION — bisnis dan desain | Target belum diaudit; NOT RUN |
| ADD-018 | System Control Center lokal | INV-DOM20-001 | APPROVED FOR PLANNING | PENDING VALIDATION — bisnis dan desain | Target belum diaudit; NOT RUN |
| ADD-019 | Feature flags | INV-DOM20-004 | APPROVED FOR PLANNING | PENDING VALIDATION — bisnis dan desain | Target belum diaudit; NOT RUN |
| ADD-020 | Indikator progres proses berat | INV-DOM15-008, INV-DOM19-002 | APPROVED FOR PLANNING | PENDING VALIDATION — bisnis dan desain | Target belum diaudit; NOT RUN |
| ADD-021 | Support bundle dan diagnostik | INV-DOM20-001, INV-DOM20-003 | APPROVED FOR PLANNING | PENDING VALIDATION — bisnis dan desain | Target belum diaudit; NOT RUN |
| ADD-022 | Akses pemeliharaan aman | INV-DOM01-010, INV-DOM20-009 | APPROVED FOR PLANNING | PENDING VALIDATION — bisnis dan desain | Target belum diaudit; NOT RUN |
| ADD-023 | Zero-Cost Developer Control Center | INV-DOM01-012, INV-DOM17-010, INV-DOM20-005, INV-DOM20-006, INV-DOM20-007, INV-DOM20-011 | APPROVED FOR PLANNING | PENDING VALIDATION — bisnis dan desain | Target belum diaudit; NOT RUN |
| ADD-024 | Business Continuity Plan | INV-DOM16-012, INV-DOM20-010 | APPROVED FOR PLANNING | PENDING VALIDATION — bisnis dan desain | Target belum diaudit; NOT RUN |
| ADD-025 | Disaster Recovery Plan | INV-DOM16-010, INV-DOM16-012 | APPROVED FOR PLANNING | PENDING VALIDATION — bisnis dan desain | Target belum diaudit; NOT RUN |
| ADD-026 | Emergency Account Recovery | INV-DOM01-003 | APPROVED FOR PLANNING | PENDING VALIDATION — bisnis dan desain | Target belum diaudit; NOT RUN |
| ADD-027 | Pilot dan rollback operasional | INV-DOM16-011, INV-DOM18-007, INV-DOM19-009 | APPROVED FOR PLANNING | PENDING VALIDATION — bisnis dan desain | Target belum diaudit; NOT RUN |
| ADD-028 | Monitoring pascarilis | INV-DOM20-007, INV-DOM20-010 | APPROVED FOR PLANNING | PENDING VALIDATION — bisnis dan desain | Target belum diaudit; NOT RUN |
| ADD-029 | SOP pemeliharaan dan dukungan teknis | INV-DOM20-010 | APPROVED FOR PLANNING | PENDING VALIDATION — bisnis dan desain | Target belum diaudit; NOT RUN |
| ADD-030 | Serah terima tanggung jawab pemeliharaan | INV-DOM16-012, INV-DOM20-010 | APPROVED FOR PLANNING | PENDING VALIDATION — bisnis dan desain | Target belum diaudit; NOT RUN |


## 23. Business Decision and Demo Coverage Matrix

Semua BIZ tetap PENDING VALIDATION; makna historis dipertahankan. DEMO dari laporan koordinator, bukan acceptance test. Crosswalk menggunakan requirement sumber dan hubungan kandidat eksplisit. BIZ-24 tidak diganti menjadi keputusan empat role/perangkat.

| BIZ ID | Makna historis | Requirement sumber | Inventory ID | Status |
| --- | --- | --- | --- | --- |
| BIZ-01 | Konversi stok PCS, dus dan paket | FR-002, FR-003, BR-01 | INV-DOM02-004, INV-DOM06-001 | PENDING VALIDATION |
| BIZ-02 | Barcode setiap satuan atau varian | FR-004, BR-02 | INV-DOM02-003, INV-DOM03-001 | PENDING VALIDATION |
| BIZ-03 | Produk paket vs varian penjualan | FR-005, FR-006, FR-007, BR-03 | INV-DOM02-004, INV-DOM02-005, INV-DOM02-006 | PENDING VALIDATION |
| BIZ-04 | Formula HPP | FR-008, FR-016, BR-04 | INV-DOM03-004, INV-DOM03-009, INV-DOM03-010, INV-DOM03-011, INV-DOM04-003, INV-DOM06-006 | PENDING VALIDATION |
| BIZ-05 | Formula markup dan margin | FR-008, BR-05 | INV-DOM03-004, INV-DOM03-009, INV-DOM03-011, INV-DOM03-012 | PENDING VALIDATION |
| BIZ-06 | PPN | FR-008, BR-06 | INV-DOM03-004, INV-DOM03-009, INV-DOM03-011 | PENDING VALIDATION |
| BIZ-07 | Kewenangan diskon | FR-011, FR-012, BR-07 | INV-DOM03-005, INV-DOM03-014 | PENDING VALIDATION |
| BIZ-08 | Prosedur penerimaan | FR-014, BR-08 | INV-DOM05-002 | PENDING VALIDATION |
| BIZ-09 | Persetujuan pembayaran supplier dari kasir | FR-040, BR-17 | INV-DOM11-002, INV-DOM12-002 | PENDING VALIDATION |
| BIZ-10 | Faktur pembelian dan faktur pajak | FR-017, FR-018, BR-09 | INV-DOM05-003 | PENDING VALIDATION |
| BIZ-11 | Stock opname | FR-020, FR-021, BR-10 | INV-DOM06-003, INV-DOM06-007, INV-DOM06-009 | PENDING VALIDATION |
| BIZ-12 | Batas kredit member | FR-034, FR-035, BR-14 | INV-DOM08-011, INV-DOM10-001, INV-DOM10-003, INV-DOM10-004 | PENDING VALIDATION |
| BIZ-13 | Alokasi belanja bulanan | FR-038, BR-15 | INV-DOM10-004, INV-DOM10-007 | PENDING VALIDATION |
| BIZ-14 | Sisa alokasi pergantian bulan | FR-039, BR-15 | INV-DOM10-004, INV-DOM10-007 | PENDING VALIDATION |
| BIZ-15 | Pelunasan piutang dan potongan gaji | FR-036, FR-037, BR-16 | INV-DOM10-005 | PENDING VALIDATION |
| BIZ-16 | Pemisahan alokasi dan piutang | FR-035, FR-038, BR-15 | INV-DOM08-011, INV-DOM10-004, INV-DOM10-007 | PENDING VALIDATION |
| BIZ-17 | Laporan dan struk setoran akhir shift | FR-032, FR-041, BR-13, BR-17 | INV-DOM11-002, INV-DOM12-001, INV-DOM12-002, INV-DOM12-003, INV-DOM12-004, INV-DOM12-005 | PENDING VALIDATION |
| BIZ-18 | Ekspor Ritelteam POS | DM-01 | INV-DOM18-001 | PENDING VALIDATION |
| BIZ-19 | Migrasi data | DM-02, DM-03, DM-04 | INV-DOM16-009, INV-DOM18-002, INV-DOM18-003, INV-DOM18-004, INV-DOM18-005, INV-DOM18-006, INV-DOM18-007 | PENDING VALIDATION |
| BIZ-20 | Printer, scanner, cash drawer dan PC | DM-05 | INV-DOM15-001, INV-DOM15-002, INV-DOM15-005, INV-DOM19-005 | PENDING VALIDATION |
| BIZ-21 | Hak akses setiap pengguna | FR-042, FR-043, FR-048, NFR-03, CT-02, BR-18 | INV-DOM01-001, INV-DOM01-005, INV-DOM01-006, INV-DOM01-007, INV-DOM01-008, INV-DOM01-010, INV-DOM01-011, INV-DOM01-012, INV-DOM07-006, INV-DOM17-004, INV-DOM19-005, INV-DOM20-003 | PENDING VALIDATION |
| BIZ-22 | Persetujuan jarak jauh | CT-04 | INV-DOM01-011, INV-DOM17-006, INV-DOM17-012 | PENDING VALIDATION |
| BIZ-23 | Tanggal go-live resmi | DM-04, CT-05 | INV-DOM16-009, INV-DOM18-006, INV-DOM18-007, INV-DOM19-009, INV-DOM20-013 | PENDING VALIDATION |
| BIZ-24 | Topologi perangkat desktop | CT-02 | INV-DOM01-005, INV-DOM07-006, INV-DOM19-005 | PENDING VALIDATION |
| BIZ-25 | Pembayaran kartu melalui EDC | FR-027, BR-11 | INV-DOM08-008, INV-DOM08-010, INV-DOM08-014 | PENDING VALIDATION |

| DEMO ID | Ringkasan sumber | Requirement | Inventory ID |
| --- | --- | --- | --- |
| DEMO-01 | Penjualan barang bertingkat berdasarkan PCS, dus, dan paket. | FR-002, FR-003, FR-004, BR-01, BR-02 | INV-DOM02-003, INV-DOM02-004, INV-DOM03-001, INV-DOM06-001 |
| DEMO-02 | Pengaturan margin keuntungan. | FR-008, BR-05 | INV-DOM03-004, INV-DOM03-009, INV-DOM03-011, INV-DOM03-012 |
| DEMO-03 | Margin dan pengingat perubahan harga. | FR-009, FR-010, BR-05 | INV-DOM03-009, INV-DOM03-012 |
| DEMO-04 | Perhitungan harga barang, PPN 11%, dan margin 20% sebagaimana disampaikan saat pembahasan; formula dan penerapannya belum final. | FR-008, BR-04, BR-05, BR-06 | INV-DOM03-004, INV-DOM03-009, INV-DOM03-010, INV-DOM03-011, INV-DOM03-012, INV-DOM04-003 |
| DEMO-05 | Data terpusat dengan pengelompokan barang. | FR-001 | INV-DOM02-001, INV-DOM02-002 |
| DEMO-06 | Produk paket dengan kode tersendiri. | FR-005, FR-006, BR-03 | INV-DOM02-004, INV-DOM02-005, INV-DOM02-006 |
| DEMO-07 | Diskon per barang. | FR-011, FR-012, BR-07 | INV-DOM03-005, INV-DOM03-014 |
| DEMO-08 | Barang yang sama berasal dari PT atau supplier berbeda. | FR-013, FR-015, BR-08 | INV-DOM04-001, INV-DOM04-002, INV-DOM04-003, INV-DOM05-002 |
| DEMO-09 | Tambahan informasi saat pemindaian barcode. | FR-023, FR-024 | INV-DOM02-010, INV-DOM08-002 |
| DEMO-10 | Riwayat PT, barang, dan harga penerimaan. | FR-014, FR-015, BR-08 | INV-DOM04-003, INV-DOM05-002 |
| DEMO-11 | Laporan perubahan stok. | FR-019, FR-022 | INV-DOM06-001, INV-DOM06-002, INV-DOM06-003 |
| DEMO-12 | Stock opname, pemindaian ulang, dan penyesuaian stok. | FR-020, FR-021, FR-022, BR-10 | INV-DOM06-003, INV-DOM06-007, INV-DOM06-009 |
| DEMO-13 | Pencarian informasi barang melalui barcode. | FR-023, FR-024 | INV-DOM02-010, INV-DOM08-002 |
| DEMO-14 | Pemisahan akses kasir, kru stok, dan atasan. | FR-042, FR-043, FR-048, BR-18 | INV-DOM01-005, INV-DOM01-006, INV-DOM01-007, INV-DOM01-011, INV-DOM17-004 |
| DEMO-15 | Logo SAM Mart pada struk. | FR-029 | INV-DOM15-006 |
| DEMO-16 | Memindahkan fungsi faktur pajak dari kasir ke bagian pengelolaan stok/penerimaan. | FR-017, BR-09 | INV-DOM05-003 |
| DEMO-17 | Pembayaran kredit member dan EDC. | FR-027, FR-034, FR-035, BR-11, BR-14 | INV-DOM08-008, INV-DOM08-010, INV-DOM08-011, INV-DOM08-014, INV-DOM10-001, INV-DOM10-003, INV-DOM10-004 |
| DEMO-18 | Pelunasan piutang member. | FR-036, BR-16 | INV-DOM10-005 |
| DEMO-19 | Split payment, misalnya transaksi Rp25.000 dibayar tunai Rp10.000 dan QRIS Rp15.000. | FR-028, BR-12 | INV-DOM08-013 |
| DEMO-20 | Pembayaran barang masuk menggunakan uang kasir. | FR-040, BR-17 | INV-DOM11-002, INV-DOM12-002 |
| DEMO-21 | Form setoran akhir shift yang mencakup tunai, QRIS, dan barang masuk yang dibayar tunai. | FR-032, FR-041, BR-17 | INV-DOM11-002, INV-DOM12-002, INV-DOM12-003, INV-DOM12-004 |
| DEMO-22 | Mekanisme pembayaran dosen kepada SAM Mart terkait membership. | FR-034, FR-036, FR-037, BR-16 | INV-DOM10-001, INV-DOM10-003, INV-DOM10-005 |
| DEMO-23 | Menu member bulanan, sisa alokasi, dan penambahan saldo/alokasi. | FR-038, FR-039, BR-15 | INV-DOM10-004, INV-DOM10-007 |
| DEMO-24 | Dashboard yang dapat diakses pengelola. | FR-045, FR-047, FR-048, FR-049, NFR-04 | INV-DOM01-011, INV-DOM13-001, INV-DOM13-002, INV-DOM17-001, INV-DOM17-002, INV-DOM17-004, INV-DOM17-005 |


## 24. Work Package Crosswalk

52 paket TASKS v0.4.0 dipetakan berdasarkan scope/FEAT dan requirement pada kartu. Hubungan adalah kandidat untuk Batch C, bukan perluasan scope otomatis. Empat paket tambahan dari laporan koordinator, bukan hasil baca tracker; tidak mengarang readiness, PIC, prompt atau progres. Paket yang terdampak perlu review terutama role, retur, konsinyasi, tempo, akses online, recovery, dan quality. Tidak mengubah TASKS/spreadsheet.

| WP ID | Judul baseline | Fase | PIC/reviewer historis | Readiness historis | Inventory kandidat | Disposisi |
| --- | --- | --- | --- | --- | --- | --- |
| V2-WP-001 | Rekonsiliasi baseline dokumen dan spesifikasi tracker | PH-00 / — | David / Naazmi | READY | INV-DOM01-005, INV-DOM01-011, INV-DOM07-006, INV-DOM12-001, INV-DOM15-010, INV-DOM16-005, INV-DOM17-006, INV-DOM17-009, INV-DOM17-012, INV-DOM18-007, INV-DOM19-005, INV-DOM19-009, INV-DOM20-011, INV-DOM20-013 | REVIEW BATCH C — kandidat hubungan |
| V2-WP-002 | Persiapan dan pelaksanaan validasi lapangan | PH-00 / — | David / Naazmi | CONDITIONAL | INV-DOM01-004, INV-DOM01-005, INV-DOM01-011, INV-DOM07-006, INV-DOM15-002, INV-DOM17-004, INV-DOM19-009 | REVIEW BATCH C — kandidat hubungan |
| V2-WP-003 | Audit HEAD, regresi sandbox dan startup offline | PH-01 / — | Naazmi / Rahmat | CONDITIONAL | INV-DOM01-001, INV-DOM01-002, INV-DOM08-007, INV-DOM08-016, INV-DOM16-005, INV-DOM18-008, INV-DOM19-003 | REVIEW BATCH C — kandidat hubungan |
| V2-WP-004 | Regresi keamanan lokal dan audit aktivitas | PH-01 / PH-08 | Rahmat / Naazmi | CONDITIONAL | INV-DOM01-001, INV-DOM01-002, INV-DOM01-004, INV-DOM01-005, INV-DOM01-008, INV-DOM18-008, INV-DOM19-006, INV-DOM20-002 | REVIEW BATCH C — kandidat hubungan |
| V2-WP-005 | Regresi backup, restore dan pemulihan operasional | PH-01 / PH-09 | Naazmi / Rahmat | CONDITIONAL | INV-DOM16-007, INV-DOM16-009, INV-DOM16-010, INV-DOM17-001, INV-DOM17-002 | REVIEW BATCH C — kandidat hubungan |
| V2-WP-006 | Reproduksi dan remediasi publikasi Excel lokal | PH-01 / PH-08 | Rahmat / Naazmi | CONDITIONAL | INV-DOM17-003 | REVIEW BATCH C — kandidat hubungan |
| V2-WP-007 | Audit dan stabilisasi antrean Sheets existing | PH-01 / PH-08 | Rahmat / Naazmi | CONDITIONAL | INV-DOM17-001, INV-DOM17-002, INV-DOM17-005, INV-DOM17-006 | REVIEW BATCH C — kandidat hubungan |
| V2-WP-008 | Regresi katalog, supplier dan ledger existing | PH-03 / PH-04, PH-08 | Naazmi / Rahmat | READY | INV-DOM02-001, INV-DOM02-002, INV-DOM02-003, INV-DOM02-010, INV-DOM04-001, INV-DOM04-002, INV-DOM06-001, INV-DOM06-002, INV-DOM06-003, INV-DOM06-004, INV-DOM13-011 | REVIEW BATCH C — kandidat hubungan |
| V2-WP-009 | Regresi alur kasir existing dan fokus scanner | PH-01 / PH-05 | Naazmi / Syafroni | READY | INV-DOM08-002, INV-DOM08-007, INV-DOM08-008, INV-DOM08-015, INV-DOM08-016, INV-DOM15-001 | REVIEW BATCH C — kandidat hubungan |
| V2-WP-010 | Review scope rilis dan keputusan arsitektur | PH-02 / — | David / Naazmi | CONDITIONAL | INV-DOM01-005, INV-DOM01-006, INV-DOM01-007, INV-DOM01-011, INV-DOM07-006, INV-DOM09-001, INV-DOM09-004, INV-DOM09-005, INV-DOM12-001, INV-DOM16-005, INV-DOM17-006, INV-DOM17-009, INV-DOM17-012, INV-DOM18-007, INV-DOM19-005, INV-DOM19-009, INV-DOM20-011, INV-DOM20-013 | REVIEW BATCH C — kandidat hubungan |
| V2-WP-011 | Kontrak katalog, biaya, supplier, stok dan migrasi | PH-02 / — | David / Rahmat | CONDITIONAL | INV-DOM01-007, INV-DOM02-003, INV-DOM02-004, INV-DOM02-005, INV-DOM02-006, INV-DOM03-001, INV-DOM03-004, INV-DOM03-005, INV-DOM03-009, INV-DOM03-010, INV-DOM03-011, INV-DOM03-012, INV-DOM04-003, INV-DOM05-002, INV-DOM05-003, INV-DOM05-004, INV-DOM06-006, INV-DOM06-007, INV-DOM06-009, INV-DOM18-002 | REVIEW BATCH C — kandidat hubungan |
| V2-WP-012 | Kontrak checkout, alokasi, piutang dan keuangan | PH-02 / — | David / Rahmat | CONDITIONAL | INV-DOM08-007, INV-DOM08-008, INV-DOM08-010, INV-DOM08-013, INV-DOM08-014, INV-DOM08-016, INV-DOM10-001, INV-DOM10-004, INV-DOM10-005, INV-DOM10-007, INV-DOM11-001, INV-DOM11-002, INV-DOM12-002, INV-DOM12-003 | REVIEW BATCH C — kandidat hubungan |
| V2-WP-013 | Kontrak RBAC, ownership dan approval | PH-02 / — | David / Rahmat | CONDITIONAL | INV-DOM01-001, INV-DOM01-002, INV-DOM01-004, INV-DOM01-005, INV-DOM01-006, INV-DOM01-007 | REVIEW BATCH C — kandidat hubungan |
| V2-WP-014 | Kontrak dataset dan akses monitoring | PH-02 / — | Rahmat / David | CONDITIONAL | INV-DOM01-011, INV-DOM17-001, INV-DOM17-002, INV-DOM17-004, INV-DOM17-005, INV-DOM17-006 | REVIEW BATCH C — kandidat hubungan |
| V2-WP-015 | Migrasi role dan guard backend | PH-02 / — | Rahmat / David | BLOCKED | INV-DOM01-004, INV-DOM01-005 | REVIEW BATCH C — kandidat hubungan |
| V2-WP-016 | Navigasi role, akun dan workspace Kru Stok | PH-02 / — | Syafroni / Naazmi | BLOCKED | INV-DOM01-004, INV-DOM01-005, INV-DOM15-010 | REVIEW BATCH C — kandidat hubungan |
| V2-WP-017 | Domain multi-satuan, barcode, paket dan varian | PH-03 / PH-04 | Rahmat / David | BLOCKED | INV-DOM02-003, INV-DOM02-004, INV-DOM02-005, INV-DOM02-006, INV-DOM03-001 | REVIEW BATCH C — kandidat hubungan |
| V2-WP-018 | Admin barang: satuan, barcode, paket dan varian | PH-03 / PH-04 | Syafroni / Naazmi | BLOCKED | INV-DOM02-003, INV-DOM02-004, INV-DOM02-005, INV-DOM02-006, INV-DOM03-001 | REVIEW BATCH C — kandidat hubungan |
| V2-WP-019 | Domain HPP, pajak, harga, approval dan diskon | PH-03 / — | Rahmat / David | BLOCKED | INV-DOM03-004, INV-DOM03-005, INV-DOM03-009, INV-DOM03-010, INV-DOM03-011, INV-DOM03-012, INV-DOM03-014 | REVIEW BATCH C — kandidat hubungan |
| V2-WP-020 | Admin harga, rekomendasi dan diskon | PH-03 / — | Syafroni / Naazmi | BLOCKED | INV-DOM03-004, INV-DOM03-005, INV-DOM03-009, INV-DOM03-011, INV-DOM03-012 | REVIEW BATCH C — kandidat hubungan |
| V2-WP-021 | Supplier: penawaran dan histori harga backend | PH-03 / PH-04 | Rahmat / David | BLOCKED | INV-DOM04-003 | REVIEW BATCH C — kandidat hubungan |
| V2-WP-022 | Admin supplier: penawaran, histori dan notifikasi harga | PH-03 / PH-04, PH-08 | Syafroni / Naazmi | BLOCKED | INV-DOM03-012, INV-DOM04-003 | REVIEW BATCH C — kandidat hubungan |
| V2-WP-023 | Domain penerimaan dan faktur pembelian | PH-04 / — | Rahmat / David | BLOCKED | INV-DOM01-007, INV-DOM05-002, INV-DOM05-003, INV-DOM05-004, INV-DOM05-009, INV-DOM15-001 | REVIEW BATCH C — kandidat hubungan |
| V2-WP-024 | Admin/Kru Stok: penerimaan dan faktur | PH-04 / — | Syafroni / Naazmi | BLOCKED | INV-DOM01-007, INV-DOM05-002, INV-DOM05-003, INV-DOM05-004 | REVIEW BATCH C — kandidat hubungan |
| V2-WP-025 | Domain batch, expiry dan stock opname | PH-04 / — | Rahmat / David | BLOCKED | INV-DOM06-006, INV-DOM06-007, INV-DOM06-009 | REVIEW BATCH C — kandidat hubungan |
| V2-WP-026 | Admin/Kru Stok: batch, opname dan peringatan expiry | PH-04 / PH-08 | Syafroni / Naazmi | BLOCKED | INV-DOM06-006, INV-DOM06-007, INV-DOM06-009 | REVIEW BATCH C — kandidat hubungan |
| V2-WP-027 | Checkout backend: satuan, diskon, EDC dan split | PH-05 / — | Rahmat / David | BLOCKED | INV-DOM03-005, INV-DOM08-003, INV-DOM08-010, INV-DOM08-013 | REVIEW BATCH C — kandidat hubungan |
| V2-WP-028 | Kasir: keranjang multi-satuan dan metode pembayaran | PH-05 / — | Syafroni / Naazmi | BLOCKED | INV-DOM03-005, INV-DOM08-003, INV-DOM08-004, INV-DOM08-010, INV-DOM08-013 | REVIEW BATCH C — kandidat hubungan |
| V2-WP-029 | Identitas toko, struk dan riwayat | PH-05 / PH-08 | Syafroni / Rahmat | CONDITIONAL | INV-DOM08-018, INV-DOM15-006 | REVIEW BATCH C — kandidat hubungan |
| V2-WP-030 | Domain master member dan identifikasi | PH-06 / — | Rahmat / David | BLOCKED | INV-DOM10-001, INV-DOM10-002 | REVIEW BATCH C — kandidat hubungan |
| V2-WP-031 | Admin/Kasir: master dan lookup member | PH-06 / — | Syafroni / Naazmi | BLOCKED | INV-DOM08-005, INV-DOM10-001, INV-DOM10-002 | REVIEW BATCH C — kandidat hubungan |
| V2-WP-032 | Domain alokasi bulanan dan penggunaan pada checkout | PH-06 / — | Rahmat / David | BLOCKED | INV-DOM08-011, INV-DOM10-007 | REVIEW BATCH C — kandidat hubungan |
| V2-WP-033 | Domain kredit, piutang, pelunasan dan tagihan | PH-06 / — | Rahmat / David | BLOCKED | INV-DOM08-011, INV-DOM10-003, INV-DOM10-004, INV-DOM10-005, INV-DOM10-006, INV-DOM11-004, INV-DOM13-007 | REVIEW BATCH C — kandidat hubungan |
| V2-WP-034 | Admin/Kasir: alokasi, kredit, pelunasan dan tagihan | PH-06 / — | Syafroni / Naazmi | BLOCKED | INV-DOM08-011, INV-DOM10-003, INV-DOM10-004, INV-DOM10-005, INV-DOM10-006, INV-DOM10-007, INV-DOM11-004, INV-DOM13-007 | REVIEW BATCH C — kandidat hubungan |
| V2-WP-035 | Domain kas masuk/keluar, supplier payment dan approval | PH-07 / — | Rahmat / David | BLOCKED | INV-DOM01-007, INV-DOM11-001, INV-DOM11-002, INV-DOM11-005 | REVIEW BATCH C — kandidat hubungan |
| V2-WP-036 | Admin/Kasir: operasional kas dan persetujuan | PH-07 / — | Syafroni / Naazmi | BLOCKED | INV-DOM01-007, INV-DOM11-001, INV-DOM11-002, INV-DOM11-005 | REVIEW BATCH C — kandidat hubungan |
| V2-WP-037 | Domain modal, rekap, selisih, setoran dan closing | PH-07 / — | Rahmat / David | BLOCKED | INV-DOM11-006, INV-DOM12-001, INV-DOM12-002, INV-DOM12-003, INV-DOM12-004 | REVIEW BATCH C — kandidat hubungan |
| V2-WP-038 | Kasir: shift, rekonsiliasi dan struk setoran | PH-07 / — | Syafroni / Naazmi | BLOCKED | INV-DOM11-006, INV-DOM12-001, INV-DOM12-002, INV-DOM12-003, INV-DOM12-004 | REVIEW BATCH C — kandidat hubungan |
| V2-WP-039 | Regresi dashboard dan laporan existing | PH-08 / — | Naazmi / Syafroni | READY | INV-DOM13-001, INV-DOM13-002 | REVIEW BATCH C — kandidat hubungan |
| V2-WP-040 | Dataset laporan desktop lintas domain | PH-08 / — | Rahmat / David | BLOCKED | INV-DOM10-006, INV-DOM13-002, INV-DOM13-003, INV-DOM13-004, INV-DOM13-007, INV-DOM13-008, INV-DOM13-014, INV-DOM13-015, INV-DOM13-016, INV-DOM13-017 | REVIEW BATCH C — kandidat hubungan |
| V2-WP-041 | Dashboard dan laporan desktop Admin | PH-08 / — | Syafroni / Naazmi | BLOCKED | INV-DOM10-006, INV-DOM13-001, INV-DOM13-003, INV-DOM13-004, INV-DOM13-007, INV-DOM13-008, INV-DOM13-012, INV-DOM13-015, INV-DOM13-016, INV-DOM13-017 | REVIEW BATCH C — kandidat hubungan |
| V2-WP-042 | Sinkronisasi dataset Google Sheets dan status lokal | PH-08 / — | Rahmat / David | CONDITIONAL | INV-DOM17-001, INV-DOM17-002, INV-DOM17-005, INV-DOM17-006 | REVIEW BATCH C — kandidat hubungan |
| V2-WP-043 | Konfigurasi Looker Studio Manajer dan Owner | PH-08 / — | Naazmi / Rahmat | BLOCKED | INV-DOM01-011, INV-DOM17-004 | REVIEW BATCH C — kandidat hubungan |
| V2-WP-044 | Evaluasi integrasi opsional Telegram dan Drive | PH-08 / — | David / Rahmat | DEFERRED | INV-DOM16-008, INV-DOM17-008 | REVIEW BATCH C — kandidat hubungan |
| V2-WP-045 | Konfigurasi printer dan uji perangkat toko/installer | PH-09 / — | Naazmi / Syafroni | BLOCKED | INV-DOM08-002, INV-DOM08-018, INV-DOM15-001, INV-DOM15-002, INV-DOM15-005, INV-DOM15-006, INV-DOM18-008, INV-DOM19-005 | REVIEW BATCH C — kandidat hubungan |
| V2-WP-046 | Staging, mapping dan rekonsiliasi migrasi Ritelteam | PH-09 / — | David / Rahmat | BLOCKED | INV-DOM02-001, INV-DOM06-001, INV-DOM10-001, INV-DOM18-001, INV-DOM18-002, INV-DOM18-003, INV-DOM18-004 | REVIEW BATCH C — kandidat hubungan |
| V2-WP-047 | Rehearsal migrasi dan rollback | PH-09 / — | Rahmat / Naazmi | BLOCKED | INV-DOM16-007, INV-DOM16-009, INV-DOM16-010, INV-DOM18-006, INV-DOM18-007 | REVIEW BATCH C — kandidat hubungan |
| V2-WP-048 | Regresi kandidat rilis dan UAT teknis | PH-09 / — | Naazmi / Rahmat | BLOCKED | INV-DOM01-001, INV-DOM01-005, INV-DOM01-008, INV-DOM05-002, INV-DOM06-001, INV-DOM08-015, INV-DOM15-010, INV-DOM16-005, INV-DOM16-007, INV-DOM16-009, INV-DOM16-011, INV-DOM17-001, INV-DOM17-005, INV-DOM18-007, INV-DOM18-008, INV-DOM19-001, INV-DOM19-003, INV-DOM19-005, INV-DOM19-009, INV-DOM20-003, INV-DOM20-008, INV-DOM20-013 | REVIEW BATCH C — kandidat hubungan |
| V2-WP-049 | Pelatihan operator, UAT pengelola dan GO/NO-GO | PH-09 / — | David / Naazmi | BLOCKED | INV-DOM12-001, INV-DOM12-002, INV-DOM12-003, INV-DOM12-005, INV-DOM15-001, INV-DOM15-002, INV-DOM15-005, INV-DOM16-007, INV-DOM16-009, INV-DOM16-011, INV-DOM18-006, INV-DOM18-007, INV-DOM19-001, INV-DOM19-005, INV-DOM19-009, INV-DOM20-008, INV-DOM20-013 | REVIEW BATCH C — kandidat hubungan |
| V2-WP-050 | Evaluasi retur, void, refund dan dashboard custom | PH-10 / — | David / Rahmat | DEFERRED | INV-DOM09-001, INV-DOM09-002, INV-DOM09-005, INV-DOM17-011 | REVIEW BATCH C — kandidat hubungan |
| V2-WP-051 | Runbook dukungan dan triage pascarilis | PH-10 / — | Naazmi / David | READY | INV-DOM16-007, INV-DOM16-009, INV-DOM16-011, INV-DOM16-012, INV-DOM17-009, INV-DOM18-007, INV-DOM19-001, INV-DOM19-005, INV-DOM19-009, INV-DOM20-008, INV-DOM20-010, INV-DOM20-011, INV-DOM20-013 | REVIEW BATCH C — kandidat hubungan |
| V2-WP-052 | Evaluasi penggunaan dan optimasi pascarilis | PH-10 / — | David / Naazmi | DEFERRED | INV-DOM17-011, INV-DOM19-001, INV-DOM20-010 | REVIEW BATCH C — kandidat hubungan |
| V2-WP-053 | Pengamanan penutupan aplikasi | Belum diperiksa | Belum diperiksa | UNKNOWN — belum diperiksa | INV-DOM20-012 | REPORTED koordinator; kandidat, belum disetujui |
| V2-WP-054 | Evaluasi konsinyasi | Belum diperiksa | Belum diperiksa | UNKNOWN — belum diperiksa | INV-DOM05-007, INV-DOM11-008 | REPORTED koordinator; kandidat, belum disetujui |
| V2-WP-055 | Evaluasi pembelian tempo dan utang supplier | Belum diperiksa | Belum diperiksa | UNKNOWN — belum diperiksa | INV-DOM05-006, INV-DOM11-003, INV-DOM11-004 | REPORTED koordinator; kandidat, belum disetujui |
| V2-WP-056 | Evaluasi akses tulis Manajer | Belum diperiksa | Belum diperiksa | UNKNOWN — belum diperiksa | INV-DOM17-012 | REPORTED koordinator; kandidat, belum disetujui |

Riwayat 41 task MVP dipertahankan sebagai crosswalk sumber. Tidak ada klaim status Done. Subtask V2 historis tetap di TASKS, tidak didaur ulang.

| Legacy task | Nama sumber | V2 subtask sumber | Paket kandidat dari subtask |
| --- | --- | --- | --- |
| TASK-001 | Tetapkan kontrak irisan pertama | V2-TASK-019, V2-TASK-020, V2-TASK-023 | V2-WP-010, V2-WP-011, V2-WP-012 |
| TASK-002 | Konfirmasi pembayaran dan setoran | V2-TASK-005, V2-TASK-025 | V2-WP-002, V2-WP-012 |
| TASK-003 | Konfirmasi aturan stok dan data awal | V2-TASK-004, V2-TASK-006 | V2-WP-002 |
| TASK-004 | Konfirmasi akses dan serah terima | V2-TASK-003, V2-TASK-026 | V2-WP-002, V2-WP-013 |
| TASK-005 | Inventarisasi perangkat kasir | V2-TASK-003, V2-TASK-193 | V2-WP-002, V2-WP-045 |
| TASK-006 | Siapkan fixture dan bukti uji | V2-TASK-008 | V2-WP-003 |
| TASK-007 | Buat kerangka layar lokal | V2-TASK-009, V2-TASK-017 | V2-WP-003, V2-WP-004 |
| TASK-008 | Siapkan SQLite dan migrasi inti | V2-TASK-028, V2-TASK-191 | V2-WP-011, V2-WP-047 |
| TASK-009 | Implementasikan akses dan akun lokal | V2-TASK-013, V2-TASK-017 | V2-WP-004 |
| TASK-010 | Implementasikan master produk dan lookup | V2-TASK-032, V2-TASK-033 | V2-WP-008 |
| TASK-011 | Hubungkan layar login dan akun | V2-TASK-017, V2-TASK-030 | V2-WP-004, V2-WP-016 |
| TASK-012 | Buat katalog admin dan keranjang | V2-TASK-032, V2-TASK-084 | V2-WP-008, V2-WP-009 |
| TASK-013 | Uji akses dan katalog terintegrasi | V2-TASK-013, V2-TASK-033 | V2-WP-004, V2-WP-008 |
| TASK-014 | Persistensikan pembukaan shift | V2-TASK-009, V2-TASK-136 | V2-WP-003, V2-WP-038 |
| TASK-015 | Siapkan ledger dan saldo awal uji | V2-TASK-073, V2-TASK-190 | V2-WP-008, V2-WP-046 |
| TASK-016 | Simpan checkout atomik dengan retry | V2-TASK-089, V2-TASK-097 | V2-WP-009 |
| TASK-017 | Hubungkan shift dan checkout kasir | V2-TASK-009, V2-TASK-084 | V2-WP-003, V2-WP-009 |
| TASK-018 | Buktikan irisan pertama offline | V2-TASK-009, V2-TASK-194 | V2-WP-003, V2-WP-048 |
| TASK-019 | Pulihkan hasil checkout | V2-TASK-097 | V2-WP-009 |
| TASK-020 | Tampilkan pemulihan checkout | V2-TASK-097 | V2-WP-009 |
| TASK-021 | Cetak dari transaksi tersimpan | V2-TASK-095, V2-TASK-096, V2-TASK-193 | V2-WP-029, V2-WP-045 |
| TASK-022 | Simpan penutupan dan ringkasan shift | V2-TASK-142 | V2-WP-038 |
| TASK-023 | Buat layar penutupan shift | V2-TASK-142, V2-TASK-144 | V2-WP-038 |
| TASK-024 | Uji restart, printer, dan dua shift | V2-TASK-009, V2-TASK-193 | V2-WP-003, V2-WP-045 |
| TASK-025 | Simpan penerimaan dan mutasinya | V2-TASK-061, V2-TASK-070 | V2-WP-023, V2-WP-024 |
| TASK-026 | Sediakan query laporan dasar | V2-TASK-152, V2-TASK-157 | V2-WP-008, V2-WP-039 |
| TASK-027 | Buat layar penerimaan dan laporan | V2-TASK-070, V2-TASK-152 | V2-WP-023, V2-WP-039 |
| TASK-028 | Buat cadangan dan validasi restore lokal | V2-TASK-014, V2-TASK-015 | V2-WP-005 |
| TASK-029 | Uji penerimaan, laporan, dan cadangan | V2-TASK-078, V2-TASK-015, V2-TASK-194 | V2-WP-005, V2-WP-008, V2-WP-048 |
| TASK-030 | Review runbook pemulihan dan cutover | V2-TASK-192, V2-TASK-196 | V2-WP-005, V2-WP-049 |
| TASK-031 | Evaluasi Electron di Windows | V2-TASK-193 | V2-WP-045 |
| TASK-032 | Review dan pilih baseline wrapper | V2-TASK-193, V2-TASK-019 | V2-WP-010, V2-WP-045 |
| TASK-033 | Paketkan installer dan pembaruan | V2-TASK-016, V2-TASK-193 | V2-WP-003, V2-WP-045 |
| TASK-034 | Kunci fixture dan kebijakan pilot | V2-TASK-019, V2-TASK-195 | V2-WP-010, V2-WP-049 |
| TASK-035 | Uji terima pada PC tujuan | V2-TASK-193, V2-TASK-194 | V2-WP-045, V2-WP-048 |
| TASK-036 | Putuskan kesiapan pilot | V2-TASK-196 | V2-WP-049 |
| TASK-037 | QRIS manual: verifikasi, catatan kasir/waktu, UI, laporan terpisah | V2-TASK-090, V2-TASK-023 | V2-WP-009, V2-WP-012 |
| TASK-038 | Migrasi data lama: ekspor, mapping, impor, rekonsiliasi | V2-TASK-190, V2-TASK-191 | V2-WP-046, V2-WP-047 |
| TASK-039 | Koreksi stok admin dengan ledger dan audit | V2-TASK-078 | V2-WP-008 |
| TASK-040 | Dashboard minimum admin | V2-TASK-145, V2-TASK-149 | V2-WP-008, V2-WP-039 |
| TASK-041 | Uji paralel, rollback, berita acara GO/NO-GO | V2-TASK-195, V2-TASK-196 | V2-WP-049 |

Seluruh 11 fase PH-00–PH-10 tetap mengacu ROADMAP. Kemampuan tanpa WP yang langsung relevan bukan hilang; Batch C menentukan paket baru atau revisi setelah A-03/A-04.

| Inventory tanpa WP spesifik | Kemampuan | Tindak lanjut |
| --- | --- | --- |
| INV-DOM01-003 | Pemulihan akun darurat | Review scope dan paket Batch C, jangan menambah paket otomatis |
| INV-DOM01-009 | Pembatasan percobaan login | Review scope dan paket Batch C, jangan menambah paket otomatis |
| INV-DOM01-010 | SYSTEM_ADMIN dan pemisahan akun teknis | Review scope dan paket Batch C, jangan menambah paket otomatis |
| INV-DOM01-012 | Autentikasi Developer Portal independen | Review scope dan paket Batch C, jangan menambah paket otomatis |
| INV-DOM02-007 | Jasa atau produk nonstok | Review scope dan paket Batch C, jangan menambah paket otomatis |
| INV-DOM02-008 | Master diskon | Review scope dan paket Batch C, jangan menambah paket otomatis |
| INV-DOM02-009 | Lokasi rak | Review scope dan paket Batch C, jangan menambah paket otomatis |
| INV-DOM02-011 | Histori siklus produk | Review scope dan paket Batch C, jangan menambah paket otomatis |
| INV-DOM02-012 | Label harga dan barcode stiker | Review scope dan paket Batch C, jangan menambah paket otomatis |
| INV-DOM03-002 | Harga grosir bertingkat | Review scope dan paket Batch C, jangan menambah paket otomatis |
| INV-DOM03-003 | Harga khusus kelompok member | Review scope dan paket Batch C, jangan menambah paket otomatis |
| INV-DOM03-006 | Diskon supplier dan faktur | Review scope dan paket Batch C, jangan menambah paket otomatis |
| INV-DOM03-007 | Promo berkode, periode dan histori | Review scope dan paket Batch C, jangan menambah paket otomatis |
| INV-DOM03-008 | Open price | Review scope dan paket Batch C, jangan menambah paket otomatis |
| INV-DOM03-013 | Kebijakan harga di bawah HPP | Review scope dan paket Batch C, jangan menambah paket otomatis |
| INV-DOM04-004 | Histori transaksi supplier | Review scope dan paket Batch C, jangan menambah paket otomatis |
| INV-DOM05-001 | Purchase order dan approval | Review scope dan paket Batch C, jangan menambah paket otomatis |
| INV-DOM05-005 | Pratinjau dan cetak faktur | Review scope dan paket Batch C, jangan menambah paket otomatis |
| INV-DOM05-008 | Draft dan recovery penerimaan | Review scope dan paket Batch C, jangan menambah paket otomatis |
| INV-DOM06-005 | Kebijakan stok kosong dan negatif | Review scope dan paket Batch C, jangan menambah paket otomatis |
| INV-DOM06-008 | Pembatasan transaksi saat opname | Review scope dan paket Batch C, jangan menambah paket otomatis |
| INV-DOM06-010 | Valuasi persediaan dan histori nilai | Review scope dan paket Batch C, jangan menambah paket otomatis |
| INV-DOM06-011 | Recovery produk atau departemen | Review scope dan paket Batch C, jangan menambah paket otomatis |
| INV-DOM07-001 | Master outlet dan namespace identitas | Review scope dan paket Batch C, jangan menambah paket otomatis |
| INV-DOM07-002 | Pengiriman, penerimaan dan barang dalam perjalanan | Review scope dan paket Batch C, jangan menambah paket otomatis |
| INV-DOM07-003 | Pembatalan mutasi | Review scope dan paket Batch C, jangan menambah paket otomatis |
| INV-DOM07-004 | Laporan mutasi antar-outlet | Review scope dan paket Batch C, jangan menambah paket otomatis |
| INV-DOM07-005 | Copy dan impor master outlet | Review scope dan paket Batch C, jangan menambah paket otomatis |
| INV-DOM08-001 | Workspace kasir dan identitas shift | Review scope dan paket Batch C, jangan menambah paket otomatis |
| INV-DOM08-006 | Kalkulasi dan validasi checkout | Review scope dan paket Batch C, jangan menambah paket otomatis |
| INV-DOM08-009 | Transfer bank manual | Review scope dan paket Batch C, jangan menambah paket otomatis |
| INV-DOM08-012 | Master metode pembayaran nonkas | Review scope dan paket Batch C, jangan menambah paket otomatis |
| INV-DOM08-017 | AutoSave dan pemulihan draft keranjang | Review scope dan paket Batch C, jangan menambah paket otomatis |
| INV-DOM09-003 | Retur pembelian dan kompensasi supplier | Review scope dan paket Batch C, jangan menambah paket otomatis |
| INV-DOM10-008 | Loyalty point opsional | Review scope dan paket Batch C, jangan menambah paket otomatis |
| INV-DOM11-007 | Rekonsiliasi pajak | Review scope dan paket Batch C, jangan menambah paket otomatis |
| INV-DOM11-009 | Koreksi keuangan berjejak | Review scope dan paket Batch C, jangan menambah paket otomatis |
| INV-DOM12-006 | Sinkronisasi saat pergantian shift | Review scope dan paket Batch C, jangan menambah paket otomatis |
| INV-DOM13-005 | Laporan tempo, utang dan konsinyasi | Review scope dan paket Batch C, jangan menambah paket otomatis |
| INV-DOM13-006 | Laporan retur penjualan dan pembelian | Review scope dan paket Batch C, jangan menambah paket otomatis |
| INV-DOM13-009 | Laporan aktivitas, harga dan siklus produk | Review scope dan paket Batch C, jangan menambah paket otomatis |
| INV-DOM13-010 | Laporan valuasi dan opname | Review scope dan paket Batch C, jangan menambah paket otomatis |
| INV-DOM13-013 | Ekspor dan cetak laporan read-only | Review scope dan paket Batch C, jangan menambah paket otomatis |
| INV-DOM14-001 | Pareto multi-metrik | Review scope dan paket Batch C, jangan menambah paket otomatis |
| INV-DOM14-002 | Last Pareto dan histori analisis | Review scope dan paket Batch C, jangan menambah paket otomatis |
| INV-DOM14-003 | ABC, pergerakan stok dan aging | Review scope dan paket Batch C, jangan menambah paket otomatis |
| INV-DOM14-004 | Rekomendasi replenishment | Review scope dan paket Batch C, jangan menambah paket otomatis |
| INV-DOM14-005 | Draft PO dari rekomendasi | Review scope dan paket Batch C, jangan menambah paket otomatis |
| INV-DOM15-003 | Cetak otomatis dan ulang setelah commit | Review scope dan paket Batch C, jangan menambah paket otomatis |
| INV-DOM15-004 | Dukungan printer label | Review scope dan paket Batch C, jangan menambah paket otomatis |
| INV-DOM15-007 | Shortcut dan navigasi keyboard | Review scope dan paket Batch C, jangan menambah paket otomatis |
| INV-DOM15-008 | Progress dan state antarmuka | Review scope dan paket Batch C, jangan menambah paket otomatis |
| INV-DOM15-009 | Pencegahan input ganda | Review scope dan paket Batch C, jangan menambah paket otomatis |
| INV-DOM16-001 | AutoSave draft lintas modul | Review scope dan paket Batch C, jangan menambah paket otomatis |
| INV-DOM16-002 | Crash recovery dan gangguan daya | Review scope dan paket Batch C, jangan menambah paket otomatis |
| INV-DOM16-003 | Recovery draft penerimaan, PO, opname, retur dan mutasi | Review scope dan paket Batch C, jangan menambah paket otomatis |
| INV-DOM16-004 | Database integrity dan foreign-key check | Review scope dan paket Batch C, jangan menambah paket otomatis |
| INV-DOM16-006 | Disk penuh dan kegagalan tulis | Review scope dan paket Batch C, jangan menambah paket otomatis |
| INV-DOM17-007 | Rekonsiliasi lokal dan hasil sinkronisasi | Review scope dan paket Batch C, jangan menambah paket otomatis |
| INV-DOM17-010 | Pemisahan monitoring bisnis dan teknis | Review scope dan paket Batch C, jangan menambah paket otomatis |
| INV-DOM18-005 | Impor massal batch | Review scope dan paket Batch C, jangan menambah paket otomatis |
| INV-DOM19-002 | Pekerjaan berat tanpa memblokir UI | Review scope dan paket Batch C, jangan menambah paket otomatis |
| INV-DOM19-004 | Performance, stress, soak dan endurance testing | Review scope dan paket Batch C, jangan menambah paket otomatis |
| INV-DOM19-007 | Financial reconciliation testing | Review scope dan paket Batch C, jangan menambah paket otomatis |
| INV-DOM19-008 | Uji migrasi, backup invalid, update dan rollback | Review scope dan paket Batch C, jangan menambah paket otomatis |
| INV-DOM20-001 | System Control Center dan health lokal | Review scope dan paket Batch C, jangan menambah paket otomatis |
| INV-DOM20-004 | Feature flags dan konfigurasi teknis | Review scope dan paket Batch C, jangan menambah paket otomatis |
| INV-DOM20-005 | Registrasi instalasi dan isolasi pelanggan | Review scope dan paket Batch C, jangan menambah paket otomatis |
| INV-DOM20-006 | Heartbeat, last seen dan stale | Review scope dan paket Batch C, jangan menambah paket otomatis |
| INV-DOM20-007 | Developer Control Center dan notifikasi teknis | Review scope dan paket Batch C, jangan menambah paket otomatis |
| INV-DOM20-009 | Remote support atas persetujuan dan audit | Review scope dan paket Batch C, jangan menambah paket otomatis |
| INV-DOM20-014 | Pusat notifikasi operasional lokal | Review scope dan paket Batch C, jangan menambah paket otomatis |


## 25. Conflict and Open Decision Register

| Konflik | Topik | Analisis dan batas | Inventory | Keputusan terbuka |
| --- | --- | --- | --- | --- |
| C-A02-01 | Offline-first vs multi-outlet | Multi-outlet tetap dalam roadmap; satu PC/SQLite lokal, tanpa LAN atau distributed DB sampai mekanisme konsistensi disetujui. | INV-DOM07-002, INV-DOM07-006 | OD-A02-01 |
| C-A02-02 | RBAC vs permission individual | Izin per pengguna belum otomatis berlaku. Pemetaan role, resource dan deny-by-default dibutuhkan; BIZ-21 tetap pending. | INV-DOM01-005, INV-DOM01-006 | OD-A02-02 |
| C-A02-03 | Retur historis deferred vs observasi | Retur jual/beli masuk perencanaan; aktif setelah referensi asli, stok, pembayaran dan approval disahkan. Evaluasi hari pertama. | INV-DOM09-001, INV-DOM09-003, INV-DOM09-004 | OD-A02-03 |
| C-A02-04 | Reset stok vs integritas histori | Reset dapat berarti freeze/cutoff; tidak nolkan atau hapus ledger; validasi cakupan dan alur koreksi. | INV-DOM06-008, INV-DOM06-009 | OD-A02-04 |
| C-A02-05 | AutoSave vs atomisitas | Draft bukan commit; status eksternal ambigu tidak boleh diulang buta; audit durability. | INV-DOM08-015, INV-DOM16-001, INV-DOM16-002 | OD-A02-05 |
| C-A02-06 | PPN dan HPP | Tidak menyimpulkan tarif dari contoh; costing, skala, tanggal efektif dan pajak perlu persetujuan. | INV-DOM03-004, INV-DOM03-010, INV-DOM05-004 | OD-A02-06 |
| C-A02-07 | Markup vs margin | Gunakan definisi penyebut berbeda; tidak menganggap formula RitelTeam diketahui. | INV-DOM03-009, INV-DOM03-011 | OD-A02-07 |
| C-A02-08 | Pembayaran eksternal ambigu | SQLite tidak atomik dengan QRIS/EDC/transfer; reconciliation hold sebelum retry dan SOP manual. | INV-DOM08-013, INV-DOM08-014, INV-DOM11-006 | OD-A02-08 |
| C-A02-09 | Read-only laporan vs koreksi | Laporan tidak mengubah transaksi; koreksi melalui alur berizin yang berreferensi. | INV-DOM11-009, INV-DOM13-014 | OD-A02-09 |
| C-A02-10 | Scope produk vs scope rilis | Semua observasi dipertahankan, aktivasi bertahap; fitur hari pertama hanya ditunda dengan solusi sah. | INV-DOM19-009, INV-DOM20-013 | OD-A02-10 |
| C-A02-11 | Kapasitas Google Sheets | Sheets bukan DB utama; kuota dan syarat belum diperiksa; dataset minimum, retry dan indikator stale. | INV-DOM17-002, INV-DOM17-009 | OD-A02-11 |
| C-A02-12 | Konsinyasi: kepemilikan dan penyelesaian | Tentukan barang milik supplier, komisi/tempo, penggantian, retur dan settlement; WP-054 hanya kandidat. | INV-DOM05-007, INV-DOM11-008 | OD-A02-12 |
| C-A02-13 | Kredit vs alokasi bulanan | Ledger berbeda, tidak ada carry-over, limit atau potongan gaji otomatis sebelum kebijakan sah. | INV-DOM10-004, INV-DOM10-005, INV-DOM10-007 | OD-A02-13 |
| C-A02-14 | Split payment vs split bill | Split awal tunai+QRIS; kombinasi lain pending. Split bill tidak ditambahkan karena tidak disahkan pada prompt. | INV-DOM08-013 | OD-A02-14 |
| C-A02-15 | SYSTEM_ADMIN vs Admin bisnis | Tiga role baseline dokumen; empat role arah baru. Role teknis bukan akses bebas bisnis atau remote; permission final A-04/Batch B. | INV-DOM01-005, INV-DOM01-010, INV-DOM20-001 | OD-A02-15 |
| C-A02-16 | Remote support vs privasi | Opt-in, revoke, audit dan kredensial minimum; tidak ada backdoor, password universal, remote execution tersembunyi. | INV-DOM01-012, INV-DOM20-003, INV-DOM20-009 | OD-A02-16 |
| C-A02-17 | Rp0 vs keberlangsungan layanan | Target langganan software dalam batas penggunaan sah; biaya perangkat, internet, signing dan tenaga tidak diasumsikan nol. | INV-DOM17-009, INV-DOM20-011 | OD-A02-17 |
| C-A02-18 | Update vs kompatibilitas SQLite | Backup pra-update, migrasi bertahap, verifikasi paket dan rollback kompatibel; jangan downgrade buta. | INV-DOM16-011, INV-DOM20-008 | OD-A02-18 |
| C-A02-19 | Harga satuan pecahan vs integer uang | Integer rupiah atau skala fixed-point dipilih setelah fixture pembulatan dan total faktur; jangan float tanpa strategi. | INV-DOM03-001, INV-DOM05-004 | OD-A02-19 |
| C-A02-20 | Kapasitas tim vs cakupan hari pertama | Empat mahasiswa; estimasi legacy bukan janji. Prioritaskan integritas, reuse, tes perangkat, migrasi dan SOP; scope final perlu pengelola. | INV-DOM19-009, INV-DOM20-013 | OD-A02-20 |
| C-A02-21 | 52 paket repo vs 56 tracker | TASKS v0.4.0 berisi 52; WP-053–056 dilaporkan koordinator, belum diperiksa spreadsheet. Rekonsiliasi Batch C, tanpa perubahan sekarang. | INV-DOM05-007, INV-DOM11-003, INV-DOM17-012, INV-DOM20-012 | OD-A02-21 |
| C-A02-22 | Read-only Manajer vs kandidat akses tulis | WP-056 evaluasi, bukan izin. CT-04 tetap baseline; jika kebutuhan baru sah, change register dan review ancaman. | INV-DOM17-006, INV-DOM17-012 | OD-A02-22 |
| C-A02-23 | Express usulan vs HTTP existing | Baseline prompt menyebut Express; audit arsitektur sebelumnya mencatat HTTP Node existing tanpa bukti Express. Jangan mengganti framework; verifikasi A-03. | INV-DOM16-005 | OD-A02-23 |
| C-A02-24 | Snapshot bukti implementasi vs HEAD | Dokumen audit kode mengacu a30b184f…; HEAD 09d990f… diperiksa pada A-02 awal. Status statis historis tidak menjadi implementasi terverifikasi sekarang. | INV-DOM18-008, INV-DOM19-003 | OD-A02-24 |
| C-A02-25 | Export Excel overwrite race | GAP terdahulu menunjukkan check ownership sebelum rename; uji race pada fixture, jangan klaim insiden produksi atau perbaikan. | INV-DOM17-003 | OD-A02-25 |
| C-A02-26 | Observasi ringkasan vs bukti asli | 114 ID diterima; enam tanpa pasangan F dan F55/F69 tanpa bukti spesifik. Foto unik, izin dan pemetaan belum diverifikasi. | INV-DOM19-009 | OD-A02-26 |
| C-A02-27 | Topologi vs empat role | BIZ-24 tetap pertanyaan PC Admin/Kru Stok dan pola operasional; jumlah role tidak menentukan PC; identitas perangkat tidak membuktikan jumlah. | INV-DOM01-010, INV-DOM07-006, INV-DOM19-005 | OD-A02-27 |
| C-A02-28 | Faktur dan kode ambigu | NOT-001/039 serta NOT-017/030 tidak menjadi field final; konfirmasi makna jumlah/edisi/kode outlet atau klien. | INV-DOM05-003, INV-DOM07-001 | OD-A02-28 |
| C-A02-29 | Pareto dan NaN | Formula RitelTeam belum diketahui; NaN indikasi tampilan, penyebab belum diketahui. Rancang definisi metrik dan handling invalid. | INV-DOM13-005, INV-DOM14-001, INV-DOM14-002 | OD-A02-29 |
| C-A02-30 | Omzet dilaporkan dan kapasitas | Rp900 juta dilaporkan koordinator tanpa periode atau audit; tidak digunakan untuk perhitungan volume. Benchmark sintetis merupakan usulan. | INV-DOM19-001, INV-DOM19-004 | OD-A02-30 |

| Decision ID | Pertanyaan/keputusan | Pemilik review kandidat | Inventory | Status |
| --- | --- | --- | --- | --- |
| OD-A02-01 | Arsitektur dan operasional | David/Rahmat + pengelola | INV-DOM07-002, INV-DOM07-006 | PENDING VALIDATION; C-A02-01 |
| OD-A02-02 | Permission A-04 | David/Rahmat + pengelola | INV-DOM01-005, INV-DOM01-006 | PENDING VALIDATION; C-A02-02 |
| OD-A02-03 | SOP retur/refund/void | Pengelola + David | INV-DOM09-001, INV-DOM09-003, INV-DOM09-004 | PENDING VALIDATION; C-A02-03 |
| OD-A02-04 | SOP opname | Pengelola + David | INV-DOM06-008, INV-DOM06-009 | PENDING VALIDATION; C-A02-04 |
| OD-A02-05 | State machine recovery | Rahmat/Naazmi | INV-DOM08-015, INV-DOM16-001, INV-DOM16-002 | PENDING VALIDATION; C-A02-05 |
| OD-A02-06 | Metode HPP/pajak | Pengelola + David | INV-DOM03-004, INV-DOM03-010, INV-DOM05-004 | PENDING VALIDATION; C-A02-06 |
| OD-A02-07 | Formula dan pembulatan | Pengelola + David | INV-DOM03-009, INV-DOM03-011 | PENDING VALIDATION; C-A02-07 |
| OD-A02-08 | SOP pembayaran | Pengelola + Rahmat | INV-DOM08-013, INV-DOM08-014, INV-DOM11-006 | PENDING VALIDATION; C-A02-08 |
| OD-A02-09 | Prosedur koreksi | Pengelola + David | INV-DOM11-009, INV-DOM13-014 | PENDING VALIDATION; C-A02-09 |
| OD-A02-10 | Scope demo/production/commercial | David + pengelola | INV-DOM19-009, INV-DOM20-013 | PENDING VALIDATION; C-A02-10 |
| OD-A02-11 | Dataset, batas layanan | Rahmat/David | INV-DOM17-002, INV-DOM17-009 | PENDING VALIDATION; C-A02-11 |
| OD-A02-12 | SOP konsinyasi | Pengelola + David | INV-DOM05-007, INV-DOM11-008 | PENDING VALIDATION; C-A02-12 |
| OD-A02-13 | Kredit, alokasi, pelunasan | Pengelola + David | INV-DOM10-004, INV-DOM10-005, INV-DOM10-007 | PENDING VALIDATION; C-A02-13 |
| OD-A02-14 | SOP metode dan split | Pengelola | INV-DOM08-013 | PENDING VALIDATION; C-A02-14 |
| OD-A02-15 | Matriks teknis least privilege | David/Rahmat + pengelola | INV-DOM01-005, INV-DOM01-010, INV-DOM20-001 | PENDING VALIDATION; C-A02-15 |
| OD-A02-16 | Izin pemeliharaan | Pengelola + tim | INV-DOM01-012, INV-DOM20-003, INV-DOM20-009 | PENDING VALIDATION; C-A02-16 |
| OD-A02-17 | Evaluasi TOS/kuota | David | INV-DOM17-009, INV-DOM20-011 | PENDING VALIDATION; C-A02-17 |
| OD-A02-18 | Strategi distribusi dan schema | Rahmat/David | INV-DOM16-011, INV-DOM20-008 | PENDING VALIDATION; C-A02-18 |
| OD-A02-19 | Skala penyimpanan dan aturan rounding | David/Rahmat + pengelola | INV-DOM03-001, INV-DOM05-004 | PENDING VALIDATION; C-A02-19 |
| OD-A02-20 | Rencana kapasitas/scope | David | INV-DOM19-009, INV-DOM20-013 | PENDING VALIDATION; C-A02-20 |
| OD-A02-21 | Crosswalk paket Batch C | David | INV-DOM05-007, INV-DOM11-003, INV-DOM17-012, INV-DOM20-012 | PENDING VALIDATION; C-A02-21 |
| OD-A02-22 | Kebutuhan dan approval pengelola | Pengelola + David | INV-DOM17-006, INV-DOM17-012 | PENDING VALIDATION; C-A02-22 |
| OD-A02-23 | Verifikasi stack | Rahmat | INV-DOM16-005 | PENDING VALIDATION; C-A02-23 |
| OD-A02-24 | Audit file/simbol A-03 | Naazmi/Rahmat | INV-DOM18-008, INV-DOM19-003 | PENDING VALIDATION; C-A02-24 |
| OD-A02-25 | Remediasi dan reproduksi | Rahmat/Naazmi | INV-DOM17-003 | PENDING VALIDATION; C-A02-25 |
| OD-A02-26 | Verifikasi evidence | David/Naazmi | INV-DOM19-009 | PENDING VALIDATION; C-A02-26 |
| OD-A02-27 | Inventaris fisik | Pengelola + David | INV-DOM01-010, INV-DOM07-006, INV-DOM19-005 | PENDING VALIDATION; C-A02-27 |
| OD-A02-28 | Kontrak identitas faktur/kode | Pengelola | INV-DOM05-003, INV-DOM07-001 | PENDING VALIDATION; C-A02-28 |
| OD-A02-29 | Definisi analitik dan uji | David/Rahmat | INV-DOM13-005, INV-DOM14-001, INV-DOM14-002 | PENDING VALIDATION; C-A02-29 |
| OD-A02-30 | Beban nyata dan benchmark | David/Naazmi | INV-DOM19-001, INV-DOM19-004 | PENDING VALIDATION; C-A02-30 |

27 ketidakpastian sumber A-01 berikut dipertahankan; register keputusan A-02 melengkapi, bukan mengganti U-ID.

| U-ID | Ketidakpastian A-01 | Detail | Status sumber |
| --- | --- | --- | --- |
| U-01 | Asli bukti dan crosswalk | Seluruh foto dan pasangan F–OBS belum diverifikasi. | PENDING VALIDATION |
| U-02 | Duplikasi | Tiga pasangan/grup serupa; hash dan jumlah unik belum diketahui. | PENDING VALIDATION |
| U-03 | Jenis bukti tahap kedua | 99 foto dilaporkan, OBS2-063 referensi eksternal; konfirmasi jenis berkas. | PENDING VALIDATION |
| U-04 | Faktur | NOT-001 dan NOT-039 makna jumlah/edisi faktur belum jelas. | PENDING VALIDATION |
| U-05 | Kode | NOT-017/030 pembentukan kode outlet/klien belum jelas. | PENDING VALIDATION |
| U-06 | Harga | HPP, markup, margin, presisi dan pembulatan belum final. | PENDING VALIDATION |
| U-07 | Pajak | Status perpajakan, tarif, faktur dan dasar pajak belum disahkan. | PENDING VALIDATION |
| U-08 | Diskon | Kewenangan, kombinasi promo, grosir, harga kelompok dan open price. | PENDING VALIDATION |
| U-09 | Konsinyasi dan tempo | Pengakuan kewajiban, jatuh tempo, retur dan kompensasi. | PENDING VALIDATION |
| U-10 | Opname | Reset, pembatasan transaksi, cutoff, petugas dan persetujuan. | PENDING VALIDATION |
| U-11 | Mutasi | Multi-outlet direncanakan tetapi belum aktif; jangan mengasumsikan jaringan. | PENDING VALIDATION |
| U-12 | Card | Kategori transfer, QRIS, EDC dan bukti eksternal/rekonsiliasi. | PENDING VALIDATION |
| U-13 | Member | Limit kredit, alokasi, carry-over, pelunasan, potongan gaji dan privasi. | PENDING VALIDATION |
| U-14 | Setoran | Formula, arus negatif, poin yang belum digunakan dan kas keluar. | PENDING VALIDATION |
| U-15 | Retur | Batas dan otorisasi retur/refund/void, referensi transaksi asli. | PENDING VALIDATION |
| U-16 | Pareto | Formula dan algoritme rekomendasi tidak diketahui. | PENDING VALIDATION |
| U-17 | NaN | Penyebab teknis tidak diketahui. | PENDING VALIDATION |
| U-18 | Hardware | Identitas perangkat bukan jumlah PC; model/driver dan kompatibilitas belum diuji. | PENDING VALIDATION |
| U-19 | Recovery | AutoSave tidak membuktikan durabilitas seluruh state. | PENDING VALIDATION |
| U-20 | Akses teknis | Empat role target vs tiga role baseline; remote support belum diizinkan. | PENDING VALIDATION |
| U-21 | Integrasi | Kuota, biaya, privasi, last sync dan akses online belum diverifikasi. | PENDING VALIDATION |
| U-22 | Migrasi | Format ekspor lengkap, saldo awal, masa langganan dan izin data belum diketahui. | PENDING VALIDATION |
| U-23 | Scope dan jadwal | Demo 14 Desember dan go-live Januari bersyarat; aktivasi bertahap belum ditetapkan. | PENDING VALIDATION |
| U-24 | Benchmark | Target kapasitas belum diuji. | PENDING VALIDATION |
| U-25 | Snapshot | SHA baru dilaporkan berbeda dari baseline dokumen 3 Desember; HEAD tidak diperiksa. | PENDING VALIDATION |
| U-26 | Izin dan metode lapangan | Durasi, narasumber, izin screenshot dan prosedur aktual belum tercatat. | PENDING VALIDATION |
| U-27 | Shortcut/struk | Daftar shortcut, informasi wajib struk, printer dan template perlu persetujuan. | PENDING VALIDATION |


## 26. Unmapped Sources and Limitations

| Sumber belum dipetakan | Alasan | Tindak lanjut |
| --- | --- | --- |
| OBS1-012 | Ekspor laporan pembelian ke Excel — belum ada F yang tepat pada A-01 | Verifikasi asli/rekonsiliasi A-01; jangan menaikkan status |
| OBS1-013 | Laporan barang dibeli — belum ada F yang tepat pada A-01 | Verifikasi asli/rekonsiliasi A-01; jangan menaikkan status |
| OBS1-014 | Rincian kuantitas pembelian — belum ada F yang tepat pada A-01 | Verifikasi asli/rekonsiliasi A-01; jangan menaikkan status |
| OBS2-010 | Laporan barang dibeli tanpa hasil. — belum ada F yang tepat pada A-01 | Verifikasi asli/rekonsiliasi A-01; jangan menaikkan status |
| OBS2-015 | Pemilihan departemen. — belum ada F yang tepat pada A-01 | Verifikasi asli/rekonsiliasi A-01; jangan menaikkan status |
| OBS2-079 | Detail transaksi kredit member. — belum ada F yang tepat pada A-01 | Verifikasi asli/rekonsiliasi A-01; jangan menaikkan status |

Dua F (F55/F69) memiliki pemetaan target tetapi bukti asal tetap MAPPING PENDING. A-01 menyebut dugaan duplikasi OBS2-061/070, 089/099, 064/067; jangan menghapus ID. Observasi asli, izin, durasi, narasumber, data ekspor dan topologi belum diperiksa. Empat dokumen repo (DECISIONS, AGENTS, README, CONTEXT) hanya cuplikan yang masih tersedia; keputusan granular perlu dibuka saat review. Tidak memeriksa spreadsheet. Tidak melakukan audit kode A-03 atau pengujian, tidak menjamin keandalan atau kuota gratis. Pemetaan semantik manual masih memerlukan review; coverage ID tidak setara pemenuhan requirement. Relasi requirement lama pada FEATURES bisa berisi konteks/dependensi; crosswalk langsung di sini tidak mengeklaim pemenuhan. Relasi WP adalah kandidat. Beberapa kemampuan kelompok memiliki status PARTIAL karena hanya subset historis yang dilaporkan, bukan konfirmasi seluruh kelompok.


## 27. Handover to A-03

Setelah review A-02, audit A-03 pada satu HEAD terverifikasi: cari path/simbol/schema/API/UI/tes per INV, mulai dari P0 uang/stok/akses/recovery/sandbox dan risiko Excel. Bukti statis, test code, tes yang benar-benar dijalankan, hardware dan approval dipisah. Untuk UNKNOWN cari cakupan relevan sebelum menyatakan NOT IMPLEMENTED CONFIRMED; untuk PARTIAL identifikasi subset tepat. Catat SHA/path/line, status target, reuse existing, risiko, kontrak dan tes. A-04 rekonsiliasi keputusan/izin; Batch B desain; Batch C backlog 52+4 kandidat. Jangan mulai A-03 sebelum review. Tidak ada perubahan kode/dokumen lain sekarang.


## 28. Quality Gate

| Pemeriksaan | Hasil | Bukti / alasan |
| --- | --- | --- |
| 20 domain | PASS | 20 heading dan register; 501 butir terwakili |
| ID inventaris unik | PASS | 201 ID unik |
| ADD seluruhnya dipetakan | PASS | 30/30 relasi kandidat |
| F seluruhnya dipetakan/disposisi | PASS | 86/86 target; F58 eksternal dan dua bukti persis pending |
| NOT seluruhnya dipetakan/disposisi | PASS | 44/44 target/keputusan, ambigu ditandai |
| BIZ/DEMO dipertahankan | PASS | 25/25 dan 24/24; makna historis tetap |
| Requirement dan FEAT tersedia dipetakan | PASS | 112/112 dan 103/103 secara struktural; semantik belum disahkan |
| Tidak ada sumber hilang akibat deduplikasi | PARTIAL | 501 butir, register F/NOT/ADD/BIZ/DEMO/REQ/FEAT/GAP utuh; enam OBS belum terhubung, semantik perlu review |
| Identifier historis tidak diubah | PASS | Namespace INV baru; source hash cocok |
| Referensi silang ID valid | PASS | Set ID sumber dan target diperiksa programatis; referensi naratif/review semantik tetap diperlukan |
| SYSTEM_ADMIN | PASS | DOM-01, DOM-20, §11–12 |
| Developer Control Center Rp0 | PASS | DOM-20, §12; kandidat, syarat belum diverifikasi |
| Struk/printer | PASS | DOM-15, DOM-08; ADD-013/014 |
| Shortcut | PASS | DOM-15 dan §14; kandidat |
| Progress | PASS | DOM-15, DOM-19 |
| AutoSave/crash recovery | PASS | DOM-08, DOM-16 |
| Pareto/Last Pareto | PASS | DOM-14, §16; F58 eksternal |
| Multi-outlet/mutasi | PASS | DOM-07; aktivasi ditunda |
| Retur pembelian/penjualan | PASS | DOM-09; SOP pending |
| Kredit/utang/piutang | PASS | DOM-10/11 terpisah dari alokasi |
| Rekonsiliasi laporan | PASS | DOM-13/19 |
| Keandalan jangka panjang | PASS | DOM-19 dan §13; NOT RUN |
| Update/rollback | PASS | DOM-16/20 |
| BCP/DRP | PASS | DOM-16 dan §13 |
| Emergency Account Recovery | PASS | DOM-01, DOM-20 alias |
| Demo/Production/Commercial dipisah | PASS | §18, target per ID |
| Status dimensi terpisah | PASS | Tabel status per capability |
| Tidak klaim audit palsu | PASS | Status historis/reported; A-03 belum dimulai |
| Tidak klaim tes palsu | PASS | Semua AC kandidat; NOT RUN |
| Tidak mengarang approval pengelola | PASS | BIZ pending, scope bukan SOP |
| Catatan akses sumber jujur | PASS | §4, 12 blob cocok, 4 cuplikan, observasi dan prompt lokal |
| Pembacaan repository SHA konsisten | PASS | 16 hasil fetch sebelumnya terpin SHA; 12 blob lokal cocok |
| Coverage sumber tak tersedia tidak diberi PASS | PASS | Foto asli/akses spreadsheet tidak diperiksa; semantik PARTIAL |
| Review semantik lintas sumber | PARTIAL | Manual crosswalk disusun; review pengelola dan koordinator belum dilakukan |
| Verifikasi foto asli/hash/observasi lapangan | NOT RUN | Sumber asli tidak tersedia |
| Audit kode dan pengujian runtime | NOT RUN | Cakupan A-03 / tahap pengujian |
| Kesesuaian spreadsheet 56 WP | NOT RUN | Laporan koordinator saja; Batch C |

Ringkasan: PASS=32, PARTIAL=2, FAIL=0, NOT RUN=3. PASS pada kelengkapan dokumen tidak berarti production readiness.


## 29. References

Repository: https://github.com/ViDJeagerJaques/pos-minimarket-kampus; [commit HEAD saat pemeriksaan awal A-02](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/commit/09d990f56f157328da40327a3cff90b8c2cf4bc2). Semua path repo di §4 diikat SHA tersebut. Snapshot historis kode GAP: a30b184f8a4eedf10ba465530d3f3e62a089d5a7; PR #59 dan evidence E-ID dalam GAP-ANALYSIS. Tidak menyatakan audit kode terbaru selesai.

- [PROJECT-CONTEXT.md](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/09d990f56f157328da40327a3cff90b8c2cf4bc2/PROJECT-CONTEXT.md) — versi 0.1.1; Git blob `0399229e7b3885a9f5aac9c099aae6248fba7eea`.

- [docs/product/REQUIREMENTS.md](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/09d990f56f157328da40327a3cff90b8c2cf4bc2/docs/product/REQUIREMENTS.md) — versi 0.1.1; Git blob `f3bdd71c518ae93d627577ae2a55b78384be4591`.

- [docs/product/FEATURES.md](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/09d990f56f157328da40327a3cff90b8c2cf4bc2/docs/product/FEATURES.md) — versi 0.1.1; Git blob `dae9359e88cba1550ce9eb4e868d3e707adf8a62`.

- [docs/product/PRD.md](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/09d990f56f157328da40327a3cff90b8c2cf4bc2/docs/product/PRD.md) — versi 0.4.0; Git blob `0b1e027f8d18b18a7115cf9fbada667ff0f729d1`.

- [docs/architecture/DATABASE.md](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/09d990f56f157328da40327a3cff90b8c2cf4bc2/docs/architecture/DATABASE.md) — versi 0.3.0; Git blob `24a4df90458188e47f7105bd537eee4e1104a676`.

- [docs/architecture/ARCHITECTURE.md](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/09d990f56f157328da40327a3cff90b8c2cf4bc2/docs/architecture/ARCHITECTURE.md) — versi 0.3.0; Git blob `3a04ae585a9e02702db0335c3d1fc046e00b1395`.

- [docs/security/AUTHORIZATION.md](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/09d990f56f157328da40327a3cff90b8c2cf4bc2/docs/security/AUTHORIZATION.md) — versi 0.3.0; Git blob `0ddd8921831081802061e617e903fe6f03917580`.

- [docs/product/TASKS.md](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/09d990f56f157328da40327a3cff90b8c2cf4bc2/docs/product/TASKS.md) — versi 0.4.0; Git blob `4cf966af3cf5f03ef4c6e4964b1ee281647a0fc1`.

- [docs/product/ROADMAP.md](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/09d990f56f157328da40327a3cff90b8c2cf4bc2/docs/product/ROADMAP.md) — versi 0.1.1; Git blob `92998f42aa4cc3c60e7c04f839e1a5244a4a89cb`.

- [docs/research/GAP-ANALYSIS.md](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/09d990f56f157328da40327a3cff90b8c2cf4bc2/docs/research/GAP-ANALYSIS.md) — versi 0.1.1; Git blob `8780776ddca3334fdba243c4889b9872006d0a47`.

- [docs/research/OBSERVATION-CHECKLIST.md](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/09d990f56f157328da40327a3cff90b8c2cf4bc2/docs/research/OBSERVATION-CHECKLIST.md) — versi 0.1.1; Git blob `a397fc03b02e8e4b38b7f6dade2f522d4abc4e4b`.

- [docs/HANDOVER.md](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/09d990f56f157328da40327a3cff90b8c2cf4bc2/docs/HANDOVER.md) — versi 0.1.1; Git blob `81fdcfa18e962e433fb1fc8b6da9bf3fc6cf6fba`.

- [docs/product/DECISIONS.md](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/09d990f56f157328da40327a3cff90b8c2cf4bc2/docs/product/DECISIONS.md) — versi 0.2.3; Git blob `4731d02d67e0fb6b1ee9ff40b6fe3147c4f01f8c`.

- [AGENTS.md](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/09d990f56f157328da40327a3cff90b8c2cf4bc2/AGENTS.md) — versi Tidak tercantum pada cuplikan; Git blob `6601696985551c1b97b3d295115475e0c17c0086`.

- [README.md](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/09d990f56f157328da40327a3cff90b8c2cf4bc2/README.md) — versi Tidak tercantum pada cuplikan; Git blob `99f96ba4ad43db046ae7986471dd829c33ee454c`.

- [CONTEXT.md](https://github.com/ViDJeagerJaques/pos-minimarket-kampus/blob/09d990f56f157328da40327a3cff90b8c2cf4bc2/CONTEXT.md) — versi 0.1.0; Git blob `35824d98c90fc9368e335605d04f7c85c7c9cc29`.

Sumber lokal: OBSERVATION-RESULTS.md v0.1.1 (8 Desember 2026), master prompt A-02, klarifikasi koordinator 52/56 WP. Spreadsheet referensi: https://docs.google.com/spreadsheets/d/1D9luf6n2STOOsTSR3lOkdUTf2WmD4NPe7K51hcRqT9o/edit — NOT CHECKED pada A-02. Tidak ada sumber eksternal Pareto baru yang diperiksa; F58 hanya catatan A-01.


## 30. Revision History

| Versi | Tanggal | Perubahan | Status |
| --- | --- | --- | --- |
| 0.1.0 | 8 Desember 2026 | Inventaris kanonis 20 domain, crosswalk legacy/observasi/ADD, register konflik dan gate; baseline 52 WP + 4 kandidat koordinator; review A-03/A-04/B/C masih pending. | DRAFT |

