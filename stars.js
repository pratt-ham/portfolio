/* A sky of hand-drawn stars that answer the visitor's hand.
   Twinkling glyph field: stars brighten and lean away as the pointer passes. */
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
    paintSkyColors();
  });
  applyToggleLabel();

  /* ---------- commonplace book ---------- */

  var QUOTES = [
    { text: 'What you seek is seeking you.', cite: 'Rumi' },
    { text: 'The wound is the place where the light enters you.', cite: 'Rumi' },
    { text: 'I am a forest, and a night of dark trees: but he who is not afraid of my darkness will find banks full of roses under my cypresses.', cite: 'Nietzsche' },
    { text: 'Not all those who wander are lost.', cite: 'Tolkien' }
  ];

  var pick = QUOTES[Math.floor(Math.random() * QUOTES.length)];
  document.getElementById('quote-text').textContent = pick.text;
  document.getElementById('quote-cite').textContent = pick.cite;

  /* ---------- star field ---------- */

  var canvas = document.getElementById('sky');
  var ctx = canvas.getContext('2d');
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var GLYPHS = ['\u2726', '\u2727', '\u22C6', '\u2736', '\u272B']; // ✦ ✧ ⋆ ✶ ✫
  var stars = [];
  var width = 0;
  var height = 0;
  var dpr = Math.min(window.devicePixelRatio || 1, 2);

  var pointer = { x: -9999, y: -9999, sx: -9999, sy: -9999, active: false };

  var skyColor = '#c9a35c';

  function paintSkyColors() {
    var probe = getComputedStyle(root).getPropertyValue('--gold');
    if (probe) skyColor = probe.trim();
  }
  paintSkyColors();

  function seed() {
    var count = Math.round((width * height) / 9500);
    count = Math.max(40, Math.min(count, 220));
    stars = [];
    for (var i = 0; i < count; i++) {
      stars.push({
        x: Math.random() * width,
        y: Math.random() * height,
        glyph: GLYPHS[Math.floor(Math.random() * GLYPHS.length)],
        size: 8 + Math.random() * 9,
        base: 0.10 + Math.random() * 0.28,
        phase: Math.random() * Math.PI * 2,
        speed: 0.4 + Math.random() * 1.1,
        ox: 0,
        oy: 0
      });
    }
  }

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    seed();
    if (reduceMotion) draw(0);
  }

  function draw(t) {
    ctx.clearRect(0, 0, width, height);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // ease the smoothed pointer toward the real one
    if (pointer.active) {
      pointer.sx += (pointer.x - pointer.sx) * 0.12;
      pointer.sy += (pointer.y - pointer.sy) * 0.12;
    }

    var seconds = t / 1000;

    for (var i = 0; i < stars.length; i++) {
      var s = stars[i];

      // twinkle
      var alpha = s.base * (0.65 + 0.35 * Math.sin(seconds * s.speed + s.phase));
      var size = s.size;

      // pointer influence: brighten and gently lean away
      var targetOx = 0;
      var targetOy = 0;
      if (pointer.active) {
        var dx = s.x - pointer.sx;
        var dy = s.y - pointer.sy;
        var dist = Math.sqrt(dx * dx + dy * dy);
        var reach = 170;
        if (dist < reach) {
          var near = 1 - dist / reach;
          alpha = Math.min(0.9, alpha + near * 0.5);
          size = s.size * (1 + near * 0.45);
          if (dist > 0.5) {
            var push = near * 14;
            targetOx = (dx / dist) * push;
            targetOy = (dy / dist) * push;
          }
        }
      }
      s.ox += (targetOx - s.ox) * 0.08;
      s.oy += (targetOy - s.oy) * 0.08;

      ctx.font = size + 'px Georgia, serif';
      ctx.globalAlpha = alpha;
      ctx.fillStyle = skyColor;
      ctx.fillText(s.glyph, s.x + s.ox, s.y + s.oy);
    }
    ctx.globalAlpha = 1;
  }

  function loop(t) {
    draw(t);
    window.requestAnimationFrame(loop);
  }

  function onMove(x, y) {
    if (!pointer.active) {
      pointer.sx = x;
      pointer.sy = y;
      pointer.active = true;
    }
    pointer.x = x;
    pointer.y = y;
  }

  window.addEventListener('mousemove', function (e) { onMove(e.clientX, e.clientY); }, { passive: true });
  window.addEventListener('touchmove', function (e) {
    if (e.touches.length > 0) onMove(e.touches[0].clientX, e.touches[0].clientY);
  }, { passive: true });
  window.addEventListener('touchend', function () { pointer.active = false; }, { passive: true });
  window.addEventListener('resize', resize);

  resize();

  if (!reduceMotion) {
    window.requestAnimationFrame(loop);
  }
})();
