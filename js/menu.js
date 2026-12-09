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
