# Laporan Optimasi Backend & Rekomendasi Lanjutan
**Aplikasi SIMO (Sistem Informasi Monitoring-Evaluation)**

Laporan ini mendokumentasikan serangkaian perbaikan arsitektural, penguatan keamanan, dan optimasi performa yang telah diimplementasikan pada backend SIMO berdasarkan hasil evaluasi kode (tinjauan kode). Laporan ini juga menyertakan analisis mandiri mengenai peluang optimasi lebih lanjut untuk mendukung skalabilitas tinggi sistem.

---

## 1. Daftar Perbaikan yang Telah Diimplementasikan

### A. Perbaikan Fungsional & Arsitektural
1. **Pre-signed Download S3 URL:**
   - **Masalah:** bucket S3 bersifat privat. Mengakses file tugas mahasiswa secara langsung dengan object key mentah tidak dapat diakses oleh pihak Siber dan PK.
   - **Solusi:** Menambahkan generator pre-signed download URL berdurasi 1 jam pada handler pengumpulan tugas (`GetSubmissions`, `GetGroupProgress`, `SubmitTask`) serta handler tugas saat dipanggil oleh mahasiswa (`GetTasks` dan `GetTaskByID`).
2. **Path Bypass Dinamis pada RBAC:**
   - **Masalah:** Pengecekan path onboard `/mhs/force-reset-password` dan `/mhs/complete-profile` bersifat hardcoded secara kaku sehingga membatasi jika ada perubahan prefix API (misalnya menjadi `/api/v2`).
   - **Solusi:** Mengubah pengecekan menggunakan `strings.HasSuffix` untuk meningkatkan skalabilitas dan fleksibilitas routing.
3. **Endpoint Ubah Password Global:**
   - **Masalah:** Mahasiswa memiliki endpoint ganti password khusus onboard (`/mhs/force-reset-password`) namun tidak ada endpoint pembaruan kredensial terpadu yang dapat digunakan oleh semua role yang terautentikasi (Admin, Siber, PK, Mahasiswa).
   - **Solusi:** Membuat endpoint `/api/v1/auth/change-password` sebagai rute terlindungi JWT yang memverifikasi password lama sebelum memperbarui password baru di database.

### B. Penguatan Keamanan (Security Hardening)
4. **Redis Rate-Limiting:**
   - **Masalah:** Ketiadaan pembatasan request pada rute login dan penggantian password berisiko tinggi terhadap serangan brute-force.
   - **Solusi:** Membuat middleware `RateLimit` berbasis Redis dengan skema `Incr` + `Expire` untuk membatasi request per IP maksimal 10 per menit.
5. **Secure Random Number Generator:**
   - **Masalah:** Fungsi pembuat password otomatis menggunakan generator pseudo-random `math/rand` yang mudah ditebak secara kriptografis.
   - **Solusi:** Mengganti generator menggunakan `crypto/rand` dan `math/big` untuk memastikan password awal mahasiswa benar-benar acak secara kriptografis.
6. **Mitigasi Path Traversal pada Upload S3:**
   - **Masalah:** Klien mengirimkan string `file_name` secara mentah untuk membuat object key S3, membuka celah keamanan manipulasi struktur direktori di AWS S3.
   - **Solusi:** Menerapkan `filepath.Base` untuk mengisolasi hanya nama berkas asli dari input masukan klien sebelum disanitasi.

### C. Optimasi Performa & Struktur Kode
7. **Penyelesaian GORM Query Reuse Bug:**
   - **Masalah:** Penggunaan variabel query GORM secara berulang untuk operasi `.Count()` dan `.Find()` berpotensi memicu bug perilaku tak terduga (State Pollution).
   - **Solusi:** Mengisolasi pemanggilan hitung total baris dengan `.Session(&gorm.Session{})`.
