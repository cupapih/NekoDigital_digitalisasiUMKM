/* ==========================================================================
   NekoDigital — UI helpers, shared layout, icons, toast
   ========================================================================== */
(function () {
  'use strict';

  const S = window.NekoStore;

  /* ------------------------------- icons --------------------------------- */
  const ICONS = {
    'arrow-right': '<path d="M5 12h14M13 6l6 6-6 6"/>',
    'arrow-left': '<path d="M19 12H5M11 18l-6-6 6-6"/>',
    'arrow-up-right': '<path d="M7 17 17 7M8 7h9v9"/>',
    'chevron-right': '<path d="m9 18 6-6-6-6"/>',
    'chevron-down': '<path d="m6 9 6 6 6-6"/>',
    'check': '<path d="M20 6 9 17l-5-5"/>',
    'check-circle': '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><path d="M22 4 12 14.01l-3-3"/>',
    'x': '<path d="M18 6 6 18M6 6l12 12"/>',
    'alert': '<path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z"/><path d="M12 9v4M12 17h.01"/>',
    'info': '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',
    'home': '<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 22V12h6v10"/>',
    'grid': '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/>',
    'user': '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
    'users': '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
    'box': '<path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5M12 22V12"/>',
    'invoice': '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M16 13H8M16 17H8M10 9H8"/>',
    'tools': '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>',
    'layers': '<path d="m12 2 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5M3 17l9 5 9-5"/>',
    'shopping-cart': '<circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/>',
    'credit-card': '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/>',
    'briefcase': '<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>',
    'image': '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.09-3.09a2 2 0 0 0-2.82 0L6 21"/>',
    'bank': '<path d="M3 21h18M3 10h18M5 6l7-3 7 3M4 10v11M20 10v11M8 14v3M12 14v3M16 14v3"/>',
    'qr': '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM20 14h1M14 20h1M18 20h3v1"/>',
    'settings': '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z"/>',
    'chart': '<path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-3 3"/>',
    'shield': '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/>',
    'plus': '<path d="M12 5v14M5 12h14"/>',
    'trash': '<path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M10 11v6M14 11v6"/>',
    'edit': '<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
    'search': '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>',
    'upload': '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m17 8-5-5-5 5M12 3v12"/>',
    'download': '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5M12 15V3"/>',
    'print': '<path d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/>',
    'eye': '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
    'calendar': '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    'copy': '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
    'mail': '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/>',
    'phone': '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.9.34 1.78.64 2.63a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.45-1.21a2 2 0 0 1 2.11-.45c.85.3 1.73.52 2.63.64A2 2 0 0 1 22 16.92Z"/>',
    'map-pin': '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
    'menu': '<path d="M3 12h18M3 6h18M3 18h18"/>',
    'logout': '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5M21 12H9"/>',
    'sparkles': '<path d="m12 3 1.9 4.6L18.5 9.5l-4.6 1.9L12 16l-1.9-4.6L5.5 9.5l4.6-1.9L12 3Z"/><path d="M19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15Z"/>',
    'monitor': '<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/>',
    'rocket': '<path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09Z"/><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2Z"/><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"/>',
    'clock': '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    'refresh': '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',
    'external': '<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><path d="M15 3h6v6M10 14 21 3"/>',
    'instagram': '<rect x="2" y="2" width="20" height="20" rx="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37Z"/><path d="M17.5 6.5h.01"/>',
    'facebook': '<path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3Z"/>'
  };

  function icon(name, cls) {
    if (name === 'whatsapp') {
      return '<svg class="' + (cls || '') + '" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>';
    }
    return '<svg class="' + (cls || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[name] || ICONS.info) + '</svg>';
  }

  /* ------------------------------- basics -------------------------------- */
  function base() {
    const b = document.body.getAttribute('data-base');
    return b === null ? '' : b;
  }
  function url(path) {
    return base() + path;
  }
  function qs(name) {
    return new URLSearchParams(window.location.search).get(name);
  }
  function esc(value) {
    return String(value === undefined || value === null ? '' : value)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function nl2br(value) {
    return esc(value).replace(/\n/g, '<br>');
  }
  function initials(name) { return S.initials(name); }

  function siteRelative() {
    const parts = window.location.pathname.replace(/\\/g, '/').split('/');
    const file = parts[parts.length - 1] || 'index.html';
    const search = window.location.search || '';
    return (base() === '../' ? 'admin/' : '') + file + search;
  }

  function toast(message, type, title) {
    let stack = document.querySelector('.toast-stack');
    if (!stack) {
      stack = document.createElement('div');
      stack.className = 'toast-stack';
      stack.setAttribute('aria-live', 'polite');
      document.body.appendChild(stack);
    }
    const typeName = type || 'success';
    const titles = { success: 'Berhasil', error: 'Terjadi kesalahan', info: 'Informasi', warning: 'Perhatian' };
    const el = document.createElement('div');
    el.className = 'toast ' + typeName;
    el.innerHTML = icon(typeName === 'success' ? 'check-circle' : typeName === 'error' ? 'alert' : 'info') +
      '<div><strong>' + esc(title || titles[typeName] || 'Informasi') + '</strong><span>' + esc(message) + '</span></div>';
    stack.appendChild(el);
    window.setTimeout(() => {
      el.classList.add('out');
      window.setTimeout(() => el.remove(), 260);
    }, 4200);
  }

  function badge(status) {
    const info = S.statusInfo(status);
    return '<span class="badge ' + info.badge + '">' + esc(info.label) + '</span>';
  }
  function paymentBadge(status) {
    const info = S.paymentStatusInfo(status);
    return '<span class="badge ' + info.badge + '">' + esc(info.label) + '</span>';
  }
  function stars(count) {
    let html = '<div class="stars" aria-label="' + Number(count || 5) + ' dari 5">';
    for (let i = 0; i < Number(count || 5); i++) html += '★';
    return html + '</div>';
  }
  function emptyState(iconName, title, text, action) {
    return '<div class="empty-state"><div class="empty-icon">' + icon(iconName || 'box') + '</div>' +
      '<strong>' + esc(title) + '</strong><p>' + esc(text || '') + '</p>' + (action || '') + '</div>';
  }
  function setLoading(button, loading, label) {
    if (!button) return;
    if (loading) {
      button.dataset.original = button.innerHTML;
      button.disabled = true;
      button.innerHTML = '<span class="spinner-dot"></span> ' + esc(label || 'Memproses...');
    } else {
      button.disabled = false;
      if (button.dataset.original) button.innerHTML = button.dataset.original;
    }
  }
  function copyText(text) {
    const done = () => toast('Berhasil disalin: ' + text, 'success', 'Disalin');
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(done).catch(fallback);
    } else {
      fallback();
    }
    function fallback() {
      const el = document.createElement('textarea');
      el.value = text;
      el.style.position = 'fixed';
      el.style.opacity = '0';
      document.body.appendChild(el);
      el.select();
      try { document.execCommand('copy'); done(); } catch (e) { toast('Gagal menyalin. Salin manual: ' + text, 'error'); }
      el.remove();
    }
  }

  /* ------------------------------- QR mock -------------------------------- */
  function renderQr(container, seed) {
    if (!container) return;
    const size = 21;
    let h = 2166136261;
    const str = String(seed || 'nekodigital');
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    let state = h >>> 0;
    function rnd() {
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
      return state / 4294967296;
    }
    function inFinder(r, c, top, left) {
      const rr = r - top, cc = c - left;
      if (rr < 0 || rr > 6 || cc < 0 || cc > 6) return null;
      if (rr === 0 || rr === 6 || cc === 0 || cc === 6) return true;
      if (rr >= 2 && rr <= 4 && cc >= 2 && cc <= 4) return true;
      return false;
    }
    let html = '';
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        let on;
        const f1 = inFinder(r, c, 0, 0);
        const f2 = inFinder(r, c, 0, size - 7);
        const f3 = inFinder(r, c, size - 7, 0);
        if (f1 !== null) on = f1;
        else if (f2 !== null) on = f2;
        else if (f3 !== null) on = f3;
        else if (r === 7 || c === 7 || r === size - 8 || c === size - 8) on = false;
        else on = rnd() > 0.52;
        html += '<i class="' + (on ? 'on' : '') + '"></i>';
      }
    }
    container.innerHTML = html;
  }

  /* ------------------------------ guards --------------------------------- */
  function redirectLogin() {
    const next = siteRelative();
    window.location.replace(url('login.html?next=' + encodeURIComponent(next)));
  }
  function guardAuth() {
    const user = S.currentUser();
    if (!user) { redirectLogin(); return null; }
    return user;
  }
  function guardAdmin() {
    const user = S.currentUser();
    if (!user) { redirectLogin(); return null; }
    if (user.role !== 'admin') {
      window.location.replace(url('dashboard.html?denied=1'));
      return null;
    }
    return user;
  }
  function canAccessOrder(order) {
    const user = S.currentUser();
    if (!order || !user) return false;
    return user.role === 'admin' || Number(order.user_id) === Number(user.id);
  }

  /* ------------------------------- navbar -------------------------------- */
  function mountSite(active) {
    const user = S.currentUser();
    const s = S.settings();
    const isAdmin = user && user.role === 'admin';
    const dashboardHref = isAdmin ? url('admin/index.html') : url('dashboard.html');

    const navLink = (key, href, label) =>
      '<a class="nav-link' + (active === key ? ' active' : '') + '" href="' + href + '">' + label + '</a>';

    const links = [
      navLink('home', url('index.html'), 'Home'),
      navLink('services', url('layanan.html'), 'Layanan')
    ];
    if (user) {
      links.push(navLink('dashboard', dashboardHref, isAdmin ? 'Admin' : 'Dashboard'));
      if (!isAdmin) {
        links.push(navLink('orders', url('pesanan.html'), 'Pesanan'));
      }
    }

    const authArea = user
      ? '<a class="nav-user desktop-only" href="' + dashboardHref + '">' +
          '<span class="avatar">' + esc(initials(user.name)) + '</span>' +
          '<span class="nav-user-meta"><span class="nav-user-name">' + esc(user.name) + '</span>' +
          '<span class="nav-user-role">' + (isAdmin ? 'Administrator' : 'Pelanggan') + '</span></span>' +
        '</a>' +
        '<button class="btn btn-outline btn-sm desktop-only js-logout" type="button">' + icon('logout') + ' Logout</button>'
      : '<a class="btn btn-ghost btn-sm desktop-only" href="' + url('login.html') + '">Login</a>' +
        '<a class="btn btn-primary btn-sm desktop-only" href="' + url('register.html') + '">Daftar</a>';

    const nav = '<header class="site-nav"><div class="container nav-inner">' +
      '<a class="brand" href="' + url('index.html') + '" aria-label="NekoDigital home">' +
        '<span class="brand-mark">N</span>' +
        '<span><span class="brand-name">Neko<span>Digital</span></span><span class="brand-sub">' + esc(s.site_tagline || 'Digital Solution for UMKM') + '</span></span>' +
      '</a>' +
      '<nav class="nav-links" aria-label="Navigasi utama">' + links.join('') + '</nav>' +
      '<div class="nav-actions">' + authArea +
        '<button class="nav-toggle" type="button" aria-label="Buka menu" aria-expanded="false" aria-controls="mobileMenu">' + icon('menu') + '</button>' +
      '</div></div>' +
      '<div class="mobile-menu" id="mobileMenu">' +
        '<a href="' + url('index.html') + '"' + (active === 'home' ? ' class="active"' : '') + '>Home</a>' +
        '<a href="' + url('layanan.html') + '"' + (active === 'services' ? ' class="active"' : '') + '>Layanan</a>' +
        (user
          ? (isAdmin
              ? '<a href="' + dashboardHref + '">Dashboard Admin</a>'
              : '<a href="' + url('dashboard.html') + '">Dashboard</a>' +
                '<a href="' + url('pesanan.html') + '">Pesanan Saya</a>' +
                '<a href="' + url('invoice-saya.html') + '">Invoice</a>' +
                '<a href="' + url('proyek.html') + '">Proyek</a>' +
                '<a href="' + url('profil.html') + '">Profil</a>') +
            '<button class="mobile-link js-logout" type="button">Logout</button>'
          : '<a href="' + url('login.html') + '">Login</a>' +
            '<a href="' + url('register.html') + '">Daftar</a>' +
            '<a class="btn btn-primary" href="' + url('checkout.html') + '">Mulai Pesan Jasa</a>') +
      '</div></header>';

    document.body.insertAdjacentHTML('afterbegin', nav);

    const wa = 'https://wa.me/' + (s.wa_number || '6283879852282') + '?text=' + encodeURIComponent('Halo NekoDigital, saya ingin konsultasi digitalisasi bisnis.');
    let extra = '<footer class="site-footer"><div class="container">' +
      '<div class="footer-main">' +
        '<div><a class="brand" href="' + url('index.html') + '"><span class="brand-mark">N</span>' +
          '<span><span class="brand-name">Neko<span style="color:#a78bfa">Digital</span></span><span class="brand-sub">' + esc(s.site_tagline || 'Digital Solution for UMKM') + '</span></span></a>' +
          '<p style="margin-top:16px;max-width:300px">Website, branding, dan digital marketing profesional untuk membantu UMKM tumbuh di era digital.</p>' +
          '<div class="footer-social" style="display:flex;gap:8px;margin-top:18px">' +
            '<a href="' + wa + '" target="_blank" rel="noopener" aria-label="WhatsApp">' + icon('whatsapp') + '</a>' +
            '<a href="#" aria-label="Instagram">' + icon('instagram') + '</a>' +
            '<a href="#" aria-label="Facebook">' + icon('facebook') + '</a>' +
          '</div></div>' +
        '<div><h4>Layanan</h4><div class="footer-links">' +
          '<a href="' + url('layanan.html') + '">Website Landing Page</a>' +
          '<a href="' + url('layanan.html') + '">Company Profile</a>' +
          '<a href="' + url('layanan.html') + '">Toko Online</a>' +
          '<a href="' + url('layanan.html') + '">SEO & Digital Marketing</a>' +
        '</div></div>' +
        '<div><h4>Kontak</h4><div class="footer-contact">' +
          '<a href="mailto:' + esc(s.site_email) + '">' + icon('mail') + '<span>' + esc(s.site_email) + '</span></a>' +
          '<a href="' + wa + '" target="_blank" rel="noopener">' + icon('whatsapp') + '<span>' + esc(s.site_phone) + '</span></a>' +
          '<a href="' + url('index.html') + '#faq">' + icon('info') + '<span>FAQ & Bantuan</span></a>' +
        '</div></div>' +
        '<div><h4>Alamat</h4><p style="display:flex;gap:9px"><span style="color:#8b5cf6;margin-top:2px">' + icon('map-pin') + '</span><span>' + esc(s.site_address) + '</span></p>' +
          '<p style="margin-top:16px;font-size:0.78rem;color:#6f7893">Senin–Jumat<br>09.00–18.00 WIB</p>' +
        '</div>' +
      '</div>' +
      '<div class="footer-bottom"><span>© ' + new Date().getFullYear() + ' ' + esc(s.site_name) + '. All rights reserved.</span>' +
        '<span>Dibuat dengan HTML, CSS & JavaScript murni.</span></div>' +
      '</div></footer>' +
      '<a class="wa-float" href="' + wa + '" target="_blank" rel="noopener" aria-label="Chat WhatsApp">' + icon('whatsapp') + '</a>';

    if (user && !isAdmin) {
      const tab = (key, href, ic, label) =>
        '<a class="' + (active === key ? 'active' : '') + '" href="' + href + '">' + icon(ic) + '<span>' + label + '</span></a>';
      extra += '<nav class="mobile-tabbar" aria-label="Navigasi pelanggan">' +
        tab('dashboard', url('dashboard.html'), 'home', 'Home') +
        tab('orders', url('pesanan.html'), 'box', 'Pesanan') +
        tab('invoices', url('invoice-saya.html'), 'invoice', 'Invoice') +
        tab('projects', url('proyek.html'), 'tools', 'Proyek') +
        tab('profile', url('profil.html'), 'user', 'Profil') +
        '</nav>';
      document.body.classList.add('has-tabbar');
    }
    document.body.insertAdjacentHTML('beforeend', extra);

    // interactions
    const toggle = document.querySelector('.nav-toggle');
    const menu = document.getElementById('mobileMenu');
    if (toggle && menu) {
      toggle.addEventListener('click', () => {
        const open = menu.classList.toggle('open');
        toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
        toggle.innerHTML = icon(open ? 'x' : 'menu');
      });
      menu.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => {
        menu.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.innerHTML = icon('menu');
      }));
    }
    document.querySelectorAll('.js-logout').forEach((btn) => {
      btn.addEventListener('click', () => {
        S.logout();
        window.location.href = url('index.html?logout=1');
      });
    });

    // toast from query / session flash messages
    if (qs('logout') === '1') {
      window.history.replaceState({}, '', window.location.pathname);
      toast('Anda telah keluar dari akun.', 'info', 'Logout');
    }
    if (qs('denied') === '1') {
      window.history.replaceState({}, '', window.location.pathname);
      toast('Halaman tersebut hanya dapat diakses administrator.', 'error', 'Akses ditolak');
    }

    initReveal();
  }

  /* ----------------------------- reveal ---------------------------------- */
  function initReveal() {
    const items = document.querySelectorAll('.reveal:not(.in)');
    if (!('IntersectionObserver' in window)) {
      items.forEach((el) => el.classList.add('in'));
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -30px 0px' });
    items.forEach((el) => observer.observe(el));
  }

  /* ------------------------------ exports -------------------------------- */
  window.NekoUI = {
    icon: icon,
    base: base,
    url: url,
    qs: qs,
    esc: esc,
    nl2br: nl2br,
    initials: initials,
    toast: toast,
    badge: badge,
    paymentBadge: paymentBadge,
    stars: stars,
    emptyState: emptyState,
    setLoading: setLoading,
    copyText: copyText,
    renderQr: renderQr,
    guardAuth: guardAuth,
    guardAdmin: guardAdmin,
    canAccessOrder: canAccessOrder,
    mountSite: mountSite,
    initReveal: initReveal,
    siteRelative: siteRelative
  };
})();
