# AI-PROMPT-REGISTER — SAM Mart POS V2

> **Draf paket `C-04` — bukan dokumen aktif.** Register ini menyediakan **`60` prompt eksekusi siap salin (`PRM-WP-001`..`PRM-WP-060`)** beserta berkas Markdown individual di `docs/planning/v2/drafts/prompts/V2-WP-001..060.md` pada `master` `959babe8a258fed7b1a849cfd60b0b8f6d03815b`. **Tidak ada WP yang dieksekusi oleh paket ini; `V2-WP-054..056` tetap evaluasi saja, dan penugasan reviewer dari `C-03` ditandai *tentative* (belum dikunci final).**

## 1. Document Control

| Atribut | Nilai |
| --- | --- |
| Document | AI Prompt Register & Execution Templates — SAM Mart POS V2 |
| Project | SAM Mart POS (SAM Mart Universitas Muhammadiyah Riau) |
| Version | `0.1.0-DRAFT` |
| Status | `DRAFT` — menunggu review koordinator sebelum `C-05` |
| Last Updated | 2026-12-14 |
| Document Owner | David (Koordinator) & Naazmi (QA/Dokumentasi) |
| Paket | `C-04` — Master Prompt Library v2.0; prasyarat `C-01`–`C-03` |
| Disusun oleh | AI agent (sesi Antigravity) atas penugasan pengguna 2026-12-14; reviewer: koordinator |
| Lokasi draf | `docs/planning/v2/drafts/AI-PROMPT-REGISTER.md` + `docs/planning/v2/drafts/prompts/V2-WP-001..060.md` |
| Baseline HEAD | `959babe8a258fed7b1a849cfd60b0b8f6d03815b` (`master` == `origin/master`) |
| Baseline audit A-03 | `09d990f56f157328da40327a3cff90b8c2cf4bc2` (`0` diff kode hingga `959babe`) |
| Prasyarat | `C-01`, `C-02` (dikoreksi: `5 READY + 16 CONDITIONAL + 35 BLOCKED + 4 DEFERRED = 60`), `C-03` (terbuka: ketimpangan reviewer) |

## 2. Prompt Generation Contract

- Setiap WP hasil konsolidasi `C-01` (`60` paket `V2-WP-001..060`) memiliki **tepat 1 prompt eksekusi (`PRM-WP-001..060`)** pada berkas terpisah agar tidak terpotong batas sel spreadsheet.
- **Koreksi `C-02` & Temuan Terbuka `C-03`:** Distribusi readiness aktual adalah **`5 READY`**, **`16 CONDITIONAL`** (bukan `14`), **`35 BLOCKED`** (bukan `36`), dan **`4 DEFERRED`** (total **`60`**). Temuan `C-03` mengenai ketimpangan beban reviewer (`Naazmi` reviewer `24` paket & backup `23`, sedangkan `Syafroni` reviewer `3` paket; owner aktual `Naazmi` `9`, `Syafroni` `13`) dicatat terbuka sehingga seluruh kolom reviewer di register ini berstatus **`tentative`** (belum dikunci final).

## 3. Source and WP Mapping

- Seluruh prompt terikat pada: [`AGENTS.md`](../../../../AGENTS.md), [`PROGRESS.md`](../../../../PROGRESS.md), `C-01`–`C-03`, `B-01`–`B-13`, dan [`TASKS.md`](../../../product/TASKS.md) `v0.4.0`.
- **Sebaran Kategori (`60` WP):** `coding` = **`36`**, `noncoding` = **`17`**, `mixed` = **`7`**.
- **Pelestarian Prompt Lama (`v0.4.0` §11):**

| Bagian `TASKS.md` `v0.4.0` | Disposisi | Padanan di `C-04` | Alasan |
| --- | --- | --- | --- |
| §11 Tracker dan prompt V2 | **Diganti draf ini** | §4 (`60` prompt) & §13 (`PROMPT AI V2`) | Diperluas dari rujukan awal menjadi `60` prompt individual terhash (`PRM-WP-001..060`). |

## 4. Prompt Index

Indeks **`60` prompt eksekusi (`PRM-WP-001`..`PRM-WP-060`)** beserta tautan berkas dan hash SHA-256 (12 karakter awal):

