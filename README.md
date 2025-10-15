# Frontend Service

Ini adalah layanan frontend untuk aplikasi e-commerce. Dibangun dengan React, TypeScript, and Vite.

## Fitur

*   Autentikasi user (login, register, forgot password)
*   Browsing dan searching produk
*   Shopping cart dan proses checkout
*   Riwayat order dan tracking
*   Manajemen profil user
*   Dashboard admin untuk manajemen produk dan order

## Prasyarat

*   Node.js (v18 atau lebih tinggi)
*   npm

## Memulai

### 1. Clone repository

```bash
git clone https://github.com/username/repo.git
cd frontend-egirahmatulloh-assessment
```

### 2. Install dependencies

```bash
npm install
```

### 3. Jalankan aplikasi

Untuk development:

```bash
npm run dev
```

Aplikasi akan tersedia di `http://localhost:5173`.

Untuk production:

```bash
npm run build
```

Ini akan membuat direktori `dist` dengan file yang siap untuk production.

## Struktur Proyek

```
.
├── src/
│   ├── assets/         # Aset statis seperti gambar dan SVG
│   ├── components/     # Komponen React yang dapat digunakan kembali
│   ├── context/        # Penyedia React context
│   ├── hooks/          # Custom React hooks
│   ├── layouts/        # Komponen layout (Header, Navbar, dll.)
│   ├── pages/          # Halaman aplikasi
│   ├── realtime/       # Logika klien Socket.IO
│   ├── services/       # Klien API dan layanan lainnya
│   ├── store/          # Manajemen state (misalnya, Redux, Zustand)
│   ├── types/          # Definisi tipe TypeScript
│   └── utils/          # Fungsi utilitas
├── index.html          # File HTML utama
├── package.json
└── vite.config.ts      # Konfigurasi Vite
```
