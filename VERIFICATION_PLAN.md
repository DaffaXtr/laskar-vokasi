# Panduan Verifikasi Pengujian & Integrasi SIMO (WBS 3.5)

Dokumen ini berisi instruksi lengkap untuk mempersiapkan lingkungan pengujian, menjalankan migrasi database, melakukan *database seeding*, menjalankan server backend-frontend, serta panduan pengujian integrasi WBS 3.5 langkah demi langkah.

---

## 🛠 Bagian 1: Persiapan & Menjalankan Backend (Go + PostgreSQL + Redis)

Backend SIMO menggunakan bahasa pemrograman **Go** dengan framework **Gin**, ORM **GORM**, **PostgreSQL** sebagai database utama, dan **Redis** untuk antrean *background worker* (Asynq).

### 1. Prasyarat Sistem
Pastikan perangkat lunak berikut telah berjalan di sistem lokal Anda:
- **Go compiler:** Versi 1.22 ke atas (Lokal: `1.26.4`)
- **PostgreSQL:** Port default `5432` dengan database kosong bernama `db_lasvok` atau sesuai `.env`
- **Redis Server:** Port default `6379` untuk antrean tugas Asynq dan *caching*

### 2. Konfigurasi Environment (`.env`)
1. Masuk ke direktori backend:
   ```bash
   cd Lasvok-Backend
   ```
2. Salin template `.env.example` ke `.env`:
   ```bash
   copy .env.example .env
   ```
3. Buka berkas `.env` dan sesuaikan parameter berikut:
   ```env
   PORT=8080
   
   # Konfigurasi PostgreSQL
   DB_HOST=127.0.0.1
   DB_PORT=5432
   DB_USER=postgres
   DB_PASSWORD=your_postgres_password
   DB_NAME=db_lasvok
   DB_SSLMODE=disable
   
   # Konfigurasi Redis
   REDIS_HOST=127.0.0.1
   REDIS_PORT=6379
   
   # Kredensial JWT & Keamanan
   JWT_SECRET=rahasia_super_kuat_simo_123
   ```

### 3. Migrasi & Seeder Database Otomatis
Backend SIMO memanfaatkan mekanisme **AutoMigrate** dan **Seeder terintegrasi** dari GORM yang akan dieksekusi secara otomatis setiap kali server dinyalakan.

1. Jalankan pengunduhan dependensi:
   ```bash
   go mod tidy
   ```
2. Jalankan server backend:
   ```bash
   go run cmd/server/main.go
   ```

**Log Sistem saat Startup:**
Ketika perintah di atas dijalankan, sistem akan memicu cetakan log seperti berikut pada terminal Anda:
```text
Applying schema migrations...
Checking database seeds...
Seeding default roles (Admin, Siber, PK, Mahasiswa)...
Default roles seeded successfully.
Seeding default admin user...
Default admin user (NIM: admin, Password: admin123) seeded successfully.
```
*   **Auto-Migration:** Tabel `roles`, `groups`, `program_studis`, `users`, `tasks`, `attachments`, `submissions`, dan `announcements` akan terbuat secara otomatis di PostgreSQL.
*   **Auto-Seeding:** Peran (*Roles*) dasar dan user administrator default akan otomatis terdaftar apabila database masih kosong:
    *   **NIM Admin:** `admin`
    *   **Password Admin:** `admin123`

---

## 💻 Bagian 2: Persiapan & Menjalankan Frontend (Next.js)

Frontend SIMO dibangun menggunakan **Next.js 16** dengan **React**, **Zustand** untuk manajemen state, dan **Axios** sebagai klien API.

### 1. Unduh Dependensi & Build Aplikasi
1. Buka terminal baru dan masuk ke direktori frontend:
   ```bash
   cd Lasvok-Frontend
   ```
2. Pasang modul dependensi:
   ```bash
   npm install
   ```
3. Lakukan verifikasi typecheck dan build untuk memastikan tidak ada kesalahan TypeScript:
   ```bash
   npm run build
   ```
4. Jalankan server lokal development:
   ```bash
   npm run dev
   ```
   Aplikasi frontend akan tersedia di `http://localhost:3000`.

---

## 🔍 Bagian 3: Alur Rencana Verifikasi (Verification Plan)

Lakukan pengujian berikut secara berurutan untuk memverifikasi fungsionalitas integrasi backend dan frontend.

### A. Pengujian API Endpoint Baru (Manual via Postman / curl)
Sebelum masuk ke UI, pastikan endpoint baru `ProgramStudi` merespons dengan benar.

#### 1. Dapatkan Token Login Admin
- **POST** `/api/v1/auth/login` (atau kirim payload login di frontend):
  - Request Body:
    ```json
    {
      "nim": "admin",
      "password": "admin123"
    }
    ```
  - Response: Ambil token JWT dari properti `token`. Lakukan setup *Bearer Token* di Postman Anda.