| Prompt ID | WP ID | Kategori | Readiness | Owner (PIC) | Reviewer (`tentative`) | Branch | File Prompt | SHA-256 (12) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `PRM-WP-001` | `V2-WP-001` | `noncoding` | `READY` | `David` | `Naazmi` (tentative) | `docs/v2-wp-001` | [`V2-WP-001.md`](prompts/V2-WP-001.md) | `9ed2664536b2` |
| `PRM-WP-002` | `V2-WP-002` | `noncoding` | `CONDITIONAL` | `David` | `Naazmi` (tentative) | `docs/v2-wp-002` | [`V2-WP-002.md`](prompts/V2-WP-002.md) | `09da58a45d22` |
| `PRM-WP-003` | `V2-WP-003` | `mixed` | `CONDITIONAL` | `Naazmi` | `Rahmat` (tentative) | `chore/v2-wp-003` | [`V2-WP-003.md`](prompts/V2-WP-003.md) | `c7d1b78ab2a7` |
| `PRM-WP-004` | `V2-WP-004` | `coding` | `CONDITIONAL` | `Rahmat` | `Naazmi` (tentative) | `feat/v2-wp-004` | [`V2-WP-004.md`](prompts/V2-WP-004.md) | `3a49b3668d63` |
| `PRM-WP-005` | `V2-WP-005` | `mixed` | `CONDITIONAL` | `Naazmi` | `Rahmat` (tentative) | `chore/v2-wp-005` | [`V2-WP-005.md`](prompts/V2-WP-005.md) | `30a284305284` |
| `PRM-WP-006` | `V2-WP-006` | `coding` | `CONDITIONAL` | `Rahmat` | `Naazmi` (tentative) | `feat/v2-wp-006` | [`V2-WP-006.md`](prompts/V2-WP-006.md) | `77a07dc01b36` |
| `PRM-WP-007` | `V2-WP-007` | `coding` | `CONDITIONAL` | `Rahmat` | `Naazmi` (tentative) | `feat/v2-wp-007` | [`V2-WP-007.md`](prompts/V2-WP-007.md) | `9fb29940da44` |
| `PRM-WP-008` | `V2-WP-008` | `coding` | `READY` | `Naazmi` | `Rahmat` (tentative) | `feat/v2-wp-008` | [`V2-WP-008.md`](prompts/V2-WP-008.md) | `1cd874ee7be0` |
| `PRM-WP-009` | `V2-WP-009` | `coding` | `READY` | `Naazmi` | `Syafroni` (tentative) | `feat/v2-wp-009` | [`V2-WP-009.md`](prompts/V2-WP-009.md) | `96f6a8b78723` |
| `PRM-WP-010` | `V2-WP-010` | `noncoding` | `CONDITIONAL` | `David` | `Naazmi` (tentative) | `docs/v2-wp-010` | [`V2-WP-010.md`](prompts/V2-WP-010.md) | `e4568da33e2e` |
| `PRM-WP-011` | `V2-WP-011` | `noncoding` | `CONDITIONAL` | `David` | `Rahmat` (tentative) | `docs/v2-wp-011` | [`V2-WP-011.md`](prompts/V2-WP-011.md) | `bbb919df9168` |
| `PRM-WP-012` | `V2-WP-012` | `noncoding` | `CONDITIONAL` | `David` | `Rahmat` (tentative) | `docs/v2-wp-012` | [`V2-WP-012.md`](prompts/V2-WP-012.md) | `fe5af48b956d` |
| `PRM-WP-013` | `V2-WP-013` | `noncoding` | `CONDITIONAL` | `David` | `Rahmat` (tentative) | `docs/v2-wp-013` | [`V2-WP-013.md`](prompts/V2-WP-013.md) | `a42c9d4fd5ac` |
| `PRM-WP-014` | `V2-WP-014` | `noncoding` | `CONDITIONAL` | `Rahmat` | `David` (tentative) | `docs/v2-wp-014` | [`V2-WP-014.md`](prompts/V2-WP-014.md) | `a1802d31026f` |
| `PRM-WP-015` | `V2-WP-015` | `coding` | `BLOCKED` | `Rahmat` | `David` (tentative) | `feat/v2-wp-015` | [`V2-WP-015.md`](prompts/V2-WP-015.md) | `260568b6b812` |
| `PRM-WP-016` | `V2-WP-016` | `coding` | `BLOCKED` | `Syafroni` | `Naazmi` (tentative) | `feat/v2-wp-016` | [`V2-WP-016.md`](prompts/V2-WP-016.md) | `f6b683a3b140` |
| `PRM-WP-017` | `V2-WP-017` | `coding` | `BLOCKED` | `Rahmat` | `David` (tentative) | `feat/v2-wp-017` | [`V2-WP-017.md`](prompts/V2-WP-017.md) | `45d81fef0d15` |
| `PRM-WP-018` | `V2-WP-018` | `coding` | `BLOCKED` | `Syafroni` | `Naazmi` (tentative) | `feat/v2-wp-018` | [`V2-WP-018.md`](prompts/V2-WP-018.md) | `340802008983` |
| `PRM-WP-019` | `V2-WP-019` | `coding` | `BLOCKED` | `Rahmat` | `David` (tentative) | `feat/v2-wp-019` | [`V2-WP-019.md`](prompts/V2-WP-019.md) | `995e46297266` |
| `PRM-WP-020` | `V2-WP-020` | `coding` | `BLOCKED` | `Syafroni` | `Naazmi` (tentative) | `feat/v2-wp-020` | [`V2-WP-020.md`](prompts/V2-WP-020.md) | `5ff9e1307a1d` |
| `PRM-WP-021` | `V2-WP-021` | `coding` | `BLOCKED` | `Rahmat` | `David` (tentative) | `feat/v2-wp-021` | [`V2-WP-021.md`](prompts/V2-WP-021.md) | `e3ef2a954360` |
| `PRM-WP-022` | `V2-WP-022` | `coding` | `BLOCKED` | `Syafroni` | `Naazmi` (tentative) | `feat/v2-wp-022` | [`V2-WP-022.md`](prompts/V2-WP-022.md) | `6d1d4c301273` |
| `PRM-WP-023` | `V2-WP-023` | `coding` | `BLOCKED` | `Rahmat` | `David` (tentative) | `feat/v2-wp-023` | [`V2-WP-023.md`](prompts/V2-WP-023.md) | `794e48fa7852` |
| `PRM-WP-024` | `V2-WP-024` | `coding` | `BLOCKED` | `Syafroni` | `Naazmi` (tentative) | `feat/v2-wp-024` | [`V2-WP-024.md`](prompts/V2-WP-024.md) | `1f4955e156cc` |
| `PRM-WP-025` | `V2-WP-025` | `coding` | `BLOCKED` | `Rahmat` | `David` (tentative) | `feat/v2-wp-025` | [`V2-WP-025.md`](prompts/V2-WP-025.md) | `fb31873c42d3` |
| `PRM-WP-026` | `V2-WP-026` | `coding` | `BLOCKED` | `Syafroni` | `Naazmi` (tentative) | `feat/v2-wp-026` | [`V2-WP-026.md`](prompts/V2-WP-026.md) | `6921b58ff940` |
| `PRM-WP-027` | `V2-WP-027` | `coding` | `BLOCKED` | `Rahmat` | `David` (tentative) | `feat/v2-wp-027` | [`V2-WP-027.md`](prompts/V2-WP-027.md) | `dd53ecf083dc` |
| `PRM-WP-028` | `V2-WP-028` | `coding` | `BLOCKED` | `Syafroni` | `Naazmi` (tentative) | `feat/v2-wp-028` | [`V2-WP-028.md`](prompts/V2-WP-028.md) | `3e1105919411` |
| `PRM-WP-029` | `V2-WP-029` | `coding` | `CONDITIONAL` | `Syafroni` | `Rahmat` (tentative) | `feat/v2-wp-029` | [`V2-WP-029.md`](prompts/V2-WP-029.md) | `d9565b94d9a0` |
| `PRM-WP-030` | `V2-WP-030` | `coding` | `BLOCKED` | `Rahmat` | `David` (tentative) | `feat/v2-wp-030` | [`V2-WP-030.md`](prompts/V2-WP-030.md) | `891c1c9bbdfb` |
| `PRM-WP-031` | `V2-WP-031` | `coding` | `BLOCKED` | `Syafroni` | `Naazmi` (tentative) | `feat/v2-wp-031` | [`V2-WP-031.md`](prompts/V2-WP-031.md) | `975cc2cbd036` |
| `PRM-WP-032` | `V2-WP-032` | `coding` | `BLOCKED` | `Rahmat` | `David` (tentative) | `feat/v2-wp-032` | [`V2-WP-032.md`](prompts/V2-WP-032.md) | `2f98db57eff5` |
| `PRM-WP-033` | `V2-WP-033` | `coding` | `BLOCKED` | `Rahmat` | `David` (tentative) | `feat/v2-wp-033` | [`V2-WP-033.md`](prompts/V2-WP-033.md) | `3ca23f2299dd` |
| `PRM-WP-034` | `V2-WP-034` | `coding` | `BLOCKED` | `Syafroni` | `Naazmi` (tentative) | `feat/v2-wp-034` | [`V2-WP-034.md`](prompts/V2-WP-034.md) | `903487810039` |
| `PRM-WP-035` | `V2-WP-035` | `coding` | `BLOCKED` | `Rahmat` | `David` (tentative) | `feat/v2-wp-035` | [`V2-WP-035.md`](prompts/V2-WP-035.md) | `bd3b6cd995b9` |
| `PRM-WP-036` | `V2-WP-036` | `coding` | `BLOCKED` | `Syafroni` | `Naazmi` (tentative) | `feat/v2-wp-036` | [`V2-WP-036.md`](prompts/V2-WP-036.md) | `56cb32b8c4b4` |
| `PRM-WP-037` | `V2-WP-037` | `coding` | `BLOCKED` | `Rahmat` | `David` (tentative) | `feat/v2-wp-037` | [`V2-WP-037.md`](prompts/V2-WP-037.md) | `ebfeb1f7301f` |
| `PRM-WP-038` | `V2-WP-038` | `coding` | `BLOCKED` | `Syafroni` | `Naazmi` (tentative) | `feat/v2-wp-038` | [`V2-WP-038.md`](prompts/V2-WP-038.md) | `c8273ae4b53b` |
| `PRM-WP-039` | `V2-WP-039` | `coding` | `READY` | `Naazmi` | `Syafroni` (tentative) | `feat/v2-wp-039` | [`V2-WP-039.md`](prompts/V2-WP-039.md) | `0d544241b717` |
| `PRM-WP-040` | `V2-WP-040` | `coding` | `BLOCKED` | `Rahmat` | `David` (tentative) | `feat/v2-wp-040` | [`V2-WP-040.md`](prompts/V2-WP-040.md) | `17bf958595ca` |
| `PRM-WP-041` | `V2-WP-041` | `coding` | `BLOCKED` | `Syafroni` | `Naazmi` (tentative) | `feat/v2-wp-041` | [`V2-WP-041.md`](prompts/V2-WP-041.md) | `c013e17f5d53` |
| `PRM-WP-042` | `V2-WP-042` | `coding` | `CONDITIONAL` | `Rahmat` | `David` (tentative) | `feat/v2-wp-042` | [`V2-WP-042.md`](prompts/V2-WP-042.md) | `d42eaed9cfea` |
| `PRM-WP-043` | `V2-WP-043` | `noncoding` | `BLOCKED` | `Naazmi` | `Rahmat` (tentative) | `docs/v2-wp-043` | [`V2-WP-043.md`](prompts/V2-WP-043.md) | `9e573d2dde14` |
| `PRM-WP-044` | `V2-WP-044` | `noncoding` | `DEFERRED` | `David` | `Rahmat` (tentative) | `docs/v2-wp-044` | [`V2-WP-044.md`](prompts/V2-WP-044.md) | `4f46cb6faf80` |
| `PRM-WP-045` | `V2-WP-045` | `mixed` | `BLOCKED` | `Naazmi` | `Syafroni` (tentative) | `chore/v2-wp-045` | [`V2-WP-045.md`](prompts/V2-WP-045.md) | `0675da610209` |
| `PRM-WP-046` | `V2-WP-046` | `mixed` | `BLOCKED` | `David` | `Rahmat` (tentative) | `chore/v2-wp-046` | [`V2-WP-046.md`](prompts/V2-WP-046.md) | `6515e894198e` |
| `PRM-WP-047` | `V2-WP-047` | `mixed` | `BLOCKED` | `Rahmat` | `Naazmi` (tentative) | `chore/v2-wp-047` | [`V2-WP-047.md`](prompts/V2-WP-047.md) | `68338091f43c` |
| `PRM-WP-048` | `V2-WP-048` | `mixed` | `BLOCKED` | `Naazmi` | `Rahmat` (tentative) | `chore/v2-wp-048` | [`V2-WP-048.md`](prompts/V2-WP-048.md) | `c53f6b3a3518` |
| `PRM-WP-049` | `V2-WP-049` | `noncoding` | `BLOCKED` | `David` | `Naazmi` (tentative) | `docs/v2-wp-049` | [`V2-WP-049.md`](prompts/V2-WP-049.md) | `86b29ada1827` |
| `PRM-WP-050` | `V2-WP-050` | `noncoding` | `DEFERRED` | `David` | `Rahmat` (tentative) | `docs/v2-wp-050` | [`V2-WP-050.md`](prompts/V2-WP-050.md) | `971036015a97` |
| `PRM-WP-051` | `V2-WP-051` | `noncoding` | `READY` | `Naazmi` | `David` (tentative) | `docs/v2-wp-051` | [`V2-WP-051.md`](prompts/V2-WP-051.md) | `6ff6ff46c642` |
| `PRM-WP-052` | `V2-WP-052` | `noncoding` | `DEFERRED` | `David` | `Naazmi` (tentative) | `docs/v2-wp-052` | [`V2-WP-052.md`](prompts/V2-WP-052.md) | `fddb0b912c82` |
| `PRM-WP-053` | `V2-WP-053` | `coding` | `CONDITIONAL` | `Syafroni & Rahmat` | `David` (tentative) | `feat/v2-wp-053` | [`V2-WP-053.md`](prompts/V2-WP-053.md) | `e951442d7fe5` |
| `PRM-WP-054` | `V2-WP-054` | `noncoding` | `BLOCKED` | `David` | `Pengelola` (tentative) | `docs/v2-wp-054` | [`V2-WP-054.md`](prompts/V2-WP-054.md) | `03729074162c` |
| `PRM-WP-055` | `V2-WP-055` | `noncoding` | `BLOCKED` | `David` | `Pengelola` (tentative) | `docs/v2-wp-055` | [`V2-WP-055.md`](prompts/V2-WP-055.md) | `ef78348b2c62` |
| `PRM-WP-056` | `V2-WP-056` | `noncoding` | `BLOCKED` | `David` | `Pengelola` (tentative) | `docs/v2-wp-056` | [`V2-WP-056.md`](prompts/V2-WP-056.md) | `c403d287b00f` |
| `PRM-WP-057` | `V2-WP-057` | `coding` | `CONDITIONAL` | `Rahmat & Syafroni` | `Naazmi` (tentative) | `feat/v2-wp-057` | [`V2-WP-057.md`](prompts/V2-WP-057.md) | `edac678c51ee` |
| `PRM-WP-058` | `V2-WP-058` | `coding` | `CONDITIONAL` | `Rahmat & David` | `Naazmi` (tentative) | `feat/v2-wp-058` | [`V2-WP-058.md`](prompts/V2-WP-058.md) | `343e13bd1714` |
| `PRM-WP-059` | `V2-WP-059` | `noncoding` | `BLOCKED` | `David & Naazmi` | `Rahmat` (tentative) | `docs/v2-wp-059` | [`V2-WP-059.md`](prompts/V2-WP-059.md) | `b8fd3669513d` |
| `PRM-WP-060` | `V2-WP-060` | `mixed` | `DEFERRED` | `David & Rahmat` | `Naazmi` (tentative) | `chore/v2-wp-060` | [`V2-WP-060.md`](prompts/V2-WP-060.md) | `ebde8dab2cc5` |

