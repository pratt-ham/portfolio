/* Theme toggle, candle flame and commonplace book quote. */
(function () {
  'use strict';

  var root = document.documentElement;
  var toggle = document.getElementById('theme-toggle');

  function applyToggleLabel() {
    toggle.setAttribute(
      'aria-label',
      root.dataset.theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'
    );
  }

  toggle.addEventListener('click', function () {
    var next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    try { localStorage.setItem('pb-theme', next); } catch (e) {}
    applyToggleLabel();
    if (next === 'dark') startFlame(); else stopFlame();
  });
  applyToggleLabel();

  /* ---------- candle flame ---------- */

  var candle = document.getElementById('candle');
  var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var gust = 0, gustTarget = 0, nextGust = 0;
  var flameRunning = false;

  function wave(t, f, p) { return Math.sin(t * f + p); }

  /* Ignition: the page loads dark and unlit, the flame catches over a few
     seconds and the text surfaces as its light reaches it. */

  var IGNITE_S = 3.2;
  var igniting = false, igniteStart = 0, igniteLevel = 1;
  var revealEls = [], maxDist = 1;

  function measureReveal() {
    var fx = 0.14 * window.innerWidth;
    var fy = 0.88 * window.innerHeight;
    maxDist = 1;
    revealEls.forEach(function (el) {
      var r = el.getBoundingClientRect();
      var dx = r.left + r.width / 2 - fx;
      var dy = r.top + window.scrollY + r.height / 2 - fy;
      el._d = Math.sqrt(dx * dx + dy * dy);
      if (el._d > maxDist) maxDist = el._d;
    });
    maxDist += 240;
  }

  function beginIgnition() {
    igniting = true;
    igniteStart = 0;
    igniteLevel = 0;
    root.dataset.flame = 'igniting';
    revealEls = Array.prototype.slice.call(
      document.querySelectorAll('.topbar, .hero, main > section, footer')
    );
    revealEls.forEach(function (el) { el.style.opacity = '0'; });
    measureReveal();
    /* a young flame sputters: start with the air knocked out of it */
    gust = -0.45; gustTarget = -0.2; nextGust = 0.35;
  }

  function ignitionFrame(t, i) {
    if (!igniteStart) igniteStart = t;
    var p = Math.min(1, (t - igniteStart) / IGNITE_S);
    var eased = p * (2 - p);
    igniteLevel = Math.min(1, eased * Math.max(0.25, i));
    root.style.setProperty('--ig', igniteLevel.toFixed(3));
    var front = igniteLevel * maxDist * 1.08;
    revealEls.forEach(function (el) {
      var o = (front - el._d) / 260;
      el.style.opacity = String(Math.max(0, Math.min(1, o)));
    });
    if (p >= 1 && igniteLevel > 0.75) {
      igniting = false;
      revealEls.forEach(function (el) { el.style.opacity = ''; });
      root.dataset.flame = 'lit';
    }
  }

  function frame(ms) {
    var t = ms / 1000;
    if (t > nextGust) {
      gustTarget = Math.random() < 0.6 ? -(0.14 + Math.random() * 0.3) : 0;
      nextGust = t + 0.12 + Math.random() * 0.9;
    }
    gust += (gustTarget - gust) * 0.14;
    // layered incommensurate waves: slow breathing, mid wobble, fast shimmer
    var n = 0.5 * wave(t, 1.3, 0) + 0.3 * wave(t, 3.7, 1.7) + 0.2 * wave(t, 9.1, 4.2);
    var i = 0.94 + 0.14 * n + gust * 0.55;
    var sway = 0.6 * wave(t, 2.1, 2.4) + 0.4 * wave(t, 5.3, 0.6);
    root.style.setProperty('--i', Math.max(0.5, i).toFixed(3));
    root.style.setProperty('--s', (1 + 0.05 * n + gust * 0.14).toFixed(3));
    root.style.setProperty('--cx', (14 + sway * 0.55).toFixed(2) + '%');
    root.style.setProperty('--cy', (88 + wave(t, 1.7, 3.1) * 0.6 - gust * 2.4).toFixed(2) + '%');
    // a bright patch of light that wanders over the page on its own
    // incommensurate rhythms, so the flame's flicker plays across the
    // text instead of pulsing the whole page at once
    var m = 0.5 * wave(t, 2.9, 0.9) + 0.3 * wave(t, 6.7, 3.8) + 0.2 * wave(t, 11.3, 1.2);
    root.style.setProperty('--si', Math.max(0, 0.65 + 0.45 * m + gust * 1.2).toFixed(3));
    root.style.setProperty('--sx', (34 + 17 * wave(t, 0.9, 1.1) + 8 * wave(t, 4.3, 2.9) + gust * 10).toFixed(2) + '%');
    root.style.setProperty('--sy', (55 + 20 * wave(t, 0.7, 4.0) + 9 * wave(t, 3.1, 0.4) + gust * 12).toFixed(2) + '%');
    if (igniting) ignitionFrame(t, i);
    if (!still && flameRunning) requestAnimationFrame(frame);
  }

  function startFlame() {
    if (!candle || flameRunning) return;
    flameRunning = true;
    if (root.dataset.flame === 'unlit' && !still) beginIgnition();
    requestAnimationFrame(frame);
  }

  function stopFlame() {
    flameRunning = false;
  }

  window.addEventListener('resize', function () {
    if (revealEls.length) measureReveal();
  });

  if (root.dataset.theme === 'dark') startFlame();
  window.__flameStarted = true;

  /* ---------- commonplace book ---------- */

  var QUOTES = [
    { text: "फ़िक्र-ए-मआश, इश्क़-ए-बुताँ, याद-ए-रफ़्तगाँ\nइस ज़िंदगी में अब कोई क्या क्या किया करे", cite: 'Sauda' }
  ];

  var pick = QUOTES[Math.floor(Math.random() * QUOTES.length)];
  document.getElementById('quote-text').textContent = pick.text;
  document.getElementById('quote-cite').textContent = pick.cite;
})();
