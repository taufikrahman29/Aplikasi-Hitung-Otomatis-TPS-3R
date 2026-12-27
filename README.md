# TPS 3R JEMBARMANAH — Aplikasi Surat Jalan & Laporan Bulanan Otomatis

Aplikasi manajemen pengangkutan limbah sampah domestik dan laporan bulanan otomatis untuk **TPS 3R JEMBARMANAH** (*Bersih Desa, Sehat Lingkungan — Kp. Jembarmanah, Kec. Cikancung, Kab. Bandung*).

## Arsitektur Sistem

- **Frontend**: React + Vite + Tailwind CSS (dideploy ke **Vercel**)
- **Backend / API**: Laravel 12 + Sanctum + DomPDF (dideploy ke **Railway**)
- **Database**: **MySQL** (Railway)
- **Repository**: GitHub (`main` branch untuk production)

## Fitur Utama

1. **Surat Jalan Pengangkutan (Input Transaksi)**:
   - Mendukung input tanggal mundur (*backdated* berdasarkan tanggal pengangkutan).
   - Pilihan jumlah pengangkutan: `1x Cator`, `2x Cator`, `3x Cator (Maksimal)`.
   - Tarif otomatis `Rp300.000 / Cator` (total biaya dihitung otomatis oleh server).
   - Cetak Invoice PDF langsung dari backend Laravel.
2. **Laporan Bulanan Otomatis (Real-Time dari MySQL)**:
   - Filter bulan dan tahun.
   - Menghitung otomatis: **Total Penarikan** (jumlah transaksi), **Total Cator**, **Total Keseluruhan Biaya** (`Total Cator × Rp300.000`), serta **Jumlah Penarikan Per Minggu** (Minggu 1–4).
   - Transaksi bertanggal mundur otomatis masuk ke bulan sesuai `transport_date`.
   - Export **Laporan PDF**, **Laporan Excel (.xls)**, dan **Invoice PDF** per transaksi.
3. **Riwayat Surat Jalan & Pengaturan**:
   - Pencarian transaksi, cetak ulang invoice PDF, hapus transaksi, dan pengaturan profil TPS 3R.

---

## Instalasi Lokal

### 1. Backend (Laravel)

```bash
cd backend
cp .env.example .env
composer install
php artisan key:generate
# Konfigurasikan DB_* pada .env (MySQL atau SQLite untuk dev)
php artisan migrate --seed
php artisan serve
```

### 2. Frontend (React)

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

---

## Deployment Production

### Railway (Backend Laravel + MySQL)
1. Buat project Railway dengan service **MySQL** dan service **Backend** dari GitHub (`Root Directory: backend`).
2. Atur environment variables:
   - `APP_NAME="TPS 3R JEMBARMANAH"`
   - `APP_ENV=production`
   - `APP_DEBUG=false`
   - `APP_KEY` (generate via `php artisan key:generate --show`)
   - `APP_URL=https://<domain-railway>`
   - `DB_CONNECTION=mysql`
   - `DB_HOST`, `DB_PORT`, `DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD` (terhubung ke MySQL Railway)
   - `CORS_ALLOWED_ORIGINS=https://<domain-vercel>`
   - `ADMIN_EMAIL` & `ADMIN_PASSWORD`
3. Railway menjalankan `php artisan migrate --force && php artisan db:seed --force` otomatis saat start.

### Vercel (Frontend React)
1. Hubungkan repository GitHub ke Vercel (`Root Directory: frontend`, Framework: `Vite`).
2. Atur Environment Variable:
   - `API_URL=https://<domain-railway>`
   - `VITE_API_URL=https://<domain-railway>`
3. File `frontend/vercel.json` sudah dikonfigurasi agar refresh halaman SPA tidak menghasilkan `404`.