## 5. Shared Safety Rules

1. **Preflight Wajib:** `AGENTS.md` → `PROGRESS.md` → `V2-WP-XXX` → `docs/laporan/V2-WP-XXX.md` → `git status --short` → `git rev-parse HEAD`. Dilarang `git switch`/`pull` membabi-buta bila working tree kotor, dan dilarang `git reset --hard`, `git clean`, atau `stash` otomatis.
2. **Keamanan Data & Sandbox:** Seluruh pengujian memakai data sintetis di lingkungan sandbox terisolasi (`POS_SANDBOX`). Dilarang menyentuh DB produksi, mencatat secret/PII, atau memaksa pengujian fisik tanpa perangkat nyata.
3. **Pengesahan & Info 14 Des 2026:** `SYSTEM_ADMIN` masih berstatus persetujuan lisan (`BIZ-21` tertulis menunggu); `8` fakta 14 Des 2026 berstatus `REPORTED` (belum SOP resmi).

## 6. Coding Prompt Schema

Berlaku untuk **`36` WP `coding`**: wajib menyertakan scope file/modul, kontrak `B-05`–`B-08`, negative tests (keuangan: idempotensi, atomik `BEGIN IMMEDIATE`, presisi eksak, stale quote; auth: `401`/`403` backend), perintah verifikasi dari `package.json` (`typecheck`, `sandbox:test`, `test`, `test:sandbox-env`), PR terfokus, dan laporan [`TASK-REPORT.md`](../../../templates/TASK-REPORT.md).

