# AUTHORIZATION — SAM Mart POS V2

> **Draf paket `B-08` — bukan dokumen aktif.** Berkas ini disusun dari audit langsung `backend/src/auth/`, `backend/src/http/app.ts`, `frontend/src/app/navigation.ts`, dan draf prasyarat `B-04`–`B-07` pada `master` `01b3e0a`. Dokumen aktif tetap [`AUTHORIZATION.md`](../../../security/AUTHORIZATION.md) `v0.3.0` sampai koordinator menyetujui integrasi. **Tidak ada perubahan kode atau migrasi role pada paket ini**, dan izin yang belum disahkan tetap berstatus `PENDING` (efektif `DENY` saat runtime).

## 1. Document Control

| Atribut | Nilai |
| --- | --- |
| Document | Authentication, RBAC, Ownership & Authorization — SAM Mart POS V2 |
| Project | SAM Mart POS (SAM Mart Universitas Muhammadiyah Riau) |
| Version | `0.4.0-DRAFT` — kandidat pengganti [`AUTHORIZATION.md`](../../../security/AUTHORIZATION.md) `v0.3.0` |
| Status | `DRAFT` — menunggu review koordinator & pengesahan `BIZ-21/22/24` |
| Last Updated | 2026-12-14 |
| Document Owner | Rahmat (Backend & Security) & David (Koordinator) |
| Paket | `B-08` — Master Prompt Library v2.0; prasyarat `B-04`, `B-05`, `B-06`, `B-07` |
| Disusun oleh | AI agent (sesi Antigravity) atas penugasan pengguna 2026-12-14; reviewer: koordinator |
| Lokasi draf | `docs/planning/v2/drafts/AUTHORIZATION.md` |
| Lokasi target | `docs/security/AUTHORIZATION.md`, setelah review dan instruksi integrasi |
| Baseline HEAD | `01b3e0a8ed07eff8e4fb5008a8356df7af49e8bc` (`master` == `origin/master`; branch kerja `docs/b-08-authorization`) |
| Baseline audit Batch A | `09d990f56f157328da40327a3cff90b8c2cf4bc2` |
| Prasyarat | [`DECISIONS.md`](DECISIONS.md) (`B-04`), [`PRD.md`](PRD.md) (`B-05`), [`DATABASE.md`](DATABASE.md) (`B-06`), [`ARCHITECTURE.md`](ARCHITECTURE.md) (`B-07`) |

## 2. AS-IS Role and Permission Audit

Audit statis pada commit `01b3e0a8ed07eff8e4fb5008a8356df7af49e8bc` memverifikasi fakta kode berikut:
1. **Skema Role (`backend/db/migrations/0001_core_schema.sql:28`):** `role TEXT NOT NULL CHECK (role IN ('ADMIN', 'CASHIER'))`. Role `STOCK_CREW` dan `SYSTEM_ADMIN` belum ada dan ditolak skema.
2. **Password & Sesi (`backend/src/auth/password.ts`, `bootstrap.ts`, `service.ts`):** Memakai Node `crypto.scrypt` berformat `scrypt$16384$8$1$<salt>$<hash>` dengan *timing-safe comparison*; `sessions.token_digest` disimpan sebagai `BLOB(32)`. Bootstrap admin pertama (`bootstrap.ts:63-106`) memeriksa `active = 1` dan `password_hash != 'DEMO_LOCKED_NO_LOGIN'`.
3. **Audit & Redaksi (`backend/src/auth/audit.ts:20-55`):** `MAX_DETAILS_JSON_LENGTH = 2000`, `MAX_TEXT_LENGTH = 200`, melarang sandi/hash/token masuk `details`.
4. **Route Enforcement (`backend/src/http/app.ts`):**
   - `POST /shifts/open`, `POST /checkouts/prepare`, `POST /checkouts/commit`: khusus `["CASHIER"]` (`app.ts:485, 526, 532`).
   - **Konflik `CF-05` (`app.ts:547-550`):** `GET /checkouts/:attemptKey` mengizinkan `["ADMIN", "CASHIER"]`; kepemilikan pada layer service harus diverifikasi ketat agar `ADMIN` tidak membaca detail sensitif tanpa izin.
   - **Konflik `CF-13` (`app.ts:794-804`):** `POST /users/:id/password` mengizinkan `["ADMIN"]` memanggil `auth.resetUserPassword(...)`, bertentangan dengan addendum lama `BUG-207` yang menyebut tidak ada reset sandi akun lain.
5. **Navigasi Frontend (`frontend/src/app/navigation.ts:29-53`):** `NAV_BY_ROLE` hanya mendefinisikan `CASHIER` dan `ADMIN`, dengan komentar eksplisit bahwa menyembunyikan menu hanya membantu navigasi.

## 3. Target Roles and Actors

