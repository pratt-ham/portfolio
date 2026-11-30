/* Quote carousel: one quote at a time, cross-fade, quiet controls. */
(function () {
  'use strict';

  var carousel = document.getElementById('quote-carousel');
  if (!carousel) return;

  var slides = Array.prototype.slice.call(carousel.querySelectorAll('.slide'));
  var dots = Array.prototype.slice.call(carousel.querySelectorAll('.dot'));
  var count = slides.length;
  if (count < 2) return;

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  var INTERVAL = 8000;
  var current = 0;
  var timer = null;

  function show(index) {
    current = ((index % count) + count) % count;
    slides.forEach(function (slide, i) {
      var active = i === current;
      slide.classList.toggle('active', active);
      slide.setAttribute('aria-hidden', active ? 'false' : 'true');
    });
    dots.forEach(function (dot, i) {
      dot.classList.toggle('active', i === current);
      if (i === current) dot.setAttribute('aria-current', 'true');
      else dot.removeAttribute('aria-current');
    });
  }

  function stop() {
    if (timer) { clearInterval(timer); timer = null; }
  }

  function start() {
    if (timer || reduceMotion.matches) return;
    timer = setInterval(function () { show(current + 1); }, INTERVAL);
  }

  function restart() { stop(); start(); }

  dots.forEach(function (dot, i) {
    dot.addEventListener('click', function () { show(i); restart(); });
  });

  carousel.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') { e.preventDefault(); show(current - 1); restart(); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); show(current + 1); restart(); }
  });

  carousel.addEventListener('mouseenter', stop);
  carousel.addEventListener('mouseleave', start);
  carousel.addEventListener('focusin', stop);
  carousel.addEventListener('focusout', function () {
    if (!carousel.contains(document.activeElement)) start();
  });

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) stop(); else start();
  });

  if (reduceMotion.addEventListener) {
    reduceMotion.addEventListener('change', function () { stop(); start(); });
  }

  /* Touch swipe: horizontal swipes change the quote, vertical scroll keeps working
     (CSS sets touch-action: pan-y on the swipe area). */
  var swipeArea = carousel.querySelector('.slides') || carousel;
  var tracking = false;
  var swiping = false;
  var startX = 0;
  var startY = 0;
  var SWIPE_MIN = 40;

  swipeArea.addEventListener('pointerdown', function (e) {
    if (e.pointerType === 'mouse') return;
    tracking = true;
    swiping = false;
    startX = e.clientX;
    startY = e.clientY;
  });

  swipeArea.addEventListener('pointermove', function (e) {
    if (!tracking) return;
    var dx = e.clientX - startX;
    var dy = e.clientY - startY;
    if (!swiping && Math.abs(dx) > 12 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      swiping = true;
    }
  });

  swipeArea.addEventListener('pointerup', function (e) {
    if (!tracking) return;
    tracking = false;
    var dx = e.clientX - startX;
    if (swiping && Math.abs(dx) >= SWIPE_MIN) {
      show(current + (dx < 0 ? 1 : -1));
      restart();
    }
    swiping = false;
  });

  swipeArea.addEventListener('pointercancel', function () {
    tracking = false;
    swiping = false;
  });

  show(0);
  start();
})();
