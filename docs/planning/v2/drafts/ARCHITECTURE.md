# ARCHITECTURE — SAM Mart POS V2

> **Draf paket `B-07` — bukan dokumen aktif.** Berkas ini disusun dari audit kode aktual (`desktop/`, `backend/src/`, `backend/db/`) dan draf prasyarat `B-01`–`B-06` pada `master` `01b3e0a`. Dokumen aktif tetap [`ARCHITECTURE.md`](../../../architecture/ARCHITECTURE.md) `v0.3.0` sampai koordinator menyetujui integrasi. **Tidak ada perubahan source code pada paket ini**, dan desain V2 yang belum disahkan tetap berlabel `PROPOSED`/`CANDIDATE`/`PENDING`.

## 1. Document Control

| Atribut | Nilai |
| --- | --- |
| Document | Software & System Architecture — SAM Mart POS V2 |
| Project | SAM Mart POS (SAM Mart Universitas Muhammadiyah Riau) |
| Version | `0.4.0-DRAFT` — kandidat pengganti [`ARCHITECTURE.md`](../../../architecture/ARCHITECTURE.md) `v0.3.0` |
| Status | `DRAFT` — menunggu review koordinator; bukan otorisasi produksi |
| Last Updated | 2026-12-14 |
| Document Owner | David (Arsitektur & Koordinasi) & Rahmat (Backend & Integrasi) |
| Paket | `B-07` — Master Prompt Library v2.0; prasyarat `B-04`, `B-05`, `B-06` |
| Disusun oleh | AI agent (sesi Antigravity) atas penugasan pengguna 2026-12-14; reviewer: koordinator |
| Lokasi draf | `docs/planning/v2/drafts/ARCHITECTURE.md` |
| Lokasi target | `docs/architecture/ARCHITECTURE.md`, setelah review dan instruksi integrasi |
| Baseline HEAD | `01b3e0a8ed07eff8e4fb5008a8356df7af49e8bc` (`master` == `origin/master`; branch kerja `docs/b-07-architecture`) |
| Baseline audit Batch A | `09d990f56f157328da40327a3cff90b8c2cf4bc2` |
| Prasyarat | [`DECISIONS.md`](DECISIONS.md) (`B-04`), [`PRD.md`](PRD.md) (`B-05`), [`DATABASE.md`](DATABASE.md) (`B-06`), serta [`PROJECT-CONTEXT.md`](PROJECT-CONTEXT.md) (`B-01`), [`REQUIREMENTS.md`](REQUIREMENTS.md) (`B-02`), [`FEATURES.md`](FEATURES.md) (`B-03`) |

## 2. Architecture Goals

1. **Offline-First & Single-Source Lokal (`DEC-003`, `DEC-004`, `NFR-01`):** Seluruh alur kasir, stok, shift, dan struk berjalan 100% lokal di satu PC kasir berbasis SQLite tanpa ketergantungan internet, LAN, atau *distributed database* (`CT-01`, `CT-02`, `DR-V2-028`).
2. **Pertahankan Stack Aktual `node:http` (`DR-V2-001`, `REV-A03-07`):** Backend lokal memakai native Node.js `node:http` (`backend/src/http/app.ts`) di dalam wrapper Electron Windows (`DEC-005`, `DEC-011`) + React/Vite/TypeScript. Migrasi ke Express (`DEC-010`) **tidak** dilakukan tanpa alasan teknis dan keputusan resmi.
3. **Integritas Uang, Stok & Pemulihan Wajib (§11.5):** Transaksi atomik SQLite, idempotensi lintas restart, *close guard* (`GAP-V2-004`), mitigasi selisih harga UI/backend (`GAP-V2-001`), dan pemulihan produksi wajib (`FR-077`, `FR-107`, `FR-110`, `NFR-13`) menjadi syarat sebelum produksi.
4. **Isolasi Cloud & Target Biaya Rp0 Realistis (`CT-03`, `DR-V2-022`):** Gangguan atau kuota layanan eksternal tidak boleh menghambat kasir; syarat layanan (ToS), kuota, dan biaya *code signing* wajib diverifikasi sebelum aktivasi komersial.

## 3. AS-IS and TO-BE C4

### 3.1 C4 Container — AS-IS (Terverifikasi pada `01b3e0a`)

```mermaid
flowchart LR
    Cashier["Kasir / Admin (Desktop UI)"] --> Renderer["Electron Renderer (React + Vite + TS)<br/>sandbox:true, contextIsolation:true"]
    Renderer -->|"Preload IPC (POS_SPIKE)"| Main["Electron Main (desktop/main.cjs)"]
    Renderer -->|"HTTP Loopback 127.0.0.1<br/>Origin check, maxBody 64 KiB"| Backend["Local Backend (node:http)<br/>backend/src/http/app.ts"]
    Main -->|"spawn & backend.kill() on before-quit"| Backend
    Backend -->|"node:sqlite WAL + FULL + FK"| SQLite[("SQLite Lokal<br/>21 tabel + 1 view")]
    Backend -->|"Atomic rename (GAP-083 TOCTOU)"| Excel["Workbook Excel Lokal"]
    Backend -->|"Async queue (MAX_SENT_KEYS=5000)"| Sheets["Google Apps Script / Sheets"]
```

