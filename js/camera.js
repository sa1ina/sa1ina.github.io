/* the me! page camera: the pink (middle) and green (right) buttons go to the next photo, the orange (left) one goes back. */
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
  function drawScreen() {
    if (!drawing) return;
    var small = phone.matches;
    var made = (window.SALINA_SCREEN || {})[small ? 'phone' : 'pc'] || { words: true, lines: [] };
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
  }
  drawScreen();
  phone.addEventListener('change', drawScreen);

  function render() {
    var p = photos[at];
    shot.hidden = !p;
    if (!p) return;
    var c = phone.matches ? p.phone : p.pc;
    if (img.getAttribute('src') !== p.src) img.setAttribute('src', p.src);
    img.alt = p.alt;
    img.style.objectFit = c.whole ? 'contain' : 'cover';
    img.style.objectPosition = c.x + '% ' + c.y + '%';
    img.style.transformOrigin = c.x + '% ' + c.y + '%';
    img.style.transform = 'scale(' + c.zoom + ')';
    screen.classList.add('on');
  }
  function show(i) {
    if (!photos.length) return;
    at = (i + photos.length) % photos.length;
    render();
  }
  document.querySelectorAll('.cam-button').forEach(function (b) {
    b.addEventListener('click', function (e) {
      e.stopPropagation();
      if (b.getAttribute('data-go') === 'back') show(at < 0 ? photos.length - 1 : at - 1);
      else show(at + 1);
    });
  });
  phone.addEventListener('change', render);
  window.salinaCamera = { show: show, render: render, drawScreen: drawScreen };
  window.addEventListener('load', function () { photos.forEach(function (p) { new Image().src = p.src; }); });
})();
