/* Gjallarhorn UI: read-more toggle, panel crossfade and masthead behaviour.
   Kept in an external file so the Content Security Policy can stay on
   script-src 'self' with no inline script exemptions. */
(function () {
  'use strict';

  var isEs = document.documentElement.lang === 'es';
  var LABEL_MORE = isEs ? 'Leer más' : 'Read more';
  var LABEL_LESS = isEs ? 'Leer menos' : 'Read less';

  document.querySelectorAll('[data-more]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var body = document.getElementById(btn.getAttribute('aria-controls'));
      if (!body) return;
      var open = body.hasAttribute('hidden');
      if (open) body.removeAttribute('hidden');
      else body.setAttribute('hidden', '');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.textContent = open ? LABEL_LESS : LABEL_MORE;
    });
  });

  var panels = Array.prototype.slice.call(document.querySelectorAll('[data-panel]'));
  var cue = document.getElementById('scrollCue');
  var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var narrow = matchMedia('(max-width: 820px)').matches;
  var ticking = false;

  function showAll() {
    panels.forEach(function (p) {
      var inner = p.querySelector('.panel-inner');
      if (!inner) return;
      inner.style.opacity = 1;
      inner.style.transform = 'none';
      inner.style.visibility = 'visible';
    });
  }

  function updatePanels() {
    ticking = false;
    document.body.classList.toggle('is-scrolled', scrollY > 60);

    if (reduced || narrow) {
      showAll();
      if (cue) cue.classList.toggle('is-gone', scrollY > 80);
      return;
    }

    var mid = innerHeight / 2;
    panels.forEach(function (p) {
      var inner = p.querySelector('.panel-inner');
      if (!inner) return;
      var r = p.getBoundingClientRect();
      var dist = Math.abs(r.top + r.height / 2 - mid);
      var fade = Math.max(0, Math.min(1, 1 - dist / (innerHeight * 0.55)));
      inner.style.opacity = fade.toFixed(3);
      inner.style.transform = 'translateY(' + ((1 - fade) * 24).toFixed(1) + 'px)';
      inner.style.visibility = fade < 0.02 ? 'hidden' : 'visible';
    });
    if (cue) cue.classList.toggle('is-gone', scrollY > 80);
  }

  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(updatePanels);
  }

  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', function () {
    narrow = matchMedia('(max-width: 820px)').matches;
    onScroll();
  });

  // Text must never depend on the 3D pipeline: reveal it even if the module dies.
  showAll();
  updatePanels();
})();
