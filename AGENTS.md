# AGENTS.md

Panduan kerja untuk AI coding agent di repository Sistem Kasir dan Inventaris Minimarket Kampus.

## 1. Project Overview

MVP melayani satu stasiun kasir dengan dua shift berurutan dalam satu aplikasi, dengan role `ADMIN` dan `CASHIER`. Prioritaskan penjualan, pencatatan stok, dan serah terima shift yang berjalan lokal. SQLite lokal menyimpan data operasional. Target distribusi adalah desktop Windows dengan installer `.exe`, dengan target biaya pengembangan perangkat lunak Rp0. Gunakan lingkup PRD untuk menentukan fitur yang boleh dikerjakan.

## 2. Source of Truth and Document Priority

| Sumber | Gunakan untuk |
| --- | --- |
| [DECISIONS.md](docs/product/DECISIONS.md) v0.2.3 | Status, alasan, batas dan riwayat keputusan. Hormati keputusan `ACCEPTED` dalam cakupannya. |
| [PRD.md](docs/product/PRD.md) v0.4.0 | Lingkup, alur, requirement `POS-*`, dan kriteria penerimaan `AC-*`. |
| [CONTEXT.md](CONTEXT.md) v0.1.0 | Latar belakang, sumber kebutuhan awal, kendala dan pertanyaan lapangan. |
| `AGENTS.md` dan dokumen teknis yang tersedia | Prosedur kerja agent dan detail implementasi sesuai dokumen produk. |

Baca versi aktif di repository dan periksa status keputusan sebelum memakai rincian PRD. Jika requirement, register, atau kode berbeda, catat lokasi, ID, dan dampaknya. Eskalasikan bagian yang terdampak menurut §14. PRD dan register masih berstatus draft. Klaim kesiapan pilot memerlukan bukti uji dan validasi pengelola.

## 3. Decision Status Rules

| Status | Tindakan |
| --- | --- |
| `ACCEPTED` | Terapkan dalam batas entri. Cek keputusan turunan yang masih terbuka. |
| `PROPOSED` | Gunakan untuk baseline pengembangan atau uji yang relevan dan mudah dibalik. Tandai asumsi, fixture dan keterbatasannya. Minta review sebelum mengunci rancangan. |
| `PENDING` | Catat pertanyaan. Gunakan fixture berlabel untuk pekerjaan independen atau uji draft yang sudah ditentukan PRD. Tahan perilaku operasional yang bergantung pada jawaban. |
| `SUPERSEDED` | Ikuti penggantinya pada cakupan yang dicatat dan pertahankan jejak historis. |
| `REJECTED` | Keluarkan opsi dari implementasi. Tinjau ulang hanya lewat review dengan bukti baru. |

P0 di PRD adalah target rilis draft. **Stack aktual terverifikasi:** React/Vite/TypeScript pada frontend, backend HTTP lokal memakai **native Node.js (`node:http`)** di `backend/src/http/app.ts` (sedangkan `DEC-010` sebelumnya mencatat `Express` sebagai usulan dan keputusan `DR-V2-001` merekomendasikan mempertahankan `node:http` hingga ada alasan teknis migrasi yang disetujui), Electron sebagai wrapper desktop (`DEC-011`), SQLite lokal sebagai database operasional (`DEC-004`, `ACCEPTED`), target distribusi desktop Windows `.exe` (`DEC-005`, `ACCEPTED`), serta Supabase kandidat cloud fase lanjutan (`DEC-020`).

## 4. Repository Structure and Ownership

Ikuti struktur yang sudah ada. Periksa instruksi di direktori target sebelum mengedit. `CONTEXT.md` dan `AGENTS.md` berada di root, sedangkan PRD dan register keputusan berada di `docs/product/`. CONTEXT §15.3 memetakan dokumentasi teknis yang direncanakan. Temukan lokasi kode, tes, dan migrasi dari checkout. Buat struktur baru hanya bila tugas membutuhkannya dan setelah review jika berdampak lintas modul.