#### 2. Uji CRUD Program Studi (Memerlukan Token Admin)
- **POST** `http://localhost:8080/api/v1/admin/program-studi`
  - Request Body: `{"name": "D4 Teknologi Rekayasa Perangkat Lunak"}`
  - Expect: HTTP `201 Created`
- **GET** `http://localhost:8080/api/v1/admin/program-studi`
  - Expect: HTTP `200 OK` dengan daftar program studi yang baru dibuat.
- **PUT** `http://localhost:8080/api/v1/admin/program-studi/1`
  - Request Body: `{"name": "D4 TRPL (Updated)"}`
  - Expect: HTTP `200 OK` dengan data ter-update.

---

### B. Pengujian Integrasi Alur Dashboard pada Frontend
Karena seluruh mock data pada dashboard telah dihapus, tampilan UI sekarang sepenuhnya ditenagai oleh API dinamis.

#### 1. Alur Pengujian Dashboard Admin
1. Buka `http://localhost:3000` di peramban Anda.
2. Masukkan kredensial admin asli: **NIM:** `admin`, **Password:** `admin123` (bukan bypass mode).
3. **Verifikasi Dashboard (`/dashboard/admin`):**
   - Pastikan kartu statistik menampilkan total data riil dari database (bukan angka *hardcoded* dummy).
   - Grafik area pada dashboard memuat lintasan data riil.
4. **Verifikasi Kelola Pengguna (`/dashboard/admin/users`):**
   - Klik menu **Kelola Pengguna**. Tabel harus menarik data pengguna riil dari PostgreSQL.
   - Klik **Tambah Pengguna Baru** atau klik **Edit** pada salah satu baris. Pilihan dropdown **Program Studi** harus memuat pilihan program studi asli yang telah didaftarkan sebelumnya di database.
5. **Verifikasi Kelola Tugas (`/dashboard/admin/tasks`):**
   - Klik menu **Kelola Tugas**.
   - Tambah penugasan baru. Isi deskripsi dan tanggal tenggat, lalu kirim. Pastikan tugas baru tersebut tampil di dalam tabel secara riil.

#### 2. Alur Pengujian Onboarding Berantai Mahasiswa Baru
1. Buat pengguna baru dengan role **Mahasiswa** melalui menu Kelola Pengguna (Admin), misalnya **NIM:** `mhs123`, **Password:** `mhs123`, flag `is_first_login` bernilai `true`.
2. Lakukan log-out pada akun admin, lalu masuk menggunakan **NIM:** `mhs123`, **Password:** `mhs123`.
3. **Verifikasi Ubah Password Wajib (`/change-password`):**
   - Karena akun baru terdeteksi login pertama kali (`is_first_login = true`), middleware proxy akan menghentikan akses ke dashboard dan langsung meluncurkan form ubah password wajib.
   - Ketik password baru dan simpan. Sistem akan memicu *backend update*.
4. **Verifikasi Lengkapi Profil Wajib (`/complete-profile`):**
   - Setelah sukses ubah sandi, status profile lengkap masih `false`, sehingga Anda akan terarah secara otomatis ke halaman `/complete-profile`.
   - Isi input **Nomor WhatsApp**, **Unggah Pas Foto**, pilih **Kelompok**, dan klik **Selesaikan Profil**.
   - Jika berhasil, data profil baru akan tersimpan di database dan Anda otomatis diarahkan ke Dashboard Mahasiswa.

#### 3. Alur Pengujian Dashboard Mahasiswa (`/dashboard/mahasiswa`)
1. Profil greeting harus menampilkan nama mahasiswa yang telah diisi sebelumnya.
2. Kartu statistik tugas (Disetujui, Perlu Revisi, dsb.) harus akurat.
3. Tabel **Daftar Tugas** menampilkan daftar tugas asli yang diterbitkan oleh Admin.
4. Bagian **Pengumuman Terbaru** menampilkan info-info aktual yang ditarik secara dinamis dari tabel `announcements` database.

#### 4. Alur Pengujian Penilaian Siber (`/dashboard/siber`)
1. Kumpulkan berkas tugas sebagai Mahasiswa di halaman detail tugas (`/tasks/[id]`).
2. Keluar dan login kembali menggunakan akun ber-role **Siber**.
3. Buka halaman `/dashboard/siber`. Data tugas mahasiswa yang menanti penilaian harus muncul secara dinamis di bawah *filter* **Pending**.
4. Klik **Beri Nilai**, isi angka nilai beserta komentar umpan balik (*feedback*), kemudian submit keputusan. Pastikan status pengumpulan di database berubah menjadi **Approved**.

#### 5. Alur Pengujian Pendampingan PK (`/dashboard/pk`)
1. Masuk menggunakan akun ber-role **PK**.
2. Grafik tren nilai kelompok dan status pengerjaan penugasan dari mahasiswa bimbingan harus teragregasi secara akurat bersumber dari relasi database.
