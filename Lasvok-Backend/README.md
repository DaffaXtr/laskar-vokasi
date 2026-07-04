# Dokumentasi Backend SIMO (Laskar Vokasi)

Repositori ini berisi kode sumber backend untuk proyek **SIMO (Laskar Vokasi)** yang dikembangkan menggunakan bahasa pemrograman Go (Golang). Aplikasi ini mengadopsi arsitektur modular yang memisahkan logika bisnis (internal) dari utilitas umum (pkg).

---

## 1. Informasi Versi & Dependensi Utama

Aplikasi ini dibangun menggunakan spesifikasi berikut:

* **Versi Go Minimum:** `Go 1.22.0` (Lokal menggunakan versi `1.26.4`)
* **Dependensi Utama:**
  * **Web Framework:** [Gin](https://github.com/gin-gonic/gin) (`v1.10.0`) - Framework web performa tinggi, minimalis, dan sangat populer di ekosistem Go.
  * **ORM (Database):** [GORM](https://gorm.io) (`v1.25.10`) dengan driver [PostgreSQL](https://github.com/go-gorm/postgres) (`v1.5.9`).
  * **Caching & Queue:** [go-redis v9](https://github.com/redis/go-redis) (`v9.5.3`) dan [Asynq](https://github.com/hibiken/asynq) (`v0.24.1`) untuk antrean pemrosesan tugas latar belakang (background worker).
  * **Autentikasi:** [golang-jwt v5](https://github.com/golang-jwt/jwt) (`v5.2.1`) untuk validasi JSON Web Token.
  * **Penyimpanan Awan:** [AWS SDK for Go v2](https://github.com/aws/aws-sdk-go-v2) (`v1.30.1`) untuk integrasi dengan penyimpanan objek yang kompatibel dengan S3 (misalnya AWS S3 atau MinIO).

---

## 2. Cara Setup Proyek (Local Development)

Ikuti langkah-langkah di bawah ini untuk menjalankan server backend di komputer Anda:

### Prasyarat
Pastikan Anda sudah menginstal perangkat lunak berikut:
- Go compiler (versi 1.22 ke atas)
- Database PostgreSQL
- Redis Server

### Langkah-langkah
1. **Unduh Dependensi:**
   Unduh semua dependensi eksternal proyek dengan menjalankan perintah berikut:
   ```bash
   go mod tidy
   ```

2. **Konfigurasi Environment (`.env`):**
   Salin file template `.env.example` ke `.env`:
   ```bash
   copy .env.example .env
   ```
   Buka file `.env` yang baru dibuat dan sesuaikan nilainya dengan konfigurasi lokal Anda:
   - Hubungkan PostgreSQL Anda (`DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`).
   - Hubungkan Redis Anda (`REDIS_HOST`, `REDIS_PORT`).
   - Atur `JWT_SECRET` dengan string acak yang kuat.
   - Atur kredensial S3 jika Anda menggunakan penyimpanan eksternal.

3. **Jalankan Aplikasi:**
   Jalankan server backend:
   ```bash
   go run cmd/server/main.go
   ```
   Server Gin akan aktif dan mendengarkan permintaan pada port yang dikonfigurasi (default: `http://localhost:8080`).

---

## 3. Penjelasan Struktur Direktori

Proyek ini terbagi menjadi beberapa direktori utama yang memiliki tanggung jawab terpisah:

```text
Lasvok-Backend/
├── cmd/
│   └── server/
│       └── main.go         # Entry point aplikasi
├── database/
│   └── database.go         # Inisialisasi database GORM & auto-migrations
├── internal/               # Logika internal aplikasi (tidak diekspos ke publik)
│   ├── config/             # Membaca konfigurasi dari environment variables
│   ├── handlers/           # HTTP handler / controllers untuk memproses request
│   ├── jobs/               # Background task queue & worker pool (Asynq)
│   ├── middleware/         # Middleware kustom (JWT & RBAC guard)
│   ├── models/             # Representasi skema database / GORM models
│   └── routes/             # Pendaftaran rute dan routing group
├── pkg/                    # Pustaka utilitas (dapat digunakan kembali di proyek lain)
│   ├── hash/               # Enkripsi & verifikasi password menggunakan Bcrypt
│   ├── redis/              # Inisialisasi koneksi klien Redis
│   └── storage/            # Utilitas interaksi S3 Object Storage (upload/presigned URL)
├── .env.example            # Templat konfigurasi environment
├── .gitignore              # Daftar file yang diabaikan oleh Git
├── go.mod                  # Berkas definisi modul Go
└── go.sum                  # Kunci checksum dependensi Go
```

### Penjelasan Detail Tiap Folder:

### 1. `cmd/`
* Berisi *entry point* utama aplikasi.
* Di dalam `cmd/server/main.go`, aplikasi memuat konfigurasi, menghubungkan database, klien Redis, server Asynq worker, mengonfigurasi middleware global (logger & recover), memetakan rute, dan menyalakan server web Gin.

### 2. `database/`
* Mengelola koneksi database PostgreSQL melalui GORM.
* Berkas `database.go` otomatis menjalankan skema migrasi tabel (`AutoMigrate`) untuk seluruh model entity ketika server pertama kali dijalankan.

### 3. `internal/`
Direktori ini berisi kode logika bisnis utama yang bersifat privat dan tidak boleh diimpor oleh modul Go eksternal di luar proyek ini.
* **`config/`**: Membaca file `.env` menggunakan pustaka `godotenv` dan memetakan nilai-nilainya ke dalam struktur konfigurasi Go (`config.go`).
* **`handlers/`**: Controller yang menangani request dan mengembalikan response JSON kepada klien.
  - `auth_handler.go`: Endpoint registrasi dan login.
  - `user_handler.go`: Manajemen pengguna (profil, ganti kata sandi, dll).
  - `task_handler.go`: Pembuatan dan pengambilan tugas ospek.
  - `submission_handler.go`: Pengunggahan dan penilaian tugas yang dikirim oleh peserta.
  - `announcement_handler.go`: Manajemen pengumuman informasi ospek.
* **`jobs/`**: Menangani antrean tugas latar belakang menggunakan Asynq (berbasis Redis). Digunakan untuk menjalankan proses asinkron yang berat di luar thread HTTP request utama.
* **`middleware/`**:
  - `jwt.go`: Memvalidasi keberadaan dan validitas JWT token di header Authorization.
  - `rbac.go`: Membatasi hak akses endpoint berdasarkan peran pengguna (Role-Based Access Control) seperti Admin, Panitia, atau Peserta.
* **`models/`**: Pendefinisian skema basis data 3NF.
  - `role.go`, `group.go`, `user.go`, `task.go`, `submission.go`, `announcement.go`.
* **`routes/`**: Berkas `routes.go` mendaftarkan seluruh endpoint API dan mengelompokkannya (grouping) berdasarkan fitur, serta menerapkan middleware JWT/RBAC yang sesuai.

### 4. `pkg/`
Berisi utilitas pendukung (helper packages) yang tidak memiliki ketergantungan dengan domain internal aplikasi, sehingga dapat digunakan kembali oleh proyek lain jika diperlukan.
* **`hash/`**: Menyediakan fungsi `HashPassword` dan `VerifyPassword` berbasis bcrypt untuk manajemen keamanan kredensial.
* **`redis/`**: Menginisialisasi koneksi tunggal (client connection) ke database Redis.
* **`storage/`**: Mengelola unggahan berkas atau pembuatan *pre-signed URL* ke Amazon S3 atau penyimpanan awan kompatibel lainnya.