| Aktor / Role | Kanal | Status Saat Ini | Fungsi Target V2 | Batasan Mutlak |
| --- | --- | --- | --- | --- |
| `CASHIER` | Desktop Lokal | Aktif | Shift sendiri, scan/checkout, cetak/reprint struk, kas/member sesuai scope | Tidak boleh CRUD master/harga atau ambil alih shift orang lain |
| `ADMIN` | Desktop Lokal | Aktif | Master produk/harga/supplier, penerimaan, koreksi stok, laporan, akun bisnis, audit | Tidak otomatis boleh override shift aktif (`CF-05`) |
| `STOCK_CREW` | Desktop Lokal | Belum aktif (`BIZ-21/24`) | Dashboard stok, barang, penerimaan, opname/expiry sesuai grant | Menunggu migrasi skema & `BIZ-21/24`; tidak akses kasir/keuangan |
| `SYSTEM_ADMIN` | Desktop Lokal | Belum ada (`GAP-V2-005`) | Kesehatan sistem lokal, diagnostik minimal, backup/restore berotorisasi, recovery akun darurat, update | Bukan superuser; **dilarang** ubah uang/stok, hapus histori, atau akses PII default |
| `Manajer` | Online (Looker/Sheets) | Belum ada | Read-only rincian operasional sesuai dataset terizin | Read-only mutlak (`CT-04`); `V2-WP-056` ditahan |
| `Owner` | Online (Looker/Sheets) | Belum ada | Read-only ringkasan & agregat performa | Read-only mutlak (`CT-04`); tidak ada PII mentah |
| `Developer Portal` | Portal Teknis Eksternal | Belum ada (`COMMERCIAL`) | Registrasi `installation_id`, heartbeat, status kesehatan minimal (`CT-06`) | Autentikasi terpisah; tidak ada remote write/exec ke DB toko |

## 4. Permission Model

Lima semantik izin dipertahankan dari `AUTHORIZATION.md` `v0.3.0` §3:
- **`ALLOW`:** Diizinkan secara eksplisit untuk role dan guard terkait (tetap tunduk pada autentikasi & validasi input).
- **`DENY`:** Dilarang mutlak; backend mengembalikan `403 Forbidden` tanpa mutasi.
- **`CONDITIONAL`:** Diizinkan hanya bila kondisi kepemilikan (*ownership*), state shift, atau gate rilis terpenuhi; bila tidak terpenuhi wajib `DENY`.
- **`PENDING`:** Menunggu pengesahan aturan bisnis/keputusan (`BIZ-*`, `DR-V2-*`); **wajib `DENY` saat runtime** sampai disahkan.
- **`NOT APPLICABLE`:** Role/kanal tidak relevan untuk operasi tersebut; tidak pernah memberi akses.

## 5. Resource Operation Matrix

Seluruh **92 aturan existing `PERM-001`..`PERM-092`** pada `AUTHORIZATION.md` `v0.3.0` §4 dipertahankan kanonis (ditambah kolom **`Target SYSTEM_ADMIN`** yang bernilai `DENY` untuk seluruh operasi bisnis `PERM-008`..`PERM-075`, `PERM-084`..`PERM-087`, `PERM-092`, serta `CONDITIONAL`/`PENDING` hanya pada operasi teknis terbatas). Tambahan **6 aturan V2 (`PERM-093`..`PERM-098`)** dirinci di bawah ini:

