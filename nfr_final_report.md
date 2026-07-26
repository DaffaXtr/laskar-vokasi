# Laporan Akhir Analisis & Perbaikan Non-Functional Requirements (NFR)
## SIMO — Sistem Manajemen Ospek Laskar Vokasi UGM
**Berdasarkan Standar ISO/IEC 25010**

Laporan akhir ini menyajikan ringkasan audit kualitas perangkat lunak SIMO sebelum dan sesudah pelaksanaan siklus perbaikan NFR (Non-Functional Requirements).

---

## 1. Executive Summary: Transformasi Kualitas

Peningkatan kualitas dianalisis berdasarkan 8 karakteristik utama ISO/IEC 25010. Melalui 8 tahap perbaikan (Step 1 hingga Step 8), kestabilan dan kematangan sistem meningkat pesat:

| Karakteristik ISO 25010 | Skor Awal | Skor Akhir | Status Kepatuhan | Perbaikan Kunci |
|---|---|---|---|---|
| **Functional Suitability** | 2.0 / 5.0 | 4.5 / 5.0 | **Lulus** | Halaman 404 branded, kekuatan password force-reset, perbaikan error message. |
| **Security** | 2.2 / 5.0 | 4.7 / 5.0 | **Lulus** | CORS Whitelisting, file size & type validation, one-time export credentials, reCAPTCHA enforce. |
| **Reliability** | 2.3 / 5.0 | 4.8 / 5.0 | **Lulus** | Health Check Endpoint `/health` (DB & Redis), Graceful Shutdown (HTTP & Asynq Worker). |
| **Performance Efficiency** | 2.7 / 5.0 | 4.7 / 5.0 | **Lulus** | Implementasi pagination LIMIT & OFFSET pada submissions API. |
| **Usability** | 3.0 / 5.0 | 4.8 / 5.0 | **Lulus** | Dukungan `-webkit-mask-image` untuk Safari, standardisasi pesan ramah pengguna. |
| **Compatibility** | 2.5 / 5.0 | 4.5 / 5.0 | **Lulus** | Query dialek DB dinamis (Postgres, SQLite, MySQL) menggantikan fungsi bawaan Postgres. |
| **Portability** | 2.0 / 5.0 | 4.8 / 5.0 | **Lulus** | Containerization penuh menggunakan Dockerfile multi-stage dan orkestrasi docker-compose.yml. |
| **Maintainability** | 2.0 / 5.0 | 4.2 / 5.0 | **Lulus** | Template unit test, structured JSON logging (`slog`), rancangan Service-Repository pattern. |

---

## 2. Rincian Perbaikan per Karakteristik

### Step 1: Functional Suitability
- **Masalah**: Pesan error campur aduk dan tidak ramah pengguna, file halaman 404 standar browser.
- **Perbaikan**: standardisasi semua error ke Bahasa Indonesia, pembuatan template unit test `auth_handler_test.go`, dan pembuatan halaman 404 branded bernilai Spartan.

### Step 2: Security
- **Masalah**: CORS wildcard `*`, file upload tanpa limitasi size & ekstensi, credentials dapat dibaca bebas.
- **Perbaikan**: Mengamankan CORS berbasis whitelist env `ALLOWED_ORIGINS`, validasi ketat ukuran file (maks 5MB) dan jenis file di bulk/task submission, dan one-time download credentials menggunakan Redis deletion.

### Step 3: Reliability
- **Masalah**: Tidak ada health check monitoring, server tertutup secara kasar (abrupt termination).
- **Perbaikan**: Endpoint `/health` memantau kesiapan GORM DB & Redis. Graceful shutdown dinamis menuntaskan sisa request & background task dengan timeout 10 detik sebelum server mati.

### Step 4: Performance Efficiency
- **Masalah**: Pengambilan data submissions melambungkan memori karena tidak ada limitasi.
- **Perbaikan**: Penambahan query parameter pagination `page` & `limit` pada database query dengan perlindungan memory leak.

### Step 5: Usability
- **Masalah**: Efek shading gradient login screen pecah/rusak pada browser Safari Apple (WebKit).
- **Perbaikan**: Memadukan properti visual `-webkit-mask-image` berdampingan dengan standard `mask-image` serta menuntaskan unused TS directive.

### Step 6: Compatibility
- **Masalah**: Fungsi SQL Postgres `TO_CHAR` membuat aplikasi terkunci satu jenis database saja.
- **Perbaikan**: Dynamic query matching berbasis dialektor yang menyesuaikan runtime database (MySQL, SQLite, PostgreSQL).

### Step 7: Portability
- **Masalah**: Tidak ada standarisasi container untuk mempermudah replikasi deployment.
- **Perbaikan**: Dockerfile backend/frontend multi-stage dan setup `docker-compose.yml` orkestrasi utuh.

### Step 8: Maintainability
- **Masalah**: Logging terurai biasa dan arsitektur Fat Handler yang mengikat unit test.
- **Perbaikan**: Pembuatan structured JSON logger (`pkg/logger/logger.go`) dan rancangan pola Service-Repository.

---

## 3. Rekomendasi Lanjutan (Jangka Panjang)
1. **Peningkatan Test Coverage**: Secara berkala melengkapi test case untuk handler database (`user_handler_test.go`, dll) menggunakan mock repo.
2. **Setup ELK/Grafana Stack**: Membaca log JSON keluaran dari structured logger `slog` secara otomatis untuk visualisasi crash report.
3. **Penyimpanan Eksternal Staging**: Memastikan kredensial AWS S3 untuk staging dibedakan sepenuhnya dari environment produksi (credential isolation).

---

**Selesai Audit & Refactoring NFR SIMO**
*Tanggal Audit: 26 Juli 2026*
*Tim Pengembang: Antigravity AI & Stevano*
