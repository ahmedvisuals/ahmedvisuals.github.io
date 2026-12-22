/* ==========================================================
   Motion layer: smooth scrolling, scroll reveals, 3D tilt,
   magnetic buttons and the 3D designs ring.
   Everything animates transform/opacity only, so it runs at
   the screen's full refresh rate (60/120/144 Hz).
   ========================================================== */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var hasGsap = !!window.gsap;
  document.documentElement.classList.add('js-motion');
  if (reduce) document.documentElement.classList.add('reduce-motion');

  /* ---------- 1. Smooth scroll (Lenis) driven by GSAP's ticker ---------- */
  var lenis = null;
  if (!reduce && window.Lenis) {
    lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9, smoothWheel: true });
    window.__lenis = lenis;
    if (hasGsap) {
      lenis.on('scroll', function () { if (window.ScrollTrigger) ScrollTrigger.update(); });
      gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
      gsap.ticker.lagSmoothing(0);
    } else {
      (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })(0);
    }
    // stop page scroll while a popup is open
    if (window.jQuery) {
      jQuery(document).on('mfpOpen', function () { lenis.stop(); }).on('mfpClose', function () { lenis.start(); });
    }
  }

  /* ---------- 2. Header: solid on scroll, hides going down ---------- */
  var header = document.querySelector('.header');
  var lastY = 0;
  function onScroll(y) {
    if (!header) return;
    header.classList.toggle('is-solid', y > 40);
    header.classList.toggle('is-hidden', y > 300 && y > lastY + 2);
    if (y < lastY - 2) header.classList.remove('is-hidden');
    lastY = y;
  }
  if (lenis) lenis.on('scroll', function (e) { onScroll(e.scroll); });
  else window.addEventListener('scroll', function () { onScroll(window.scrollY); }, { passive: true });

  /* ---------- 3. Scroll reveals ---------- */
  if (hasGsap && window.ScrollTrigger && !reduce) {
    gsap.registerPlugin(ScrollTrigger);
    var E = 'expo.out';
    var phoneUI = window.matchMedia('(max-width: 991px), (hover: none)').matches;
    // phones: the address bar showing/hiding must not make every animation re-measure mid-scroll
    ScrollTrigger.config({ ignoreMobileResize: true, autoRefreshEvents: 'visibilitychange,DOMContentLoaded,load' });
    // phones: reveals play quicker, so content is there by the time your thumb stops
    if (phoneUI) gsap.globalTimeline.timeScale(1.8);


    // section titles: label, heading, underline
    gsap.utils.toArray('.section-title, .breadcrumb__text').forEach(function (el) {
      var tl = gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 88%' } });
      tl.from(el.children, { y: 50, opacity: 0, duration: 1.3, ease: E, stagger: 0.1 });
      var h2 = el.querySelector('h2');
      if (h2 && el.classList.contains('section-title')) tl.fromTo(h2, { '--line': 0 }, { '--line': 1, duration: 1.2, ease: E }, 0.3);
    });

    // generic groups that rise in with a stagger
    [['.services__item', 0.12], ['.footer__option__item', 0.08], ['.contact__widget__item', 0.1], ['.about__text__desc, .services__title p, .services__title .primary-btn', 0.1]].forEach(function (g) {
      gsap.utils.toArray(g[0]).forEach(function (el, i) {
        gsap.from(el, { y: 70, opacity: 0, duration: 1.4, ease: E, delay: (i % 4) * g[1], scrollTrigger: { trigger: el, start: 'top 92%' } });
      });
    });

    // service icons pop and turn
    gsap.utils.toArray('.services__item__icon').forEach(function (el) {
      gsap.from(el, { rotate: -90, scale: 0.4, opacity: 0, duration: 1.4, ease: 'back.out(1.6)', scrollTrigger: { trigger: el, start: 'top 92%' } });
    });

    // work gallery tiles: curtain reveal + image settles
    gsap.utils.toArray('.work__item').forEach(function (el, i) {
      gsap.fromTo(el, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.5, ease: 'expo.inOut', delay: (i % 4) * 0.08, scrollTrigger: { trigger: el, start: 'top 90%' } });
    });

    // counter diamonds
    gsap.utils.toArray('.counter__item').forEach(function (el, i) {
      gsap.from(el, { scale: 0.6, opacity: 0, rotate: -12, duration: 1.4, ease: 'back.out(1.4)', delay: i * 0.1, scrollTrigger: { trigger: el, start: 'top 90%' } });
    });

    // reels tiles keep their staggered steps
    gsap.utils.toArray('.team__item').forEach(function (el, i) {
      gsap.from(el, { y: 140, opacity: 0, duration: 1.6, ease: E, delay: i * 0.1, scrollTrigger: { trigger: el, start: 'top 95%' } });
    });

    // about pictures
    gsap.utils.toArray('.about__pic__item').forEach(function (el, i) {
      gsap.fromTo(el, { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.5, ease: 'expo.inOut', delay: i * 0.12, scrollTrigger: { trigger: el, start: 'top 90%' } });
    });

    // call-to-action: background drifts slower than the page
    if (!phoneUI) gsap.utils.toArray('.callto__services, .breadcrumb-option, .team').forEach(function (el) {   // background drift repaints every frame: desktop only
      gsap.fromTo(el, { backgroundPosition: '50% 0%' }, { backgroundPosition: '50% 100%', ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
    gsap.utils.toArray('.callto__text').forEach(function (el) {
      gsap.from(el.children, { y: 60, opacity: 0, duration: 1.4, ease: E, stagger: 0.12, scrollTrigger: { trigger: el, start: 'top 85%' } });
    });

    // contact form fields
    gsap.utils.toArray('.contact__form, .contact__map').forEach(function (el) {
      gsap.from(el, { y: 80, opacity: 0, duration: 1.5, ease: E, scrollTrigger: { trigger: el, start: 'top 90%' } });
    });

    // designs ring floats up into place
    gsap.from('.ring-stage', { y: 120, opacity: 0, scale: 0.9, duration: 1.8, ease: E, scrollTrigger: { trigger: '.ring-stage', start: 'top 85%' } });

    // portfolio cards (re-run after every filter)
    function revealCards() {
      gsap.utils.toArray('.portfolio__gallery .mix').forEach(function (el, i) {
        if (el.dataset.rv) return; el.dataset.rv = 1;
        gsap.from(el, { y: 90, opacity: 0, duration: 1.3, ease: E, delay: (i % 3) * 0.1, scrollTrigger: { trigger: el, start: 'top 95%' } });
      });
    }
    revealCards();
    if (window.jQuery) jQuery('.portfolio__filter li').on('click', function () { setTimeout(function () { ScrollTrigger.refresh(); }, 650); });

    window.addEventListener('load', function () { ScrollTrigger.refresh(); });
  }

  /* ---------- 4. 3D tilt with light glare on cards ---------- */
  function tilt(selector, max) {
    if (!fine || reduce) return;
    document.querySelectorAll(selector).forEach(function (el) {
      var glare = document.createElement('span'); glare.className = 'tilt-glare'; el.appendChild(glare);
      var rx = 0, ry = 0, tx = 0, ty = 0, raf = null, active = false;
      function loop() {
        rx += (tx - rx) * 0.12; ry += (ty - ry) * 0.12;
        el.style.transform = 'perspective(1000px) rotateX(' + rx.toFixed(3) + 'deg) rotateY(' + ry.toFixed(3) + 'deg) translateZ(0)';
        if (active || Math.abs(tx - rx) > 0.01 || Math.abs(ty - ry) > 0.01) raf = requestAnimationFrame(loop);
        else { raf = null; if (!active) el.style.transform = ''; }
      }
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        ty = (px - 0.5) * max * 2; tx = -(py - 0.5) * max * 2;
        glare.style.background = 'radial-gradient(circle at ' + px * 100 + '% ' + py * 100 + '%, rgba(255,255,255,.28), rgba(255,255,255,0) 55%)';
        if (!raf) raf = requestAnimationFrame(loop);
      });
      el.addEventListener('pointerenter', function () { active = true; el.classList.add('is-tilting'); });
      el.addEventListener('pointerleave', function () { active = false; tx = 0; ty = 0; el.classList.remove('is-tilting'); if (!raf) raf = requestAnimationFrame(loop); });
    });
  }
  tilt('.work__item', 6);
  tilt('.portfolio__item__video', 8);
  tilt('.team__item', 7);
  tilt('.about__pic__item', 6);

  /* ---------- 5. Magnetic buttons ---------- */
  if (fine && !reduce) {
    document.querySelectorAll('.primary-btn, .site-btn, .callto__text a').forEach(function (b) {
      b.addEventListener('pointermove', function (e) {
        var r = b.getBoundingClientRect();
        b.style.transform = 'translate(' + ((e.clientX - r.left - r.width / 2) * 0.25).toFixed(2) + 'px,' + ((e.clientY - r.top - r.height / 2) * 0.35).toFixed(2) + 'px)';
      });
      b.addEventListener('pointerleave', function () { b.style.transform = ''; });
    });
  }

  /* ---------- 6. The 3D designs ring ---------- */
  var stage = document.querySelector('.ring-stage');
  /* phones and touch screens: a native swipe row (the phone's own scrolling = always smooth) instead of the 3D ring */
  var flatRing = stage && window.matchMedia && matchMedia('(max-width: 991px), (hover: none)').matches;
  if (stage && flatRing) {
    var fRing = stage.querySelector('.ring');
    var fSource = Array.prototype.slice.call(fRing.querySelectorAll('.ring__item'));
    var fList = [];
    stage.classList.add('ring-stage--flat');
    function fBuild(group) {
      fList = fSource.filter(function (x) { return group === 'all' || x.dataset.group === group; });
      var frag = document.createDocumentFragment();
      fList.forEach(function (x, i) { var c = x.cloneNode(true); c.dataset.index = i; frag.appendChild(c); });
      fRing.innerHTML = ''; fRing.appendChild(frag); fRing.scrollLeft = 0;
      centre();
    }
    var cTick = 0;
    function centre() {   // the card in the middle is slightly bigger and brighter
      if (cTick) return;
      cTick = requestAnimationFrame(function () {
        cTick = 0;
        var mid = fRing.scrollLeft + fRing.clientWidth / 2, best = null, bd = 1e9;
        for (var k = 0; k < fRing.children.length; k++) {
          var el = fRing.children[k], d = Math.abs(el.offsetLeft + el.offsetWidth / 2 - mid);
          if (d < bd) { bd = d; best = el; }
        }
        for (var j = 0; j < fRing.children.length; j++) fRing.children[j].classList.toggle('is-mid', fRing.children[j] === best);
      });
    }
    fRing.addEventListener('scroll', centre, { passive: true });
    fRing.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('.ring__item'); if (!a) return;
      e.preventDefault();
      if (!(window.jQuery && jQuery.magnificPopup)) return;
      jQuery.magnificPopup.open({
        items: fList.map(function (x) { return { src: x.getAttribute('href'), title: x.getAttribute('title') }; }),
        type: 'image', gallery: { enabled: true }, mainClass: 'mfp-fade mfp-design', removalDelay: 300
      }, +a.dataset.index);
    });
    document.querySelectorAll('.designs__filter li').forEach(function (li) {
      li.addEventListener('click', function () {
        if (li.classList.contains('active')) return;
        document.querySelectorAll('.designs__filter li').forEach(function (x) { x.classList.toggle('active', x === li); });
        fRing.classList.add('is-swap');
        setTimeout(function () { fBuild(li.dataset.group); fRing.classList.remove('is-swap'); }, 160);
      });
    });
    fBuild('all');
  }
  if (stage && !flatRing) {
    var ring = stage.querySelector('.ring');
    var source = Array.prototype.slice.call(ring.querySelectorAll('.ring__item'));
    source.forEach(function (it) { it.remove(); });
    var group = 'all', cards = [], unique = [], radius = 0, step = 0;
    var rot = 0, vel = 0, auto = reduce ? 0 : -0.06, dragging = false, moved = 0, lastX = 0, tiltX = 0, tiltT = 0, hover = false, inView = true, downCard = null;

    function build() {
      unique = source.filter(function (x) { return group === 'all' || x.dataset.group === group; });
      ring.innerHTML = '';
      cards = [];
      var count = unique.length; while (count < 8) count += unique.length;   // fill the ring with repeats when a filter has few designs
      for (var i = 0; i < count; i++) {
        var orig = unique[i % unique.length], c = orig.cloneNode(true);
        c.dataset.index = i % unique.length;
        var shade = document.createElement('span'); shade.className = 'ring__shade'; c.appendChild(shade);
        ring.appendChild(c); cards.push({ el: c, shade: shade, angle: 0 });
      }
      layout();
    }
    function layout() {
      if (!cards.length) return;
      var w = cards[0].el.offsetWidth || 260, n = cards.length;
      step = 360 / n;
      radius = Math.round((w / 2) / Math.tan(Math.PI / n) + w * 0.18);
      cards.forEach(function (c, i) { c.angle = i * step; c.el.style.transform = 'rotateY(' + c.angle + 'deg) translateZ(' + radius + 'px)'; });
    }
    function frame() {
      if (inView && cards.length) {
        if (!dragging) { vel *= 0.95; rot += vel + (hover ? auto * 0.25 : auto); }
        tiltX += (tiltT - tiltX) * 0.08;
        ring.style.transform = 'translateZ(' + (-radius) + 'px) rotateX(' + tiltX.toFixed(3) + 'deg) rotateY(' + rot.toFixed(3) + 'deg)';
        for (var i = 0; i < cards.length; i++) {
          var c = Math.cos((cards[i].angle + rot) * Math.PI / 180);
          cards[i].shade.style.opacity = ((1 - c) * 0.38).toFixed(3);   // cards turning away get darker (opacity only: GPU-cheap)
          cards[i].front = c > 0.25;
        }
      }
      requestAnimationFrame(frame);
    }
    function cardAt(x, y) {
      var el = document.elementFromPoint(x, y);
      el = el && el.closest ? el.closest('.ring__item') : null;
      return el;
    }
    stage.addEventListener('pointerdown', function (e) {
      if (e.button !== 0) return;
      dragging = true; moved = 0; lastX = e.clientX; vel = 0; downCard = cardAt(e.clientX, e.clientY);
      stage.classList.add('is-dragging');
      e.preventDefault();
    });
    window.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      var dx = e.clientX - lastX; lastX = e.clientX; moved += Math.abs(dx);
      vel = dx * 0.22; rot += vel;
    }, { passive: true });
    window.addEventListener('pointerup', function (e) {
      if (!dragging) return;
      dragging = false; stage.classList.remove('is-dragging');
      if (moved < 6 && downCard) openAt(+downCard.dataset.index);
      downCard = null;
    });
    stage.addEventListener('pointermove', function (e) {
      var r = stage.getBoundingClientRect();
      tiltT = ((e.clientY - r.top) / r.height - 0.5) * -10;
    });
    stage.addEventListener('pointerenter', function () { hover = true; });
    stage.addEventListener('pointerleave', function () { hover = false; tiltT = 0; });
    ring.addEventListener('click', function (e) { e.preventDefault(); });
    function openAt(i) {
      if (!(window.jQuery && jQuery.magnificPopup)) return;
      jQuery.magnificPopup.open({
        items: unique.map(function (x) { return { src: x.getAttribute('href'), title: x.getAttribute('title') }; }),
        type: 'image', gallery: { enabled: true }, mainClass: 'mfp-fade mfp-design', removalDelay: 300
      }, i);
    }

    document.querySelectorAll('.designs__filter li').forEach(function (li) {
      li.addEventListener('click', function () {
        if (li.classList.contains('active')) return;
        document.querySelectorAll('.designs__filter li').forEach(function (x) { x.classList.toggle('active', x === li); });
        group = li.dataset.group;
        if (hasGsap && !reduce) gsap.to(ring, { opacity: 0, duration: 0.3, ease: 'power2.in', onComplete: function () { build(); vel = -5; gsap.to(ring, { opacity: 1, duration: 0.9, ease: 'expo.out' }); } });
        else build();
      });
    });

    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { inView = es[0].isIntersecting; }).observe(stage);
    window.addEventListener('resize', layout);
    build();
    requestAnimationFrame(frame);
  }
})();