| Permission ID | Operasi | `ADMIN` | `CASHIER` | `STOCK_CREW` | `SYSTEM_ADMIN` | `Manajer` / `Owner` | Kondisi / Aturan | Requirement |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `PERM-001`..`PERM-007` | Autentikasi, sesi, ubah/reset sandi | `ALLOW`/`PENDING` (`007`) | `ALLOW`/`DENY` | `PENDING` | `PENDING` (`001`–`003`) / `DENY` (`004`–`007`) | `NOT APPLICABLE` | `PERM-007` (`resetUserPassword`) menunggu resolusi `CF-13`; `SYSTEM_ADMIN` tidak kelola akun bisnis rutin | `FR-044`, `NFR-03` |
| `PERM-008`..`PERM-038` | Katalog, harga, supplier, receiving, opname, batch | `ALLOW`/`CONDITIONAL`/`PENDING` | `CONDITIONAL` (`008`, `031`) / `DENY` | `PENDING` | **`DENY`** | `CONDITIONAL` (agregat baca) / `DENY` | `SYSTEM_ADMIN` dilarang ubah harga, master, penerimaan, atau saldo stok | `FR-001`..`024`, `BR-01`..`10` |
| `PERM-039`..`PERM-055` | Shift, checkout, pembayaran, struk, retur | `CONDITIONAL` (`040`, `042`, `050`) / `DENY` | `CONDITIONAL` / `PENDING` | **`DENY`** | **`DENY`** | `CONDITIONAL` (`040`, `042`, `050`) / `DENY` | `PERM-049` (`GET /checkouts/:key`) dibatasi owner (`CF-05`); `PERM-053..055` `DEFERRED` | `FR-025`..`033`, `FR-050` |
| `PERM-056`..`PERM-071` | Member, kredit, alokasi, kas keluar, setoran | `PENDING` | `PENDING` / `CONDITIONAL` | **`DENY`** | **`DENY`** | `CONDITIONAL` (agregat baca) / `DENY` | Tidak ada akses tulis kas/piutang/alokasi untuk `STOCK_CREW` & `SYSTEM_ADMIN` | `FR-034`..`041`, `FR-056`..`065` |
| `PERM-072`..`PERM-083` | Dashboard, laporan, audit, printer, backup, sync | `ALLOW`/`CONDITIONAL`/`PENDING` | `CONDITIONAL` (`073`) / `DENY` | `PENDING` (`072`, `073`) / `DENY` | `PENDING` (`079`–`081`) / `DENY` (`072`–`078`) | `NOT APPLICABLE` | `PERM-081` restore operasional wajib persetujuan & stop writer | `FR-045`..`049`, `FR-066`..`069`, `FR-107` |
| `PERM-084`..`PERM-092` | Online dataset, remote approve (`DENY`), env, delete | `DENY`/`PENDING` | `DENY` | `DENY` | `DENY` | `CONDITIONAL` (`084`, `085`) / `DENY` (`086`, `087`) | `PERM-087` (`APPROVE remotely`) & `PERM-092` (`DELETE final`) tetap **`DENY`** mutlak | `CT-04`, `BR-19`, `NFR-02` |
| `PERM-093` | `VIEW system health & minimal diagnostics` | `CONDITIONAL` | `DENY` | `DENY` | `PENDING` (target hari-1) | `NOT APPLICABLE` | Status DB, disk, backup, sync, printer; tanpa PII/secret | `FR-108`, `ADD-010`, `ADD-018` |
| `PERM-094` | `EXECUTE emergency account recovery` | `DENY` | `DENY` | `DENY` | `PENDING` (wajib hari-1, §11.5) | `NOT APPLICABLE` | Token hash sekali pakai + prosedur terotorisasi; teraudit di `audit_log` | `FR-077`, `ADD-026`, `DR-V2-020` |
| `PERM-095` | `EXPORT redacted support bundle` (`COMMERCIAL`) | `DENY` | `DENY` | `DENY` | `PENDING` (`COMMERCIAL`) | `NOT APPLICABLE` | Redaksi wajib atas sandi/token/PII; bukan syarat produksi hari-1 | `INV-DOM20-003`, `ADD-021` |
| `PERM-096` | `MANAGE feature flags` (`POST-LAUNCH`) | `DENY` | `DENY` | `DENY` | `PENDING` (`POST-LAUNCH`) | `NOT APPLICABLE` | Dicatat ke `audit_log` dengan alasan | `ADD-019`, `INV-DOM20-004` |
| `PERM-097` | `MANAGE DCC registration & consent` (`COMMERCIAL`) | `CONDITIONAL` (persetujuan pemilik) | `DENY` | `DENY` | `PENDING` (`COMMERCIAL`) | `NOT APPLICABLE` | Opt-in consent & pencabutan token; telemetri `CT-06` saja | `ADD-023`, `DR-V2-022` |
| `PERM-098` | `CONFIRM close guard` (`pos:confirm-close`) | `CONDITIONAL` | `CONDITIONAL` | `CONDITIONAL` | `CONDITIONAL` | `NOT APPLICABLE` | Memeriksa proses aktif sebelum keluar (`DR-V2-006`) | `FR-109`, `GAP-V2-004` |

## 6. Ownership and Scope

1. **Kepemilikan Shift & Checkout:** Shift dibuka oleh `CASHIER A` terikat ke `shifts.cashier_id = A` (`UNIQUE(id, cashier_id)`). Kasir B, `ADMIN`, `STOCK_CREW`, dan `SYSTEM_ADMIN` tidak dapat menimpa `cashier_id` lewat payload. `actor` selalu diambil dari token sesi backend, bukan dari field klien.
2. **Lookup Pasca-Tutup Shift & Konflik `CF-05`:** Pemilik `attempt_key` tetap berhak membaca status transaksi miliknya pasca-tutup shift untuk recovery (`POS-04.02`). Untuk `GET /checkouts/:attemptKey` (`app.ts:547-550`), akses `ADMIN` dibatasi pada cakupan laporan/audit yang disahkan dan tetap ditolak untuk mengambil alih atau me-commit checkout.
3. **Proyeksi Field (`Field-Level Scope`):** Role `CASHIER` dan `STOCK_CREW` tidak menerima field sensitif (mis. `password_hash`, data gaji member, atau harga beli jika dibatasi `FR-024`).

## 7. Approval Workflows

