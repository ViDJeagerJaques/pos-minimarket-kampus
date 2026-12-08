# Laporan Coding Task — SAM Mart POS V2

> Template resmi untuk laporan pekerjaan **coding** (fitur, perbaikan bug, migrasi, optimasi, atau refaktor).  
> Untuk pekerjaan **non-coding** (audit, riset, observasi, dokumentasi), gunakan [NON-CODING-REPORT.md](NON-CODING-REPORT.md).  
> **Larangan Keras:** Dilarang menyimpan password, API token, kunci rahasia, data pelanggan asli, informasi pribadi sensitif (PII), maupun salinan/path database produksi dalam laporan.

---

## 1. Identitas Pekerjaan

| Atribut | Nilai |
| --- | --- |
| Task / Work Package ID | `[V2-WP-XXX]` (sertakan Subtask ID legacy `[V2-TASK-XXX]` bila relevan) |
| Judul Pekerjaan | `[Sesuai TASKS.md]` |
| PIC | `[Nama PIC]` |
| Reviewer | `[Nama Reviewer]` |
| Tanggal Pengerjaan | `[YYYY-MM-DD s/d YYYY-MM-DD]` |
| Kategori | `[Coding / Bugfix / Migration / Refactor / Security]` |

## 2. Baseline Repository

| Atribut | Nilai |
| --- | --- |
| Branch Kerja | `[feat/v2-wp-xxx-slug atau fix/...]` |
| Base Branch & Commit SHA | `[master @ SHA]` |
| HEAD Commit SHA Terbaru | `[SHA lokal saat laporan ditulis / uncommitted]` |
| Kondisi Working Tree | `[Catatan file untracked/modified yang relevan]` |

## 3. Tujuan dan Ruang Lingkup

- **Tujuan:** `[Ringkasan tujuan teknis pekerjaan]`
- **Dalam Ruang Lingkup (*In Scope*):** `[Poin pekerjaan yang dikerjakan]`
- **Di Luar Ruang Lingkup (*Out of Scope*):** `[Poin yang ditahan/tidak diubah sesuai TASKS.md]`

## 4. Konteks yang Digunakan

- Dokumen acuan: `[AGENTS.md, PROGRESS.md, TASKS.md, DECISIONS.md, PRD.md, dll.]`
- ID keterlacakan: `[POS-*, FR-*, BR-*, NFR-*, INV-*, GAP-*, DEC-*]`

## 5. Dependensi

| Jenis | ID / Item | Status Terpenuhi | Catatan |
| --- | --- | --- | --- |
| Paket WP Pendahulu | `[V2-WP-XXX / —]` | `[Terpenuhi / Sebagian / Terblokir]` | `[Keterangan]` |
| Keputusan Bisnis / Teknis | `[DEC-* / BIZ-* / DR-V2-*]` | `[ACCEPTED / PENDING / ...]` | `[Keterangan]` |

## 6. Pekerjaan yang Dilakukan

1. `[Langkah implementasi atau perbaikan pertama]`
2. `[Langkah kedua]`
3. `[Penambahan/pembaruan unit/integration test]`

*(Untuk task besar atau multi-sesi, tambahkan sub-judul `### Checkpoint [Tanggal / Sesi]` agar progres tetap terekam bertahap.)*

## 7. File yang Diubah

| Path File | Jenis Perubahan | Alasan Perubahan |
| --- | --- | --- |
| `[path/to/file.ts]` | `[Created / Modified / Deleted]` | `[Ringkasan alasan]` |

## 8. Acceptance Criteria

| No. | Kriteria Penerimaan (`TASKS.md`) | Status | Bukti Pemenuhan |
| --- | --- | --- | --- |
| 1 | `[AC-1]` | `[PASS / PARTIAL / NOT RUN / BLOCKED]` | `[Simbol kode, log, atau test]` |

## 9. Pengujian Aktual

> Gunakan status jujur: **`PASS`**, **`FAIL`**, **`PARTIAL`**, **`NOT RUN`**, atau **`NOT APPLICABLE`**. Jangan mengklaim `PASS` tanpa menjalankan perintah terkait setelah perubahan terakhir.

| Skenario / Aspek | Command Aktual | Expected Result | Actual Result | Status | Bukti |
| --- | --- | --- | --- | --- | --- |
| `[Typecheck / Unit / HTTP / UI / Sandbox]` | `` `[command]` `` | `[Hasil diharapkan]` | `[Hasil aktual]` | `[PASS / FAIL / PARTIAL / NOT RUN / NOT APPLICABLE]` | `[Output / log tersamarkan]` |

## 10. Bukti Pekerjaan

| No. | Jenis Bukti | Lokasi / Referensi | Keterangan |
| --- | --- | --- | --- |
| 1 | `[Diff / Test output / Screenshot UI sandbox / Log DB]` | `[Path atau referensi PR]` | `[Ringkasan]` |

## 11. Temuan dan Risiko

- `[Temuan baru atau risiko regresi yang teridentifikasi selama pengerjaan; catat tanpa menutupinya]`

## 12. Keputusan dan Asumsi

- `[Keputusan teknis lokal yang mudah dibalik dan asumsi fixture yang dipakai]`

## 13. Blocker

- `[Blocker terbuka yang menahan penyelesaian penuh atau persetujuan yang masih ditunggu; isi "Tidak ada" jika bersih]`

## 14. Status Akhir

- **Status Pengerjaan:** `[NOT STARTED / IN PROGRESS / PARTIAL / BLOCKED / REVIEW / CHANGES REQUESTED / DONE / DEFERRED]` *(Gunakan `REVIEW` setelah implementasi & tes selesai; `DONE` hanya setelah diterima reviewer & DoD terpenuhi.)*
- **Kesiapan Reviewer:** `[Siap direview oleh ... / Belum siap karena ...]`

## 15. Instruksi Kelanjutan

1. `[Langkah berikutnya untuk reviewer, sesi lanjutan, atau agent penerus]`
2. `[Checklist pembaruan PROGRESS.md kandidat pada branch]`

## 16. Revision History

| Versi | Tanggal | Pelaksana / Agent | Ringkasan Perubahan / Checkpoint | Status |
| --- | --- | --- | --- | --- |
| `0.1.0` | `[YYYY-MM-DD]` | `[Nama / Agent]` | `[Laporan awal / checkpoint sesi]` | `[IN PROGRESS / PARTIAL / REVIEW / DONE]` |
