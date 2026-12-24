/* Live hero: places the art, floats the designs, scrolls the phone feed and runs the editing timeline.
   Owl Carousel clones slides, so every instance runs on its own and only works while its slide is showing. */
(function () {
  'use strict';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var heroOn = true;
  function isShown(el) {
    var it = el.closest('.owl-item');
    return heroOn && !document.hidden && (!it || it.classList.contains('active'));
  }
  /* sections that are off screen pause their animations */
  if ('IntersectionObserver' in window) {
    var secIO = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        e.target.classList.toggle('is-off', !e.isIntersecting);
        if (e.target.classList.contains('hero')) heroOn = e.isIntersecting;
      });
    }, { rootMargin: '100px 0px' });
    ['.hero', '.about--home', '.picks', '.strip', '.services'].forEach(function (s) { var el = document.querySelector(s); if (el) secIO.observe(el); });
  }

  /* ---- size and place the 760x520 art inside its slide ---- */
  function place() {
    document.querySelectorAll('.hero__item--live').forEach(function (item) {
      var hl = item.querySelector('.hl'); if (!hl) return;
      var w = item.clientWidth, h = item.clientHeight, s, x, y;
      if (w >= 992) {
        s = Math.min(w * 0.5 / 760, (h - 150) / 520, 1.2);
        x = w * 0.72; y = 90 + (h - 90) / 2;
      } else {
        var avail = h * (w < 768 ? 0.5 : 0.52);
        var wide = hl.classList.contains('hl--edit') ? 0.97 : 1.12;
        s = Math.min(w * wide / 760, avail / 520);
        x = w / 2; y = 78 + avail / 2;
      }
      hl.style.setProperty('--s', s.toFixed(3));
      hl.style.setProperty('--x', x + 'px');
      hl.style.setProperty('--y', y + 'px');
    });
  }

  /* ---- slide 1: gentle mouse parallax on the floating designs ---- */
  function parallax() {
    if (reduce) return;
    var hero = document.querySelector('.hero'); if (!hero || !window.matchMedia('(hover:hover)').matches) return;
    hero.addEventListener('mousemove', function (e) {
      var r = hero.getBoundingClientRect();
      var px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
      hero.querySelectorAll('.hl-par').forEach(function (p) {
        var k = parseFloat(p.dataset.k || 1);
        p.style.transform = 'translate3d(' + (px * 26 * k).toFixed(1) + 'px,' + (py * 18 * k).toFixed(1) + 'px,0)';
      });
    });
  }

  /* ---- slide 2: the phone scrolls through reels like a feed ----
     The feed itself is poster pictures (cheap to slide); ONE video plays on top of the current reel.
     Owl's cloned copies of the slide get no video at all. Fewer decoders = no freeze on phones. */
  function phone(root) {
    var feed = root.querySelector('.hl-feed'), scr = root.querySelector('.hl-scr');
    var bar = root.querySelector('.hl-pbar i'), like = root.querySelector('.hl-ui b');
    var srcs = [];
    [].slice.call(feed.querySelectorAll('video')).forEach(function (v) {
      var im = document.createElement('img'); im.src = v.getAttribute('poster'); im.alt = ''; im.decoding = 'async';
      srcs.push(v.getAttribute('src')); v.parentNode.replaceChild(im, v);
    });
    var n = srcs.length; if (!n) return;
    feed.appendChild(feed.firstElementChild.cloneNode(true));   // copy of the first poster for a seamless loop
    var clone = !!root.closest('.owl-item.cloned');
    var live = null;
    if (!clone) {
      live = document.createElement('video'); live.className = 'hl-live';
      live.muted = true; live.defaultMuted = true; live.playsInline = true; live.loop = true; live.preload = 'none';
      live.setAttribute('muted', ''); live.setAttribute('playsinline', ''); live.setAttribute('aria-hidden', 'true');
      live.addEventListener('playing', function () { live.classList.add('on'); });
      scr.insertBefore(live, feed.nextSibling);
    }
    var i = 0, t0 = performance.now(), STAY = 4200, last = 0, tryAt = 0, loaded = -1;
    function load(k) {
      if (!live || loaded === k) return;
      loaded = k; if (live.getAttribute('src') === srcs[k]) return; live.classList.remove('on'); live.src = srcs[k]; live.preload = 'auto';
    }
    function show(k, instant) {
      feed.style.transition = instant ? 'none' : '';
      feed.style.transform = 'translateY(' + (-k * 500) + 'px)';
    }
    function heart() {
      var hEl = document.createElement('span'); hEl.className = 'hl-heart'; hEl.textContent = '♥';
      hEl.style.setProperty('--hx', (Math.random() * 50 - 35).toFixed(0) + 'px');
      scr.appendChild(hEl); setTimeout(function () { hEl.remove(); }, 1900);
    }
    function tick(now) {
      var on = !clone && isShown(root);
      if (live) {
        if (on) {
          load(i % n);
          if (live.paused && now - tryAt > 1500) { tryAt = now; var p = live.play(); if (p && p.catch) p.catch(function () {}); }
        } else if (!live.paused) live.pause();
      }
      if (on && !reduce) {
        var el = now - t0;
        bar.style.width = Math.min(100, el / STAY * 100) + '%';
        if (now - last > 1100) { last = now; heart(); }
        if (el > STAY && n === 1) { t0 = now; }   // one reel only: it just keeps playing
        else if (el > STAY) {
          i++; t0 = now;
          if (live) { live.classList.remove('on'); live.pause(); }
          show(i);
          if (i === n) setTimeout(function () { i = 0; show(0, true); }, 950);
          // the next video starts once the feed has finished sliding
          setTimeout(function () { load(i % n); tryAt = 0; }, 900);
          like.classList.remove('on'); void like.offsetWidth; like.classList.add('on');
        }
      } else t0 = now - (parseFloat(bar.style.width) || 0) / 100 * STAY;
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  /* ---- slide 3: playhead runs along the timeline, the viewer follows the clips ---- */
  function editor(root) {
    var tl = root.querySelector('.hl-tl'), ph = root.querySelector('.hl-ph'), cut = root.querySelector('.hl-cut');
    var frames = [].slice.call(root.querySelectorAll('.hl-fr img')), pip = root.querySelector('.hl-pip'), pipImg = pip.querySelector('img');
    var tc = root.querySelector('.hl-tc'), bins = [].slice.call(root.querySelectorAll('.hl-bin div'));
    var v1 = [].slice.call(root.querySelectorAll('.hl-trk.v1 .hl-clip')), v2 = [].slice.call(root.querySelectorAll('.hl-trk.v2 .hl-clip'));
    var DUR = 14000, start = performance.now(), cur = -1, curO = -1, pausedAt = 0;
    var width = 688; // timeline inner width in art pixels
    function at(list, x) {
      for (var k = 0; k < list.length; k++) {
        var l = parseFloat(list[k].style.left), w = parseFloat(list[k].style.width);
        if (x >= l && x < l + w) return k;
      }
      return -1;
    }
    var edv = root.querySelector('.hl-edv'), edTry = 0;
    function tick(now) {
      if (edv) {   // the screen plays the car video while this slide is showing
        if (isShown(root)) { if (edv.paused && now - edTry > 1500) { edTry = now; if (edv.preload === 'none') edv.preload = 'auto'; var pp = edv.play(); if (pp && pp.catch) pp.catch(function () {}); } }
        else if (!edv.paused) edv.pause();
      }
      if (!isShown(root) || reduce) { if (!pausedAt) pausedAt = now; requestAnimationFrame(tick); return; }
      if (pausedAt) { start += now - pausedAt; pausedAt = 0; }
      var p = ((now - start) % DUR) / DUR, x = p * width;
      ph.style.transform = 'translateX(' + x.toFixed(1) + 'px)';
      var k = at(v1, x);
      if (k !== cur) {
        if (cur !== -1) { cut.style.left = (12 + x) + 'px'; cut.classList.remove('go'); void cut.offsetWidth; cut.classList.add('go'); }
        cur = k;
        v1.forEach(function (c, j) { c.classList.toggle('on', j === k); });
        frames.forEach(function (f, j) { f.classList.toggle('on', j === k); });
        bins.forEach(function (b, j) { b.classList.toggle('on', j === k % bins.length); });
      }
      var o = at(v2, x);
      if (o !== curO) {
        curO = o;
        v2.forEach(function (c, j) { c.classList.toggle('on', j === o); });
        if (o !== -1) pipImg.src = v2[o].dataset.src;
        pip.classList.toggle('on', o !== -1);
      }
      var secs = p * 14 + 2, f = Math.floor((secs % 1) * 60);
      tc.textContent = '00:00:' + ('0' + Math.floor(secs)).slice(-2) + ':' + ('0' + f).slice(-2);
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  function init() {
    place(); parallax();
    document.querySelectorAll('.hl--phone').forEach(phone);
    document.querySelectorAll('.hl--edit').forEach(editor);
    window.addEventListener('resize', place);
    warm();
    isoLift();
  }

  /* slide 1: every few seconds one design on the tilted grid lifts up and glows */
  function isoLift() {
    var root = document.querySelector('.owl-item:not(.cloned) .hl--iso') || document.querySelector('.hl--iso'); if (!root || reduce) return;
    var view = root.querySelector('.iso-view'), last = null;
    setInterval(function () {
      if (!isShown(root)) return;
      var vr = view.getBoundingClientRect(), cx = vr.left + vr.width / 2, cy = vr.top + vr.height / 2, pick = [];
      root.querySelectorAll('.iso-c').forEach(function (c) {
        var r = c.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
        if (Math.abs(x - cx) < vr.width * 0.28 && Math.abs(y - cy) < vr.height * 0.26) pick.push(c);
      });
      if (last) last.classList.remove('up');
      if (!pick.length) return;
      last = pick[Math.floor(Math.random() * pick.length)]; last.classList.add('up');
    }, 2600);
  }

  /* get slides 2 and 3 ready while slide 1 is showing, so the switch doesn't stall:
     load + decode their pictures and start fetching the first reel of the phone feed */
  function warm() {
    var go = function () {
      document.querySelectorAll('.hero img').forEach(function (im) {
        im.loading = 'eager';
        if (im.decode) im.decode().catch(function () {});
      });
      var v = document.querySelector('.hl--phone .hl-live');
      if (v && !v.getAttribute('src')) { v.src = '../media/hero/feed-anim-dis-fircalama.mp4'; v.preload = 'auto'; }
    };
    if ('requestIdleCallback' in window) requestIdleCallback(go, { timeout: 2500 }); else setTimeout(go, 1200);
  }
  if (document.readyState === 'complete') init(); else window.addEventListener('load', init);
})();

/* Watch first: 3D carousel. The middle video faces you and plays; the others turn away on both sides.
   Drag or swipe to turn it, the arrows step one, it moves on by itself every few seconds. */
(function () {
  var cf = document.querySelector('.cf'); if (!cf) return;
  var stage = cf.querySelector('.cf__stage'), cards = [].slice.call(cf.querySelectorAll('.cf__card')), n = cards.length;
  var count = cf.querySelector('.cf__count b');
  var sec = cf.closest('section');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var pos = 0, mid = -1, playT = null, autoT = null, hover = false, settled = false;
  function wrap(d) { d = ((d % n) + n) % n; return d > n / 2 ? d - n : d; }
  function step() { return cards[0].offsetWidth * (window.innerWidth < 576 ? 0.6 : 0.66); }
  function render() {
    var sp = step(), small = window.innerWidth < 576;
    cards.forEach(function (c, i) {
      var d = wrap(i - pos), a = Math.abs(d), cl = Math.min(a, 1) * (d < 0 ? -1 : 1);
      var x = d * sp - cl * sp * 0.08 * Math.min(a, 2), z = -Math.min(a, 3) * 150, ry = -cl * 42, s = 1 - Math.min(a, 2) * 0.06;
      c.style.transform = 'translate3d(' + x.toFixed(1) + 'px,0,' + z.toFixed(1) + 'px) rotateY(' + ry.toFixed(2) + 'deg) scale(' + s.toFixed(3) + ')';
      c.style.opacity = a > 2.4 ? 0 : (a > 1.6 ? (2.4 - a) / 0.8 * 0.9 : 1);
      c.style.zIndex = 100 - Math.round(a * 10);
      c.style.setProperty('--sh', Math.min(a, 1) * 0.55);
      c.style.pointerEvents = a > 2.2 ? 'none' : '';
      c.classList.toggle('is-far', a > (small ? 1.7 : 2.45));
    });
    var m = ((Math.round(pos) % n) + n) % n;
    if (m !== mid) setMid(m);
  }
  function setMid(m) {
    if (mid >= 0) { var o = cards[mid]; o.classList.remove('is-mid'); var ov = o.querySelector('video'); ov.pause(); ov.classList.remove('on'); }
    mid = m; cards[m].classList.add('is-mid');
    count.textContent = ('0' + (+cards[m].dataset.k + 1)).slice(-2);
    clearTimeout(playT); playT = setTimeout(playMid, settled ? 450 : 900);
  }
  function playMid() {
    if (mid < 0 || (sec && sec.classList.contains('is-off')) || document.hidden) return;
    var v = cards[mid].querySelector('video');
    if (!v.getAttribute('src')) { v.src = v.dataset.src; v.addEventListener('playing', function () { v.classList.add('on'); }); }
    v.muted = true; var p = v.play(); if (p && p.catch) p.catch(function () {});
    if (!v.paused) v.classList.add('on');
  }
  function go(k) { pos = Math.round(k); render(); auto(); }
  function auto() {
    clearTimeout(autoT); if (reduce) return;
    autoT = setTimeout(function () {
      var off = (sec && sec.classList.contains('is-off')) || document.hidden || hover || document.querySelector('.mfp-wrap');
      if (off) auto(); else go(pos + 1);
    }, 6500);
  }
  cf.querySelector('.cf__prev').addEventListener('click', function () { go(pos - 1); });
  cf.querySelector('.cf__next').addEventListener('click', function () { go(pos + 1); });
  cf.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') { e.preventDefault(); go(pos - 1); } else if (e.key === 'ArrowRight') { e.preventDefault(); go(pos + 1); } });
  if (window.matchMedia('(hover: hover)').matches) {
    stage.addEventListener('mouseenter', function () { hover = true; });
    stage.addEventListener('mouseleave', function () { hover = false; auto(); });
  }

  /* drag / swipe: the carousel follows the finger, then settles on the nearest video */
  var down = false, x0 = 0, y0 = 0, p0 = 0, moved = 0, lock = 0, lastX = 0, lastT = 0, vx = 0, raf = null, pid = null;
  stage.addEventListener('pointerdown', function (e) {
    if (e.button) return;
    down = true; x0 = lastX = e.clientX; y0 = e.clientY; p0 = pos; moved = 0; lock = 0; vx = 0; lastT = performance.now(); pid = e.pointerId;
  });
  window.addEventListener('pointermove', function (e) {
    if (!down || e.pointerId !== pid) return;
    var dx = e.clientX - x0, dy = e.clientY - y0;
    if (!lock) { if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return; lock = Math.abs(dx) > Math.abs(dy) ? 1 : 2; if (lock === 1) stage.classList.add('is-drag'); }
    if (lock !== 1) return;
    moved = Math.max(moved, Math.abs(dx));
    var t = performance.now(); vx = (e.clientX - lastX) / Math.max(t - lastT, 1); lastX = e.clientX; lastT = t;
    pos = p0 - dx / step();
    if (!raf) raf = requestAnimationFrame(function () { raf = null; render(); });
  });
  function up(e) {
    if (!down || (e && e.pointerId !== pid)) return;
    down = false; stage.classList.remove('is-drag');
    if (lock === 1) {
      var target = pos - vx * 220 / step();   // a quick flick goes a little further
      target = Math.max(p0 - 2, Math.min(p0 + 2, target));
      go(target);
    }
  }
  window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);

  /* a side card brings itself to the middle; only the middle one opens the video */
  stage.addEventListener('click', function (e) {
    var c = e.target.closest('.cf__card'); if (!c) return;
    if (moved > 8) { e.preventDefault(); e.stopPropagation(); moved = 0; return; }
    var i = cards.indexOf(c);
    if (i !== mid) { e.preventDefault(); e.stopPropagation(); go(pos + wrap(i - pos)); }
  }, true);
  cards.forEach(function (c) { c.addEventListener('dragstart', function (e) { e.preventDefault(); }); });

  var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(render, 120); });
  document.addEventListener('visibilitychange', function () { if (!document.hidden) playMid(); });
  if (sec && 'MutationObserver' in window) new MutationObserver(function () {
    if (sec.classList.contains('is-off')) { var v = mid >= 0 && cards[mid].querySelector('video'); if (v) v.pause(); } else playMid();
  }).observe(sec, { attributes: true, attributeFilter: ['class'] });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        cf.classList.toggle('is-near', e.isIntersecting);
        if (e.isIntersecting && !cf._warm) {
          cf._warm = 1;
          cards.forEach(function (c) { var im = c.querySelector('img'); if (im.decode) im.decode().catch(function () {}); });
          var v = cards[mid].querySelector('video'); if (!v.getAttribute('src')) { v.preload = 'auto'; v.src = v.dataset.src; v.addEventListener('playing', function () { v.classList.add('on'); }); }
        }
      });
    }, { rootMargin: '900px 0px' }).observe(cf);
    // start the playing preview only once scrolling has stopped, so it doesn't cost frames on the way in
    var st; window.addEventListener('scroll', function () { clearTimeout(st); st = setTimeout(function () { settled = true; playMid(); }, 220); settled = false; }, { passive: true });
  }
  render(); auto();
})();

