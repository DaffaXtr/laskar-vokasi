# Dokumentasi Struktur Proyek Frontend SIMO (Laskar Vokasi)

Dokumen ini menjelaskan spesifikasi teknologi, langkah-langkah setup dari awal (`git clone`), serta penjelasan mendalam mengenai struktur direktori untuk frontend aplikasi **SIMO (Sistem Manajemen Ospek Fakultas Laskar Vokasi)**.

---

## 1. Versi & Spesifikasi Teknologi

Aplikasi frontend ini dibangun menggunakan teknologi modern dengan arsitektur decoupled (headless) yang sepenuhnya terpisah dari backend API:

| Pustaka / Framework | Versi | Deskripsi |
|---|---|---|
| **Next.js** | `v16.2.10` | Framework React dengan App Router (Turbopack diaktifkan) |
| **React** | `v19.2.4` | Pustaka antarmuka UI utama |
| **Tailwind CSS** | `v4.x` | Kerangka kerja styling (Konfigurasi CSS-First dengan `@theme`) |
| **GSAP** | `v3.x` | Pustaka animasi interaksi UI berkinerja tinggi |
| **Three.js** | `v0.16x` | Pustaka rendering WebGL untuk efek 3D |
| **Zustand** | `v4.x` | Manajemen state global terdistribusi |
| **Axios** | `v1.x` | HTTP Client untuk komunikasi API |
| **TypeScript** | `v5.x` | Superset JavaScript untuk type-safety |

---

## 2. Cara Setup & Menjalankan Lokal

Ikuti langkah-langkah di bawah ini untuk mengunduh proyek dan menjalankannya di mesin lokal Anda:

### Prasyarat (Prerequisites)
Pastikan komputer Anda sudah terpasang:
- **Node.js** (Versi 18.x atau yang lebih baru LTS)
- **Git**

### Langkah-Langkah:

1.  **Kloning Repositori (Git Clone):**
    Buka terminal Anda (CMD, PowerShell, Git Bash, dll.) dan jalankan perintah berikut untuk mengunduh proyek:
    ```bash
    git clone https://github.com/DaffaXtr/laskar-vokasi-frontend.git
    ```

2.  **Masuk ke Direktori Proyek:**
    Pindah ke folder repositori yang telah diunduh:
    ```bash
    cd laskar-vokasi-frontend
    ```

3.  **Instal Seluruh Dependensi:**
    Pasang semua paket dan modul pihak ketiga menggunakan npm:
    ```bash
    npm install
    ```

4.  **Konfigurasi Environment Variables:**
    Buat berkas baru bernama `.env.local` pada direktori root proyek Anda, lalu arahkan URL endpoint API backend SIMO:
    ```env
    NEXT_PUBLIC_API_URL=http://localhost:8000/api
    ```