| Pemilik utama | Fokus |
| --- | --- |
| David | Koordinasi, requirement, desain database dan review integrasi |
| Syafroni | Frontend, UI/UX kasir dan admin, kontrak frontend |
| Rahmat | Backend, API, transaksi, SQLite dan integrasi |
| Naazmi | QA, dokumentasi, pengujian perangkat dan integrasi |

Libatkan pemilik komponen terdampak saat mengubah skema, kontrak API, izin, atau aturan transaksi.

## 5. Agent Workflow Before Coding

1. Baca dokumen produk dan bagian teknis terkait. Petakan tugas ke `POS-*`, `AC-*` dan `DEC-*` jika tersedia. Jika ID tidak tersedia, catat sumber atau lingkup tugas.
2. Periksa kode, tes, migrasi, perintah proyek, dan status Git. Identifikasi perubahan pengguna yang harus dipertahankan.
3. Periksa status keputusan serta prasyarat implementasi dan pilot. Tandai konflik dan keputusan terbuka yang memengaruhi tugas.
4. Sampaikan rencana singkat, file atau modul yang diperkirakan terdampak, serta uji yang akan dijalankan. Untuk review, sebutkan lingkup dan bukti yang akan diperiksa.
5. Lanjutkan pilihan kecil yang aman dan mudah dibalik. Eskalasikan keputusan berisiko tinggi menurut §14.

## 6. Implementation Rules

- Kerjakan perubahan terkecil yang memenuhi kriteria uji. Gunakan alur dan komponen yang ada. Pertahankan kontrak, perilaku pengguna, dan data lama yang masih didukung.
- Validasi input di backend. Tangani error secara eksplisit dan tampilkan status yang sesuai hasil penyimpanan. Hindari perubahan pada modul lain tanpa alasan yang terkait tugas.
- Gunakan transaksi database untuk perubahan data yang harus berhasil bersama. Pastikan jalur normal dan pemulihan dapat berjalan tanpa internet.
- Sebelum memasang dependensi baru, jelaskan kebutuhan, opsi yang sudah tersedia, dan dampaknya pada biaya, keamanan, mode offline, serta paket Windows. Minta review bila dependensi mengubah arsitektur atau distribusi secara signifikan.

## 7. Database and Transaction Safety

- **Checkout (POS-03.02–06).** Backend memvalidasi shift aktif milik kasir, keranjang, harga yang disetujui, pembayaran dan kebijakan stok saat commit. Minta persetujuan total baru jika harga berubah. Simpan penjualan, item beserta harga saat transaksi, data pembayaran dan mutasi stok sebagai satu transaksi SQLite. Kegagalan sebelum commit harus rollback utuh.
- **Retry dan pemulihan (POS-04.01–03, DEC-013).** Ikuti baseline PRD dengan mencatat identitas upaya secara lokal sebelum checkout dan menyimpan identitas serta hasil dalam commit yang sama. Periksa kepemilikan dan hasil lama sebelum memvalidasi checkout baru. Retry identik, termasuk permintaan paralel atau sesudah shift ditutup, mengembalikan hasil asli. Tolak kunci yang sama dengan isi berbeda. Jika status belum jelas, arahkan kasir untuk memeriksa status tersimpan dan bukti pembayaran fisik sebelum mencoba lagi.
- **Cetak (POS-04.03).** Cetak setelah commit. Jika printer gagal, tampilkan kegagalan dan izinkan cetak ulang dari transaksi tersimpan dengan nomor yang sama. Penjualan, pembayaran, dan stok tetap mengikuti commit awal.
- **Shift (POS-05.*, POS-06.*, DEC-006/012).** Persistensikan shift secara terpisah dari sesi login. Logout, tutup jendela, restart, dan listrik mati mempertahankan shift aktif yang telah tersimpan. Dalam baseline PRD, cegah dua shift aktif secara atomik. Tutup hanya lewat aksi eksplisit pemilik dengan data valid. Urutkan commit checkout dan tutup shift secara konsisten agar checkout yang lebih dulu tersimpan masuk rekap akhir dan checkout baru setelah penutupan ditolak. Retry penutupan identik mengembalikan hasil asli.
- **Penerimaan dan koreksi (POS-07.*, POS-03.07–08).** Commit penerimaan dan mutasinya bersama serta cegah pencatatan ganda. Jaga riwayat transaksi tersimpan dari edit/hapus langsung. Gunakan tunai dan pemblokiran stok negatif sebagai fixture awal sesuai PRD. Retur, void, refund, penyesuaian stok, dan aturan setoran menunggu keputusan terkait.
- **Skema dan pemulihan (POS-09.*).** Gunakan kueri terparameterisasi. Ajukan review migrasi sebelum implementasi dan uji pada salinan development yang representatif, termasuk data dari versi sebelumnya dan jalur pemulihan. Uji backup dan restore valid/rusak di lingkungan terpisah sesuai PRD. Cegah cadangan rusak menimpa database operasional.

