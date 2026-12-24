/* About page viewfinder: running record time */
(function () {
  var el = document.querySelector('.js-tc'); if (!el) return;
  var t0 = performance.now() - 384000;
  function pad(n) { return ('0' + n).slice(-2); }
  setInterval(function () {
    var s = Math.floor((performance.now() - t0) / 1000);
    el.textContent = pad(Math.floor(s / 3600)) + ':' + pad(Math.floor(s / 60) % 60) + ':' + pad(s % 60);
  }, 1000);
})();
