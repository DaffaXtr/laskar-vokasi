# Product Requirements Document (PRD)
## SIMO – Sistem Manajemen Ospek Fakultas "Laskar Vokasi"
### Full-Stack Web Application (Headless/Decoupled)

**Versi:** 1.1.0
**Berdasarkan:** SRS Website Ospek v1.1.0 (30 Juni 2026) & SPS Gantt Chart Logbook SIMO
**Status:** Active Development
**Tech Stack:** Next.js (React) + GSAP/Three.js (Frontend) · Go (Fiber/Gin) + Redis (Backend) · PostgreSQL + Object Storage S3-Compatible (Data)
**Deadline Proyek:** 22 Juli 2026 (Total Durasi: 23 Hari Kalender)

---

## 1. Overview

SIMO (Sistem Manajemen Ospek Fakultas) adalah aplikasi web yang digunakan untuk distribusi informasi, pengelolaan penugasan, pengumpulan tugas, dan pemantauan aktivitas mahasiswa baru selama masa Ospek Fakultas oleh Laskar Vokasi. Berbeda dari proyek frontend-only, SIMO dibangun dengan arsitektur **headless/decoupled**: frontend (Next.js) terpisah penuh dari backend (RESTful API), terhubung dengan database terpusat (PostgreSQL) dan penyimpanan file terdistribusi (Object Storage S3-Compatible).

Tujuan utama sistem adalah menyediakan platform terpusat yang skalabel (mampu menangani burst traffic >2500 pengguna bersamaan saat mendekati tenggat tugas), aman (RBAC multi-tier), dan nyaman digunakan oleh empat tipe pengguna: Mahasiswa, Admin, Siber, dan PK (Pendamping Kelompok).

---

## 2. Goals & Non-Goals

### Goals
- Menyediakan alur onboarding wajib bagi mahasiswa baru: login pertama → ubah password wajib → lengkapi profil → dashboard.
- Menyediakan sistem manajemen penugasan end-to-end: pembuatan tugas oleh Admin, pengumpulan oleh Mahasiswa, validasi/penilaian oleh Siber, dan pemantauan progres oleh PK.
- Mendukung bulk import data mahasiswa & panitia (Excel/CSV) dengan auto-generate password.
- Menyediakan dashboard statistik real-time bagi Admin (total mahasiswa, status pengumpulan tugas, jumlah tugas aktif).
- Sistem pengumuman terpusat yang dapat dibuat Admin dan dilihat semua peran.
- Keamanan berlapis: JWT dengan expiry, RBAC ketat per endpoint, proteksi SQL Injection via ORM, validasi file upload.
- Skalabilitas tinggi menggunakan Redis (caching & queue) untuk menangani lonjakan trafik saat deadline tugas.
- UI responsif dan animatif (GSAP/WebGL) dengan degradasi performa elegan pada perangkat low-end serta dukungan `prefers-reduced-motion`.

### Non-Goals
- Payment gateway (tidak ada transaksi finansial dalam sistem).
- Native mobile app (hanya web responsif).
- Integrasi pihak ketiga di luar Object Storage S3-Compatible, Cloudflare CDN, dan layanan yang disebut eksplisit dalam SRS.
- SEO optimization tingkat lanjut (tidak menjadi fokus, meski SSG digunakan untuk performa).
- Fitur sosial/komunikasi real-time (chat, notifikasi push) di luar sistem pengumuman.

---

## 3. Aktor & Hak Akses (Role-Based Access Control)

| Tipe User | Deskripsi | Referensi SRS |
|---|---|---|
| **Admin** (BPI & Acara) | Pengelola data sistem utama dan pemantau statistik keseluruhan | 2.2, 1.2.2 |
| **Siber** | Panitia yang mengoreksi, memvalidasi, dan memberi nilai tugas | 2.2, 1.2.3 |
| **PK** (Pendamping Kelompok) | Panitia pendamping yang memantau progres tugas kelompok mahasiswa | 2.2, 1.2.4 |
| **Mhs** (Mahasiswa) | Mahasiswa baru yang menerima informasi dan mengumpulkan tugas | 2.2, 1.2.1 |

RBAC diterapkan ketat pada level endpoint API — setiap peran memiliki batasan endpoint yang spesifik (lihat 4.5 Security).

---

## 4. Screens / Pages Scope

Berdasarkan SRS Bagian 5 (UI/UX Screen):

