# Panduan Testing Rute & Alur Peran SIMO (Laskar Vokasi)

Panduan ini digunakan untuk melakukan verifikasi fungsionalitas dan navigasi SIMO setelah migrasi TailAdmin. Anda dapat menggunakan **Dev Bypass Panel** di halaman Login untuk berganti peran secara instan tanpa perlu akun backend asli.

---

## 🛠 Persiapan Awal
1. Jalankan aplikasi lokal dev server:
   ```bash
   npm run dev
   ```
2. Buka peramban (browser) di `http://localhost:3000`. Anda akan diarahkan otomatis ke halaman `/signin` karena pembatasan rute oleh middleware.

---

## 1. Alur Masuk & Onboarding (Semua Pengguna Baru)
Alur ini menguji *route guard* dan alur pengisian profil pertama kali:
* **Halaman `/signin`**:
  * Terdapat panel pengembang **Dev Bypass Panel** di sisi kanan formulir login.
  * Klik tombol bypass untuk masuk sebagai **Mahasiswa Baru (First Login)**.
* **Halaman `/change-password`**:
  * Skenario: Akun dengan status `is_first_login: true` akan langsung diarahkan ke rute ini secara otomatis sewaktu login.
  * Uji coba: Masukkan kata sandi baru dan klik **Simpan & Lanjutkan**.
* **Halaman `/complete-profile`**:
  * Skenario: Setelah ubah sandi, jika status profil belum lengkap (`is_profile_complete: false`), sistem mengarahkan ke sini.
  * Uji coba: Isi WhatsApp, unggah foto, pilih kelompok, kemudian klik **Selesaikan Profil**. Setelah berhasil, sistem akan mengarahkan ke dashboard masing-masing.

---

## 2. Rute Peran: Mahasiswa (Mhs)
Gunakan Bypass Panel: Klik **Mahasiswa** untuk masuk ke tampilan mahasiswa.
* **Dashboard Mahasiswa (`/dashboard/mahasiswa`)**:
  * Periksa metrik ringkasan tugas (Total, Disetujui, Perlu Revisi).
  * Periksa bagian **Pengumuman Terbaru** dari panitia.
* **Daftar Tugas (`/tasks`)**:
  * Periksa tabel daftar tugas ospek aktif dan status pengumpulan untuk setiap tugas.
  * Klik **Kerjakan Tugas** atau **Lihat Detail** untuk beralih ke halaman detail.
* **Detail & Unggah Tugas (`/tasks/[id]`)**:
  * Baca deskripsi instruksi tugas.
  * Gunakan area **TaskUploadDropzone** untuk melakukan drag-and-drop file atau klik untuk memilih (.pdf, .zip, gambar).
  * Setelah memilih berkas, klik **Kirim Berkas Sekarang**. Status tugas akan berubah menjadi **Menunggu Penilaian (Pending)**.

---

## 3. Rute Peran: Administrator (Admin)
Gunakan Bypass Panel: Klik **Admin**.
* **Dashboard Admin (`/dashboard/admin`)**:
  * Terdapat kartu metrik statistik total mahasiswa aktif dan angka pengumpulan berkas.
  * Grafik area (**SubmissionChart**) melacak status progres tugas harian.
  * Diagram lingkaran radial (**SubmissionTarget**) melacak target kelulusan mahasiswa.
* **Kelola Pengguna (`/dashboard/admin/users`)**:
  * Menguji manajemen user. Terdapat kartu untuk impor massal (.xlsx).
  * Klik tombol **Edit** di baris pengguna untuk memicu modal ubah biodata NIM, nama, kelompok, dan peran.
* **Kelola Tugas (`/dashboard/admin/tasks`)**:
  * Daftar seluruh penugasan ospek aktif.
  * Klik **Buat Tugas Baru** untuk membuka form pembuatan tugas (Judul, Tenggat, Instruksi).
  * Tombol **Edit** akan membuka form dengan data tugas saat ini, dan tombol **Hapus** untuk menghapus tugas.

---

## 4. Rute Peran: Verifikator Siber (Siber)
Gunakan Bypass Panel: Klik **Siber**.
* **Panel Siber/Validasi (`/dashboard/siber`)**:
  * Menampilkan tabel verifikasi pengumpulan tugas mahasiswa seluruh angkatan.
  * Cari mahasiswa yang status tugasnya masih **Pending** atau **Revisi**.
  * Klik **Beri Nilai** di pojok kanan baris tabel untuk menampilkan modal penilaian.
  * Masukkan nilai angka (0 - 100), catatan umpan balik (feedback), lalu pilih keputusan **Approve** atau **Revisi/Reject**. Status tabel akan terupdate secara langsung.

---

## 5. Rute Peran: Pembina Kelompok (PK)
Gunakan Bypass Panel: Klik **Pembina Kelompok (PK)**.
* **Panel PK/Pembina (`/dashboard/pk`)**:
  * Memantau akumulasi nilai dan pengumpulan anggota bimbingan kelompoknya saja.
  * Periksa grafik nilai rata-rata kelompok dan tabel per-anggota kelompok bimbingan.

---

## 6. Fitur Umum: Pengaturan Profil (`/dashboard/settings`)
* Akses melalui Sidebar: Klik **Pengaturan & Profil** di menu paling bawah.
* Halaman ini memuat ringkasan identitas login (Nama, NIM, Kelompok, Peran) dan mendukung perubahan data nama pengguna.
