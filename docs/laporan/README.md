# Panduan Pengelolaan Laporan Pekerjaan (`docs/laporan/`)

## 1. Tujuan Folder

Folder `docs/laporan/` merupakan pusat resmi seluruh laporan hasil pekerjaan, laporan regresi/QA, berita acara pengujian, serta bukti teknis terverifikasi untuk repository **SAM Mart POS**.  
Seluruh laporan dikonsolidasikan di folder ini — **jangan membuat folder duplikat** seperti `docs/reports/` atau direktori laporan paralel lainnya.

---

## 2. Konvensi Penamaan

| Jenis Laporan | Pola Penamaan | Contoh |
| --- | --- | --- |
| Laporan Work Package V2 (`TASKS.md`) | `docs/laporan/V2-WP-XXX.md` | `docs/laporan/V2-WP-009.md` |
| Laporan Pekerjaan Batch / Khusus | `docs/laporan/BATCH-X.md` | `docs/laporan/BATCH-H.md` |
| Folder Bukti Pendukung | `docs/laporan/evidence/V2-WP-XXX/` | `docs/laporan/evidence/TASK-031/` |
| Laporan Historis Fase MVP | Dipertahankan apa adanya (`TASK-0xx_*.md`, `QA-BUG-*.md`) | [TASK-033_installer_windows.md](TASK-033_installer_windows.md) |

- **Aturan 1 Laporan Utama per Work Package:** Satu Work Package V2 memiliki **satu laporan utama** (`V2-WP-XXX.md`).
- **Jangan** membuat 56 berkas laporan kosong sebelum pekerjaan dimulai, dan **jangan** membuat laporan fiktif.
- **Pertahankan** seluruh laporan dan bukti historis fase MVP tanpa menghapus atau menimpanya.

---

## 3. Format Laporan Coding

Pekerjaan *coding* (fitur baru, bugfix, migrasi skema, refaktor, optimasi) wajib menggunakan template [TASK-REPORT.md](../templates/TASK-REPORT.md) dengan 16 bagian standar, termasuk tabel pengujian aktual (`command`, `expected result`, `actual result`, `status`, `bukti`) menggunakan status `PASS`, `FAIL`, `PARTIAL`, `NOT RUN`, atau `NOT APPLICABLE`.

---

## 4. Format Laporan Non-Coding

Pekerjaan *non-coding* (audit, riset, observasi lapangan, penyusunan SOP/runbook, dokumentasi) menggunakan template [NON-CODING-REPORT.md](../templates/NON-CODING-REPORT.md).  
Laporan Markdown pada `docs/laporan/` menjadi sumber kanonis yang dapat langsung disalin ke Google Docs menggunakan struktur template tersebut tanpa menulis ulang laporan dari awal.

---

## 5. Lokasi Bukti

- Bukti teks/ringkasan command dapat dicantumkan langsung di dalam tabel/bagian Bukti laporan terkait.
- Artefak bukti berukuran besar (log teredaksi, JSON benchmark, hasil verifikasi installer, tangkapan layar UI sandbox) disimpan di sub-folder `docs/laporan/evidence/<ID-TASK>/` dan ditautkan dengan link relatif dari laporan utamanya.

---

## 6. Hubungan Laporan dengan Work Package ID

Setiap laporan Work Package harus merujuk pada `V2-WP-XXX` (dan `V2-WPP-XXX` / `V2-TASK-XXX` bila relevan) sesuai [TASKS.md](../product/TASKS.md). Jika pekerjaan mencakup beberapa subtask dalam satu paket, seluruh checkpoint dan bukti subtask dikumpulkan secara bertahap di file `V2-WP-XXX.md` yang sama.

---

## 7. Mekanisme Pembaruan Laporan

- Setiap sesi kerja baru atau *milestone* penting pada WP yang sama **memperbarui laporan yang sudah ada** dengan menambahkan entri checkpoint serta memperbarui tabel `Revision History` di bagian akhir laporan.
- Apabila sesi harus berhenti sebelum selesai (misal terblokir atau batas pemakaian AI tercapai), agent wajib memperbarui laporan dengan status `PARTIAL` atau `BLOCKED` serta menuliskan instruksi kelanjutan yang jelas.

---

## 8. Review dan Approval

- Agent/PIC menetapkan status laporan menjadi **`REVIEW`** setelah pekerjaan dan pengujian yang relevan selesai dijalankan.
- Status **`DONE`** hanya boleh ditetapkan setelah reviewer terkait (sesuai [TASKS.md](../product/TASKS.md)) memverifikasi diff, bukti pengujian, kesesuaian AC, serta pemenuhan *Definition of Done* pada [AGENTS.md](../../AGENTS.md).

---

## 9. Hubungan Laporan dengan `PROGRESS.md`

- `docs/laporan/` menyimpan rincian pekerjaan, command uji, dan bukti lengkap per task/WP.
- [PROGRESS.md](../../PROGRESS.md) di root repository menyimpan ringkasan lintas paket, status terkini, blocker aktif, dan panduan kelanjutan untuk sesi berikutnya.
- Setiap kali laporan di `docs/laporan/` dibuat atau diperbarui secara bermakna, agent wajib menyiapkan kandidat pembaruan status/aktivitas pada `PROGRESS.md` di branch kerja yang sama (dan koordinator merekonsiliasi ke `master` saat integrasi PR).

---

## 10. Hubungan Laporan dengan Spreadsheet HAHAHA

- Spreadsheet eksternal tim (**HAHAHA**) digunakan untuk monitoring harian tim.
- Agent **tidak** mengubah spreadsheet secara langsung; koordinator/PIC menyinkronkan status dan link PR/laporan dari `PROGRESS.md` dan `docs/laporan/` ke tracker tim sesuai kebijakan review.

---

## 11. Perlindungan Data Sensitif

Dilarang keras memasukkan informasi berikut ke dalam laporan maupun folder `docs/laporan/evidence/`:
- Kata sandi plaintext, PIN, hash rahasia operasional, API token, webhook secret, atau credential akun mana pun.
- Data pribadi pelanggan/member (PII) maupun data transaksi operasional produksi nyata.
- Salinan database produksi SQLite atau path kredensial pribadi operator.

Seluruh pengujian dan bukti wajib memakai **data sintetis** serta log yang telah disamarkan (*redacted*).