8. **SQL Group By pada Dashboard Stats:**
   - **Masalah:** Halaman statistik admin melakukan 5 query COUNT terpisah untuk status pengumpulan tugas dan melacak tren mingguan dengan 14 query terpisah di dalam loop. Hal ini sangat membebani I/O database.
   - **Solusi:** Melakukan kueri tunggal berpola GROUP BY status pengumpulan tugas dan kueri tren mingguan tunggal yang dikelompokkan berdasarkan tanggal (`TO_CHAR(created_at, 'YYYY-MM-DD')`). Jumlah total query dipangkas dari 18 query menjadi hanya 5 query.
9. **Transaksi pada Impor Massal (Bulk Import):**
   - **Masalah:** Loop pembuatan data mahasiswa berjalan secara independen. Jika terjadi kegagalan di tengah jalan, DB akan mengalami inkonsistensi data sebagian (Partial Commit).
   - **Solusi:** Membungkus seluruh loop import di dalam transaksi atomis GORM (`database.DB.Transaction`).
10. **Asynq SkipRetry untuk File NoSuchKey S3:**
    - **Masalah:** Worker Asynq terus melakukan retry berulang kali untuk memverifikasi file tugas yang tidak ada di S3 bucket, menyia-nyiakan bandwidth dan performa Redis.
    - **Solusi:** Menguji error S3 menggunakan `errors.As(err, &types.NotFound{})` dan langsung mengembalikan `asynq.SkipRetry` untuk menolak pengumpulan tugas secara permanen jika file secara valid tidak ditemukan di S3.
11. **Konsistensi `pkg/hash` Wrapper:**
    - **Masalah:** Sebagian fungsi di `auth_handler` dan `jobs` mengimpor library `bcrypt` secara langsung alih-alih memanfaatkan pembungkus terpusat di `pkg/hash`.
    - **Solusi:** Menyamakan semua penggunaan enkripsi dan validasi password melalui fungsi wrapper `hash.HashPassword` dan `hash.VerifyPassword`.

---

## 2. Peluang Optimasi & Rekomendasi Lanjutan

Berdasarkan analisis arsitektur SIMO, terdapat beberapa peluang peningkatan performa jangka panjang:

### 1. Database Indexing pada Kolom Pencarian & Relasi
Untuk meningkatkan performa baca saat data pengguna bertambah pesat (misal: puluhan ribu mahasiswa), disarankan menambahkan indeks database pada kolom-kolom berikut:
```sql
CREATE INDEX idx_users_nim_name_search ON users (nim, name);
CREATE INDEX idx_submissions_created_at_status ON submissions (created_at, status);
```
*Rekomendasi:* Tambahkan struktur index ini melalui berkas migrasi database pada folder model terkait di GORM tag: `gorm:"index"`.

### 2. Redis Caching untuk Rute Tugas & Pengumuman
Endpoint `GetTasks` dan `GetAnnouncements` saat ini selalu membaca data langsung dari database untuk setiap request. Kecepatan baca dapat ditingkatkan secara drastis dengan menerapkan caching Redis (TTL 5 - 15 menit):
- **Cara Kerja:** Cache dihapus (invalidasi) secara otomatis saat Admin melakukan Create/Update/Delete tugas atau pengumuman.
- **Dampak:** Mengurangi penggunaan CPU database saat masa-masa sibuk (mis. peluncuran tugas baru).

### 3. Connection Pooling Tuning untuk Database & Redis
Sesuaikan batasan pool koneksi di fail `.env` (atau model konfigurasi) ketika sistem naik ke lingkungan produksi:
- Tingkatkan `SetMaxOpenConns` PostgreSQL sesuai dengan spesifikasi server (contoh: 150 - 200).
- Atur timeout Redis Pool untuk mencegah kebocoran file descriptor (idle timeout 5 menit).

### 4. Optimalisasi Asynq Workers Concurrency
Batasi jumlah concurrency worker Asynq berdasarkan CPU server. Di file `internal/jobs/jobs.go`, parameter `Concurrency: 10` dapat diturunkan jika server memiliki CPU core terbatas (misal: 1 Core = 4-5 concurrency) untuk mencegah degradasi performa komputasi utama web server.
