/* gives every letter of the big titles (salina, me!, ...) its own color.
   the name at the top also plays like a gif: its letters scatter into other orders and keep coming back to "salina".
   each letter keeps its own color wherever it lands. click the name to pause or play; double click it to go home.
   the text is only reordered, never replaced: a hard-edged color gradient is clipped to the letters, one stripe per letter. */
(function () {
  var COLORS = ['#C2275F', '#2A7FB5', '#E39A12', '#2E9C8A', '#6D3FC0', '#E56C95', '#7FA83A', '#D9552B', '#4C5FD0'];
  var TARGETS = '.topbar h1 a, .top .name, main > h1';
  var NAME = '.topbar h1 a, .top .name';
  var WORD = 6;       // the letters of "salina" are the ones that scatter (the 's after the apostrophe stays put)
  var STEP_MS = 480;  // how long each arrangement shows
  var waiting = 0, timer = 0, paused = false, atHome = true, hold = 0, away = 0;
  try { paused = sessionStorage.getItem('salina-colors-paused') === '1'; } catch (e) { /* fine */ }
  try {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches && sessionStorage.getItem('salina-colors-paused') === null) paused = true;
  } catch (e) { /* fine */ }
  var canvas = document.createElement('canvas').getContext('2d');

  // a letter's color follows the letter itself, so it travels with it when the letters move
  function colorsFor(el, text) {
    var colors = [], n = 0;
    for (var i = 0; i < text.length; i++) {
      if (!text[i].trim()) continue;
      var from = (el._perm && el._permText === text && n < el._perm.length) ? el._perm[n] : n;
      colors.push(COLORS[from % COLORS.length]);
      n++;
    }
    return colors;
  }
  function gradient(el) {
    var stops = [];
    for (var n = 0; n < el._spans.length; n++) stops.push(el._colors[n] + ' ' + el._spans[n][0].toFixed(2) + '% ' + el._spans[n][1].toFixed(2) + '%');
    return 'linear-gradient(90deg, ' + stops.join(', ') + ')';
  }
  function paint(el) {
    var node = el.firstChild;
    if (!node || node.nodeType !== 3 || el.childNodes.length !== 1) return;
    var text = node.nodeValue, css = getComputedStyle(el);
    if (el.matches(NAME) && text !== el._permText) { el._orig = text; el._perm = null; el._permText = null; } // a new name from the page
    var font = css.fontWeight + ' ' + css.fontSize + ' ' + css.fontFamily;
    var key = text + '|' + font;
    if (el.getAttribute('data-letters') === key && el.style.backgroundImage) return; // also repaint if the page wiped the colors
    canvas.font = font;
    var total = canvas.measureText(text).width;
    if (!total) return;
    var spans = [], from = 0;
    for (var i = 0; i < text.length; i++) {
      var to = canvas.measureText(text.slice(0, i + 1)).width / total * 100;
      if (text[i].trim()) spans.push([from, to]);
      from = to;
    }
    el._spans = spans;
    el._colors = colorsFor(el, text);
    el.style.backgroundImage = gradient(el);
    el.style.webkitBackgroundClip = el.style.backgroundClip = 'text';
    el.style.webkitTextFillColor = 'transparent';
    el.style.color = 'transparent';
    el.setAttribute('data-letters', key);
    if (el.matches(NAME) && !el.hasAttribute('aria-label')) el.setAttribute('aria-label', text);
  }
  function run() {
    waiting = 0;
    document.querySelectorAll(TARGETS).forEach(paint);
  }
  function later() { waiting = waiting || requestAnimationFrame(run); }

  // puts the letters in a new order (an order of the numbers 0..5), then repaints
  function arrange(el, perm) {
    var node = el.firstChild;
    if (!el._orig || !node || node.nodeType !== 3) return;
    var letters = el._orig.slice(0, WORD).split('');
    var text = perm.map(function (i) { return letters[i]; }).join('') + el._orig.slice(WORD);
    el._perm = perm;
    el._permText = text;
    node.nodeValue = text;
    paint(el);
  }
  function shuffled() {
    var perm = [0, 1, 2, 3, 4, 5], tries = 0, text;
    do {
      for (var i = perm.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1)), t = perm[i]; perm[i] = perm[j]; perm[j] = t;
      }
      text = perm.join('');
      tries++;
    } while (tries < 20 && (text === '012345' || perm.map(function (i) { return 'salina'[i]; }).join('') === 'salina')); // never the same word
    return perm.slice();
  }
  function home() { document.querySelectorAll(NAME).forEach(function (el) { if (el._orig) arrange(el, [0, 1, 2, 3, 4, 5].slice(0, Math.min(WORD, el._orig.length))); }); }

  // every moment: either the name, or the letters scattered a new way. it always comes back after one to three scatters.
  function tick() {
    if (atHome) {
      if (hold > 0) { hold--; return; }
      away = 1 + Math.floor(Math.random() * 3);
      atHome = false;
    }
    if (away > 0) {
      away--;
      document.querySelectorAll(NAME).forEach(function (el) { if (el._orig) arrange(el, shuffled().slice(0, Math.min(WORD, el._orig.length))); });
    } else {
      home();
      atHome = true;
      hold = 1;
    }
  }
  function setPaused(value) {
    paused = value;
    try { sessionStorage.setItem('salina-colors-paused', paused ? '1' : '0'); } catch (e) { /* fine */ }
    clearInterval(timer);
    if (paused) { home(); atHome = true; hold = 0; away = 0; } else timer = setInterval(tick, STEP_MS);
    document.querySelectorAll(NAME).forEach(label);
  }
  function label(el) {
    el.setAttribute('title', paused ? 'click to play the letters. double click to go home' : 'click to pause the letters. double click to go home');
  }

  // click the name: pause or play. double click: go home
  document.addEventListener('click', function (e) {
    var el = e.target.closest && e.target.closest(NAME);
    if (!el) return;
    e.preventDefault();
    setPaused(!paused);
  });
  document.addEventListener('dblclick', function (e) {
    var el = e.target.closest && e.target.closest(NAME);
    if (!el) return;
    e.preventDefault();
    window.location.href = el.getAttribute('href') || 'index.html';
  });

  new MutationObserver(function () {
    document.querySelectorAll(NAME).forEach(function (el) { if (!el.hasAttribute('title')) label(el); });
    later();
  }).observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['style'] });
  window.addEventListener('resize', later);
  if (document.fonts) { document.fonts.addEventListener('loadingdone', later); document.fonts.ready.then(later); }
  setPaused(paused);
  later();
})();
