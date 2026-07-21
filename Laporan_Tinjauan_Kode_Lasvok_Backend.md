# Laporan Tinjauan Kode & Arsitektur Backend

**Target Repositori:** Lasvok-Backend | **Status:** Draft Peninjauan Produksi

## Ringkasan Analisis
Secara keseluruhan, arsitektur backend Go (Gin) sudah sangat baik dan terstruktur dengan rapi. Penggunaan `asynq` untuk antrean pekerjaan latar belakang (background jobs), Redis untuk cache & blacklist JWT, serta integrasi S3-compatible storage menunjukkan desain sistem yang skalabel. Namun, terdapat beberapa aspek fungsional, keamanan, dan kinerja yang perlu ditingkatkan agar aplikasi siap produksi (*production-ready*).

## 1. Masalah Fungsional & Arsitektur Kritis

### Pre-signed Download URL Tidak Digunakan
* **Lokasi:** `s3.go` (fungsi `GeneratePresignedDownloadURL`)
* **Dampak:** Karena bucket S3 untuk berkas mahasiswa bersifat privat, ketika pihak Siber mengambil daftar pengumpulan di `GetSubmissions` atau PK melihat progres di `GetGroupProgress`, mereka hanya menerima object key mentah (misal: `submissions/task_1/...`). Frontend tidak akan bisa membuka/mengunduh berkas tersebut tanpa presigned URL.
* **Saran Perbaikan:** Ubah handler tersebut untuk secara dinamis menghasilkan presigned download URL jangka pendek saat data dikirim ke frontend, atau sediakan endpoint khusus untuk men-generate download URL.

### Tidak Ada Fitur Ganti Password bagi Panitia (Admin, Siber, PK)
* **Lokasi:** `routes.go`
* **Dampak:** Rute penggantian kata sandi (`/force-reset-password`) hanya ada di dalam grup `/mhs` yang dibatasi middleware `RequireRole("Mahasiswa")`. Saat Admin membuat akun Siber/PK baru melalui `CreateUser`, akun memiliki flag `IsFirstLogin: true`. Namun, karena bukan Mahasiswa, mereka tidak diarahkan oleh middleware dan tidak memiliki endpoint API untuk mengganti kata sandi bawaan.
* **Saran Perbaikan:** Sediakan endpoint `/auth/change-password` yang bersifat global/shared untuk semua role yang telah terautentikasi.

### Hardcode Path di Middleware Onboarding
* **Lokasi:** `rbac.go`
* **Dampak:** Pemeriksaan pengecualian endpoint onboarding di-hardcode seperti `/api/v1/mhs/force-reset-password`. Jika versi API naik (misal menjadi `/api/v2`) atau path diubah di `routes.go`, mahasiswa akan terkunci selamanya karena middleware memblokir mereka.
* **Saran Perbaikan:** Gunakan pemeriksaan berbasis suffix seperti `strings.HasSuffix(currentPath, "/mhs/force-reset-password")`.

## 2. Celah Keamanan Security

### Generator Password Menggunakan `math/rand` (Insecure)
* **Lokasi:** `jobs.go` (fungsi `generateRandomPassword`)
* **Dampak:** Pustaka `math/rand` menghasilkan bilangan acak pseudo-random yang dapat diprediksi, sehingga tidak aman untuk pembuatan kredensial akun baru.
* **Saran Perbaikan:** Gunakan pustaka bawaan `crypto/rand` untuk menghasilkan karakter sandi acak yang aman secara kriptografi.

### Kerentanan Path Traversal pada Nama Berkas
* **Lokasi:** `RequestUploadURL`
* **Dampak:** Nama berkas hanya dibersihkan dari spasi: `objectKey := fmt.Sprintf("submissions/task_%d/user_%d_%d_%s", req.TaskID, userID, timestamp, sanitizedName)`. Pengguna jahat bisa mengirimkan `file_name` bernilai `../../nama_file` yang memicu penyimpanan file di luar direktori/bucket terisolasi.
* **Saran Perbaikan:** Gunakan `filepath.Base(req.FileName)` sebelum merangkai nama file untuk memotong komponen path yang berbahaya.

