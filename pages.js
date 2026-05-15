(function () {
  'use strict';

  function initCursor() {
    var dot = document.getElementById('cursor');
    var ring = document.getElementById('cursorRing');
    if (!dot || !ring || window.matchMedia('(max-width: 760px)').matches) return;

    window.addEventListener('mousemove', function (event) {
      dot.style.left = event.clientX + 'px';
      dot.style.top = event.clientY + 'px';
      ring.style.left = event.clientX + 'px';
      ring.style.top = event.clientY + 'px';
    });
  }

  function initRevealAnimations() {
    var items = document.querySelectorAll('.reveal');
    if (!items.length) return;

    if (!('IntersectionObserver' in window)) {
      items.forEach(function (item) { item.classList.add('visible'); });
      return;
    }

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });

    items.forEach(function (item) { observer.observe(item); });
  }

  function initNavScroll() {
    var nav = document.querySelector('nav');
    if (!nav) return;

    function update() {
      nav.classList.toggle('scrolled', window.scrollY > 16);
    }

    update();
    window.addEventListener('scroll', update, { passive: true });
  }

  window.addEventListener('load', function () {
    document.body.classList.add('js-ready');
    initCursor();
    initRevealAnimations();
    initNavScroll();
  });
})();
