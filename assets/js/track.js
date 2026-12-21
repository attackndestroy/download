/* ============================================================
   ATTDES — Lightweight visitor tracker (placeholder)

   - No external dependencies, no blocking.
   - By default only logs to console.debug (dev-friendly).
   - Set window.ATTDES_TRACK_ENDPOINT before this script to
     POST JSON payloads to your own collector:
       <script>window.ATTDES_TRACK_ENDPOINT = 'https://…';</script>
       <script src="assets/js/track.js"></script>
   - Exposes: window.ATTDES.track(eventName, meta)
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

  var ENDPOINT = window.ATTDES_TRACK_ENDPOINT || '';

  /* ---------- Transport ---------- */
  function send(payload) {
    if (!ENDPOINT) {
      if (window.console && console.debug) {
        console.debug('[ATTDES.track]', payload);
      }
      return;
    }
    try {
      var body = JSON.stringify(payload);
      if (navigator.sendBeacon) {
        navigator.sendBeacon(
          ENDPOINT,
          new Blob([body], { type: 'application/json' })
        );
      } else {
        fetch(ENDPOINT, {
          method: 'POST',
          body: body,
          headers: { 'Content-Type': 'application/json' },
          keepalive: true
        }).catch(function () { /* swallow */ });
      }
    } catch (e) {
      /* swallow — tracking must never break the page */
    }
  }

  /* ---------- Public API ---------- */
  function track(event, meta) {
    send({
      event: event || 'pageview',
      path: window.location.pathname,
      search: window.location.search || '',
      referrer: document.referrer || '',
      lang: document.documentElement.lang || 'en',
      dir: document.documentElement.dir || 'ltr',
      title: document.title || '',
      ts: Date.now(),
      meta: meta || null
    });
  }

  window.ATTDES.track = track;

  /* Fire initial pageview */
  track('pageview');
})();