## 8. Authentication and Authorization

- Login akun aktif harus berjalan lokal. Simpan hash kata sandi dan hindari membocorkan status akun melalui pesan gagal login.
- Backend wajib memeriksa sesi, role, izin per operasi dan kepemilikan objek seperti shift dan transaksi. Gunakan matriks PRD §2.1 sebagai baseline draft (DEC-014). Penyembunyian menu membantu navigasi. Penolakan di backend tetap wajib untuk akses langsung.
- Tolak aksi yang belum diizinkan. Pengambilalihan shift, peran supervisor dan akses dari perangkat lain menunggu DEC-019. Batasi layanan lokal sesuai topologi satu PC. Pisahkan izin operator Windows dari role aplikasi.
- Catat pelaku dan waktu pada perubahan kritis seperti status akun, harga, stok dan penutupan shift. Jaga kredensial dan secrets di luar source code, log, frontend, serta installer.

## 9. Offline-First and Windows Desktop Constraints

- Uji aplikasi dari kondisi internet sudah terputus sebelum dibuka. Login, shift, scan/cari, checkout, cetak, stok, dan laporan harus memakai jalur lokal.
- Pertahankan mode lokal untuk development. Target distribusi Windows `.exe` menggantikan pengalaman pengguna Chrome pada rancangan awal (DEC-005/022). Evaluasi wrapper berdasarkan Windows, spesifikasi PC, scanner, printer, dan alur offline pada perangkat tujuan. Uji agar pembaruan paket menjaga database dan konfigurasi lokal (POS-10.*).
- Kiosk OS menunggu DEC-019. Cloud dan e-wallet menunggu validasi terpisah. Jika sinkronisasi disetujui, bedakan status tersimpan lokal dan terkirim. Pastikan gangguan cloud tidak menghambat checkout atau penutupan shift. Cadangan lokal dan pemulihan tetap diuji secara terpisah.

## 10. Testing and Definition of Done

- Jalankan pemeriksaan proyek dan skenario `AC-*` yang relevan melalui jalur yang dipakai pengguna. Gunakan database development terpisah dan data sintetis. Catat perintah atau langkah, lingkungan, hasil, dan bukti yang dapat diperiksa.
- Pilih regresi berdasarkan risiko. Untuk akses, coba backend langsung dengan role atau kepemilikan yang salah. Untuk checkout dan stok, periksa data tersimpan setelah rollback, retry paralel, restart dan printer gagal. Untuk shift, uji pembukaan bersamaan, pemulihan shift aktif dan penutupan yang berbarengan dengan checkout.
- Untuk perubahan offline, backup, restore, dan paket Windows, jalankan skenario terkait di PRD. Cantumkan perangkat yang dipakai dan bedakan simulasi dari uji di PC tujuan.
- Sebelum mengakhiri pekerjaan, pastikan **laporan task** (`docs/laporan/V2-WP-XXX.md` atau laporan batch terkait) dan kandidat pembaruan **`PROGRESS.md`** telah diperbarui secara jujur.
- Tandai selesai bila perubahan berjalan melalui jalur normal, kriteria relevan terbukti, laporan & checkpoint progres telah diperbarui, dan review yang diwajibkan sudah dipenuhi. Jika pengujian atau review wajib terhambat, catat hasil parsial, penyebab, dan langkah berikutnya. Kelulusan fixture pengembangan harus diikuti uji dengan SOP dan perangkat yang disahkan sebelum klaim siap pilot.

