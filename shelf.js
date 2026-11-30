/* Read shelf: mouse drag to scroll (touch and trackpad scroll natively). */
(function () {
  'use strict';
  var el = document.getElementById('books');
  if (!el) return;
  var down = false, moved = false, sx = 0, sl = 0;
  el.addEventListener('mousedown', function (e) {
    down = true; moved = false; sx = e.pageX; sl = el.scrollLeft;
  });
  window.addEventListener('mousemove', function (e) {
    if (!down) return;
    var dx = e.pageX - sx;
    if (Math.abs(dx) > 3) { moved = true; el.classList.add('drag'); }
    if (moved) el.scrollLeft = sl - dx;
  });
  window.addEventListener('mouseup', function () {
    down = false; el.classList.remove('drag');
  });
  el.addEventListener('wheel', function (e) {
    if (Math.abs(e.deltaY) > Math.abs(e.deltaX) && e.shiftKey) { el.scrollLeft += e.deltaY; e.preventDefault(); }
  }, { passive: false });
})();