/* ---------- 7. Horizontal rails, featured reels, YouTube popup ---------- */
(function () {
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('.cat-section').forEach(function (sec) {
    var rail = sec.querySelector('.rail'); if (!rail) return;
    var step = function () { var c = rail.querySelector('.vcard'); return c ? (c.offsetWidth + 26) * 2 : 600; };
    var prev = sec.querySelector('.rail-prev'), next = sec.querySelector('.rail-next');
    if (prev) prev.addEventListener('click', function () { rail.scrollBy({ left: -step(), behavior: 'smooth' }); });
    if (next) next.addEventListener('click', function () { rail.scrollBy({ left: step(), behavior: 'smooth' }); });
    // drag to scroll with momentum
    var down = false, sx = 0, sl = 0, v = 0, lx = 0, moved = 0, raf = null;
    rail.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse') return; down = true; moved = 0; sx = lx = e.clientX; sl = rail.scrollLeft; v = 0; cancelAnimationFrame(raf); });
    window.addEventListener('pointermove', function (e) {
      if (!down) return; var dx = e.clientX - sx; moved = Math.max(moved, Math.abs(dx));
      if (moved > 5) rail.classList.add('is-dragging');
      v = e.clientX - lx; lx = e.clientX; rail.scrollLeft = sl - dx;
    });
    window.addEventListener('pointerup', function () {
      if (!down) return; down = false;
      setTimeout(function () { rail.classList.remove('is-dragging'); }, 0);
      (function glide() { v *= 0.94; rail.scrollLeft -= v; if (Math.abs(v) > 0.3) raf = requestAnimationFrame(glide); })();
    });
    if (window.gsap && !reduce) gsap.from(sec.querySelectorAll('.vcard'), { x: 160, opacity: 0, duration: 1.4, ease: 'expo.out', stagger: 0.07, scrollTrigger: { trigger: rail, start: 'top 88%' } });
  });
  // tilt on video cards
  if (fine && !reduce) document.querySelectorAll('.vcard__media, .feat-reel__media').forEach(function (el) {
    var rx = 0, ry = 0, tx = 0, ty = 0, raf = null, on = false;
    function loop() { rx += (tx - rx) * .12; ry += (ty - ry) * .12; el.style.transform = 'perspective(900px) rotateX(' + rx.toFixed(2) + 'deg) rotateY(' + ry.toFixed(2) + 'deg)';
      if (on || Math.abs(tx - rx) > .01 || Math.abs(ty - ry) > .01) raf = requestAnimationFrame(loop); else { raf = null; el.style.transform = ''; } }
    el.addEventListener('pointermove', function (e) { var r = el.getBoundingClientRect(); ty = ((e.clientX - r.left) / r.width - .5) * 14; tx = -((e.clientY - r.top) / r.height - .5) * 14; if (!raf) raf = requestAnimationFrame(loop); });
    el.addEventListener('pointerenter', function () { on = true; el.classList.add('is-tilting'); });
    el.addEventListener('pointerleave', function () { on = false; tx = ty = 0; el.classList.remove('is-tilting'); if (!raf) raf = requestAnimationFrame(loop); });
  });
  // featured reels: silent preview while visible (desktop) / on hover
  document.querySelectorAll('.feat-reel__media').forEach(function (a) {
    var vid = a.querySelector('video'); if (!vid || reduce) return;
    function play() { var p = vid.play(); if (p && p.then) p.then(function () { a.classList.add('is-playing'); }).catch(function () {}); }
    function stop() { vid.pause(); a.classList.remove('is-playing'); }
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { es[0].isIntersecting ? play() : stop(); }, { threshold: .45 }).observe(a);
  });
  // YouTube cards open in the popup
  if (window.jQuery && jQuery.fn.magnificPopup) jQuery('.video-popup-yt').magnificPopup({ type: 'iframe', mainClass: 'mfp-fade', removalDelay: 300 });
})();
