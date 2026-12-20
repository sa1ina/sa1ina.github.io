/* the me! page camera: the middle button of the round pad switches to the next category of photos, and the left and right ones
   scroll through that category (on phones the camera stands on its side, so they are up and down). each photo category is its "cat" number
   in js/photos.js; photos without one are category 1. */
(function () {
  var screen = document.querySelector('.camera-screen');
  if (!screen) return;
  var photos = window.SALINA_PHOTOS || [];
  var at = -1; // the screen starts empty
  var phone = window.matchMedia('(max-width: 560px)');
  var shot = document.createElement('div'), img = document.createElement('img');
  shot.className = 'shot';
  shot.appendChild(img);
  screen.appendChild(shot);
  shot.hidden = true;
  screen.setAttribute('aria-live', 'polite');

  var drawing = document.querySelector('.camera-drawing'), words = document.querySelector('.camera-hint p');
  var menu = false, menuButton = document.querySelector('.cam-menu'); // MENU shows its own drawing instead
  function drawScreen() {
    if (!drawing) return;
    var small = phone.matches;
    var saved = window.SALINA_SCREEN || {};
    var made = (menu ? saved.menu || {} : saved)[small ? 'phone' : 'pc'] || { words: !menu, lines: [] };
    drawing.setAttribute('viewBox', small ? '0 0 262 351' : '0 0 351 262');
    drawing.textContent = '';
    made.lines.forEach(function (line) {
      var path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute('d', line.d);
      path.setAttribute('stroke', line.c);
      path.setAttribute('stroke-width', line.w);
      drawing.appendChild(path);
    });
    if (words) words.hidden = !made.words;
    // on the MENU screen, each word opens its link (js/links.js)
    if (menu) (window.SALINA_LINKS || []).forEach(function (link) {
      var box = link[small ? 'phone' : 'pc'], NS = 'http://www.w3.org/2000/svg';
      var a = document.createElementNS(NS, 'a'), area = document.createElementNS(NS, 'rect');
      a.setAttribute('href', link.url);
      a.setAttribute('target', '_blank');
      a.setAttribute('rel', 'noopener');
      a.setAttribute('aria-label', link.name + ', opens in a new tab');
      ['x', 'y', 'width', 'height'].forEach(function (k, i) { area.setAttribute(k, box[i]); });
      a.appendChild(area);
      drawing.appendChild(a);
    });
  }
  function showMenu(on) {
    menu = on;
    screen.classList.toggle('menu', on);
    if (menuButton) menuButton.setAttribute('aria-pressed', on);
    drawScreen();
  }
  if (menuButton) menuButton.addEventListener('click', function (e) { e.stopPropagation(); showMenu(!menu); });
  // HOME goes back to the screen the camera starts on
  function goHome() {
    at = -1;
    wanted = null;
    shot.hidden = true;
    screen.classList.remove('on');
    showMenu(false);
  }
  var homeButton = document.querySelector('.cam-home');
  if (homeButton) homeButton.addEventListener('click', function (e) { e.stopPropagation(); goHome(); });
  drawScreen();
  phone.addEventListener('change', drawScreen);

  var wanted = null, pictures = {}; // one <img> per file, so a photo is already loaded when its turn comes
  function picture(src) {
    if (!pictures[src]) { pictures[src] = new Image(); pictures[src].src = src; }
    return pictures[src];
  }
  function render() {
    var p = photos[at];
    if (!p) { wanted = null; shot.hidden = true; return; }
    var c = phone.matches ? p.phone : p.pc;
    var next = wanted = picture((!phone.matches && p.pcSrc) || p.src); // some photos have their own computer version
    screen.classList.add('on');
    // the new picture and its crop go in together, once it can be drawn. until then the last photo stays as it was.
    function swap() {
      if (wanted !== next) return; // another button was pressed meanwhile
      img = next;
      img.alt = p.alt;
      img.style.objectFit = c.whole ? 'contain' : 'cover';
      // "turn" rotates the photo clockwise. x and y still mean left-right and up-down as seen on the screen.
      var turn = c.turn || 0, side = turn % 180 !== 0;
      var x = turn === 90 ? c.y : turn === 180 ? 100 - c.x : turn === 270 ? 100 - c.y : c.x;
      var y = turn === 90 ? 100 - c.x : turn === 180 ? 100 - c.y : turn === 270 ? c.x : c.y;
      img.classList.toggle('side', side);
      img.style.objectPosition = x + '% ' + y + '%';
      img.style.transform = (side ? 'translate(-50%,-50%) ' : '') + 'rotate(' + turn + 'deg) translate(' + (x - 50) + '%,' + (y - 50) + '%) scale(' + c.zoom + ') translate(' + (50 - x) + '%,' + (50 - y) + '%)';
      shot.replaceChildren(img);
      shot.hidden = false;
    }
    next.decode().then(swap, swap);
  }
  function show(i) {
    if (!photos.length) return;
    at = (i + photos.length) % photos.length;
    render();
  }
  function catOf(p) { return p.cat || 1; }
  // where each photo of one category sits in the list
  function inCategory(cat) { return photos.map(function (p, i) { return catOf(p) === cat ? i : -1; }).filter(function (i) { return i >= 0; }); }
  // the first photo of the next category that has any. before anything shows, that's the first category.
  function nextCategory() {
    var cats = photos.map(catOf).filter(function (c, i, all) { return all.indexOf(c) === i; }).sort(function (a, b) { return a - b; });
    var next = at < 0 ? cats[0] : cats[(cats.indexOf(catOf(photos[at])) + 1) % cats.length];
    show(inCategory(next)[0]);
  }
  function step(by) {
    var list = inCategory(at < 0 ? 1 : catOf(photos[at]));
    var here = list.indexOf(at);
    if (here < 0) here = by > 0 ? -1 : 0;
    show(list[(here + by + list.length) % list.length]);
  }
  document.querySelectorAll('.cam-button[data-go]').forEach(function (b) {
    b.addEventListener('click', function (e) {
      e.stopPropagation();
      var go = b.getAttribute('data-go');
      if (menu) showMenu(false); // any other button leaves the menu screen
      if (!photos.length) return;
      if (go === 'category') nextCategory();
      else step(go === 'back' ? -1 : 1);
    });
  });
  phone.addEventListener('change', render);
  window.salinaCamera = { show: show, render: render, drawScreen: drawScreen, showMenu: showMenu };
  window.addEventListener('load', function () { photos.forEach(function (p) { picture((!phone.matches && p.pcSrc) || p.src); }); });
})();