### 3.2 C4 Container — TO-BE (Kandidat V2)

```mermaid
flowchart LR
    Operator["CASHIER / ADMIN / STOCK_CREW / SYSTEM_ADMIN"] --> Renderer["Electron Renderer (React + TS)"]
    Renderer -->|"Preload IPC + pos:confirm-close"| Main["Electron Main (Close Guard & Updater)"]
    Renderer -->|"HTTP 127.0.0.1 + RBAC Backend"| Backend["Local Backend (node:http)"]
    Main -->|"Graceful Shutdown Signal"| Backend
    Backend --> SQLite[("SQLite Lokal (WAL + FULL + FK)<br/>21+ tabel, Outbox, Drafts, Recovery")]
    Backend -->|"Adapter Hardware (VAL-04)"| HW["Scanner USB HID / Printer Thermal / Drawer"]
    Backend -->|"sync_outbox + Dead-Letter (DR-V2-030)"| CloudBiz["Apps Script -> Sheets -> Looker Studio<br/>(Manajer/Owner Read-Only CT-04)"]
    Backend -.->|"Telemetri Minimal CT-06 (COMMERCIAL)"| DCC["Developer Control Center (Rp0 Kandidat)"]
```

## 4. Runtime and Process Model

- **Proses Main (`desktop/main.cjs`):** Mengelola `BrowserWindow`, memvalidasi mode sandbox (`desktop/sandbox-env.cjs`), menentukan port (`8787` dev, `0` acak pada packaged/sandbox), menyetel `app.setPath("userData", ...)`, men-spawn backend sebagai child process, dan mengekspos `apiBaseUrl = http://127.0.0.1:${API_PORT}/api/v1`.
- **Preload (`desktop/preload.cjs`):** Menggunakan `contextBridge.exposeInMainWorld("POS_SPIKE", ...)` tanpa mengekspos Node, `fs`, `sqlite`, atau `shell`.
- **Renderer & Backend (`backend/src/http/app.ts`):** Renderer berkomunikasi dengan backend lokal via loopback `127.0.0.1`. Backend memvalidasi `Origin` (`LOOPBACK_ORIGIN`), membatasi payload (`maxBodyBytes = 64 * 1024`), dan mengelola koneksi `node:sqlite`.
- **Celah Shutdown Aktual:** `desktop/main.cjs:400-401` langsung memanggil `backend.kill()` pada event `before-quit` tanpa memeriksa transaksi/draft/shift aktif (`GAP-V2-004`). Target V2 menggantinya dengan `pos:confirm-close` + *graceful shutdown* (`DR-V2-006`).

## 5. Domain Boundaries

Ketergantungan modul disusun **asiklik (DAG)** agar terhindar dari *cyclic dependency* (`REV-A02-07`):

| Lapisan / Modul | Tanggung Jawab | Bergantung Pada | Tidak Boleh Bergantung Pada |
| --- | --- | --- | --- |
| **Core Infra (`db`, `auth`, `audit`)** | Koneksi SQLite, sesi, RBAC, `audit_log`, `emergency_recovery_tokens` | SQLite | Domain bisnis / cloud |
| **Master (`catalog`, `supplier`, `member`)** | Produk, satuan, barcode, kategori, supplier, member | Core Infra | Checkout, Sync |
| **Pricing & Tax (`pricing`)** | Kalkulasi harga backend, diskon terotorisasi, PPN (`BIZ-06`), HPP | Master | UI / localStorage promo |
| **Operations (`receiving`, `inventory`, `checkout`, `shift`, `finance`)** | Penerimaan, ledger stok, attempt/quote/commit, pembayaran 1:N, kas & shift | Core Infra, Master, Pricing | Printer / Cloud / Excel |
| **Reporting & Outbox (`reports`, `sync`, `backup`)** | Laporan read-only, Pareto, Excel atomik, `sync_outbox`, `VACUUM INTO` | Operations (read-only) | Mutasi transaksi kasir |

## 6. Trust Boundaries

1. **OS & Filesystem Boundary:** Direktori data SQLite, backup, attachment, dan konfigurasi ditempatkan di `userData` di luar folder aplikasi/repo dan dilindungi NTFS ACL Windows.
2. **Electron Renderer ↔ Main (`preload.cjs`):** `nodeIntegration: false`, `contextIsolation: true`, `sandbox: true`, `webSecurity: true`. IPC dibatasi hanya ke daftar kanal eksplisit (`§7`).
3. **Renderer ↔ Local Backend (`app.ts`):** Hanya bind `127.0.0.1` (bukan `0.0.0.0`), validasi `Origin` loopback, batas body 64 KiB, serta CSP ketat.
4. **Backend API Authorization:** Setiap handler memverifikasi token sesi, role (`ADMIN`, `CASHIER`, target `STOCK_CREW`, `SYSTEM_ADMIN`), izin operasi, dan kepemilikan objek (`shift`, `checkout_attempt`). Menu UI bukan kontrol akses (`FR-042`).
5. **Local POS ↔ External Cloud:** Komunikasi keluar bersifat *outbound-only*, berizin (`consent`), tanpa kredensial/PII/DB SQLite (`CT-06`), dan tidak pernah menerima perintah tulis ke SQLite lokal (`CT-04`).