## 11. Git and Collaboration Rules

- Gunakan satu repository GitHub, branch dan PR per perubahan, serta database development masing-masing. Jaga diff tetap fokus dan pertahankan perubahan pengguna.
- Hubungkan PR dengan ID POS/AC dan DEC yang relevan, hasil uji yang benar-benar dijalankan, serta review lintas pemilik bila diperlukan. Jika tugas sudah tercatat di TaskPlanner, rujuk ID tugas tersebut untuk menjaga ketertelusuran.
- Commit dan push hanya atas instruksi eksplisit. Hindari reset, force push atau perubahan riwayat yang menghapus pekerjaan.

## 12. Documentation Update Rules

- Perbarui dokumen teknis terdampak bila perubahan yang disetujui mengubah kontrak API, skema, izin, atau langkah operasi. Pertahankan ketertelusuran antara kode, dokumentasi, dan uji.
- Perubahan requirement, scope, atau aturan bisnis perlu review sebelum memperbarui PRD. Catat keputusan yang disahkan di DECISIONS dengan status, cakupan, alasan berbukti, dan ID POS terdampak. Pertahankan riwayat serta catat tanggal dan narasumber bila tersedia. Perbarui CONTEXT bila konteks atau asumsi utama berubah.
- Laporkan dokumen yang belum tersedia atau masih berbeda dengan kode. Jangan membuat rujukan fiktif atau mengubah status hanya karena fitur sudah ditulis.

## 13. Prohibited Actions

- Menambah fitur tanpa persetujuan atau mengarang SOP minimarket, hasil rapat, hasil uji, atau persetujuan.
- Mengubah diam-diam requirement, aturan bisnis, kontrak publik, arsitektur, skema, atau izin.
- Memakai database produksi atau data pelanggan nyata untuk pengembangan dan pengujian.
- Menghapus atau mereset database, data operasional, atau migrasi tanpa prosedur yang disetujui. Jangan menimpa migrasi yang sudah diterapkan.
- Menyimpan kata sandi plaintext atau secrets dalam repository, termasuk fixture dan contoh konfigurasi.

## 14. Escalation and Open Questions

- Lanjutkan keputusan kecil yang lokal dan mudah dibalik, seperti penamaan internal atau penataan tes. Laporkan asumsi bila memengaruhi hasil.
- Tahan bagian yang terdampak dan ajukan review ke David serta pemilik terkait bila perubahan menyentuh scope, uang, stok, aturan shift, izin, kontrak API, skema/migrasi, arsitektur, distribusi, atau keselamatan data. Jika keputusan bergantung pada SOP atau perangkat, minta David dan Naazmi memvalidasi dengan pengelola. Lanjutkan pekerjaan independen yang aman.
- Sertakan ID POS/AC/DEC, sumber atau konflik, keputusan yang diperlukan, dampak, dan bagian yang dapat dilanjutkan. Rujuk PRD §10 dan DECISIONS untuk pertanyaan terbuka tentang pembayaran dan setoran, koreksi/retur dan kredit, stok dan laporan, supervisor dan akses perangkat, packaging, backup, cloud, serta pilot dan cutover.

## 15. Agent Completion Report Format