## 7. Noncoding Prompt Schema

Berlaku untuk **`17` WP `noncoding`**: wajib menghasilkan laporan Markdown mentah mengikuti [`NON-CODING-REPORT.md`](../../../templates/NON-CODING-REPORT.md) di `docs/laporan/V2-WP-XXX.md`, **tidak mewajibkan PR** bila tidak ada perubahan repository, dan **melarang** otomasi browser/Google Docs.

## 8. Mixed Prompt Schema

Berlaku untuk **`7` WP `mixed`**: memisahkan bukti perubahan kode/PR (`TASK-REPORT.md`) dari laporan formal/validasi (`NON-CODING-REPORT.md`) tanpa duplikasi pekerjaan.

## 9. Individual WP Prompts

Seluruh `60` prompt eksekusi lengkap tersedia dan terverifikasi pada masing-masing berkas Markdown individual di `docs/planning/v2/drafts/prompts/V2-WP-001.md` s.d. `V2-WP-060.md` (ditautkan pada tabel §4). Ringkasan aturan khusus:
- **`V2-WP-009`, `053`, `006`, `007`, `058`, `059` (Defect Kritis & §11.5):** Memuat skenario uji kegagalan eksplisit (`GAP-V2-001` regression test, `before-quit` guard, `GAP-083` lock, dead-letter `sync_outbox`, `emergency_recovery_tokens`, & drill restore).
- **`V2-WP-054`, `055`, `056` (`C-04-AC-06`):** Secara tegas dikunci sebagai **prompt evaluasi saja (`DECIDE`/`DEFER`)**; dilarang menulis kode implementasi tanpa otorisasi tertulis pengelola & koordinator.

## 10. Review and Checkpoint Contract

Setiap prompt mewajibkan penutupan sesi dengan pembaruan `docs/laporan/V2-WP-XXX.md` dan kandidat `PROGRESS.md` pada branch kerja, mengajukan status **`REVIEW`** (hanya reviewer manusia yang menetapkan `DONE` setelah DoD terpenuhi).

## 11. Test and Evidence Mapping

Perintah terverifikasi dari `package.json` aktual (`backend/package.json`, `frontend/package.json`, `desktop/package.json`):
- `npm --prefix backend run typecheck`, `npm --prefix backend run sandbox:test`
- `npm --prefix frontend run typecheck`, `npm --prefix frontend run test`
- `npm --prefix desktop run test:sandbox-env`
*(Semua eksekusi di dalam prompt wajib mencatat command, hasil aktual, dan status `PASS`/`FAIL`/`NOT RUN` secara jujur; `0` tes dijalankan oleh paket `C-04` sendiri.)*

## 12. Stop Conditions