## 7. API and IPC Contracts

- **IPC Allowlist Eksisting (`desktop/preload.cjs:10-17`):** `pos:get-api-base-url`, `pos:open-external`, `pos:retry-startup`, `pos:exit-app`, `pos:choose-excel`, `pos:open-excel`.
- **IPC Tambahan Kandidat V2:** `pos:confirm-close` (mengembalikan status proses aktif: `PREPARED` attempt, draft receiving/opname, shift terbuka, atau backup/sync berjalan sebelum mengizinkan keluar).
- **Perubahan Kontrak HTTP API (`node:http`, `/api/v1`) yang Diperlukan V2:**
  1. **Checkout & Pembayaran (`DR-V2-005`, `GAP-V2-003`):** Hapus asumsi `LIMIT 1` di `checkout/service.ts:239`; dukung array `payments[]` (1:N) serta status `pending`/`unknown` untuk klaim eksternal (`QRIS_MANUAL`, `EDC_MANUAL`, `TRANSFER`).
  2. **Harga Berwenang (`DR-V2-004`, `GAP-V2-001`):** Hapus estimasi promo/poin UI yang tidak didukung backend; `prepare` dan `commit` memakai sumber harga backend tunggal (`UI == quote == commit == receipt`).
  3. **Skalabilitas Katalog & Laporan (`DR-V2-008`, `DR-V2-030`):** Paginasi *keyset*/*cursor* untuk transaksi >100 baris, filter server-side katalog, dan endpoint diagnostik lokal dasar (`FR-108`).

## 8. SQLite Integrity

Konfigurasi wajib setiap koneksi (`backend/db/src/db.ts`): `PRAGMA foreign_keys = ON` (diverifikasi `=== 1`), `PRAGMA busy_timeout = 5000`, `PRAGMA journal_mode = WAL` (writable file), `PRAGMA synchronous = FULL`, dan `BEGIN IMMEDIATE` untuk seluruh write transaction. Pemantauan ruang disk (`assertFreeDiskSpace`, ambang kandidat `100 MB`) diperluas dari saat buka/migrasi menjadi berkala selama shift (`NFR-12`). `PRAGMA integrity_check` dan `PRAGMA foreign_key_check` dijalankan pada inspeksi startup dan pasca-backup.

## 9. Transaction and Recovery Sequences

### 9.1 Atomic Checkout, Ambiguitas Eksternal & Gagal Cetak Pasca-Commit

```mermaid
sequenceDiagram
    participant UI as Cashier UI
    participant API as node:http Backend
    participant DB as SQLite (WAL/FULL)
    participant EXT as QRIS / EDC (Manual)
    participant PRT as Thermal Printer

    UI->>API: POST /checkout/prepare (attempt_key, items, plan)
    API->>DB: Verify shift owner, prices, stock -> write checkout_attempts (PREPARED)
    DB-->>API: Quote snapshot (total_rp)
    API-->>UI: Quote confirmed
    opt Nontunai (QRIS_MANUAL / EDC_MANUAL)
        UI->>EXT: Kasir cek status & nominal pada merchant/EDC
    end
    alt Pembayaran belum pasti / respons lokal terputus
        UI->>API: Catat external_payment_claims (UNKNOWN/PENDING)
        API-->>UI: Tahan transaksi (FLOW-04, DB-INV-07); dilarang auto-retry / commit
    else Pembayaran terverifikasi
        UI->>API: POST /checkout/commit (attempt_key, payments[])
        API->>DB: BEGIN IMMEDIATE -> recheck quote/stock -> insert sale, items, payments, movements -> COMMIT
        DB-->>API: Committed (sale_no)
        API-->>UI: 200 OK (sale_no)
        UI->>PRT: Cetak struk (setelah commit)
        alt Printer offline / gagal cetak
            PRT-->>UI: Error cetak
            UI-->>UI: Transaksi tetap sah; tampilkan tombol Cetak Ulang (tanpa sale baru)
        end
    end
```

## 10. Shutdown and Draft Persistence

1. **Close Guard & Graceful Shutdown (`GAP-V2-004`, `DR-V2-006`, `FR-109`):** Saat pengguna menutup jendela atau `before-quit`, Electron memanggil endpoint status proses aktif di backend. Jika terdapat `checkout_attempts` berstatus `PREPARED`/`UNKNOWN`, draft aktif, atau backup/sync berjalan, UI menampilkan konfirmasi terarah. Setelah dikonfirmasi atau aman, main process mengirim sinyal *graceful shutdown* agar `node:http` menutup server, menyelesaikan transaksi aktif, dan melakukan `WAL` checkpoint sebelum keluar (menggantikan `backend.kill()` langsung di `desktop/main.cjs:401`).
2. **Durable Drafts (`FR-087`, `DR-V2-025`):** Draft keranjang kasir, `receipt_drafts`, dan draft opname disimpan lokal per `(user_id, shift_id)` (bukan sekadar `localStorage` tanpa kontrol kepemilikan). Draft dipulihkan setelah login ulang/crash sebagai `DRAFT` tanpa mengunci stok dan **tidak pernah** memicu pembayaran otomatis.

## 11. Sync and External Integrations

- **Outbox Tahan Gangguan (`DR-V2-030`, `FR-047`, `NFR-04`):** Mengganti/memperkuat batas in-memory `MAX_SENT_KEYS = 5000` pada `backend/src/sync/sheetsSync.ts:61` dengan tabel `sync_outbox` (`QUEUED`, `SENDING`, `ACKED`, `QUARANTINED`), *exponential backoff* (`DEFAULT_RETRY_BASE_DELAY_MS = 5000` s/d `300000`), dan mekanisme *dead-letter* untuk error permanen agar tidak menyumbat antrean (*head-of-line blocking*).
- **Mitigasi Excel TOCTOU (`GAP-083`, `DR-V2-007`):** Pada `backend/src/reports/excelSync.ts:49-92`, jeda antara pemeriksaan `ownsWorkbook()` dan `renameSync(temp, file)` ditutup menggunakan lockfile/handle eksklusif serta penanganan jelas bila file sedang dibuka Microsoft Excel (tanpa menimpa workbook asing).
- **Profil Online & Opsional (`CT-04`, `FR-048`, `FR-073..075`, `V2-WP-043` kandidat):** Manajer (5 kelompok operasional read-only, termasuk rancangan kandidat `OBS-01` tanpa mengunci definisi netto/Pareto) dan Owner (3 kelompok ringkasan agregat tanpa drill-through ke detail struk/kasir/PII) mengakses Looker Studio / Sheets secara **read-only** dari sumber data yang dipisahkan di level dataset (bukan sekadar filter visual), menampilkan indikator `lastAckAtMs` / `lastSuccessSyncAt` agar data *stale* terlihat jelas, serta menandai batas kuota gratis & ToS layanan sebagai `PENDING VALIDATION` (`NEG-02`). Telegram Bot, backup Drive terenkripsi, dan custom Apps Script dashboard tetap `DEFERRED`.

## 12. Developer Control Center

Berstatus **`COMMERCIAL`** (`ADD-023`, `DR-V2-022`, `INV-DOM01-012`, `INV-DOM20-005`, `INV-DOM20-006`, `INV-DOM20-007`, `INV-DOM20-011`):
- **Arsitektur Kandidat:** `Electron/Backend -> Google Apps Script -> Google Sheets -> Developer Portal & Telegram Bot`; distribusi rilis via GitHub Releases; remote support berizin via Windows Quick Assist.
- **Kontrol Keamanan & Privasi (`CT-06`):** Registrasi per `installation_id`, token perangkat per-tenant yang dapat dicabut (*revocation*), autentikasi portal pengembang terpisah, *opt-in consent* pelanggan, serta telemetri outbound minimal (`installation_id`, versi, `last_seen`, status backup/disk/DB/sync/error/printer). **Dilarang** mengirim DB SQLite, password, token, PII member, atau detail transaksi.
- **Evaluasi Rp0 & ToS (`B-07-AC-07`):** Kelayakan komersial ToS Google Apps Script/Sheets/Telegram, batas kuota gratis, dan biaya sertifikat *code signing* berstatus **`UNKNOWN` / `PENDING VALIDATION`** dan tidak diklaim gratis selamanya. **Fallback lokal:** seluruh operasional kasir dan diagnostik lokal tetap berjalan tanpa DCC.

## 13. System Administration

- **System Control Center Lokal (`FR-108`, `ADD-018`):** Menyediakan status kesehatan DB (`integrity_check`, `user_version`), kapasitas disk, status backup terakhir, antrean sync, dan status printer.
- **Subset Diagnostik Produksi vs Komersial (`REV-A04-03`, §11.5):** Diagnostik kesehatan lokal dasar menjadi kandidat hari-1, sedangkan *Support Bundle* komprehensif teredaksi (`INV-DOM20-003`) tetap **`COMMERCIAL`**.
- **Pemulihan Akun Darurat (`FR-077`, `ADD-026`, `DR-V2-020`):** Wajib siap sebelum produksi (§11.5) memakai `emergency_recovery_tokens` (hash SHA-256, sekali pakai, teraudit di `audit_log`), tanpa backdoor atau password universal. `feature_flags` (`ADD-019`) berstatus `POST-LAUNCH`. Matriks izin final `SYSTEM_ADMIN` dirujuk ke `B-08` `AUTHORIZATION.md`.

## 14. Update and Rollback

- **Packaging (`DR-V2-023`, `ADD-008`, `ADD-016`):** Installer Windows NSIS per-user (`desktop/builder-sandbox.json` untuk sandbox), verifikasi checksum SHA-256 artefak rilis, dan evaluasi *code signing* (`PENDING` biaya).
- **Guard & Rollback Aman:** Update ditolak saat shift sedang aktif; `createPreMigrationBackup()` membuat snapshot terverifikasi sebelum migrasi skema; bila update atau migrasi gagal, rollback biner **wajib** dipasangkan dengan snapshot DB pra-migrasi yang kompatibel (bukan downgrade executable di atas skema baru).

## 15. Sandbox Isolation

Terverifikasi pada `desktop/main.cjs:22-52, 84-85` dan `desktop/builder-sandbox.json:1-6`:
- `appId`: `id.kampus.pos.sandbox`; `productName`: `POS Minimarket Kampus SANDBOX`; `extraMetadata.sandboxBuild = true`; `POS_SANDBOX = "1"`.
- `userData` dipaksa berada di dalam root sandbox (`--user-data-dir` di luar root ditolak); port API acak (`0`) agar tidak bentrok dengan port `8787`; mode selain `DEMO` (`mode !== "DEMO"`) ditolak keras.
- **Mitigasi Demo (`GAP-V2-001`, `DR-V2-004`):** Kontrol promo/poin UI yang belum didukung backend wajib disembunyikan pada build demo dan diverifikasi dengan *regression test* (`UI == quote == commit == receipt`).

## 16. Hardware Adapters

- **Scanner Barcode USB HID (`FR-023`, `ADD-002`):** Input berbasis fokus UI + penjagaan *leading zero* sebagai `TEXT` + fallback pencarian manual + debounce anti-double-submit (`NFR-02`).
- **Printer Thermal & Cash Drawer (`FR-029`, `FR-030`, `FR-068`, `ADD-013/014`):** Adapter abstrak untuk pemilihan printer lokal, ukuran kertas, *test print*, cetak ulang pasca-commit, dan pemicu *cash drawer* setelah commit. Kompatibilitas perangkat toko tetap **`NOT RUN`** sampai uji fisik `VAL-04` / `DM-05`.

## 17. Performance and Capacity

- **Target Kapasitas (`NFR-09` `CANDIDATE`):** `50.000` produk aktif; benchmark target `100.000` produk / `200.000` barcode / `5.000.000` detail transaksi dengan target p95 `CANDIDATE`: barcode `< 100 ms`, cari nama `< 300 ms`, halaman katalog `< 500 ms`, Pareto `< 3 detik` (**status uji: `NOT RUN`**).
- **Perbaikan Query (`GAP-V2-002`, `DR-V2-008`):** Mengganti pencarian `LIKE '%...%'` + `OFFSET` pada `backend/src/catalog/service.ts:26-27,445-447` dengan FTS5 / *prefix index* + *keyset pagination*; membatasi payload laporan dan menghindari pemuatan penuh katalog ke renderer atau `reconcileAll` sinkron yang memblokir UI (`NFR-10`).

## 18. Backup/DR/BCP

Sesuai keputusan koordinator 2026-12-13 (`PROJECT-CONTEXT.md` §11.5):
- **Wajib Sebelum Produksi:** Pemulihan akun admin darurat (`FR-077`), restore operasional terotorisasi yang menolak cadangan korup (`FR-107`, memperluas `REQUIRED_BACKUP_TABLES` dari `11` menjadi seluruh tabel inti + V2), dokumen BCP/DRP (`NFR-13`, `ADD-024`, `ADD-025`, `GAP-V2-012`), drill restore, dan teknisi cadangan (`FR-110`, `ADD-029`, `ADD-030`).
- **Pending:** Nilai `RPO`/`RTO` (`A-B04-39`) dan standar minimum salinan backup di luar PC kasir (`A-B04-42`; `INV-DOM16-008` backup Drive terenkripsi tetap `COMMERCIAL`).

## 19. Failure Mode Matrix

| Kegagalan | Dampak Jika Tidak Ditangani | Kontrol Arsitektur Target | Pemulihan / Fallback |
| --- | --- | --- | --- |
| Listrik padam saat checkout | Transaksi ganda atau korup | SQLite `WAL` + `FULL`, `BEGIN IMMEDIATE`, `checkout_attempts` + `AutoSave` | Sebelum commit: rollback utuh; sesudah commit: lookup attempt & reprint |
| Disk penuh (`< 100 MB`) | Gagal tulis / DB korup | `assertFreeDiskSpace()` berkala selama shift (`NFR-12`) | Tolak transaksi baru dengan pesan jelas; bersihkan ruang disk |
| DB terkunci / korup | Aplikasi macet / data hilang | `busy_timeout = 5000`, `integrity_check` saat startup | Restore dari snapshot terverifikasi via prosedur `FR-107` |
| Proses dimatikan / jendela ditutup | Data half-written (`GAP-V2-004`) | Close guard `pos:confirm-close` + graceful shutdown (`DR-V2-006`) | Tahan keluar saat `PREPARED`/shift aktif; pulihkan draft saat buka ulang |
| Internet mati / cloud throttling | Kasir terhenti / antrean macet | Jalur kasir 100% lokal + `sync_outbox` backoff + dead-letter (`DR-V2-030`) | Kasir tetap jalan normal; sync lanjut otomatis saat pulih |
| EDC / QRIS ambigu | Double charge atau jual tak dibayar | `external_payment_claims` status `UNKNOWN`/`PENDING` (`FLOW-04`) | Tahan commit; verifikasi bukti merchant sebelum selesaikan |
| Printer offline setelah commit | Penjualan tercatat ganda saat retry | Print dipicu pasca-commit; tombol Cetak Ulang (`POS-04.03`) | Transaksi tetap sah; reprint memakai nomor struk yang sama |
| Update / migrasi gagal | Aplikasi tidak bisa dibuka di skema baru | `createPreMigrationBackup()` + active-shift guard (`DR-V2-023`) | Hentikan update; rollback biner + snapshot DB pra-migrasi |

## 20. Deployment and Migration

- **Topologi Produksi Baseline (`CT-01`, `CT-02`, `DR-V2-028`):** Satu PC kasir Windows menjalankan Electron + `node:http` + SQLite lokal tanpa LAN/DB terdistribusi. Pola akses fisik `ADMIN` dan `STOCK_CREW` menunggu konfirmasi `BIZ-24` / `A-B04-40`.
- **Gerbang Cutover (`DM-01..06`, `VAL-03`, `VAL-04`, `VAL-08`):** Wajib lulus uji fisik hardware toko, migrasi RitelTeam *dry-run* 100% cocok, UAT pengelola, dan pilot paralel. Bila tidak siap pada target Januari 2027, jalankan *fallback* tunda cutover (`NO-GO`) dan pertahankan sistem lama (`VAL-08`).

## 21. Decision/Risk Register

| ID Keputusan / Risiko | Topik Arsitektur | Pemilik | Status / Gate |
| --- | --- | --- | --- |
| `DR-V2-001` (`DEC-010`) | Pertahankan `node:http` vs migrasi Express | David & Rahmat | `RECOMMENDED` (perlu konfirmasi review `B-07`) |
| `DR-V2-002`, `DR-V2-006` (`GAP-V2-004`) | Electron sandbox + Close guard & graceful shutdown (`V2-WP-053`) | David, Syafroni, Rahmat | `COORDINATOR APPROVED FOR PLANNING` / wajib Produksi |
| `DR-V2-003`, `DR-V2-024` (`GAP-V2-012`) | SQLite WAL+FULL, BCP/DRP, restore operasional, teknisi cadangan | Pengelola, Rahmat, Naazmi | `BLOCKED` (RPO/RTO `A-B04-39`, salinan eksternal `A-B04-42`) |
| `DR-V2-004` (`GAP-V2-001`) | Hilangkan selisih promo/poin UI vs backend + regression test | David, Syafroni, Rahmat | `BLOCKED` (Demo & Produksi) |
| `DR-V2-005` (`GAP-V2-003`) | Hapus `LIMIT 1` pada `payments` untuk 1:N split payment | Rahmat & David | `RECOMMENDED` (sebelum `V2-WP-027/028`) |
| `DR-V2-007` (`GAP-083`) | Tutup TOCTOU `excelSync.ts` | Rahmat & Naazmi | `RECOMMENDED` (Demo & Produksi) |
| `DR-V2-008` (`GAP-V2-002`) | FTS5/keyset katalog 50k SKU (`NFR-09`) | Rahmat, Syafroni, Naazmi | `RECOMMENDED` (benchmark `NOT RUN`) |
| `DR-V2-022` (`ADD-023`) | DCC Rp0 terisolasi + verifikasi ToS/kuota/code signing | David, Rahmat, Naazmi | `PENDING TECHNICAL REVIEW` (`COMMERCIAL`, ToS `UNKNOWN`) |
| `DR-V2-023` (`GAP-V2-007`) | Updater, rollback berpasangan, & active-shift guard | David, Rahmat, Naazmi | `PENDING TECHNICAL REVIEW` |
| `DR-V2-025`, `DR-V2-026`, `DR-V2-028`, `DR-V2-030` | AutoSave draft, uji hardware `VAL-04`, single-PC `BIZ-24`, outbox dead-letter | Tim + Pengelola | `BLOCKED` (`VAL-04`, `BIZ-24`) / `RECOMMENDED` |

## 22. Ripple Impact

Dokumen pendukung berikut terdampak oleh rancangan `B-07` dan **tidak** diubah pada paket ini:
- `docs/architecture/API_CONTRACT.md`: Tambah endpoint `pos:confirm-close` status, array `payments[]` 1:N, paginasi *keyset*, dan diagnostik lokal dasar.
- `docs/operations and qa/DEPLOYMENT.md`: Tambah aturan *graceful shutdown*, guard update saat shift aktif, rollback biner+DB, dan NTFS ACL.
- `docs/security/BACKUP_RECOVERY.md`: Tambah perluasan `REQUIRED_BACKUP_TABLES`, restore operasional, RPO/RTO, dan BCP/DRP.
- `docs/operations and qa/PERFORMANCE.md` & `TEST_PLAN.md`: Tambah skenario benchmark 100k/200k/5M, 25 uji keandalan, dan *regression test* `GAP-V2-001`.
- `AGENTS.md`: Selaraskan apabila migrasi ke 4 role desktop (`BIZ-21`) resmi disahkan.

### 22.1 Disposisi Isi `ARCHITECTURE.md` Aktif `v0.3.0` (§1–§15)

Tabel berikut memastikan integrasi ke `docs/architecture/ARCHITECTURE.md` tidak menghilangkan detail `v0.3.0` secara diam-diam. Setiap dari `15` bagian `v0.3.0` diberi disposisi **Dipertahankan**, **Diganti draf ini**, atau **Dibuang** (`0` bagian dibuang diam-diam).

| Bagian `ARCHITECTURE.md` `v0.3.0` | Isi Utama `v0.3.0` | Disposisi | Padanan di Draf `0.4.1-DRAFT` | Alasan |
| --- | --- | --- | --- | --- |
| §1 Document Control | Metadata `v0.3.0`, baseline `a30b184`, pemisahan dimensi | **Diganti draf ini** | §1 Document Control | Versi diperbarui ke `0.4.0-DRAFT`/`0.4.1-DRAFT`, baseline `01b3e0a`/`09d990f`. |
| §2 Architecture baseline and decision boundaries | Prinsip baseline, offline-first, batasan keputusan | **Diganti draf ini** | §2, §4, §6 | Diperluas dengan audit `node:http` aktual (`DR-V2-001`) dan batasan trust boundary. |
| §3 System context and component architecture | Diagram konteks & komponen awal | **Diganti draf ini** | §3 AS-IS and TO-BE C4 | Diperbarui menjadi C4 AS-IS (terverifikasi `01b3e0a`) vs TO-BE V2 terpisah. |
| §4 Module boundaries and responsibilities | Batas tanggung jawab modul | **Diganti draf ini** | §5 Domain Boundaries | Disusun sebagai ketergantungan asiklik (DAG) menindaklanjuti `REV-A02-07`. |
| §5 Frontend/backend contracts | Kontrak HTTP lokal & preload | **Diganti draf ini** | §7 API and IPC Contracts | Ditambah audit 6 kanal IPC `POS_SPIKE`, usulan `pos:confirm-close`, & refaktor `LIMIT 1`. |
| §6 Critical sequence diagrams | Sequence transaksi kritis awal | **Diganti draf ini** | §9 & §10 | Diperbarui dengan sequence checkout, ambiguitas eksternal, gagal cetak, & close guard. |
| §7 Offline-first, crash recovery and transaction integrity | Ketahanan offline, crash, atomisitas | **Diganti draf ini** | §8, §10, §19 | Dirinci ke SQLite `WAL`/`FULL`, `AutoSave`, & 8 mode kegagalan §19. |
| §8 Environment and sandbox isolation | Isolasi sandbox & path data | **Diganti draf ini** | §15 Sandbox Isolation | Diverifikasi langsung pada `desktop/main.cjs` & `builder-sandbox.json` + mitigasi `GAP-V2-001`. |
| §9 Monitoring, retry, privacy and cost | Sheets demo, retry, privasi, target Rp0 | **Diganti draf ini** | §11 & §12 | Diperluas dengan `sync_outbox` dead-letter, DCC `COMMERCIAL`, & status ToS `UNKNOWN`. |
| §10 Security, hardware, deployment, logging | Keamanan, hardware, deploy, logging | **Diganti draf ini** | §6, §13, §14, §16, §20 | Dipecah per topik (Trust, System Admin, Updater/Rollback, Hardware Adapters, Deployment). |
| §11 Backup, disaster recovery, migration and rollout | Backup/DR, urutan rollout `PH-00..10` | **Diganti draf ini** | §18 & §20 | Diselaraskan dengan §11.5 (pemulihan wajib hari-1), celah 11 vs 21 tabel backup, & cutover. |
| §12 Testing architecture | Matriks 8 layer uji (`Unit`, `SQLite integration`, `HTTP`, `Renderer`, `Electron`, `External mock`, `Hardware/UAT`, `Release`) | **Dipertahankan** | Belum ada padanan bagian khusus di 24 struktur wajib B-07 | **Penting saat integrasi:** 24 bagian B-07 tidak memiliki bagian `Testing Architecture` terpisah; matriks 8 layer `v0.3.0` §12 wajib dipertahankan utuh saat integrasi (sebagai subbagian/lampiran) dan dirujuk bersama `TEST_PLAN.md`. |
| §13 Architecture risks and decisions pending | Konflik `CF-01..14` & risiko arsitektur | **Diganti draf ini** | §21 & §22 | Direkonsiliasi ke `DR-V2-*`, `GAP-V2-*`, `GAP-083`, & `Ripple Impact` (angka historis `PR59` diganti catatan `A-03`). |
| §14 References | SHA-256 `v0.1.1` & permalink commit `a30b184` | **Dipertahankan** | §1 & §24 (rujukan historis) | Permalink historis `a30b184` & `PR #59` dipertahankan dalam jejak arsip saat integrasi. |
| §15 Revision History | Riwayat `0.2.1` & `0.3.0` | **Dipertahankan** | §24 Revision History | Seluruh baris riwayat lama dipertahankan utuh di §24. |

*(Ringkasan disposisi `v0.3.0`: `3` bagian **Dipertahankan** [termasuk §12 `Testing architecture` yang belum memiliki padanan langsung di 24 bagian B-07], `12` bagian **Diganti draf ini**, dan `0` bagian **Dibuang**.)*

## 23. Quality Gate

### 23.1 Acceptance Criteria Paket `B-07`

| ID | Kriteria | Expected | Actual / Evidence | Status |
| --- | --- | --- | --- | --- |
| `B-07-AC-01` | Diagrams match actual `node:http`/Electron/SQLite and separate proposed changes. | C4 AS-IS vs TO-BE memisahkan implementasi aktual dari target V2. | §3.1 & §3.2 memisahkan `node:http`/`backend.kill()`/`LIMIT 1`/`MAX_SENT_KEYS=5000` aktual dari target `pos:confirm-close`/`sync_outbox`/DCC. | PASS |
| `B-07-AC-02` | Critical transaction, shutdown, printer and external payment failure sequences specified. | Sequence checkout/amibigu/reprint + close guard + failure matrix. | §9 (sequence diagram), §10 (close guard & AutoSave), dan §19 (8 mode kegagalan) terdokumentasi lengkap. | PASS |
| `B-07-AC-03` | Cloud outage never blocks offline sale; DCC has minimal consent-based telemetry. | Offline independence & `CT-06` consent-based minimal telemetry. | §2, §11, & §12 menjamin kasir 100% lokal dan melarang DB/PII/secret pada payload telemetri DCC. | PASS |
| `B-07-AC-04` | No secret, backdoor, universal password or unauthorized remote access. | `SYSTEM_ADMIN` & DCC tanpa backdoor/password universal/remote write. | §6, §12, & §13 melarang backdoor, password universal, dan remote write; recovery memakai token hash sekali pakai teraudit. | PASS |
| `B-07-AC-05` | Backup/restore, updater rollback, sandbox and performance have testable controls. | Kontrol teruji pada §14, §15, §17, §18 + catatan `NOT RUN`. | §14 (paired rollback), §15 (`id.kampus.pos.sandbox` + `DEMO`), §17 (target `NFR-09` `NOT RUN`), §18 (11 vs 21 tabel). | PASS |
| `B-07-AC-06` | Minimum continuity before production distinguished from commercial tooling. | Pemulihan wajib §11.5 dipisah dari DCC/Support Bundle komersial. | §13 & §18 memisahkan `FR-077/107/110`/`NFR-13` (hari-1) dari DCC & Support Bundle penuh (`COMMERCIAL`). | PASS |
| `B-07-AC-07` | External quota/ToS/cost not claimed without verification. | Status `UNKNOWN`/`PENDING VALIDATION` untuk Rp0 ToS & code signing. | §2 & §12 mencatat ToS/kuota Google/Telegram/GitHub & biaya code signing sebagai `UNKNOWN` + fallback lokal. | PASS |
| `B-07-AC-08` | Every unresolved architecture choice has owner and acceptance gate. | Daftar keputusan terbuka memiliki owner & gate di §21. | §21 memetakan seluruh `DR-V2-*` arsitektur (`001..008`, `022..026`, `028`, `030`) dengan pemilik & gate. | PASS |

### 23.2 Pemeriksaan Dokumen

| ID | Pemeriksaan | Metode | Hasil Aktual | Status |
| --- | --- | --- | --- | --- |
| `QG-01` | Struktur 24 bagian berurutan | Skrip PowerShell | 24 heading `##` berurutan sesuai struktur wajib B-07 | PASS |
| `QG-02` | Tabel Markdown & Mermaid valid | Skrip PowerShell | Seluruh tabel valid (`0` mismatch); 3 diagram Mermaid (`2` flowchart + `1` sequenceDiagram) valid | PASS |
| `QG-03` | Tautan relatif & kebersihan Git | Skrip PowerShell + `git status`/`diff` | Tautan lokal valid (`0` broken); `0` file terlacak berubah | PASS |
| `QG-04` | Data sensitif & uji aplikasi | Inspeksi teks & scope | 0 secret/PII; uji hardware/benchmark/packaged tetap `NOT RUN` | PASS |

## 24. Revision History

| Versi | Tanggal | Perubahan | Status |
| --- | --- | --- | --- |
| `0.1.0` | Historis | Rancangan awal arsitektur. | `HISTORICAL` |
| `0.2.1` | 2026-11-11 | Baseline loopback `node:http` & Electron sandbox. | `HISTORICAL` |
| `0.3.0` | 2026-12-03 | Pembaruan target domain & integrasi; dokumen aktif saat ini di `docs/architecture/ARCHITECTURE.md`. | `DRAFT` (dokumen aktif) |
| `0.4.0-DRAFT` | 2026-12-14 | Draf paket `B-07`: audit `main.cjs`/`preload.cjs`/`app.ts`/`excelSync.ts`/`sheetsSync.ts`, C4 AS-IS/TO-BE, close guard `DR-V2-006`, sequence checkout/ambigu, DCC Rp0, continuity §11.5, & quality gate. | `DRAFT` — menunggu review koordinator |
| `0.4.0-DRAFT+WP060` | 2026-12-26 | Catatan desain & audit `V2-WP-060` (`GAP-V2-006`, `ADD-021/023`, `DR-V2-022/023`, `INV-DOM20-003`) untuk produk umum: spesifikasi DCC Rp0, Support Bundle penuh teredaksi (`NEG-01`), dan safe updater (`NEG-02`) selesai tanpa mengubah kode produksi/menghambat `M-PROD-GO`; ToS gratis & `BIZ` tetap `PENDING`. | `SEBAGIAN` — `M-COMM` / fitur nonaktif |
| `0.4.1-DRAFT` | 2026-12-14 | Penambahan subbagian §22.1 tabel disposisi 15 bagian `ARCHITECTURE.md` aktif `v0.3.0` (menandai khusus §12 `Testing architecture` yang dipertahankan) dan koreksi hitungan §19 pada `B-07-AC-02` (`8` mode kegagalan). | `DRAFT` — menunggu review koordinator |
