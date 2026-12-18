/* gives every letter of the big titles (salina, me!, ...) its own color.
   the text itself is not changed: a hard-edged color gradient is clipped to the letters, one stripe per letter. */
(function () {
  var COLORS = ['#C2275F', '#2A7FB5', '#E39A12', '#2E9C8A', '#6D3FC0', '#E56C95', '#7FA83A', '#D9552B', '#4C5FD0'];
  var TARGETS = '.topbar h1 a, .top .name, main > h1';
  var waiting = 0;
  var canvas = document.createElement('canvas').getContext('2d');
  function paint(el) {
    var node = el.firstChild;
    if (!node || node.nodeType !== 3 || el.childNodes.length !== 1) return;
    var text = node.nodeValue, css = getComputedStyle(el);
    var font = css.fontWeight + ' ' + css.fontSize + ' ' + css.fontFamily;
    var key = text + '|' + font;
    if (el.getAttribute("data-letters") === key && el.style.backgroundImage) return; // also repaint if the page wiped the colors
    canvas.font = font;
    var total = canvas.measureText(text).width;
    if (!total) return;
    var stops = [], n = 0, from = 0;
    for (var i = 0; i < text.length; i++) {
      var to = canvas.measureText(text.slice(0, i + 1)).width / total * 100;
      if (text[i].trim()) {
        var c = COLORS[n++ % COLORS.length];
        stops.push(c + ' ' + from.toFixed(2) + '% ' + to.toFixed(2) + '%');
      }
      from = to;
    }
    el.style.backgroundImage = 'linear-gradient(90deg, ' + stops.join(', ') + ')';
    el.style.webkitBackgroundClip = el.style.backgroundClip = 'text';
    el.style.webkitTextFillColor = 'transparent';
    el.style.color = 'transparent';
    el.setAttribute('data-letters', key);
  }
  function run() {
    waiting = 0;
    document.querySelectorAll(TARGETS).forEach(paint);
  }
  function later() { waiting = waiting || requestAnimationFrame(run); }
  new MutationObserver(later).observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ["style"] });
  window.addEventListener('resize', later);
  if (document.fonts) { document.fonts.addEventListener('loadingdone', later); document.fonts.ready.then(later); }
  later();
})();
