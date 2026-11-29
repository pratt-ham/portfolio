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
