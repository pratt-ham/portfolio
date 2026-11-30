/* Top music player: YouTube IFrame API behind a custom UI. */
(function () {
  'use strict';
  var tracks = [
    { id: 'GhR-JkpDyFA', title: 'Taxidi Sta Kithira', artist: 'George Dalaras' },
    { id: 'zkftL2KCfgo', title: 'El Bent El Shalabeya', artist: 'Fairuz' },
    { id: 'v6obc62X8KY', title: 'Where the Blue of the Night (Meets the Gold of the Day)', artist: 'Bing Crosby \u00b7 1932' },
    { id: '0CjWbLCm_8s', title: 'Kanha Main Tose Haari', artist: 'Pandit Birju Maharaj' },
    { id: 'vApho8HCFh4', title: 'Gaud Sarang: Piyu Palan Lagi Mori Ankhiya', artist: 'D. V. Paluskar' },
    { id: 'l0Y_zLtv6wE', title: 'Humri Atariyape Aajare', artist: 'Shobha Gurtu' },
    { id: 'HsOApwYgzLo', title: 'Miyan ki Malhar (Jalsaghar)', artist: 'Ustad Salamat Ali Khan', start: 158 }
  ];
  var i = 0, yt = null, ready = false, timer = null, want = false;
  var root = document.getElementById('player');
  var $ = function (id) { return document.getElementById(id); };
  var playBtn = $('p-play'), bar = $('p-bar'), fill = $('p-fill');

  function show() {
    $('p-title').textContent = tracks[i].title;
    $('p-artist').textContent = tracks[i].artist;
    fill.style.width = '0%';
  }
  function setPlaying(on) {
    root.classList.toggle('playing', on);
    playBtn.setAttribute('aria-label', on ? 'Pause' : 'Play');
  }
  function tick() {
    if (!ready || !yt.getDuration) return;
    var d = yt.getDuration(), t = yt.getCurrentTime();
    if (d > 0) {
      var p = Math.min(100, t / d * 100);
      fill.style.width = p + '%';
      bar.setAttribute('aria-valuenow', Math.round(p));
    }
  }
  function load(n, autoplay) {
    i = (n + tracks.length) % tracks.length;
    show();
    if (!ready) return;
    var v = { videoId: tracks[i].id, startSeconds: tracks[i].start || 0 };
    if (autoplay) { want = true; setPlaying(true); yt.loadVideoById(v); } else yt.cueVideoById(v);
  }
  function onState(e) {
    var S = window.YT.PlayerState;
    if (e.data === S.PLAYING || e.data === S.BUFFERING) { want = true; setPlaying(true); }
    else if (e.data === S.PAUSED) { want = false; setPlaying(false); }
    else if (e.data === S.CUED) setPlaying(false);
    else if (e.data === S.ENDED) load(i + 1, true);
  }
  function init() {
    yt = new window.YT.Player('yt-host', {
      width: '200', height: '200',
      videoId: tracks[0].id,
      playerVars: { playsinline: 1, controls: 0, disablekb: 1, rel: 0 },
      events: {
        onReady: function () { ready = true; timer = setInterval(tick, 500); },
        onStateChange: onState,
        onError: function () { load(i + 1, want); }
      }
    });
  }
  window.onYouTubeIframeAPIReady = init;
  var s = document.createElement('script');
  s.src = 'https://www.youtube.com/iframe_api';
  s.async = true;
  document.head.appendChild(s);

  playBtn.addEventListener('click', function () {
    if (!ready) return;
    if (want) { want = false; setPlaying(false); yt.pauseVideo(); }
    else { want = true; setPlaying(true); yt.playVideo(); }
  });
  $('p-prev').addEventListener('click', function () { load(i - 1, want); });
  $('p-next').addEventListener('click', function () { load(i + 1, want); });
  function seek(clientX) {
    if (!ready) return;
    var r = bar.getBoundingClientRect();
    var f = Math.max(0, Math.min(1, (clientX - r.left) / r.width));
    yt.seekTo(yt.getDuration() * f, true);
    tick();
  }
  bar.addEventListener('click', function (e) { seek(e.clientX); });
  bar.addEventListener('keydown', function (e) {
    if (!ready) return;
    if (e.key === 'ArrowRight') { yt.seekTo(yt.getCurrentTime() + 5, true); }
    if (e.key === 'ArrowLeft') { yt.seekTo(Math.max(0, yt.getCurrentTime() - 5), true); }
  });
  show();
})();
