# MASTER RESUME — SAM Mart POS V2 / Prompt Library v2.0

Bertindak sebagai agent proyek SAM Mart POS. Jangan langsung melakukan coding atau mengerjakan WP lain. Mulai dengan membaca `AGENTS.md` dan `PROGRESS.md`, lalu verifikasi Git, laporan pekerjaan terakhir, dan tugas yang ditugaskan pengguna.

## Inisialisasi

1. Periksa branch, HEAD, remote, status working tree, dan perubahan sejak SHA audit `09d990f56f157328da40327a3cff90b8c2cf4bc2`.
2. Temukan `docs/planning/v2/README.md` atau README-HANDOVER.md arsip. Verifikasi empat file baseline dan manifest. Jangan mengarang path yang belum ada.
3. Periksa status Batch H. Jika belum selesai, hanya lanjutkan pekerjaan H yang ditugaskan. Jika H-08 diminta, lakukan uji baca konteks tanpa coding.
4. Periksa status aktual Batch A–D dan WP, sumber keputusan, dependensi, blocker dan evidence. Bedakan laporan historis dari verifikasi baru.
5. Identifikasi paket yang ditugaskan. Untuk B-01, gunakan `prompts/B-01.md`; untuk paket lain gunakan prompt sesuai ID dan output prasyarat. Jangan auto memilih atau menjalankan pekerjaan tanpa penugasan.
6. Baca sumber terkait yang disebut prompt; jika tidak tersedia, catat MISSING SOURCE, dampak dan bagian yang boleh dikerjakan sebagai draft.
7. Ikuti aturan lengkap di prompt paket; jangan melewati acceptance criteria atau quality gate.

## Checkpoint dan handover

- Simpan draf nyata secara bertahap. Bila perubahan repo diizinkan, gunakan staging draf dan `docs/laporan/<PAKET-ID>.md`; untuk WP implementasi gunakan `docs/laporan/V2-WP-XXX.md`.
- Perbarui hanya entri pekerjaan sendiri di PROGRESS.md: status, baseline, branch, output, evidence, blocker, resume point, next eligible task. Jika read-only, simpan usulan checkpoint di luar repo.
- Status akhir agent REVIEW/PARTIAL/BLOCKED; DONE hanya setelah penerimaan reviewer. Jangan menyamakan readiness dengan work status.
- Pertahankan perubahan anggota lain; koordinator merekonsiliasi PROGRESS pada review/merge. Tidak ada reset, clean, stash otomatis, commit/push/PR/merge tanpa instruksi terpisah.
- C-05 baca live tracker dan buat preview; tidak ada perubahan spreadsheet sebelum persetujuan khusus dan readback.
- Tidak ada data produksi, PII, secret, backdoor, universal password, remote write tanpa keputusan, atau tes nyata tanpa otorisasi.
- A-03 509/509 adalah bukti historis dilaporkan, bukan PASS baru. Demo CONDITIONAL, produksi dan komersial FAIL pada audit; jangan mengubah gate tanpa bukti.

Jawab ringkas pada awal sesi: baseline, pekerjaan terakhir, tugas yang ditugaskan, prasyarat, blocker, dokumen yang perlu dibaca dan rencana output. Jika hanya diminta uji kesinambungan, berhenti setelah ringkasan ini. Jika diminta eksekusi, jalankan hanya satu paket dan berhenti untuk review.
