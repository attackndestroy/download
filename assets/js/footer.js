/* ============================================================
   ATTDES — Unified footer injector
   Includes "© 2027 ATTDES" + "Affiliated Sites" section loaded
   dynamically from data/affilatedsites.json.
   Adapts labels to RTL/LTR via document.documentElement.dir.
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

  /* ---------- Helpers ---------- */
  function isRtl() {
    var h = document.documentElement;
    var dir = h.getAttribute('dir') || h.dir || '';
    return String(dir).toLowerCase() === 'rtl';
  }

  function labels() {
    if (isRtl()) {
      return {
        affiliates: 'المواقع التابعة',
        loading: 'جارٍ تحميل المواقع التابعة…',
        empty: 'لا توجد مواقع تابعة حاليًا.',
        rights: 'جميع الحقوق محفوظة'
      };
    }
    return {
      affiliates: 'Affiliated Sites',
      loading: 'Loading affiliated sites…',
      empty: 'No affiliated sites yet.',
      rights: 'All rights reserved'
    };
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }

  /* ---------- Data ---------- */
  function loadAffiliates() {
    return fetch(BASE + 'data/affilatedsites.json', { cache: 'force-cache' })
      .then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.json();
      })
      .then(function (j) {
        if (Array.isArray(j)) return j;
        if (j && Array.isArray(j.items)) return j.items;
        if (j && Array.isArray(j.data)) return j.data;
        return [];
      })
      .catch(function (err) {
        console.warn('[ATTDES] footer: failed to load affiliates:', err);
        return [];
      });
  }

  /* ---------- Build ---------- */
  function buildFooter() {
    if (document.querySelector('.attd-footer')) return;

    var L = labels();

    var footer = document.createElement('footer');
    footer.className = 'attd-footer';
    footer.setAttribute('role', 'contentinfo');
    footer.innerHTML =
      '<div class="attd-footer-inner">' +
        '<div class="attd-footer-section">' +
          '<div class="attd-footer-title">' + escapeHtml(L.affiliates) + '</div>' +
          '<div class="attd-affiliates" id="attd-affiliates-list">' +
            '<div class="attd-footer-empty">' + escapeHtml(L.loading) + '</div>' +
          '</div>' +
        '</div>' +
        '<div class="attd-footer-bottom">' +
          '<div>© 2027 <b>ATTDES</b></div>' +
          '<div>' + escapeHtml(L.rights) + '</div>' +
        '</div>' +
      '</div>';

    document.body.appendChild(footer);

    var listEl = footer.querySelector('#attd-affiliates-list');

    loadAffiliates().then(function (items) {
      if (!items || !items.length) {
        listEl.innerHTML =
          '<div class="attd-footer-empty">' + escapeHtml(L.empty) + '</div>';
        return;
      }

      var html = items.map(function (it) {
        if (!it || typeof it !== 'object') return '';
        var name = escapeHtml(it.name || '');
        var link = escapeHtml(it.link || '#');
        var image = escapeHtml(it.image || '');
        var imgHtml = image
          ? '<img src="' + image + '" alt="" loading="lazy" />'
          : '';
        return '<a class="attd-affiliate" href="' + link + '" ' +
                    'target="_blank" rel="noopener noreferrer">' +
                  imgHtml +
                  '<span>' + name + '</span>' +
               '</a>';
      }).filter(function (x) { return x.length > 0; }).join('');

      listEl.innerHTML = html ||
        '<div class="attd-footer-empty">' + escapeHtml(L.empty) + '</div>';

      /* Graceful image fallback (no inline handlers) */
      var imgs = listEl.querySelectorAll('.attd-affiliate img');
      for (var i = 0; i < imgs.length; i++) {
        imgs[i].addEventListener('error', function () {
          this.style.display = 'none';
        });
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', buildFooter);
  } else {
    buildFooter();
  }
})();