5.  **Jalankan Server Development:**
    Mulai server pengembangan lokal dengan fitur hot-reload:
    ```bash
    npm run dev
    ```
    Buka browser Anda dan akses aplikasi di: **[http://localhost:3000](http://localhost:3000)**.

6.  **Membuat Build Produksi (Kompilasi & Optimalisasi):**
    Untuk memeriksa tipe data dan membundel aset untuk kebutuhan hosting/produksi:
    ```bash
    npm run build
    ```

7.  **Jalankan Server Produksi Lokal:**
    Setelah build sukses, jalankan hasil build produksi lokal Anda:
    ```bash
    npm run start
    ```

---

## 3. Penjelasan Struktur Direktori

Proyek ini menerapkan prinsip **Clean Architecture** demi menjaga kebersihan kode, kemudahan pengujian, serta pemisahan tanggung jawab (*separation of concerns*). Berikut adalah peta struktur folder dan berkas proyek:

```
Lasvok-Frontend/
├── .vscode/
│   └── settings.json             # Konfigurasi IDE (mengabaikan warning linter CSS Tailwind v4)
├── public/                       # Aset statis (gambar, ikon, logo)
├── src/
│   ├── proxy.ts                  # Next.js 16 Request Proxy (Onboarding & RBAC interceptor sebelum render)
│   ├── app/                      # Next.js App Router (Halaman & Layout)
│   │   ├── layout.tsx            # Layout Utama (Root) & SEO Metadata
│   │   ├── globals.css           # Styling global (Tailwind v4 Theme, Spacing 8-point & Reduced Motion)
│   │   ├── page.tsx              # Landing Page utama SIMO
│   │   ├── login/                # Halaman Login (NIM & Password)
│   │   ├── auth/                 # Halaman Onboarding
│   │   │   ├── reset-password/   # Ubah Password Wajib (first login)
│   │   │   └── complete-profile/ # Lengkapi Profil (WhatsApp & Upload Foto ke S3)
│   │   ├── dashboard/            # Halaman Panel Utama berbasis Role (RBAC)
│   │   │   ├── layout.tsx        # Kerangka layout Dashboard (Sidebar & Header)
│   │   │   ├── mahasiswa/        # Dashboard Mahasiswa Baru
│   │   │   ├── admin/            # Dashboard Admin BPI
│   │   │   │   ├── users/        # CRUD Akun & Bulk Import Excel
│   │   │   │   └── tasks/        # Kelola Tugas & Attachment
│   │   │   ├── siber/            # Dashboard Siber (Validasi & Penilaian Tugas)
│   │   │   ├── pk/               # Dashboard Pendamping Kelompok (Monitoring Mhs)
│   │   │   └── settings/         # Halaman Pengaturan Profil Akun
│   │   ├── tasks/                # Fitur Penugasan Mahasiswa
│   │   │   ├── page.tsx          # Daftar Tugas Aktif
│   │   │   └── [id]/             # Detail Tugas & Upload Berkas via Pre-signed URL
│   │   └── unauthorized/         # Halaman Error 403 saat akses halaman ditolak
│   ├── animations/               # Animasi GSAP & Three.js
│   │   └── helper.ts             # Helper deteksi reduced-motion & pembersih memori (dispose/kill)
│   ├── components/               # Komponen UI Reusable
│   │   ├── ui/                   # Komponen atomik (Button, Input, Card, Badge)
│   │   ├── layout/               # Komponen struktur halaman (Navbar, Sidebar, Footer)
│   │   └── sections/             # Blok section halaman (Hero, Timeline, dll.)
│   ├── hooks/                    # Kumpulan Custom React Hooks
│   ├── lib/                      # Utilitas & Integrasi Pihak Ketiga
│   │   ├── api/
│   │   │   ├── client.ts         # Axios client kustom (Auto JWT Authorization & refresh token queue)
│   │   │   └── types.ts          # Kontrak tipe data TypeScript (User, Task, Submission, dll.)
│   │   └── auth/
│   │       └── guard.ts          # Evaluator izin rute (Onboarding status & Role RBAC)
│   └── store/                    # Manajemen State Global (Zustand)
│       ├── authStore.ts          # State sesi, login/logout, data profil user
│       ├── taskStore.ts          # State manajemen tugas & pengunggahan direct S3
│       └── uiStore.ts            # State UI global, dark/light theme, dan optimasi performa
├── next.config.ts                # Konfigurasi Next.js 16 (Strict mode, Image remote pattern S3 & Webpack fallbacks)
├── tailwind.config.js            # Konfigurasi Tailwind fallback JS
├── tsconfig.json                 # Konfigurasi TypeScript
└── package.json                  # Definisi dependensi & skrip NPM
```

### Penjelasan Folder Kunci:
1.  **`src/proxy.ts` & `src/lib/auth/guard.ts`**
    Mengontrol akses rute secara ketat sebelum halaman dikirim ke browser. Memaksa mahasiswa yang baru pertama kali login melewati alur wajib: *Ganti Password* ➔ *Lengkapi Profil* ➔ *Dashboard*. Melindungi halaman panitia dari akses mahasiswa baru (RBAC).
2.  **`src/lib/api/client.ts`**
    Mengelola request HTTP menggunakan Axios. Menyisipkan token akses JWT secara otomatis di setiap request. Jika server merespons dengan status 401, client secara otomatis memproses rotasi pembaruan token menggunakan *refresh token* dan mencoba kembali request yang gagal secara transparan.
3.  **`src/store/taskStore.ts`**
    Menangani alur unggah berkas besar yang efisien. Client meminta *pre-signed URL* ke backend, mengunggah berkas tugas secara langsung dari browser ke penyimpanan cloud (S3/R2/Spaces), kemudian mengirimkan metadata konfirmasi ke backend.
4.  **`src/animations/helper.ts`**
    Menghindari kebocoran memori (memory leak) di browser. Berisi fungsi `cleanupThreeScene` yang secara rekursif menghapus geometri, material, dan tekstur 3D dari VRAM GPU serta melepaskan WebGL context, serta fungsi `cleanupGsap` untuk mematikan *tweens* aktif ketika komponen dilepas. Juga menyertakan fallback visual ringan jika mendeteksi preferensi aksesibilitas `prefers-reduced-motion: reduce`.
