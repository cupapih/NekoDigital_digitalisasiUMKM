# NekoDigital — Versi Statis HTML/CSS/JS

Konversi statis dari aplikasi Laravel **NekoDigital** menjadi situs murni **HTML, CSS, dan JavaScript** tanpa framework, build tool, maupun backend.

Seluruh halaman publik, pelanggan, dan admin dapat dicoba langsung di browser. Data disimpan di `localStorage` sehingga alur pesanan, pembayaran, invoice, proyek, dan pengaturan admin tetap berjalan seperti aplikasi aslinya.

## Menjalankan

Pilihan paling sederhana:

1. Buka `index.html` di browser.

Untuk pengalaman terbaik (terutama agar `localStorage` konsisten antar-halaman), jalankan server lokal:

```bash
# Python
python -m http.server 8000

# atau Node.js
npx serve .
```

Lalu buka `http://localhost:8000`.

> Jangan membuka beberapa halaman melalui jalur `file://` yang berbeda bila data terasa tidak sinkron. Gunakan satu server lokal agar semua halaman berbagi origin yang sama.

## Akun Demo

| Peran | Email | Password |
| --- | --- | --- |
| Admin | `admin@nekodigital.id` | `password` |
| Pelanggan | `customer@nekodigital.id` | `password` |

Akun pelanggan lain juga tersedia untuk data demo: `budi@tokokopi.id`, `siti@dapursiti.id`, dan `rina@fashionrina.id` — semuanya memakai password `password`.

Tombol **Reset data demo** tersedia di halaman login untuk mengembalikan seluruh data ke kondisi awal.

## Alur Demo

1. **Login** sebagai pelanggan atau admin.
2. Pelanggan memilih layanan di **Layanan**, lalu membuat pesanan di **Checkout**.
3. Invoice dan proyek dibuat otomatis; pelanggan diarahkan ke **Pembayaran**.
4. Pembayaran dapat disimulasikan melalui:
   - **QRIS** — klik tombol simulasi, pesanan langsung lunas.
   - **E-Wallet** — pilih wallet lalu simulasikan pembayaran.
   - **Transfer Bank** — salin nomor rekening, unggah bukti (atau gunakan bukti contoh), lalu tunggu verifikasi.
5. Admin membuka **Verifikasi Pembayaran** untuk menyetujui atau menolak bukti.
6. Status pesanan dan progres proyek dapat diperbarui dari **Detail Pesanan** admin.
7. Pelanggan memantau semuanya dari **Dashboard**, **Pesanan**, **Invoice**, **Pembayaran**, dan **Proyek**.

## Halaman

### Publik
- `index.html` — beranda
- `layanan.html` — daftar layanan + pencarian & urutan
- `layanan-detail.html` — detail layanan + paket harga
- `login.html`, `register.html` — autentikasi demo
- `checkout.html` — form pemesanan (perlu login)
- `pembayaran.html` — QRIS, transfer bank, e-wallet (perlu login)
- `invoice.html`, `struk.html` — invoice dan struk cetak (perlu login)

### Pelanggan
- `dashboard.html`
- `pesanan.html`
- `invoice-saya.html`
- `pembayaran-saya.html`
- `proyek.html`
- `profil.html`

### Admin (`admin/`)
- `index.html` — dashboard
- `pelanggan.html`, `layanan.html`, `paket.html`
- `pesanan.html`, `pesanan-detail.html`
- `invoice.html`, `pembayaran.html`, `proyek.html`
- `portfolio.html`, `bank.html`, `qris.html`
- `pengaturan.html`, `laporan.html`, `admin.html`

## Struktur Proyek

```text
neko-digital-html/
├── index.html
├── layanan.html
├── layanan-detail.html
├── login.html
├── register.html
├── checkout.html
├── pembayaran.html
├── invoice.html
├── struk.html
├── dashboard.html
├── pesanan.html
├── invoice-saya.html
├── pembayaran-saya.html
├── proyek.html
├── profil.html
├── admin/
│   └── ...15 halaman admin
├── assets/
│   ├── css/style.css
│   ├── img/favicon.svg
│   └── js/
│       ├── store.js   # data layer, seed, auth, pesanan, pembayaran, CRUD
│       ├── ui.js      # ikon, navbar/footer, toast, guard, helper
│       ├── site.js    # logika halaman publik & pelanggan
│       └── admin.js   # logika panel admin
└── README.md
```

## Catatan Teknis

- **Tanpa framework**: tidak ada React, Vue, Tailwind, atau proses build.
- **Data layer**: `assets/js/store.js` meniru struktur database Laravel (users, services, packages, orders, invoices, payments, projects, portfolios, banks, settings).
- **Penyimpanan**: `localStorage` dengan fallback `sessionStorage` dan penyimpanan in-memory bila browser memblokir storage.
- **Autentikasi**: sesi disimpan di browser; ini murni demo dan bukan autentikasi produksi.
- **Midtrans**: tidak ada integrasi nyata. Pembayaran QRIS/e-wallet disimulasikan; transfer bank memakai alur unggah bukti dan verifikasi admin.
- **Bukti pembayaran**: file diubah menjadi data URL agar dapat disimpan di browser. Gunakan file kecil (maks. 2 MB).
- **Reset data**: tombol di halaman login menghapus data demo dan memuat seed awal kembali.
- **Print**: halaman invoice dan struk memiliki gaya cetak (`@media print`).

## Keamanan & Batasan

Versi ini ditujukan untuk **demo statis** dan presentasi antarmuka. Jangan digunakan untuk produksi tanpa backend, validasi server, autentikasi nyata, penyimpanan file yang aman, dan integrasi payment gateway resmi.