| # | Screen | Aktor | Prioritas |
|---|---|---|---|
| 1 | Landing Page (Informasi Umum & Animasi Utama) | Publik | Must Have |
| 2 | Login Screen | Semua | Must Have |
| 3 | Ubah Password Wajib (Force Reset) | Mhs | Must Have |
| 4 | Lengkapi Profil Wajib (Onboarding) | Mhs | Must Have |
| 5 | Dashboard Mahasiswa (Timeline & Pengumuman) | Mhs | Must Have |
| 6 | List Tugas Screen | Mhs | Must Have |
| 7 | Detail Tugas & Upload Form Screen | Mhs | Must Have |
| 8 | Dashboard Admin (Statistik & Overview Pengumpulan) | Admin | Must Have |
| 9 | Kelola Pengguna Screen (incl. Bulk Import) | Admin | Must Have |
| 10 | Kelola Tugas Screen | Admin | Must Have |
| 11 | Penilaian & Validasi Screen | Siber | Must Have |
| 12 | Pemantauan Progres Kelompok Screen | PK | Must Have |
| 13 | Setting / Profile Screen | Semua | Should Have |

---

## 5. Functional Requirements

### 5.1 Autentikasi & User Management

**FR-001 — Login**
- Aktor: Semua tipe pengguna (Admin, Siber, PK, Mhs).
- Pengguna login menggunakan NIM dan password.
- Flow tambahan (khusus Mhs): setelah login sukses, sistem mengecek flag `is_first_login`.
  - Jika `true` → navigasi dikunci, mahasiswa diarahkan paksa ke halaman **Ubah Password Wajib**.
  - Setelah password diubah, sistem mengecek `is_profile_complete`. Jika belum lengkap → diarahkan ke **Lengkapi Profil**.
  - Jika keduanya sudah terpenuhi → akses penuh ke Dashboard.

**FR-002 — Ubah Password Wajib (Force Reset)**
- Aktor: Mhs.
- Flow: mahasiswa memasukkan password baru + konfirmasi → sistem menyimpan & set `is_first_login = false` → redirect ke Dashboard (atau ke Lengkapi Profil jika belum lengkap).

**FR-003 — Lengkapi Profil Wajib (Onboarding)**
- Aktor: Mhs.
- Flow: form menampilkan field read-only (NIM, Nama) yang sudah terisi dari data import, mahasiswa mengisi field wajib yang kosong (No. WhatsApp, Pas Foto, dll) → simpan → status profil diperbarui → redirect Dashboard.

**FR-004 — Logout**
- Aktor: Semua tipe pengguna.

**FR-005 — Import & Kelola Pengguna**
- Aktor: Admin.
- Admin dapat CRUD semua akun (Mhs, Siber, PK).
- Bulk import data mahasiswa via Excel/CSV → sistem auto-generate password acak/berpola per mahasiswa.
- Admin dapat mengekspor/mengunduh rekap kredensial untuk didistribusikan sebagai lembar SPS.

**BR-001 — Authentication Service**
- Fungsi: Login, Logout, Manajemen Sesi, Validasi Token JWT, Enkripsi Password, Pengecekan flag `is_first_login`, Generator Password Otomatis.

### 5.2 Manajemen Tugas & Pengumpulan (Submissions)

**FR-006 — Akses Tugas (Mahasiswa)**
- Aktor: Mhs.
- Flow: lihat daftar tugas aktif → lihat detail tugas + lampiran brief (PDF/Gambar/Link) → unggah file tugas (langsung ke Object Storage via pre-signed URL) → submit tugas → lihat status (Pending/Selesai/Revisi) & nilai.

**FR-007 — Penilaian Tugas (Siber)**
- Aktor: Siber.
- Flow: lihat daftar mahasiswa sudah/belum mengumpulkan → unduh/lihat file tugas → beri validasi (Approve/Reject) + input nilai/koreksi.

**FR-008 — Pengelolaan Tugas (Admin)**
- Aktor: Admin.
- Flow: buat tugas baru (Judul, Deskripsi, Deadline) → tambahkan attachment/brief multi-file.

**FR-009 — Pemantauan Kelompok (PK)**
- Aktor: PK.
- Melihat status pengumpulan tugas khusus mahasiswa dalam kelompok yang didampingi.

**BR-002 — Task & Submission Service**
- CRUD Tasks & Attachments (akses Admin).
- Generate Pre-signed URL S3 untuk unggahan tugas.
- Submit transaksi tugas (disimpan via antrean/Redis Queue).
- Update status & grade (akses Siber).
- Get List Submission dengan optimasi indexing PostgreSQL, filter berdasarkan Kelompok/PK.

### 5.3 Informasi & Pengumuman

**FR-010 — Pengumuman**
- Aktor: Admin (membuat), Mhs/Siber/PK (melihat).
- Pengumuman tampil di dashboard utama masing-masing peran.

