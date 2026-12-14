# SECURITY-RISK-RELEASE-GATES.md

## 1. Document Control

| Field | Nilai |
| --- | --- |
| Document ID | `D-03` |
| Title | Security, Operational Risk & Release Gates Audit — SAM Mart POS V2 |
| Version | `0.1.0-DRAFT` |
| Status | `REVIEW` (draf audit Batch D; bukan otorisasi rilis maupun pengesahan SOP) |
| Author / Role | Security Architect, Reliability Engineer, Financial Controls Reviewer & Release Auditor (AI Agent) |
| Reviewer | David (Koordinator), Naazmi (QA/Dokumentasi), Rahmat (Backend), Syafroni (Frontend) |
| Branch | `docs/d-03-security-risk-gates` |
| Baseline Audit SHA | `09d990f56f157328da40327a3cff90b8c2cf4bc2` (`0` perubahan kode aplikasi hingga `HEAD`) |
| Current Master / HEAD SHA | `e8aeba7934465ecd5cf3dcd98f681f297494fdb1` (`origin/master`, pasca merge PR #64, PR #65, & PR #67) |
| Audit Date | `2026-12-14` |
| Prerequisites | `D-01` (`CROSS-DOCUMENT-AUDIT.md` `FND-01..12`), `D-02` (`TRACEABILITY-AUDIT.md`), `A-03`, `A-04`, `B-05..08`, `B-12..13`, `C-01..05` |
| Next Package | `D-04` (hanya dimulai setelah review koordinator) |

### 1.1 Disposisi Dokumen Terkait (`SECURITY-RISK-RELEASE-GATES.md` adalah Artefak Baru Batch D)

| Dokumen Sumber / Aktif | Disposisi | Hubungan dengan `D-03` |
| --- | --- | --- |
| [`AUTHORIZATION.md`](../../../security/AUTHORIZATION.md) (`v0.3.0`) & [`drafts/AUTHORIZATION.md`](./AUTHORIZATION.md) (`0.4.0-DRAFT`) | **Dipertahankan sebagai referensi otorisasi** | Kontrol RBAC, `SYSTEM_ADMIN`, & recovery diaudit pada §6 |
| [`BACKUP_RECOVERY.md`](../../../security/BACKUP_RECOVERY.md) & [`THREAT_MODEL.md`](../../../security/THREAT_MODEL.md) | **Dipertahankan sebagai referensi teknis** | Batas validasi restore (§6 `BACKUP_RECOVERY.md`) & threat model diaudit pada §7–§8 |
| [`GAP-ANALYSIS.md`](../../../research/GAP-ANALYSIS.md) (`v0.1.1`) & [`drafts/GAP-ANALYSIS.md`](./GAP-ANALYSIS.md) (`0.3.0-DRAFT`) | **Dipertahankan sebagai register gap** | `GAP-V2-001`, `004`, `012`, `GAP-083`, & gerbang rilis diaudit pada §4 & §15–§17 |

---

## 2. Audit Scope

Audit menilai risiko keamanan, keandalan, integritas keuangan/stok, perangkat keras, performa, migrasi, dan kelayakan gerbang rilis (**Demo**, **Produksi**, **Komersial**) pada `HEAD` `e8aeba7934465ecd5cf3dcd98f681f297494fdb1`. **Tidak ada kode aplikasi yang diubah dan tidak ada uji destruktif/produksi yang dijalankan.**

---

## 3. Risk Model

Taksonomi risiko mencakup **13 domain risiko** (`RSK-01` s.d. `RSK-13`):

| Risk ID | Domain | Skenario & Penyebab | Dampak | Sev / Lik | Aset | Kontrol Existing | Kontrol Usulan | Owner | Bukti / Gate |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `RSK-01` | Financial Integrity | Simulasi promo/poin UI selisih dengan backend (`GAP-V2-001`) atau single-payment `LIMIT 1` (`GAP-V2-003`) | Selisih uang/setoran | `CRITICAL` / `HIGH` | Transaksi & kas | Checkout atomik lokal `node:http` | Pricing engine server + `1:N` `payments` + regression test | Rahmat / Naazmi | `OPEN` / `M-DEMO` (`009`), `M-PROD-CORE` (`019/027`) |
| `RSK-02` | Stock Integrity | Mutasi stok tidak atomik saat penerimaan/opname atau koreksi tanpa watermark | Saldo stok korup | `HIGH` / `MED` | Ledger stok | Ledger SQLite `adjustments.ts` | Watermark opname & idempotensi faktur (`V2-WP-023/025`) | Rahmat / David | `OPEN` / `M-PROD-CORE` |
| `RSK-03` | Authorization | Akses langsung API oleh role salah, `SYSTEM_ADMIN` ubah uang/stok, atau `BIZ-21` belum tertulis | Fraud / bypass izin | `CRITICAL` / `MED` | Auth & akun | `ADMIN`/`CASHIER` guard lokal | `403` backend (`AUTH-V2-18/19`), `BIZ-21` tertulis | Rahmat / David | `OPEN` / `M-PROD-CORE` (`015/058`) |
| `RSK-04` | Privacy & Data | PII member, hash sandi, atau token bocor ke log/outbox/Support Bundle | Kebocoran data | `HIGH` / `MED` | Data member & auth | Redaksi log dasar | Larangan PII outbound (`CT-06`) & redaksi bundle | Rahmat / Naazmi | `OPEN` / `M-PROD-CORE`, `M-COMM` |
| `RSK-05` | Local Host & Desktop | IPC/loopback tanpa origin validation atau Windows ACL longgar | Eksekusi lokal tak sah | `HIGH` / `MED` | Electron & PC toko | `node:http` loopback & sandbox guard | `before-quit` guard, origin/ACL check (`V2-WP-004/053`) | Rahmat / Syafroni | `OPEN` / `M-PROD-CORE` |
| `RSK-06` | Backup & Restore | Cadangan korup timpa DB aktif atau tidak ada restore drill & teknisi cadangan (`GAP-V2-012`) | Kehilangan data permanen | `CRITICAL` / `MED` | SQLite operasional | `VACUUM INTO` & checksum uji | Restore salinan terisolasi, BCP/DRP, drill §11.5 | Naazmi / David | `OPEN` / `M-PROD-GO` (`005/059`) |
| `RSK-07` | Hardware & Operator | Printer gagal setelah commit atau perangkat `VAL-04` belum diuji | Antrean kasir macet | `HIGH` / `HIGH` | Struk & kasir | Cetak pasca-commit & reprint | Uji fisik `VAL-04` & fallback manual (`V2-WP-045`) | Naazmi / Syafroni | `NOT RUN` / `M-PROD-GO` |
| `RSK-08` | Sync & Excel | Race condition TOCTOU timpa workbook asing (`GAP-083`) atau head-of-line block outbox (`GAP-V2-011`) | File rusak / antrean macet | `HIGH` / `HIGH` | Excel & Sheets | Cek ownership sebelum rename | Tulis atomik aman (`006`) + karantina `sync_outbox` (`007`) | Rahmat / Naazmi | `OPEN` / `M-DEMO`, `M-PROD-CORE` |
| `RSK-09` | Updater & Installer | Installer `.exe` atau auto-updater menimpa DB SQLite / config lokal | Data toko hilang saat update | `HIGH` / `MED` | Installer Windows | `prepare-runtime.mjs` | Uji upgrade non-destruktif (`V2-WP-045/060`) | Naazmi / Rahmat | `NOT RUN` / `M-PROD-GO`, `M-COMM` |
| `RSK-10` | Availability & Shutdown | Tutup aplikasi saat checkout `PREPARED` / sync berjalan (`GAP-V2-004`) | Transaksi gantung / DB lock | `CRITICAL` / `HIGH` | Proses & SQLite | Idempotency key `checkoutRecovery` | Electron `before-quit` + graceful `node:http` (`V2-WP-053`) | Syafroni & Rahmat | `OPEN` / `M-PROD-CORE` |
| `RSK-11` | Migration & Cutover | Impor RitelTeam tanpa sampel `VAL-03`, leading-zero rusak, atau tekanan `31 Des 2026` | Saldo awal salah / cutover gagal | `CRITICAL` / `HIGH` | Data awal toko | `openingFixture.ts` | Staging, rekonsiliasi saldo, rehearsal & rollback (`046/047`) | David / Rahmat | `NOT RUN` / `M-PROD-MIG` |
| `RSK-12` | Performance & Scale | Katalog `50k–100k` SKU / `5M` baris lambat atau riwayat >100 baris terpotong (`GAP-V2-002/010`) | Kasir macet saat ramai | `HIGH` / `MED` | SQLite & UI kasir | Query dasar existing | FTS5/prefix index + keyset pagination + benchmark (`040/057`) | Rahmat / Syafroni | `NOT RUN` / `M-PROD-MIG` |
| `RSK-13` | External & DCC | Kuota gratis/ToS Sheets, Apps Script, Drive, Telegram, GitHub Releases berubah (`DR-V2-022`) | Layanan monitoring berhenti / berbayar | `MED` / `MED` | Monitoring & DCC | Offline-first tanpa cloud transaksi | Audit ToS `Rp0` & status opsional (`V2-WP-044/060`) | David / Rahmat | `UNKNOWN` / `M-COMM` |

---

## 4. Critical Gap Review

Keempat gap kritis wajib tetap berstatus **`OPEN`** hingga perbaikan kode, regression test, dan review independen lulus:
1. **`GAP-V2-001` (`CRITICAL` — Harga UI vs Backend):** Mitigasi demo & regression test wajib ditugaskan ke `V2-WP-009` (`M-DEMO`), sedangkan pricing engine backend tunggal ditugaskan ke `V2-WP-019`, `V2-WP-027`, `V2-WP-028` (`M-PROD-CORE`).
2. **`GAP-V2-004` (`CRITICAL` — Close Guard & Graceful Shutdown):** IPC `before-quit` guard Electron & graceful shutdown `node:http` ditugaskan ke `V2-WP-053` (`M-PROD-CORE`).
3. **`GAP-V2-012` (`CRITICAL` — BCP/DRP & Pemulihan §11.5):** Restore salinan terisolasi (`V2-WP-005`), emergency recovery `SYSTEM_ADMIN` (`V2-WP-058`), serta SOP BCP/DRP, drill restore, dan teknisi cadangan (`V2-WP-059`) wajib sebelum `M-PROD-GO`.
4. **`GAP-083` (`HIGH` — Excel Sync TOCTOU):** Reproduksi dan tulis atomik aman pada `excelSync.ts` ditugaskan ke `V2-WP-006` (`M-DEMO`/`M-PROD-CORE`).

---

## 5. Financial / Stock Integrity

- **Representasi Uang & Presisi:** Fixed-point skala `100` berstatus **`CANDIDATE`** (`REV-A04-05`), belum final sebelum evaluasi harga pecahan, HPP, konversi kemasan, dan batas safe integer.
- **Checkout `1:N` & Ambiguitas Eksternal:** `GAP-V2-003` (`LIMIT 1`/`MIN(id)` pada `payments`) wajib diganti `1:N` `payments` (`V2-WP-027`). Berdasarkan `DATABASE.md` (`0.4.0-DRAFT`), `payments.method_code` mencakup `CREDIT` dan `ALLOCATION` sehingga penjualan kredit/alokasi Rp100 yang disetujui tetap mencatat baris `payments.amount_rp = 100` (berdampingan dengan `member_receivables` / `allocation_entries`), dan setiap baris `payments.amount_rp` mencatat **nominal yang diterapkan** ke transaksi sehingga invarian `SUM(payments.amount_rp) == sales.total_rp` (`DB-INV-03`) selalu terpenuhi; uang tunai yang diterima (`cash_received_rp`) dan kembalian (`change_rp = cash_received_rp - cash_applied_rp`) dicatat terpisah pada `checkout_attempt_quotes`/struk. Status QRIS/EDC `UNKNOWN`/`PENDING` wajib menahan commit (`FLOW-04` / `DB-INV-07`).
- **Pajak `11%`, Kredit Hari-1, Tempo, & Kas Supplier:** Seluruhnya berstatus **`REPORTED` (`14 Des 2026`) / `PENDING`** pengesahan tertulis pengelola (`BIZ-06, 09, 12..17, 25`). Retur/void/refund tetap **`DEFERRED`** (`V2-WP-050`).

---

## 6. Authorization and Privacy

- **Role Aktual vs Target:** Aplikasi aktual hanya memiliki `ADMIN` dan `CASHIER`. Target `4` role (`SYSTEM_ADMIN`, `ADMIN`, `CASHIER`, `STOCK_CREW`) + profil read-only `Manajer`/`Owner` menunggu `BIZ-21/24` tertulis (`V2-WP-013/015/016/058`).
- **Isolasi `SYSTEM_ADMIN` & Pemulihan Offline:** `SYSTEM_ADMIN` dilarang memodifikasi uang/stok (`AUTH-V2-18/19` wajib `403`), sementara `emergency_recovery_tokens` wajib bekerja offline saat akun admin terkunci (`§11.5`).
- **Akses Jarak Jauh:** `CT-04` melarang remote write (`V2-WP-056` ditahan); tidak ada backdoor atau password universal.

---

## 7. Desktop and Supply Chain

- **Trust Boundary:** Renderer React berkomunikasi ke `node:http` loopback dan IPC Electron (`desktop/main.cjs`, `preload.cjs`). Perlu verifikasi IPC allowlist, path sandbox (tolak junction/REAL), dan Windows ACL (`V2-WP-003/004/053`).
- **Supply Chain & Installer:** Pengujian packaging/signing installer `.exe` dan uji upgrade non-destruktif terhadap DB/config lokal berstatus **`NOT RUN`** (`V2-WP-045`).

---

## 8. Backup and Disaster Recovery

- **Minimum Pemulihan (§11.5):** Wajib mencakup (1) emergency account recovery (`V2-WP-058`), (2) restore teruji pada salinan terisolasi sesuai `docs/security/BACKUP_RECOVERY.md` §6 (`V2-WP-005`), dan (3) SOP BCP/DRP + drill restore bertanda tangan + teknisi cadangan (`V2-WP-059`).
- **Target RPO/RTO & Retensi:** Seluruh angka RPO/RTO dan retensi berstatus **`CANDIDATE`**; tidak ada jaminan pemulihan tanpa drill nyata (`NOT RUN`).

---

## 9. Sync and External Services

- **Excel Lokal (`GAP-083`):** Cek kepemilikan sebelum rename masih rentan TOCTOU; wajib ditutup pada `V2-WP-006` dengan skenario file terkunci & penulis paralel.
- **Google Sheets (`GAP-V2-011`):** `sync_outbox` wajib memisahkan penolakan permanen (payload >30KB / namespace salah) ke karantina agar tidak memblokir event valid, serta menjaga presisi milidetik (`V2-WP-007`). Gangguan internet tidak boleh menghambat transaksi kasir lokal.

---

## 10. Hardware and Operator Safety

- **Status Perangkat (`VAL-04`):** Model printer thermal, barcode scanner, cash drawer, dan prosedur HP kasir cek `QRIS BRI` (`REPORTED`) **belum diuji fisik** (`NOT RUN` pada `V2-WP-045`).
- **Ketahanan Cetak & Prosedur Operator:** Cetak struk berjalan pasca-commit dengan cetak ulang bernomor transaksi sama. `HANDOVER.md` §13 (`FR-077`) masih `INCOMPLETE` (`FND-06`).

---

## 11. Performance and Long-term Reliability

- **Target Skala (`CANDIDATE`):** `50k–100k` SKU, `200k` barcode, `5M` detail transaksi; target latensi scan `<100ms`, cari nama `<300ms`, pagination `<500ms` (`V2-WP-057`, `GAP-V2-002`) serta paginasi >100 transaksi (`V2-WP-040`, `GAP-V2-010`).
- **Status Uji:** Benchmark `100k` SKU dan soak test **`NOT RUN`**.

---

## 12. Migration and Cutover

- **Ketergantungan `VAL-03`:** Sampel ekspor `RitelTeam` belum tersedia (`PENDING`). Staging, normalisasi barcode leading-zero, rekonsiliasi saldo awal (`V2-WP-046`), serta rehearsal + rollback (`V2-WP-047`) seluruhnya **`NOT RUN`**.
- **Tekanan `31 Des 2026` (`REPORTED`):** Berakhirnya langganan `RitelTeam` tidak boleh menjadi alasan melompati `REL-24` (UAT teknis), `REL-25` (pilot paralel), atau `§11.5`.

---

## 13. DCC and Commercial Risks

- **Status `DEFERRED` (`M-COMM`):** `V2-WP-060` (Developer Control Center Rp0, Support Bundle penuh `INV-DOM20-003`, dan safe updater) berada pada fase komersial.
- **Feasibility Rp0 & ToS:** Klaim biaya Rp0 untuk layanan pihak ketiga (Google Sheets/Looker/Apps Script/Drive, Telegram, GitHub Releases) berstatus **`UNKNOWN` / `UNVERIFIED`** terhadap ToS & kuota produksi (`DR-V2-022`).

---

## 14. Evidence and NOT RUN Register

| Kategori Bukti | SHA / Tanggal | Hasil Aktual | Status Penggunaan |
| --- | --- | --- | --- |
| Suite Unit/Integrasi Historis | `09d990f` (`8 Des 2026`) | `509/509 PASS` (`8` desktop, `218` backend, `283` frontend + typecheck) | **Bukti Historis** (bukan tes baru Batch D) |
| Audit Dokumentasi Batch B–D | `e8aeba7` (`14 Des 2026`) | `0` perubahan kode aplikasi (`CODE_DIFF = 0`) | **Aktif** (dokumen & prompt) |
| Hardware (`VAL-04`), Migrasi (`VAL-03`), Benchmark `100k`, Drill Restore §11.5, UAT/Pilot (`REL-24/25`), Tracker Live (`C-05`) | — | Belum dijalankan | **`NOT RUN` / `BLOCKED`** |

---

## 15. Demo Gate (`M-DEMO` — `CONDITIONAL`)

| Syarat Gate | Pemilik | Status | Catatan |
| --- | --- | --- | --- |
| Isolasi sandbox & cold-start offline (`V2-WP-003`) | Naazmi | `CONDITIONAL` | Verifikasi bukti `REVIEW` & `task-033` |
| Mitigasi `GAP-V2-001` & regression test UI vs BE (`V2-WP-009`) | Naazmi / Syafroni | `READY` (belum dijalankan) | Wajib lulus sebelum demo |
| Perbaikan Excel TOCTOU `GAP-083` (`V2-WP-006`) | Rahmat | `CONDITIONAL` | Uji tulis paralel & file terkunci |
| **Hasil Gate `M-DEMO`** | — | **`CONDITIONAL`** | Boleh untuk demo sandbox terisolasi jika syarat di atas lulus; **bukan** izin produksi |

---

## 16. Production Gate (`M-PROD-CORE` / `M-PROD-MIG` / `M-PROD-GO` — `FAIL` / `NO-GO`)

| Syarat Mutlak Produksi | Pemilik | Status | Konsekuensi |
| --- | --- | --- | --- |
| Tutup `GAP-V2-001` (pricing BE `019/027`), `GAP-V2-003` (`1:N` `payments`), `GAP-V2-004` (`053`), `GAP-V2-011` (`007`), `GAP-083` (`006`) | Rahmat / Syafroni | `FAIL` (`OPEN`) | **Blokir `M-PROD-CORE`** |
| Pengesahan tertulis `14 BIZ + 8 VAL` & `BIZ-21` (`SYSTEM_ADMIN`) + 8 fakta `14 Des 2026` | David -> Pengelola | `FAIL` (`PENDING`) | **Blokir `M-PROD-CORE` & Cutover** |
| Pemulihan §11.5: `V2-WP-005` + `058` + `059` (drill restore & teknisi cadangan) | David / Naazmi / Rahmat | `FAIL` (`NOT RUN`) | **Blokir `M-PROD-GO`** |
| Migrasi `RitelTeam` (`VAL-03`, `046/047`), benchmark `50k/100k` (`057`), hardware `VAL-04` (`045`), UAT `REL-24` (`048`), pilot `REL-25` (`049`) | Tim & Pengelola | `FAIL` (`NOT RUN`) | **Blokir `M-PROD-MIG` & `M-PROD-GO`** |

---

## 17. Commercial Gate (`M-COMM` — `FAIL` / `NO-GO`)

- Terblokir oleh `M-PROD-GO` (`FAIL`), `V2-WP-060` (`DEFERRED`: `DCC` Rp0, `INV-DOM20-003` Support Bundle penuh, safe updater), `GAP-V2-016B` (multi-outlet `DEFERRED`), dan audit ToS/biaya Rp0 (`UNKNOWN`).

---

## 18. Remediation and Retest Plan

| Urutan | Gap / Risiko | WP Terkait | Syarat Retest & Bukti Wajib | Reviewer Independen |
| --- | --- | --- | --- | --- |
| `1` | `GAP-V2-001` (Demo) & `GAP-083` | `V2-WP-009`, `V2-WP-006` | Regression test UI vs BE (`REV-A04-08`) & uji lock/race Excel | Syafroni / Naazmi |
| `2` | `GAP-V2-004` & `GAP-V2-011` | `V2-WP-053`, `V2-WP-007` | Uji `before-quit` saat `PREPARED` + karantina dead-letter `sync_outbox` | David / Naazmi |
| `3` | `GAP-V2-001` (Core) & `GAP-V2-003` | `V2-WP-019`, `V2-WP-027`, `V2-WP-028` | `SUM(payments) == total_rp`, `0` query `LIMIT 1`, `403` auth negative tests | David / Naazmi |
| `4` | Pemulihan §11.5 (`GAP-V2-012/017`) | `V2-WP-005`, `V2-WP-058`, `V2-WP-059` | Uji `emergency_recovery_tokens` offline, `AUTH-V2-18/19`, & berita acara drill restore | Naazmi / Rahmat |
| `5` | Migrasi, Performa, Hardware, UAT/Pilot | `V2-WP-057`, `045..049` | Log benchmark `100k` SKU, rekonsiliasi `VAL-03`, berita acara `VAL-04`, & tanda tangan `REL-25` | Naazmi / Pengelola |

---

### 18.1 Matriks Uji Negatif Wajib (`D-03-AC-02`)

| Domain | Skenario Negatif | Hasil Diharapkan | WP Terkait |
| --- | --- | --- | --- |
| Keuangan (`1:N` & `GAP-V2-001`) | `SUM(payments.amount_rp) != sales.total_rp`, harga/diskon UI != server, atau status QRIS `UNKNOWN` | Commit ditolak (`400`/`409`), `0` mutasi `sales`/`payments`, retry payload beda ditolak | `V2-WP-009`, `019`, `027` |
| Atomisitas Stok | Gagal simpan faktur penerimaan atau selisih opname stale (watermark berubah) | Rollback penuh transaksi SQLite (`BEGIN IMMEDIATE`), saldo ledger tidak berubah | `V2-WP-023`, `025` |
| Kredit Member | Transaksi kredit melebihi limit atau memakai member nonaktif/diblokir | Checkout ditolak (`400`/`403`), saldo piutang tidak bertambah | `V2-WP-030`, `033` |
| Shift | Penutupan shift bersamaan dengan checkout, checkout tanpa shift aktif, atau kasir lain menutup shift | Transaksi terserialisasi: jika penutupan shift menang, checkout ditolak tanpa penjualan tercatat (checkout baru wajib shift aktif); jika checkout menang, penjualan masuk total penutupan; tutup shift oleh non-pemilik ditolak (`403`) | `V2-WP-037`, `038` |
| Autentikasi & RBAC | Akses endpoint tanpa sesi (`401`) atau role tidak sah / `SYSTEM_ADMIN` ubah uang/stok (`403`) | Ditolak `401`/`403` di backend dengan `0` mutasi data & tercatat di `audit_log` | `V2-WP-004`, `015`, `058` |

---

## 19. Residual Risks and Approvals

- **Persetujuan Tertulis Belum Ada:** `BIZ-21` (`SYSTEM_ADMIN`) baru lisan (`David`, 14 Des 2026); `8` fakta 14 Des 2026 berstatus `REPORTED`.
- **Risiko Tata Kelola:** Beban reviewer `C-03` timpang (`Naazmi` 24/23 vs `Syafroni` 3); `FND-03` (`REQUIREMENTS.md` 12 elipsis & `DECISIONS.md:295`) dan `C-05` (`NOT RUN`) masih terbuka.

---

## 20. Release Recommendation

- **Demo Sandbox:** **`CONDITIONAL`** (hanya pada sandbox terisolasi data sintetis setelah `V2-WP-003`, `006`, `009` lulus).
- **Produksi & Cutover Toko:** **`NO-GO` (`FAIL`)**. **Kriteria No-Go / Rollback Trigger:** setiap selisih uang/stok, kegagalan restore drill §11.5, kegagalan `before-quit` guard, ketiadaan sampel `VAL-03` / uji hardware `VAL-04`, atau belum adanya pengesahan tertulis pengelola UMRI. Rekomendasi ini bersifat audit teknis dan **bukan** otorisasi rilis.
- **Komersial:** **`NO-GO` (`FAIL`)**.

---

## 21. Quality Gate

| ID | Kriteria | Expected | Actual / Evidence | Status |
| --- | --- | --- | --- | --- |
| `D-03-AC-01` | Critical gaps have evidence-backed status and explicit retest; no false closure. | `GAP-V2-001/004/012` & `GAP-083` `OPEN` dengan rencana retest. | §4 & §18 mempertahankan keempatnya `OPEN` dengan syarat retest & reviewer. | `PASS` |
| `D-03-AC-02` | Financial/stock/credit/shift and auth negative cases covered in risk/test plan. | Kasus negatif uang, atomisitas stok, kredit, shift, & auth (`401`/`403`) tercakup lengkap. | §3, §5, §6, & §18.1 merinci seluruh kasus negatif keuangan, atomisitas stok, kredit, shift, `401`, dan `403` beserta hasil yang diharapkan. | `PASS` |
| `D-03-AC-03` | All three gates separately scored; hardware, migration, UAT, pilot, restore not claimed PASS without proof. | 3 gate terpisah; item fisik/migrasi/restore tetap `NOT RUN`/`FAIL`. | §14–§17 menilai terpisah: Demo `CONDITIONAL`, Produksi `FAIL`, Komersial `FAIL`. | `PASS` |
| `D-03-AC-04` | BCP/DRP, minimum emergency recovery and alternate technician remain production requirements. | Syarat §11.5 wajib sebelum `M-PROD-GO`. | §4, §8, & §16 mengunci `V2-WP-005/058/059` sebagai syarat wajib produksi. | `PASS` |
| `D-03-AC-05` | Cloud/Rp0 feasibility accurately labeled; no unsafe remote access. | Rp0 berlabel `UNKNOWN`/`UNVERIFIED`; `CT-04` terjaga. | §6, §9, & §13 melabeli ToS/kuota `UNKNOWN` & melarang remote write. | `PASS` |
| `D-03-AC-06` | Release recommendation not mistaken for approval; unresolved critical risk yields NO-GO/FAIL. | Rekomendasi `NO-GO`/`FAIL` produksi & bukan otorisasi. | §20 secara tegas menyatakan `NO-GO` produksi/komersial & bukan izin rilis. | `PASS` |
| `D-03-AC-07` | No live or destructive test executed without permission. | `0` tes produksi/destruktif dijalankan. | §2 & §14 memastikan `0` perubahan kode dan `0` uji destruktif/produksi. | `PASS` |

---

## 22. Revision History

| Versi | Tanggal | Penulis | Ringkasan Perubahan |
| --- | --- | --- | --- |
| `0.1.0-DRAFT` | `2026-12-14` | AI Agent (Batch D Security & Release Auditor) | Penyusunan awal `SECURITY-RISK-RELEASE-GATES.md` (`22` bagian) pada `master` `e8aeba7`. |
