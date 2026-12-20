/* gives every letter of the big titles (me!, art, ...) its own color.
   the name at the top plays like a gif: every letter keeps swapping between cut-out versions of itself (images/name/).
   click the name to pause or play; double click it to go home.
   the text stays in the page, see-through, with the pictures laid behind it letter by letter. */
(function () {
  var COLORS = ['#C2275F', '#2A7FB5', '#E39A12', '#2E9C8A', '#6D3FC0', '#E56C95', '#7FA83A', '#D9552B', '#4C5FD0'];
  var TARGETS = '.topbar h1 a, .top .name, main > h1';
  var NAME = '.topbar h1 a, .top .name';
  var STEP_MS = 480;  // how long each picture shows
  var SETS = {        // the pictures of each letter. the first one is what shows while paused.
    s: ['s1', 's2', 's3', 's4', 's5', 's6', 's7', 's8'],
    a: ['a1', 'a2', 'a3', 'a4', 'a5', 'a6', 'a7', 'a8', 'a9'],
    l: ['l1', 'l2', 'l3', 'l4', 'l5', 'l6', 'l7'],
    i: ['i1', 'i2', 'i3', 'i4', 'i5', 'i6', 'i7'],
    n: ['n1', 'n2', 'n3', 'n5', 'n6', 'n7']
  };
  // the apostrophe is the one from the magazine font, drawn once into a picture. w and h are its size per pixel of title size.
  var marks = {};
  function mark(c) {
    if (marks[c]) return marks[c];
    var font = "400 200px 'Magazine Letter'";
    if (!document.fonts || !document.fonts.check(font, c)) { if (document.fonts) document.fonts.load(font, c).then(later); return null; }
    var pad = document.createElement('canvas'); pad.width = pad.height = 400;
    var g = pad.getContext('2d');
    g.font = font; g.fillStyle = COLORS[6]; g.textBaseline = 'alphabetic'; g.fillText(c, 100, 300);
    var d = g.getImageData(0, 0, 400, 400).data, l = 400, r = 0, t = 400, b = 0;
    for (var y = 0; y < 400; y++) for (var x = 0; x < 400; x++) if (d[(y * 400 + x) * 4 + 3] > 20) { l = Math.min(l, x); r = Math.max(r, x); t = Math.min(t, y); b = Math.max(b, y); }
    if (r < l) return null;
    var cut = document.createElement('canvas'); cut.width = r - l + 1; cut.height = b - t + 1;
    cut.getContext('2d').drawImage(pad, -l, -t);
    return (marks[c] = { url: cut.toDataURL(), w: cut.width / 200, h: cut.height / 200 });
  }
  function src(name) { return 'images/name/' + name + '.png'; }
  var pictures = {}; // each picture, loaded once
  function load(url) {
    if (!pictures[url]) { pictures[url] = new Image(); pictures[url].onload = later; pictures[url].src = url; }
    return pictures[url];
  }
  Object.keys(SETS).forEach(function (k) { SETS[k].forEach(function (n) { load(src(n)); }); });

  // a small tilt, in degrees. a new one every time a letter changes.
  var TILTS = [-5, -3.5, -2, 2, 3.5, 5];
  var turned = {};
  // the picture at the size it shows, turned a little. returns it with the room the turned corners need.
  function tilt(url, wide, high, deg) {
    var img = load(url);
    if (!deg || !img.complete || !img.naturalWidth) return { url: url, w: wide, h: high };
    var key = [url.length > 200 ? url.slice(-80) : url, Math.round(wide), Math.round(high), deg].join('|');
    if (!turned[key]) {
      var rad = deg * Math.PI / 180, c = Math.abs(Math.cos(rad)), s = Math.abs(Math.sin(rad));
      var w = wide * c + high * s, h = wide * s + high * c, sharp = 3;
      var pad = document.createElement('canvas'); pad.width = Math.ceil(w * sharp); pad.height = Math.ceil(h * sharp);
      var g = pad.getContext('2d');
      g.imageSmoothingQuality = 'high';
      g.translate(pad.width / 2, pad.height / 2); g.rotate(rad);
      g.drawImage(img, -wide * sharp / 2, -high * sharp / 2, wide * sharp, high * sharp);
      turned[key] = { url: pad.toDataURL(), w: pad.width / sharp, h: pad.height / sharp };
    }
    return turned[key];
  }
  var waiting = 0, timer = 0, paused = false;
  try { paused = sessionStorage.getItem('salina-colors-paused') === '1'; } catch (e) { /* fine */ }
  try {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches && sessionStorage.getItem('salina-colors-paused') === null) paused = true;
  } catch (e) { /* fine */ }
  var canvas = document.createElement('canvas').getContext('2d');

  function gradient(el) {
    var stops = [];
    for (var n = 0; n < el._spans.length; n++) stops.push(COLORS[n % COLORS.length] + ' ' + el._spans[n][0].toFixed(2) + '% ' + el._spans[n][1].toFixed(2) + '%');
    return 'linear-gradient(90deg, ' + stops.join(', ') + ')';
  }
  // lays one picture in each letter's place
  function dress(el) {
    var text = el.firstChild.nodeValue, size = parseFloat(getComputedStyle(el).fontSize);
    var range = document.createRange();
    range.selectNodeContents(el.firstChild);
    var words = range.getBoundingClientRect(), box = el.getBoundingClientRect();
    if (!words.width) return;
    // every letter gets the same room, the apostrophe much less
    var weights = text.split('').map(function (c) { return SETS[c.toLowerCase()] ? 1 : 0.35; });
    var unit = words.width / weights.reduce(function (a, b) { return a + b; }, 0);
    var tall = Math.min(box.height / 1.09, size * 0.9), top = words.top - box.top + (words.height - tall) / 2;
    var x = words.left - box.left, images = [], places = [], sizes = [];
    el._frame = el._frame || [];
    el._tilt = el._tilt || [];
    text.split('').forEach(function (c, i) {
      var set = SETS[c.toLowerCase()], room = unit * weights[i];
      var m = set ? null : mark(c);
      // each picture sits centered in its letter's room
      var wide = m ? m.w * size : unit * 1.04, high = m ? m.h * size : tall;
      var cx = x + room / 2, cy = Math.max(0, top) + high / 2;
      var url = set ? src(set[(el._frame[i] || 0) % set.length]) : m && m.url;
      var shown = url ? tilt(url, wide, high, el._tilt[i] || 0) : { url: '', w: wide, h: high };
      images.push(shown.url ? 'url("' + shown.url + '")' : 'none');
      places.push((cx - shown.w / 2) + 'px ' + Math.max(0, cy - shown.h / 2) + 'px');
      sizes.push(shown.w + 'px ' + shown.h + 'px');
      x += room;
    });
    el.style.backgroundImage = images.join(', ');
    el.style.backgroundPosition = places.join(', ');
    el.style.backgroundSize = sizes.join(', ');
    el.style.backgroundRepeat = 'no-repeat';
    el.style.backgroundClip = el.style.webkitBackgroundClip = 'border-box';
  }
  function paint(el) {
    var node = el.firstChild;
    if (!node || node.nodeType !== 3 || el.childNodes.length !== 1) return;
    var text = node.nodeValue, css = getComputedStyle(el), name = el.matches(NAME);
    var font = css.fontWeight + ' ' + css.fontSize + ' ' + css.fontFamily;
    canvas.font = font;
    var total = canvas.measureText(text).width;
    if (!total) return;
    var box = el.getBoundingClientRect();
    var key = text + '|' + font + '|' + Math.round(box.width) + 'x' + Math.round(box.height);
    if (el.getAttribute('data-letters') === key && el.style.backgroundImage && el.style.backgroundImage.indexOf('none') < 0) return; // also repaint if the page wiped the colors
    el.style.webkitTextFillColor = 'transparent';
    el.style.color = 'transparent';
    if (name) {
      // the pictures keep their shape inside their room
      dress(el);
      if (!el.hasAttribute('aria-label')) el.setAttribute('aria-label', text);
    } else {
      var spans = [], from = 0;
      for (var i = 0; i < text.length; i++) {
        var to = canvas.measureText(text.slice(0, i + 1)).width / total * 100;
        if (text[i].trim()) spans.push([from, to]);
        from = to;
      }
      el._spans = spans;
      el.style.backgroundImage = gradient(el);
      el.style.webkitBackgroundClip = el.style.backgroundClip = 'text';
    }
    el.setAttribute('data-letters', key);
  }
  function run() {
    waiting = 0;
    document.querySelectorAll(TARGETS).forEach(paint);
  }
  function later() { waiting = waiting || requestAnimationFrame(run); }

  // every letter moves on to a different picture of itself
  function tick() {
    document.querySelectorAll(NAME).forEach(function (el) {
      if (!el.firstChild || !el._frame) return;
      el.firstChild.nodeValue.split('').forEach(function (c, i) {
        var set = SETS[c.toLowerCase()];
        if (set) el._frame[i] = ((el._frame[i] || 0) + 1 + Math.floor(Math.random() * (set.length - 1))) % set.length;
        var others = TILTS.filter(function (t) { return t !== el._tilt[i]; });
        el._tilt[i] = others[Math.floor(Math.random() * others.length)];
      });
      dress(el);
    });
  }
  function home() { document.querySelectorAll(NAME).forEach(function (el) { if (el._frame) { el._frame = []; el._tilt = []; dress(el); } }); }
  function setPaused(value) {
    paused = value;
    try { sessionStorage.setItem('salina-colors-paused', paused ? '1' : '0'); } catch (e) { /* fine */ }
    clearInterval(timer);
    if (paused) home(); else timer = setInterval(tick, STEP_MS);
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