- **Status dan lingkup** — Selesai, parsial, terblokir, atau hasil review. Ringkas perubahan atau temuan.
- **File** — Daftar path yang diubah dan alasan. Untuk review, cantumkan lokasi temuan.
- **Ketertelusuran** — ID POS, AC, dan DEC yang relevan serta kriteria yang sudah atau belum terbukti.
- **Verifikasi** — Perintah atau langkah yang benar-benar dijalankan, lingkungan, hasil lulus/gagal, serta uji yang belum dijalankan dan alasannya.
- **Asumsi dan tindak lanjut** — Fixture, risiko, konflik sumber, keputusan terbuka, dan pekerjaan atau review yang masih diperlukan.

## 16. Persistent Agent Memory & Task Reporting Workflow (Batch H)

Aturan berikut wajib dipatuhi oleh semua AI agent (Antigravity, Codex, atau agent lainnya) agar kesinambungan konteks tetap terjaga lintas sesi dan lintas penyedia AI:

### A. Session Initialization

Sebelum mengerjakan task apa pun, agent wajib:
1. Membaca `AGENTS.md`.
2. Membaca `PROGRESS.md` di root repository.
3. Memeriksa kondisi Git (`git status --short`, branch aktif, `git rev-parse HEAD` vs `origin/master`).
4. Mengidentifikasi Task ID atau Work Package ID yang ditugaskan.
5. Membaca spesifikasi pekerjaan terkait (mis. di [TASKS.md](docs/product/TASKS.md), kontrak terkait, atau [docs/planning/v2/README.md](docs/planning/v2/README.md) & [MASTER-RESUME-PROMPT.md](docs/planning/v2/MASTER-RESUME-PROMPT.md) untuk paket perencanaan B–D).
6. Membaca laporan pekerjaan sebelumnya di `docs/laporan/` jika tersedia.
7. Memeriksa dependensi paket, status keputusan di [DECISIONS.md](docs/product/DECISIONS.md), dan blocker relevan.
8. Menentukan apakah pekerjaan aman dilanjutkan tanpa melanggar scope atau status `BLOCKED`/`DEFERRED`.

*(Catatan efisiensi: agent tidak perlu membaca seluruh dokumentasi repository apabila tugas yang ditangani tidak membutuhkannya.)*

### B. Task Execution Guardrails

Selama eksekusi task, agent wajib:
- Mempertahankan scope pekerjaan sesuai spesifikasi dan tidak memperluas scope diam-diam.
- Mengikuti acceptance criteria dan menjaga integritas uang serta stok.
- Menggunakan data sintetis untuk seluruh pengujian; dilarang memakai database produksi atau data pelanggan asli.
- Mencatat setiap perubahan, keputusan, dan temuan secara transparan tanpa mengarang bukti pekerjaan atau hasil tes.
- **Dilarang** otomatis mengambil task milik anggota lain atau memulai pekerjaan yang belum ditugaskan.

### C. Mandatory Checkpoint

Agent wajib memperbarui laporan task dan kandidat checkpoint `PROGRESS.md`:
- Setelah menyelesaikan task.
- Setelah menyelesaikan milestone penting di dalam task besar.
- Ketika pekerjaan terhambat oleh blocker atau keputusan terbuka.
- Sebelum mengakhiri sesi secara normal.
- Sebelum menyerahkan pekerjaan (*handover*) kepada agent atau anggota lain.
- Ketika pekerjaan belum selesai tetapi sesi harus dihentikan (mis. batas kuota/waktu).

Gunakan checkpoint bertahap agar konteks tidak hilang ketika batas penggunaan AI tercapai atau sesi terputus.

### D. Completion Reporting

