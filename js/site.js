/* Opens the site's own .mp4 videos in a popup (YouTube links still open the normal way). */
(function ($) {
  'use strict';
  function openVideo(e) {
    var href = $(this).attr('href') || '';
    if (!/\.mp4(\?|$)/i.test(href)) return; // let the template handle YouTube links
    e.preventDefault(); e.stopImmediatePropagation();
    var title = $(this).data('title') || '';
    $.magnificPopup.open({
      items: { src: '<div class="mfp-video-box"><video src="' + href + '" controls autoplay playsinline></video>' + (title ? '<p></p>' : '') + '</div>', type: 'inline' },
      mainClass: 'mfp-fade',
      callbacks: {
        open: function () { if (title) this.content.find('p').text(title); },
        close: function () { this.content.find('video').each(function () { this.pause(); }); }
      }
    });
  }
  $('.video-popup').off('click').on('click', openVideo);

  // portfolio.html#animation -> open that filter
  $(window).on('load', function () {
    var h = (location.hash || '').slice(1);
    if (/^[a-z-]{1,30}$/.test(h)) $('.portfolio__filter li[data-filter=".' + h + '"]').trigger('click');
  });
})(jQuery);

/* Design images on the portfolio page open as a swipeable gallery */
(function ($) {
  $('.portfolio__gallery').magnificPopup({
    delegate: '.image-popup', type: 'image', gallery: { enabled: true },
    mainClass: 'mfp-fade mfp-design', removalDelay: 300
  });
})(jQuery);

/* Contact form: builds the message and opens WhatsApp with it ready to send */
(function () {
  var form = document.querySelector('.wa-form'); if (!form) return;
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = form.elements, missing = null;
    ['name', 'email', 'message'].forEach(function (k) {
      var el = f[k]; var bad = !el.value.trim() || (k === 'email' && !el.checkValidity());
      el.classList.toggle('is-invalid', bad); if (bad && !missing) missing = el;
    });
    if (missing) { missing.focus(); return; }
    var tr = (document.documentElement.lang || '').indexOf('tr') === 0;
    var text = (tr ? 'Merhaba Ahmed, ben ' : 'Hi Ahmed, I\'m ') + f.name.value.trim() + ' (' + f.email.value.trim() + ').' +
      (f.project.value.trim() ? (tr ? '\nProje: ' : '\nProject: ') + f.project.value.trim() : '') + '\n\n' + f.message.value.trim();
    window.open('https://wa.me/905069697590?text=' + encodeURIComponent(text), '_blank', 'noopener');
  });
  form.addEventListener('input', function (e) { e.target.classList.remove('is-invalid'); });
})();

/* Homepage work gallery: design tiles open as an image gallery */
(function ($) {
  if (!$.fn.magnificPopup) return;
  $('.work__gallery').magnificPopup({
    delegate: '.image-popup', type: 'image', gallery: { enabled: true },
    mainClass: 'mfp-fade mfp-design', removalDelay: 300
  });
})(jQuery);

/* Footer year */
document.querySelectorAll('.js-year').forEach(function (el) { el.textContent = new Date().getFullYear(); });

/* Floating WhatsApp button on every page */
(function () {
  if (document.querySelector('.wa-fab')) return;
  var tr = (document.documentElement.lang || '').indexOf('tr') === 0;
  var msg = tr ? 'Merhaba Ahmed, portfolyonu gördüm ve bir proje hakkında konuşmak istiyorum'
               : "Hi Ahmed, I saw your portfolio and I'd like to talk about a project";
  var a = document.createElement('a');
  a.className = 'wa-fab';
  a.href = 'https://wa.me/905069697590?text=' + encodeURIComponent(msg);
  a.target = '_blank'; a.rel = 'noopener';
  a.setAttribute('aria-label', tr ? 'WhatsApp ile yaz' : 'Chat on WhatsApp');
  a.innerHTML = '<span class="wa-fab__tip">' + (tr ? 'Projeni konuşalım' : "Let's talk about your project") + '</span>' +
    '<span class="wa-fab__ic"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.8-1.4.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.3 2.2 2.2 0 0 0 .1-1.3c0-.1-.2-.2-.4-.3z"/></svg></span>';
  document.body.appendChild(a);
  setTimeout(function () { a.classList.add('is-tip'); setTimeout(function () { a.classList.remove('is-tip'); }, 5000); }, 4000);
})();
/* phone: tuck the WhatsApp button away while scrolling down, bring it back when scrolling up or stopping */
(function(){
  if (!window.matchMedia || !matchMedia('(max-width:575px)').matches) return;
  var lastY = window.scrollY, tick = false, timer = 0;
  function fab(){ return document.querySelector('.wa-fab'); }
  window.addEventListener('scroll', function(){
    if (tick) return; tick = true;
    requestAnimationFrame(function(){
      tick = false; var b = fab(); if (!b) return;
      var y = window.scrollY;
      if (y > lastY + 4 && y > 200) b.classList.add('is-away');
      else if (y < lastY - 4) b.classList.remove('is-away');
      lastY = y;
      clearTimeout(timer); timer = setTimeout(function(){ b.classList.remove('is-away'); }, 900);
    });
  }, {passive:true});
})();
/* liquid glass: light follows the pointer on the tools dock (desktop only) */
(function(){
  var g = document.querySelector('.dock__glass'); if (!g || !matchMedia('(hover:hover)').matches) return;
  var raf = 0, ev = null;
  g.addEventListener('pointermove', function(e){ ev = e; if (raf) return; raf = requestAnimationFrame(function(){ raf = 0;
    var r = g.getBoundingClientRect(); g.style.setProperty('--mx', (ev.clientX - r.left) + 'px'); g.style.setProperty('--my', (ev.clientY - r.top) + 'px'); }); });
})();
/* About page studio scene: pause its animations while it's off screen */
(function(){
  var st = document.querySelector('.st'); if (!st || !('IntersectionObserver' in window)) return;
  new IntersectionObserver(function (es) { st.classList.toggle('st--off', !es[0].isIntersecting); }, { rootMargin: '100px 0px' }).observe(st);
})();
