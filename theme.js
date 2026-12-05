/* Theme toggle. */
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
  });
  applyToggleLabel();
})();

/* Footer year follows the visitor's current year (2026 in the HTML is the no-JS fallback). */
(function () {
  var y = String(new Date().getFullYear());
  Array.prototype.forEach.call(document.querySelectorAll('[data-year]'), function (el) { el.textContent = y; });
})();