Setiap aksi berisiko tinggi (perubahan harga jual, diskon di luar batas/pengecualian, koreksi selisih opname, kas keluar supplier, penetapan limit kredit/alokasi member, retur/refund, restore operasional, dan migrasi) mengikuti pola **Maker → Checker**:
1. Pembuat mengajukan proposal dengan `payload_hash` (SHA-256) dan `version` pada tabel `approvals`.
2. Pemberi persetujuan berizin menyetujui/menolak; **self-approval ditolak secara default** kecuali aturan SOP eksplisit disahkan.
3. Saat commit, backend memverifikasi ulang `approval_id`, `payload_hash`, `state = APPROVED`, dan `actor` di dalam transaksi `BEGIN IMMEDIATE` lalu menandainya `CONSUMED`. Perubahan nominal/objek membatalkan persetujuan. **Tidak ada persetujuan jarak jauh (`CT-04`).**

## 8. Account and Session Lifecycle

- **Bootstrap Admin Pertama (`bootstrap.ts`):** Hanya berjalan bila belum ada admin aktif; wajib dilakukan oleh operator berwenang lokal, tanpa sandi default/tetap.
- **Sesi & Rate Limit (`NFR-03`):** Token sesi acak disimpan sebagai `token_digest BLOB(32)`. Logout, deaktivasi akun, perubahan role, atau perubahan sandi mencabut sesi terkait secara atomik **tanpa mengubah kepemilikan shift aktif**. Rate limiter login ditargetkan persisten di SQLite agar bertahan lintas restart.
- **Proteksi Admin Terakhir & Konflik `CF-13`:** Sistem wajib menolak penonaktifan admin aktif terakhir. Kebijakan `auth.resetUserPassword` (`app.ts:794-804`) ditahan sebagai `PENDING` sampai pemiliknya menetapkan syarat approval dan pencabutan sesi target.

## 9. Emergency Recovery

Sesuai keputusan koordinator 2026-12-13 (`PROJECT-CONTEXT.md` §11.5), pemulihan akun admin darurat (`FR-077`, `INV-DOM01-003`, `ADD-026`) **wajib tersedia sebelum produksi**:
- **Mekanisme & Penerbitan Offline Terotorisasi:** Menggunakan `emergency_recovery_tokens` (hash SHA-256, kedaluwarsa singkat, sekali pakai, terikat ke `target_user_id`), dicatat ke `audit_log`. Pemulihan **tidak boleh** bergantung hanya pada token serah terima yang kedaluwarsa: apabila akun `ADMIN` tidak dapat login dalam mode offline, penerbitan atau pembaruan token darurat dilakukan secara **lokal offline oleh `SYSTEM_ADMIN` / operator berwenang dengan kehadiran fisik & otorisasi pengelola** (melalui alur terotorisasi atau CLI lokal teraudit) tanpa membuka akses ubah uang/stok.
- **Larangan Mutlak (`B-08-AC-03`):** Dilarang keras membuat *backdoor*, *password universal*, akun tersembunyi, atau bypass login. Token yang sudah dipakai atau dicabut (`revoked_at_ms`) langsung tidak berlaku, dan tersedia prosedur fallback offline lokal bila portal tidak aktif.

## 10. SYSTEM_ADMIN Boundaries

Role `SYSTEM_ADMIN` (`DR-V2-019`, `DR-V2-020`, `ADD-017`, `ADD-022`) adalah akun pemeliharaan teknis terbatas, **bukan superuser**:
- **Diizinkan (setelah `BIZ-21` disahkan):** Melihat System Control Center lokal (`FR-108`), mengekspor diagnostik teredaksi, menjalankan backup/restore terotorisasi (`FR-107`, dengan persetujuan pengelola & writer berhenti), dan memicu recovery akun darurat (`FR-077`).
- **Dilarang Mutlak:** Menulis atau mengubah `sales`, `sale_items`, `payments`, `inventory_movements`, `cash_movements`, `member_receivables`, `allocation_entries`, menghapus `audit_log`, atau membaca PII member secara default.

## 11. Online Read-only Profiles

- **Profil Manajer (5 kelompok) & Owner (3 kelompok) (`V2-WP-043` kandidat):** Menggunakan autentikasi akun platform Google/Looker terpisah (bukan tabel `users` lokal). Sumber data Owner (agregat omzet, performa, target yang disahkan) dipisahkan mutlak dari rincian Manajer (operasional, produk, pembayaran, stok/margin bila disahkan, status sinkronisasi) tanpa drill-through ke PII member, kredensial, atau detail kasir (`NEG-01`); filter visual dashboard **tidak** dianggap kontrol keamanan.
- **Larangan Remote Write (`CT-04`, `BIZ-22`, `DR-V2-021`):** Seluruh aksi tulis atau persetujuan dari Manajer/Owner ditolak (`PERM-087 = DENY`), dan target penjualan hanya dibaca dari sumber terotorisasi tanpa remote edit. `V2-WP-056` tetap berstatus evaluasi, bukan izin implementasi. Indikator `lastAckAtMs` / `lastSuccessSyncAt` wajib tampil agar data *stale* terlihat jelas, dan klaim kuota gratis/ToS tetap ditahan hingga diverifikasi (`NEG-02`).