### Tidak Ada Rate Limiting
* **Lokasi:** Global / Sensitif Endpoints
* **Dampak:** Backend belum dilengkapi pembatas laju request (*Rate Limiter*), terutama pada endpoint sensitif seperti `/auth/login` dan `/mhs/force-reset-password`. Hal ini membuatnya rentan terhadap serangan brute-force.
* **Saran Perbaikan:** Implementasikan middleware rate limiting (misalnya berbasis token bucket menggunakan Redis) untuk membatasi laju request per IP atau per user.

## 3. Optimasi Performa & Praktik Kode Clean Code

### Asynq Terus Mengulang (Retry) Cek File S3 yang Tidak Ada
* **Lokasi:** `handleTaskSubmitJob`
* **Dampak:** Jika berkas tidak ditemukan di S3 (HeadObject gagal karena 404), fungsi mengembalikan error biasa. Asynq akan mencoba kembali pekerjaan ini sebanyak 3 kali. Padahal, jika file memang tidak diunggah ke S3 oleh klien, mengulangnya tidak akan mengubah hasil dan menyia-nyiakan resource.
* **Saran Perbaikan:** Deteksi tipe error S3. Jika error-nya adalah `NoSuchKey` (404), kembalikan error yang dibungkus `asynq.SkipRetry` agar pekerjaan langsung dihentikan.

### Penggunaan Kembali Query GORM yang Salah (Bug Potensial)
* **Lokasi:** `GetUsers`
* **Dampak:** Pendefinisian query dan pemanggilan `query.Count(&total)` dilakukan sebelum `query.Limit().Offset().Find(&users)`. Pada GORM v2, instans query yang sudah dieksekusi terminal operator seperti `Count` dapat meninggalkan status internal yang merusak query `Find` berikutnya jika tidak dibuat dalam sesi baru.
* **Saran Perbaikan:** Gunakan method Session untuk memisahkan query hitung dan cari:
  ```go
  tx := query.Session(&gorm.Session{})
  tx.Model(&models.User{}).Count(&total)
  tx.Limit(limit).Offset(offset).Find(&users)
  ```

### Operasi Bulk Import Tidak Transaksional
* **Lokasi:** `handlePasswordGenerateJob`
* **Dampak:** Penyisipan data mahasiswa hasil import Excel dilakukan dalam perulangan satu per satu ke database. Jika di tengah jalan koneksi terputus, pekerjaan gagal. Saat Asynq mengulang pekerjaan, ia akan mencoba memasukkan kembali mahasiswa yang sudah berhasil di-insert, sehingga menimbulkan error duplikasi NIM dan credential Redis tidak sinkron.
* **Saran Perbaikan:** Bungkus proses insert bulk di dalam DB Transaction (`database.DB.Transaction(...)`) sehingga bersifat *all-or-nothing*.

### Kueri Database Berulang di Statistik Dashboard
* **Lokasi:** `GetDashboardStats`
* **Dampak:** Backend menjalankan 4 kueri terpisah hanya untuk menghitung jumlah submission berdasarkan masing-masing status, yang meningkatkan beban database secara tidak perlu.
* **Saran Perbaikan:** Gunakan fitur Group SQL di GORM untuk menghitung semuanya dalam 1 kali kueri:
  ```go
  db.Model(&models.Submission{}).Select("status, count(*)").Group("status").Scan(&results)
  ```

### Paket `pkg/hash` Tidak Digunakan secara Konsisten
* **Lokasi:** `auth_handler.go` & `user_handler.go`
* **Dampak:** Terdapat pembungkus bcrypt di `hash.go`, namun di semua handler dan job Anda masih langsung memanggil `bcrypt.GenerateFromPassword`. Ini membuat kode duplikat dan tidak konsisten.
* **Saran Perbaikan:** Ganti pemanggilan langsung pustaka bcrypt dengan fungsi pembungkus yang sudah disediakan di `pkg/hash`.
