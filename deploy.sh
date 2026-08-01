#!/bin/bash
# ==============================================================================
# LASVOK - Automasi Deployment VPS
# Perintah eksekusi di VPS: chmod +x deploy.sh && ./deploy.sh
# ==============================================================================

set -e

echo "=========================================="
echo "🚀 Memulai Proses Deployment Lasvok VPS..."
echo "=========================================="

# 1. Cek keberadaan file .env
if [ ! -f .env ]; then
    echo "⚠️  File .env belum ditemukan. Menyalin dari .env.example..."
    cp .env.example .env
    echo "📌 File .env telah dibuat dari template. Silakan sesuaikan nilainya jika diperlukan."
fi

# 2. Re-build & jalankan container
echo "📦 Melakukan build & restart Docker containers..."
docker compose down --remove-orphans || true
docker rm -f lasvok_redis lasvok_postgres simo_backend simo_frontend 2>/dev/null || true
docker compose up -d --build


# 3. Verifikasi status kesehatan container
echo "🔍 Memeriksa status kesehatan container..."
sleep 5
docker compose ps

echo "=========================================="
echo "✅ Deployment Berhasil Ditayangkan!"
echo "📌 Untuk melihat log sistem: docker compose logs -f"
echo "=========================================="