**BR-003 — Announcement Service**
- CRUD pengumuman, Set & Get data dari cache (Redis) untuk performa.

### 5.4 Dashboard & Statistik

**FR-011 — Dashboard Admin**
- Aktor: Admin.
- Menampilkan real-time: total mahasiswa terdaftar, total mahasiswa sudah/belum mengumpulkan penugasan, jumlah tugas aktif.

**BR-004 — Dashboard Service**
- Menghasilkan agregasi data jumlah mahasiswa & status tugas dengan query yang dioptimasi agar tidak membebani database.

---

## 6. Non-Functional Requirements

| Kategori | Requirement |
|---|---|
| **Performance** | Redis caching untuk data publik (jadwal, pengumuman, statistik admin); background jobs/queue untuk proses submit tugas; mampu menangani burst 1000–2500 koneksi konkuren saat deadline tugas |
| **Usability** | UI responsif (Smartphone, Tablet, Desktop); animasi visual interaktif standar WebGL/GSAP dengan degradasi performa elegan di perangkat low-end; komponen reusable & konsisten antar halaman |
| **Compatibility** | Chrome, Safari, Mozilla Firefox, Microsoft Edge (versi modern) |
| **Maintainability** | Arsitektur Decoupled/Headless (frontend-backend terpisah); normalisasi database hingga 3NF |
| **Security** | JWT dengan expiry time; RBAC ketat (Mhs/Admin/Siber/PK) dengan batasan endpoint spesifik per peran; proteksi SQL Injection via ORM/Query Builder; validasi ekstensi & limit ukuran file di sisi Object Storage dan Frontend |

---

## 7. Arsitektur Sistem

### 7.1 Frontend
- **Framework:** Next.js (React)
- **Rendering:** Static Site Generation (SSG) & Client-Side Rendering (CSR)
- **Animasi UI:** GSAP / Three.js (referensi visual dinamis, WebGL)
- **Delivery:** Content Delivery Network (CDN) Cloudflare

### 7.2 Backend
- **Framework:** Go (Fiber atau Gin)
- **ORM:** GORM (mapping ke PostgreSQL, mencegah SQL Injection)
- **Queueing/Caching:** Redis — untuk antrean tugas (submit, generate password) dan caching data (jadwal, pengumuman, statistik). Worker queue menggunakan Asynq atau goroutine worker pool + Redis sebagai broker
- **Auth:** JWT (golang-jwt) dengan middleware RBAC per-role

### 7.3 Database & Storage
- **Database:** PostgreSQL, dinormalisasi hingga 3NF
- **File Storage:** Object Storage S3-Compatible (DigitalOcean Spaces / AWS S3 / R2), akses via Pre-signed URL

### 7.4 Alur Data Kritis
- **Upload Tugas:** Frontend meminta pre-signed URL dari Backend → upload langsung dari klien ke Object Storage → Backend mencatat metadata submission via Redis Queue.
- **Bulk Import Mahasiswa:** Admin upload Excel/CSV → Backend memproses → auto-generate password per akun → simpan ke PostgreSQL → Admin dapat ekspor rekap kredensial (dokumen SPS).

---

## 8. Milestones & Timeline (Fokus Tim Web)

> Sumber: SPS Gantt Chart & Logbook Monitoring — Proyek SIMO. Deadline: **22 Juli 2026**. Total durasi: **23 hari kalender**. Baseline tanggal mulai: **30 Juni 2026**.
> Baris berikut hanya mencakup tugas dengan PIC **Tim Web** (FE/BE/Fullstack); tugas dengan PIC "Pihak Kedua" (penyerahan aset, data, surat domain) tidak ditampilkan karena di luar tanggung jawab Tim Web, namun menjadi prasyarat/dependency.

### Fase 1 – Inisiasi & Pengumpulan Kebutuhan (30 Jun – 2 Jul, 3 Hari)

**WBS 1.4 – Setup Infrastruktur Awal (Repositori & Cloud)** · PIC: Tim Web · 1–2 Jul 2026 (2 Hari) · Status: Completed

