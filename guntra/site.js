// GUNTRA shared script: mobile menu and scroll reveal. Every page works without it.
(function () {
  var header = document.querySelector('.site-header');
  var toggle = header && header.querySelector('.site-menu-toggle');
  if (toggle) {
    header.classList.add('has-menu-js');
    toggle.hidden = false;
    var close = function () {
      header.classList.remove('menu-open');
      toggle.setAttribute('aria-expanded', 'false');
    };
    toggle.addEventListener('click', function () {
      var open = !header.classList.contains('menu-open');
      header.classList.toggle('menu-open', open);
      toggle.setAttribute('aria-expanded', String(open));
    });
    header.querySelectorAll('.site-menu a').forEach(function (a) { a.addEventListener('click', close); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && header.classList.contains('menu-open')) { close(); toggle.focus(); }
    });
    window.matchMedia('(min-width: 921px)').addEventListener('change', function (m) { if (m.matches) close(); });
  }

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var items = document.querySelectorAll('.reveal');
  if (!items.length || reduce || !('IntersectionObserver' in window)) return;
  document.documentElement.classList.add('reveal-on');
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) { entry.target.classList.add('is-in'); io.unobserve(entry.target); }
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  items.forEach(function (el) { io.observe(el); });
})();
