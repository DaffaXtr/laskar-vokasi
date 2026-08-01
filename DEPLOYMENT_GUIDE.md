# 🌐 Panduan Deployment Lasvok ke VPS (Production Ready)

Panduan ini berisi langkah-langkah lengkap untuk menayangkan (deploy) aplikasi **Lasvok** (Frontend Next.js + Backend Go API + PostgreSQL + Redis) ke VPS Linux (Ubuntu / Debian).

---

## 📋 Prasyarat di VPS

1. **OS**: Ubuntu 20.04 / 22.04 / 24.04 LTS (atau Debian 11/12).
2. **Domain**: 
   * `laskarvokasi.com` & `www.laskarvokasi.com` (A Record mengarah ke IP VPS).
   * `api.laskarvokasi.com` (A Record mengarah ke IP VPS).

3. **Software Terinstall di VPS**:
   * Docker & Docker Compose
   * Nginx
   * Certbot (SSL gratis Let's Encrypt)

---

## 🚀 Langkah 1: Persiapan VPS (Install Docker & Nginx)

Jalankan perintah ini di terminal VPS kamu:

```bash
# Update package list & install tools pendukung
sudo apt update && sudo apt upgrade -y
sudo apt install -y git curl nginx certbot python3-certbot-nginx

# Install Docker & Docker Compose (Official Script)
curl -fsSL https://get.docker.com | sh
sudo usermod -aG docker $USER
```
*(Catatan: Jika baru memasukkan user ke grup docker, lakukan relogin dengan `newgrp docker` atau restart session SSH).*

---

## 📥 Langkah 2: Clone Repository & Konfigurasi `.env`

1. Clone repositori ke VPS:
   ```bash
   git clone <URL_REPOSITORY_KAMU> lasvok
   cd lasvok
   ```

2. Buat file `.env` dari template yang sudah disediakan:
   ```bash
   cp .env.example .env
   ```

3. Edit file `.env` untuk menyesuaikan kredensial produksi:
   ```bash
   nano .env
   ```
   * Ganti `POSTGRES_PASSWORD` dengan password database yang kuat.
   * Ganti `JWT_SECRET` dengan rahasia JWT produksi.
   * Ganti `NEXT_PUBLIC_RECAPTCHA_SITE_KEY` dan `RECAPTCHA_SECRET` dengan kunci reCAPTCHA v2 kamu dari Google Admin Console.

---

## 📦 Langkah 3: Build & Jalankan Docker Container

Jalankan skrip otomasi deployment yang sudah kita siapkan:

```bash
chmod +x deploy.sh
./deploy.sh
```

Atau jalankan secara manual:
```bash
docker compose up -d --build
```

Periksa apakah semua container berjalan normal (`healthy`):
```bash
docker compose ps
```

---

## 🔌 Langkah 4: Setup Nginx Reverse Proxy

1. Salin file [nginx.conf](file:///d:/UNAIR/LASVOK/nginx.conf) ke lokasi konfigurasi Nginx VPS:
   ```bash
   sudo cp nginx.conf /etc/nginx/sites-available/lasvok
   ```

2. Aktifkan situs dan reload Nginx:
   ```bash
   sudo ln -s /etc/nginx/sites-available/lasvok /etc/nginx/sites-enabled/
   sudo nginx -t
   sudo systemctl reload nginx
   ```

---

## 🔒 Langkah 5: Pasang SSL HTTPS Gratis (Certbot Let's Encrypt)

Jalankan Certbot untuk mendapatkan sertifikat SSL HTTPS otomatis:

```bash
sudo certbot --nginx -d daffamasihbelajar.my.id -d www.daffamasihbelajar.my.id -d api.daffamasihbelajar.my.id
```

Pilih opsi otomatis untuk mengarahkan HTTP ke HTTPS (Redirect). Certbot akan memperbarui file Nginx secara otomatis dengan SSL.

---

## 🔍 Perintah Berguna Saat Maintenance VPS

* **Melihat Log Aplikasi**:
  ```bash
  docker compose logs -f
  ```
* **Melihat Log Service Spesifik**:
  ```bash
  docker compose logs -f simo-frontend
  docker compose logs -f simo-backend
  ```
* **Restart Semua Service**:
  ```bash
  docker compose restart
  ```
* **Update / Deploy Kode Terbaru dari Git**:
  ```bash
  git pull origin main
  ./deploy.sh
  ```