- [x] Buat repository Git (monorepo) di GitHub/GitLab, dengan struktur folder `apps/web` (frontend) dan `apps/api` (backend Go)
- [x] Setup branching strategy (`main`, `develop`, `feature/*`) dan proteksi branch `main`
- [x] Buat file `.gitignore`, `README.md`, dan template `.env.example` untuk FE & BE
- [x] Provisioning server/cloud sementara (VPS atau cloud provider) untuk keperluan development & staging, sebagai antisipasi jika server fakultas (WBS 1.3) belum tersedia
- [x] Setup akun & bucket Object Storage S3-Compatible (DigitalOcean Spaces/AWS S3/R2) untuk keperluan upload file tugas & pas foto
- [x] Install & konfigurasi Docker/Docker Compose untuk local development (PostgreSQL, Redis, service Go) agar environment semua anggota tim seragam
- [x] Setup CI dasar (GitHub Actions/GitLab CI) untuk lint & build check otomatis setiap push
- [x] Buat dokumen konvensi kode (naming, commit message, folder convention) agar tim FE & BE selaras

**Deliverable:** Repository siap dipakai tim, environment lokal (Docker) berjalan, akses cloud/Object Storage sudah aktif.

**Dependency:** Menunggu aset desain, data Excel mahasiswa/panitia, dan surat domain dari Pihak Kedua (WBS 1.1–1.3), wajib dipenuhi selambat-lambatnya 2 Juli 2026. Jika terlambat, Tim Web tetap lanjut menggunakan data/placeholder dummy agar development tidak terhambat (lihat Bagian 9 – Manajemen Risiko).

---

### Fase 2 – Frontend & UI/UX Slicing (3 – 8 Jul, 6 Hari)

**WBS 2.1 – Implementasi Layout Landing Page & WebGL/GSAP** · PIC: Tim Web (FE) · 3–6 Jul 2026 (4 Hari)

- [ ] Init project Next.js + TypeScript di `apps/web`
- [ ] Setup TailwindCSS dengan custom config berbasis design token (warna, spacing, tipografi) dari aset Pihak Kedua
- [ ] Import & konfigurasi font sesuai brand acara (via `next/font` atau self-hosted `.ttf`/`.otf`)
- [ ] Install GSAP + ScrollTrigger, serta Three.js untuk elemen WebGL pada landing page
- [ ] Bangun struktur folder frontend (`components/ui`, `components/layout`, `components/sections`, `animations/`, `hooks/`, `lib/api/`)
- [ ] Implementasi Navbar & Footer dasar (komponen layout reusable)
- [ ] Slicing section Landing Page: Hero (dengan animasi WebGL/GSAP), Timeline Acara, Info Umum Ospek, sesuai storyline dari Pihak Kedua
- [ ] Implementasi scroll-triggered animation pada Landing Page + fallback ringan (matikan animasi berat) untuk perangkat low-end dan pengguna `prefers-reduced-motion`
- [ ] Pasang dummy/mock data JSON sementara jika aset final dari Pihak Kedua belum lengkap

**WBS 2.2 – Slicing Halaman Auth & Ubah Password Wajib** · PIC: Tim Web (FE) · 5–6 Jul 2026 (2 Hari)

- [ ] Slicing halaman Login (form NIM + password, validasi input dasar)
- [ ] Slicing halaman Ubah Password Wajib (force reset): form password baru + konfirmasi, indikator kekuatan password
- [ ] Slicing halaman Lengkapi Profil Wajib: field read-only (NIM, Nama) + field wajib diisi (No. WhatsApp, upload pas foto, dll)
- [ ] Implementasi state/flow guard di frontend untuk redirect otomatis sesuai kondisi `is_first_login` dan `is_profile_complete` (nanti dihubungkan ke API asli di Fase 3.5)
- [ ] Buat komponen form reusable (Input, Select, FileUpload, Button variants) sesuai design system

**WBS 2.3 – Slicing Dashboard (Admin, Siber, PK, Mahasiswa)** · PIC: Tim Web (FE) · 6–8 Jul 2026 (3 Hari)

- [ ] Slicing Dashboard Mahasiswa: timeline kegiatan, daftar pengumuman, ringkasan status tugas
- [ ] Slicing List Tugas & Detail Tugas + Upload Form (Mahasiswa)
- [ ] Slicing Dashboard Admin: kartu statistik (total mahasiswa, sudah/belum kumpul tugas, jumlah tugas aktif), grafik ringkas
- [ ] Slicing halaman Kelola Pengguna (Admin): tabel data pengguna + tombol/modal Bulk Import Excel
- [ ] Slicing halaman Kelola Tugas (Admin): form buat/edit tugas + multi-file attachment
- [ ] Slicing halaman Penilaian & Validasi (Siber): tabel submission + aksi Approve/Reject + input nilai
- [ ] Slicing halaman Pemantauan Progres Kelompok (PK): daftar anggota kelompok + status progres tugas
- [ ] Slicing halaman Setting/Profile (semua role)
- [ ] Setup routing Next.js untuk seluruh halaman di atas dengan proteksi role sementara (guard dummy, belum terhubung API asli)

