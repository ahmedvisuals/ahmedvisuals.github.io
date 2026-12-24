/* Portfolio page: two blocks (Videos, Designs). Each has its own filter buttons and shows
   two rows first; the button under it shows the rest. Designs open in a gallery of the visible ones. */
(function () {
  var blocks = document.querySelectorAll('.pf-block'); if (!blocks.length) return;
  var tr = (document.documentElement.lang || '').indexOf('tr') === 0;
  var rowMQ = window.matchMedia('(max-width: 767px)');   // phones: each block is one row you swipe
  function cols(grid) { return getComputedStyle(grid).gridTemplateColumns.split(' ').length || 2; }
  function setup(block) {
    var grid = block.querySelector('.pf-grid'), chips = block.querySelectorAll('.pf-chips li'), btn = block.querySelector('.pf-btn');
    var cards = [].slice.call(grid.children), open = false; var f = 'all';
    function apply(anim) {
      var row = rowMQ.matches && !open, cc = cols(grid), lim = (open || row) ? 1e9 : cc * 2, shown = 0, total = 0;
      block.classList.toggle('pf-row', row);
      cards.forEach(function (c) {
        var ok = f === 'all' || c.dataset.f === f;
        if (ok) total++;
        var vis = ok && shown < lim; if (vis) shown++;
        c.hidden = !vis;
        if (vis && anim) { c.classList.remove('pf-in'); void c.offsetWidth; c.classList.add('pf-in'); }
      });
      btn.parentNode.hidden = open || (row ? total <= 2 : total <= lim);
      if (row && anim) grid.scrollLeft = 0;
      if (window.ScrollTrigger) setTimeout(function () { ScrollTrigger.refresh(); }, 60);
    }
    chips.forEach(function (li) {
      li.addEventListener('click', function () {
        if (li.classList.contains('active')) return;
        chips.forEach(function (x) { x.classList.toggle('active', x === li); });
        f = li.dataset.f; open = false; apply(true);
      });
    });
    btn.addEventListener('click', function () { open = true; apply(true); });
    var rt, lastC = cols(grid), lastR = rowMQ.matches;
    window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { var c = cols(grid); if (c !== lastC || rowMQ.matches !== lastR) { lastC = c; lastR = rowMQ.matches; apply(false); } }, 150); });
    apply(false);
    block._pick = function (val) { var li = block.querySelector('.pf-chips li[data-f="' + val + '"]'); if (li) li.click(); };
    // designs: open the visible ones as a swipeable gallery
    if (grid.classList.contains('pf-grid--d')) grid.addEventListener('click', function (e) {
      var a = e.target.closest('.pf-card'); if (!a || !(window.jQuery && jQuery.magnificPopup)) return;
      e.preventDefault();
      var vis = cards.filter(function (c) { return f === 'all' || c.dataset.f === f; });   // the whole filter, even the ones not shown yet
      jQuery.magnificPopup.open({
        items: vis.map(function (c) { return { src: c.getAttribute('href'), title: c.getAttribute('title') }; }),
        type: 'image', gallery: { enabled: true }, mainClass: 'mfp-fade mfp-design', removalDelay: 300
      }, vis.indexOf(a));
    });
  }
  blocks.forEach(setup);
  // links like portfolio.html#reels or #designs, also when clicked while already on this page
  function goHash(smooth) {
    var h = (location.hash || '').slice(1);
    if (!/^[a-z-]{1,30}$/.test(h)) return;
    var vb = document.getElementById('videos'), db = document.getElementById('designs'), target = null;
    if (h === 'designs' || h === 'videos') target = document.getElementById(h);
    else if (vb && vb.querySelector('.pf-chips li[data-f="' + h + '"]')) { vb._pick(h); target = vb; }
    if (!target) return;
    setTimeout(function () {
      var y = target.getBoundingClientRect().top + window.pageYOffset - 90;
      if (window.__lenis && window.__lenis.scrollTo) window.__lenis.scrollTo(y, smooth ? {} : { immediate: true });
      else window.scrollTo({ top: y, behavior: smooth ? 'smooth' : 'auto' });
    }, smooth ? 30 : 150);
  }
  goHash(false);
  window.addEventListener('hashchange', function () { goHash(true); });
})();
