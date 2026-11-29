/* Theme toggle and commonplace book quote. */
(function () {
  'use strict';

  /* ---------- theme toggle ---------- */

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
  });
  applyToggleLabel();

  /* ---------- candle flame ---------- */

  var candle = document.getElementById('candle');
  var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var gust = 0, gustTarget = 0, nextGust = 0;

  function wave(t, f, p) { return Math.sin(t * f + p); }

  function frame(ms) {
    var t = ms / 1000;
    if (t > nextGust) {
      gustTarget = Math.random() < 0.5 ? -(0.1 + Math.random() * 0.22) : 0;
      nextGust = t + 0.15 + Math.random() * 1.1;
    }
    gust += (gustTarget - gust) * 0.12;
    // layered incommensurate waves: slow breathing, mid wobble, fast shimmer
    var n = 0.5 * wave(t, 1.3, 0) + 0.3 * wave(t, 3.7, 1.7) + 0.2 * wave(t, 9.1, 4.2);
    var i = 0.92 + 0.1 * n + gust * 0.5;
    var sway = 0.6 * wave(t, 2.1, 2.4) + 0.4 * wave(t, 5.3, 0.6);
    candle.style.setProperty('--i', Math.max(0.55, i).toFixed(3));
    candle.style.setProperty('--s', (1 + 0.035 * n + gust * 0.12).toFixed(3));
    candle.style.setProperty('--cx', (14 + sway * 0.45).toFixed(2) + '%');
    candle.style.setProperty('--cy', (88 + wave(t, 1.7, 3.1) * 0.5 - gust * 2).toFixed(2) + '%');
    if (!still) requestAnimationFrame(frame);
  }
  if (candle) requestAnimationFrame(frame);

  /* ---------- commonplace book ---------- */

  var QUOTES = [
    { text: 'What you seek is seeking you.', cite: 'Rumi' },
    { text: 'The wound is the place where the light enters you.', cite: 'Rumi' },
    { text: "फ़िक्र-ए-मआश, इश्क़-ए-बुताँ, याद-ए-रफ़्तगाँ\nइस ज़िंदगी में अब कोई क्या क्या किया करे", cite: 'Sauda' },
    { text: 'Not all those who wander are lost.', cite: 'Tolkien' }
  ];

  var pick = QUOTES[Math.floor(Math.random() * QUOTES.length)];
  document.getElementById('quote-text').textContent = pick.text;
  document.getElementById('quote-cite').textContent = pick.cite;
})();