**Deliverable:** Seluruh halaman utama ter-slicing sesuai desain dan responsif, siap diintegrasikan dengan API pada Fase 3.5.

---

### Fase 3 – Backend & Integrasi API (3 – 15 Jul, 13 Hari)

**WBS 3.1 – Setup Database (PostgreSQL) & Redis** · PIC: Tim Web (BE) · 3–4 Jul 2026 (2 Hari) · Status: Completed

- [x] Init project Go (module `apps/api`), pilih framework web (Fiber atau Gin)
- [x] Setup koneksi PostgreSQL menggunakan GORM
- [x] Rancang skema database ternormalisasi 3NF: tabel `users`, `roles`, `groups`, `tasks`, `attachments`, `submissions`, `announcements`
- [x] Buat migration & seeder awal (role default: Admin, Siber, PK, Mhs)
- [x] Setup koneksi Redis untuk keperluan cache & queue
- [x] Setup struktur folder backend (`Http/handlers`, `models`, `services`, `jobs`, `middleware`, `routes`)
- [x] Konfigurasi environment variable (`.env`) untuk DB, Redis, JWT secret, S3 credentials

**WBS 3.2 – API Auth, Role Management & Generate Password** · PIC: Tim Web (BE) · 5–7 Jul 2026 (3 Hari)

- [ ] Implementasi endpoint Login (NIM + password) dengan JWT (golang-jwt) + expiry time
- [ ] Implementasi middleware RBAC per-role (Admin/Siber/PK/Mhs) untuk membatasi akses endpoint
- [ ] Implementasi endpoint Logout & manajemen sesi (blacklist token/refresh token)
- [ ] Implementasi endpoint Ubah Password Wajib + update flag `is_first_login`
- [ ] Implementasi endpoint Lengkapi Profil + update flag `is_profile_complete`
- [ ] Implementasi endpoint CRUD User (Admin): tambah/ubah/hapus akun Mhs, Siber, PK
- [ ] Implementasi fitur Bulk Import mahasiswa (upload Excel/CSV) dengan auto-generate password acak per akun (hash sebelum simpan ke DB)
- [ ] Implementasi endpoint ekspor rekap kredensial (dokumen SPS) untuk Admin
- [ ] Enkripsi password menggunakan bcrypt/argon2, pastikan tidak ada plain text tersimpan di database

**WBS 3.3 – Modul Upload (S3) & Manajemen Tugas** · PIC: Tim Web (BE) · 8–11 Jul 2026 (4 Hari)

- [ ] Implementasi endpoint generate Pre-signed URL untuk upload file ke Object Storage S3-Compatible
- [ ] Implementasi validasi ekstensi & ukuran file di sisi backend (lapisan kedua setelah validasi frontend)
- [ ] Implementasi endpoint CRUD Tugas (Admin): buat/ubah/hapus tugas beserta multi-attachment brief
- [ ] Implementasi endpoint submit tugas (Mahasiswa), disimpan sebagai job ke Redis Queue (Asynq/worker pool) agar tidak membebani request-response cycle
- [ ] Implementasi endpoint daftar & detail tugas untuk Mahasiswa (dengan status Pending/Selesai/Revisi)
- [ ] Implementasi endpoint Penilaian & Validasi (Siber): approve/reject + input nilai/koreksi
- [ ] Implementasi endpoint Pemantauan Kelompok (PK): filter submission berdasarkan kelompok yang didampingi
- [ ] Buat worker/consumer untuk memproses antrean submit tugas dari Redis

**WBS 3.4 – Modul Import Data Excel & Statistik Dashboard** · PIC: Tim Web (BE) · 10–12 Jul 2026 (3 Hari)

- [ ] Implementasi parser Excel/CSV untuk data mahasiswa & panitia (validasi format, deteksi duplikat NIM)
- [ ] Implementasi endpoint Pengumuman (CRUD untuk Admin, GET untuk semua role) dengan cache Redis (set/get) agar ringan
- [ ] Implementasi endpoint Dashboard Admin: agregasi total mahasiswa, jumlah sudah/belum kumpul tugas, jumlah tugas aktif
- [ ] Optimasi query statistik dengan indexing PostgreSQL yang tepat pada tabel `submissions` dan `users`
- [ ] Pertimbangkan cache hasil agregasi dashboard di Redis dengan TTL singkat agar tidak query berat berulang kali
- [ ] Unit test untuk service-service kritikal (Auth, Task, Dashboard)