## 12. Developer Portal Access

Berstatus **`COMMERCIAL`** (`ADD-023`, `DR-V2-022`):
- Menggunakan autentikasi portal pengembang terpisah dari akun toko, dengan isolasi data per-tenant (`installation_id`).
- Setiap instalasi memakai token perangkat terpisah yang dapat dirotasi dan dicabut (*revocation*) kapan saja, dan **tidak** pernah disimpan plaintext di repository/log.
- Hanya menerima telemetri outbound minimal (`CT-06`: `installation_id`, versi, `last_seen`, status ringkas backup/disk/DB/sync/error/printer); tidak ada akses remote DB atau eksekusi perintah jarak jauh otomatis.

## 13. Technical Support Consent

- Bantuan teknis (termasuk kandidat Windows Quick Assist) bersifat *opt-in* atas **persetujuan eksplisit pengelola** (*consent*), dibatasi durasi sesi, mengikuti *least privilege*, dan dapat dicabut seketika (*revocation*).
- Seluruh aktivitas pemeliharaan, unduhan diagnostik, dan tindakan teknisi cadangan (`FR-110`, `ADD-029`, `ADD-030`) dicatat dan diaudit; akses remote support **tidak aktif secara default**.

## 14. Audit and Privacy

- **Pemisahan Log (`FR-069`, `NFR-03`):** Memisahkan `audit_log` bisnis/keamanan (append-only: `actor_id`, `action`, `entity_type`, `entity_id`, `created_at_ms`, `request_id`, `approval_id`) dari log error teknis lokal.
- **Redaksi & Privasi:** Dilarang mencatat sandi, `password_hash`, token sesi, token recovery, PAN/PIN kartu, atau detail gaji mentah pada log, ekspor, maupun *support bundle* (`audit.ts:55`). Retensi log mengikuti kebijakan yang disahkan pengelola (`PENDING`).

## 15. Threat Model

| Ancaman | Vektor | Mitigasi Wajib |
| --- | --- | --- |
| Pencurian token sesi | Akses memori/log/URL | `token_digest` BLOB(32) di DB, tanpa token di URL/log/ekspor, revoke saat logout/ubah sandi |
| Tampering DB lokal / backup | Akses langsung file SQLite oleh user OS | Pembatasan akun Windows, NTFS ACL pada `userData` & backup, `integrity_check` + SHA-256 |
| Privilege escalation / bypass UI | Panggil API langsung sebagai `CASHIER`/`STOCK_CREW`/`SYSTEM_ADMIN` | Backend guard per route & service (`deny by default`), tanpa mengandalkan sembunyi menu |
| CSRF / Cross-Origin / IPC abuse | Situs asing memanggil `127.0.0.1` atau renderer memanggil `fs` | Validasi `LOOPBACK_ORIGIN`, `contextIsolation:true`, `sandbox:true`, `nodeIntegration:false`, IPC allowlist |
| Kebocoran rahasia / PII | Dump ke `audit_log`, *support bundle*, atau telemetri DCC | Redaksi wajib (`audit.ts:55`), `CT-06` telemetri minimal, token di luar Git |
| Path traversal / Excel TOCTOU | Manipulasi path ekspor/lampiran atau swap file saat `renameSync` | Canonical path check, private root, & perbaikan lockfile TOCTOU `GAP-083` |

## 16. Backend Enforcement and UI Navigation

Seluruh request terproteksi di `backend/src/http/app.ts` wajib mengeksekusi pipeline:
`authenticate(sessionToken)` (`401` bila invalid/revoked/inactive) → `authorize(actor.role, operation, env)` (`403` bila `DENY`/`PENDING`/`NOT APPLICABLE`) → `loadServerSide(resourceId)` & `validateOwnershipAndFieldScope(actor, resource)` → `validatePolicyAndApproval()` → `BEGIN IMMEDIATE` (recheck state/actor/version, apply, append `audit_log`, commit) → return DTO minimal.
`frontend/src/app/navigation.ts` (`NAV_BY_ROLE`) hanya menyembunyikan menu untuk kenyamanan UX dan **bukan** mekanisme kontrol akses.

## 17. Negative Test Matrix

Mempertahankan **27 skenario existing `AUTH-01`..`AUTH-10` dan `AUTH-V2-01`..`AUTH-V2-17`** dari `AUTHORIZATION.md` `v0.3.0` §9, ditambah **3 skenario V2 baru (`AUTH-V2-18`..`AUTH-V2-20`)** — seluruhnya **`NOT RUN`** pada paket dokumentasi ini:

