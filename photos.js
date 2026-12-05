/* Photos page lightbox: click to open, arrows / swipe / keys to move, Esc or backdrop to close. */
(function () {
  'use strict';
  /* Random resting order on every load (before the lightbox reads DOM order): Fisher-Yates over the figures,
     and each print may flip its tilt direction. */
  (function () {
    var g = document.getElementById('photo-grid');
    if (!g) return;
    var figs = Array.prototype.slice.call(g.querySelectorAll('figure.ph'));
    for (var i = figs.length - 1; i > 0; i--) {
      var k = Math.floor(Math.random() * (i + 1)), t = figs[i]; figs[i] = figs[k]; figs[k] = t;
    }
    figs.forEach(function (f) {
      var rot = parseFloat(f.style.getPropertyValue('--rot')) || 0;
      if (Math.random() < .5) f.style.setProperty('--rot', (-rot) + 'deg');
      g.appendChild(f);
    });
  })();
  var links = Array.prototype.slice.call(document.querySelectorAll('#photo-grid figure.ph a'));
  if (!links.length) return;
  /* Load shuffle: each print starts at a random spot on the page, slides through one or two more random spots,
     then settles into its own place. In the page plane only, fully opaque, about a second in all. */
  if (!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) && links[0].animate) {
    var grid = document.getElementById('photo-grid'), gr = grid.getBoundingClientRect();
    var vw = document.documentElement.clientWidth;
    var rnd = function (a, b) { return a + Math.random() * (b - a); };
    links.forEach(function (a) {
      var r = a.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      var rot = parseFloat(getComputedStyle(a.parentNode).getPropertyValue('--rot')) || 0;
      var pt = function () {
        return 'translate(' + Math.round(rnd(r.width * .4, vw - r.width * .4) - cx) + 'px,' +
               Math.round(rnd(gr.top + r.height * .3, gr.bottom - r.height * .3) - cy) + 'px) rotate(' + rnd(-24, 24).toFixed(1) + 'deg)';
      };
      var ease = 'cubic-bezier(.3, .7, .3, 1)';
      var frames = [
        { transform: pt(), offset: 0, easing: ease },
        { transform: pt(), offset: .34, easing: ease },
        { transform: pt(), offset: .62, easing: ease },
        { transform: 'translate(' + rnd(-5, 5).toFixed(1) + 'px,' + rnd(-5, 5).toFixed(1) + 'px) rotate(' + (rot + rnd(-3, 3)).toFixed(1) + 'deg)', offset: .86, easing: 'ease-out' },
        { transform: 'rotate(' + rot + 'deg)', offset: 1 }
      ];
      a.animate(frames, { duration: 920, delay: Math.round(Math.random() * 110), fill: 'backwards' });
    });
  }

  var box = null, img, count, idx = 0, lastFocus = null;

  function show(i) {
    idx = (i + links.length) % links.length;
    var a = links[idx], th = a.querySelector('img');
    img.src = a.getAttribute('href');
    img.alt = th.alt;
    count.textContent = (idx + 1) + ' / ' + links.length;
    [1, -1].forEach(function (d) {
      var n = new Image(); n.src = links[(idx + d + links.length) % links.length].getAttribute('href');
    });
  }

  function mk(cls, label, text, fn) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = cls; b.setAttribute('aria-label', label); b.textContent = text;
    b.addEventListener('click', function (e) { e.stopPropagation(); fn(); });
    return b;
  }

  function open(i) {
    lastFocus = document.activeElement;
    box = document.createElement('div');
    box.className = 'lb'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'Photo viewer');
    img = document.createElement('img'); img.addEventListener('click', function (e) { e.stopPropagation(); });
    count = document.createElement('div'); count.className = 'lb-count'; count.setAttribute('aria-live', 'polite');
    var close = mk('lb-close', 'Close', '\u00d7', closeBox);
    box.appendChild(img);
    box.appendChild(close);
    box.appendChild(mk('lb-prev', 'Previous photo', '\u2039', function () { show(idx - 1); }));
    box.appendChild(mk('lb-next', 'Next photo', '\u203a', function () { show(idx + 1); }));
    box.appendChild(count);
    box.addEventListener('click', closeBox);
    var sx = null;
    box.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
    box.addEventListener('touchend', function (e) {
      if (sx === null) return;
      var dx = e.changedTouches[0].clientX - sx; sx = null;
      if (Math.abs(dx) > 50) show(idx + (dx < 0 ? 1 : -1));
    });
    document.body.appendChild(box);
    document.body.classList.add('lb-open');
    show(i);
    close.focus();
  }

  function closeBox() {
    if (!box) return;
    document.body.removeChild(box); box = null;
    document.body.classList.remove('lb-open');
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  var moved = false, topZ = 30;
  links.forEach(function (a, i) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      if (moved) { moved = false; return; }
      open(i);
    });
    a.addEventListener('dragstart', function (e) { e.preventDefault(); });
    a.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    var fig = a.parentNode, pid = null, sx, sy, ox, oy, active = false;
    var pts = {}, pinch = null, MINS = 0.6, MAXS = 3;
    function curS() { return parseFloat(fig.style.getPropertyValue('--s')) || 1; }
    function setS(v) { fig.style.setProperty('--s', Math.min(MAXS, Math.max(MINS, v)).toFixed(3)); }
    function two() { var k = Object.keys(pts); return [pts[k[0]], pts[k[1]]]; }
    function ang() { var p = two(); return Math.atan2(p[1].y - p[0].y, p[1].x - p[0].x) * 180 / Math.PI; }
    function mid() { var p = two(); return { x: (p[0].x + p[1].x) / 2, y: (p[0].y + p[1].y) / 2 }; }
    function curR() { return parseFloat(fig.style.getPropertyValue('--rr')) || 0; }
    function dist() {
      var k = Object.keys(pts);
      return Math.hypot(pts[k[0]].x - pts[k[1]].x, pts[k[0]].y - pts[k[1]].y) || 1;
    }
    a.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button > 0) return;
      pts[e.pointerId] = { x: e.clientX, y: e.clientY };
      try { a.setPointerCapture(e.pointerId); } catch (err) {}
      if (Object.keys(pts).length === 2) {
        var m0 = mid();
        pinch = { d: dist(), s: curS(), a: ang(), r: curR(), mx: m0.x, my: m0.y,
          dx: parseFloat(fig.style.getPropertyValue('--dx')) || 0, dy: parseFloat(fig.style.getPropertyValue('--dy')) || 0 };
        pid = null; active = false; moved = true;
        fig.classList.remove('dragging'); fig.classList.add('pinching'); fig.style.zIndex = ++topZ;
        return;
      }
      if (pid !== null || pinch) return;
      pid = e.pointerId; active = false; moved = false;
      sx = e.clientX; sy = e.clientY;
      ox = parseFloat(fig.style.getPropertyValue('--dx')) || 0;
      oy = parseFloat(fig.style.getPropertyValue('--dy')) || 0;
    });
    a.addEventListener('pointermove', function (e) {
      if (pts[e.pointerId]) { pts[e.pointerId].x = e.clientX; pts[e.pointerId].y = e.clientY; }
      if (pinch) {
        if (Object.keys(pts).length >= 2) {
          e.preventDefault();
          setS(pinch.s * dist() / pinch.d);
          var da = ang() - pinch.a; da = ((da + 540) % 360) - 180; /* shortest turn since the last move */
          pinch.a = ang(); pinch.r += da;
          fig.style.setProperty('--rr', pinch.r.toFixed(2) + 'deg');
          var m = mid();
          pinch.dx += m.x - pinch.mx; pinch.dy += m.y - pinch.my; pinch.mx = m.x; pinch.my = m.y;
          fig.style.setProperty('--dx', pinch.dx + 'px');
          fig.style.setProperty('--dy', pinch.dy + 'px');
        }
        return;
      }
      if (e.pointerId !== pid) return;
      var dx = e.clientX - sx, dy = e.clientY - sy;
      if (!active) {
        if (Math.abs(dx) + Math.abs(dy) < 5) return;
        active = true; moved = true; fig.classList.add('dragging'); fig.style.zIndex = ++topZ;
      }
      e.preventDefault();
      fig.style.setProperty('--dx', (ox + dx) + 'px');
      fig.style.setProperty('--dy', (oy + dy) + 'px');
    });
    function end(e) {
      delete pts[e.pointerId];
      try { a.releasePointerCapture(e.pointerId); } catch (err) {}
      if (pinch) {
        if (!Object.keys(pts).length) { pinch = null; fig.classList.remove('pinching'); setTimeout(function () { moved = false; }, 0); }
        return;
      }
      if (e.pointerId !== pid) return;
      pid = null; active = false;
      fig.classList.remove('dragging');
      setTimeout(function () { moved = false; }, 0);
    }
    a.addEventListener('pointerup', end);
    a.addEventListener('pointercancel', end);
    a.addEventListener('wheel', function (e) {
      if (!e.ctrlKey) return; /* trackpad pinch or ctrl+scroll resizes the card */
      e.preventDefault();
      setS(curS() * Math.exp(-e.deltaY * 0.01));
      fig.style.zIndex = ++topZ;
    }, { passive: false });
  });

  window.addEventListener('keydown', function (e) {
    if (!box) return;
    if (e.key === 'ArrowLeft') show(idx - 1);
    else if (e.key === 'ArrowRight') show(idx + 1);
    else if (e.key === 'Escape') closeBox();
  });
})();
