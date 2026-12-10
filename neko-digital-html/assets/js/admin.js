/* ==========================================================================
   NekoDigital — Admin panel logic
   ========================================================================== */
(function () {
  'use strict';

  const S = window.NekoStore;
  const U = window.NekoUI;
  const esc = U.esc;
  const money = S.money;

  const PAGES = {
    'admin-dashboard': { title: 'Dashboard', active: 'dashboard', render: renderDashboard },
    'admin-customers': { title: 'Data Pelanggan', active: 'customers', render: renderCustomers },
    'admin-services': { title: 'Data Layanan', active: 'services', render: renderServices },
    'admin-packages': { title: 'Paket Harga', active: 'packages', render: renderPackages },
    'admin-orders': { title: 'Pesanan', active: 'orders', render: renderOrders },
    'admin-order': { title: 'Detail Pesanan', active: 'orders', render: renderOrderDetail },
    'admin-invoices': { title: 'Invoice', active: 'invoices', render: renderInvoices },
    'admin-payments': { title: 'Verifikasi Pembayaran', active: 'payments', render: renderPayments },
    'admin-projects': { title: 'Proyek', active: 'projects', render: renderProjects },
    'admin-portfolios': { title: 'Portfolio', active: 'portfolios', render: renderPortfolios },
    'admin-banks': { title: 'Pengaturan Bank', active: 'banks', render: renderBanks },
    'admin-qris': { title: 'Pengaturan QRIS', active: 'qris', render: renderQris },
    'admin-settings': { title: 'Pengaturan Website', active: 'settings', render: renderSettings },
    'admin-reports': { title: 'Laporan Transaksi', active: 'reports', render: renderReports },
    'admin-admins': { title: 'Manajemen Admin', active: 'admins', render: renderAdmins }
  };

  const STATUS_OPTIONS = ['pending_payment', 'pending_verification', 'payment_verified', 'waiting_brief', 'in_progress', 'review', 'revision', 'completed', 'cancelled'];

  function flash(message, type) {
    try {
      window.sessionStorage.setItem('neko_flash', JSON.stringify({ message: message, type: type || 'success', at: Date.now() }));
    } catch (e) { /* ignore */ }
  }
  function consumeFlash() {
    try {
      const raw = window.sessionStorage.getItem('neko_flash');
      if (!raw) return;
      window.sessionStorage.removeItem('neko_flash');
      const data = JSON.parse(raw);
      if (data && data.message && Date.now() - Number(data.at || 0) < 60000) U.toast(data.message, data.type || 'success');
    } catch (e) { /* ignore */ }
  }

  let currentActive = '';

  function navLink(key, page, icon, label) {
    const href = U.url('admin/' + page);
    return '<a class="admin-link' + (key === currentActive ? ' active' : '') + '" href="' + href + '">' +
      U.icon(icon) + '<span>' + label + '</span></a>';
  }

  function mountAdmin(active, title) {
    currentActive = active;
    const user = U.guardAdmin();
    if (!user) return false;
    const s = S.settings();
    const pendingVerify = S.adminStats().pending_verification;
    const sidebar = '<aside class="admin-side" id="adminSide">' +
      '<a class="admin-brand" href="' + U.url('admin/index.html') + '">' +
        '<span class="brand-mark">N</span><span><span class="brand-name">Neko<span style="color:#a78bfa">Digital</span></span><span class="brand-sub">Admin Panel</span></span></a>' +
      '<nav class="admin-nav" aria-label="Navigasi admin">' +
        '<div class="admin-nav-label">Utama</div>' +
        navLink('dashboard', 'index.html', 'grid', 'Dashboard') +
        navLink('orders', 'pesanan.html', 'box', 'Pesanan') +
        navLink('invoices', 'invoice.html', 'invoice', 'Invoice') +
        navLink('payments', 'pembayaran.html', 'credit-card', 'Verifikasi Pembayaran' + (pendingVerify ? ' <span class="badge badge-yellow" style="margin-left:auto">' + pendingVerify + '</span>' : '')) +
        '<div class="admin-nav-label">Data</div>' +
        navLink('customers', 'pelanggan.html', 'users', 'Data Pelanggan') +
        navLink('services', 'layanan.html', 'layers', 'Data Layanan') +
        navLink('packages', 'paket.html', 'shopping-cart', 'Paket Harga') +
        navLink('projects', 'proyek.html', 'tools', 'Proyek') +
        navLink('portfolios', 'portfolio.html', 'image', 'Portfolio') +
        '<div class="admin-nav-label">Pengaturan</div>' +
        navLink('banks', 'bank.html', 'bank', 'Pengaturan Bank') +
        navLink('qris', 'qris.html', 'qr', 'Pengaturan QRIS') +
        navLink('settings', 'pengaturan.html', 'settings', 'Pengaturan Website') +
        navLink('reports', 'laporan.html', 'chart', 'Laporan Transaksi') +
        navLink('admins', 'admin.html', 'shield', 'Manajemen Admin') +
      '</nav>' +
      '<div class="admin-side-foot"><div class="admin-side-user"><span class="avatar">' + esc(S.initials(user.name)) + '</span>' +
        '<div><strong>' + esc(user.name) + '</strong><span>' + esc(user.email) + '</span></div></div>' +
        '<button class="admin-logout" type="button" id="admin-logout">' + U.icon('logout') + ' Logout</button></div>' +
      '</aside>';

    const topbar = '<div class="admin-main"><header class="admin-topbar">' +
      '<div class="flex items-center gap-2"><button class="admin-menu-btn" type="button" id="admin-menu" aria-label="Buka menu">' + U.icon('menu') + '</button>' +
        '<div class="topbar-title">' + esc(title) + '</div></div>' +
      '<div class="topbar-right"><a class="btn btn-outline" href="' + U.url('index.html') + '">' + U.icon('external') + ' Lihat Situs</a>' +
        '<a class="nav-user" href="' + U.url('admin/index.html') + '" title="' + esc(user.name) + '"><span class="avatar">' + esc(S.initials(user.name)) + '</span>' +
        '<span class="nav-user-meta"><span class="nav-user-name">' + esc(user.name) + '</span><span class="nav-user-role">Admin</span></span></a></div>' +
      '</header><main class="admin-content" id="admin-main"></main></div>';

    const root = document.getElementById('admin-root');
    root.innerHTML = '<div class="admin-shell">' + sidebar + topbar + '</div>';

    // mobile menu
    const side = document.getElementById('adminSide');
    const btn = document.getElementById('admin-menu');
    let backdrop = null;
    function closeSide() {
      side.classList.remove('open');
      if (backdrop) { backdrop.remove(); backdrop = null; }
    }
    function openSide() {
      side.classList.add('open');
      backdrop = document.createElement('div');
      backdrop.className = 'admin-backdrop';
      backdrop.addEventListener('click', closeSide);
      document.body.appendChild(backdrop);
    }
    if (btn) btn.addEventListener('click', () => { side.classList.contains('open') ? closeSide() : openSide(); });
    side.querySelectorAll('a').forEach((a) => a.addEventListener('click', closeSide));

    const logout = document.getElementById('admin-logout');
    if (logout) logout.addEventListener('click', () => {
      S.logout();
      window.location.href = U.url('index.html?logout=1');
    });

    consumeFlash();
    return true;
  }

  /* ------------------------------ helpers -------------------------------- */
  function main() { return document.getElementById('admin-main'); }

  function pageHead(title, subtitle, actions) {
    return '<div class="admin-page-head"><div><h1>' + esc(title) + '</h1>' +
      (subtitle ? '<p>' + esc(subtitle) + '</p>' : '') + '</div>' +
      (actions ? '<div class="head-actions">' + actions + '</div>' : '') + '</div>';
  }

  function itemName(order) {
    const items = S.getItems(order.id);
    return items.length ? items[0].service_name + (items[0].package_name ? ' — ' + items[0].package_name : '') : '-';
  }

  function tableWrap(inner) {
    return '<div class="table-wrap">' + inner + '</div>';
  }

  function paymentProofLink(payment) {
    if (!payment.proof_file) return '<span class="text-muted">-</span>';
    return '<a class="link-arrow" href="' + payment.proof_file + '" target="_blank" rel="noopener">' + U.icon('eye') + ' Bukti</a>';
  }

  function ordersTable(orders) {
    if (!orders.length) return U.emptyState('box', 'Belum ada pesanan', 'Pesanan dari pelanggan akan tampil di sini.');
    return tableWrap('<table class="table"><thead><tr><th>No. Pesanan</th><th>Pelanggan</th><th>Layanan</th><th>Status</th><th class="num">Total</th><th class="num">Aksi</th></tr></thead><tbody>' +
      orders.map((o) => '<tr data-status="' + esc(o.status) + '" data-text="' + esc((o.order_number + ' ' + o.customer_name + ' ' + itemName(o)).toLowerCase()) + '">' +
        '<td><a class="text-primary" style="font-weight:600" href="' + U.url('admin/pesanan-detail.html?order=' + o.id) + '">' + esc(o.order_number) + '</a>' +
          '<div class="text-muted" style="font-size:.72rem">' + S.formatDate(o.created_at) + '</div></td>' +
        '<td>' + esc(o.customer_name) + '<div class="text-muted" style="font-size:.72rem">' + esc(o.customer_email) + '</div></td>' +
        '<td>' + esc(itemName(o)) + '</td><td>' + U.badge(o.status) + '</td>' +
        '<td class="num">' + money(o.total) + '</td>' +
        '<td class="num"><a class="btn btn-outline btn-sm" href="' + U.url('admin/pesanan-detail.html?order=' + o.id) + '">Detail</a></td></tr>').join('') +
    '</tbody></table>');
  }

  function openModal(title, bodyHtml, submitLabel, onSubmit) {
    const dialog = document.createElement('dialog');
    dialog.className = 'modal';
    dialog.innerHTML = '<div class="modal-head"><h2>' + esc(title) + '</h2><button class="modal-close" type="button" aria-label="Tutup">&times;</button></div>' +
      '<form id="modal-form"><div class="modal-body">' + bodyHtml + '</div>' +
      '<div class="modal-foot"><button class="btn btn-outline" type="button" data-cancel>Batal</button>' +
      '<button class="btn btn-primary" type="submit">' + esc(submitLabel || 'Simpan') + '</button></div></form>';
    document.body.appendChild(dialog);
    const form = dialog.querySelector('#modal-form');
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const data = new FormData(form);
      const result = onSubmit(data, form);
      if (result !== false) {
        dialog.close();
        dialog.remove();
      }
    });
    dialog.querySelector('.modal-close').addEventListener('click', () => { dialog.close(); dialog.remove(); });
    dialog.querySelector('[data-cancel]').addEventListener('click', () => { dialog.close(); dialog.remove(); });
    dialog.addEventListener('close', () => { if (dialog.parentNode) dialog.remove(); });
    dialog.showModal();
    return dialog;
  }

  /* ------------------------------ dashboard ------------------------------ */
  function renderDashboard() {
    const stats = S.adminStats();
    const orders = S.allOrders();
    const latest = orders.slice(0, 8);
    const pending = orders.filter((o) => ['pending_payment', 'pending_verification'].includes(o.status)).slice(0, 5);
    const cards = [
      { label: 'Pesanan', value: stats.orders, cls: '' },
      { label: 'Menunggu Bayar', value: stats.pending_payment, cls: 'amber' },
      { label: 'Menunggu Verifikasi', value: stats.pending_verification, cls: 'amber' },
      { label: 'Dikerjakan', value: stats.in_progress, cls: 'blue' },
      { label: 'Selesai', value: stats.completed, cls: 'green' },
      { label: 'Pendapatan', value: money(stats.revenue), cls: 'green' }
    ];
    main().innerHTML = pageHead('Dashboard Admin', 'Ringkasan operasional NekoDigital hari ini.', '<a class="btn btn-primary" href="' + U.url('admin/pesanan.html') + '">' + U.icon('box') + ' Kelola Pesanan</a>') +
      '<div class="admin-stats">' + cards.map((c) =>
        '<div class="admin-stat"><div class="label">' + c.label + '</div><div class="value">' + c.value + '</div></div>').join('') + '</div>' +
      '<div class="admin-grid">' +
        '<div class="panel"><div class="panel-head"><h2>Pesanan Terbaru</h2><a class="link-arrow" href="' + U.url('admin/pesanan.html') + '">Lihat semua ' + U.icon('arrow-right') + '</a></div>' +
          '<div class="panel-body p-0">' + ordersTable(latest) + '</div></div>' +
        '<div style="display:grid;gap:18px">' +
          '<div class="panel"><div class="panel-head"><h2>Perlu Tindakan</h2></div><div class="panel-body">' +
            (pending.length ? pending.map((o) =>
              '<a class="order-item" style="margin-bottom:10px;display:flex" href="' + U.url('admin/pesanan-detail.html?order=' + o.id) + '">' +
                '<div class="order-main"><span class="order-icon">' + U.icon(o.status === 'pending_verification' ? 'credit-card' : 'clock') + '</span>' +
                '<div><div class="order-title">' + esc(o.order_number) + '</div><div class="order-sub">' + esc(o.customer_name) + ' &middot; ' + money(o.total) + '</div></div></div>' +
                '<span class="badge ' + S.statusInfo(o.status).badge + '">' + S.statusInfo(o.status).label + '</span></a>').join('') +
              '<a class="btn btn-outline btn-block btn-sm" href="' + U.url('admin/pembayaran.html') + '">Buka Verifikasi Pembayaran</a>'
              : '<div class="text-muted" style="font-size:.86rem">Tidak ada pesanan yang memerlukan tindakan.</div>') +
          '</div></div>' +
          '<div class="panel"><div class="panel-head"><h2>Ringkasan Cepat</h2></div><div class="panel-body">' +
            '<div class="kv">' +
              '<div class="kv-row"><span>Total pelanggan</span><strong>' + stats.customers + '</strong></div>' +
              '<div class="kv-row"><span>Layanan aktif</span><strong>' + S.activeServices().length + '</strong></div>' +
              '<div class="kv-row"><span>Paket harga</span><strong>' + S.allPackages().length + '</strong></div>' +
              '<div class="kv-row"><span>Total pendapatan</span><strong>' + money(S.totalRevenue()) + '</strong></div>' +
            '</div><a class="btn btn-soft btn-block btn-sm" style="margin-top:16px" href="' + U.url('admin/laporan.html') + '">Lihat Laporan</a>' +
          '</div></div>' +
        '</div>' +
      '</div>';
  }

  /* ------------------------------ customers ------------------------------ */
  function renderCustomers() {
    const customers = S.customers();
    main().innerHTML = pageHead('Data Pelanggan', 'Daftar pelanggan yang terdaftar di NekoDigital.',
      '<div class="admin-search">' + U.icon('search') + '<input class="input" id="customer-search" placeholder="Cari nama, email, usaha..."></div>') +
      '<div class="panel"><div class="panel-body p-0" id="customer-table">' +
      (customers.length ? tableWrap('<table class="table"><thead><tr><th>Nama</th><th>Email</th><th>Telepon</th><th>Usaha</th><th>Pesanan</th><th>Bergabung</th></tr></thead><tbody>' +
        customers.map((c) => '<tr data-text="' + esc((c.name + ' ' + c.email + ' ' + (c.phone || '') + ' ' + (c.company_name || '')).toLowerCase()) + '">' +
          '<td><div class="flex items-center gap-2"><span class="avatar" style="width:30px;height:30px;font-size:.72rem">' + esc(S.initials(c.name)) + '</span>' +
          '<strong style="color:var(--ink)">' + esc(c.name) + '</strong></div></td>' +
          '<td>' + esc(c.email) + '</td><td>' + esc(c.phone || '-') + '</td><td>' + esc(c.company_name || '-') + '</td>' +
          '<td>' + S.userOrders(c.id).length + '</td><td>' + S.formatDate(c.created_at) + '</td></tr>').join('') +
      '</tbody></table>') : U.emptyState('users', 'Belum ada pelanggan', 'Pelanggan baru akan tampil di sini.')) +
      '</div></div>';

    const search = document.getElementById('customer-search');
    if (search) {
      search.addEventListener('input', () => {
        const term = search.value.trim().toLowerCase();
        document.querySelectorAll('#customer-table tbody tr').forEach((row) => {
          row.style.display = !term || (row.getAttribute('data-text') || '').includes(term) ? '' : 'none';
        });
      });
    }
  }

  /* ------------------------------ services ------------------------------- */
  function serviceModal(service) {
    const isEdit = !!service;
    const body = '<div class="form-grid">' +
      '<div class="field"><label for="svc-name">Nama Layanan <span class="req">*</span></label><input class="input" id="svc-name" name="name" required value="' + esc(service ? service.name : '') + '"></div>' +
      '<div class="field"><label for="svc-icon">Ikon (emoji)</label><input class="input" id="svc-icon" name="icon" value="' + esc(service ? service.icon : '✨') + '"></div>' +
      '<div class="field"><label for="svc-price">Harga <span class="req">*</span></label><input class="input" id="svc-price" name="price" type="number" min="0" step="1000" required value="' + (service ? Number(service.price) : '') + '"></div>' +
      '<div class="field"><label for="svc-estimate">Estimasi</label><input class="input" id="svc-estimate" name="estimate" placeholder="7-14 hari" value="' + esc(service ? service.estimate : '') + '"></div>' +
      '<div class="field" style="grid-column:1/-1"><label for="svc-description">Deskripsi</label><textarea class="textarea" id="svc-description" name="description">' + esc(service ? service.description : '') + '</textarea></div>' +
      '<div class="field" style="grid-column:1/-1"><label for="svc-features">Fitur (satu per baris)</label><textarea class="textarea" id="svc-features" name="features" placeholder="Responsive design&#10;SEO dasar">' + esc(service ? (service.features || []).join('\n') : '') + '</textarea></div>' +
      '<label class="check-row" style="grid-column:1/-1"><input type="checkbox" name="is_active" ' + (!service || service.is_active ? 'checked' : '') + '> Aktif dan tampil di website</label>' +
      '</div>';
    openModal(isEdit ? 'Edit Layanan' : 'Tambah Layanan', body, isEdit ? 'Simpan Perubahan' : 'Tambah Layanan', (fd) => {
      const data = {
        name: fd.get('name'),
        icon: fd.get('icon') || '✨',
        price: fd.get('price'),
        estimate: fd.get('estimate'),
        description: fd.get('description'),
        features: String(fd.get('features') || '').split('\n').map((f) => f.trim()).filter(Boolean),
        is_active: fd.get('is_active') === 'on'
      };
      if (isEdit) S.updateService(service.id, data); else S.addService(data);
      flash(isEdit ? 'Layanan diperbarui.' : 'Layanan ditambahkan.');
      renderServices();
      U.toast(isEdit ? 'Layanan berhasil diperbarui.' : 'Layanan berhasil ditambahkan.', 'success');
      U.initReveal();
    });
  }

  function renderServices() {
    const services = S.allServices();
    main().innerHTML = pageHead('Data Layanan', 'Kelola layanan yang tampil di website.',
      '<button class="btn btn-primary" type="button" id="add-service">' + U.icon('plus') + ' Tambah Layanan</button>') +
      '<div class="panel"><div class="panel-body p-0">' +
      (services.length ? tableWrap('<table class="table"><thead><tr><th>Layanan</th><th>Harga</th><th>Estimasi</th><th>Paket</th><th>Status</th><th class="num">Aksi</th></tr></thead><tbody>' +
        services.map((s) => '<tr><td><div class="flex items-center gap-2"><span style="font-size:1.15rem">' + esc(s.icon || '✨') + '</span>' +
          '<div><strong style="color:var(--ink)">' + esc(s.name) + '</strong><div class="text-muted" style="font-size:.74rem;max-width:340px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc(s.description || '') + '</div></div></div></td>' +
          '<td>' + money(s.price) + '</td><td>' + esc(s.estimate || '-') + '</td>' +
          '<td>' + S.getServicePackages(s.id).length + ' paket</td>' +
          '<td>' + (s.is_active ? '<span class="badge badge-green">Aktif</span>' : '<span class="badge badge-gray">Nonaktif</span>') + '</td>' +
          '<td><div class="admin-actions"><button class="icon-btn" type="button" title="Edit" data-edit="' + s.id + '">' + U.icon('edit') + '</button>' +
          '<button class="icon-btn danger" type="button" title="Hapus" data-delete="' + s.id + '">' + U.icon('trash') + '</button></div></td></tr>').join('') +
      '</tbody></table>') : U.emptyState('layers', 'Belum ada layanan', 'Tambahkan layanan pertama Anda.')) +
      '</div></div>';

    const add = document.getElementById('add-service');
    if (add) add.addEventListener('click', () => serviceModal(null));
    main().querySelectorAll('[data-edit]').forEach((btn) => {
      btn.addEventListener('click', () => serviceModal(S.getService(btn.getAttribute('data-edit'))));
    });
    main().querySelectorAll('[data-delete]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const service = S.getService(btn.getAttribute('data-delete'));
        if (!service) return;
        if (!window.confirm('Hapus layanan "' + service.name + '"? Paket terkait juga akan dihapus.')) return;
        S.deleteService(service.id);
        U.toast('Layanan dihapus.', 'success');
        renderServices();
      });
    });
  }

  /* ------------------------------ packages ------------------------------- */
  function renderPackages() {
    const services = S.activeServices();
    const packages = S.allPackages();
    main().innerHTML = pageHead('Paket Harga', 'Atur paket tambahan untuk setiap layanan.') +
      '<div class="panel" style="margin-bottom:20px"><div class="panel-head"><h2>Tambah Paket</h2></div><div class="panel-body">' +
        '<form id="package-form" class="admin-form-grid">' +
          '<div class="field"><label for="pkg-service">Layanan <span class="req">*</span></label><select class="select" id="pkg-service" name="service_id" required><option value="">Pilih layanan</option>' +
            services.map((s) => '<option value="' + s.id + '">' + esc(s.name) + '</option>').join('') + '</select></div>' +
          '<div class="field"><label for="pkg-name">Nama Paket <span class="req">*</span></label><input class="input" id="pkg-name" name="name" placeholder="Basic / Pro" required></div>' +
          '<div class="field"><label for="pkg-price">Harga <span class="req">*</span></label><input class="input" id="pkg-price" name="price" type="number" min="0" step="1000" required></div>' +
          '<div class="field"><label for="pkg-estimate">Estimasi</label><input class="input" id="pkg-estimate" name="estimate" placeholder="7 hari"></div>' +
          '<div class="field span-2"><label for="pkg-features">Fitur (satu per baris)</label><textarea class="textarea" id="pkg-features" name="features"></textarea></div>' +
          '<div class="span-2"><button class="btn btn-primary" type="submit">' + U.icon('plus') + ' Tambah Paket</button></div>' +
        '</form></div></div>' +
      '<div class="panel"><div class="panel-body p-0">' +
      (packages.length ? tableWrap('<table class="table"><thead><tr><th>Layanan</th><th>Paket</th><th>Harga</th><th>Estimasi</th><th class="num">Aksi</th></tr></thead><tbody>' +
        packages.map((p) => {
          const svc = S.getService(p.service_id);
          return '<tr><td>' + esc(svc ? svc.name : '-') + '</td><td><strong style="color:var(--ink)">' + esc(p.name) + '</strong>' +
            '<div class="text-muted" style="font-size:.74rem">' + esc((p.features || []).join(', ')) + '</div></td>' +
            '<td>' + money(p.price) + '</td><td>' + esc(p.estimate || '-') + '</td>' +
            '<td><div class="admin-actions"><button class="icon-btn danger" type="button" title="Hapus paket" data-delete="' + p.id + '">' + U.icon('trash') + '</button></div></td></tr>';
        }).join('') + '</tbody></table>') : U.emptyState('shopping-cart', 'Belum ada paket', 'Tambahkan paket harga melalui formulir di atas.')) +
      '</div></div>';

    const form = document.getElementById('package-form');
    if (form) form.addEventListener('submit', (event) => {
      event.preventDefault();
      const fd = new FormData(form);
      const result = S.addPackage({
        service_id: fd.get('service_id'),
        name: fd.get('name'),
        price: fd.get('price'),
        estimate: fd.get('estimate'),
        features: String(fd.get('features') || '').split('\n').map((f) => f.trim()).filter(Boolean)
      });
      if (result && result.error) { U.toast(result.error, 'error'); return; }
      U.toast('Paket berhasil ditambahkan.', 'success');
      renderPackages();
    });
    main().querySelectorAll('[data-delete]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!window.confirm('Hapus paket ini?')) return;
        S.deletePackage(btn.getAttribute('data-delete'));
        U.toast('Paket dihapus.', 'success');
        renderPackages();
      });
    });
  }

  /* ------------------------------- orders -------------------------------- */
  function renderOrders() {
    const orders = S.allOrders();
    const tabs = [
      { key: 'all', label: 'Semua', count: orders.length },
      { key: 'pending_payment', label: 'Menunggu Bayar', count: orders.filter((o) => o.status === 'pending_payment').length },
      { key: 'pending_verification', label: 'Verifikasi', count: orders.filter((o) => o.status === 'pending_verification').length },
      { key: 'in_progress', label: 'Dikerjakan', count: orders.filter((o) => o.status === 'in_progress').length },
      { key: 'completed', label: 'Selesai', count: orders.filter((o) => o.status === 'completed').length }
    ];
    main().innerHTML = pageHead('Pesanan', 'Semua pesanan pelanggan NekoDigital.',
      '<div class="admin-search">' + U.icon('search') + '<input class="input" id="order-search" placeholder="Cari pesanan..."></div>') +
      '<div class="filter-tabs" id="admin-order-tabs" style="margin-bottom:16px">' + tabs.map((t, i) =>
        '<button class="filter-tab' + (i === 0 ? ' active' : '') + '" type="button" data-filter="' + t.key + '">' + t.label + '<span class="count">' + t.count + '</span></button>').join('') + '</div>' +
      '<div class="panel"><div class="panel-body p-0" id="admin-orders-table">' + ordersTable(orders) + '</div></div>';

    let filter = 'all';
    const search = document.getElementById('order-search');
    function apply() {
      const term = (search ? search.value : '').trim().toLowerCase();
      document.querySelectorAll('#admin-orders-table tbody tr').forEach((row) => {
        const statusOk = filter === 'all' || row.getAttribute('data-status') === filter;
        const textOk = !term || (row.getAttribute('data-text') || '').includes(term);
        row.style.display = statusOk && textOk ? '' : 'none';
      });
    }
    if (search) search.addEventListener('input', apply);
    document.querySelectorAll('#admin-order-tabs [data-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        filter = btn.getAttribute('data-filter');
        document.querySelectorAll('#admin-order-tabs .filter-tab').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        apply();
      });
    });
  }

  function renderOrderDetail() {
    const order = S.getOrder(U.qs('order'));
    if (!order) {
      main().innerHTML = pageHead('Detail Pesanan') + U.emptyState('alert', 'Pesanan tidak ditemukan', 'Kembali ke daftar pesanan.',
        '<a class="btn btn-primary" href="' + U.url('admin/pesanan.html') + '">Daftar Pesanan</a>');
      return;
    }
    const invoice = S.getInvoiceByOrder(order.id);
    const items = S.getItems(order.id);
    const payments = S.getPaymentsByOrder(order.id);
    const project = S.getProjectByOrder(order.id);
    const updates = project ? S.getProjectUpdates(project.id) : [];

    main().innerHTML = '<a class="back-link" href="' + U.url('admin/pesanan.html') + '">' + U.icon('arrow-left') + ' Kembali ke pesanan</a>' +
      pageHead('Detail Pesanan', order.order_number + ' · ' + S.formatDate(order.created_at)) +
      '<div class="admin-split">' +
        '<div class="panel"><div class="panel-head"><h2>Info Pelanggan</h2>' + U.badge(order.status) + '</div><div class="panel-body">' +
          '<div class="kv">' +
            '<div class="kv-row"><span>Nama</span><strong>' + esc(order.customer_name) + '</strong></div>' +
            '<div class="kv-row"><span>Email</span><strong>' + esc(order.customer_email) + '</strong></div>' +
            '<div class="kv-row"><span>Telepon</span><strong>' + esc(order.customer_phone || '-') + '</strong></div>' +
            '<div class="kv-row"><span>Usaha</span><strong>' + esc(order.company_name || '-') + '</strong></div>' +
            '<div class="kv-row"><span>Alamat</span><strong>' + esc(order.address || '-') + '</strong></div>' +
            '<div class="kv-row"><span>Catatan</span><strong>' + esc(order.notes || '-') + '</strong></div>' +
          '</div>' +
          '<hr class="divider"><h3 style="font-size:.92rem;margin-bottom:10px">Layanan</h3>' +
          items.map((item) => '<div class="order-item" style="margin-bottom:8px">' +
            '<div class="order-main"><span class="order-icon">' + U.icon('layers') + '</span><div><div class="order-title">' + esc(item.service_name) + '</div>' +
            '<div class="order-sub">' + esc(item.package_name || 'Tanpa paket') + (item.requirements ? ' · ' + esc(item.requirements) : '') + '</div></div></div>' +
            '<strong>' + money(item.price) + '</strong></div>').join('') +
          '<div class="kv" style="margin-top:14px">' +
            '<div class="kv-row"><span>Invoice</span><strong>' + esc(invoice ? invoice.invoice_number : '-') + '</strong></div>' +
            '<div class="kv-row"><span>Status bayar</span><strong>' + (invoice ? S.paymentStatusInfo(invoice.payment_status).label : '-') + '</strong></div>' +
            '<div class="kv-row"><span>Total</span><strong style="color:var(--primary);font-size:1.05rem">' + money(order.total) + '</strong></div>' +
          '</div>' +
        '</div></div>' +
        '<div style="display:grid;gap:18px">' +
          '<div class="panel"><div class="panel-head"><h2>Ubah Status Pengerjaan</h2></div><div class="panel-body">' +
            '<form id="status-form">' +
              '<div class="field"><label for="order-status">Status</label><select class="select" id="order-status" name="status">' +
                STATUS_OPTIONS.map((st) => '<option value="' + st + '"' + (order.status === st ? ' selected' : '') + '>' + esc(S.statusInfo(st).label) + '</option>').join('') +
              '</select></div>' +
              '<div class="field" style="margin-top:12px"><label for="order-note">Catatan progres</label><textarea class="textarea" id="order-note" name="note" placeholder="Catatan untuk pelanggan (opsional)"></textarea></div>' +
              '<button class="btn btn-primary btn-block" type="submit" style="margin-top:14px">' + U.icon('refresh') + ' Update Status</button>' +
            '</form></div></div>' +
          '<div class="panel"><div class="panel-head"><h2>Bukti Pembayaran</h2><span class="badge badge-gray">' + payments.length + '</span></div><div class="panel-body">' +
            (payments.length ? payments.map((pay) =>
              '<div style="border:1px solid var(--line-2);border-radius:12px;padding:14px;margin-bottom:10px">' +
                '<div class="flex items-center justify-between gap-2 flex-wrap" style="font-size:.82rem"><strong>' + esc(S.paymentMethods[pay.method] || pay.method) + '</strong>' + U.paymentBadge(pay.status) + '</div>' +
                '<div class="text-muted" style="font-size:.78rem;margin-top:4px">' + money(pay.amount) + ' · ' + S.formatDateTime(pay.created_at) + '</div>' +
                (pay.notes ? '<div class="text-muted" style="font-size:.76rem;margin-top:4px">' + esc(pay.notes) + '</div>' : '') +
                '<div class="flex gap-2 flex-wrap" style="margin-top:10px">' + paymentProofLink(pay) +
                  (pay.status === 'pending_verification'
                    ? '<button class="btn btn-green btn-sm" type="button" data-approve="' + pay.id + '">Setujui</button>' +
                      '<button class="btn btn-danger-soft btn-sm" type="button" data-reject="' + pay.id + '">Tolak</button>'
                    : '') +
                '</div></div>').join('') : '<div class="text-muted" style="font-size:.86rem">Belum ada pembayaran.</div>') +
          '</div></div>' +
        '</div>' +
      '</div>' +
      (project ? '<div class="panel" style="margin-top:20px"><div class="panel-head"><h2>Riwayat Proyek</h2>' + U.badge(project.status) + '</div><div class="panel-body">' +
        '<div class="timeline">' + updates.map((u, i) =>
          '<div class="timeline-item' + (i === updates.length - 1 ? '' : ' done') + '"><span class="timeline-dot"></span>' +
          '<h4>' + esc(S.statusInfo(u.status).label) + '</h4><div class="time">' + S.formatDateTime(u.created_at) + '</div>' +
          (u.note ? '<p>' + esc(u.note) + '</p>' : '') + '</div>').join('') + '</div></div></div>' : '');

    const statusForm = document.getElementById('status-form');
    if (statusForm) statusForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const status = document.getElementById('order-status').value;
      const note = document.getElementById('order-note').value;
      S.updateOrderStatus(order.id, status, note);
      flash('Status pesanan diperbarui.');
      U.toast('Status pesanan berhasil diperbarui.', 'success');
      renderOrderDetail();
    });
    main().querySelectorAll('[data-approve]').forEach((btn) => btn.addEventListener('click', () => {
      if (!window.confirm('Setujui pembayaran ini? Pesanan akan ditandai lunas.')) return;
      S.approvePayment(btn.getAttribute('data-approve'));
      U.toast('Pembayaran disetujui.', 'success');
      renderOrderDetail();
    }));
    main().querySelectorAll('[data-reject]').forEach((btn) => btn.addEventListener('click', () => {
      const reason = window.prompt('Alasan penolakan bukti pembayaran:', 'Bukti tidak sesuai / nominal tidak cocok');
      if (reason === null) return;
      S.rejectPayment(btn.getAttribute('data-reject'), reason);
      U.toast('Bukti pembayaran ditolak.', 'info');
      renderOrderDetail();
    }));
  }

  /* ------------------------------- invoices ------------------------------ */
  function renderInvoices() {
    const invoices = S.allOrders().map((o) => S.getInvoiceByOrder(o.id)).filter(Boolean);
    main().innerHTML = pageHead('Invoice', 'Semua invoice yang diterbitkan NekoDigital.') +
      '<div class="panel"><div class="panel-body p-0">' +
      (invoices.length ? tableWrap('<table class="table"><thead><tr><th>No. Invoice</th><th>Pelanggan</th><th>Tanggal</th><th>Status Bayar</th><th class="num">Total</th><th class="num">Aksi</th></tr></thead><tbody>' +
        invoices.map((inv) => {
          const order = S.getOrder(inv.order_id);
          return '<tr><td><strong style="color:var(--ink)">' + esc(inv.invoice_number) + '</strong></td>' +
            '<td>' + esc(order ? order.customer_name : '-') + '</td><td>' + S.formatDate(inv.invoice_date) + '</td>' +
            '<td>' + U.paymentBadge(inv.payment_status) + '</td><td class="num">' + money(inv.total) + '</td>' +
            '<td class="num"><a class="btn btn-outline btn-sm" href="' + U.url('invoice.html?order=' + inv.order_id) + '">Lihat</a></td></tr>';
        }).join('') + '</tbody></table>') : U.emptyState('invoice', 'Belum ada invoice', 'Invoice akan muncul setelah pelanggan membuat pesanan.')) +
      '</div></div>';
  }

  /* ------------------------------- payments ------------------------------ */
  function renderPayments() {
    const payments = [];
    S.allOrders().forEach((o) => S.getPaymentsByOrder(o.id).forEach((p) => { payments.push({ payment: p, order: o }); }));
    payments.sort((a, b) => new Date(b.payment.created_at) - new Date(a.payment.created_at));
    main().innerHTML = pageHead('Verifikasi Pembayaran', 'Periksa dan verifikasi bukti pembayaran pelanggan.') +
      '<div class="panel"><div class="panel-body p-0">' +
      (payments.length ? tableWrap('<table class="table"><thead><tr><th>Invoice</th><th>Pelanggan</th><th>Metode</th><th class="num">Nominal</th><th>Status</th><th>Bukti</th><th class="num">Aksi</th></tr></thead><tbody>' +
        payments.map(({ payment, order }) => {
          const invoice = S.getInvoiceByOrder(order.id);
          return '<tr><td><strong style="color:var(--ink)">' + esc(invoice ? invoice.invoice_number : '-') + '</strong>' +
            '<div class="text-muted" style="font-size:.72rem">' + esc(order.order_number) + '</div></td>' +
            '<td>' + esc(order.customer_name) + '</td><td>' + esc(S.paymentMethods[payment.method] || payment.method) + '</td>' +
            '<td class="num">' + money(payment.amount) + '</td><td>' + U.paymentBadge(payment.status) + '</td>' +
            '<td>' + paymentProofLink(payment) + '</td>' +
            '<td><div class="admin-actions">' +
              (payment.status === 'pending_verification'
                ? '<button class="btn btn-green btn-sm" type="button" data-approve="' + payment.id + '">Setujui</button>' +
                  '<button class="btn btn-danger-soft btn-sm" type="button" data-reject="' + payment.id + '">Tolak</button>'
                : '<a class="link-arrow" href="' + U.url('admin/pesanan-detail.html?order=' + order.id) + '">Detail</a>') +
            '</div></td></tr>';
        }).join('') + '</tbody></table>') : U.emptyState('credit-card', 'Belum ada pembayaran', 'Bukti pembayaran pelanggan akan tampil di sini.')) +
      '</div></div>';

    main().querySelectorAll('[data-approve]').forEach((btn) => btn.addEventListener('click', () => {
      if (!window.confirm('Setujui pembayaran ini?')) return;
      S.approvePayment(btn.getAttribute('data-approve'));
      U.toast('Pembayaran disetujui. Pesanan ditandai lunas.', 'success');
      renderPayments();
    }));
    main().querySelectorAll('[data-reject]').forEach((btn) => btn.addEventListener('click', () => {
      const reason = window.prompt('Alasan penolakan:', 'Bukti tidak sesuai / nominal tidak cocok');
      if (reason === null) return;
      S.rejectPayment(btn.getAttribute('data-reject'), reason);
      U.toast('Bukti pembayaran ditolak.', 'info');
      renderPayments();
    }));
  }

  /* ------------------------------- projects ------------------------------ */
  function renderProjects() {
    // all projects (admin)
    const all = [];
    S.allOrders().forEach((o) => { const p = S.getProjectByOrder(o.id); if (p) all.push({ project: p, order: o }); });
    all.sort((a, b) => new Date(b.project.created_at) - new Date(a.project.created_at));
    main().innerHTML = pageHead('Proyek', 'Pantau progres pengerjaan seluruh proyek.') +
      '<div class="panel"><div class="panel-body p-0">' +
      (all.length ? tableWrap('<table class="table"><thead><tr><th>Proyek</th><th>Pelanggan</th><th>Status</th><th>Update Terakhir</th><th class="num">Aksi</th></tr></thead><tbody>' +
        all.map(({ project, order }) => {
          const updates = S.getProjectUpdates(project.id);
          const last = updates[updates.length - 1];
          return '<tr><td><strong style="color:var(--ink)">' + esc(project.title) + '</strong>' +
            '<div class="text-muted" style="font-size:.72rem">' + esc(order.order_number) + '</div></td>' +
            '<td>' + esc(order.customer_name) + '</td><td>' + U.badge(project.status) + '</td>' +
            '<td>' + (last ? '<div style="font-size:.8rem">' + esc(last.note || S.statusInfo(last.status).label) + '</div>' +
              '<div class="text-muted" style="font-size:.72rem">' + S.formatDateTime(last.created_at) + '</div>' : '-') + '</td>' +
            '<td class="num"><a class="btn btn-outline btn-sm" href="' + U.url('admin/pesanan-detail.html?order=' + order.id) + '">Kelola</a></td></tr>';
        }).join('') + '</tbody></table>') : U.emptyState('tools', 'Belum ada proyek', 'Proyek dibuat otomatis saat pesanan masuk.')) +
      '</div></div>';
  }

  /* ------------------------------ portfolios ----------------------------- */
  function renderPortfolios() {
    const items = S.portfolios();
    main().innerHTML = pageHead('Portfolio', 'Kelola karya yang ditampilkan di halaman utama.') +
      '<div class="panel" style="margin-bottom:20px"><div class="panel-head"><h2>Tambah Portfolio</h2></div><div class="panel-body">' +
        '<form id="portfolio-form" class="admin-form-grid">' +
          '<div class="field"><label for="pf-title">Judul <span class="req">*</span></label><input class="input" id="pf-title" name="title" required></div>' +
          '<div class="field"><label for="pf-category">Kategori</label><input class="input" id="pf-category" name="category" placeholder="Website / E-Commerce / Branding"></div>' +
          '<div class="field"><label for="pf-url">URL</label><input class="input" id="pf-url" name="url" placeholder="https://..."></div>' +
          '<div class="field"><label for="pf-image">URL Gambar (opsional)</label><input class="input" id="pf-image" name="image" placeholder="https://..."></div>' +
          '<div class="field span-2"><label for="pf-description">Deskripsi</label><textarea class="textarea" id="pf-description" name="description"></textarea></div>' +
          '<div class="span-2"><button class="btn btn-primary" type="submit">' + U.icon('plus') + ' Tambah Portfolio</button></div>' +
        '</form></div></div>' +
      '<div class="panel"><div class="panel-body p-0">' +
      (items.length ? tableWrap('<table class="table"><thead><tr><th>Judul</th><th>Kategori</th><th>URL</th><th>Ditambahkan</th><th class="num">Aksi</th></tr></thead><tbody>' +
        items.map((p) => '<tr><td><strong style="color:var(--ink)">' + esc(p.title) + '</strong>' +
          '<div class="text-muted" style="font-size:.74rem;max-width:380px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc(p.description || '') + '</div></td>' +
          '<td><span class="tag">' + esc(p.category || '-') + '</span></td><td>' + esc(p.url || '-') + '</td>' +
          '<td>' + S.formatDate(p.created_at) + '</td>' +
          '<td><div class="admin-actions"><button class="icon-btn danger" type="button" title="Hapus" data-delete="' + p.id + '">' + U.icon('trash') + '</button></div></td></tr>').join('') +
      '</tbody></table>') : U.emptyState('image', 'Belum ada portfolio', 'Tambahkan karya pertama Anda.')) +
      '</div></div>';

    const form = document.getElementById('portfolio-form');
    if (form) form.addEventListener('submit', (event) => {
      event.preventDefault();
      const fd = new FormData(form);
      const result = S.addPortfolio({
        title: fd.get('title'), category: fd.get('category'), url: fd.get('url'),
        image: fd.get('image'), description: fd.get('description')
      });
      if (result && result.error) { U.toast(result.error, 'error'); return; }
      U.toast('Portfolio berhasil ditambahkan.', 'success');
      renderPortfolios();
    });
    main().querySelectorAll('[data-delete]').forEach((btn) => btn.addEventListener('click', () => {
      if (!window.confirm('Hapus portfolio ini?')) return;
      S.deletePortfolio(btn.getAttribute('data-delete'));
      U.toast('Portfolio dihapus.', 'success');
      renderPortfolios();
    }));
  }

  /* -------------------------------- banks -------------------------------- */
  function renderBanks() {
    const banks = S.banks();
    main().innerHTML = pageHead('Pengaturan Bank', 'Rekening tujuan transfer yang tampil di halaman pembayaran.') +
      '<div class="panel" style="margin-bottom:20px"><div class="panel-head"><h2>Tambah Rekening</h2></div><div class="panel-body">' +
        '<form id="bank-form" class="admin-form-grid">' +
          '<div class="field"><label for="bank-name">Nama Bank <span class="req">*</span></label><input class="input" id="bank-name" name="bank_name" placeholder="BCA" required></div>' +
          '<div class="field"><label for="bank-number">No. Rekening <span class="req">*</span></label><input class="input" id="bank-number" name="account_number" required></div>' +
          '<div class="field"><label for="bank-holder">Nama Pemilik <span class="req">*</span></label><input class="input" id="bank-holder" name="account_holder" placeholder="NekoDigital" required></div>' +
          '<div class="field" style="display:flex;align-items:flex-end"><button class="btn btn-primary" type="submit" style="width:100%">' + U.icon('plus') + ' Tambah Rekening</button></div>' +
        '</form></div></div>' +
      '<div class="panel"><div class="panel-head"><h2>Rekening Aktif</h2><span class="badge badge-gray">' + banks.length + '</span></div><div class="panel-body p-0">' +
      (banks.length ? tableWrap('<table class="table"><thead><tr><th>Bank</th><th>No. Rekening</th><th>Pemilik</th><th class="num">Aksi</th></tr></thead><tbody>' +
        banks.map((b) => '<tr><td><strong style="color:var(--ink)">' + esc(b.bank_name) + '</strong></td>' +
          '<td class="nowrap">' + esc(b.account_number) + '</td><td>' + esc(b.account_holder) + '</td>' +
          '<td><div class="admin-actions"><button class="icon-btn danger" type="button" title="Hapus" data-delete="' + b.id + '">' + U.icon('trash') + '</button></div></td></tr>').join('') +
      '</tbody></table>') : U.emptyState('bank', 'Belum ada rekening', 'Tambahkan rekening bank untuk transfer manual.')) +
      '</div></div>';

    const form = document.getElementById('bank-form');
    if (form) form.addEventListener('submit', (event) => {
      event.preventDefault();
      const fd = new FormData(form);
      const result = S.addBank({ bank_name: fd.get('bank_name'), account_number: fd.get('account_number'), account_holder: fd.get('account_holder') });
      if (result && result.error) { U.toast(result.error, 'error'); return; }
      U.toast('Rekening berhasil ditambahkan.', 'success');
      renderBanks();
    });
    main().querySelectorAll('[data-delete]').forEach((btn) => btn.addEventListener('click', () => {
      if (!window.confirm('Hapus rekening ini?')) return;
      S.deleteBank(btn.getAttribute('data-delete'));
      U.toast('Rekening dihapus.', 'success');
      renderBanks();
    }));
  }

  /* --------------------------------- QRIS -------------------------------- */
  function renderQris() {
    const s = S.settings();
    main().innerHTML = pageHead('Pengaturan QRIS', 'Atur gambar QRIS dan catatan pembayaran.') +
      '<div class="admin-split">' +
        '<div class="panel"><div class="panel-head"><h2>QRIS Aktif</h2></div><div class="panel-body" style="text-align:center">' +
          (s.qris_image
            ? '<img src="' + esc(s.qris_image) + '" alt="QRIS NekoDigital" style="max-width:220px;border-radius:14px;border:1px solid var(--line);margin:0 auto">'
            : '<div class="qr-frame" style="display:inline-block"><div class="qr-grid" id="admin-qr"></div><div class="qr-brand">QRIS &middot; NEKODIGITAL</div></div>') +
          '<p class="text-muted" style="font-size:.8rem;margin-top:12px">' + (s.qris_image ? 'Gambar QRIS kustom sedang digunakan.' : 'Masih menggunakan QR contoh. Unggah gambar QRIS asli di samping.') + '</p>' +
          '<div class="summary-note" style="text-align:left">' + U.icon('info') + '<span>' + esc(s.qris_note || '') + '</span></div>' +
        '</div></div>' +
        '<div class="panel"><div class="panel-head"><h2>Perbarui QRIS</h2></div><div class="panel-body">' +
          '<form id="qris-form">' +
            '<div class="field"><label for="qris-file">Gambar QRIS</label>' +
              '<input class="input" id="qris-file" type="file" accept="image/*">' +
              '<span class="hint">Format JPG/PNG. Gambar akan disimpan sebagai data URL (demo).</span></div>' +
            '<div id="qris-preview" style="margin-top:12px"></div>' +
            '<div class="field" style="margin-top:14px"><label for="qris-note">Catatan Pembayaran</label>' +
              '<textarea class="textarea" id="qris-note">' + esc(s.qris_note || '') + '</textarea></div>' +
            '<button class="btn btn-primary btn-block" type="submit" style="margin-top:16px">' + U.icon('check') + ' Simpan Pengaturan QRIS</button>' +
          '</form>' +
        '</div></div>' +
      '</div>';
    if (!s.qris_image) U.renderQr(document.getElementById('admin-qr'), 'qris-nekodigital');

    let newImage = undefined;
    const file = document.getElementById('qris-file');
    if (file) file.addEventListener('change', () => {
      const f = file.files && file.files[0];
      if (!f) return;
      if (f.size > 2 * 1024 * 1024) { U.toast('Ukuran gambar maksimal 2 MB.', 'error'); file.value = ''; return; }
      const reader = new FileReader();
      reader.onload = () => {
        newImage = reader.result;
        document.getElementById('qris-preview').innerHTML = '<img src="' + newImage + '" alt="Pratinjau QRIS" style="max-width:160px;border-radius:10px;border:1px solid var(--line)">';
      };
      reader.readAsDataURL(f);
    });
    const form = document.getElementById('qris-form');
    if (form) form.addEventListener('submit', (event) => {
      event.preventDefault();
      S.saveQris(newImage, document.getElementById('qris-note').value);
      U.toast('Pengaturan QRIS disimpan.', 'success');
      renderQris();
    });
  }

  /* ------------------------------- settings ------------------------------ */
  function renderSettings() {
    const s = S.settings();
    main().innerHTML = pageHead('Pengaturan Website', 'Informasi yang tampil di navbar, footer, dan halaman pembayaran.') +
      '<div class="panel" style="max-width:820px"><div class="panel-body">' +
        '<form id="settings-form" class="admin-form-grid">' +
          '<div class="field"><label for="set-name">Nama Website</label><input class="input" id="set-name" name="site_name" value="' + esc(s.site_name) + '"></div>' +
          '<div class="field"><label for="set-tagline">Tagline</label><input class="input" id="set-tagline" name="site_tagline" value="' + esc(s.site_tagline) + '"></div>' +
          '<div class="field"><label for="set-email">Email</label><input class="input" id="set-email" name="site_email" type="email" value="' + esc(s.site_email) + '"></div>' +
          '<div class="field"><label for="set-phone">Telepon</label><input class="input" id="set-phone" name="site_phone" value="' + esc(s.site_phone) + '"></div>' +
          '<div class="field"><label for="set-wa">Nomor WhatsApp (format 62...)</label><input class="input" id="set-wa" name="wa_number" value="' + esc(s.wa_number) + '"></div>' +
          '<div class="field"><label for="set-address">Alamat</label><input class="input" id="set-address" name="site_address" value="' + esc(s.site_address) + '"></div>' +
          '<div class="field span-2"><label for="set-qris-note">Catatan QRIS</label><textarea class="textarea" id="set-qris-note" name="qris_note">' + esc(s.qris_note) + '</textarea></div>' +
          '<div class="span-2"><button class="btn btn-primary" type="submit">' + U.icon('check') + ' Simpan Pengaturan</button></div>' +
        '</form>' +
      '</div></div>';
    const form = document.getElementById('settings-form');
    if (form) form.addEventListener('submit', (event) => {
      event.preventDefault();
      const fd = new FormData(form);
      S.saveSettings({
        site_name: fd.get('site_name'), site_tagline: fd.get('site_tagline'),
        site_email: fd.get('site_email'), site_phone: fd.get('site_phone'),
        wa_number: String(fd.get('wa_number') || '').replace(/[^\d]/g, ''),
        site_address: fd.get('site_address'), qris_note: fd.get('qris_note')
      });
      U.toast('Pengaturan website disimpan.', 'success');
    });
  }

  /* -------------------------------- reports ------------------------------ */
  function renderReports() {
    const monthly = S.monthlyReport();
    const total = S.totalRevenue();
    const max = Math.max.apply(null, monthly.map((m) => m.total).concat([1]));
    const chartData = monthly.slice(0, 6).slice().reverse();
    main().innerHTML = pageHead('Laporan Transaksi', 'Rekap pendapatan berdasarkan bulan.') +
      '<div class="admin-stats" style="grid-template-columns:repeat(3,minmax(0,1fr))">' +
        '<div class="admin-stat"><div class="label">Total Pendapatan</div><div class="value">' + money(total) + '</div></div>' +
        '<div class="admin-stat"><div class="label">Total Pesanan</div><div class="value">' + S.allOrders().length + '</div></div>' +
        '<div class="admin-stat"><div class="label">Rata-rata / Pesanan</div><div class="value">' + money(S.allOrders().length ? total / S.allOrders().length : 0) + '</div></div>' +
      '</div>' +
      '<div class="admin-grid">' +
        '<div class="panel"><div class="panel-head"><h2>Tren Pendapatan</h2></div><div class="panel-body">' +
          (chartData.length ? '<div class="chart-bars">' + chartData.map((m) => {
            const d = new Date(m.month + '-01T00:00:00');
            const label = S.formatDate(d).split(' ').slice(1).join(' ');
            return '<div class="chart-col"><div class="bar-value">' + (m.total >= 1000000 ? (m.total / 1000000).toFixed(1) + 'jt' : Math.round(m.total / 1000) + 'rb') + '</div>' +
              '<div class="bar" style="height:' + Math.max(5, Math.round((m.total / max) * 100)) + '%"></div>' +
              '<div class="bar-label">' + esc(label) + '</div></div>';
          }).join('') + '</div>' : '<div class="text-muted">Belum ada data.</div>') +
        '</div></div>' +
        '<div class="panel"><div class="panel-head"><h2>Rincian Bulanan</h2></div><div class="panel-body p-0">' +
          (monthly.length ? tableWrap('<table class="table"><thead><tr><th>Bulan</th><th class="num">Transaksi</th><th class="num">Total</th></tr></thead><tbody>' +
            monthly.map((m) => '<tr><td>' + esc(m.month) + '</td><td class="num">' + m.count + '</td><td class="num">' + money(m.total) + '</td></tr>').join('') +
          '</tbody></table>') : '<div class="empty-state">Belum ada transaksi.</div>') +
        '</div></div>' +
      '</div>';
  }

  /* -------------------------------- admins ------------------------------- */
  function renderAdmins() {
    const admins = S.admins();
    main().innerHTML = pageHead('Manajemen Admin', 'Daftar akun dengan akses panel administrator.') +
      '<div class="panel"><div class="panel-body p-0">' +
      (admins.length ? tableWrap('<table class="table"><thead><tr><th>Nama</th><th>Email</th><th>Role</th><th>Bergabung</th></tr></thead><tbody>' +
        admins.map((a) => '<tr><td><div class="flex items-center gap-2"><span class="avatar" style="width:30px;height:30px;font-size:.72rem">' + esc(S.initials(a.name)) + '</span>' +
          '<strong style="color:var(--ink)">' + esc(a.name) + '</strong></div></td><td>' + esc(a.email) + '</td>' +
          '<td><span class="badge badge-indigo">' + esc(a.role) + '</span></td><td>' + S.formatDate(a.created_at) + '</td></tr>').join('') +
      '</tbody></table>') : U.emptyState('shield', 'Belum ada admin', '')) +
      '</div></div>';
  }

  /* ----------------------------------------------------------------------- */
  function boot() {
    const page = document.body.getAttribute('data-page');
    const config = PAGES[page];
    if (!config) return;
    if (!mountAdmin(config.active, config.title)) return;
    config.render();
    U.initReveal();
    document.title = config.title + ' — Admin NekoDigital';
  }

  document.addEventListener('DOMContentLoaded', boot);
})();