| Test ID | Skenario Negatif / Positif | Hasil Diharapkan (`NOT RUN`) |
| --- | --- | --- |
| `AUTH-01`..`AUTH-10` | Positif: `AUTH-01` (login user aktif valid) & `AUTH-10` (pembukaan 1 shift pertama). Negatif: bypass role kasir, lintas owner shift, replay token, restart, deaktivasi, admin checkout, spoof QRIS, audit tanpa secret, concurrent shift ke-2 | `AUTH-01` & pembukaan 1 shift pertama diizinkan; seluruh kasus negatif (termasuk pembukaan shift paralel ke-2) ditolak `401`/`403`/`409` tanpa mutasi atau bocor data (`v0.3.0` §9) |
| `AUTH-V2-01`..`AUTH-V2-17` | Tanpa token, `STOCK_CREW` pra-approval, kru stok akses kasir, approval stale/self-approval, replay payload beda, diskon di atas batas, Owner akses dataset Manajer, remote write (`V2-WP-056`), IPC/path traversal, sandbox `REAL`, backup korup, Excel TOCTOU, reset sandi `CF-13`, redaksi audit, member/cash/refund | Seluruh akses tak sah ditolak `401`/`403`/`409` tanpa mutasi (`v0.3.0` §9) |
| `AUTH-V2-18` | `SYSTEM_ADMIN` mencoba `POST /checkouts/commit`, `POST /inventory/adjustments`, atau edit `sales`/`payments` | Ditolak `403 Forbidden`; 0 mutasi pada tabel uang/stok |
| `AUTH-V2-19` | Replay `emergency_recovery_tokens` yang sudah dipakai, kedaluwarsa, atau dicabut; atau uji login tanpa token recovery | Ditolak `401`/`403` dan tercatat di log keamanan; tidak ada backdoor |
| `AUTH-V2-20` | `ADMIN` mengakses `GET /checkouts/:attemptKey` di luar scope atau `POST /users/:id/password` sebelum `CF-13` disahkan | Ditolak sesuai kebijakan konservatif `CF-05`/`CF-13` |

## 18. Migration and Rollout

1. Sahkan `BIZ-21`, `BIZ-24`, dan resolusi `DEC-001`, `DEC-014`, `DEC-019`.
2. Migrasi skema `users.role` (`ADMIN`, `CASHIER`, `STOCK_CREW`, `SYSTEM_ADMIN`) melalui *table rebuild* aman di `B-06`, menyalin akun existing dan mencabut sesi terdampak secara atomik.
3. Aktifkan enum & guard backend terlebih dahulu, uji seluruh `AUTH-01..10` & `AUTH-V2-01..20` melalui HTTP langsung, baru perbarui `NAV_BY_ROLE` di `navigation.ts`.
4. Akun `Manajer` & `Owner` tetap di kontrol akses Google/Looker eksternal (tidak membuat user lokal untuk keduanya).

## 19. Pending Approvals

Seluruh item berikut berstatus **`PENDING`** (efektif `DENY` sampai disahkan pemilik keputusannya):
- `BIZ-21` (matriks hak akses 4 role desktop), `BIZ-22` (penolakan persetujuan jarak jauh `CT-04`), `BIZ-24` (topologi PC Admin & Kru Stok).
- `DEC-014` & `DEC-019` (pengambilalihan shift, supervisor, kiosk OS), serta pengikatan `DR-V2` untuk `DEC-009`, `DEC-014`, `DEC-019`, `DEC-020` (`A-B04-35..38`, `A-B04-40`).
- Resolusi `CF-05` (`GET /checkouts/:attemptKey` & akses admin shift/print) dan `CF-13` (`auth.resetUserPassword` di `app.ts:794-804`).
- Penahanan `V2-WP-056` (evaluasi akses tulis Manajer tetap ditolak oleh `CT-04`).

## 20. Traceability

Ketertelusuran eksplisit ke requirement (`B-02` / `B-05`), gap (`A-03`), dan keputusan (`B-04`):
- **Requirements:** `FR-042`, `FR-043`, `FR-044`, `FR-048`, `FR-069`, `FR-076`, `FR-077`, `FR-078`, `FR-107`, `FR-108`, `FR-110`, `NFR-03`, `BR-18`, `CT-02`, `CT-04`, `CT-06`.
- **Gap & Keputusan:** `GAP-V2-005` (`SYSTEM_ADMIN` & recovery), `GAP-V2-006` (DCC auth), `DR-V2-019`, `DR-V2-020`, `DR-V2-021`, `DR-V2-022`.

### 20.1 Disposisi Isi `AUTHORIZATION.md` Aktif `v0.3.0` (§1–§12)

Tabel berikut memastikan integrasi ke `docs/security/AUTHORIZATION.md` tidak menghilangkan detail `v0.3.0` secara diam-diam:

