/* Photos page lightbox: click to open, arrows / swipe / keys to move, Esc or backdrop to close. */
(function () {
  'use strict';
  var links = Array.prototype.slice.call(document.querySelectorAll('#photo-grid figure.ph a'));
  if (!links.length) return;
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
    a.addEventListener('pointerdown', function (e) {
      if (pid !== null || (e.pointerType === 'mouse' && e.button > 0)) return;
      pid = e.pointerId; active = false; moved = false;
      sx = e.clientX; sy = e.clientY;
      ox = parseFloat(fig.style.getPropertyValue('--dx')) || 0;
      oy = parseFloat(fig.style.getPropertyValue('--dy')) || 0;
      try { a.setPointerCapture(pid); } catch (err) {}
    });
    a.addEventListener('pointermove', function (e) {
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
      if (e.pointerId !== pid) return;
      pid = null; active = false;
      fig.classList.remove('dragging');
      try { a.releasePointerCapture(e.pointerId); } catch (err) {}
      setTimeout(function () { moved = false; }, 0);
    }
    a.addEventListener('pointerup', end);
    a.addEventListener('pointercancel', end);
  });

  window.addEventListener('keydown', function (e) {
    if (!box) return;
    if (e.key === 'ArrowLeft') show(idx - 1);
    else if (e.key === 'ArrowRight') show(idx + 1);
    else if (e.key === 'Escape') closeBox();
  });
})();