Setiap prompt wajib berhenti dan eskalasi bila: keputusan bisnis (`BIZ`/`VAL`) belum disahkan tertulis, sampel ekspor RitelTeam (`VAL-03`) atau perangkat fisik (`VAL-04`) belum tersedia, pembayaran eksternal ambigu, regresi gagal, working tree kotor tak dikenal, atau muncul permintaan tulis jarak jauh tak sah.

## 13. Tracker Field Mapping (`PROMPT AI V2`)

Kolom siap salin untuk tab **`PROMPT AI V2`** (tautan ke berkas `.md` penuh dipakai agar teks prompt tidak terpotong di sel spreadsheet; penulisan live menjadi tugas `C-05` setelah persetujuan terpisah):

| Prompt ID | WP ID | PIC | Job / Ringkasan | Dependency | Test | Branch | Full Prompt Link | Category | Gate / Phase |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `PRM-WP-001` | `V2-WP-001` | `David` | Rekonsiliasi baseline dokumen & tracker | `C-02` | Manifest sandbox / report | `docs/v2-wp-001` | Lihat [`prompts/V2-WP-001.md`](prompts/V2-WP-001.md) | `noncoding` | `PH-00` |
| `PRM-WP-002` | `V2-WP-002` | `David` | Persiapan & pelaksanaan validasi lapangan | `C-02` | Manifest sandbox / report | `docs/v2-wp-002` | Lihat [`prompts/V2-WP-002.md`](prompts/V2-WP-002.md) | `noncoding` | `PH-00` |
| `PRM-WP-003` | `V2-WP-003` | `Naazmi` | Audit HEAD, regresi sandbox & startup offline | `C-02` | Manifest sandbox / report | `chore/v2-wp-003` | Lihat [`prompts/V2-WP-003.md`](prompts/V2-WP-003.md) | `mixed` | `PH-01` |
| `PRM-WP-004` | `V2-WP-004` | `Rahmat` | Regresi keamanan lokal & audit aktivitas | `C-02` | Manifest sandbox / report | `feat/v2-wp-004` | Lihat [`prompts/V2-WP-004.md`](prompts/V2-WP-004.md) | `coding` | `PH-01` |
| `PRM-WP-005` | `V2-WP-005` | `Naazmi` | Regresi backup, restore & pemulihan operasional | `C-02` | Manifest sandbox / report | `chore/v2-wp-005` | Lihat [`prompts/V2-WP-005.md`](prompts/V2-WP-005.md) | `mixed` | `PH-01` |
| `PRM-WP-006` | `V2-WP-006` | `Rahmat` | Reproduksi & remediasi publikasi Excel lokal | `C-02` | Manifest sandbox / report | `feat/v2-wp-006` | Lihat [`prompts/V2-WP-006.md`](prompts/V2-WP-006.md) | `coding` | `PH-01` |
| `PRM-WP-007` | `V2-WP-007` | `Rahmat` | Audit & stabilisasi antrean Sheets existing | `C-02` | Manifest sandbox / report | `feat/v2-wp-007` | Lihat [`prompts/V2-WP-007.md`](prompts/V2-WP-007.md) | `coding` | `PH-01` |
| `PRM-WP-008` | `V2-WP-008` | `Naazmi` | Regresi katalog, supplier & ledger existing | `C-02` | Manifest sandbox / report | `feat/v2-wp-008` | Lihat [`prompts/V2-WP-008.md`](prompts/V2-WP-008.md) | `coding` | `PH-03` |
| `PRM-WP-009` | `V2-WP-009` | `Naazmi` | Regresi alur kasir existing & fokus scanner | `C-02` | Manifest sandbox / report | `feat/v2-wp-009` | Lihat [`prompts/V2-WP-009.md`](prompts/V2-WP-009.md) | `coding` | `PH-01` |
| `PRM-WP-010` | `V2-WP-010` | `David` | Review scope rilis & keputusan arsitektur | `C-02` | Manifest sandbox / report | `docs/v2-wp-010` | Lihat [`prompts/V2-WP-010.md`](prompts/V2-WP-010.md) | `noncoding` | `PH-02` |
| `PRM-WP-011` | `V2-WP-011` | `David` | Kontrak katalog, biaya, supplier, stok & migrasi | `C-02` | Manifest sandbox / report | `docs/v2-wp-011` | Lihat [`prompts/V2-WP-011.md`](prompts/V2-WP-011.md) | `noncoding` | `PH-02` |
| `PRM-WP-012` | `V2-WP-012` | `David` | Kontrak checkout, alokasi, piutang & keuangan | `C-02` | Manifest sandbox / report | `docs/v2-wp-012` | Lihat [`prompts/V2-WP-012.md`](prompts/V2-WP-012.md) | `noncoding` | `PH-02` |
| `PRM-WP-013` | `V2-WP-013` | `David` | Kontrak RBAC, ownership & approval | `C-02` | Manifest sandbox / report | `docs/v2-wp-013` | Lihat [`prompts/V2-WP-013.md`](prompts/V2-WP-013.md) | `noncoding` | `PH-02` |
| `PRM-WP-014` | `V2-WP-014` | `Rahmat` | Kontrak dataset & akses monitoring | `C-02` | Manifest sandbox / report | `docs/v2-wp-014` | Lihat [`prompts/V2-WP-014.md`](prompts/V2-WP-014.md) | `noncoding` | `PH-02` |
| `PRM-WP-015` | `V2-WP-015` | `Rahmat` | Migrasi role & guard backend | `C-02` | Manifest sandbox / report | `feat/v2-wp-015` | Lihat [`prompts/V2-WP-015.md`](prompts/V2-WP-015.md) | `coding` | `PH-02` |
| `PRM-WP-016` | `V2-WP-016` | `Syafroni` | Navigasi role, akun & workspace Kru Stok | `C-02` | Manifest sandbox / report | `feat/v2-wp-016` | Lihat [`prompts/V2-WP-016.md`](prompts/V2-WP-016.md) | `coding` | `PH-02` |
| `PRM-WP-017` | `V2-WP-017` | `Rahmat` | Domain multi-satuan, barcode, paket & varian | `C-02` | Manifest sandbox / report | `feat/v2-wp-017` | Lihat [`prompts/V2-WP-017.md`](prompts/V2-WP-017.md) | `coding` | `PH-03` |
| `PRM-WP-018` | `V2-WP-018` | `Syafroni` | Admin barang: satuan, barcode, paket & varian | `C-02` | Manifest sandbox / report | `feat/v2-wp-018` | Lihat [`prompts/V2-WP-018.md`](prompts/V2-WP-018.md) | `coding` | `PH-03` |
| `PRM-WP-019` | `V2-WP-019` | `Rahmat` | Domain HPP, pajak, harga, approval & diskon | `C-02` | Manifest sandbox / report | `feat/v2-wp-019` | Lihat [`prompts/V2-WP-019.md`](prompts/V2-WP-019.md) | `coding` | `PH-03` |
| `PRM-WP-020` | `V2-WP-020` | `Syafroni` | Admin harga, rekomendasi & diskon | `C-02` | Manifest sandbox / report | `feat/v2-wp-020` | Lihat [`prompts/V2-WP-020.md`](prompts/V2-WP-020.md) | `coding` | `PH-03` |
| `PRM-WP-021` | `V2-WP-021` | `Rahmat` | Supplier: penawaran & histori harga backend | `C-02` | Manifest sandbox / report | `feat/v2-wp-021` | Lihat [`prompts/V2-WP-021.md`](prompts/V2-WP-021.md) | `coding` | `PH-03` |
| `PRM-WP-022` | `V2-WP-022` | `Syafroni` | Admin supplier: penawaran, histori & notifikasi | `C-02` | Manifest sandbox / report | `feat/v2-wp-022` | Lihat [`prompts/V2-WP-022.md`](prompts/V2-WP-022.md) | `coding` | `PH-03` |
| `PRM-WP-023` | `V2-WP-023` | `Rahmat` | Domain penerimaan & faktur pembelian | `C-02` | Manifest sandbox / report | `feat/v2-wp-023` | Lihat [`prompts/V2-WP-023.md`](prompts/V2-WP-023.md) | `coding` | `PH-04` |
| `PRM-WP-024` | `V2-WP-024` | `Syafroni` | Admin/Kru Stok: penerimaan & faktur | `C-02` | Manifest sandbox / report | `feat/v2-wp-024` | Lihat [`prompts/V2-WP-024.md`](prompts/V2-WP-024.md) | `coding` | `PH-04` |
| `PRM-WP-025` | `V2-WP-025` | `Rahmat` | Domain batch, expiry & stock opname | `C-02` | Manifest sandbox / report | `feat/v2-wp-025` | Lihat [`prompts/V2-WP-025.md`](prompts/V2-WP-025.md) | `coding` | `PH-04` |
| `PRM-WP-026` | `V2-WP-026` | `Syafroni` | Admin/Kru Stok: batch, opname & expiry | `C-02` | Manifest sandbox / report | `feat/v2-wp-026` | Lihat [`prompts/V2-WP-026.md`](prompts/V2-WP-026.md) | `coding` | `PH-04` |
| `PRM-WP-027` | `V2-WP-027` | `Rahmat` | Checkout backend: satuan, diskon, EDC & split | `C-02` | Manifest sandbox / report | `feat/v2-wp-027` | Lihat [`prompts/V2-WP-027.md`](prompts/V2-WP-027.md) | `coding` | `PH-05` |
| `PRM-WP-028` | `V2-WP-028` | `Syafroni` | Kasir: keranjang multi-satuan & metode bayar | `C-02` | Manifest sandbox / report | `feat/v2-wp-028` | Lihat [`prompts/V2-WP-028.md`](prompts/V2-WP-028.md) | `coding` | `PH-05` |
| `PRM-WP-029` | `V2-WP-029` | `Syafroni` | Identitas toko, struk & riwayat | `C-02` | Manifest sandbox / report | `feat/v2-wp-029` | Lihat [`prompts/V2-WP-029.md`](prompts/V2-WP-029.md) | `coding` | `PH-05` |
| `PRM-WP-030` | `V2-WP-030` | `Rahmat` | Domain master member & identifikasi | `C-02` | Manifest sandbox / report | `feat/v2-wp-030` | Lihat [`prompts/V2-WP-030.md`](prompts/V2-WP-030.md) | `coding` | `PH-06` |
| `PRM-WP-031` | `V2-WP-031` | `Syafroni` | Admin/Kasir: master & lookup member | `C-02` | Manifest sandbox / report | `feat/v2-wp-031` | Lihat [`prompts/V2-WP-031.md`](prompts/V2-WP-031.md) | `coding` | `PH-06` |
| `PRM-WP-032` | `V2-WP-032` | `Rahmat` | Domain alokasi bulanan & checkout | `C-02` | Manifest sandbox / report | `feat/v2-wp-032` | Lihat [`prompts/V2-WP-032.md`](prompts/V2-WP-032.md) | `coding` | `PH-06` |
| `PRM-WP-033` | `V2-WP-033` | `Rahmat` | Domain kredit, piutang, pelunasan & tagihan | `C-02` | Manifest sandbox / report | `feat/v2-wp-033` | Lihat [`prompts/V2-WP-033.md`](prompts/V2-WP-033.md) | `coding` | `PH-06` |
| `PRM-WP-034` | `V2-WP-034` | `Syafroni` | Admin/Kasir: alokasi, kredit, pelunasan & tagihan | `C-02` | Manifest sandbox / report | `feat/v2-wp-034` | Lihat [`prompts/V2-WP-034.md`](prompts/V2-WP-034.md) | `coding` | `PH-06` |
| `PRM-WP-035` | `V2-WP-035` | `Rahmat` | Domain kas masuk/keluar, supplier payment | `C-02` | Manifest sandbox / report | `feat/v2-wp-035` | Lihat [`prompts/V2-WP-035.md`](prompts/V2-WP-035.md) | `coding` | `PH-07` |
| `PRM-WP-036` | `V2-WP-036` | `Syafroni` | Admin/Kasir: operasional kas & approval | `C-02` | Manifest sandbox / report | `feat/v2-wp-036` | Lihat [`prompts/V2-WP-036.md`](prompts/V2-WP-036.md) | `coding` | `PH-07` |
| `PRM-WP-037` | `V2-WP-037` | `Rahmat` | Domain modal, rekap, selisih, setoran & closing | `C-02` | Manifest sandbox / report | `feat/v2-wp-037` | Lihat [`prompts/V2-WP-037.md`](prompts/V2-WP-037.md) | `coding` | `PH-07` |
| `PRM-WP-038` | `V2-WP-038` | `Syafroni` | Kasir: shift, rekonsiliasi & struk setoran | `C-02` | Manifest sandbox / report | `feat/v2-wp-038` | Lihat [`prompts/V2-WP-038.md`](prompts/V2-WP-038.md) | `coding` | `PH-07` |
| `PRM-WP-039` | `V2-WP-039` | `Naazmi` | Regresi dashboard & laporan existing | `C-02` | Manifest sandbox / report | `feat/v2-wp-039` | Lihat [`prompts/V2-WP-039.md`](prompts/V2-WP-039.md) | `coding` | `PH-08` |
| `PRM-WP-040` | `V2-WP-040` | `Rahmat` | Dataset laporan desktop lintas domain | `C-02` | Manifest sandbox / report | `feat/v2-wp-040` | Lihat [`prompts/V2-WP-040.md`](prompts/V2-WP-040.md) | `coding` | `PH-08` |
| `PRM-WP-041` | `V2-WP-041` | `Syafroni` | Dashboard & laporan desktop Admin | `C-02` | Manifest sandbox / report | `feat/v2-wp-041` | Lihat [`prompts/V2-WP-041.md`](prompts/V2-WP-041.md) | `coding` | `PH-08` |
| `PRM-WP-042` | `V2-WP-042` | `Rahmat` | Sinkronisasi dataset Google Sheets & status lokal | `C-02` | Manifest sandbox / report | `feat/v2-wp-042` | Lihat [`prompts/V2-WP-042.md`](prompts/V2-WP-042.md) | `coding` | `PH-08` |
| `PRM-WP-043` | `V2-WP-043` | `Naazmi` | Konfigurasi Looker Studio Manajer & Owner | `C-02` | Manifest sandbox / report | `docs/v2-wp-043` | Lihat [`prompts/V2-WP-043.md`](prompts/V2-WP-043.md) | `noncoding` | `PH-08` |
| `PRM-WP-044` | `V2-WP-044` | `David` | Evaluasi integrasi opsional Telegram & Drive | `C-02` | Manifest sandbox / report | `docs/v2-wp-044` | Lihat [`prompts/V2-WP-044.md`](prompts/V2-WP-044.md) | `noncoding` | `PH-08` |
| `PRM-WP-045` | `V2-WP-045` | `Naazmi` | Konfigurasi printer & uji perangkat toko/installer | `C-02` | Manifest sandbox / report | `chore/v2-wp-045` | Lihat [`prompts/V2-WP-045.md`](prompts/V2-WP-045.md) | `mixed` | `PH-09` |
| `PRM-WP-046` | `V2-WP-046` | `David` | Staging, mapping & rekonsiliasi migrasi RitelTeam | `C-02` | Manifest sandbox / report | `chore/v2-wp-046` | Lihat [`prompts/V2-WP-046.md`](prompts/V2-WP-046.md) | `mixed` | `PH-09` |
| `PRM-WP-047` | `V2-WP-047` | `Rahmat` | Rehearsal migrasi & rollback | `C-02` | Manifest sandbox / report | `chore/v2-wp-047` | Lihat [`prompts/V2-WP-047.md`](prompts/V2-WP-047.md) | `mixed` | `PH-09` |
| `PRM-WP-048` | `V2-WP-048` | `Naazmi` | Regresi kandidat rilis & UAT teknis | `C-02` | Manifest sandbox / report | `chore/v2-wp-048` | Lihat [`prompts/V2-WP-048.md`](prompts/V2-WP-048.md) | `mixed` | `PH-09` |
| `PRM-WP-049` | `V2-WP-049` | `David` | Pelatihan operator, UAT pengelola & GO/NO-GO | `C-02` | Manifest sandbox / report | `docs/v2-wp-049` | Lihat [`prompts/V2-WP-049.md`](prompts/V2-WP-049.md) | `noncoding` | `PH-09` |
| `PRM-WP-050` | `V2-WP-050` | `David` | Evaluasi retur, void, refund & dashboard custom | `C-02` | Manifest sandbox / report | `docs/v2-wp-050` | Lihat [`prompts/V2-WP-050.md`](prompts/V2-WP-050.md) | `noncoding` | `PH-10` |
| `PRM-WP-051` | `V2-WP-051` | `Naazmi` | Runbook dukungan & triage pascarilis | `C-02` | Manifest sandbox / report | `docs/v2-wp-051` | Lihat [`prompts/V2-WP-051.md`](prompts/V2-WP-051.md) | `noncoding` | `PH-10` |
| `PRM-WP-052` | `V2-WP-052` | `David` | Evaluasi penggunaan & optimasi pascarilis | `C-02` | Manifest sandbox / report | `docs/v2-wp-052` | Lihat [`prompts/V2-WP-052.md`](prompts/V2-WP-052.md) | `noncoding` | `PH-10` |
| `PRM-WP-053` | `V2-WP-053` | `Syafroni & Rahmat` | Pengamanan penutupan aplikasi (Close Guard) | `C-02` | Manifest sandbox / report | `feat/v2-wp-053` | Lihat [`prompts/V2-WP-053.md`](prompts/V2-WP-053.md) | `coding` | `PH-01` |
| `PRM-WP-054` | `V2-WP-054` | `David` | Evaluasi konsinyasi | `C-02` | Manifest sandbox / report | `docs/v2-wp-054` | Lihat [`prompts/V2-WP-054.md`](prompts/V2-WP-054.md) | `noncoding` | `PH-04` |
| `PRM-WP-055` | `V2-WP-055` | `David` | Evaluasi pembelian tempo & utang supplier | `C-02` | Manifest sandbox / report | `docs/v2-wp-055` | Lihat [`prompts/V2-WP-055.md`](prompts/V2-WP-055.md) | `noncoding` | `PH-04` |
| `PRM-WP-056` | `V2-WP-056` | `David` | Evaluasi akses tulis Manajer | `C-02` | Manifest sandbox / report | `docs/v2-wp-056` | Lihat [`prompts/V2-WP-056.md`](prompts/V2-WP-056.md) | `noncoding` | `PH-08` |
| `PRM-WP-057` | `V2-WP-057` | `Rahmat & Syafroni` | Optimasi 50k SKU, FTS5, & benchmark 100k (PROPOSED) | `C-02` | Manifest sandbox / report | `feat/v2-wp-057` | Lihat [`prompts/V2-WP-057.md`](prompts/V2-WP-057.md) | `coding` | `PH-09` |
| `PRM-WP-058` | `V2-WP-058` | `Rahmat & David` | Akses minimum SYSTEM_ADMIN, Health lokal, & emergency_recovery_tokens (PROPOSED) | `C-02` | Manifest sandbox / report | `feat/v2-wp-058` | Lihat [`prompts/V2-WP-058.md`](prompts/V2-WP-058.md) | `coding` | `PH-02` |
| `PRM-WP-059` | `V2-WP-059` | `David & Naazmi` | Restore operasional, BCP/DRP, drill, & teknisi cadangan (PROPOSED) | `C-02` | Manifest sandbox / report | `docs/v2-wp-059` | Lihat [`prompts/V2-WP-059.md`](prompts/V2-WP-059.md) | `noncoding` | `PH-09` |
| `PRM-WP-060` | `V2-WP-060` | `David & Rahmat` | Developer Control Center Rp0, Support Bundle penuh, & updater (PROPOSED) | `C-02` | Manifest sandbox / report | `chore/v2-wp-060` | Lihat [`prompts/V2-WP-060.md`](prompts/V2-WP-060.md) | `mixed` | `PH-10` |