| Bagian `AUTHORIZATION.md` `v0.3.0` | Isi Utama `v0.3.0` | Disposisi | Padanan di Draf `0.4.0-DRAFT` | Alasan |
| --- | --- | --- | --- | --- |
| §1 Document Control | Metadata `v0.3.0`, baseline `a30b184`, pemisahan dimensi | **Diganti draf ini** | §1 Document Control | Versi diperbarui ke `0.4.0-DRAFT`, baseline `01b3e0a`/`09d990f`. |
| §2 Security objectives and existing baseline | Audit `0001`, `password.ts`, `app.ts`, `CF-13` | **Diganti draf ini** | §2 AS-IS Role and Permission Audit | Diverifikasi ulang pada `01b3e0a` (`audit.ts`, `bootstrap.ts`, `app.ts:547-550, 794-804`). |
| §3 Roles, permission model and semantics | Semantik 5 status (`ALLOW`..`NOT APPLICABLE`) & role awal | **Diganti draf ini** | §3 & §4 | Ditambah `SYSTEM_ADMIN` & `Developer Portal` dengan semantik sama. |
| §4 Granular permission matrix | 92 aturan `PERM-001..092` | **Dipertahankan** (dirujuk & diperluas) | §5 (`PERM-001..092` + `PERM-093..098`) | Seluruh 92 baris `PERM-001..092` dipertahankan kanonis saat integrasi + ditambah kolom `SYSTEM_ADMIN` dan 6 `PERM` V2. |
| §5 Ownership and approval workflows | Kepemilikan shift & 8 baris approval | **Diganti draf ini** | §6 & §7 | Diperluas dengan `approvals.payload_hash`, `CONSUMED`, & tolak self-approval. |
| §6 Backend enforcement and frontend navigation | Pseudocode guard & `navigation.ts` | **Diganti draf ini** | §16 Backend Enforcement and UI Navigation | Dipertahankan prinsip UX-only & ditambah kontrol IPC. |
| §7 Session, data and audit controls | Token digest, revoke, redaksi, audit | **Diganti draf ini** | §8, §9, §14 | Diperluas dengan rate limiter persisten & `emergency_recovery_tokens` (§11.5). |
| §8 Online access and sandbox security | Manajer/Owner ACL, `id.kampus.pos.sandbox`, Windows ACL | **Diganti draf ini** | §11, §12, §13, §15 | Dipecah menjadi profil online, DCC portal, consent teknis, & threat model. |
| §9 Security test matrix | 27 skenario (`AUTH-01..10`, `AUTH-V2-01..17`) | **Dipertahankan** (dirujuk & diperluas) | §17 (`AUTH-01..10`, `AUTH-V2-01..20`) | Seluruh 27 skenario lama dipertahankan + 3 skenario baru (`AUTH-V2-18..20`). |
| §10 Migration and pending decisions | 6 langkah rollout role & daftar pending | **Diganti draf ini** | §18 & §19 | Diselaraskan dengan `BIZ-21/22/24`, `CF-05/13`, `V2-WP-056`, & `A-B04-35..40`. |
| §11 References | SHA-256 `v0.1.1` & permalink commit `a30b184` | **Dipertahankan** | §1 & §20 (jejak historis) | Permalink historis `a30b184` tetap dipertahankan saat integrasi. |
| §12 Revision History | Riwayat `0.1.0`, `0.2.0`, `0.3.0` | **Dipertahankan** (ditambah `0.4.0-DRAFT`) | §22 Revision History | Seluruh baris riwayat lama dipertahankan utuh di §22. |

*(Ringkasan disposisi `v0.3.0`: `4` bagian **Dipertahankan** [termasuk `PERM-001..092` & 27 skenario uji `AUTH-*`], `8` bagian **Diganti draf ini**, dan `0` bagian **Dibuang**.)*

## 21. Quality Gate

### 21.1 Acceptance Criteria Paket `B-08`

