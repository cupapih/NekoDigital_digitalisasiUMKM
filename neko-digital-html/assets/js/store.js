/* ==========================================================================
   NekoDigital — Data layer (demo)
   Meniru struktur database Laravel + business flow, disimpan di localStorage.
   ========================================================================== */
(function () {
  'use strict';

  const DB_KEY = 'nekodigital_db_v1';
  const SESSION_KEY = 'nekodigital_session_v1';
  const DB_VERSION = 1;

  const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  const MONTHS_LONG = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

  /* ----------------------------- storage --------------------------------- */
  const storage = (function () {
    try {
      const t = '__neko_test__';
      window.localStorage.setItem(t, '1');
      window.localStorage.removeItem(t);
      return window.localStorage;
    } catch (e) {
      try {
        const t = '__neko_test__';
        window.sessionStorage.setItem(t, '1');
        window.sessionStorage.removeItem(t);
        return window.sessionStorage;
      } catch (e2) {
        const mem = {};
        return {
          getItem: (k) => (k in mem ? mem[k] : null),
          setItem: (k, v) => { mem[k] = String(v); },
          removeItem: (k) => { delete mem[k]; }
        };
      }
    }
  })();

  /* ----------------------------- helpers --------------------------------- */
  function pad(n) { return String(n).padStart(2, '0'); }
  function pad4(n) { return String(n).padStart(4, '0'); }
  function clone(obj) { return JSON.parse(JSON.stringify(obj)); }
  function money(value) {
    const n = Number(value || 0);
    return 'Rp ' + new Intl.NumberFormat('id-ID').format(Math.round(n));
  }
  function moneyPlain(value) {
    return new Intl.NumberFormat('id-ID').format(Math.round(Number(value || 0)));
  }
  function parseNumber(value) {
    if (typeof value === 'number') return value;
    if (!value) return 0;
    const cleaned = String(value).replace(/[^\d,-]/g, '').replace(/\./g, '').replace(',', '.');
    return Number(cleaned) || 0;
  }
  function dateOnly(value) {
    const d = new Date(value);
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }
  function formatDate(value, long) {
    if (!value) return '-';
    const d = new Date(value);
    if (isNaN(d.getTime())) return '-';
    const months = long ? MONTHS_LONG : MONTHS_SHORT;
    return d.getDate() + ' ' + months[d.getMonth()] + ' ' + d.getFullYear();
  }
  function formatDateTime(value) {
    if (!value) return '-';
    const d = new Date(value);
    if (isNaN(d.getTime())) return '-';
    return formatDate(d) + ', ' + pad(d.getHours()) + ':' + pad(d.getMinutes());
  }
  function formatDateInput(value) {
    if (!value) return '';
    return dateOnly(value);
  }
  function daysAgo(days, hour) {
    const d = new Date();
    d.setDate(d.getDate() - days);
    d.setHours(hour === undefined ? 10 : hour, 20, 0, 0);
    return d.toISOString();
  }
  function addDays(value, days) {
    const d = new Date(value);
    d.setDate(d.getDate() + days);
    return d.toISOString();
  }
  function orderNumberFor(dateValue, id) {
    const d = new Date(dateValue);
    return 'ND-ORD-' + d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()) +
      pad(d.getHours()) + pad(d.getMinutes()) + pad(d.getSeconds()) + '-' + (100 + Number(id));
  }
  function invoiceNumberFor(dateValue, id) {
    const d = new Date(dateValue);
    return 'ND-INV-' + d.getFullYear() + pad(d.getMonth() + 1) + '-' + pad4(id);
  }
  function initials(name) {
    return String(name || '?').trim().split(/\s+/).slice(0, 2).map((p) => p.charAt(0).toUpperCase()).join('');
  }
  function slugify(text) {
    return String(text || '').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  }
  function uid(list) {
    return list.reduce((max, item) => Math.max(max, Number(item.id) || 0), 0) + 1;
  }

  /* --------------------------- status maps ------------------------------- */
  const STATUS = {
    pending_payment: { label: 'Menunggu Pembayaran', badge: 'badge-yellow' },
    pending_verification: { label: 'Menunggu Verifikasi', badge: 'badge-yellow' },
    paid: { label: 'Pembayaran Diterima', badge: 'badge-green' },
    payment_verified: { label: 'Pembayaran Terverifikasi', badge: 'badge-green' },
    waiting_brief: { label: 'Menunggu Brief', badge: 'badge-blue' },
    in_progress: { label: 'Sedang Dikerjakan', badge: 'badge-blue' },
    review: { label: 'Review', badge: 'badge-blue' },
    revision: { label: 'Revisi', badge: 'badge-blue' },
    completed: { label: 'Selesai', badge: 'badge-emerald' },
    cancelled: { label: 'Dibatalkan', badge: 'badge-red' }
  };

  const PAYMENT_STATUS = {
    unpaid: { label: 'Belum Dibayar', badge: 'badge-yellow' },
    pending: { label: 'Menunggu', badge: 'badge-yellow' },
    pending_verification: { label: 'Menunggu Verifikasi', badge: 'badge-yellow' },
    paid: { label: 'Lunas', badge: 'badge-green' },
    verified: { label: 'Terverifikasi', badge: 'badge-green' },
    rejected: { label: 'Ditolak', badge: 'badge-red' },
    expired: { label: 'Kedaluwarsa', badge: 'badge-gray' },
    cancelled: { label: 'Dibatalkan', badge: 'badge-gray' }
  };

  const PAYMENT_METHODS = {
    qris: 'QRIS',
    bank_transfer: 'Transfer Bank',
    ewallet: 'E-Wallet'
  };

  function statusInfo(status) {
    return STATUS[status] || {
      label: String(status || '-').replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
      badge: 'badge-gray'
    };
  }
  function paymentStatusInfo(status) {
    return PAYMENT_STATUS[status] || { label: String(status || '-'), badge: 'badge-gray' };
  }

  /* ----------------------------- demo proof ------------------------------ */
  function demoProof() {
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="520" height="680" viewBox="0 0 520 680">' +
      '<rect width="520" height="680" fill="#f8fafc"/>' +
      '<rect x="34" y="34" width="452" height="612" rx="18" fill="#ffffff" stroke="#e2e8f0"/>' +
      '<rect x="34" y="34" width="452" height="86" rx="18" fill="#0d1327"/>' +
      '<text x="60" y="76" font-family="Arial, sans-serif" font-size="18" font-weight="bold" fill="#ffffff">m-Banking</text>' +
      '<text x="60" y="100" font-family="Arial, sans-serif" font-size="12" fill="#9fb0d0">Bukti Transaksi (DEMO)</text>' +
      '<text x="60" y="160" font-family="Arial, sans-serif" font-size="12" fill="#64748b">Transaksi Berhasil</text>' +
      '<text x="60" y="198" font-family="Arial, sans-serif" font-size="28" font-weight="bold" fill="#0f172a">Rp 2.000.000</text>' +
      '<line x1="60" y1="228" x2="460" y2="228" stroke="#e2e8f0"/>' +
      '<text x="60" y="262" font-family="Arial, sans-serif" font-size="12" fill="#64748b">Tujuan</text>' +
      '<text x="460" y="262" text-anchor="end" font-family="Arial, sans-serif" font-size="12" font-weight="bold" fill="#0f172a">NekoDigital</text>' +
      '<text x="60" y="300" font-family="Arial, sans-serif" font-size="12" fill="#64748b">Bank</text>' +
      '<text x="460" y="300" text-anchor="end" font-family="Arial, sans-serif" font-size="12" font-weight="bold" fill="#0f172a">BCA 1234567890</text>' +
      '<text x="60" y="338" font-family="Arial, sans-serif" font-size="12" fill="#64748b">Waktu</text>' +
      '<text x="460" y="338" text-anchor="end" font-family="Arial, sans-serif" font-size="12" font-weight="bold" fill="#0f172a">Hari ini</text>' +
      '<text x="60" y="376" font-family="Arial, sans-serif" font-size="12" fill="#64748b">No. Referensi</text>' +
      '<text x="460" y="376" text-anchor="end" font-family="Arial, sans-serif" font-size="12" font-weight="bold" fill="#0f172a">ND-DEMO-88213</text>' +
      '<line x1="60" y1="410" x2="460" y2="410" stroke="#e2e8f0"/>' +
      '<text x="260" y="468" text-anchor="middle" font-family="Arial, sans-serif" font-size="13" fill="#16a34a">&#10003; Pembayaran berhasil diproses</text>' +
      '<text x="260" y="596" text-anchor="middle" font-family="Arial, sans-serif" font-size="10" fill="#94a3b8">Gambar contoh untuk keperluan demo statis</text>' +
      '</svg>';
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  /* ------------------------------- seed ---------------------------------- */
  function createSeed() {
    const now = new Date();

    const users = [
      {
        id: 1, name: 'Admin NekoDigital', email: 'admin@nekodigital.id', password: 'password',
        role: 'admin', phone: '081298765432', company_name: 'NekoDigital', address: 'Jl. Digital No. 1, Jakarta',
        created_at: daysAgo(180, 9)
      },
      {
        id: 2, name: 'Customer Demo', email: 'customer@nekodigital.id', password: 'password',
        role: 'customer', phone: '081234567890', company_name: 'UMKM Demo',
        address: 'Jl. Melati No. 8, Bandung', created_at: daysAgo(90, 10)
      },
      {
        id: 3, name: 'Budi Santoso', email: 'budi@tokokopi.id', password: 'password',
        role: 'customer', phone: '081377788899', company_name: 'Toko Kopi Budi',
        address: 'Jl. Merdeka No. 21, Yogyakarta', created_at: daysAgo(70, 11)
      },
      {
        id: 4, name: 'Siti Aminah', email: 'siti@dapursiti.id', password: 'password',
        role: 'customer', phone: '082112223334', company_name: 'Dapur Siti',
        address: 'Jl. Kenanga No. 4, Surabaya', created_at: daysAgo(50, 13)
      },
      {
        id: 5, name: 'Rina Wijaya', email: 'rina@fashionrina.id', password: 'password',
        role: 'customer', phone: '085712345678', company_name: 'Rina Fashion',
        address: 'Jl. Pahlawan No. 66, Semarang', created_at: daysAgo(21, 15)
      }
    ];

    const services = [
      {
        id: 1, name: 'Website Landing Page', slug: 'landing-page',
        description: 'Website landing page profesional untuk promosi bisnis, produk, atau event. Fokus pada konversi dengan struktur yang jelas dan cepat.',
        price: 1500000, estimate: '7-10 hari', icon: '🌐',
        features: ['Responsive design', 'Form kontak', 'SEO dasar', 'Integrasi WhatsApp'],
        is_active: true, created_at: daysAgo(120, 9)
      },
      {
        id: 2, name: 'Website Company Profile', slug: 'company-profile',
        description: 'Website company profile profesional untuk membangun kredibilitas bisnis Anda di mata pelanggan dan mitra.',
        price: 3500000, estimate: '14-21 hari', icon: '🏢',
        features: ['Multi halaman', 'CMS', 'SEO', 'Blog'],
        is_active: true, created_at: daysAgo(118, 9)
      },
      {
        id: 3, name: 'Website Toko Online', slug: 'toko-online',
        description: 'Website toko online siap jualan dengan katalog produk, keranjang, dan checkout yang terintegrasi payment gateway.',
        price: 5000000, estimate: '21-30 hari', icon: '🛒',
        features: ['Katalog produk', 'Keranjang', 'Checkout', 'Admin panel'],
        is_active: true, created_at: daysAgo(116, 9)
      },
      {
        id: 4, name: 'Social Media Management', slug: 'social-media-management',
        description: 'Kelola media sosial bisnis Anda secara konsisten: perencanaan konten, produksi, posting, dan laporan bulanan.',
        price: 2000000, estimate: 'Bulanan', icon: '📣',
        features: ['Content planning', 'Posting 12x/bulan', 'Report'],
        is_active: true, created_at: daysAgo(114, 9)
      },
      {
        id: 5, name: 'SEO Website', slug: 'seo-website',
        description: 'Optimasi SEO on-page dan riset kata kunci agar bisnis Anda lebih mudah ditemukan di mesin pencari.',
        price: 1800000, estimate: 'Bulanan', icon: '🔍',
        features: ['On-page SEO', 'Keyword research', 'Report'],
        is_active: true, created_at: daysAgo(112, 9)
      },
      {
        id: 6, name: 'Desain Logo dan Branding', slug: 'desain-logo-branding',
        description: 'Desain logo dan identitas brand yang unik, profesional, dan siap digunakan di berbagai media.',
        price: 1200000, estimate: '5-7 hari', icon: '🎨',
        features: ['Logo utama', 'Variasi warna', 'Brand guideline'],
        is_active: true, created_at: daysAgo(110, 9)
      }
    ];

    const packages = [
      {
        id: 1, service_id: 1, name: 'Basic', price: 1500000, estimate: '7 hari',
        features: ['1 halaman', 'Responsive', 'Form kontak'], is_active: true, created_at: daysAgo(110, 9)
      },
      {
        id: 2, service_id: 1, name: 'Pro', price: 2500000, estimate: '10 hari',
        features: ['Multi section', 'SEO', 'Analytics'], is_active: true, created_at: daysAgo(110, 9)
      },
      {
        id: 3, service_id: 2, name: 'Starter', price: 3500000, estimate: '14 hari',
        features: ['5 halaman', 'CMS', 'SEO dasar'], is_active: true, created_at: daysAgo(108, 9)
      },
      {
        id: 4, service_id: 2, name: 'Bisnis', price: 5500000, estimate: '21 hari',
        features: ['10 halaman', 'CMS', 'SEO', 'Blog'], is_active: true, created_at: daysAgo(108, 9)
      },
      {
        id: 5, service_id: 3, name: 'Standard', price: 5000000, estimate: '21 hari',
        features: ['Katalog produk', 'Keranjang', 'Checkout'], is_active: true, created_at: daysAgo(106, 9)
      },
      {
        id: 6, service_id: 3, name: 'Premium', price: 8500000, estimate: '30 hari',
        features: ['Katalog produk', 'Payment gateway', 'Admin panel', 'Laporan penjualan'], is_active: true, created_at: daysAgo(106, 9)
      },
      {
        id: 7, service_id: 6, name: 'Logo Only', price: 1200000, estimate: '5 hari',
        features: ['Logo utama', 'File vektor', '3 konsep'], is_active: true, created_at: daysAgo(100, 9)
      },
      {
        id: 8, service_id: 6, name: 'Brand Identity', price: 2400000, estimate: '7 hari',
        features: ['Logo utama', 'Variasi warna', 'Brand guideline', 'Stationery'], is_active: true, created_at: daysAgo(100, 9)
      }
    ];

    const portfolios = [
      { id: 1, title: 'Website Toko Kopi', slug: 'website-toko-kopi', category: 'E-Commerce', tone: 'g1', description: 'Website e-commerce untuk toko kopi UMKM dengan katalog dan checkout.', url: '#', is_active: true, created_at: daysAgo(80, 9) },
      { id: 2, title: 'Company Profile Kontraktor', slug: 'company-profile-kontraktor', category: 'Company Profile', tone: 'g2', description: 'Company profile perusahaan kontraktor dengan galeri proyek.', url: '#', is_active: true, created_at: daysAgo(75, 9) },
      { id: 3, title: 'Landing Page Klinik Gigi', slug: 'landing-page-klinik-gigi', category: 'Landing Page', tone: 'g3', description: 'Landing page layanan klinik gigi dengan booking online.', url: '#', is_active: true, created_at: daysAgo(70, 9) },
      { id: 4, title: 'Toko Online Fashion', slug: 'toko-online-fashion', category: 'E-Commerce', tone: 'g4', description: 'Toko online fashion lokal dengan pengalaman belanja yang cepat.', url: '#', is_active: true, created_at: daysAgo(66, 9) },
      { id: 5, title: 'Website Travel & Wisata', slug: 'website-travel-wisata', category: 'Company Profile', tone: 'g5', description: 'Website paket wisata dengan itinerary dan form pemesanan.', url: '#', is_active: true, created_at: daysAgo(60, 9) },
      { id: 6, title: 'Branding UMKM Kuliner', slug: 'branding-umkm-kuliner', category: 'Branding', tone: 'g6', description: 'Identitas brand untuk UMKM kuliner: logo, warna, dan kemasan.', url: '#', is_active: true, created_at: daysAgo(55, 9) }
    ];

    const testimonials = [
      { id: 1, name: 'Budi Santoso', role: 'Pemilik Toko Kopi', content: 'Website dibuat cepat dan profesional. Penjualan meningkat!', rating: 5, is_active: true, created_at: daysAgo(40, 9) },
      { id: 2, name: 'Siti Aminah', role: 'UMKM Kuliner', content: 'Tim NekoDigital sangat membantu digitalisasi bisnis saya.', rating: 5, is_active: true, created_at: daysAgo(35, 9) },
      { id: 3, name: 'Rina Wijaya', role: 'Pemilik Rina Fashion', content: 'Prosesnya transparan, komunikatif, dan hasilnya rapi. Recommended!', rating: 5, is_active: true, created_at: daysAgo(20, 9) }
    ];

    const banks = [
      { id: 1, bank_name: 'BCA', account_number: '1234567890', account_holder: 'NekoDigital', is_active: true, created_at: daysAgo(100, 9) },
      { id: 2, bank_name: 'Mandiri', account_number: '0987654321', account_holder: 'NekoDigital', is_active: true, created_at: daysAgo(100, 9) }
    ];

    const orders = [
      {
        id: 1, user_id: 2, order_number: orderNumberFor(daysAgo(12, 10), 1),
        customer_name: 'Customer Demo', customer_email: 'customer@nekodigital.id', customer_phone: '081234567890',
        company_name: 'UMKM Demo', address: 'Jl. Melati No. 8, Bandung',
        subtotal: 3500000, extra_fee: 0, discount: 0, total: 3500000,
        status: 'in_progress', notes: 'Mohon gunakan warna brand biru dan putih.',
        created_at: daysAgo(12, 10)
      },
      {
        id: 2, user_id: 2, order_number: orderNumberFor(daysAgo(1, 14), 2),
        customer_name: 'Customer Demo', customer_email: 'customer@nekodigital.id', customer_phone: '081234567890',
        company_name: 'UMKM Demo', address: 'Jl. Melati No. 8, Bandung',
        subtotal: 2500000, extra_fee: 0, discount: 0, total: 2500000,
        status: 'pending_payment', notes: 'Landing page untuk peluncuran produk baru.',
        created_at: daysAgo(1, 14)
      },
      {
        id: 3, user_id: 3, order_number: orderNumberFor(daysAgo(40, 9), 3),
        customer_name: 'Budi Santoso', customer_email: 'budi@tokokopi.id', customer_phone: '081377788899',
        company_name: 'Toko Kopi Budi', address: 'Jl. Merdeka No. 21, Yogyakarta',
        subtotal: 5000000, extra_fee: 0, discount: 0, total: 5000000,
        status: 'completed', notes: '',
        created_at: daysAgo(40, 9)
      },
      {
        id: 4, user_id: 4, order_number: orderNumberFor(daysAgo(2, 11), 4),
        customer_name: 'Siti Aminah', customer_email: 'siti@dapursiti.id', customer_phone: '082112223334',
        company_name: 'Dapur Siti', address: 'Jl. Kenanga No. 4, Surabaya',
        subtotal: 2000000, extra_fee: 0, discount: 0, total: 2000000,
        status: 'pending_verification', notes: 'Konten Instagram dan TikTok.',
        created_at: daysAgo(2, 11)
      },
      {
        id: 5, user_id: 2, order_number: orderNumberFor(daysAgo(20, 13), 5),
        customer_name: 'Customer Demo', customer_email: 'customer@nekodigital.id', customer_phone: '081234567890',
        company_name: 'UMKM Demo', address: 'Jl. Melati No. 8, Bandung',
        subtotal: 1800000, extra_fee: 0, discount: 0, total: 1800000,
        status: 'review', notes: 'Fokus kata kunci lokal Bandung.',
        created_at: daysAgo(20, 13)
      }
    ];

    const orderItems = [
      { id: 1, order_id: 1, service_id: 2, package_id: 3, service_name: 'Website Company Profile', package_name: 'Starter', price: 3500000, requirements: 'Company profile 5 halaman, kontak, dan galeri proyek.', created_at: daysAgo(12, 10) },
      { id: 2, order_id: 2, service_id: 1, package_id: 2, service_name: 'Website Landing Page', package_name: 'Pro', price: 2500000, requirements: 'Landing page produk kopi, integrasi WhatsApp.', created_at: daysAgo(1, 14) },
      { id: 3, order_id: 3, service_id: 3, package_id: 5, service_name: 'Website Toko Online', package_name: 'Standard', price: 5000000, requirements: 'Katalog 40 produk, ongkir manual, pembayaran transfer.', created_at: daysAgo(40, 9) },
      { id: 4, order_id: 4, service_id: 4, package_id: null, service_name: 'Social Media Management', package_name: null, price: 2000000, requirements: '12 konten per bulan untuk Instagram dan TikTok.', created_at: daysAgo(2, 11) },
      { id: 5, order_id: 5, service_id: 5, package_id: null, service_name: 'SEO Website', package_name: null, price: 1800000, requirements: 'Optimasi 10 halaman utama.', created_at: daysAgo(20, 13) }
    ];

    const invoices = [
      { id: 1, order_id: 1, invoice_number: invoiceNumberFor(daysAgo(12, 10), 1), invoice_date: dateOnly(daysAgo(12, 10)), due_date: dateOnly(daysAgo(5, 10)), total: 3500000, payment_status: 'paid', work_status: 'in_progress', payment_method: 'bank_transfer', created_at: daysAgo(12, 10) },
      { id: 2, order_id: 2, invoice_number: invoiceNumberFor(daysAgo(1, 14), 2), invoice_date: dateOnly(daysAgo(1, 14)), due_date: dateOnly(addDays(daysAgo(1, 14), 7)), total: 2500000, payment_status: 'unpaid', work_status: 'pending_payment', payment_method: null, created_at: daysAgo(1, 14) },
      { id: 3, order_id: 3, invoice_number: invoiceNumberFor(daysAgo(40, 9), 3), invoice_date: dateOnly(daysAgo(40, 9)), due_date: dateOnly(daysAgo(33, 9)), total: 5000000, payment_status: 'paid', work_status: 'completed', payment_method: 'qris', created_at: daysAgo(40, 9) },
      { id: 4, order_id: 4, invoice_number: invoiceNumberFor(daysAgo(2, 11), 4), invoice_date: dateOnly(daysAgo(2, 11)), due_date: dateOnly(addDays(daysAgo(2, 11), 7)), total: 2000000, payment_status: 'pending_verification', work_status: 'pending_verification', payment_method: 'bank_transfer', created_at: daysAgo(2, 11) },
      { id: 5, order_id: 5, invoice_number: invoiceNumberFor(daysAgo(20, 13), 5), invoice_date: dateOnly(daysAgo(20, 13)), due_date: dateOnly(daysAgo(13, 13)), total: 1800000, payment_status: 'paid', work_status: 'review', payment_method: 'ewallet', created_at: daysAgo(20, 13) }
    ];

    const payments = [
      { id: 1, order_id: 1, invoice_id: 1, method: 'bank_transfer', amount: 3500000, status: 'verified', proof_file: null, notes: '', verified_at: daysAgo(11, 9), created_at: daysAgo(11, 9) },
      { id: 2, order_id: 3, invoice_id: 3, method: 'qris', amount: 5000000, status: 'verified', proof_file: null, notes: '', verified_at: daysAgo(38, 10), created_at: daysAgo(38, 10) },
      { id: 3, order_id: 4, invoice_id: 4, method: 'bank_transfer', amount: 2000000, status: 'pending_verification', proof_file: demoProof(), notes: 'Transfer dari rekening BCA a.n. Siti Aminah.', verified_at: null, created_at: daysAgo(2, 12) },
      { id: 4, order_id: 5, invoice_id: 5, method: 'ewallet', amount: 1800000, status: 'verified', proof_file: null, notes: '', verified_at: daysAgo(19, 15), created_at: daysAgo(19, 15) }
    ];

    const projects = [
      { id: 1, order_id: 1, title: 'Website Company Profile - Starter', status: 'in_progress', description: null, created_at: daysAgo(12, 10) },
      { id: 2, order_id: 2, title: 'Website Landing Page - Pro', status: 'pending_payment', description: null, created_at: daysAgo(1, 14) },
      { id: 3, order_id: 3, title: 'Website Toko Online - Standard', status: 'completed', description: null, created_at: daysAgo(40, 9) },
      { id: 4, order_id: 4, title: 'Social Media Management', status: 'pending_verification', description: null, created_at: daysAgo(2, 11) },
      { id: 5, order_id: 5, title: 'SEO Website', status: 'review', description: null, created_at: daysAgo(20, 13) }
    ];

    const projectUpdates = [
      { id: 1, project_id: 1, status: 'pending_payment', note: 'Pesanan dibuat, menunggu pembayaran.', created_at: daysAgo(12, 10) },
      { id: 2, project_id: 1, status: 'payment_verified', note: 'Pembayaran diverifikasi.', created_at: daysAgo(11, 9) },
      { id: 3, project_id: 1, status: 'waiting_brief', note: 'Brief dan materi diterima.', created_at: daysAgo(10, 10) },
      { id: 4, project_id: 1, status: 'in_progress', note: 'Desain homepage disetujui, development dimulai.', created_at: daysAgo(8, 15) },
      { id: 5, project_id: 2, status: 'pending_payment', note: 'Pesanan dibuat, menunggu pembayaran.', created_at: daysAgo(1, 14) },
      { id: 6, project_id: 3, status: 'pending_payment', note: 'Pesanan dibuat, menunggu pembayaran.', created_at: daysAgo(40, 9) },
      { id: 7, project_id: 3, status: 'payment_verified', note: 'Pembayaran diverifikasi.', created_at: daysAgo(38, 10) },
      { id: 8, project_id: 3, status: 'in_progress', note: 'Setup katalog dan integrasi pembayaran.', created_at: daysAgo(36, 11) },
      { id: 9, project_id: 3, status: 'review', note: 'Website siap direview.', created_at: daysAgo(30, 14) },
      { id: 10, project_id: 3, status: 'completed', note: 'Website diluncurkan. Terima kasih!', created_at: daysAgo(24, 16) },
      { id: 11, project_id: 4, status: 'pending_payment', note: 'Pesanan dibuat, menunggu pembayaran.', created_at: daysAgo(2, 11) },
      { id: 12, project_id: 4, status: 'pending_verification', note: 'Bukti pembayaran diunggah, menunggu verifikasi admin.', created_at: daysAgo(2, 12) },
      { id: 13, project_id: 5, status: 'pending_payment', note: 'Pesanan dibuat, menunggu pembayaran.', created_at: daysAgo(20, 13) },
      { id: 14, project_id: 5, status: 'payment_verified', note: 'Pembayaran diverifikasi.', created_at: daysAgo(19, 15) },
      { id: 15, project_id: 5, status: 'in_progress', note: 'Audit dan optimasi on-page dimulai.', created_at: daysAgo(16, 10) },
      { id: 16, project_id: 5, status: 'review', note: 'Laporan SEO bulan pertama siap direview.', created_at: daysAgo(10, 11) }
    ];

    const settings = {
      site_name: 'NekoDigital',
      site_tagline: 'Digital Solution for UMKM',
      site_email: 'hello@nekodigital.id',
      site_phone: '+62 812-3456-7890',
      site_address: 'Jl. Digital No. 1, Jakarta, Indonesia',
      wa_number: '6283879852282',
      qris_note: 'Scan QRIS di atas, lalu unggah bukti pembayaran. Nominal harus sesuai total invoice.',
      qris_image: ''
    };

    return {
      version: DB_VERSION,
      seeded_at: now.toISOString(),
      users: users,
      services: services,
      packages: packages,
      orders: orders,
      order_items: orderItems,
      invoices: invoices,
      payments: payments,
      projects: projects,
      project_updates: projectUpdates,
      portfolios: portfolios,
      testimonials: testimonials,
      banks: banks,
      settings: settings,
      payment_methods: [
        { id: 1, code: 'qris', name: 'QRIS', is_active: true },
        { id: 2, code: 'bank_transfer', name: 'Transfer Bank', is_active: true },
        { id: 3, code: 'ewallet', name: 'E-Wallet', is_active: true }
      ]
    };
  }

  /* ------------------------------- load ---------------------------------- */
  let db;
  function loadDb() {
    try {
      const raw = storage.getItem(DB_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.version === DB_VERSION && Array.isArray(parsed.users)) {
          return parsed;
        }
      }
    } catch (e) { /* korup -> reseed */ }
    const seeded = createSeed();
    try { storage.setItem(DB_KEY, JSON.stringify(seeded)); } catch (e) { /* ignore */ }
    return seeded;
  }
  db = loadDb();

  function save() {
    try { storage.setItem(DB_KEY, JSON.stringify(db)); } catch (e) { /* ignore */ }
  }

  function nextId(list) { return uid(list); }

  /* ------------------------------ session -------------------------------- */
  function getSession() {
    try {
      const raw = storage.getItem(SESSION_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }
  function setSession(userId) {
    try { storage.setItem(SESSION_KEY, JSON.stringify({ user_id: Number(userId), at: new Date().toISOString() })); } catch (e) { /* ignore */ }
  }
  function clearSession() {
    try { storage.removeItem(SESSION_KEY); } catch (e) { /* ignore */ }
  }
  function currentUser() {
    const session = getSession();
    if (!session) return null;
    const user = db.users.find((u) => Number(u.id) === Number(session.user_id));
    if (!user) { clearSession(); return null; }
    return user;
  }
  function isAdmin() {
    const user = currentUser();
    return !!user && user.role === 'admin';
  }
  function login(email, password) {
    const mail = String(email || '').trim().toLowerCase();
    const user = db.users.find((u) => String(u.email).toLowerCase() === mail && u.password === password);
    if (!user) return null;
    setSession(user.id);
    return user;
  }
  function logout() { clearSession(); }
  function register(payload) {
    const email = String(payload.email || '').trim().toLowerCase();
    if (!email || !payload.password) return { error: 'Email dan password wajib diisi.' };
    if (payload.password.length < 6) return { error: 'Password minimal 6 karakter.' };
    if (db.users.some((u) => String(u.email).toLowerCase() === email)) {
      return { error: 'Email sudah terdaftar. Silakan login.' };
    }
    const user = {
      id: nextId(db.users),
      name: String(payload.name || '').trim(),
      email: email,
      password: String(payload.password),
      role: 'customer',
      phone: payload.phone || '',
      company_name: payload.company_name || '',
      address: payload.address || '',
      created_at: new Date().toISOString()
    };
    if (!user.name) return { error: 'Nama lengkap wajib diisi.' };
    db.users.push(user);
    save();
    setSession(user.id);
    return { user: user };
  }
  function updateProfile(data) {
    const user = currentUser();
    if (!user) return null;
    user.name = String(data.name || user.name).trim();
    user.phone = data.phone || '';
    user.company_name = data.company_name || '';
    user.address = data.address || '';
    save();
    return user;
  }

  /* ------------------------------ queries -------------------------------- */
  function getUser(id) { return db.users.find((u) => Number(u.id) === Number(id)) || null; }
  function userOrders(userId) {
    return db.orders.filter((o) => Number(o.user_id) === Number(userId)).slice().sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  }
  function allOrders() {
    return db.orders.slice().sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  }
  function getOrder(idOrNumber) {
    if (idOrNumber === undefined || idOrNumber === null || idOrNumber === '') return null;
    return db.orders.find((o) => Number(o.id) === Number(idOrNumber) || o.order_number === String(idOrNumber)) || null;
  }
  function getInvoiceByOrder(orderId) {
    return db.invoices.find((i) => Number(i.order_id) === Number(orderId)) || null;
  }
  function getItems(orderId) {
    return db.order_items.filter((i) => Number(i.order_id) === Number(orderId));
  }
  function getProjectByOrder(orderId) {
    return db.projects.find((p) => Number(p.order_id) === Number(orderId)) || null;
  }
  function getProjectUpdates(projectId) {
    return db.project_updates.filter((u) => Number(u.project_id) === Number(projectId))
      .slice().sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
  }
  function getPaymentsByOrder(orderId) {
    return db.payments.filter((p) => Number(p.order_id) === Number(orderId))
      .slice().sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  }
  function getPayment(id) { return db.payments.find((p) => Number(p.id) === Number(id)) || null; }
  function userInvoices(userId) {
    const ids = db.orders.filter((o) => Number(o.user_id) === Number(userId)).map((o) => Number(o.id));
    return db.invoices.filter((i) => ids.includes(Number(i.order_id)))
      .slice().sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  }
  function userProjects(userId) {
    const ids = db.orders.filter((o) => Number(o.user_id) === Number(userId)).map((o) => Number(o.id));
    return db.projects.filter((p) => ids.includes(Number(p.order_id)))
      .slice().sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  }
  function activeServices() {
    return db.services.filter((s) => s.is_active !== false).slice().sort((a, b) => Number(a.id) - Number(b.id));
  }
  function allServices() {
    return db.services.slice().sort((a, b) => Number(b.id) - Number(a.id));
  }
  function getService(id) { return db.services.find((s) => Number(s.id) === Number(id)) || null; }
  function getServiceBySlug(slug) {
    return db.services.find((s) => s.slug === slug) || db.services.find((s) => String(s.id) === String(slug)) || null;
  }
  function getServicePackages(serviceId) {
    return db.packages.filter((p) => Number(p.service_id) === Number(serviceId) && p.is_active !== false)
      .slice().sort((a, b) => Number(a.price) - Number(b.price));
  }
  function allPackages() {
    return db.packages.slice().sort((a, b) => Number(b.id) - Number(a.id));
  }
  function getPackage(id) { return db.packages.find((p) => Number(p.id) === Number(id)) || null; }
  function portfolios() {
    return db.portfolios.filter((p) => p.is_active !== false).slice().sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  }
  function testimonials() {
    return db.testimonials.filter((t) => t.is_active !== false).slice().sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  }
  function banks() { return db.banks.slice().sort((a, b) => Number(b.id) - Number(a.id)); }
  function settings() { return db.settings; }
  function customers() {
    return db.users.filter((u) => u.role === 'customer').slice()
      .sort((a, b) => Number(b.id) - Number(a.id));
  }
  function admins() {
    return db.users.filter((u) => u.role === 'admin' || u.role === 'superadmin');
  }

  /* --------------------------- order operations -------------------------- */
  function createOrder(payload) {
    const user = currentUser();
    if (!user) return null;
    const service = getService(payload.service_id);
    if (!service) return { error: 'Layanan tidak ditemukan.' };
    const pack = payload.package_id ? getPackage(payload.package_id) : null;
    if (pack && Number(pack.service_id) !== Number(service.id)) {
      return { error: 'Paket tidak sesuai dengan layanan yang dipilih.' };
    }
    const price = pack ? Number(pack.price) : Number(service.price);
    const extra = Number(payload.extra_fee || 0);
    const discount = Number(payload.discount || 0);
    const total = price + extra - discount;
    const createdAt = new Date().toISOString();
    const orderId = nextId(db.orders);
    const order = {
      id: orderId,
      user_id: user.id,
      order_number: orderNumberFor(createdAt, orderId),
      customer_name: payload.customer_name || user.name,
      customer_email: payload.customer_email || user.email,
      customer_phone: payload.customer_phone || user.phone || '',
      company_name: payload.company_name || user.company_name || '',
      address: payload.address || user.address || '',
      subtotal: price,
      extra_fee: extra,
      discount: discount,
      total: total,
      status: 'pending_payment',
      notes: payload.notes || '',
      created_at: createdAt
    };
    db.orders.push(order);
    db.order_items.push({
      id: nextId(db.order_items),
      order_id: order.id,
      service_id: service.id,
      package_id: pack ? pack.id : null,
      service_name: service.name,
      package_name: pack ? pack.name : null,
      price: price,
      requirements: payload.requirements || '',
      created_at: createdAt
    });
    const invoiceId = nextId(db.invoices);
    db.invoices.push({
      id: invoiceId,
      order_id: order.id,
      invoice_number: invoiceNumberFor(createdAt, invoiceId),
      invoice_date: dateOnly(createdAt),
      due_date: dateOnly(addDays(createdAt, 7)),
      total: total,
      payment_status: 'unpaid',
      work_status: 'pending_payment',
      payment_method: null,
      created_at: createdAt
    });
    const projectId = nextId(db.projects);
    db.projects.push({
      id: projectId,
      order_id: order.id,
      title: service.name + (pack ? ' - ' + pack.name : ''),
      status: 'pending_payment',
      description: null,
      created_at: createdAt
    });
    db.project_updates.push({
      id: nextId(db.project_updates),
      project_id: projectId,
      status: 'pending_payment',
      note: 'Pesanan dibuat, menunggu pembayaran.',
      created_at: createdAt
    });
    save();
    return order;
  }

  function submitPaymentProof(orderId, payload) {
    const order = getOrder(orderId);
    if (!order) return { error: 'Pesanan tidak ditemukan.' };
    const invoice = getInvoiceByOrder(order.id);
    const now = new Date().toISOString();
    const payment = {
      id: nextId(db.payments),
      order_id: order.id,
      invoice_id: invoice ? invoice.id : null,
      method: payload.method || 'bank_transfer',
      amount: Number(payload.amount || order.total),
      status: 'pending_verification',
      proof_file: payload.proof || null,
      notes: payload.notes || '',
      verified_at: null,
      created_at: now
    };
    db.payments.push(payment);
    order.status = 'pending_verification';
    if (invoice) {
      invoice.payment_status = 'pending_verification';
      invoice.payment_method = payment.method;
      invoice.work_status = 'pending_verification';
    }
    const project = getProjectByOrder(order.id);
    if (project) {
      project.status = 'pending_verification';
      db.project_updates.push({
        id: nextId(db.project_updates),
        project_id: project.id,
        status: 'pending_verification',
        note: 'Bukti pembayaran diunggah, menunggu verifikasi admin.',
        created_at: now
      });
    }
    save();
    return payment;
  }

  function markOrderPaid(orderId, method, amount) {
    const order = getOrder(orderId);
    if (!order) return null;
    const invoice = getInvoiceByOrder(order.id);
    const now = new Date().toISOString();
    const existing = db.payments.find((p) => Number(p.order_id) === Number(order.id) && p.status === 'pending_verification');
    let payment = existing;
    if (payment) {
      payment.status = 'verified';
      payment.verified_at = now;
      payment.method = method || payment.method;
      payment.amount = Number(amount || payment.amount || order.total);
    } else {
      payment = {
        id: nextId(db.payments),
        order_id: order.id,
        invoice_id: invoice ? invoice.id : null,
        method: method || 'qris',
        amount: Number(amount || order.total),
        status: 'verified',
        proof_file: null,
        notes: 'Pembayaran demo (tanpa gateway).',
        verified_at: now,
        created_at: now
      };
      db.payments.push(payment);
    }
    order.status = 'paid';
    if (invoice) {
      invoice.payment_status = 'paid';
      invoice.work_status = 'payment_verified';
      invoice.payment_method = method || invoice.payment_method || 'qris';
    }
    const project = getProjectByOrder(order.id);
    if (project) {
      project.status = 'payment_verified';
      db.project_updates.push({
        id: nextId(db.project_updates),
        project_id: project.id,
        status: 'payment_verified',
        note: 'Pembayaran diterima dan diverifikasi.',
        created_at: now
      });
    }
    save();
    return payment;
  }

  function approvePayment(paymentId) {
    const payment = getPayment(paymentId);
    if (!payment) return null;
    const order = getOrder(payment.order_id);
    const invoice = getInvoiceByOrder(payment.order_id);
    const now = new Date().toISOString();
    payment.status = 'verified';
    payment.verified_at = now;
    if (order) order.status = 'paid';
    if (invoice) {
      invoice.payment_status = 'paid';
      invoice.work_status = 'payment_verified';
      invoice.payment_method = payment.method;
    }
    if (order) {
      const project = getProjectByOrder(order.id);
      if (project) {
        project.status = 'payment_verified';
        db.project_updates.push({
          id: nextId(db.project_updates),
          project_id: project.id,
          status: 'payment_verified',
          note: 'Pembayaran diverifikasi oleh admin.',
          created_at: now
        });
      }
    }
    save();
    return payment;
  }

  function rejectPayment(paymentId, notes) {
    const payment = getPayment(paymentId);
    if (!payment) return null;
    const order = getOrder(payment.order_id);
    const invoice = getInvoiceByOrder(payment.order_id);
    const now = new Date().toISOString();
    payment.status = 'rejected';
    payment.notes = notes || payment.notes || '';
    payment.verified_at = now;
    if (order) order.status = 'pending_payment';
    if (invoice) {
      invoice.payment_status = 'unpaid';
      invoice.work_status = 'pending_payment';
    }
    if (order) {
      const project = getProjectByOrder(order.id);
      if (project) {
        project.status = 'pending_payment';
        db.project_updates.push({
          id: nextId(db.project_updates),
          project_id: project.id,
          status: 'pending_payment',
          note: 'Bukti pembayaran ditolak.' + (notes ? ' Alasan: ' + notes : ''),
          created_at: now
        });
      }
    }
    save();
    return payment;
  }

  function updateOrderStatus(orderId, status, note) {
    const order = getOrder(orderId);
    if (!order) return null;
    const now = new Date().toISOString();
    order.status = status;
    const invoice = getInvoiceByOrder(order.id);
    if (invoice) invoice.work_status = status;
    const project = getProjectByOrder(order.id);
    if (project) {
      project.status = status;
      db.project_updates.push({
        id: nextId(db.project_updates),
        project_id: project.id,
        status: status,
        note: note || '',
        created_at: now
      });
    }
    save();
    return order;
  }

  /* ----------------------------- service CRUD ---------------------------- */
  function addService(data) {
    const name = String(data.name || '').trim();
    if (!name) return { error: 'Nama layanan wajib diisi.' };
    const item = {
      id: nextId(db.services),
      name: name,
      slug: slugify(name) + '-' + Math.floor(100 + Math.random() * 900),
      description: data.description || '',
      price: parseNumber(data.price),
      estimate: data.estimate || '',
      icon: data.icon || '✨',
      features: data.features || [],
      is_active: data.is_active !== false,
      created_at: new Date().toISOString()
    };
    db.services.push(item);
    save();
    return item;
  }
  function updateService(id, data) {
    const item = getService(id);
    if (!item) return null;
    item.name = String(data.name || item.name).trim();
    item.description = data.description !== undefined ? data.description : item.description;
    item.price = data.price !== undefined ? parseNumber(data.price) : item.price;
    item.estimate = data.estimate !== undefined ? data.estimate : item.estimate;
    item.icon = data.icon || item.icon;
    if (data.features !== undefined) item.features = data.features;
    if (data.is_active !== undefined) item.is_active = data.is_active;
    save();
    return item;
  }
  function deleteService(id) {
    const exists = getService(id);
    if (!exists) return false;
    db.services = db.services.filter((s) => Number(s.id) !== Number(id));
    db.packages = db.packages.filter((p) => Number(p.service_id) !== Number(id));
    save();
    return true;
  }

  /* ----------------------------- package CRUD ---------------------------- */
  function addPackage(data) {
    if (!getService(data.service_id)) return { error: 'Pilih layanan terlebih dahulu.' };
    if (!data.name) return { error: 'Nama paket wajib diisi.' };
    const item = {
      id: nextId(db.packages),
      service_id: Number(data.service_id),
      name: String(data.name).trim(),
      price: parseNumber(data.price),
      estimate: data.estimate || '',
      features: data.features || [],
      is_active: true,
      created_at: new Date().toISOString()
    };
    db.packages.push(item);
    save();
    return item;
  }
  function deletePackage(id) {
    const exists = getPackage(id);
    if (!exists) return false;
    db.packages = db.packages.filter((p) => Number(p.id) !== Number(id));
    save();
    return true;
  }

  /* ---------------------------- portfolio CRUD --------------------------- */
  const TONES = ['g1', 'g2', 'g3', 'g4', 'g5', 'g6'];
  function addPortfolio(data) {
    if (!String(data.title || '').trim()) return { error: 'Judul portfolio wajib diisi.' };
    const item = {
      id: nextId(db.portfolios),
      title: String(data.title).trim(),
      slug: slugify(data.title) + '-' + Math.floor(100 + Math.random() * 900),
      category: data.category || 'Website',
      tone: TONES[(db.portfolios.length) % TONES.length],
      description: data.description || '',
      image: data.image || '',
      url: data.url || '#',
      is_active: true,
      created_at: new Date().toISOString()
    };
    db.portfolios.push(item);
    save();
    return item;
  }
  function deletePortfolio(id) {
    const exists = db.portfolios.find((p) => Number(p.id) === Number(id));
    if (!exists) return false;
    db.portfolios = db.portfolios.filter((p) => Number(p.id) !== Number(id));
    save();
    return true;
  }

  /* ------------------------------ bank CRUD ------------------------------ */
  function addBank(data) {
    if (!data.bank_name || !data.account_number || !data.account_holder) {
      return { error: 'Nama bank, nomor rekening, dan pemilik wajib diisi.' };
    }
    const item = {
      id: nextId(db.banks),
      bank_name: String(data.bank_name).trim(),
      account_number: String(data.account_number).trim(),
      account_holder: String(data.account_holder).trim(),
      is_active: true,
      created_at: new Date().toISOString()
    };
    db.banks.push(item);
    save();
    return item;
  }
  function deleteBank(id) {
    const exists = db.banks.find((b) => Number(b.id) === Number(id));
    if (!exists) return false;
    db.banks = db.banks.filter((b) => Number(b.id) !== Number(id));
    save();
    return true;
  }

  /* ------------------------------ settings ------------------------------- */
  function saveSettings(data) {
    Object.keys(data).forEach((key) => { db.settings[key] = data[key]; });
    save();
    return db.settings;
  }
  function saveQris(image, note) {
    if (image !== undefined && image !== null) db.settings.qris_image = image;
    if (note !== undefined) db.settings.qris_note = note;
    save();
    return db.settings;
  }

  /* -------------------------------- stats -------------------------------- */
  function customerStats(userId) {
    const orders = userOrders(userId);
    return {
      total: orders.length,
      pending: orders.filter((o) => o.status === 'pending_payment').length,
      in_progress: orders.filter((o) => ['paid', 'payment_verified', 'waiting_brief', 'in_progress', 'review', 'revision'].includes(o.status)).length,
      completed: orders.filter((o) => o.status === 'completed').length,
      total_spent: orders.filter((o) => !['pending_payment', 'cancelled'].includes(o.status)).reduce((sum, o) => sum + Number(o.total), 0)
    };
  }
  function adminStats() {
    const orders = db.orders;
    return {
      orders: orders.length,
      pending_payment: orders.filter((o) => o.status === 'pending_payment').length,
      in_progress: orders.filter((o) => o.status === 'in_progress').length,
      completed: orders.filter((o) => o.status === 'completed').length,
      revenue: orders.filter((o) => o.status !== 'pending_payment' && o.status !== 'cancelled').reduce((sum, o) => sum + Number(o.total), 0),
      customers: customers().length,
      pending_verification: orders.filter((o) => ['pending_verification'].includes(o.status)).length
    };
  }
  function monthlyReport() {
    const map = {};
    db.orders.forEach((o) => {
      const d = new Date(o.created_at);
      const key = d.getFullYear() + '-' + pad(d.getMonth() + 1);
      if (!map[key]) map[key] = { month: key, count: 0, total: 0 };
      map[key].count += 1;
      map[key].total += Number(o.total);
    });
    return Object.values(map).sort((a, b) => (a.month < b.month ? 1 : -1)).slice(0, 12);
  }
  function totalRevenue() {
    return db.orders.filter((o) => o.status !== 'pending_payment' && o.status !== 'cancelled')
      .reduce((sum, o) => sum + Number(o.total), 0);
  }

  /* -------------------------------- misc --------------------------------- */
  function resetDemo() {
    db = createSeed();
    save();
    clearSession();
    return db;
  }
  function isPaid(order) {
    if (!order) return false;
    if (order.status === 'paid' || order.status === 'payment_verified' || ['waiting_brief', 'in_progress', 'review', 'revision', 'completed'].includes(order.status)) return true;
    const invoice = getInvoiceByOrder(order.id);
    return !!invoice && invoice.payment_status === 'paid';
  }

  /* ------------------------------- expose -------------------------------- */
  window.NekoStore = {
    // meta
    storageAvailable: storage === window.localStorage,
    resetDemo: resetDemo,
    // helpers
    money: money,
    moneyPlain: moneyPlain,
    parseNumber: parseNumber,
    formatDate: formatDate,
    formatDateTime: formatDateTime,
    formatDateInput: formatDateInput,
    dateOnly: dateOnly,
    addDays: addDays,
    initials: initials,
    slugify: slugify,
    statusInfo: statusInfo,
    paymentStatusInfo: paymentStatusInfo,
    paymentMethods: PAYMENT_METHODS,
    statuses: STATUS,
    paymentStatuses: PAYMENT_STATUS,
    demoProof: demoProof,
    // session/auth
    currentUser: currentUser,
    isAdmin: isAdmin,
    login: login,
    logout: logout,
    register: register,
    updateProfile: updateProfile,
    // reads
    getUser: getUser,
    userOrders: userOrders,
    allOrders: allOrders,
    getOrder: getOrder,
    getInvoiceByOrder: getInvoiceByOrder,
    getItems: getItems,
    getProjectByOrder: getProjectByOrder,
    getProjectUpdates: getProjectUpdates,
    getPaymentsByOrder: getPaymentsByOrder,
    getPayment: getPayment,
    userInvoices: userInvoices,
    userProjects: userProjects,
    activeServices: activeServices,
    allServices: allServices,
    getService: getService,
    getServiceBySlug: getServiceBySlug,
    getServicePackages: getServicePackages,
    allPackages: allPackages,
    getPackage: getPackage,
    portfolios: portfolios,
    testimonials: testimonials,
    banks: banks,
    settings: settings,
    customers: customers,
    admins: admins,
    isPaid: isPaid,
    // writes
    createOrder: createOrder,
    submitPaymentProof: submitPaymentProof,
    markOrderPaid: markOrderPaid,
    approvePayment: approvePayment,
    rejectPayment: rejectPayment,
    updateOrderStatus: updateOrderStatus,
    addService: addService,
    updateService: updateService,
    deleteService: deleteService,
    addPackage: addPackage,
    deletePackage: deletePackage,
    addPortfolio: addPortfolio,
    deletePortfolio: deletePortfolio,
    addBank: addBank,
    deleteBank: deleteBank,
    saveSettings: saveSettings,
    saveQris: saveQris,
    // stats
    customerStats: customerStats,
    adminStats: adminStats,
    monthlyReport: monthlyReport,
    totalRevenue: totalRevenue
  };
})();
