/* menu.js — the collapsible menu slides shut back into its button: when you click it again, click away, press escape, or pick a link. */
(function () {
  var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function shut(m) {
    if (!m.open || m.classList.contains('closing')) return;
    if (still) { m.open = false; return; }
    var list = m.querySelector('.menu-list');
    var finished = false;
    function done() {
      if (finished) return;
      finished = true;
      m.open = false;
      m.classList.remove('closing');
    }
    m.classList.add('closing');
    list.addEventListener('animationend', done, { once: true });
    setTimeout(done, 300);
  }
  document.addEventListener('click', function (e) {
    var openMenus = document.querySelectorAll('details.menu[open]');
    openMenus.forEach(function (m) {
      var onButton = m.querySelector('summary').contains(e.target);
      if (onButton) e.preventDefault(); // the slide handles closing, instead of it vanishing at once
      if (onButton || !m.contains(e.target) || e.target.closest('a')) shut(m);
    });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    document.querySelectorAll('details.menu[open]').forEach(function (m) {
      shut(m);
      m.querySelector('summary').focus();
    });
  });
})();

// with no bar at the bottom, short labels (names, headings, the flower count) step out of sight while they'd sit under a floating button.
(function () {
  if (document.body.getAttribute('data-page') !== 'garden' && document.getElementById('app')) return; // the homepage places its own labels
  var waiting = 0;
  function tuck() {
    waiting = 0;
    var buttons = Array.prototype.map.call(document.querySelectorAll('.menu summary, .menu[open] .menu-list, .ctrl > button'), function (b) { return b.getBoundingClientRect(); });
    document.querySelectorAll('main :is(h1, h2, h3, p, li)').forEach(function (el) {
      if (el.closest('.topbar, .ctrl, .menu')) return;
      var box = el.getBoundingClientRect(), hide = false;
      if (box.height && box.height <= 70 && box.bottom > 0 && box.top < window.innerHeight) {
        var range = document.createRange();
        range.selectNodeContents(el);
        hide = Array.prototype.some.call(range.getClientRects(), function (r) {
          if (r.width < 2) return false; // the hidden words for screen readers
          return buttons.some(function (b) { return r.right > b.left - 2 && r.left < b.right + 2 && box.bottom > b.top - 2 && box.top < window.innerHeight; });
        });
      }
      if (hide === el.hasAttribute('data-tucked')) return;
      if (hide) el.setAttribute('data-tucked', ''); else el.removeAttribute('data-tucked');
    });
  }
  function later() { waiting = waiting || requestAnimationFrame(tuck); }
  window.addEventListener('scroll', later, { passive: true });
  window.addEventListener('resize', later);
  new MutationObserver(later).observe(document.body, { subtree: true, childList: true, attributes: true });
  if (document.fonts) document.fonts.ready.then(later);
  later();
})();