**WBS 3.5 – Integrasi Frontend dan Backend (API Binding)** · PIC: Tim Web (Fullstack) · 12–15 Jul 2026 (4 Hari)

- [ ] Buat API client di frontend (axios/fetch wrapper) + interceptor untuk JWT & refresh token
- [ ] Hubungkan flow Login → cek `is_first_login` → Ubah Password → cek `is_profile_complete` → Lengkapi Profil → Dashboard dengan endpoint asli
- [ ] Hubungkan semua halaman dashboard (Admin/Siber/PK/Mhs) ke endpoint API sesuai role masing-masing
- [ ] Hubungkan form Upload Tugas ke flow pre-signed URL (request URL dari backend → upload langsung ke S3 dari browser)
- [ ] Hubungkan halaman Kelola Pengguna (Bulk Import) & Kelola Tugas ke endpoint Admin
- [ ] Hubungkan halaman Penilaian & Validasi (Siber) dan Pemantauan Kelompok (PK) ke endpoint masing-masing
- [ ] Ganti seluruh dummy data JSON di frontend dengan data real dari API
- [ ] Terapkan error handling & loading state (skeleton) di semua halaman yang memanggil API
- [ ] Uji manual end-to-end seluruh alur utama (login → tugas → penilaian → dashboard)

**Deliverable:** Seluruh modul backend berjalan dan terhubung penuh dengan frontend (API binding selesai), aplikasi bisa dipakai end-to-end di environment development.

---

### Fase 4 – Testing & Stabilisasi (15 – 19 Jul, 5 Hari)

**WBS 4.1 – Internal Quality Assurance (QA) & Bug Fixing** · PIC: Tim Web · 15–17 Jul 2026 (3 Hari)

- [ ] Buat test case fungsional untuk seluruh FR-001 s/d FR-011 (checklist manual per role)
- [ ] QA lintas browser (Chrome, Safari, Firefox, Edge) sesuai kebutuhan Compatibility
- [ ] QA responsif di Smartphone, Tablet, Desktop
- [ ] Cek konsistensi RBAC: pastikan tiap role tidak bisa mengakses endpoint/halaman di luar haknya
- [ ] Cek validasi form (frontend & backend) untuk semua input wajib
- [ ] Perbaiki bug yang ditemukan dan lakukan regresi ulang pada fitur terkait

**WBS 4.2 – Import Real Data (Excel) ke Database Staging** · PIC: Tim Web · 16–17 Jul 2026 (2 Hari)

- [ ] Terima data final mahasiswa & panitia dari Pihak Kedua (jika belum diterima di Fase 1)
- [ ] Jalankan proses Bulk Import ke environment staging menggunakan data asli
- [ ] Validasi hasil import: jumlah data sesuai, password ter-generate untuk semua akun, tidak ada duplikat NIM
- [ ] Ekspor & cek ulang rekap kredensial (dokumen SPS) hasil import staging

**WBS 4.3 – Stress Testing (Simulasi >2000 User & Antrean)** · PIC: Tim Web · 17–18 Jul 2026 (2 Hari)

- [ ] Setup tools load testing (misalnya k6 atau Locust)
- [ ] Simulasikan burst traffic 1000–2500 user konkuren pada endpoint kritikal (login, submit tugas, dashboard)
- [ ] Uji ketahanan Redis Queue saat banyak submission masuk bersamaan menjelang deadline tugas
- [ ] Monitor response time, error rate, dan resource usage (CPU/Memory) server selama stress test
- [ ] Tuning konfigurasi (connection pool, worker count, cache TTL) berdasarkan hasil stress test

**WBS 4.4 – User Acceptance Testing (UAT) bersama Panitia** · PIC: Pihak Kedua & Web · 18–19 Jul 2026 (2 Hari)

- [ ] Siapkan skenario UAT untuk masing-masing role (Admin, Siber, PK, Mhs)
- [ ] Damping panitia (Pihak Kedua) mencoba seluruh alur di environment staging
- [ ] Kumpulkan feedback & temuan bug dari UAT
- [ ] Perbaikan cepat (quick fix) atas temuan kritikal sebelum deployment produksi

**Deliverable:** Sistem lolos QA internal, stress test >2000 user, dan UAT bersama panitia — siap untuk deployment produksi.

---

### Fase 5 – Deployment & Serah Terima (20 – 22 Jul, 3 Hari)

**WBS 5.1 – Final Deployment ke Server Produksi (Fakultas)** · PIC: Tim Web · 20 Jul 2026 (1 Hari)

