/*
  home.js — everything that moves on the homepage: the bead thread, the
  "create something!" panel, embossing, and the community garden.

  Things you might want to change are near the top of renderVals():
    names        the 7 crafts hidden in the loose beads
  and in state.garden: starter flowers (empty for now).
*/
class Component extends DCLogic {
  circlePath(x, y, r) { return 'M' + (x - r) + ' ' + y + 'a' + r + ' ' + r + ' 0 1 0 ' + 2 * r + ' 0a' + r + ' ' + r + ' 0 1 0 ' + -2 * r + ' 0'; }
  r1(v) { return Math.round(v * 10) / 10; }
  buildPattern() {
    let d = '';
    for (let row = 0; row < 6; row++) {
      for (let col = 0; col < 6; col++) {
        const cx = 70 + col * 270 - (row % 2 ? 135 : 0);
        const cy = 110 + row * 250;
        d += this.circlePath(cx, cy, 10);
        for (let p = 0; p < 6; p++) {
          const a = (p / 6) * Math.PI * 2;
          d += this.circlePath(Math.round(cx + 40 * Math.cos(a)), Math.round(cy + 40 * Math.sin(a)), 18);
        }
      }
    }
    return d;
  }
  palette() {
    return [['berry', '#C2266B'], ['coral', '#E8553D'], ['marigold', '#F2A71B'], ['rose', '#EC6A9C'], ['teal', '#0F9D8F'], ['peacock blue', '#1F6FB2'], ['violet', '#6D3FC0'], ['lavender', '#B8A1E3'], ['sky', '#7FC8E8'], ['blush', '#F6C1CF'], ['pearl', '#FBF7EA'], ['forest', '#2A3C24']];
  }
  multiColors() {
    return ['#C2266B', '#E8553D', '#F2A71B', '#0F9D8F', '#1F6FB2', '#6D3FC0', '#EC6A9C', '#7FC8E8', '#B8A1E3', '#F6C1CF'];
  }
  colorName(hex) {
    const hit = this.palette().find((c) => c[1] === hex);
    return hit ? hit[0] : 'custom';
  }
  cleanUrl(raw) {
    const t = (raw || '').trim();
    if (!t) return '';
    const withProto = /^https?:\/\//i.test(t) ? t : 'https://' + t;
    try {
      const u = new URL(withProto);
      if ((u.protocol !== 'https:' && u.protocol !== 'http:') || u.hostname.indexOf('.') < 1) return null;
      return u.href;
    } catch (e) {
      return null;
    }
  }
  // true when a bead fits here without touching the beads already placed. it is then remembered in placed.
  fits(x, y, r, placed) {
    if (placed.some((p) => Math.hypot(x - p.x, y - p.y) < (r + p.r) * 1.12)) return false;
    placed.push({ x, y, r });
    return true;
  }
  // beads evenly spaced around a loop. uses fewer than m if they would not fit, and skips any that would touch a bead in placed.
  beadLoop(cx, cy, a, dist, L, W, m, r, clear = 0, placed = []) {
    let d = '';
    const ex = cx + Math.cos(a) * dist, ey = cy + Math.sin(a) * dist;
    const at = (t) => {
      const lx = (L / 2) * Math.cos(t), ly = (W / 2) * Math.sin(t);
      return [ex + lx * Math.cos(a) - ly * Math.sin(a), ey + lx * Math.sin(a) + ly * Math.cos(a)];
    };
    const steps = 240, pts = [at(0)], lens = [0];
    for (let k = 1; k <= steps; k++) {
      pts.push(at((k / steps) * Math.PI * 2));
      lens.push(lens[k - 1] + Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]));
    }
    const count = Math.min(m, Math.floor(lens[steps] / (r * 2.5)));
    for (let j = 0, k = 0; j < count; j++) {
      const want = (j / count) * lens[steps];
      while (lens[k] < want) k++;
      const x = this.r1(pts[k][0]), y = this.r1(pts[k][1]);
      if (clear && Math.hypot(x - cx, y - cy) < clear) continue; // keep the middle of the flower uncrowded
      if (this.fits(x, y, r, placed)) d += this.circlePath(x, y, r);
    }
    return d;
  }
  stemBeads(cx, yTop, len, placed = []) {
    let d = '';
    for (let y = yTop + 4; y <= yTop + len; y += 7) {
      const x = this.r1(cx + Math.sin(y * 0.05) * 2);
      if (this.fits(x, y, 3, placed)) d += this.circlePath(x, this.r1(y), 3);
    }
    const ly = yTop + len * 0.5;
    d += this.beadLoop(cx, ly, -0.6, 22, 30, 12, 12, 2.6, 0, placed) + this.beadLoop(cx, ly + len * 0.22, Math.PI + 0.6, 22, 30, 12, 12, 2.6, 0, placed);
    return d;
  }
  flowerPaths(f) {
    const cx = 60, cy = 58, n = f.count, placed = [{ x: cx, y: cy, r: 5.5 }];
    let centerD = this.circlePath(cx, cy, 5.5);
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2;
      const x = this.r1(cx + 10 * Math.cos(a)), y = this.r1(cy + 10 * Math.sin(a));
      centerD += this.circlePath(x, y, 2.8);
      placed.push({ x, y, r: 2.8 });
    }
    let petalD = '', innerD = '';
    for (let k = 0; k < n; k++) {
      const a = -Math.PI / 2 + (k / n) * Math.PI * 2;
      petalD += this.beadLoop(cx, cy, a, 31, 48, n > 6 ? 20 : 26, 14, 3, 19, placed);
    }
    if (f.innerOn) {
      for (let k = 0; k < n; k++) {
        const a = -Math.PI / 2 + (k / n) * Math.PI * 2;
        innerD += this.beadLoop(cx, cy, a, 31, 20, 7, 6, 2, 0, placed);
      }
    }
    const stem = f.stemOn !== false;
    return { petalD, innerD, centerD, stemD: stem ? this.stemBeads(60, 96, 98, placed) : '', fvb: stem ? '0 0 120 200' : '0 0 120 120' };
  }
  strandPaths(beads) {
    const hexes = this.palette().map((c) => c[1]);
    const sd = {};
    hexes.forEach((h, i) => { sd['c' + i] = ''; });
    let thread = '';
    beads.forEach((st, i) => {
      const idx = hexes.indexOf(st[3]);
      if (idx >= 0) sd['c' + idx] += this.circlePath(st[0], st[1], st[2]);
      const prev = beads[i - 1];
      thread += (prev && prev[4] === st[4] ? 'L' : 'M') + st[0] + ' ' + st[1];
    });
    return { sd, thread };
  }
  strandGeom(beads, stemOn) {
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    beads.forEach((b) => {
      x0 = Math.min(x0, b[0] - b[2] - 2); y0 = Math.min(y0, b[1] - b[2] - 2);
      x1 = Math.max(x1, b[0] + b[2] + 2); y1 = Math.max(y1, b[1] + b[2] + 2);
    });
    let stemD = '';
    if (stemOn) {
      const cx = (x0 + x1) / 2;
      const len = Math.max(70, (y1 - y0) * 0.9);
      stemD = this.stemBeads(cx, y1 - 2, len);
      x0 = Math.min(x0, cx - 36); x1 = Math.max(x1, cx + 36); y1 = y1 + len + 6;
    }
    const w = Math.max(1, x1 - x0), h = Math.max(1, y1 - y0);
    return { stemD, vb: this.r1(x0) + ' ' + this.r1(y0) + ' ' + this.r1(w) + ' ' + this.r1(h), w, h, bottom: y1 };
  }
  marker(i) {
    const shapes = [
      ['circle', 'M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0Z'],
      ['heart', 'M12 21s-8.5-5.4-8.5-11.2A4.6 4.6 0 0 1 12 6.6a4.6 4.6 0 0 1 8.5 3.2C20.5 15.6 12 21 12 21Z'],
      ['triangle', 'M12 3l10 18H2Z'],
      ['star', 'M12 2l2.9 6.3 6.9.8-5.1 4.7 1.4 6.8L12 17.3 5.9 20.6l1.4-6.8L2.2 9.1l6.9-.8Z'],
      ['square', 'M4 4h16v16H4Z'],
      ['flower', 'M7.5 7.5a4.5 4.5 0 1 0 9 0a4.5 4.5 0 1 0 -9 0ZM7.5 16.5a4.5 4.5 0 1 0 9 0a4.5 4.5 0 1 0 -9 0ZM3 12a4.5 4.5 0 1 0 9 0a4.5 4.5 0 1 0 -9 0ZM12 12a4.5 4.5 0 1 0 9 0a4.5 4.5 0 1 0 -9 0Z'],
      ['diamond', 'M12 2l10 10-10 10L2 12Z'],
      ['hexagon', 'M7 3h10l5 9-5 9H7l-5-9Z']
    ];
    const fills = [['berry', '#C2266B'], ['peacock blue', '#1F6FB2'], ['coral', '#E8553D'], ['violet', '#6D3FC0'], ['teal', '#0F9D8F'], ['forest', '#2A3C24'], ['moss', '#698F3F']];
    const sh = shapes[i % shapes.length], fl = fills[i % fills.length];
    return { shapeD: sh[1], shapeFill: fl[1], markerName: fl[0] + ' ' + sh[0] };
  }
  describe(f) {
    return 'a ' + f.count + '-petal beaded flower in ' + this.colorName(f.petal) + (f.innerOn ? ' with ' + this.colorName(f.inner) + ' inner loops' : '') + ' and a ' + this.colorName(f.center) + ' center' + (f.stemOn !== false ? ', on a beaded stem' : '');
  }
  // ---- shared garden: turn a saved row into a piece, checking every value ----
  fromRow(row) {
    if (!row || typeof row !== 'object') return null;
    const hexes = this.palette().map((c) => c[1]);
    const num = (v, lo, hi) => typeof v === 'number' && isFinite(v) && v >= lo && v <= hi;
    const p = row.piece || {};
    const x = Number(row.x), y = Number(row.y);
    if (!num(x, 0, 100) || !num(y, 0, 100)) return null;
    const maker = String(row.maker || '').trim().slice(0, 40);
    if (!maker) return null;
    const site = row.site ? this.cleanUrl(String(row.site)) || '' : '';
    const stemOn = p.stemOn === true;
    const base = { x, y, maker, site, id: row.id };
    if (row.kind === 'flower') {
      if (![p.petal, p.inner, p.center].every((h) => hexes.includes(h))) return null;
      if (!Number.isInteger(p.count) || p.count < 5 || p.count > 8) return null;
      return { ...base, kind: 'flower', petal: p.petal, inner: p.inner, center: p.center, count: p.count, innerOn: p.innerOn === true, stemOn, w: stemOn ? 110 : 96 };
    }
    if (row.kind === 'strand') {
      if (!Array.isArray(p.beads) || !p.beads.length || p.beads.length > this.maxBeads) return null;
      const beads = [];
      for (const b of p.beads) {
        if (!Array.isArray(b) || !num(b[0], -5000, 5000) || !num(b[1], -5000, 5000) || ![4, 6, 8].includes(b[2]) || !hexes.includes(b[3]) || !num(b[4], 0, 1e9)) return null;
        beads.push([b[0], b[1], b[2], b[3], b[4]]);
      }
      const g = this.strandGeom(beads, stemOn);
      const k = Math.min(1.5, 150 / Math.max(g.w, g.h));
      return { ...base, kind: 'strand', beads, stemOn, stemD: g.stemD, vb: g.vb, w: Math.max(24, Math.round(g.w * k)) };
    }
    return null;
  }
  toRow(item, id) {
    const piece = item.kind === 'strand'
      ? { beads: item.beads, stemOn: !!item.stemOn }
      : { petal: item.petal, inner: item.inner, center: item.center, count: item.count, innerOn: !!item.innerOn, stemOn: !!item.stemOn };
    return { id, kind: item.kind, piece, x: item.x, y: item.y, maker: item.maker, site: item.site || null };
  }
  newId() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return 'xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx'.replace(/x/g, () => Math.floor(Math.random() * 16).toString(16));
  }
  maxBeads = 600;
  // shape of the 7 big beads: round, faceted, heart, teardrop, star, flower, rice or cube
  beadShape = 'rice';
  // ---- the homepage flower: 7 petal loops of thread, one per craft, drawn in a 1000 wide box; top and H crop off the empty space above and below it ----
  flowerGeo = { cx: 500, cy: 480, n: 7, D: 235, L: 300, W: 170, top: 40, H: 1090 };
  buildFlowerArt(colors) {
    const { cx, cy, n, D, L, W } = this.flowerGeo;
    const step = (Math.PI * 2) / n;
    const seedR = [11, 13, 10, 12, 9.5, 13.5, 11.5, 10.5];
    const seedD = {};
    colors.forEach((c, i) => { seedD['c' + i] = ''; });
    let threadD = '', s = 0;
    // these go first, so the small beads can stay clear of them
    const placed = [];
    let stemD = '';
    for (let y = cy + 110; y <= 1120; y += 20) {
      const x = this.r1(cx + Math.sin(y * 0.012) * 10);
      if (this.fits(x, y, 8, placed)) stemD += this.circlePath(x, y, 8);
    }
    stemD += this.beadLoop(cx, 1000, -0.6, 82, 120, 46, 14, 7, 0, placed) + this.beadLoop(cx, 1080, Math.PI + 0.6, 82, 120, 46, 14, 7, 0, placed);
    // the same ring, opened wider to sit around the "create your own here!" bead
    let ringOpenD = '';
    for (let k = 0; k < 14; k++) {
      const a = (k / 14) * Math.PI * 2;
      const x = this.r1(cx + 86 * Math.cos(a)), y = this.r1(cy + 86 * Math.sin(a));
      ringOpenD += this.circlePath(x, y, 13);
      placed.push({ x, y, r: 13 });
    }
    // room for the big bead at each petal tip
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + i * step;
      placed.push({ x: cx + Math.cos(a) * (D + L / 2), y: cy + Math.sin(a) * (D + L / 2), r: 50 });
    }
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + i * step;
      const ex = cx + Math.cos(a) * D, ey = cy + Math.sin(a) * D;
      const m = 30;
      for (let j = 0; j <= m; j++) {
        const t = (j / m) * Math.PI * 2;
        const lx = (L / 2) * Math.cos(t), ly = (W / 2) * Math.sin(t);
        const x = ex + lx * Math.cos(a) - ly * Math.sin(a), y = ey + lx * Math.sin(a) + ly * Math.cos(a);
        threadD += (j === 0 ? 'M' : 'L') + this.r1(x) + ' ' + this.r1(y);
        // small beads along the loop, leaving the petal tip free for the big bead
        if (j < m && j % 2 === 0 && j !== 0 && this.fits(this.r1(x), this.r1(y), seedR[s % seedR.length], placed)) {
          seedD['c' + ((s * 3 + Math.floor(s / 5)) % colors.length)] += this.circlePath(this.r1(x), this.r1(y), seedR[s % seedR.length]);
          s++;
        }
      }
    }
    let ringD = '';
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * Math.PI * 2;
      ringD += this.circlePath(this.r1(cx + 50 * Math.cos(a)), this.r1(cy + 50 * Math.sin(a)), 14);
    }
    return { threadD, seedD, stemD, ringD, ringOpenD, centerD: this.circlePath(cx, cy, 30) };
  }
  // where big bead i sits, in % of the flower box: between the petals when loose, on its petal tip when strung
  flowerSpot(i, isStrung) {
    const { cx, cy, n, D, L, top, H } = this.flowerGeo;
    const step = (Math.PI * 2) / n;
    const a = -Math.PI / 2 + i * step;
    let la = a + step / 2, r = 450;
    if (Math.abs(Math.sin(la) - 1) < 0.01) { la = Math.PI / 2 + 0.17; r = 455; }
    if (isStrung) { la = a; r = D + L / 2; }
    // rot: strung beads lie along the thread at the petal tip; loose ones point out like the petal edges beside them
    const rot = Math.round(((isStrung ? a + Math.PI / 2 : la) * 180) / Math.PI);
    return { x: this.r1((cx + Math.cos(la) * r) / 10), y: this.r1(((cy + Math.sin(la) * r - top) / H) * 100), rot };
  }
  beadShapePath(name) {
    let scallop = '';
    for (let k = 0; k <= 5; k++) {
      const a = -Math.PI / 2 + (k % 5) * (Math.PI * 2 / 5);
      const x = this.r1(50 + 34 * Math.cos(a)), y = this.r1(50 + 34 * Math.sin(a));
      scallop += k === 0 ? 'M' + x + ' ' + y : 'A21 21 0 1 1 ' + x + ' ' + y;
    }
    const shapes = {
      round: ['M6 50a44 44 0 1 0 88 0a44 44 0 1 0 -88 0Z', ''],
      faceted: ['M50 5L89 27.5L89 72.5L50 95L11 72.5L11 27.5Z', 'M50 5L50 50M89 27.5L50 50M89 72.5L50 50M50 95L50 50M11 72.5L50 50M11 27.5L50 50'],
      heart: ['M50 90C20 70 6 52 6 34C6 18 18 8 31 8C40 8 46 13 50 20C54 13 60 8 69 8C82 8 94 18 94 34C94 52 80 70 50 90Z', ''],
      teardrop: ['M50 4C66 30 84 46 84 64A34 34 0 0 1 16 64C16 46 34 30 50 4Z', ''],
      star: ['M50 4L61.5 36.5L95.5 37.5L68.5 58.5L78.5 92L50 72L21.5 92L31.5 58.5L4.5 37.5L38.5 36.5Z', ''],
      flower: [scallop + 'Z', 'M42 50a8 8 0 1 0 16 0a8 8 0 1 0 -16 0Z'],
      rice: ['M4 50a46 28 0 1 0 92 0a46 28 0 1 0 -92 0Z', ''],
      cube: ['M20 8H80Q92 8 92 20V80Q92 92 80 92H20Q8 92 8 80V20Q8 8 20 8Z', 'M8 8L30 30M92 8L70 30M92 92L70 70M8 92L30 70M30 30H70V70H30Z']
    };
    return shapes[name] || shapes.round;
  }
  onGarden = document.body.getAttribute('data-page') === 'garden';
  async didMount() {
    if (!this.onGarden) return;
    // a piece someone started on the homepage and chose to plant
    let carried = null;
    try { carried = JSON.parse(sessionStorage.getItem('salina-carry') || 'null'); sessionStorage.removeItem('salina-carry'); } catch (e) { carried = null; }
    if (carried && (carried.mode === 'flower' || carried.mode === 'string')) {
      const f = carried.flower || {};
      const hexes = this.palette().map((c) => c[1]);
      const okFlower = [f.petal, f.inner, f.center].every((h) => hexes.includes(h)) && Number.isInteger(f.count);
      this.setState({
        ctrlOpen: true, signing: true, signError: '', planted: false, pending: { x: 50, y: 80 },
        mode: carried.mode, stemOn: !!carried.stemOn,
        flower: okFlower ? { petal: f.petal, inner: f.inner, center: f.center, count: f.count, innerOn: !!f.innerOn } : this.state.flower,
        strands: Array.isArray(carried.strands) ? carried.strands.slice(0, this.maxBeads) : []
      });
      const g = document.getElementById('garden');
      if (g) g.scrollIntoView({ block: window.innerWidth < 820 ? 'start' : 'center' });
    }
    const mine = gardenStore.loadMine();
    let shared = [];
    try {
      shared = await gardenStore.loadShared();
    } catch (e) {
      console.warn('could not load the community garden', e);
    }
    const sharedIds = new Set(shared.map((r) => r.id));
    gardenStore.forgetMine(sharedIds);
    const rows = [...shared, ...mine.filter((r) => !sharedIds.has(r.id))];
    const pieces = rows.map((r) => this.fromRow(r)).filter(Boolean);
    this.setState({ garden: [...this.state.garden, ...pieces] });
  }
  state = {
    plantedNote: '', saving: false,
    strung: [], stamps: [], ctrlOpen: false, embossOn: true, shape: 'Freestyle', size: 5,
    mode: 'flower', part: 'petal', planted: false,
    strands: [], beadColor: '#1F6FB2', beadSize: 6, stringMulti: false, stringNote: '', stemOn: false,
    signing: false, pending: { x: 50, y: 80 }, makerName: '', makerSite: '', signError: '',
    flower: { petal: '#EC6A9C', inner: '#F6C1CF', center: '#F2A71B', count: 6, innerOn: true },
    // your own starter flowers could go here, e.g. { kind: 'flower', petal: '#1F6FB2', ... }
    garden: [],
  };
  pressing = false;
  gDrag = false;
  strokeId = 0;
  beadCount = 0;
  stampPath(st, prev) {
    const x = st[0], y = st[1], r = st[2];
    if (st[3] === 'Freestyle') {
      const w = Math.max(2, Math.round(r * 0.6));
      let line = this.circlePath(x, y, w);
      if (prev && prev[3] === 'Freestyle' && prev[4] === st[4]) {
        const dx = x - prev[0], dy = y - prev[1];
        const len = Math.hypot(dx, dy) || 1;
        const nx = Math.round((-dy / len) * w), ny = Math.round((dx / len) * w);
        line += 'M' + (prev[0] + nx) + ' ' + (prev[1] + ny) + 'L' + (x + nx) + ' ' + (y + ny) + 'L' + (x - nx) + ' ' + (y - ny) + 'L' + (prev[0] - nx) + ' ' + (prev[1] - ny) + 'Z';
      }
      return line;
    }
    if (st[3] === 'Dots') return this.circlePath(x, y, r);
    let d = this.circlePath(x, y, Math.round(r * 0.7));
    for (let p = 0; p < 6; p++) {
      const a = (p / 6) * Math.PI * 2;
      d += this.circlePath(Math.round(x + r * 1.8 * Math.cos(a)), Math.round(y + r * 1.8 * Math.sin(a)), r);
    }
    return d;
  }
  addStamp(x, y) {
    const { stamps, size, shape } = this.state;
    const last = stamps[stamps.length - 1];
    const gap = shape === 'Freestyle' ? 6 : shape === 'Dots' ? size * 3 : size * 6;
    if (last && last[4] === this.strokeId && Math.hypot(last[0] - x, last[1] - y) < gap) return;
    this.setState({ stamps: [...stamps, [x, y, size, shape, this.strokeId]].slice(-1200) });
  }
  nextColor() {
    if (!this.state.stringMulti) return this.state.beadColor;
    const list = this.multiColors();
    this.beadCount += 1;
    return list[this.beadCount % list.length];
  }
  addBead(x, y) {
    const { strands, beadSize } = this.state;
    const last = strands[strands.length - 1];
    if (last && last[4] === this.strokeId && Math.hypot(last[0] - x, last[1] - y) < beadSize * 2 + 1) return;
    this.setState({ strands: [...strands, [x, y, beadSize, this.nextColor(), this.strokeId]].slice(-1500), stringNote: '', planted: false });
  }
  addFromEvent(e) {
    const el = e.currentTarget;
    const rect = el.getBoundingClientRect();
    const scale = rect.width / el.offsetWidth || 1;
    const x = Math.round((e.clientX - rect.left) / scale), y = Math.round((e.clientY - rect.top) / scale);
    if (this.tool === 'string') this.addBead(x, y); else this.addStamp(x, y);
  }
  addPadBead(e) {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.round(((e.clientX - rect.left) / rect.width) * 292);
    const y = Math.round(((e.clientY - rect.top) / rect.height) * (this.padH || 200));
    if (x < 2 || y < 2 || x > 290 || y > 198) return;
    this.addBead(x, y);
  }
  setPendingFromEvent(e) {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.min(96, Math.max(4, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.min(98, Math.max(12, ((e.clientY - rect.top) / rect.height) * 100));
    this.setState({ pending: { x: this.r1(x), y: this.r1(y) } });
  }
  currentPiece() {
    const { mode, flower, strands, stemOn } = this.state;
    if (mode === 'string') {
      if (!strands.length) return null;
      const g = this.strandGeom(strands, stemOn);
      const k = Math.min(1.5, 150 / Math.max(g.w, g.h));
      return { kind: 'strand', beads: strands, stemOn, stemD: g.stemD, vb: g.vb, w: Math.max(24, Math.round(g.w * k)) };
    }
    return { kind: 'flower', ...flower, stemOn, w: stemOn ? 110 : 96 };
  }
  renderVals() {
    const names = ['metal embossing', 'embossed matchboxes', 'beaded flowers', 'beaded hair clips', 'beaded bookmarks', 'drawings', 'craft sketches'];
    const sizes = [34, 42, 30, 40, 46, 32, 38];
    const colors = ['#C2266B', '#E8553D', '#F2A71B', '#EC6A9C', '#0F9D8F', '#1F6FB2', '#6D3FC0'];
    const craftColors = ['#1F6FB2', '#E8553D', '#EC6A9C', '#6D3FC0', '#F2A71B', '#0F9D8F', '#C2266B'];
    const art = this.flowerArt || (this.flowerArt = this.buildFlowerArt(colors));
    const [beadShapeD, beadFacetD] = this.beadShapePath(this.beadShape);
    const s = this.state;
    const { strung, stamps, ctrlOpen, embossOn, shape, size, mode, part, planted, flower, garden, strands, beadColor, beadSize, stringMulti, signing, stemOn, pending } = s;
    const setFlower = (patch) => this.setState({ flower: { ...flower, ...patch }, planted: false });
    const partNames = { petal: 'petals', inner: 'inner loops', center: 'center' };
    const pvPaths = this.flowerPaths({ ...flower, stemOn });
    const pv = { ...flower, ...pvPaths, pw: stemOn ? 67 : 112 };
    const page = this.strandPaths(strands);
    let sp = { has: false, none: true, sd: {}, thread: '', stemD: '', padH: 200, label: 'bead drawing area. draw in here to string beads' };
    if (strands.length) {
      const g = this.strandGeom(strands, stemOn);
      const k = Math.min(1.5, 100 / Math.max(g.w, g.h));
      sp = { has: true, none: false, sd: page.sd, thread: page.thread, stemD: g.stemD, padH: stemOn ? Math.min(320, Math.max(200, Math.ceil(g.bottom))) : 200, label: 'preview: a strung bead design of ' + strands.length + ' beads' + (stemOn ? ', on a beaded stem' : '') };
    }
    this.padH = sp.padH; // the drawing box grows downward to fit a stem
    const isSigning = signing && mode !== 'emboss';
    const piece = isSigning ? this.currentPiece() : null;
    let pd = { isFlower: false, isStrand: false, x: 50, y: 80, boxW: 1, sd: {} };
    if (piece) {
      const base = { x: pending.x, y: pending.y, wPct: this.r1(piece.w / 7.68) };
      if (piece.kind === 'strand') {
        const p = this.strandPaths(piece.beads);
        pd = { ...base, isStrand: true, isFlower: false, sd: p.sd, thread: p.thread, stemD: piece.stemD, vb: piece.vb };
      } else {
        pd = { ...base, isStrand: false, isFlower: true, sd: {}, ...piece, ...this.flowerPaths(piece), x: pending.x, y: pending.y, wPct: this.r1(piece.w / 7.68) };
      }
    }
    // a mini flower for every strung bead, each linking to that craft on the art page
    const miniBase = this.miniBase || (this.miniBase = this.flowerPaths({ count: 5, innerOn: false, stemOn: false }));
    // where each mini flower lands. fx: how far across its side of the screen, from the outer edge. fy: how far down the screen.
    // s: size, r: tilt, py: how far it drops out of its row on phones. right-side ones stay above the create button.
    const miniSpots = [
      { fx: 0.62, fy: 0.02, s: 76, r: -10, py: 0 },
      { fx: 0.25, fy: 0.06, s: 66, r: 12, py: 12 },
      { fx: 0.12, fy: 0.30, s: 88, r: 8, py: -2 },
      { fx: 0.88, fy: 0.36, s: 72, r: -14, py: 10 },
      { fx: 0.85, fy: 0.56, s: 64, r: 14, py: 8 },
      { fx: 0.15, fy: 0.72, s: 84, r: -8, py: 0 },
      { fx: 0.30, fy: 0.88, s: 70, r: 10, py: 12 },
    ];
    const minis = names.map((name, i) => {
      const slug = name.replace(/ /g, '-');
      return { i, name, ...miniSpots[i], href: 'art.html#' + slug, petalD: miniBase.petalD, centerD: miniBase.centerD, fill: craftColors[i], center: craftColors[i] === '#F2A71B' ? '#C2266B' : '#F2A71B' };
    }).filter((m) => strung.includes(m.name));
    const seg = (selected) => ({ bg: selected ? '#2A3C24' : 'transparent', fg: selected ? '#F2E8CF' : '#2A3C24' });
    return {
      patternD: this.patternD || (this.patternD = this.buildPattern()),
      pressD: stamps.map((st, i) => this.stampPath(st, stamps[i - 1])).join(''),
      page, sp, pv, pd,
      art, beadShapeD, beadFacetD,
      minisL: minis.filter((m) => m.i % 2 === 0),
      minisR: minis.filter((m) => m.i % 2 === 1),
      allStrung: strung.length === 7,
      notAllStrung: strung.length !== 7,
      ringD: strung.length === 7 ? art.ringOpenD : art.ringD,
      ringClass: strung.length === 7 ? 'ring-open' : '',
      cursor: mode !== 'string' && embossOn ? 'crosshair' : 'auto',
      ctrlOpen, embossOn, size, planted, stemOn,
      embossMode: mode === 'emboss',
      flowerMode: mode === 'flower',
      stringMode: mode === 'string',
      isSigning,
      onHome: !this.onGarden,
      onGarden: this.onGarden,
      signSpace: isSigning ? "45vh" : "0px",
      notSigning: !signing,
      hasPending: !!piece,
      gCursor: piece ? 'crosshair' : 'auto',
      gTouch: piece ? 'none' : 'auto',
      modes: [['flower', 'flower'], ['string', 'freestyle'], ['emboss', 'emboss']].map(([id, label]) => ({
        label, selected: id === mode, ...seg(id === mode),
        pick: () => this.setState({ mode: id, signing: false, signError: '', stringNote: '' })
      })),
      onLabel: embossOn ? 'embossing is on' : 'embossing is off',
      onBg: embossOn ? '#698F3F' : 'transparent',
      addLabel: shape === 'Freestyle' ? 'draw a swirl for me' : shape === 'Dots' ? 'press a dot for me' : 'press a flower for me',
      shapes: [['Freestyle', 'freestyle'], ['Flowers', 'flowers'], ['Dots', 'dots']].map(([id, label]) => ({
        label, selected: id === shape, ...seg(id === shape),
        pick: () => this.setState({ shape: id })
      })),
      previewLabel: 'preview: ' + this.describe({ ...flower, stemOn }),
      parts: [['petal', 'petals'], ['inner', 'inner'], ['center', 'center']].map(([id, label]) => ({
        label, selected: id === part, ...seg(id === part),
        pick: () => this.setState({ part: id })
      })),
      swatchGroupLabel: 'bead color for the ' + partNames[part],
      swatches: this.palette().map(([name, hex]) => {
        const selected = flower[part] === hex && (part !== 'inner' || flower.innerOn);
        return {
          name, hex, selected,
          ring: selected ? '0 0 0 2px #FBF7EA, 0 0 0 4px #2A3C24' : 'none',
          pick: () => setFlower(part === 'inner' ? { inner: hex, innerOn: true } : { [part]: hex })
        };
      }),
      petalCountLabel: flower.count + ' petals',
      fewer: () => setFlower({ count: Math.max(5, flower.count - 1) }),
      more: () => setFlower({ count: Math.min(8, flower.count + 1) }),
      innerOn: flower.innerOn,
      innerLabel: flower.innerOn ? 'inner loops: on' : 'inner loops: off',
      toggleInner: () => setFlower({ innerOn: !flower.innerOn }),
      stemLabel: stemOn ? 'stem added' : 'add a stem',
      stemBg: stemOn ? '#698F3F' : 'transparent',
      stemFg: stemOn ? '#141E11' : '#2A3C24',
      toggleStem: () => this.setState({ stemOn: !stemOn, planted: false }),
      colorModes: [[false, 'one color'], [true, 'multicolor']].map(([multi, label]) => ({
        label, selected: multi === stringMulti, ...seg(multi === stringMulti),
        pick: () => this.setState({ stringMulti: multi })
      })),
      stringSwatches: this.palette().map(([name, hex]) => {
        const selected = !stringMulti && hex === beadColor;
        return {
          name, hex, selected,
          ring: selected ? '0 0 0 2px #FBF7EA, 0 0 0 4px #2A3C24' : 'none',
          pick: () => this.setState({ beadColor: hex, stringMulti: false })
        };
      }),
      beadSizes: [['small', 4], ['medium', 6], ['large', 8]].map(([label, r]) => ({
        label, selected: r === beadSize, ...seg(r === beadSize),
        pick: () => this.setState({ beadSize: r })
      })),
      addLoop: (e) => {
        this.strokeId += 1;
        const cx = Math.round(50 + Math.random() * 192);
        const cy = Math.round(50 + Math.random() * 100);
        const n = Math.floor((Math.PI * 2 * 40) / (beadSize * 2 + 1));
        const loop = [];
        for (let j = 0; j <= n; j++) {
          const a = (j / n) * Math.PI * 2;
          loop.push([Math.round(cx + 40 * Math.cos(a)), Math.round(cy + 40 * Math.sin(a)), beadSize, this.nextColor(), this.strokeId]);
        }
        this.setState({ strands: [...strands, ...loop].slice(-1500), stringNote: '', planted: false });
      },
      undoStrand: () => {
        const lastStroke = strands.length ? strands[strands.length - 1][4] : null;
        this.setState({ strands: strands.filter((st) => st[4] !== lastStroke) });
      },
      clearStrands: () => this.setState({ strands: [] }),
      padDown: (e) => {
        this.padDrawing = true;
        this.strokeId += 1;
        try { e.currentTarget.setPointerCapture(e.pointerId); } catch (err) { /* not needed */ }
        this.addPadBead(e);
      },
      padMove: (e) => { if (this.padDrawing) this.addPadBead(e); },
      padUp: () => { this.padDrawing = false; },
      hasStringNote: !!s.stringNote,
      stringNote: s.stringNote,
      startSign: (e) => {
        if (mode === 'string' && !strands.length) { this.setState({ stringNote: 'string a few beads first' }); return; }
        if (mode === 'string' && strands.length > this.maxBeads) { this.setState({ stringNote: 'that is a lot of beads! undo a few (under ' + this.maxBeads + ') to plant it' }); return; }
        if (!this.onGarden) {
          try { sessionStorage.setItem('salina-carry', JSON.stringify({ mode, flower, strands, stemOn })); } catch (err) { /* storage blocked */ }
          window.location.href = 'garden.html';
          return;
        }
        this.setState({ signing: true, signError: '', planted: false, pending: { x: 50, y: 80 } });
        const g = e.currentTarget.ownerDocument.getElementById('garden');
        const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (g && g.scrollIntoView) g.scrollIntoView({ block: window.innerWidth < 820 ? 'start' : 'center', behavior: reduce ? 'auto' : 'smooth' });
      },
      cancelSign: () => this.setState({ signing: false, signError: '' }),
      gDown: (e) => {
        if (!piece) return;
        this.gDrag = true;
        this.setPendingFromEvent(e);
      },
      gMove: (e) => {
        if (!piece || !this.gDrag) return;
        this.setPendingFromEvent(e);
      },
      gUp: () => { this.gDrag = false; },
      pendingKey: (e) => {
        const step = { ArrowLeft: [-2, 0], ArrowRight: [2, 0], ArrowUp: [0, -2], ArrowDown: [0, 2] }[e.key];
        if (!step) return;
        e.preventDefault();
        this.setState({ pending: { x: Math.min(96, Math.max(4, pending.x + step[0])), y: Math.min(98, Math.max(12, pending.y + step[1])) } });
      },
      makerName: s.makerName,
      makerSite: s.makerSite,
      setMakerName: (e) => this.setState({ makerName: e.target.value, signError: '' }),
      setMakerSite: (e) => this.setState({ makerSite: e.target.value, signError: '' }),
      hasSignError: !!s.signError,
      signError: s.signError,
      confirmPlant: async () => {
        if (s.saving) return;
        const name = s.makerName.trim();
        if (!name) { this.setState({ signError: 'add your name to plant it' }); return; }
        const site = this.cleanUrl(s.makerSite);
        if (site === null || (site && site.length > 200)) { this.setState({ signError: "that website doesn't look right. fix it or leave it empty" }); return; }
        const item = this.currentPiece();
        if (!item) return;
        const planted = { ...item, x: pending.x, y: pending.y, maker: name.slice(0, 40), site };
        const row = this.toRow(planted, this.newId());
        this.setState({ saving: true, signError: '' });
        let note;
        try {
          note = (await gardenStore.plant(row)) ? 'planted! it blooms for everyone once salina waters it.' : 'planted! (the shared garden is not connected yet, so only you can see this one.)';
        } catch (e) {
          console.warn('could not plant', e);
          this.setState({ saving: false, signError: "the garden couldn't take it just now. try again in a moment" });
          return;
        }
        gardenStore.rememberMine(row);
        this.setState({ garden: [...this.state.garden, { ...planted, id: row.id }], planted: true, plantedNote: note, saving: false, signing: false, signError: '', strands: mode === 'string' ? [] : this.state.strands });
      },
      plantedNote: s.plantedNote,
      submitLabel: s.saving ? 'planting…' : 'submit',
      gardenCount: garden.length + (garden.length === 1 ? ' flower' : ' flowers'),
      countWord: garden.length === 1 ? 'flower' : 'flowers',
      countDigits: String(garden.length).split('').map((ch, i) => {
        const looks = [
          { bg: '#B8A1E3', fg: '#2A3C24', font: "'Abril Fatface', serif", weight: 400, size: '32px', rot: '-4deg', pad: '7px 13px 9px', clip: 'polygon(4% 0, 97% 5%, 100% 93%, 0 100%)' },
          { bg: '#7FC8E8', fg: '#6D3FC0', font: "'Lora', serif", weight: 700, size: '27px', rot: '3deg', pad: '8px 14px', clip: 'polygon(0 7%, 100% 0, 95% 100%, 5% 93%)' },
          { bg: '#F2A71B', fg: '#2A3C24', font: "'Young Serif', serif", weight: 400, size: '30px', rot: '-2deg', pad: '7px 13px 8px', clip: 'polygon(6% 3%, 100% 0, 97% 96%, 0 100%)' },
          { bg: '#F6C1CF', fg: '#C2266B', font: "'Abril Fatface', serif", weight: 400, size: '28px', rot: '5deg', pad: '8px 13px', clip: 'polygon(0 0, 94% 6%, 100% 100%, 3% 92%)' }
        ];
        return { ch, ...looks[(i + Number(ch)) % looks.length] };
      }),
      garden: garden.map((g, i) => {
        const mark = this.marker(i);
        const base = { ...g, ...mark, wPct: this.r1(g.w / 7.68) };
        if (g.kind === 'strand') {
          const p = this.strandPaths(g.beads);
          return { ...base, isStrand: true, isFlower: false, sd: p.sd, thread: p.thread, label: 'a strung bead design of ' + g.beads.length + ' beads' + (g.stemOn ? ' on a beaded stem' : '') + ', made by ' + g.maker + ', marked with a ' + mark.markerName };
        }
        return { ...base, isStrand: false, isFlower: true, sd: {}, thread: '', vb: '0 0 1 1', ...this.flowerPaths(g), label: this.describe(g) + ', made by ' + g.maker + ', marked with a ' + mark.markerName };
      }),
      hasMakers: garden.length > 0,
      noMakers: garden.length === 0,
      makers: garden.map((g, i) => ({ n: i + 1, ...this.marker(i), name: g.maker, url: g.site, hasUrl: !!g.site, noUrl: !g.site })),
      toggleCtrl: () => this.setState({ ctrlOpen: !ctrlOpen }),
      toggleOn: () => this.setState({ embossOn: !embossOn }),
      changeSize: (e) => this.setState({ size: Number(e.target.value) }),
      addOne: (e) => {
        const root = e.currentTarget.closest('[data-root]');
        this.strokeId += 1;
        const startX = Math.round(Math.random() * root.offsetWidth);
        const startY = Math.round(Math.random() * root.offsetHeight);
        if (shape === 'Freestyle') {
          const swirl = [];
          for (let t = 0; t <= 36; t++) {
            const a = t * 0.45;
            swirl.push([Math.round(startX + t * 2.2 * Math.cos(a)), Math.round(startY + t * 2.2 * Math.sin(a)), size, shape, this.strokeId]);
          }
          this.setState({ stamps: [...stamps, ...swirl].slice(-1200) });
          return;
        }
        this.addStamp(startX, startY);
      },
      undo: () => {
        const lastStroke = stamps.length ? stamps[stamps.length - 1][4] : null;
        this.setState({ stamps: stamps.filter((st) => st[4] !== lastStroke) });
      },
      clearAll: () => this.setState({ stamps: [] }),
      startPress: (e) => {
        const tool = mode !== 'string' && embossOn ? 'emboss' : null;
        if (!tool || e.target.closest('button, a, p, h1, h2, h3, input, label, .panel, .ctrl, .garden')) return;
        this.tool = tool;
        this.pressing = true;
        this.strokeId += 1;
        this.addFromEvent(e);
      },
      movePress: (e) => {
        if (!this.pressing) return;
        if (window.getSelection) window.getSelection().removeAllRanges();
        this.addFromEvent(e);
      },
      endPress: () => { this.pressing = false; },
      beads: names.map((name, i) => {
        const isStrung = strung.includes(name);
        const p = this.flowerSpot(i, isStrung);
        return {
          name, selected: isStrung,
          aria: isStrung ? name.toLowerCase() + ', strung on the flower' : 'a loose bead, ' + (i + 1) + ' of 7. string it',
          x: p.x, y: p.y, rot: p.rot,
          w: this.r1(sizes[i] / 10 * 1.8),
          fill: craftColors[i],
          ring: 'none',
          pick: () => { if (!isStrung) this.setState({ strung: [...strung, name] }); }
        };
      })
    };
  }
}

// load the shared layout (layout.html), then draw the page
fetch('layout.html').then((res) => res.text()).then((html) => {
  const tpl = document.createElement('template');
  tpl.innerHTML = html;
  mountTemplate(Component, tpl, document.getElementById('app'));
});
