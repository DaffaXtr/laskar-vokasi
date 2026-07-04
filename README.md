# LASVOK (Laskar Vokasi)

Repositori ini berisi kode sumber untuk proyek **LASVOK (Laskar Vokasi)**, yang terbagi menjadi dua komponen utama: Frontend dan Backend.

## Struktur Proyek

*   **[Lasvok-Frontend](file:///d:/UNAIR/LASVOK/Lasvok-Frontend)**: Aplikasi antarmuka pengguna (Frontend) yang dibangun menggunakan **Next.js** dan **TailwindCSS**.
*   **[Lasvok-Backend](file:///d:/UNAIR/LASVOK/Lasvok-Backend)**: Layanan API (Backend) yang dibangun menggunakan **Go (Golang)** dengan framework **Fiber**, **GORM** (PostgreSQL), **Redis**, dan **Asynq**.

---

## Memulai (Getting Started)

### 1. Backend (Go)

Pastikan Anda telah menginstal Go (versi 1.22 ke atas), PostgreSQL, dan Redis di komputer Anda.

1.  Masuk ke direktori backend:
    ```bash
    cd Lasvok-Backend
    ```
2.  Salin file contoh environment variable dan sesuaikan konfigurasinya (seperti detail koneksi database dan Redis):
    ```bash
    cp .env.example .env
    ```
3.  Jalankan server backend:
    ```bash
    go run cmd/server/main.go
    ```

### 2. Frontend (Next.js)

Pastikan Anda telah menginstal Node.js di komputer Anda.

1.  Masuk ke direktori frontend:
    ```bash
    cd Lasvok-Frontend
    ```
2.  Instal dependensi proyek:
    ```bash
    npm install
    ```
3.  Jalankan server development:
    ```bash
    npm run dev
    ```
4.  Buka [http://localhost:3000](http://localhost:3000) di browser Anda untuk melihat hasilnya.
