# Laporan Non-Coding Task

SAM MART POS V2 | Template laporan teknis

<!--
INSTRUKSI AI AGENT

1. Gunakan template ini untuk setiap non-coding task.
2. Pertahankan tujuh bagian, urutan, judul, dan struktur tabel.
3. Isi seluruh placeholder berdasarkan hasil pekerjaan aktual.
4. Gunakan bahasa Indonesia yang jelas, ringkas, dan profesional.
5. Jangan mengarang hasil tes, bukti, screenshot, atau persetujuan.
6. Bedakan pengujian otomatis, manual, dan perangkat fisik.
7. Tandai bagian yang tidak relevan dengan N/A beserta alasan.
8. Berikan laporan lengkap siap salin ke Google Docs.
9. Jangan membuat commit atau PR hanya untuk mengumpulkan laporan.
10. Jangan tampilkan komentar instruksi ini dalam laporan akhir.
-->

## 1. Identitas pekerjaan

- ID task: [V2-WP-XXX]
- Nama task: [Sesuai roadmap]
- PIC: [Nama anggota]
- Kategori: [Kategori pekerjaan]
- Tanggal pengerjaan: [Tanggal mulai–selesai]
- Status hasil: [Selesai dikerjakan / Sebagian / Terblokir]

## 2. Tujuan dan ruang lingkup

[Jelaskan tujuan pekerjaan, bagian yang diperiksa, batasan, serta dependensi yang belum terpenuhi.]

## 3. Pekerjaan yang dilakukan

1. [Langkah pekerjaan pertama]
2. [Langkah pekerjaan kedua]
3. [Langkah pekerjaan berikutnya]

Lingkungan (jika relevan):

- Branch: [Branch yang diuji]
- Commit SHA: [SHA aktual]
- Versi aplikasi: [Versi aktual]
- Lingkungan: [Sandbox / Development]
- Perangkat: [Perangkat yang digunakan]
- Data pengujian: [Data sintetis atau data yang diizinkan]

## 4. Hasil pekerjaan

[Ringkasan hasil aktual berdasarkan pekerjaan yang dilakukan. Bedakan hasil terverifikasi, dugaan, dan keputusan yang belum disetujui.]

### Hasil pengujian

| Skenario / aspek | Hasil diharapkan | Hasil aktual | Status |
|---|---|---|---|
| [Skenario 1] | [Harapan] | [Hasil aktual] | [Status] |
| [Skenario 2] | [Harapan] | [Hasil aktual] | [Status] |

<!--
Untuk QA, tabel pengujian wajib diisi.
Untuk kategori lain, gunakan tabel jika relevan
atau ganti dengan ringkasan hasil.

Status pengujian:
PASS    = Sesuai hasil yang diharapkan.
FAIL    = Tidak sesuai hasil yang diharapkan.
NOT RUN = Pengujian belum dijalankan.
N/A     = Tidak berlaku, sertakan alasan.

Tambahkan baris sesuai jumlah skenario aktual.
Jangan mengklaim PASS tanpa bukti.
-->

## 5. Bukti pendukung

| No. | Bukti | Keterangan |
|---|---|---|
| 1 | [Link / lokasi bukti] | [Keterangan] |
| 2 | [Link / lokasi bukti] | [Keterangan] |

<!--
Bukti dapat berupa:
- Output terminal.
- Log pengujian.
- Screenshot aplikasi.
- Dokumen hasil pekerjaan.
- Link dashboard.
- Commit SHA atau versi build.

Pastikan bukti dapat diverifikasi.
Samarkan data sensitif dan kredensial.
Jangan membuat link fiktif.
-->

## 6. Temuan dan kendala

[Temuan, bug, dampak, langkah reproduksi,
kendala, dependensi, dan rekomendasi.]

[Jika tidak ada temuan dalam cakupan pemeriksaan,
nyatakan demikian tanpa mengklaim seluruh
aplikasi bebas bug.]

## 7. Kesimpulan dan tindak lanjut

**Kesimpulan**

[Apakah hasil minimum task terpenuhi?
Sebutkan bagian yang belum selesai.]

**Tindak lanjut**

[Pekerjaan berikutnya, PIC usulan,
atau keputusan yang diperlukan.]

**Verifikasi manusia**

1. [Langkah pemeriksaan manual]
2. [Langkah pemeriksaan manual]
3. [Hasil yang harus terlihat]

<!--
Berikan maksimal 3–5 langkah pemeriksaan
manual yang sederhana dan spesifik.

Jangan mengklaim pengujian manual atau
hardware telah lulus jika belum dijalankan.
-->

---

## Cara pengumpulan

Template Google Docs:
https://docs.google.com/document/d/1Q62cZFSf6euL7NoOGmAIlG1dxZuJ5UI6vs8NKS3SxH4/edit

1. Buat salinan template Google Docs.
2. Salin laporan hasil AI ke dokumen tersebut.
3. Gunakan nama file: V2-WP-XXX_Nama_Laporan.
4. Berikan akses kepada anggota tim yang berwenang.
5. Masukkan link laporan ke kolom L — Link hasil / PR.
6. Masukkan bukti pengujian ke kolom M.
7. Catat kendala pada kolom N.
8. Ubah status menjadi Review jika hasil siap diperiksa.

Non-coding task tanpa perubahan repository
tidak memerlukan Pull Request.

Jika terdapat perubahan file repository yang
diizinkan, ikuti prosedur PR sesuai AGENTS.md.

Jangan melakukan merge otomatis.

Tracker SAM MART POS V2:
https://docs.google.com/spreadsheets/d/1D9luf6n2STOOsTSR3lOkdUTf2WmD4NPe7K51hcRqT9o/edit#gid=26040101