/* About tool cards: shrink to fit narrow screens; strip design tiles open as a gallery */
(function () {
  function fit() {
    document.querySelectorAll('.pass').forEach(function (t) {
      var s = Math.min(1, t.clientWidth / 380); t.querySelector('.pass__in').style.setProperty('--ps', s.toFixed(3)); t.style.setProperty('--ps', s.toFixed(3));
    });
    document.querySelectorAll('.tools').forEach(function (t) {
      var s = Math.min(1, t.clientWidth / 540); t.style.setProperty('--ts', s.toFixed(3));
      t.querySelector('.tools__in').style.setProperty('--ts', s.toFixed(3));
    });
  }
  fit(); window.addEventListener('resize', fit);
  if (window.jQuery && jQuery.fn.magnificPopup) {
    jQuery('.strip').magnificPopup({ delegate: '.strip__t--d:not([aria-hidden])', type: 'image', gallery: { enabled: true }, mainClass: 'mfp-fade mfp-design', removalDelay: 300 });
    jQuery('.strip .strip__t--d[aria-hidden]').on('click', function (e) {
      e.preventDefault(); var h = this.getAttribute('href');
      jQuery('.strip .strip__t--d:not([aria-hidden])').filter(function () { return this.getAttribute('href') === h; }).first().trigger('click');
    });
  }
})();

/* About: type the next word, then delete it, in a loop */
(function () {
  var el = document.querySelector('.kw__word'); if (!el) return;
  var words = [].slice.call(document.querySelectorAll('.kw__list span')).map(function (s) { return s.textContent; });
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || words.length < 2) return;
  var sec = el.closest('section'), i = 0, txt = words[0], mode = 'hold', t = 0;
  function step() {
    var off = sec && sec.classList.contains('is-off');
    if (!off && !document.hidden) {
      if (mode === 'hold') { if ((t += 1) > 22) { mode = 'del'; t = 0; } }
      else if (mode === 'del') { txt = txt.slice(0, -1); if (!txt) { i = (i + 1) % words.length; mode = 'type'; } }
      else { txt = words[i].slice(0, txt.length + 1); if (txt === words[i]) mode = 'hold'; }
      el.textContent = txt;
    }
    setTimeout(step, mode === 'hold' ? 90 : (mode === 'del' ? 45 : 80));
  }
  setTimeout(step, 1200);
})();
