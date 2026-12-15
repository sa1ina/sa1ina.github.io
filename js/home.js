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
  // ---- glass seed beads. small beads are nearly round and a little uneven, like real czech beads ----
  ell(x, y, a, b, deg) {
    const f = (v) => +v.toFixed(2);
    const rad = (deg * Math.PI) / 180, ax = Math.cos(rad) * a, ay = Math.sin(rad) * a;
    return 'M' + f(x - ax) + ' ' + f(y - ay) + 'A' + f(a) + ' ' + f(b) + ' ' + f(deg) + ' 1 0 ' + f(x + ax) + ' ' + f(y + ay) + 'A' + f(a) + ' ' + f(b) + ' ' + f(deg) + ' 1 0 ' + f(x - ax) + ' ' + f(y - ay) + 'Z';
  }
  // every bead is the same perfect circle
  beadPath(x, y, r) { return this.ell(x, y, r, r, 0); }
  // the light on the glass, worked out from a path of beads: shadow, darker rim, glow where light passes through, bright highlight.
  // rot: if the beads sit inside a rotated group, so the light still comes from the top left.
  gloss(d, rot = 0) {
    const key = rot + '|' + d;
    this.glossCache = this.glossCache || new Map();
    if (this.glossCache.has(key)) return this.glossCache.get(key);
    const rad = (-rot * Math.PI) / 180, c = Math.cos(rad), s = Math.sin(rad);
    const out = { sh: '', r1: '', r2: '', gw: '', hi: '', ho: '' };
    for (const m of (d || '').matchAll(/M(-?[\d.]+) (-?[\d.]+)A([\d.]+) ([\d.]+) (-?[\d.]+) 1 0 (-?[\d.]+) (-?[\d.]+)/g)) {
      const x = (+m[1] + +m[6]) / 2, y = (+m[2] + +m[7]) / 2, a = +m[3], b = +m[4], deg = +m[5], k = Math.min(a, b);
      const at = (dx, dy) => [x + (dx * c - dy * s) * k, y + (dx * s + dy * c) * k];
      const body = this.ell(x, y, a, b, deg);
      let p = at(0.12, 0.18); out.sh += this.ell(p[0], p[1], a * 1.03, b * 1.03, deg);
      p = at(-0.08, -0.11); out.r1 += body + this.ell(p[0], p[1], a * 0.84, b * 0.84, deg);
      p = at(-0.16, -0.22); out.r2 += body + this.ell(p[0], p[1], a * 0.6, b * 0.6, deg);
      // the highlight is a streak along the bead's long side, curving light the way a glass doughnut does
      const round = k / Math.max(a, b) > 0.85, long = Math.max(a, b), along = round ? -40 - rot : a > b ? deg : deg + 90;
      p = at(0.3, 0.36); out.gw += this.ell(p[0], p[1], round ? k * 0.32 : long * 0.4, k * 0.2, round ? 45 - rot : along);
      p = at(-0.3, -0.34); out.hi += this.ell(p[0], p[1], round ? k * 0.26 : long * 0.34, round ? k * 0.15 : k * 0.13, along);
      // where the thread goes in: a small dark dimple at each end of the hole
      if (b > a) {
        const rad2 = (deg * Math.PI) / 180, hx = Math.cos(rad2) * a * 0.9, hy = Math.sin(rad2) * a * 0.9;
        out.ho += this.ell(x - hx, y - hy, a * 0.1, b * 0.3, deg) + this.ell(x + hx, y + hy, a * 0.1, b * 0.3, deg);
      }
    }
    this.glossCache.set(key, out);
    return out;
  }
  // the embossed background: rows of salina's hibiscus, each turned a different way
  buildPattern() {
    let d = '';
    for (let row = 0; row < 6; row++) {
      for (let col = 0; col < 6; col++) {
        const fl = this.tracedHibiscus(70 + col * 270 - (row % 2 ? 135 : 0), 110 + row * 250, 0.17, (row * 97 + col * 143 + row * col * 41 + 20) % 360, 4);
        fl.edges.forEach((e) => { d += this.threadOf(e); });
        fl.lines.forEach((e) => { d += this.threadOf(e.slice(0, -2)); });
        // a center: two rings of dots
        d += this.circlePath(fl.cx, fl.cy, 12) + this.circlePath(fl.cx, fl.cy, 5);
      }
    }
    return d;
  }
  palette() {
    return [['berry', '#C2266B'], ['coral', '#E8553D'], ['marigold', '#F2A71B'], ['rose', '#EC6A9C'], ['teal', '#0F9D8F'], ['peacock blue', '#1F6FB2'], ['violet', '#6D3FC0'], ['lavender', '#B8A1E3'], ['sky', '#7FC8E8'], ['blush', '#F6C1CF'], ['pearl', '#FBF7EA'], ['forest', '#2F5D3A']];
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
      const nx = pts[Math.min(k + 1, steps)], px = pts[Math.max(k - 1, 0)];
      const ang = (Math.atan2(nx[1] - px[1], nx[0] - px[0]) * 180) / Math.PI;
      if (clear && Math.hypot(x - cx, y - cy) < clear) continue; // keep the middle of the flower uncrowded
      if (this.fits(x, y, r, placed)) d += this.beadPath(x, y, r, ang);
    }
    return d;
  }
  // ---- helpers for lines of beads that follow a curve ----
  smooth(pts, per = 18) {
    const out = [], g = (i) => pts[Math.max(0, Math.min(pts.length - 1, i))];
    for (let i = 0; i < pts.length - 1; i++) {
      const [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)];
      for (let k = 0; k < per; k++) {
        const t = k / per, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map((n) => 0.5 * (2 * b[n] + (c[n] - a[n]) * t + (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * t2 + (3 * b[n] - a[n] - 3 * c[n] + d[n]) * t3)));
      }
    }
    out.push(pts[pts.length - 1]);
    return out;
  }
  lens(poly) {
    const l = [0];
    for (let i = 1; i < poly.length; i++) l.push(l[i - 1] + Math.hypot(poly[i][0] - poly[i - 1][0], poly[i][1] - poly[i - 1][1]));
    return l;
  }
  // gives a petal edge its soft ruffle
  ruffle(poly, amp, wave) {
    const l = this.lens(poly), L = l[l.length - 1];
    return poly.map((p, i) => {
      const a = poly[Math.max(0, i - 1)], b = poly[Math.min(poly.length - 1, i + 1)];
      const tx = b[0] - a[0], ty = b[1] - a[1], h = Math.hypot(tx, ty) || 1;
      const off = amp * Math.sin((l[i] / wave) * Math.PI * 2) * Math.min(1, Math.sin((l[i] / L) * Math.PI) * 3);
      return [p[0] - (ty / h) * off, p[1] + (tx / h) * off];
    });
  }
  threadOf(poly) { return poly.map((p, i) => (i ? 'L' : 'M') + this.r1(p[0]) + ' ' + this.r1(p[1])).join(''); }
  at(poly, l, s) {
    let i = 1;
    while (i < l.length - 1 && l[i] < s) i++;
    const f = (s - l[i - 1]) / ((l[i] - l[i - 1]) || 1), a = poly[i - 1], b = poly[i];
    return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
  }
  // beads along a line, one after another with only a hair between them. skips any spot where a bead would touch another.
  walk(poly, r, placed, put, keep = () => true) {
    const l = this.lens(poly), L = l[l.length - 1];
    for (let s = r; s < L;) {
      const p = this.at(poly, l, s), x = this.r1(p[0]), y = this.r1(p[1]);
      if (keep(x, y) && this.fits(x, y, r, placed)) { put(x, y, r); s += r * 2 * 1.16; } else s += r * 0.3;
    }
  }
  inside(x, y, poly) {
    let c = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const a = poly[i], b = poly[j];
      if ((a[1] > y) !== (b[1] > y) && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  // a saw-edged leaf lying flat, from B out to the tip
  leafLines(B, tipX, w, tooth) {
    const dx = tipX - B[0], side = (sg) => {
      const out = [];
      for (let i = 0; i <= 60; i++) {
        const t = i / 60, saw = tooth * ((i % 6) / 6 - 0.5) * Math.min(1, t * 5);
        out.push([B[0] + dx * t, B[1] + (w * Math.pow(Math.sin(Math.PI * Math.pow(t, 0.75)), 0.9) + saw) * sg]);
      }
      return out;
    };
    return { edge: side(1).concat(side(-1).reverse()), rib: [B, [tipX, B[1]]] };
  }
  // the outline of a hibiscus with n ruffled petals: one edge per petal, and the point each one starts from
  hibiscus(cx, cy, n, k) {
    const step = (Math.PI * 2) / n, edges = [], notches = [];
    const R = [205, 305, 352, 368, 352, 305, 205], F = [0, 0.14, 0.32, 0.5, 0.68, 0.86, 1];
    for (let i = 0; i < n; i++) {
      const a0 = -Math.PI / 2 - step / 2 + i * step;
      const pts = R.map((r, q) => [cx + r * k * Math.cos(a0 + F[q] * step), cy + r * k * Math.sin(a0 + F[q] * step)]);
      edges.push(this.ruffle(this.smooth(pts), 6 * k, 62 * k));
      notches.push(pts[0]);
    }
    const lines = notches.map((p) => this.smooth([p, [p[0] * 0.55 + cx * 0.45 + 6 * k, p[1] * 0.55 + cy * 0.45 - 6 * k], [cx, cy]]));
    return { edges, lines, outline: edges.flat() };
  }
  // short rays around the center bead, in 3 lengths
  rays(cx, cy, count, from, lens, r, placed, put, threads = () => {}) {
    for (let i = 0; i < count; i++) {
      const a = -Math.PI / 2 + ((i + 0.5) * Math.PI * 2) / count, end = lens[i % 3];
      const ray = [[cx + from * Math.cos(a), cy + from * Math.sin(a)], [cx + end * Math.cos(a), cy + end * Math.sin(a)]];
      threads(ray);
      this.walk(ray, r, placed, put);
    }
  }
  stemBeads(cx, yTop, len, placed = [], keep = () => true) {
    let d = '';
    const put = (x, y, r) => { d += this.beadPath(x, y, r); };
    const st = [];
    for (let y = yTop + 4; y <= yTop + len; y += 3) st.push([cx + Math.sin(y * 0.05) * 2, y]);
    this.walk(st, 2.5, placed, put, keep);
    const s1 = st[Math.floor(st.length * 0.5)], s2 = st[Math.floor(st.length * 0.72)];
    [[s1, s1[0] + 32], [s2, s2[0] - 32]].forEach(([b, tip]) => {
      const lf = this.leafLines(b, tip, 7.5, 1.6);
      this.walk(lf.edge, 1.9, placed, put, keep);
      this.walk(lf.rib, 1.4, placed, put, keep);
    });
    return d;
  }
  // salina's own hibiscus, traced from their drawing: 5 overlapping petals, without the stamen or leaves.
  // k is its size, deg how far it is turned, per how smooth its lines are.
  tracedHibiscus(cx, cy, k, deg, per = 18) {
    const rad = (deg * Math.PI) / 180, put = (p) => {
      const x = (p[0] - 700) * k, y = (p[1] - 985) * k;
      return [cx + x * Math.cos(rad) - y * Math.sin(rad), cy + x * Math.sin(rad) + y * Math.cos(rad)];
    };
    const n1 = [430, 895], n2 = [672, 740], n3 = [950, 880], n4 = [835, 1185], n5 = [535, 1190];
    const edges = [
      [n1, [412, 800], [435, 695], [495, 652], [570, 660], [640, 695], n2],
      [n2, [735, 672], [820, 630], [890, 640], [935, 700], [972, 775], [962, 840], n3],
      [n3, [1005, 905], [1050, 975], [1060, 1060], [1030, 1150], [960, 1192], [880, 1188], n4],
      [n4, [830, 1250], [770, 1310], [690, 1335], [620, 1320], [570, 1270], n5],
      [n5, [460, 1180], [370, 1140], [310, 1090], [305, 1020], [345, 965], n1]
    ].map((pts) => this.smooth(pts.map(put), per));
    const lines = [[n2, [688, 830]], [n3, [850, 930]], [n4, [790, 1085]], [n5, [620, 1095]], [n1, [565, 955]]].map(([a, b]) => this.smooth([a, b, [700, 985]].map(put), per));
    return { edges, lines, cx, cy };
  }
  // the stamen from the drawing: a curved stalk out to the upper right, with little dots at its end. it turns with the flower.
  stamen(cx, cy, k, deg, per = 18) {
    const rad = (deg * Math.PI) / 180, put = (p) => {
      const x = (p[0] - 700) * k, y = (p[1] - 985) * k;
      return [cx + x * Math.cos(rad) - y * Math.sin(rad), cy + x * Math.sin(rad) + y * Math.cos(rad)];
    };
    const stalk = this.smooth([[700, 985], [790, 940], [890, 890], [985, 850], [1060, 826]].map(put), per);
    const dir = Math.atan2(815 - 826, 1092 - 1060);
    const dots = [[0, 0], [-24, 13], [-24, -13], [-46, 14], [-46, -14]].map(([b, s]) => put([1092 + b * Math.cos(dir) - s * Math.sin(dir), 815 + b * Math.sin(dir) + s * Math.cos(dir)]));
    return { stalk, dots };
  }
  // a mini flower: the traced hibiscus in beads, with its stamen, worked out at its own angle so the light on the glass still comes from the top left
  miniHibiscus(deg) {
    this.miniCache = this.miniCache || {};
    if (this.miniCache[deg]) return this.miniCache[deg];
    const cx = 60, cy = 60, placed = [{ x: cx, y: cy, r: 6 }];
    let centerD = this.ell(cx, cy, 6, 6, 0), petalD = '';
    const putC = (x, y, r) => { centerD += this.beadPath(x, y, r); };
    // the stamen goes first so its line of beads stays whole
    const st = this.stamen(cx, cy, 0.135, deg);
    st.dots.forEach(([x, y]) => { if (this.fits(this.r1(x), this.r1(y), 1.6, placed)) putC(this.r1(x), this.r1(y), 1.6); });
    this.walk(st.stalk, 1.1, placed, putC, (x, y) => Math.hypot(x - cx, y - cy) > 8);
    this.rays(cx, cy, 14, 7.5, [15, 13, 11.5], 1.3, placed, (x, y, r) => { centerD += this.beadPath(x, y, r); });
    const putPetal = (x, y, r) => { petalD += this.beadPath(x, y, r); };
    const fl = this.tracedHibiscus(cx, cy, 0.135, deg);
    fl.edges.forEach((e) => this.walk(this.ruffle(e, 0.7, 8), 2.1, placed, putPetal));
    fl.lines.forEach((d) => this.walk(d, 2.1, placed, putPetal, (x, y) => Math.hypot(x - cx, y - cy) > 16));
    return (this.miniCache[deg] = { petalD, centerD, gl: this.gloss(petalD + centerD) });
  }
  // the small hibiscus: mini flowers, create panel and garden. the same flower always comes out the same, so it is only worked out once.
  flowerPaths(f) {
    const stem = f.stemOn !== false, key = [f.count, !!f.innerOn, stem].join();
    this.flowerCache = this.flowerCache || {};
    if (this.flowerCache[key]) return this.flowerCache[key];
    const cx = 60, cy = 58, n = f.count, k = 0.14, placed = [{ x: cx, y: cy, r: 7 }], R = 2.2;
    let centerD = this.ell(cx, cy, 7, 7, 0), petalD = '', innerD = '';
    this.rays(cx, cy, 14, 8.5, [17, 14.5, 12.5], 1.3, placed, (x, y, r) => { centerD += this.beadPath(x, y, r); });
    const putPetal = (x, y, r) => { petalD += this.beadPath(x, y, r); };
    const fl = this.hibiscus(cx, cy, n, k);
    fl.edges.forEach((e) => this.walk(e, R, placed, putPetal));
    fl.lines.forEach((d) => this.walk(d, R, placed, putPetal, (x, y) => Math.hypot(x - cx, y - cy) > 18));
    if (f.innerOn) {
      for (let i = 0; i < n; i++) innerD += this.beadLoop(cx, cy, -Math.PI / 2 + (i / n) * Math.PI * 2, 32, 22, 9, 10, 1.6, 0, placed);
    }
    const stemD = stem ? this.stemBeads(60, 96, 98, placed, (x, y) => !this.inside(x, y, fl.outline)) : '';
    return (this.flowerCache[key] = { petalD, innerD, centerD, stemD, gl: this.gloss(petalD + innerD + centerD + stemD), fvb: stem ? '0 0 120 200' : '0 0 120 120' });
  }
  strandPaths(beads) {
    const hexes = this.palette().map((c) => c[1]);
    const sd = {};
    hexes.forEach((h, i) => { sd['c' + i] = ''; });
    let thread = '', all = '';
    beads.forEach((st, i) => {
      const idx = hexes.indexOf(st[3]);
      const prev = beads[i - 1], next = beads[i + 1];
      const a = prev && prev[4] === st[4] ? prev : st, b = next && next[4] === st[4] ? next : st;
      const bd = this.beadPath(st[0], st[1], st[2], (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI);
      if (idx >= 0) { sd['c' + idx] += bd; all += bd; }
      thread += (prev && prev[4] === st[4] ? 'L' : 'M') + st[0] + ' ' + st[1];
    });
    return { sd, thread, all };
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
    const fills = [['berry', '#C2266B'], ['peacock blue', '#1F6FB2'], ['coral', '#E8553D'], ['violet', '#6D3FC0'], ['teal', '#0F9D8F'], ['forest', '#2F5D3A'], ['moss', '#698F3F']];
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
    // pieces planted before the dark green changed were saved with the old color
    const hex = (h) => (h === '#2A3C24' ? '#2F5D3A' : h);
    const p = row.piece || {};
    const x = Number(row.x), y = Number(row.y);
    if (!num(x, 0, 100) || !num(y, 0, 100)) return null;
    const maker = String(row.maker || '').trim().slice(0, 40);
    if (!maker) return null;
    const site = row.site ? this.cleanUrl(String(row.site)) || '' : '';
    const stemOn = p.stemOn === true;
    const base = { x, y, maker, site, id: row.id };
    if (row.kind === 'flower') {
      if (![p.petal, p.inner, p.center].every((h) => hexes.includes(hex(h)))) return null;
      if (!Number.isInteger(p.count) || p.count < 5 || p.count > 8) return null;
      return { ...base, kind: 'flower', petal: hex(p.petal), inner: hex(p.inner), center: hex(p.center), count: p.count, innerOn: p.innerOn === true, stemOn, w: stemOn ? 110 : 96 };
    }
    if (row.kind === 'strand') {
      if (!Array.isArray(p.beads) || !p.beads.length || p.beads.length > this.maxBeads) return null;
      const beads = [];
      for (const b of p.beads) {
        if (!Array.isArray(b) || !num(b[0], -5000, 5000) || !num(b[1], -5000, 5000) || ![4, 6, 8].includes(b[2]) || !hexes.includes(hex(b[3])) || !num(b[4], 0, 1e9)) return null;
        beads.push([b[0], b[1], b[2], hex(b[3]), b[4]]);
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
  beadShape = 'round';
  // ---- the homepage flower: a hibiscus with 7 ruffled petals, one per craft, drawn in a 1000 wide box; top and H crop off the empty space above and below it ----
  flowerGeo = { cx: 500, cy: 480, n: 7, tip: 368, top: 40, H: 1090 };
  buildFlowerArt(colors) {
    const { cx, cy, n, tip } = this.flowerGeo, step = (Math.PI * 2) / n;
    const seedD = {};
    colors.forEach((c, i) => { seedD['c' + i] = ''; });
    let threadD = '', stemD = '', ringD = '', s = 0;
    const placed = [{ x: cx, y: cy, r: 55 }];
    const putSeed = (x, y, r) => { seedD['c' + ((s * 3 + Math.floor(s / 5)) % colors.length)] += this.beadPath(x, y, r); s++; };
    const putStem = (x, y, r) => { stemD += this.beadPath(x, y, r); };
    // the rays around the center go first, then room for the big bead at each petal tip
    this.rays(cx, cy, 21, 56, [118, 138, 102], 3.6, placed, (x, y, r) => { ringD += this.beadPath(x, y, r); }, (ray) => { threadD += this.threadOf(ray); });
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + i * step;
      placed.push({ x: cx + Math.cos(a) * tip, y: cy + Math.sin(a) * tip, r: 27 });
    }
    const fl = this.hibiscus(cx, cy, n, 1);
    fl.edges.forEach((e) => { threadD += this.threadOf(e); this.walk(e, 7.5, placed, putSeed); });
    fl.lines.forEach((d) => { threadD += this.threadOf(d); this.walk(d, 7.5, placed, putSeed, (x, y) => Math.hypot(x - cx, y - cy) > 140); });
    // the stem and leaves stay behind the flower
    const out = (x, y) => !this.inside(x, y, fl.outline);
    const threadOut = (poly) => {
      let run = [];
      poly.forEach((p) => { if (out(p[0], p[1])) run.push(p); else { if (run.length > 1) threadD += this.threadOf(run); run = []; } });
      if (run.length > 1) threadD += this.threadOf(run);
    };
    const st = [];
    for (let y = cy + 110; y <= 1120; y += 8) st.push([cx + Math.sin(y * 0.012) * 10, y]);
    threadOut(st);
    this.walk(st, 6.5, placed, putStem, out);
    const s1 = st[Math.floor(st.length * 0.62)], s2 = st[Math.floor(st.length * 0.8)];
    [[s1, cx + 215], [s2, cx - 215]].forEach(([b, tipX]) => {
      const lf = this.leafLines(b, tipX, 44, 9);
      threadOut(lf.edge); this.walk(lf.edge, 5.5, placed, putStem, out);
      threadOut(lf.rib); this.walk(lf.rib, 3.8, placed, putStem, out);
    });
    return { threadD, seedD, stemD, ringD, gl: this.gloss(stemD + Object.values(seedD).join('')), ringGl: this.gloss(ringD) };
  }
  // where big bead i sits, in % of the flower box: between the petals when loose, on its petal tip when strung
  flowerSpot(i, isStrung) {
    const { cx, cy, n, tip, top, H } = this.flowerGeo;
    const step = (Math.PI * 2) / n;
    const a = -Math.PI / 2 + i * step;
    let la = a + step / 2, r = 450;
    if (Math.abs(Math.sin(la) - 1) < 0.01) { la = Math.PI / 2 + 0.17; r = 455; }
    if (isStrung) { la = a; r = tip; }
    return { x: this.r1((cx + Math.cos(la) * r) / 10), y: this.r1(((cy + Math.sin(la) * r - top) / H) * 100) };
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
    let sp = { has: false, none: true, sd: {}, gl: {}, thread: '', stemD: '', padH: 200, label: 'bead drawing area. draw in here to string beads' };
    if (strands.length) {
      const g = this.strandGeom(strands, stemOn);
      const k = Math.min(1.5, 100 / Math.max(g.w, g.h));
      sp = { has: true, none: false, sd: page.sd, gl: this.gloss(page.all + g.stemD), thread: page.thread, stemD: g.stemD, padH: stemOn ? Math.min(320, Math.max(200, Math.ceil(g.bottom))) : 200, label: 'preview: a strung bead design of ' + strands.length + ' beads' + (stemOn ? ', on a beaded stem' : '') };
    }
    this.padH = sp.padH; // the drawing box grows downward to fit a stem
    const isSigning = signing && mode !== 'emboss';
    const piece = isSigning ? this.currentPiece() : null;
    let pd = { isFlower: false, isStrand: false, x: 50, y: 80, boxW: 1, sd: {}, gl: {} };
    if (piece) {
      const base = { x: pending.x, y: pending.y, wPct: this.r1(piece.w / 7.68) };
      if (piece.kind === 'strand') {
        const p = this.strandPaths(piece.beads);
        pd = { ...base, isStrand: true, isFlower: false, sd: p.sd, gl: this.gloss(p.all + piece.stemD), thread: p.thread, stemD: piece.stemD, vb: piece.vb };
      } else {
        pd = { ...base, isStrand: false, isFlower: true, sd: {}, ...piece, ...this.flowerPaths(piece), x: pending.x, y: pending.y, wPct: this.r1(piece.w / 7.68) };
      }
    }
    // a mini flower for every strung bead, each linking to that craft on the art page
    // where each mini flower lands. fx: how far across its side of the screen, from the outer edge. fy: how far down the screen.
    // s: size, r: tilt, py: how far it drops out of its row on phones. right-side ones stay above the create button.
    const miniSpots = [
      { fx: 0.62, fy: 0.02, s: 76, deg: 340, py: 0 },
      { fx: 0.25, fy: 0.06, s: 66, deg: 75, py: 12 },
      { fx: 0.12, fy: 0.30, s: 88, deg: 160, py: -2 },
      { fx: 0.88, fy: 0.36, s: 72, deg: 235, py: 10 },
      { fx: 0.85, fy: 0.56, s: 64, deg: 30, py: 8 },
      { fx: 0.15, fy: 0.72, s: 84, deg: 285, py: 0 },
      { fx: 0.30, fy: 0.88, s: 70, deg: 120, py: 12 },
    ];
    const minis = names.map((name, i) => {
      const slug = name.replace(/ /g, '-');
      const m = this.miniHibiscus(miniSpots[i].deg);
      return { i, name, ...miniSpots[i], href: 'art.html#' + slug, gl: m.gl, petalD: m.petalD, centerD: m.centerD, fill: craftColors[i], center: craftColors[i] === '#F2A71B' ? '#C2266B' : '#F2A71B' };
    }).filter((m) => strung.includes(m.name));
    const seg = (selected) => ({ bg: selected ? '#2F5D3A' : 'transparent', fg: selected ? '#F2E8CF' : '#2F5D3A' });
    return {
      patternD: this.patternD || (this.patternD = this.buildPattern()),
      pressD: stamps.map((st, i) => this.stampPath(st, stamps[i - 1])).join(''),
      page, sp, pv, pd,
      art, beadShapeD, beadFacetD,
      minisL: minis.filter((m) => m.i % 2 === 0),
      minisR: minis.filter((m) => m.i % 2 === 1),
      allStrung: strung.length === 7,
      notAllStrung: strung.length !== 7,
      pickGl: this.gloss(this.ell(50, 50, 44, 44, 0)),
      cursor: mode !== 'string' && embossOn ? 'crosshair' : 'auto',
      ctrlOpen, embossOn, size, planted, stemOn,
      embossMode: mode === 'emboss',
      flowerMode: mode === 'flower',
      stringMode: mode === 'string',
      isSigning,
      onHome: !this.onGarden,
      onGarden: this.onGarden,
      homeCurrent: this.onGarden ? 'false' : 'page',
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
      onBg: embossOn ? '#2F5D3A' : 'transparent',
      onFg: embossOn ? '#F2E8CF' : '#2F5D3A',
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
          ring: selected ? '0 0 0 2px #FBF7EA, 0 0 0 4px #2F5D3A' : 'none',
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
      stemBg: stemOn ? '#2F5D3A' : 'transparent',
      stemFg: stemOn ? '#F2E8CF' : '#2F5D3A',
      toggleStem: () => this.setState({ stemOn: !stemOn, planted: false }),
      colorModes: [[false, 'one color'], [true, 'multicolor']].map(([multi, label]) => ({
        label, selected: multi === stringMulti, ...seg(multi === stringMulti),
        pick: () => this.setState({ stringMulti: multi })
      })),
      stringSwatches: this.palette().map(([name, hex]) => {
        const selected = !stringMulti && hex === beadColor;
        return {
          name, hex, selected,
          ring: selected ? '0 0 0 2px #FBF7EA, 0 0 0 4px #2F5D3A' : 'none',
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
          await gardenStore.plant(row);
          note = 'planted!';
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
          { bg: '#B8A1E3', fg: '#2F5D3A', font: "'Abril Fatface', serif", weight: 400, size: '32px', rot: '-4deg', pad: '7px 13px 9px', clip: 'polygon(4% 0, 97% 5%, 100% 93%, 0 100%)' },
          { bg: '#7FC8E8', fg: '#6D3FC0', font: "'Lora', serif", weight: 700, size: '27px', rot: '3deg', pad: '8px 14px', clip: 'polygon(0 7%, 100% 0, 95% 100%, 5% 93%)' },
          { bg: '#F2A71B', fg: '#2F5D3A', font: "'Young Serif', serif", weight: 400, size: '30px', rot: '-2deg', pad: '7px 13px 8px', clip: 'polygon(6% 3%, 100% 0, 97% 96%, 0 100%)' },
          { bg: '#F6C1CF', fg: '#C2266B', font: "'Abril Fatface', serif", weight: 400, size: '28px', rot: '5deg', pad: '8px 13px', clip: 'polygon(0 0, 94% 6%, 100% 100%, 3% 92%)' }
        ];
        return { ch, ...looks[(i + Number(ch)) % looks.length] };
      }),
      garden: garden.map((g, i) => {
        const mark = this.marker(i);
        const markerSide = g.x > 50 ? 'left' : 'right';
        const base = { ...g, ...mark, markerSide, wPct: this.r1(g.w / 7.68) };
        if (g.kind === 'strand') {
          const p = this.strandPaths(g.beads);
          return { ...base, isStrand: true, isFlower: false, sd: p.sd, gl: this.gloss(p.all + (g.stemD || '')), thread: p.thread, label: 'a strung bead design of ' + g.beads.length + ' beads' + (g.stemOn ? ' on a beaded stem' : '') + ', made by ' + g.maker + ', marked with a ' + mark.markerName };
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
        if (!tool || e.target.closest('button, a, p, h1, h2, h3, input, label, .panel, .ctrl, .garden, .menu')) return;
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
          x: p.x, y: p.y, gl: this.gloss(this.ell(50, 50, 44, 44, 0)),
          w: 7,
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