Setiap task harus menghasilkan laporan di `docs/laporan/` (menggunakan [docs/templates/TASK-REPORT.md](docs/templates/TASK-REPORT.md) untuk *coding* atau [docs/templates/NON-CODING-REPORT.md](docs/templates/NON-CODING-REPORT.md) untuk *non-coding* sesuai panduan [docs/laporan/README.md](docs/laporan/README.md)) dengan penamaan `docs/laporan/V2-WP-XXX.md` untuk Work Package atau `docs/laporan/<PAKET-ID>.md` untuk paket perencanaan B–D/batch, yang minimal mencatat:
- Task ID / Work Package ID, PIC, branch, dan commit baseline.
- Pekerjaan aktual, file terdampak, dan pemenuhan acceptance criteria.
- Pengujian aktual (command, expected, actual, status) dan bukti pekerjaan.
- Temuan, asumsi, blocker, serta instruksi pekerjaan berikutnya.

### E. Status Governance

Gunakan status pengerjaan baku berikut dan pisahkan dari kolom readiness (`READY`, `CONDITIONAL`, `BLOCKED`, `DEFERRED`) pada `TASKS.md`:

| Status Kerja | Makna |
| --- | --- |
| `NOT STARTED` | Belum mulai dikerjakan |
| `IN PROGRESS` | Sedang dikerjakan pada branch aktif |
| `PARTIAL` | Sebagian pekerjaan selesai, sesi/milestone berhenti atau tertahan sebagian |
| `BLOCKED` | Terhenti oleh blocker teknis, kontrak, atau keputusan bisnis |
| `REVIEW` | Pekerjaan & pengujian relevan selesai oleh agent/PIC; menunggu review |
| `CHANGES REQUESTED` | Reviewer meminta perbaikan sebelum diterima |
| `DONE` | Diterima reviewer dan seluruh Definition of Done terpenuhi |
| `DEFERRED` | Ditunda secara eksplisit berdasarkan keputusan scope |

- **Jangan** menandai `DONE` hanya karena kode atau laporan berhasil dibuat; agent menandai **`REVIEW`** setelah pekerjaan & uji relevan selesai, sedangkan **`DONE`** memerlukan penerimaan reviewer dan pemenuhan Definition of Done.

### F. Parallel Development Safety

Proyek dikerjakan empat anggota pada branch terpisah. Setiap agent wajib:
- Hanya memperbarui laporan pekerjaan (`docs/laporan/V2-WP-XXX.md`) yang menjadi tanggung jawabnya.
- Tidak menimpa status pekerjaan anggota lain.
- Mencatat perubahan `PROGRESS.md` pada branch kerja masing-masing sebagai **kandidat pembaruan** (bukan menimpa langsung di `master`).
- Mempertahankan checkpoint pekerjaan anggota lain saat menyelesaikan *merge conflict*.
- Koordinator merekonsiliasi `PROGRESS.md` pada `master` melalui proses review integrasi. Perubahan langsung di `master` tidak diperbolehkan.

### G. Source of Truth Division

| Sumber | Peran Resmi |
| --- | --- |
| `AGENTS.md` | Aturan kerja AI coding agent |
| `PROGRESS.md` | Checkpoint dan kesinambungan konteks lintas sesi |
| [TASKS.md](docs/product/TASKS.md) | Kontrak, AC, dan spesifikasi paket pekerjaan |
| [DECISIONS.md](docs/product/DECISIONS.md) | Register keputusan yang berlaku |
| [ROADMAP.md](docs/product/ROADMAP.md) | Arah dan fase pengembangan |
| [HANDOVER.md](docs/HANDOVER.md) | Panduan serah terima dan perintah operasional |
| `docs/laporan/` | Laporan resmi dan bukti pekerjaan |
| [docs/planning/v2/](docs/planning/v2/README.md) | Baseline Batch A (`baseline/`), 23 master prompt v2.0 (`prompts/`), `MASTER-RESUME-PROMPT.md`, & `MANIFEST.sha256` |
| Spreadsheet HAHAHA (eksternal) | Monitoring harian tim |
| Git dan Pull Request | Bukti perubahan kode dan dokumen aktual |

Apabila terjadi konflik antar-sumber, jangan menimpa sumber secara diam-diam; catat konflik, baseline, bukti, dan pemilik keputusannya.