## 14. Prompt Validation Results

- **Jumlah Berkas & ID Unik:** `60` berkas (`prompts/V2-WP-001.md`..`V2-WP-060.md`), `60` `PRM-WP-*` unik, `0` duplikat, `0` tautan rusak.
- **Kepatuhan Keamanan:** `0` perintah destruktif (`reset --hard`, `clean`), `0` uji DB produksi, `0` secret/PII, dan `V2-WP-054..056` terkunci sebagai evaluasi.

## 15. Change Log

- Membuat `60` prompt eksekusi individual pasca-`C-01..C-03` (`52` repo + `4` tracker `053..056` + `4` `PROPOSED` `057..060`), menggantikan placeholder prompt v1 tanpa mengeksekusi WP apa pun.

## 16. Handover to C-05

Paket terakhir **`C-05` (`FINAL-VALIDATION-AND-HANDOVER.md`)** menerima seluruh `60` berkas prompt, `AI-PROMPT-REGISTER.md`, serta `C-01`–`C-03` untuk verifikasi konsistensi akhir Batch C dan pratinjau tracker tanpa menulis live tanpa izin.

## 17. Quality Gate

### 17.1 Acceptance Criteria Paket `C-04`

| ID | Kriteria | Expected | Actual / Evidence | Status |
| --- | --- | --- | --- | --- |
| `C-04-AC-01` | One complete tailored prompt per reconciled WP with unique IDs & source mapping. | `60` prompt unik (`PRM-WP-001..060`) tertaut ke `V2-WP-001..060`. | §4 & `prompts/V2-WP-001..060.md` memuat `60` prompt unik terhash. | PASS |
| `C-04-AC-02` | Every prompt includes task-specific steps, AC, test/negative cases, scope, evidence & stop conditions. | Seluruh 5 bagian wajib ada pada setiap berkas prompt. | Seluruh `60` berkas memuat preflight, subtask, AC, tes, & stop conditions. | PASS |
| `C-04-AC-03` | Coding/noncoding/mixed correctly distinguished; no forced PR for report-only work. | §6–§8 & prompt `noncoding` (`16`) tidak memaksa PR. | `coding` (`36`), `noncoding` (`17`), `mixed` (`7`) terpisah. | PASS |
| `C-04-AC-04` | All prompts include `AGENTS`/`PROGRESS`/report checkpoint & reviewer acceptance. | Setiap prompt merujuk `docs/laporan/V2-WP-XXX.md`, `PROGRESS.md`, & `REVIEW`. | Terverifikasi pada seluruh `60` berkas prompt (§10). | PASS |
| `C-04-AC-05` | No unsafe Git commands, real-data testing, secrets or automatic remote changes. | `0` perintah destruktif, `0` DB produksi, `0` GDocs otomatis. | §5 & seluruh `60` berkas melarang perintah destruktif & DB produksi. | PASS |
| `C-04-AC-06` | `WP054–056` not turned into coding without approval. | `V2-WP-054..056` berlabel evaluasi saja (`DECIDE`/`DEFER`). | §9 & `prompts/V2-WP-054..056.md` memuat peringatan evaluasi wajib. | PASS |
| `C-04-AC-07` | Tracker mapping matches full prompt files without truncation; no WP executed. | §13 menautkan berkas penuh; `0` WP dieksekusi. | §13 menautkan `prompts/V2-WP-001..060.md` tanpa pemotongan sel. | PASS |