- [ ] Siapkan environment produksi (server fakultas, atau cloud fallback sesuai Bagian 9 – Manajemen Risiko)
- [ ] Build production untuk frontend (Next.js) dan backend (Go binary)
- [ ] Deploy backend + database PostgreSQL + Redis ke server produksi
- [ ] Deploy frontend (Next.js) dan hubungkan ke CDN Cloudflare
- [ ] Setup environment variable produksi (secret, credential S3, JWT secret berbeda dari staging)
- [ ] Migrasi/verifikasi data dari staging ke produksi

**WBS 5.2 – Konfigurasi DNS Domain & Proteksi Cloudflare** · PIC: Tim Web · 20–21 Jul 2026 (2 Hari)

- [ ] Arahkan domain resmi fakultas ke server produksi (setelah surat domain WBS 1.3 disetujui)
- [ ] Setup SSL/TLS (HTTPS) untuk domain
- [ ] Konfigurasi Cloudflare (proxy, caching rule, proteksi dasar seperti rate limiting/WAF) untuk menahan lonjakan trafik
- [ ] Uji akses domain dari luar jaringan kampus

**WBS 5.3 – Ekspor Data Password Mahasiswa (Dokumen SPS)** · PIC: Tim Web · 21 Jul 2026 (1 Hari)

- [ ] Jalankan ekspor final rekap kredensial mahasiswa (NIM + password awal) dari database produksi
- [ ] Format dokumen sesuai kebutuhan distribusi SPS ke panitia/mahasiswa
- [ ] Pastikan file rekap didistribusikan lewat kanal aman dan dihapus dari penyimpanan sementara setelah didistribusikan

**WBS 5.4 – Serah Terima Sistem & Briefing Admin/Siber** · PIC: Tim Web · 21–22 Jul 2026 (2 Hari)

- [ ] Siapkan dokumentasi teknis singkat (cara login Admin, cara kelola tugas, cara import data, cara lihat statistik)
- [ ] Briefing langsung ke Admin & Siber cara pakai fitur inti sistem
- [ ] Serah terima akses (kredensial Admin, akses server bila relevan) ke pihak fakultas/panitia
- [ ] Siapkan kontak/kanal support singkat untuk kendala di hari-H acara

**WBS 5.5 – GO-LIVE / PROJECT LAUNCH** · PIC: Semua Pihak · 22 Jul 2026 · MILESTONE

- [ ] Sistem resmi live dan digunakan mahasiswa baru & panitia
- [ ] Tim Web siaga (standby) memantau sistem selama hari-hari awal penggunaan intensif

**Deliverable:** Sistem live di server produksi fakultas, kredensial mahasiswa terdistribusi, panitia ter-briefing.

---

## 9. Manajemen Risiko

- **Keterlambatan Aset (WBS 1.1–1.3):** Jika Pihak Kedua terlambat menyerahkan aset desain/data/surat melewati 2 Juli 2026, Tim Web menggunakan placeholder untuk development; aset final menyusul setelah Fase Testing.
- **Kendala Server Fakultas (WBS 1.3):** Jika birokrasi domain/server fakultas berlangsung >1 minggu, Tim Web melakukan deploy sementara ke server cloud sendiri agar UAT (Fase 4) tidak terhambat.

### Prasyarat Proyek (wajib dipenuhi Pihak Kedua selambat-lambatnya 2 Juli 2026)
1. Deskripsi Tema atau Story line.
2. Layout landing page, Color palette, Tipografi (`.ttf` / `.otf`).
3. Design Assets (format `.webp`).
4. Timeline Acara.
5. Data Mahasiswa & Panitia (BPI, ACARA, PK, SIBER) dalam format Excel.
6. Surat Pengajuan Domain ke Kemahasiswaan.

---

## 10. Folder Structure (Usulan — Monorepo Headless)

