/* ============================================================
   ATTDES — Sticky header injector
   Usage:
     root pages         → <script src="assets/js/header.js"></script>
     /dashboard/        → <script src="../assets/js/header.js"></script>
     /dl/modslib/       → <script src="../../assets/js/header.js"></script>

   Adapts brand label, nav labels, and layout automatically to
   document.documentElement.dir ("ltr" | "rtl").
   ============================================================ */
(function () {
  'use strict';

  /* ---------- Base prefix detection ---------- */
  function computeBase() {
    if (typeof window.__ATTDES_BASE__ === 'string') return window.__ATTDES_BASE__;

    var s = document.currentScript;
    if (!s) {
      var all = document.getElementsByTagName('script');
      for (var i = all.length - 1; i >= 0; i--) {
        if ((all[i].getAttribute('src') || '').indexOf('assets/js/') !== -1) {
          s = all[i];
          break;
        }
      }
    }
    if (s) {
      var src = s.getAttribute('src') || '';
      var idx = src.lastIndexOf('assets/js/');
      if (idx >= 0) {
        window.__ATTDES_BASE__ = src.slice(0, idx);
        return window.__ATTDES_BASE__;
      }
    }

    /* Fallback: compute depth from pathname.
       "/" or "/index.html"       → ""
       "/dashboard/" or "/dashboard/modslib.html" → "../"
       "/dl/modslib/download.html" → "../../" */
    var path = window.location.pathname || '/';
    var endsWithSlash = path.charAt(path.length - 1) === '/';
    var segments = path.replace(/^\/+|\/+$/g, '').split('/').filter(function (x) { return x.length > 0; });
    var depth = endsWithSlash ? segments.length : Math.max(0, segments.length - 1);
    var prefix = '';
    for (var i = 0; i < depth; i++) prefix += '../';
    window.__ATTDES_BASE__ = prefix;
    return prefix;
  }

  var BASE = computeBase();
  window.ATTDES = window.ATTDES || {};
  window.ATTDES.base = BASE;

  /* ---------- Direction helpers ---------- */
  function isRtl() {
    var h = document.documentElement;
    var dir = h.getAttribute('dir') || h.dir || '';
    return String(dir).toLowerCase() === 'rtl';
  }

  function labels() {
    if (isRtl()) {
      return {
        home: 'الرئيسية',
        modslib: 'مودسليب',
        dashboard: 'لوحة',
        brandAria: 'ATTDES — الصفحة الرئيسية',
        navAria: 'القائمة الرئيسية',
        logoAlt: 'ATTDES'
      };
    }
    return {
      home: 'Home',
      modslib: 'ModsLib',
      dashboard: 'Dashboard',
      brandAria: 'ATTDES — Home',
      navAria: 'Primary navigation',
      logoAlt: 'ATTDES'
    };
  }

  /* ---------- Active-link detection ---------- */
  function isActive(href) {
    try {
      var linkPath = new URL(href, window.location.href).pathname.replace(/\/+$/, '') || '/';
      var curPath = window.location.pathname.replace(/\/+$/, '') || '/';
      return linkPath === curPath;
    } catch (e) {
      return false;
    }
  }

  /* ---------- Build ---------- */
  function buildHeader() {
    if (document.querySelector('.attd-header')) return;

    var L = labels();

    var navItems = [
      { href: BASE + 'index.html', label: L.home },
      { href: BASE + 'modslib.html', label: L.modslib },
      { href: BASE + 'dashboard/modslib.html', label: L.dashboard }
    ];

    var navHtml = navItems.map(function (n) {
      var active = isActive(n.href);
      return '<a class="attd-nav-link' + (active ? ' active' : '') + '" ' +
             'href="' + n.href + '"' +
             (active ? ' aria-current="page"' : '') + '>' +
             n.label +
             '</a>';
    }).join('');

    var header = document.createElement('header');
    header.className = 'attd-header';
    header.setAttribute('role', 'banner');
    header.innerHTML =
      '<div class="attd-header-inner">' +
        '<a class="attd-brand" href="' + BASE + 'index.html" aria-label="' + L.brandAria + '">' +
          '<img src="' + BASE + 'image/logo.png" alt="' + L.logoAlt + '" width="32" height="32" />' +
          '<span><b>ATTDES</b></span>' +
        '</a>' +
        '<div class="attd-header-spacer"></div>' +
        '<nav class="attd-nav" aria-label="' + L.navAria + '">' + navHtml + '</nav>' +
      '</div>';

    /* Graceful logo fallback */
    var logo = header.querySelector('.attd-brand img');
    if (logo) {
      logo.addEventListener('error', function () {
        this.style.visibility = 'hidden';
      });
    }

    document.body.prepend(header);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', buildHeader);
  } else {
    buildHeader();
  }
})();