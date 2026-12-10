/* ==========================================================================
   NekoDigital — Public & customer page logic
   ========================================================================== */
(function () {
  'use strict';

  const S = window.NekoStore;
  const U = window.NekoUI;
  const esc = U.esc;
  const money = S.money;

  const PAGE_NAV = {
    home: 'home',
    services: 'services',
    'service-detail': 'services',
    dashboard: 'dashboard',
    orders: 'orders',
    invoices: 'invoices',
    payments: 'payments',
    projects: 'projects',
    profile: 'profile'
  };

  /* ------------------------------- flash --------------------------------- */
  function setFlash(message, type) {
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
      if (data && data.message && Date.now() - Number(data.at || 0) < 60000) {
        U.toast(data.message, data.type || 'success');
      }
    } catch (e) { /* ignore */ }
  }

  /* ------------------------------ helpers -------------------------------- */
  function firstItem(order) {
    const items = S.getItems(order.id);
    return items.length ? items[0] : null;
  }
  function orderServiceLabel(order) {
    const item = firstItem(order);
    if (!item) return '-';
    return item.service_name + (item.package_name ? ' — ' + item.package_name : '');
  }
  function serviceCard(service) {
    const href = U.url('layanan-detail.html?id=' + service.id);
    return '<article class="card card-hover service-card reveal">' +
      '<div class="service-icon" aria-hidden="true">' + esc(service.icon || '✨') + '</div>' +
      '<h3>' + esc(service.name) + '</h3>' +
      '<p>' + esc(service.description || '') + '</p>' +
      '<div class="service-meta">' +
        '<span class="price">' + money(service.price) + '<small>Estimasi ' + esc(service.estimate || '-') + '</small></span>' +
        '<a class="link-arrow" href="' + href + '">Detail ' + U.icon('arrow-right') + '</a>' +
      '</div></article>';
  }
  function workCard(item) {
    return '<article class="card work-card reveal">' +
      '<div class="work-preview ' + esc(item.tone || 'g1') + '">' +
        '<div class="work-window"><div class="ww-bar"><i></i><i></i><i></i></div>' +
        '<div class="ww-hero"><b></b><em></em></div><div class="ww-row"><i></i><i></i><i></i></div></div>' +
      '</div>' +
      '<div class="work-body"><span class="tag">' + esc(item.category || 'Website') + '</span>' +
        '<h4>' + esc(item.title) + '</h4><p>' + esc(item.description || '') + '</p></div>' +
      '</article>';
  }
  function priceCard(service, featured) {
    const features = (service.features || []).map((f) => '<li><span class="check">✓</span>' + esc(f) + '</li>').join('');
    return '<div class="price-card reveal' + (featured ? ' featured' : '') + '">' +
      '<h3>' + esc(service.name) + '</h3>' +
      '<div class="price-amount">' + money(service.price) + '</div>' +
      '<div class="estimate">Estimasi ' + esc(service.estimate || '-') + '</div>' +
      '<ul class="price-features">' + features + '</ul>' +
      '<a class="btn ' + (featured ? 'btn-primary' : 'btn-outline') + ' btn-block" href="' + U.url('checkout.html?service=' + service.id) + '">Pilih Paket</a>' +
      '</div>';
  }
  function paymentMethodLabel(code) {
    return S.paymentMethods[code] || code || '-';
  }
  function isPaidOrder(order) { return S.isPaid(order); }

  function animateCounters() {
    const nodes = document.querySelectorAll('[data-count]');
    nodes.forEach((node) => {
      const target = Number(node.getAttribute('data-count')) || 0;
      const suffix = node.getAttribute('data-suffix') || '';
      const start = performance.now();
      const duration = 1100;
      function tick(now) {
        const p = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - p, 3);
        node.textContent = Math.round(target * eased) + suffix;
        if (p < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    });
  }

  /* -------------------------------- pages -------------------------------- */
  function initHome() {
    const services = S.activeServices();
    const grid = document.getElementById('home-services');
    if (grid) grid.innerHTML = services.slice(0, 6).map(serviceCard).join('');

    const pricing = document.getElementById('home-pricing');
    if (pricing) pricing.innerHTML = services.slice(0, 3).map((s, i) => priceCard(s, i === 1)).join('');

    const works = document.getElementById('home-portfolio');
    if (works) works.innerHTML = S.portfolios().slice(0, 6).map(workCard).join('');

    const quotes = document.getElementById('home-testimonials');
    if (quotes) {
      quotes.innerHTML = S.testimonials().map((t) =>
        '<article class="card quote-card reveal">' +
          '<div class="quote-mark">“</div>' + U.stars(t.rating) +
          '<blockquote>' + esc(t.content) + '</blockquote>' +
          '<div class="quote-person"><span class="avatar">' + esc(S.initials(t.name)) + '</span>' +
          '<div><strong>' + esc(t.name) + '</strong><span>' + esc(t.role) + '</span></div></div>' +
        '</article>').join('');
    }
    animateCounters();
    U.initReveal();
  }

  function initServices() {
    const grid = document.getElementById('services-grid');
    const search = document.getElementById('service-search');
    const sort = document.getElementById('service-sort');
    const count = document.getElementById('service-count');
    if (!grid) return;

    function render() {
      const term = (search ? search.value : '').trim().toLowerCase();
      let list = S.activeServices().filter((s) => {
        if (!term) return true;
        return (s.name + ' ' + s.description + ' ' + (s.features || []).join(' ')).toLowerCase().includes(term);
      });
      const sortBy = sort ? sort.value : 'default';
      if (sortBy === 'price-asc') list.sort((a, b) => a.price - b.price);
      if (sortBy === 'price-desc') list.sort((a, b) => b.price - a.price);
      if (sortBy === 'name') list.sort((a, b) => a.name.localeCompare(b.name, 'id'));
      if (count) count.textContent = list.length + ' layanan';
      grid.innerHTML = list.length
        ? list.map(serviceCard).join('')
        : U.emptyState('search', 'Layanan tidak ditemukan', 'Coba kata kunci lain atau lihat semua layanan kami.',
            '<button class="btn btn-outline" type="button" id="clear-search">Reset pencarian</button>');
      const clear = document.getElementById('clear-search');
      if (clear) clear.addEventListener('click', () => { if (search) search.value = ''; render(); });
      U.initReveal();
    }
    if (search) search.addEventListener('input', render);
    if (sort) sort.addEventListener('change', render);
    render();
  }

  function initServiceDetail() {
    const root = document.getElementById('service-detail');
    if (!root) return;
    const id = U.qs('id') || U.qs('slug');
    const service = id ? S.getServiceBySlug(id) : null;
    const titleEl = document.getElementById('detail-title');
    const subEl = document.getElementById('detail-sub');
    const crumbEl = document.getElementById('detail-crumb');

    if (!service) {
      if (titleEl) titleEl.textContent = 'Layanan tidak ditemukan';
      if (subEl) subEl.textContent = 'Layanan yang Anda cari mungkin sudah tidak tersedia.';
      root.innerHTML = U.emptyState('search', 'Layanan tidak ditemukan', 'Silakan kembali ke daftar layanan untuk melihat pilihan lainnya.',
        '<a class="btn btn-primary" href="' + U.url('layanan.html') + '">Lihat Semua Layanan</a>');
      return;
    }

    if (titleEl) titleEl.textContent = service.name;
    if (subEl) subEl.textContent = service.description || '';
    if (crumbEl) crumbEl.textContent = service.name;
    document.title = service.name + ' — NekoDigital';

    const features = (service.features || []).map((f) =>
      '<li><span class="check">✓</span><span>' + esc(f) + '</span></li>').join('');
    const packages = S.getServicePackages(service.id);
    const packageHtml = packages.length
      ? '<div class="grid cols-2" style="gap:14px">' + packages.map((p) =>
          '<div class="card card-pad" style="padding:20px;display:flex;flex-direction:column">' +
            '<div class="flex items-center justify-between gap-2"><h4 style="font-size:1rem">' + esc(p.name) + '</h4><span class="tag">' + esc(p.estimate || '') + '</span></div>' +
            '<div class="price" style="margin-top:10px">' + money(p.price) + '</div>' +
            '<ul class="price-features" style="margin:14px 0 18px">' + (p.features || []).map((f) => '<li><span class="check">✓</span>' + esc(f) + '</li>').join('') + '</ul>' +
            '<a class="btn btn-soft btn-block btn-sm" style="margin-top:auto" href="' + U.url('checkout.html?service=' + service.id + '&package=' + p.id) + '">Pilih ' + esc(p.name) + '</a>' +
          '</div>').join('') + '</div>'
      : '<p class="text-muted" style="font-size:0.9rem">Paket khusus belum tersedia. Silakan pesan dengan harga layanan.</p>';

    root.innerHTML = '<div class="checkout-grid">' +
      '<div class="card card-pad">' +
        (service.thumbnail ? '<img src="' + esc(service.thumbnail) + '" alt="' + esc(service.name) + '" style="width:100%;height:260px;object-fit:cover;border-radius:16px;margin-bottom:24px">' : '') +
        '<span class="pill">' + U.icon('sparkles') + ' Layanan NekoDigital</span>' +
        '<h2 style="margin-top:16px;font-size:1.65rem">' + esc(service.name) + '</h2>' +
        '<p class="text-muted" style="margin-top:10px">' + esc(service.description || '') + '</p>' +
        '<div class="flex flex-wrap gap-2" style="margin-top:18px">' +
          '<span class="tag tag-gray">' + U.icon('clock') + ' Estimasi ' + esc(service.estimate || '-') + '</span>' +
          '<span class="tag tag-gray">' + U.icon('shield') + ' Garansi revisi</span>' +
        '</div>' +
        '<hr class="divider">' +
        '<h3 style="font-size:1.05rem;margin-bottom:12px">Yang Anda dapatkan</h3>' +
        '<ul class="price-features" style="grid-template-columns:repeat(2,minmax(0,1fr));margin-bottom:0">' + features + '</ul>' +
        (packages.length ? '<hr class="divider"><h3 style="font-size:1.05rem;margin-bottom:14px">Paket tersedia</h3>' + packageHtml : '') +
      '</div>' +
      '<aside class="card card-pad summary-card">' +
        '<div class="text-muted" style="font-size:0.78rem;font-weight:600;letter-spacing:.08em;text-transform:uppercase">Mulai dari</div>' +
        '<div style="font-size:2rem;font-weight:700;color:var(--primary);letter-spacing:-.04em;margin-top:4px">' + money(service.price) + '</div>' +
        '<div class="text-muted" style="font-size:0.82rem;margin-top:2px">Estimasi pengerjaan ' + esc(service.estimate || '-') + '</div>' +
        '<div class="summary-note">' + U.icon('info') + '<span>Harga dapat menyesuaikan kebutuhan. Konsultasi gratis untuk memastikan scope pekerjaan.</span></div>' +
        '<a class="btn btn-primary btn-block" style="margin-top:20px" href="' + U.url('checkout.html?service=' + service.id) + '">Pesan Sekarang ' + U.icon('arrow-right') + '</a>' +
        '<a class="btn btn-outline btn-block" style="margin-top:10px" href="https://wa.me/' + esc(S.settings().wa_number) + '" target="_blank" rel="noopener">' + U.icon('whatsapp') + ' Konsultasi via WhatsApp</a>' +
        '<hr class="divider">' +
        '<div class="kv">' +
          '<div class="kv-row"><span>Pengerjaan</span><strong>' + esc(service.estimate || '-') + '</strong></div>' +
          '<div class="kv-row"><span>Revisi</span><strong>Sesuai paket</strong></div>' +
          '<div class="kv-row"><span>Support</span><strong>Setelah launch</strong></div>' +
        '</div>' +
      '</aside>' +
    '</div>';

    const related = document.getElementById('related-services');
    if (related) {
      const others = S.activeServices().filter((s) => Number(s.id) !== Number(service.id)).slice(0, 3);
      related.innerHTML = others.map(serviceCard).join('');
    }
    U.initReveal();
  }

  function dashboardHrefFor(user) {
    return user && user.role === 'admin' ? U.url('admin/index.html') : U.url('dashboard.html');
  }

  function safeNext(next) {
    if (!next) return null;
    if (/^[a-z]+:/i.test(next) || next.startsWith('//')) return null;
    return next.replace(/^\/+/, '');
  }

  function initLogin() {
    const user = S.currentUser();
    const form = document.getElementById('login-form');
    if (!form) return;
    if (user) {
      window.location.replace(dashboardHrefFor(user));
      return;
    }
    const error = document.getElementById('login-error');
    const email = document.getElementById('login-email');
    const password = document.getElementById('login-password');
    const next = safeNext(U.qs('next'));

    const registerLink = document.getElementById('login-register-link');
    if (registerLink && next) {
      registerLink.href = U.url('register.html?next=' + encodeURIComponent(next));
    }

    document.querySelectorAll('[data-demo]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const role = btn.getAttribute('data-demo');
        if (email) email.value = role === 'admin' ? 'admin@nekodigital.id' : 'customer@nekodigital.id';
        if (password) password.value = 'password';
        if (error) error.classList.remove('show');
      });
    });

    const reset = document.getElementById('reset-demo');
    if (reset) {
      reset.addEventListener('click', () => {
        if (!window.confirm('Reset semua data demo (pesanan, layanan, pengaturan) ke kondisi awal?')) return;
        S.resetDemo();
        U.toast('Data demo berhasil direset.', 'success');
        window.setTimeout(() => window.location.reload(), 700);
      });
    }

    const toggle = document.getElementById('toggle-password');
    if (toggle && password) {
      toggle.addEventListener('click', () => {
        const show = password.type === 'password';
        password.type = show ? 'text' : 'password';
        toggle.innerHTML = U.icon(show ? 'eye' : 'shield');
      });
    }

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      if (error) error.classList.remove('show');
      const result = S.login(email ? email.value : '', password ? password.value : '');
      if (!result) {
        if (error) {
          error.textContent = 'Email atau password salah. Gunakan akun demo di samping.';
          error.classList.add('show');
        }
        return;
      }
      setFlash('Selamat datang, ' + result.name + '.', 'success');
      if (next) {
        window.location.href = U.url(next);
      } else {
        window.location.href = dashboardHrefFor(result);
      }
    });
  }

  function initRegister() {
    const user = S.currentUser();
    if (user) { window.location.replace(dashboardHrefFor(user)); return; }
    const form = document.getElementById('register-form');
    if (!form) return;
    const error = document.getElementById('register-error');
    const next = safeNext(U.qs('next'));

    const nextQuery = next ? '?next=' + encodeURIComponent(next) : '';
    ['register-login-link', 'register-login-link-bottom'].forEach((id) => {
      const link = document.getElementById(id);
      if (link) link.href = U.url('login.html' + nextQuery);
    });

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      if (error) error.classList.remove('show');
      const data = {
        name: document.getElementById('reg-name').value,
        email: document.getElementById('reg-email').value,
        phone: document.getElementById('reg-phone').value,
        company_name: document.getElementById('reg-company').value,
        password: document.getElementById('reg-password').value,
        password_confirmation: document.getElementById('reg-password-confirm').value
      };
      if (data.password !== data.password_confirmation) {
        if (error) { error.textContent = 'Konfirmasi password tidak sama.'; error.classList.add('show'); }
        return;
      }
      const result = S.register(data);
      if (result.error) {
        if (error) { error.textContent = result.error; error.classList.add('show'); }
        return;
      }
      setFlash('Akun berhasil dibuat. Selamat datang di NekoDigital!', 'success');
      window.location.href = next ? U.url(next) : U.url('dashboard.html');
    });
  }

  /* ------------------------------ checkout ------------------------------- */
  function initCheckout() {
    const user = U.guardAuth();
    if (!user) return;
    const form = document.getElementById('checkout-form');
    if (!form) return;

    const serviceSelect = document.getElementById('checkout-service');
    const packageSelect = document.getElementById('checkout-package');
    const services = S.activeServices();

    serviceSelect.innerHTML = services.map((s) =>
      '<option value="' + s.id + '">' + esc(s.name) + ' — ' + money(s.price) + '</option>').join('');

    const selectedService = U.qs('service');
    const selectedPackage = U.qs('package');
    if (selectedService && S.getService(selectedService)) serviceSelect.value = String(selectedService);

    function renderPackages() {
      const service = S.getService(serviceSelect.value);
      const packs = service ? S.getServicePackages(service.id) : [];
      let html = '<option value="">— Tanpa paket (harga layanan) —</option>';
      packs.forEach((p) => {
        html += '<option value="' + p.id + '" data-price="' + p.price + '">' + esc(p.name) + ' — ' + money(p.price) + '</option>';
      });
      packageSelect.innerHTML = html;
      if (selectedPackage && packs.some((p) => String(p.id) === String(selectedPackage))) {
        packageSelect.value = String(selectedPackage);
      }
      renderSummary();
    }

    function renderSummary() {
      const service = S.getService(serviceSelect.value);
      if (!service) return;
      const pack = packageSelect.value ? S.getPackage(packageSelect.value) : null;
      const subtotal = pack ? Number(pack.price) : Number(service.price);
      const nameEl = document.getElementById('sum-service');
      const packEl = document.getElementById('sum-package');
      const durationEl = document.getElementById('sum-duration');
      const subEl = document.getElementById('sum-subtotal');
      const totalEl = document.getElementById('sum-total');
      const serviceNameInput = document.getElementById('sum-service-name');
      if (nameEl) nameEl.textContent = service.name;
      if (packEl) packEl.textContent = pack ? pack.name : 'Tanpa paket';
      if (durationEl) durationEl.textContent = pack ? (pack.estimate || service.estimate || '-') : (service.estimate || '-');
      if (subEl) subEl.textContent = money(subtotal);
      if (totalEl) totalEl.textContent = money(subtotal);
      if (serviceNameInput) serviceNameInput.value = service.name + (pack ? ' - ' + pack.name : '');
    }

    serviceSelect.addEventListener('change', () => { selectedPackage = null; renderPackages(); });
    packageSelect.addEventListener('change', renderSummary);
    renderPackages();

    // prefill customer info
    const fields = {
      'checkout-name': user.name,
      'checkout-email': user.email,
      'checkout-phone': user.phone,
      'checkout-company': user.company_name,
      'checkout-address': user.address
    };
    Object.keys(fields).forEach((id) => {
      const el = document.getElementById(id);
      if (el && !el.value) el.value = fields[id] || '';
    });

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const submit = form.querySelector('button[type="submit"]');
      const service = S.getService(serviceSelect.value);
      if (!service) { U.toast('Pilih layanan terlebih dahulu.', 'error'); return; }
      const order = S.createOrder({
        service_id: service.id,
        package_id: packageSelect.value || null,
        customer_name: document.getElementById('checkout-name').value,
        customer_email: document.getElementById('checkout-email').value,
        customer_phone: document.getElementById('checkout-phone').value,
        company_name: document.getElementById('checkout-company').value,
        address: document.getElementById('checkout-address').value,
        requirements: document.getElementById('checkout-requirements').value,
        notes: document.getElementById('checkout-notes').value
      });
      if (!order || order.error) {
        U.toast(order && order.error ? order.error : 'Gagal membuat pesanan.', 'error');
        return;
      }
      U.setLoading(submit, true, 'Membuat pesanan...');
      setFlash('Pesanan ' + order.order_number + ' berhasil dibuat. Silakan lakukan pembayaran.', 'success');
      window.setTimeout(() => {
        window.location.href = U.url('pembayaran.html?order=' + order.id);
      }, 500);
    });
  }

  /* ------------------------------- payment ------------------------------- */
  function orderError(root, title, text) {
    root.innerHTML = U.emptyState('alert', title || 'Pesanan tidak ditemukan', text || 'Periksa kembali tautan atau kembali ke dashboard.',
      '<a class="btn btn-primary" href="' + U.url('dashboard.html') + '">Ke Dashboard</a>');
  }

  function initPayment() {
    const user = U.guardAuth();
    if (!user) return;
    const root = document.getElementById('payment-root');
    if (!root) return;
    const order = S.getOrder(U.qs('order'));
    if (!order || !U.canAccessOrder(order)) {
      orderError(root, 'Pesanan tidak ditemukan', 'Pesanan ini tidak tersedia untuk akun Anda.');
      return;
    }
    const invoice = S.getInvoiceByOrder(order.id);
    const items = S.getItems(order.id);
    const paid = isPaidOrder(order);
    const pendingVerification = order.status === 'pending_verification';

    if (paid) {
      root.innerHTML = '<div class="container" style="padding-block:44px 60px">' +
        '<div class="card pay-success" style="max-width:720px;margin-inline:auto">' +
        '<div class="success-icon">' + U.icon('check-circle') + '</div>' +
        '<h1 style="font-size:1.6rem">Pembayaran Berhasil</h1>' +
        '<p class="text-muted" style="margin-top:8px">Terima kasih! Pembayaran Anda sudah kami terima.</p>' +
        '<div class="summary-note" style="max-width:420px;margin:20px auto 0;justify-content:center">' +
          '<span>Invoice <strong>' + esc(invoice ? invoice.invoice_number : order.order_number) + '</strong> &middot; Total <strong>' + money(order.total) + '</strong></span>' +
        '</div>' +
        '<div class="flex flex-wrap gap-2" style="justify-content:center;margin-top:24px">' +
          '<a class="btn btn-primary" href="' + U.url('invoice.html?order=' + order.id) + '">Lihat Invoice</a>' +
          '<a class="btn btn-outline" href="' + U.url('dashboard.html') + '">Ke Dashboard</a>' +
        '</div>' +
      '</div></div>';
      return;
    }

    const item = items[0];
    const methodTabs = [
      { key: 'qris', label: 'QRIS', icon: 'qr' },
      { key: 'bank_transfer', label: 'Transfer Bank', icon: 'bank' },
      { key: 'ewallet', label: 'E-Wallet', icon: 'credit-card' }
    ];

    const banks = S.banks();
    const bankHtml = banks.length ? banks.map((b) =>
      '<div class="bank-row"><div><div class="bank-name">' + esc(b.bank_name) + '</div>' +
        '<div class="bank-number">' + esc(b.account_number) + '</div>' +
        '<div class="bank-holder">a.n. ' + esc(b.account_holder) + '</div></div>' +
        '<button class="btn btn-soft btn-sm" type="button" data-copy="' + esc(b.account_number) + '">' + U.icon('copy') + ' Salin</button>' +
      '</div>').join('') : '<div class="alert alert-warning">' + U.icon('alert') + '<span>Belum ada rekening bank aktif. Hubungi admin.</span></div>';

    const pendingNotice = pendingVerification
      ? '<div class="alert alert-warning" style="margin-bottom:18px">' + U.icon('clock') +
          '<div><strong>Bukti pembayaran sedang diverifikasi.</strong><br>Admin akan memeriksa bukti pembayaran Anda. Anda juga dapat mengunggah ulang bukti bila diperlukan.</div></div>'
      : '';

    root.innerHTML = '<div class="page-hero">' +
        '<div class="container">' +
          '<div class="breadcrumb"><a href="' + U.url('dashboard.html') + '">Dashboard</a><span class="sep">/</span><span>Pembayaran</span></div>' +
          '<h1>Pembayaran</h1><p>Invoice ' + esc(invoice ? invoice.invoice_number : order.order_number) + ' &middot; Total ' + money(order.total) + '</p>' +
        '</div></div>' +
      '<div class="container" style="padding-block:32px 8px">' + pendingNotice +
      '<div class="pay-layout">' +
        '<div class="card card-pad">' +
          '<div class="tabs" role="tablist">' + methodTabs.map((t, i) =>
            '<button class="tab' + (i === 0 ? ' active' : '') + '" type="button" role="tab" data-tab="' + t.key + '" aria-selected="' + (i === 0) + '">' +
            U.icon(t.icon) + ' ' + t.label + '</button>').join('') + '</div>' +

          '<div class="method-panel" data-panel="qris">' +
            '<div class="qris-wrap" style="margin-top:22px">' +
              '<div class="qr-frame"><div class="qr-grid" id="qr-grid"></div><div class="qr-brand">QRIS &middot; NEKODIGITAL</div></div>' +
              '<div style="flex:1;min-width:220px">' +
                '<h3 style="font-size:1.05rem">Scan & bayar dengan QRIS</h3>' +
                '<p class="text-muted" style="font-size:0.86rem;margin-top:6px">Buka aplikasi e-wallet atau m-banking, pilih QRIS, lalu scan kode di samping. Nominal terisi otomatis sebesar <strong>' + money(order.total) + '</strong>.</p>' +
                '<div class="summary-note">' + U.icon('info') + '<span>' + esc(S.settings().qris_note || '') + '</span></div>' +
                '<button class="btn btn-primary btn-block" type="button" id="pay-qris" style="margin-top:16px">' + U.icon('check-circle') + ' Simulasikan Pembayaran QRIS</button>' +
                '<p class="text-muted" style="font-size:0.72rem;margin-top:8px;text-align:center">Mode demo: pembayaran akan langsung ditandai lunas.</p>' +
              '</div>' +
            '</div>' +
          '</div>' +

          '<div class="method-panel" data-panel="bank_transfer" hidden>' +
            '<h3 style="font-size:1.05rem;margin-top:22px">Transfer ke rekening berikut</h3>' +
            '<p class="text-muted" style="font-size:0.86rem;margin-top:4px;margin-bottom:14px">Transfer sesuai total, lalu unggah bukti pembayaran.</p>' +
            '<div class="bank-list">' + bankHtml + '</div>' +
            '<hr class="divider">' +
            '<form id="proof-form" novalidate>' +
              '<div class="form-grid">' +
                '<div class="field"><label for="proof-method">Metode</label><select class="select" id="proof-method"><option value="bank_transfer">Transfer Bank</option><option value="qris">QRIS</option><option value="ewallet">E-Wallet</option></select></div>' +
                '<div class="field"><label for="proof-amount">Nominal Transfer</label><input class="input" id="proof-amount" type="number" value="' + Number(order.total) + '" min="1"></div>' +
              '</div>' +
              '<div class="field" style="margin-top:14px"><label>Bukti Pembayaran</label>' +
                '<label class="upload-zone" for="proof-file">' + U.icon('upload') +
                  '<strong>Klik untuk unggah bukti</strong><span>JPG, PNG, atau PDF &middot; maks. 2 MB</span>' +
                  '<input class="sr-only" id="proof-file" type="file" accept="image/*,application/pdf">' +
                '</label>' +
                '<div id="proof-preview"></div>' +
              '</div>' +
              '<div class="field" style="margin-top:14px"><label for="proof-notes">Catatan (opsional)</label><textarea class="textarea" id="proof-notes" placeholder="Contoh: transfer dari rekening BCA a.n. nama Anda"></textarea></div>' +
              '<div class="form-error" id="proof-error" style="margin-top:12px"></div>' +
              '<div class="flex flex-wrap gap-2" style="margin-top:16px">' +
                '<button class="btn btn-primary" type="submit" id="proof-submit">' + U.icon('upload') + ' Kirim Bukti Pembayaran</button>' +
                '<button class="btn btn-outline" type="button" id="proof-demo">Gunakan bukti contoh</button>' +
              '</div>' +
            '</form>' +
          '</div>' +

          '<div class="method-panel" data-panel="ewallet" hidden>' +
            '<div style="margin-top:22px">' +
              '<h3 style="font-size:1.05rem">Bayar dengan E-Wallet</h3>' +
              '<p class="text-muted" style="font-size:0.86rem;margin-top:6px">Pilih e-wallet favorit Anda. Di versi Laravel, tombol ini terhubung ke Midtrans Snap.</p>' +
              '<div class="radio-cards" style="margin-top:16px">' +
                ['GoPay', 'OVO', 'DANA', 'ShopeePay'].map((name, i) =>
                  '<label class="radio-card"><input type="radio" name="ewallet" value="' + name + '"' + (i === 0 ? ' checked' : '') + '><div><strong>' + name + '</strong><span>Pembayaran instan via aplikasi</span></div></label>').join('') +
              '</div>' +
              '<button class="btn btn-primary btn-block" type="button" id="pay-ewallet" style="margin-top:18px">' + U.icon('credit-card') + ' Simulasikan Pembayaran E-Wallet</button>' +
              '<div class="alert alert-info" style="margin-top:16px">' + U.icon('info') + '<span>Mode demo statis: tidak ada transaksi nyata yang terjadi.</span></div>' +
            '</div>' +
          '</div>' +
        '</div>' +

        '<aside class="summary-card">' +
          '<div class="pay-total"><div class="label">Total Pembayaran</div><div class="amount">' + money(order.total) + '</div>' +
            '<div class="meta"><span>Invoice: ' + esc(invoice ? invoice.invoice_number : '-') + '</span><span>No. Pesanan: ' + esc(order.order_number) + '</span></div>' +
          '</div>' +
          '<div class="card card-pad" style="margin-top:16px">' +
            '<h3 style="font-size:0.98rem;margin-bottom:12px">Rincian Pesanan</h3>' +
            '<div class="summary-row"><span>' + esc(item ? item.service_name : 'Layanan') + '</span><strong>' + money(order.subtotal) + '</strong></div>' +
            (item && item.package_name ? '<div class="summary-row"><span>Paket</span><strong>' + esc(item.package_name) + '</strong></div>' : '') +
            '<div class="summary-row"><span>Biaya tambahan</span><strong>' + money(order.extra_fee) + '</strong></div>' +
            '<div class="summary-row"><span>Diskon</span><strong>- ' + money(order.discount) + '</strong></div>' +
            '<div class="summary-total"><span>Total</span><strong>' + money(order.total) + '</strong></div>' +
            '<div class="summary-note">' + U.icon('shield') + '<span>Status pesanan: ' + U.badge(order.status) + '</span></div>' +
            '<a class="btn btn-outline btn-block" style="margin-top:14px" href="' + U.url('dashboard.html') + '">Kembali ke Dashboard</a>' +
          '</div>' +
        '</aside>' +
      '</div></div>';

    U.renderQr(document.getElementById('qr-grid'), order.order_number);

    // tabs
    root.querySelectorAll('.tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        root.querySelectorAll('.tab').forEach((t) => { t.classList.remove('active'); t.setAttribute('aria-selected', 'false'); });
        tab.classList.add('active');
        tab.setAttribute('aria-selected', 'true');
        root.querySelectorAll('.method-panel').forEach((p) => {
          p.hidden = p.getAttribute('data-panel') !== tab.getAttribute('data-tab');
        });
      });
    });

    // copy bank number
    root.querySelectorAll('[data-copy]').forEach((btn) => {
      btn.addEventListener('click', () => U.copyText(btn.getAttribute('data-copy')));
    });

    // demo payment buttons
    const qrisBtn = document.getElementById('pay-qris');
    if (qrisBtn) qrisBtn.addEventListener('click', () => {
      S.markOrderPaid(order.id, 'qris', order.total);
      setFlash('Pembayaran QRIS berhasil (demo). Terima kasih!', 'success');
      window.setTimeout(() => window.location.reload(), 400);
    });
    const ewalletBtn = document.getElementById('pay-ewallet');
    if (ewalletBtn) ewalletBtn.addEventListener('click', () => {
      const selected = root.querySelector('input[name="ewallet"]:checked');
      S.markOrderPaid(order.id, 'ewallet', order.total);
      setFlash('Pembayaran ' + (selected ? selected.value : 'E-Wallet') + ' berhasil (demo).', 'success');
      window.setTimeout(() => window.location.reload(), 400);
    });

    // upload proof
    let proofData = null;
    const fileInput = document.getElementById('proof-file');
    const preview = document.getElementById('proof-preview');
    const proofError = document.getElementById('proof-error');
    if (fileInput) {
      fileInput.addEventListener('change', () => {
        proofData = null;
        preview.innerHTML = '';
        const file = fileInput.files && fileInput.files[0];
        if (!file) return;
        if (file.size > 2 * 1024 * 1024) {
          if (proofError) { proofError.textContent = 'Ukuran file maksimal 2 MB.'; proofError.classList.add('show'); }
          fileInput.value = '';
          return;
        }
        if (proofError) proofError.classList.remove('show');
        const reader = new FileReader();
        reader.onload = () => {
          proofData = reader.result;
          if (file.type.indexOf('image') === 0) {
            preview.innerHTML = '<img class="upload-preview" src="' + proofData + '" alt="Pratinjau bukti pembayaran">';
          } else {
            preview.innerHTML = '<div class="alert alert-success" style="margin-top:10px">' + U.icon('check-circle') + '<span>' + esc(file.name) + ' siap dikirim.</span></div>';
          }
        };
        reader.readAsDataURL(file);
      });
    }
    const demoProofBtn = document.getElementById('proof-demo');
    if (demoProofBtn) demoProofBtn.addEventListener('click', () => {
      proofData = S.demoProof();
      if (proofError) proofError.classList.remove('show');
      preview.innerHTML = '<img class="upload-preview" src="' + proofData + '" alt="Contoh bukti pembayaran">';
    });

    const proofForm = document.getElementById('proof-form');
    if (proofForm) proofForm.addEventListener('submit', (event) => {
      event.preventDefault();
      if (proofError) proofError.classList.remove('show');
      if (!proofData) {
        if (proofError) { proofError.textContent = 'Unggah bukti pembayaran atau gunakan bukti contoh.'; proofError.classList.add('show'); }
        return;
      }
      const amount = Number(document.getElementById('proof-amount').value || order.total);
      if (!amount || amount <= 0) {
        if (proofError) { proofError.textContent = 'Nominal pembayaran tidak valid.'; proofError.classList.add('show'); }
        return;
      }
      const method = document.getElementById('proof-method').value;
      S.submitPaymentProof(order.id, {
        method: method,
        amount: amount,
        proof: proofData,
        notes: document.getElementById('proof-notes').value
      });
      setFlash('Bukti pembayaran berhasil dikirim. Menunggu verifikasi admin.', 'success');
      window.setTimeout(() => window.location.reload(), 500);
    });
  }

  /* ------------------------------- invoice ------------------------------- */
  function initInvoice() {
    const user = U.guardAuth();
    if (!user) return;
    const root = document.getElementById('invoice-root');
    if (!root) return;
    const order = S.getOrder(U.qs('order'));
    if (!order || !U.canAccessOrder(order)) {
      orderError(root, 'Invoice tidak ditemukan', 'Invoice ini tidak tersedia untuk akun Anda.');
      return;
    }
    const invoice = S.getInvoiceByOrder(order.id);
    const items = S.getItems(order.id);
    const paid = isPaidOrder(order);
    const status = invoice ? S.paymentStatusInfo(invoice.payment_status) : null;

    document.title = 'Invoice ' + (invoice ? invoice.invoice_number : order.order_number) + ' — NekoDigital';
    root.innerHTML = '<div class="invoice-sheet print-full">' +
      '<div class="invoice-head">' +
        '<div><div class="invoice-title">NekoDigital</div><div class="invoice-sub">Digital Solution for UMKM</div>' +
          '<div class="invoice-sub" style="margin-top:8px">' + esc(S.settings().site_email) + '<br>' + esc(S.settings().site_phone) + '</div></div>' +
        '<div class="invoice-meta"><div style="font-size:1.1rem;font-weight:700;color:var(--ink);letter-spacing:.05em">INVOICE</div>' +
          '<div class="inv-no">' + esc(invoice ? invoice.invoice_number : '-') + '</div>' +
          '<div style="margin-top:6px">' + U.paymentBadge(invoice ? invoice.payment_status : 'unpaid') + '</div></div>' +
      '</div>' +
      '<div class="invoice-parties">' +
        '<div><h4>Ditagihkan kepada</h4><div class="party-name">' + esc(order.customer_name) + '</div>' +
          '<div>' + esc(order.company_name || '') + '</div><div>' + esc(order.customer_email) + '</div>' +
          '<div>' + esc(order.customer_phone) + '</div><div>' + esc(order.address || '') + '</div></div>' +
        '<div><h4>Detail Invoice</h4>' +
          '<div class="kv" style="gap:6px">' +
            '<div class="kv-row"><span>Tanggal</span><strong>' + S.formatDate(invoice ? invoice.invoice_date : order.created_at) + '</strong></div>' +
            '<div class="kv-row"><span>Jatuh tempo</span><strong>' + S.formatDate(invoice ? invoice.due_date : order.created_at) + '</strong></div>' +
            '<div class="kv-row"><span>No. Pesanan</span><strong>' + esc(order.order_number) + '</strong></div>' +
            '<div class="kv-row"><span>Metode</span><strong>' + esc(paymentMethodLabel(invoice ? invoice.payment_method : null)) + '</strong></div>' +
          '</div></div>' +
      '</div>' +
      '<div class="table-wrap" style="box-shadow:none"><table class="table"><thead><tr><th>Layanan</th><th>Paket</th><th class="num">Harga</th></tr></thead><tbody>' +
      items.map((item) => '<tr><td>' + esc(item.service_name) + (item.requirements ? '<div class="text-muted" style="font-size:.78rem;margin-top:3px">' + esc(item.requirements) + '</div>' : '') + '</td>' +
        '<td>' + esc(item.package_name || '-') + '</td><td class="num">' + money(item.price) + '</td></tr>').join('') +
      '</tbody><tfoot>' +
        '<tr><td colspan="2">Subtotal</td><td class="num">' + money(order.subtotal) + '</td></tr>' +
        '<tr><td colspan="2">Biaya Tambahan</td><td class="num">' + money(order.extra_fee) + '</td></tr>' +
        '<tr><td colspan="2">Diskon</td><td class="num">- ' + money(order.discount) + '</td></tr>' +
        '<tr><td colspan="2">Total</td><td class="num">' + money(order.total) + '</td></tr>' +
      '</tfoot></table></div>' +
      (status && status.label === 'Lunas' ? '<div class="alert alert-success" style="margin-top:20px">' + U.icon('check-circle') + '<span>Invoice ini sudah lunas. Terima kasih atas pembayaran Anda.</span></div>' :
        '<div class="alert alert-warning" style="margin-top:20px">' + U.icon('alert') + '<span>Invoice belum lunas. ' +
        '<a class="text-primary" style="font-weight:700" href="' + U.url('pembayaran.html?order=' + order.id) + '">Bayar sekarang</a>.</span></div>') +
      '<div class="invoice-actions no-print">' +
        '<button class="btn btn-primary" type="button" id="print-invoice">' + U.icon('print') + ' Print Invoice</button>' +
        '<a class="btn btn-outline" href="' + U.url('struk.html?order=' + order.id) + '">' + U.icon('invoice') + ' Lihat Struk</a>' +
        '<a class="btn btn-outline" href="' + U.url('pembayaran.html?order=' + order.id) + '">' + U.icon('credit-card') + ' Halaman Pembayaran</a>' +
        '<a class="btn btn-ghost" href="' + U.url('dashboard.html') + '">Kembali</a>' +
      '</div>' +
    '</div>';

    const printBtn = document.getElementById('print-invoice');
    if (printBtn) printBtn.addEventListener('click', () => window.print());
  }

  /* ------------------------------- receipt ------------------------------- */
  function initReceipt() {
    const user = U.guardAuth();
    if (!user) return;
    const root = document.getElementById('receipt-root');
    if (!root) return;
    const order = S.getOrder(U.qs('order'));
    if (!order || !U.canAccessOrder(order)) {
      orderError(root, 'Struk tidak ditemukan', 'Struk ini tidak tersedia untuk akun Anda.');
      return;
    }
    const invoice = S.getInvoiceByOrder(order.id);
    const items = S.getItems(order.id);
    const paid = isPaidOrder(order);
    root.innerHTML = '<div class="receipt-shell">' +
      '<div class="flex flex-wrap gap-2 no-print" style="justify-content:center;margin-bottom:16px">' +
        '<button class="btn btn-primary" type="button" id="print-receipt">' + U.icon('print') + ' Print Struk</button>' +
        '<a class="btn btn-outline" href="' + U.url('invoice.html?order=' + order.id) + '">' + U.icon('arrow-left') + ' Kembali ke Invoice</a>' +
      '</div>' +
      '<div class="receipt-paper">' +
        '<div class="center bold r-brand">NEKODIGITAL</div>' +
        '<div class="center">Digital Solution for UMKM</div>' +
        '<div class="center" style="font-size:.65rem;color:#6b7280">' + esc(S.settings().site_address) + '</div>' +
        '<div class="r-line"></div>' +
        '<div class="r-row"><span>No. Transaksi</span><span>' + esc(order.order_number) + '</span></div>' +
        '<div class="r-row"><span>No. Invoice</span><span>' + esc(invoice ? invoice.invoice_number : '-') + '</span></div>' +
        '<div class="r-row"><span>Tanggal</span><span>' + S.formatDateTime(new Date().toISOString()) + '</span></div>' +
        '<div class="r-row"><span>Pelanggan</span><span>' + esc(order.customer_name) + '</span></div>' +
        '<div class="r-line"></div>' +
        items.map((item) => '<div>' + esc(item.service_name) + (item.package_name ? ' - ' + esc(item.package_name) : '') + '</div>' +
          '<div class="r-row"><span></span><span>' + money(item.price) + '</span></div>').join('') +
        '<div class="r-line"></div>' +
        '<div class="r-row bold"><span>TOTAL</span><span>' + money(order.total) + '</span></div>' +
        '<div class="r-row"><span>Metode</span><span>' + esc(paymentMethodLabel(invoice ? invoice.payment_method : null)) + '</span></div>' +
        '<div class="r-row"><span>Status</span><span>' + (paid ? 'LUNAS' : S.statusInfo(order.status).label.toUpperCase()) + '</span></div>' +
        '<div class="r-line"></div>' +
        '<div class="center">Terima kasih telah menggunakan<br>layanan NekoDigital</div>' +
        '<div class="receipt-qr"><div style="text-align:center"><div class="qr-grid" id="receipt-qr"></div><div class="qr-brand">' + esc(invoice ? invoice.invoice_number : order.order_number) + '</div></div></div>' +
        '<div class="center" style="margin-top:8px;font-size:.6rem;color:#6b7280">Struk demo — bukan bukti pembayaran resmi</div>' +
      '</div></div>';
    U.renderQr(document.getElementById('receipt-qr'), invoice ? invoice.invoice_number : order.order_number);
    const printBtn = document.getElementById('print-receipt');
    if (printBtn) printBtn.addEventListener('click', () => window.print());
  }

  /* ------------------------------ dashboard ------------------------------ */
  function initDashboard() {
    const user = U.guardAuth();
    if (!user) return;
    if (user.role === 'admin') { window.location.replace(U.url('admin/index.html')); return; }
    const greeting = document.getElementById('dash-greeting');
    const dateEl = document.getElementById('dash-date');
    if (greeting) greeting.textContent = 'Halo, ' + user.name.split(' ')[0] + ' 👋';
    if (dateEl) dateEl.textContent = S.formatDate(new Date().toISOString(), true);

    const stats = S.customerStats(user.id);
    const statsEl = document.getElementById('dash-stats');
    if (statsEl) {
      const cards = [
        { label: 'Total Pesanan', value: stats.total, icon: 'box', tone: '' },
        { label: 'Menunggu Pembayaran', value: stats.pending, icon: 'clock', tone: 'amber' },
        { label: 'Dikerjakan', value: stats.in_progress, icon: 'tools', tone: 'blue' },
        { label: 'Selesai', value: stats.completed, icon: 'check-circle', tone: 'green' },
        { label: 'Total Transaksi', value: money(stats.total_spent), icon: 'credit-card', tone: '' }
      ];
      statsEl.innerHTML = cards.map((c) =>
        '<div class="stat-card ' + c.tone + '"><span class="stat-icon">' + U.icon(c.icon) + '</span>' +
        '<div class="stat-label">' + c.label + '</div><div class="stat-value">' + c.value + '</div></div>').join('');
    }

    const orders = S.userOrders(user.id).slice(0, 5);
    const recent = document.getElementById('dash-recent');
    if (recent) {
      recent.innerHTML = orders.length ? '<div class="table-wrap" style="box-shadow:none;border:0"><table class="table"><thead><tr>' +
        '<th>No. Pesanan</th><th>Layanan</th><th>Status</th><th class="num">Total</th><th class="num">Aksi</th></tr></thead><tbody>' +
        orders.map((o) => '<tr><td><a class="text-primary" style="font-weight:600" href="' + U.url('invoice.html?order=' + o.id) + '">' + esc(o.order_number) + '</a>' +
          '<div class="text-muted" style="font-size:.72rem">' + S.formatDate(o.created_at) + '</div></td>' +
          '<td>' + esc(orderServiceLabel(o)) + '</td><td>' + U.badge(o.status) + '</td>' +
          '<td class="num">' + money(o.total) + '</td>' +
          '<td class="num">' + (isPaidOrder(o)
            ? '<a class="link-arrow" href="' + U.url('invoice.html?order=' + o.id) + '">Invoice</a>'
            : '<a class="link-arrow" href="' + U.url('pembayaran.html?order=' + o.id) + '">Bayar</a>') + '</td></tr>').join('') +
        '</tbody></table></div>' : U.emptyState('box', 'Belum ada pesanan', 'Mulai pesan layanan pertama Anda dan pantau progresnya di sini.',
          '<a class="btn btn-primary" href="' + U.url('layanan.html') + '">Lihat Layanan</a>');
    }
    const proj = document.getElementById('dash-project');
    if (proj) {
      const projects = S.userProjects(user.id).filter((p) => !['completed', 'cancelled'].includes(p.status));
      if (projects.length) {
        const p = projects[0];
        const updates = S.getProjectUpdates(p.id);
        const last = updates[updates.length - 1];
        proj.innerHTML = '<div class="panel"><div class="panel-head"><h3>Proyek Aktif</h3>' + U.badge(p.status) + '</div>' +
          '<div class="panel-body"><div style="font-weight:600;color:var(--ink)">' + esc(p.title) + '</div>' +
          (last ? '<p class="text-muted" style="font-size:.84rem;margin-top:6px">' + esc(last.note || S.statusInfo(last.status).label) + '</p>' +
            '<div class="text-muted" style="font-size:.74rem;margin-top:4px">' + S.formatDateTime(last.created_at) + '</div>' : '') +
          '<a class="btn btn-outline btn-sm" style="margin-top:14px" href="' + U.url('proyek.html') + '">Lihat Proyek</a></div></div>';
      } else {
        proj.innerHTML = '<div class="panel"><div class="panel-head"><h3>Proyek Aktif</h3></div><div class="panel-body text-muted" style="font-size:.86rem">Tidak ada proyek aktif saat ini.</div></div>';
      }
    }
  }

  /* -------------------------------- orders ------------------------------- */
  function initOrders() {
    const user = U.guardAuth();
    if (!user) return;
    const listEl = document.getElementById('orders-list');
    const filtersEl = document.getElementById('order-filters');
    if (!listEl) return;
    const orders = S.userOrders(user.id);
    let filter = 'all';

    const groups = {
      all: () => true,
      pending: (o) => o.status === 'pending_payment',
      process: (o) => ['paid', 'payment_verified', 'waiting_brief', 'in_progress', 'review', 'revision'].includes(o.status),
      completed: (o) => o.status === 'completed',
      cancelled: (o) => o.status === 'cancelled'
    };

    function render() {
      const filtered = orders.filter(groups[filter] || groups.all);
      if (filtersEl) {
        const tabs = [
          { key: 'all', label: 'Semua', count: orders.length },
          { key: 'pending', label: 'Menunggu', count: orders.filter(groups.pending).length },
          { key: 'process', label: 'Diproses', count: orders.filter(groups.process).length },
          { key: 'completed', label: 'Selesai', count: orders.filter(groups.completed).length },
          { key: 'cancelled', label: 'Dibatalkan', count: orders.filter(groups.cancelled).length }
        ];
        filtersEl.innerHTML = tabs.map((t) =>
          '<button class="filter-tab' + (filter === t.key ? ' active' : '') + '" type="button" data-filter="' + t.key + '">' +
          t.label + '<span class="count">' + t.count + '</span></button>').join('');
        filtersEl.querySelectorAll('[data-filter]').forEach((btn) => {
          btn.addEventListener('click', () => { filter = btn.getAttribute('data-filter'); render(); });
        });
      }
      listEl.innerHTML = filtered.length ? filtered.map((o) => {
        const item = firstItem(o);
        return '<div class="order-item">' +
          '<div class="order-main"><span class="order-icon">' + U.icon(o.status === 'completed' ? 'check-circle' : 'box') + '</span>' +
            '<div><div class="order-title">' + esc(item ? item.service_name : 'Pesanan') + (item && item.package_name ? ' — ' + esc(item.package_name) : '') + '</div>' +
            '<div class="order-sub">' + esc(o.order_number) + ' &middot; ' + S.formatDate(o.created_at) + '</div></div></div>' +
          '<div class="order-side">' + U.badge(o.status) + '<span class="order-total">' + money(o.total) + '</span>' +
            (isPaidOrder(o)
              ? '<a class="btn btn-outline btn-sm" href="' + U.url('invoice.html?order=' + o.id) + '">Invoice</a>'
              : '<a class="btn btn-primary btn-sm" href="' + U.url('pembayaran.html?order=' + o.id) + '">Bayar</a>') +
          '</div></div>';
      }).join('') : U.emptyState('box', 'Tidak ada pesanan', 'Belum ada pesanan pada filter ini.',
        '<a class="btn btn-primary" href="' + U.url('layanan.html') + '">Pesan Layanan</a>');
    }
    render();
  }

  /* ------------------------------- invoices ------------------------------ */
  function initInvoices() {
    const user = U.guardAuth();
    if (!user) return;
    const body = document.getElementById('invoices-body');
    const empty = document.getElementById('invoices-empty');
    const wrap = document.getElementById('invoices-wrap');
    if (!body) return;
    const invoices = S.userInvoices(user.id);
    if (!invoices.length) {
      if (wrap) wrap.classList.add('hidden');
      if (empty) empty.innerHTML = U.emptyState('invoice', 'Belum ada invoice', 'Invoice akan muncul setelah Anda membuat pesanan.',
        '<a class="btn btn-primary" href="' + U.url('layanan.html') + '">Lihat Layanan</a>');
      return;
    }
    body.innerHTML = invoices.map((inv) => {
      const order = S.getOrder(inv.order_id);
      return '<tr><td><strong style="color:var(--ink)">' + esc(inv.invoice_number) + '</strong></td>' +
        '<td>' + S.formatDate(inv.invoice_date) + '</td>' +
        '<td>' + U.badge(order ? order.status : inv.work_status) + '</td>' +
        '<td>' + U.paymentBadge(inv.payment_status) + '</td>' +
        '<td class="num">' + money(inv.total) + '</td>' +
        '<td class="num"><a class="link-arrow" href="' + U.url('invoice.html?order=' + inv.order_id) + '">Lihat</a></td></tr>';
    }).join('');
  }

  /* ------------------------------- payments ------------------------------ */
  function initPayments() {
    const user = U.guardAuth();
    if (!user) return;
    const list = document.getElementById('payments-list');
    if (!list) return;
    const orders = S.userOrders(user.id);
    list.innerHTML = orders.length ? orders.map((o) => {
      const item = firstItem(o);
      return '<div class="card card-pad" style="margin-bottom:14px">' +
        '<div class="flex items-center justify-between gap-3 flex-wrap">' +
          '<div><div style="font-weight:700;color:var(--ink)">' + esc(o.order_number) + '</div>' +
          '<div class="text-muted" style="font-size:.82rem;margin-top:2px">' + esc(item ? item.service_name : '') + ' &middot; ' + S.formatDate(o.created_at) + '</div></div>' +
          U.badge(o.status) + '</div>' +
        '<div class="flex items-center justify-between gap-3 flex-wrap" style="margin-top:14px">' +
          '<div class="text-muted" style="font-size:.86rem">Total: <strong style="color:var(--ink)">' + money(o.total) + '</strong></div>' +
          (isPaidOrder(o)
            ? '<a class="btn btn-outline btn-sm" href="' + U.url('invoice.html?order=' + o.id) + '">Lihat Invoice</a>'
            : '<a class="btn btn-primary btn-sm" href="' + U.url('pembayaran.html?order=' + o.id) + '">Bayar Sekarang</a>') +
        '</div></div>';
    }).join('') : U.emptyState('credit-card', 'Belum ada data pembayaran', 'Pembayaran akan muncul setelah Anda membuat pesanan.',
      '<a class="btn btn-primary" href="' + U.url('layanan.html') + '">Pesan Layanan</a>');
  }

  /* ------------------------------- projects ------------------------------ */
  function initProjects() {
    const user = U.guardAuth();
    if (!user) return;
    const list = document.getElementById('projects-list');
    if (!list) return;
    const projects = S.userProjects(user.id);
    list.innerHTML = projects.length ? projects.map((p) => {
      const order = S.getOrder(p.order_id);
      const updates = S.getProjectUpdates(p.id);
      return '<div class="card project-card" style="margin-bottom:16px">' +
        '<div class="project-head"><div><h3>' + esc(p.title) + '</h3>' +
          '<div class="p-sub">' + (order ? 'Pesanan ' + esc(order.order_number) : '') + '</div></div>' + U.badge(p.status) + '</div>' +
        '<div class="timeline">' + updates.map((u, i) =>
          '<div class="timeline-item' + (i === updates.length - 1 ? '' : ' done') + '"><span class="timeline-dot"></span>' +
            '<h4>' + esc(S.statusInfo(u.status).label) + '</h4>' +
            '<div class="time">' + S.formatDateTime(u.created_at) + '</div>' +
            (u.note ? '<p>' + esc(u.note) + '</p>' : '') + '</div>').join('') + '</div>' +
      '</div>';
    }).join('') : U.emptyState('tools', 'Belum ada proyek', 'Proyek akan muncul setelah pesanan dibuat.',
      '<a class="btn btn-primary" href="' + U.url('layanan.html') + '">Pesan Layanan</a>');
  }

  /* -------------------------------- profile ------------------------------ */
  function initProfile() {
    const user = U.guardAuth();
    if (!user) return;
    const form = document.getElementById('profile-form');
    if (!form) return;
    const nameEl = document.getElementById('profile-display-name');
    const emailEl = document.getElementById('profile-display-email');
    const avatarEl = document.getElementById('profile-avatar');
    const sinceEl = document.getElementById('profile-since');
    const ordersEl = document.getElementById('profile-orders');
    if (nameEl) nameEl.textContent = user.name;
    if (emailEl) emailEl.textContent = user.email;
    if (avatarEl) avatarEl.textContent = S.initials(user.name);
    if (sinceEl) sinceEl.textContent = S.formatDate(user.created_at, true);
    if (ordersEl) ordersEl.textContent = S.userOrders(user.id).length + ' pesanan';

    document.getElementById('profile-name').value = user.name || '';
    document.getElementById('profile-email').value = user.email || '';
    document.getElementById('profile-phone').value = user.phone || '';
    document.getElementById('profile-company').value = user.company_name || '';
    document.getElementById('profile-address').value = user.address || '';

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const name = document.getElementById('profile-name').value.trim();
      if (!name) { U.toast('Nama tidak boleh kosong.', 'error'); return; }
      S.updateProfile({
        name: name,
        phone: document.getElementById('profile-phone').value,
        company_name: document.getElementById('profile-company').value,
        address: document.getElementById('profile-address').value
      });
      setFlash('Profil berhasil diperbarui.', 'success');
      window.location.reload();
    });
  }

  /* ----------------------------------------------------------------------- */
  function boot() {
    const page = document.body.getAttribute('data-page') || 'home';
    U.mountSite(PAGE_NAV[page] || '');
    consumeFlash();

    switch (page) {
      case 'home': initHome(); break;
      case 'services': initServices(); break;
      case 'service-detail': initServiceDetail(); break;
      case 'login': initLogin(); break;
      case 'register': initRegister(); break;
      case 'checkout': initCheckout(); break;
      case 'payment': initPayment(); break;
      case 'invoice': initInvoice(); break;
      case 'receipt': initReceipt(); break;
      case 'dashboard': initDashboard(); break;
      case 'orders': initOrders(); break;
      case 'invoices': initInvoices(); break;
      case 'payments': initPayments(); break;
      case 'projects': initProjects(); break;
      case 'profile': initProfile(); break;
      default: break;
    }

    // guard admin visiting a customer page that manages orders
    const user = S.currentUser();
    if (user && user.role === 'admin' && ['checkout'].includes(page)) {
      U.toast('Anda login sebagai admin. Pesanan akan tercatat atas akun admin.', 'info');
    }
  }

  document.addEventListener('DOMContentLoaded', boot);
})();