```
simo/
├── apps/
│   ├── web/                          # Frontend Next.js
│   │   ├── public/
│   │   │   └── assets/
│   │   │       ├── images/
│   │   │       └── fonts/
│   │   ├── src/
│   │   │   ├── animations/           # Modul GSAP / Three.js
│   │   │   ├── components/
│   │   │   │   ├── ui/               # Atomic: Button, Badge, Card, Input
│   │   │   │   ├── layout/           # Navbar, Sidebar, Footer, Layout
│   │   │   │   └── sections/         # Hero, Timeline, TaskList, dsb.
│   │   │   ├── hooks/                # useAuth, useUpload, useScrollAnimation
│   │   │   ├── lib/
│   │   │   │   ├── api/              # API client (fetch/axios) + service per modul
│   │   │   │   └── auth/             # JWT handling, RBAC guard, first-login guard
│   │   │   ├── pages/ (atau app/)    # Route-level: login, dashboard/[role], tasks, admin
│   │   │   ├── store/                # State management (auth, task, ui)
│   │   │   └── styles/
│   │   └── next.config.js
│   └── api/                          # Backend Go (Fiber/Gin)
│       ├── cmd/
│       │   └── server/main.go        # Entry point aplikasi
│       ├── internal/
│       │   ├── handlers/             # AuthHandler, TaskHandler, UserHandler, dsb.
│       │   ├── models/               # User, Task, Submission, Announcement, Group (GORM)
│       │   ├── services/             # AuthService, TaskService, DashboardService, AnnouncementService
│       │   ├── jobs/                 # Redis Queue (Asynq): SubmitTaskJob, GeneratePasswordJob
│       │   ├── middleware/           # RBAC middleware, JWT middleware
│       │   └── routes/               # Registrasi endpoint RESTful per-role
│       ├── database/
│       │   └── migrations/           # Skema PostgreSQL (3NF)
│       ├── pkg/
│       │   └── storage/              # Wrapper Object Storage S3-Compatible (pre-signed URL)
│       └── go.mod
├── packages/
│   └── shared-types/                 # Tipe data bersama FE-BE (kontrak API)
├── 01_PRD.md
├── SRS_Website_Ospek.pdf
└── SPS_Gantt_Logbook_SIMO.xlsx
```

---

## 11. Dependencies (Usulan)

```json
{
  "frontend": {
    "dependencies": {
      "next": "^14.x",
      "react": "^18.x",
      "react-dom": "^18.x",
      "gsap": "^3.12.x",
      "three": "^0.16x",
      "zustand": "^4.x",
      "react-hook-form": "^7.x",
      "axios": "^1.x",
      "jwt-decode": "^4.x",
      "clsx": "^2.x"
    },
    "devDependencies": {
      "typescript": "^5.x",
      "tailwindcss": "^3.x",
      "autoprefixer": "^10.x",
      "postcss": "^8.x"
    }
  },
  "backend_go": {
    "module": "go 1.22+",
    "dependencies": {
      "github.com/gofiber/fiber/v2": "^2.x",
      "gorm.io/gorm": "^1.25.x",
      "gorm.io/driver/postgres": "^1.5.x",
      "github.com/golang-jwt/jwt/v5": "^5.x",
      "github.com/redis/go-redis/v9": "^9.x",
      "github.com/hibiken/asynq": "^0.24.x",
      "github.com/aws/aws-sdk-go-v2": "^1.x",
      "github.com/xuri/excelize/v2": "^2.x",
      "golang.org/x/crypto": "^0.x"
    }
  }
}
```

---

## 12. Rules untuk AI Vibecoding

1. **Jangan hardcode role/permission** — semua pengecekan akses harus melalui RBAC middleware/guard terpusat, bukan kondisi `if` tersebar di komponen.
2. **Jangan bypass alur onboarding wajib** — urutan `is_first_login` → ubah password → `is_profile_complete` → dashboard harus selalu dicek di setiap request/route Mhs, tidak boleh di-skip dari sisi frontend saja.
3. **Semua upload file tugas** wajib melalui pre-signed URL ke Object Storage — jangan pernah proxy file besar lewat backend server secara langsung.
4. **Proses berat (submit tugas, generate password bulk)** wajib masuk Redis Queue/background job — jangan diproses secara sinkron di request-response cycle.
5. **Query statistik dashboard** wajib dioptimasi (index, agregasi terpisah/cache) — jangan melakukan agregasi on-the-fly dari tabel transaksi mentah pada setiap request.
6. **Semua akses database** wajib melalui ORM/Query Builder bawaan framework — tidak ada raw SQL string concatenation (mencegah SQL Injection).
7. **Validasi file upload** (ekstensi & ukuran) wajib diterapkan di dua sisi: Frontend (sebelum upload) dan Object Storage/Backend (sebagai lapisan kedua).
8. **Animasi GSAP/Three.js** harus punya cleanup (`kill()`/`dispose()`) di lifecycle unmount, dan wajib menghormati `prefers-reduced-motion` serta memiliki fallback ringan untuk perangkat low-end.
9. **Endpoint API** mengikuti kontrak RESTful per-role sesuai `packages/shared-types` — perubahan kontrak harus disinkronkan ke frontend & backend bersamaan.
10. **Password mahasiswa hasil generate otomatis** tidak boleh disimpan dalam bentuk plain text di database — hanya hash yang disimpan; rekap plain text hanya ada di file ekspor sekali unduh untuk keperluan distribusi SPS.