### 17.2 Pemeriksaan Dokumen

| ID | Pemeriksaan | Metode | Hasil Aktual | Status |
| --- | --- | --- | --- | --- |
| `QG-01` | Struktur `18` bagian berurutan | Skrip PowerShell | `18` heading `##` berurutan sesuai struktur minimum `C-04` | PASS |
| `QG-02` | Kelengkapan `60` prompt, hash, & tabel Markdown | Skrip PowerShell | `60` berkas `.md` tersedia; `60` unik `PRM-WP-*`; `0` mismatch kolom tabel | PASS |
| `QG-03` | Tautan relatif & kebersihan Git | Skrip PowerShell + `git status`/`diff` | `0` tautan rusak; `0` file tracked berubah | PASS |
| `QG-04` | Data sensitif & eksekusi WP | Inspeksi teks & scope | `0` secret/PII; `0` WP dieksekusi | PASS |

## 18. Revision History

| Versi | Tanggal | Perubahan | Status |
| --- | --- | --- | --- |
| `0.1.0-DRAFT` | 2026-12-14 | Draf awal paket `C-04`: register `60` prompt individual (`PRM-WP-001..060`) di `prompts/`, koreksi hitungan `C-02` (`16` `CONDITIONAL`, `35` `BLOCKED`), penandaan reviewer `tentative` (`C-03`), disposisi §11 `v0.4.0`, & `C-04-AC-01..07`. | `DRAFT` — menunggu review koordinator |