| ID | Kriteria | Expected | Actual / Evidence | Status |
| --- | --- | --- | --- | --- |
| `B-08-AC-01` | Actual roles and target roles explicitly separated; every operation has backend enforcement plan. | §2/§3 pisahkan `ADMIN`/`CASHIER` aktual vs 4 role target + online/portal; §16 pipeline backend. | §2 memverifikasi `0001` & `app.ts`; §3 memisahkan 7 aktor; §16 mendefinisikan guard backend + UI UX-only. | PASS |
| `B-08-AC-02` | Deny-by-default and cross-role/ownership negative tests cover critical operations. | §4 deny-by-default; §17 mencakup `AUTH-01..10` & `AUTH-V2-01..20`. | §4 menetapkan `PENDING` = runtime `DENY`; §17 memuat 30 skenario negatif/positif (termasuk `SYSTEM_ADMIN` & `recovery`). | PASS |
| `B-08-AC-03` | `SYSTEM_ADMIN` cannot alter money/stock or bypass authentication; recovery is auditable and revocable. | §5, §9, §10 larang akses bisnis & backdoor; `emergency_recovery_tokens` teraudit. | §5 (`PERM-008..071 = DENY`), §9 (token SHA-256 sekali pakai, revocable, teraudit), §10 batas teknis mutlak. | PASS |
| `B-08-AC-04` | Manajer/Owner read-only; portal separate authentication and tenant boundaries. | §11 (`CT-04`) & §12 (`COMMERCIAL` tenant isolation). | §11 menahan `V2-WP-056` & `PERM-087 = DENY`; §12 memisahkan autentikasi portal & token per `installation_id`. | PASS |
| `B-08-AC-05` | No PII/secrets in logs/support bundles; consent and revocation defined. | §13 & §14 redaksi, consent opt-in, revocation. | §13 mendefinisikan consent & revocation; §14 melarang sandi/token/PAN/PII mentah di log/bundle. | PASS |
| `B-08-AC-06` | Approval and session lifecycle specify failure and recovery cases. | §7 (`approvals` hash/no self-approval) & §8 (revoke, last-admin, `CF-13`). | §7 & §8 mencakup gagal approval, pencabutan sesi saat ubah role/sandi, proteksi last-admin, & `CF-13`. | PASS |
| `B-08-AC-07` | Permission matrix traces to requirements, gaps and BIZ decisions; no invented approval. | §5, §19, & §20 menelusuri `FR`/`NFR`/`BR`/`CT`/`BIZ`/`GAP`/`DR-V2`. | §5 memetakan `PERM-001..098`; §19 menahan semua `BIZ-21/22/24` sebagai `PENDING`; §20 memuat traceability & disposisi `v0.3.0`. | PASS |
| `B-08-AC-08` | Minimum recovery/continuity gate consistent with B-05/B-07. | §9 & §13 konsisten dengan §11.5 (`FR-077`, `FR-107`, `FR-110`). | §9 menegaskan `FR-077` wajib sebelum produksi tanpa backdoor; `PERM-095` bundle lengkap tetap `COMMERCIAL`. | PASS |

### 21.2 Pemeriksaan Dokumen

| ID | Pemeriksaan | Metode | Hasil Aktual | Status |
| --- | --- | --- | --- | --- |
| `QG-01` | Struktur 22 bagian berurutan | Skrip PowerShell | 22 heading `##` berurutan sesuai struktur wajib B-08 | PASS |
| `QG-02` | Tabel Markdown & disposisi `v0.3.0` | Skrip PowerShell | Seluruh tabel valid (`0` mismatch); `12` baris disposisi §1–§12 `v0.3.0` di §20.1 | PASS |
| `QG-03` | Tautan relatif & kebersihan Git | Skrip PowerShell + `git status`/`diff` | Tautan lokal valid (`0` broken); `0` file terlacak berubah (`AUTHORIZATION.md` `v0.3.0` utuh) | PASS |
| `QG-04` | Data sensitif & uji aplikasi | Inspeksi teks & scope | 0 secret/PII; uji HTTP/RBAC `AUTH-*` tetap `NOT RUN` | PASS |

## 22. Revision History

| Versi | Tanggal | Perubahan | Status |
| --- | --- | --- | --- |
| `0.1.0` | Historis | Draft lama sebagaimana disebut `v0.2.0`. | `HISTORICAL` |
| `0.2.0` | 2026-11-24 | Dua role, backend guard, `AUTH-01..10`, `BUG-207` perubahan sandi sendiri. | `HISTORICAL` |
| `0.3.0` | 2026-12-03 | Matriks granular `PERM-001..092`, target `STOCK_CREW`, Manajer/Owner; dokumen aktif saat ini di `docs/security/AUTHORIZATION.md`. | `DRAFT` (dokumen aktif) |
| `0.4.0-DRAFT` | 2026-12-14 | Draf paket `B-08`: audit `auth/`, `app.ts`, `navigation.ts`, penambahan `SYSTEM_ADMIN` & `PERM-093..098`, `emergency_recovery_tokens` (§11.5), DCC portal, consent teknis, `AUTH-V2-18..20`, disposisi `v0.3.0` §20.1, & quality gate. | `DRAFT` — menunggu review koordinator |
| `0.4.1-DRAFT` | 2026-12-17 | Catatan implementasi `V2-WP-058` (izin koordinator David 17 Des 2026 WIB; `BIZ-21` tertulis masih pending): migrasi `0005` (`SYSTEM_ADMIN`, `STOCK_CREW`, `emergency_recovery_tokens`), guard fail-closed `SYSTEM_ADMIN` (`AUTH-V2-18/19`), `GET /system/health`, dan alur offline `emergency_recovery_tokens`. | `DRAFT` — menunggu pengesahan tertulis `BIZ-21` |
| `0.4.1-DRAFT+WP056` | 2026-12-26 | Catatan evaluasi `V2-WP-056` (akses tulis Manajer `OBS-04/09`, `CT-04`, `DR-V2-021`, overlap `V2-WP-015`/`043`) untuk produk umum: baseline read-only mutlak (`PERM-087 = DENY`), 0 perubahan kode backend/frontend, `BIZ-21`/`BIZ-22` tetap `PENDING`. | `SEBAGIAN` — akses tulis ditahan (`CT-04`) |
