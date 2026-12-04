// shibui Instagram ad, 1080x1920. Uses engine.js helpers. Timing comes from TIM (voice cues).
// Safe area for Reels UI: keep key content between y 250 and y 1500, x 70 to 940.
FONT.cg = "'Cormorant Garamond', serif";
const B = {
  paper: '#EDE8E0', ink: '#262322', water: '#34495A', sage: '#8FA593', sageD: '#5E7D67', sageL: '#DDE5DC',
  forest: '#1F2D24', cream: '#F1EEE7', glass: '#BFD3D6', city: '#D3D6D3', warm: '#F1E8DA',
};
const SC = {};
let DEFS;
const ORDER = Object.keys(TIM);
const END_HOLD = window.END_HOLD || 2.0;
const IMG = 'brand/img/';
const CX = 540;

// ---------- helpers ----------
function at(name, i, f = 0) { const tm = TIM[name]; return tm.cues[i] + tm.durs[i] * f; }
function endOf(name, i) { const tm = TIM[name]; return tm.cues[i] + tm.durs[i]; }
function bg(root, fill) { return el('rect', { width: W, height: H, fill }, root); }
function zoomTo(e, k, cx, cy) { T(e, cx * (1 - k), cy * (1 - k), k); }
function radial(id, stops) { const l = el('radialGradient', { id, cx: .5, cy: .5, r: .5 }, DEFS); stops.forEach(([o, c, a = 1]) => el('stop', { offset: o, 'stop-color': c, 'stop-opacity': a }, l)); }
function linear(id, stops, x2 = 0, y2 = 1) { const l = el('linearGradient', { id, x1: 0, y1: 0, x2, y2 }, DEFS); stops.forEach(([o, c, a = 1]) => el('stop', { offset: o, 'stop-color': c, 'stop-opacity': a }, l)); }
function clipCircle(r) { const id = uid('cc'); const c = el('clipPath', { id }, DEFS); el('circle', { cx: 0, cy: 0, r }, c); return `url(#${id})`; }
function clipRect(x, y, w, h, rx = 0) { const id = uid('cr'); const c = el('clipPath', { id }, DEFS); const r = el('rect', { x, y, width: w, height: h, rx }, c); return { url: `url(#${id})`, r }; }
function image(p, file, x, y, w, h) { return el('image', { href: IMG + file, x, y, width: w, height: h, preserveAspectRatio: 'xMidYMid slice' }, p); }
function head(p, s, x, y, o = {}) { return text(p, s, x, y, Object.assign({ font: FONT.cg, size: 96, weight: 500, fill: B.ink }, o)); }
function caps(p, s, x, y, o = {}) { return text(p, s, x, y, Object.assign({ font: FONT.sans, size: 28, weight: 500, fill: B.sageD, ls: 7 }, o)); }
// kinetic entrance: rise and fade in, optional exit
function kin(e, t, t0, t1 = 1e9, dy = 46, d = .45) {
  const a = R(t, t0, d, 'out'), b = R(t, t1, .3, 'in');
  O(e, a * (1 - b)); T(e, 0, (1 - a) * dy - b * 30);
}

// the shibui mark: open enso + water (native box -300..300)
function waveD(level, ph, amp = 35) {
  let d = `M-300 ${level + amp * Math.sin((-300 + 90) / 330 * Math.PI + ph)}`;
  for (let x = -290; x <= 300; x += 10) d += ` L${x} ${(level + amp * Math.sin((x + 90) / 330 * Math.PI + ph)).toFixed(1)}`;
  return d + ' L300 320 L-300 320 Z';
}
function ensoMark(p, size, o = {}) {
  const root = g(p), inner = g(root); T(inner, 0, 0, size / 600);
  const ring = el('path', { d: 'M129.3 -246.1 A278 278 0 1 1 -24.2 -276.9', fill: 'none', stroke: o.ink || B.ink, 'stroke-width': 23, 'stroke-linecap': 'round' }, inner);
  const wg = g(inner, { 'clip-path': clipCircle(246) });
  const water = el('path', { d: waveD(50, 0), fill: o.water || B.water }, wg);
  return { root, ring, water, set(level = 50, ph = 0, amp = 35) { water.setAttribute('d', waveD(level, ph, amp)); } };
}
function wordmark(p, x, y, size, o = {}) { return text(p, 'shibui', x, y, { font: FONT.cg, size, weight: o.weight || 400, ls: size * .3, fill: o.fill || B.ink, anchor: o.anchor || 'middle' }); }
function particles(p, n, seed, col = '#FFFFFF', rmax = 4) {
  const grp = g(p); const rr = rng(seed);
  const ps = Array.from({ length: n }, () => ({ e: el('circle', { r: 1 + rr() * rmax, fill: col }, grp), x: rr(), y: rr(), sp: .25 + rr() * .5, ph: rr() * 6.28, o: .3 + rr() * .6, wob: 20 + rr() * 60 }));
  return { grp, ps };
}
function cup(p) {
  const root = g(p);
  const cid = uid('cup'); const cl = el('clipPath', { id: cid }, DEFS);
  el('path', { d: 'M-80 -190 L80 -190 L66 0 L-66 0 Z' }, cl);
  el('ellipse', { cx: 0, cy: 6, rx: 90, ry: 12, fill: B.ink, opacity: .08 }, root);
  el('path', { d: 'M-80 -190 L80 -190 L66 0 L-66 0 Z', fill: '#FFFFFF', opacity: .35 }, root);
  const liq = el('rect', { x: -90, y: 0, width: 180, height: 0, fill: B.glass, opacity: .85, 'clip-path': `url(#${cid})` }, root);
  el('path', { d: 'M-80 -190 L80 -190 L66 0 L-66 0 Z', fill: 'none', stroke: '#9DB0A6', 'stroke-width': 4, 'stroke-linejoin': 'round' }, root);
  [-150, -115, -80].forEach(y => el('line', { x1: 40, y1: y, x2: 58, y2: y, stroke: '#9DB0A6', 'stroke-width': 3 }, root));
  el('path', { d: 'M-62 -176 L-54 -20', stroke: '#fff', 'stroke-width': 8, opacity: .55, 'stroke-linecap': 'round' }, root);
  return { root, level(k) { const top = -180 * k; liq.setAttribute('y', top.toFixed(1)); liq.setAttribute('height', (-top).toFixed(1)); } };
}
function bottle(p) {
  const root = g(p);
  linear('gBottle', [[0, '#F7F6F1'], [.55, '#DCE4DA'], [1, '#9FB3A0']]);
  el('ellipse', { cx: 0, cy: 6, rx: 110, ry: 14, fill: B.ink, opacity: .09 }, root);
  el('rect', { x: -95, y: -330, width: 190, height: 330, rx: 18, fill: 'url(#gBottle)' }, root);
  el('rect', { x: -95, y: -330, width: 190, height: 44, rx: 18, fill: '#9FB3A0' }, root);
  el('rect', { x: -95, y: -34, width: 190, height: 34, rx: 14, fill: '#94AA96', opacity: .9 }, root);
  el('rect', { x: -52, y: -430, width: 104, height: 104, rx: 10, fill: '#FAFAF7' }, root);
  el('rect', { x: -26, y: -478, width: 52, height: 50, rx: 6, fill: '#FAFAF7' }, root);
  el('path', { d: 'M20 -472 L74 -472 Q 84 -472 84 -462 L84 -456 L20 -456 Z', fill: '#FAFAF7' }, root);
  el('rect', { x: -62, y: -440, width: 124, height: 14, rx: 6, fill: '#E9E8E2' }, root);
  const m = ensoMark(root, 54); T(m.root, 0, -205);
  wordmark(root, 0, -135, 30);
  text(root, 'DAILY THROAT RINSE', 0, -108, { font: FONT.cg, size: 12, ls: 2.6, fill: '#4c5a50', weight: 500 });
  el('rect', { x: -86, y: -318, width: 16, height: 290, rx: 8, fill: '#fff', opacity: .35 }, root);
  return { root };
}
// a calm side profile (facing right), line art. Local origin = crown of the head.
const PROFILE_FRONT = 'M0 0 C 70 -6 124 30 134 96 C 138 122 146 140 170 176 C 176 186 168 192 150 194 C 160 206 158 214 150 220 C 160 232 156 246 144 252 C 150 272 138 292 112 300 C 92 306 84 332 86 380 L 90 500';
const PROFILE_BACK = 'M0 0 C -96 8 -138 104 -126 206 C -118 266 -88 302 -64 334 C -56 380 -52 440 -50 500';
function profile(p, o = {}) {
  const root = g(p);
  const fill = el('path', { d: PROFILE_FRONT + ' L -50 500 C -52 440 -56 380 -64 334 C -88 302 -118 266 -126 206 C -138 104 -96 8 0 0 Z', fill: o.fill || 'none', opacity: o.fillO || 0 }, root);
  const back = el('path', { d: PROFILE_BACK, fill: 'none', stroke: o.ink || B.ink, 'stroke-width': o.w || 4, 'stroke-linecap': 'round' }, root);
  const front = el('path', { d: PROFILE_FRONT, fill: 'none', stroke: o.ink || B.ink, 'stroke-width': o.w || 4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, root);
  const throat = el('path', { d: 'M78 262 C 56 300 40 360 28 500', fill: 'none', stroke: o.throat || B.sage, 'stroke-width': 16, 'stroke-linecap': 'round', opacity: 0 }, root);
  return { root, front, back, throat, fill };
}

// ================= HOOK =================
SC.hook = {
  build(root) {
    const s = this;
    radial('gHookBg', [[0, '#F4F0E9'], [1, '#E4DED2']]);
    el('rect', { width: W, height: H, fill: 'url(#gHookBg)' }, root);
    s.drops = [0, 1, 2].map(() => { const d = g(root); el('path', { d: 'M0 -26 C 10 -8 14 4 0 16 C -14 4 -10 -8 0 -26 Z', fill: '#A9C6CC' }, d); return d; });
    s.rip = [0, 1, 2].map(() => el('ellipse', { cx: CX, cy: 1060, rx: 10, ry: 3, fill: 'none', stroke: '#A9C6CC', 'stroke-width': 3 }, root));
    s.lines = ['You wash your hands.', 'Your face.', 'Your hair.'].map(w => head(root, w, CX, 960, { size: 100 }));
    s.dark = el('rect', { width: W, height: H, fill: B.forest, opacity: 0 }, root);
    s.prof = profile(root, { ink: '#E9E4D8', w: 4, throat: '#9FC0A8' }); T(s.prof.root, 470, 560, 1.25);
    s.glow = el('circle', { cx: 470 + 50 * 1.25, cy: 560 + 380 * 1.25, r: 160, fill: 'url(#gThroatGlow)', opacity: 0 }, root);
    radial('gThroatGlow', [[0, '#A9CDB3', .7], [1, '#A9CDB3', 0]]);
    s.q = head(root, 'But your throat?', CX, 1420, { size: 104, italic: true, fill: '#F1EEE7', weight: 400 });
  },
  draw(t) {
    const s = this, n = 'hook';
    const ends = [at(n, 1) - .12, at(n, 2) - .12, at(n, 3) - .2];
    s.lines.forEach((l, i) => kin(l, t, at(n, i) - .12, ends[i], 50, .35));
    // one drop per line, landing on the text and rippling
    s.drops.forEach((d, i) => {
      const t0 = at(n, i) - .3, p = clamp((t - t0) / .4);
      T(d, CX + (i - 1) * 140, lerp(560, 900, EZ.in(p))); O(d, p > 0 && p < 1 ? 1 : 0);
      const rp = clamp((t - t0 - .4) / .9);
      s.rip[i].setAttribute('cx', CX + (i - 1) * 140); s.rip[i].setAttribute('cy', 905);
      s.rip[i].setAttribute('rx', (10 + rp * 120).toFixed(1)); s.rip[i].setAttribute('ry', (3 + rp * 16).toFixed(1));
      O(s.rip[i], rp > 0 && rp < 1 ? (1 - rp) * .9 : 0);
    });
    // the turn: dark, a profile draws on, the throat glows
    const dk = R(t, at(n, 3) - .25, .35, 'out');
    O(s.dark, dk);
    const pr = R(t, at(n, 3) - .15, 1.1, 'io');
    O(s.prof.root, dk); strokeReveal(s.prof.front, pr); strokeReveal(s.prof.back, pr);
    const th = R(t, at(n, 3, .55), .6, 'out');
    O(s.prof.throat, th * (.75 + .25 * Math.sin(t * 6))); O(s.glow, th);
    kin(s.q, t, at(n, 3) - .05, 1e9, 40, .4);
  }
};

// ================= AIR =================
SC.air = {
  fadeIn: B.forest,
  build(root) {
    const s = this;
    linear('gAir', [[0, '#E3E5E1'], [1, '#C9CEC9']]);
    bg(root, 'url(#gAir)');
    s.cam = g(root);
    s.prof = profile(s.cam, { ink: B.ink, w: 3.5, fill: '#F4F2EC', fillO: .9, throat: B.sage }); T(s.prof.root, 300, 700, 1.7);
    s.haze = el('circle', { cx: 300 + 40 * 1.7, cy: 700 + 380 * 1.7, r: 190, fill: 'url(#gHaze)', opacity: 0 }, s.cam);
    radial('gHaze', [[0, '#8E9692', .65], [1, '#8E9692', 0]]);
    s.mouth = [300 + 165 * 1.7, 700 + 230 * 1.7];
    s.pt = particles(s.cam, 260, 9, '#59625F', 5.5);
    s.l0 = [head(root, 'Every day, it breathes', CX, 360, { size: 74 }), head(root, 'the city in.', CX, 450, { size: 74, italic: true, fill: B.sageD })];
    s.chips = [['Dust', 820], ['Dry air', 980], ['Crowded trains', 1140], ['Long flights', 1300]].map(([w, y]) => {
      const grp = g(root); const tw = w.length * 22 + 80;
      el('rect', { x: 900 - tw, y: y - 40, width: tw, height: 72, rx: 36, fill: '#FBF8F2', opacity: .92 }, grp);
      text(grp, w, 900 - tw / 2, y + 8, { font: FONT.sans, size: 34, weight: 400, fill: B.ink });
      return grp;
    });
  },
  draw(t) {
    const s = this, n = 'air', D = s.dur;
    zoomTo(s.cam, lerp(1, 1.08, clamp(t / D)), 520, 1000);
    s.l0.forEach((l, i) => kin(l, t, at(n, 0) - .1 + i * .25, 1e9, 40, .45));
    const dens = .25 + .75 * R(t, at(n, 1) - .3, 3);
    const [mx, my] = s.mouth;
    s.pt.ps.forEach((q, i) => {
      const ph = ((t * q.sp + q.x) % 1);
      const x0 = 1150, y0 = 500 + q.y * 1100;
      const x = lerp(x0, mx, EZ.in(ph)) + Math.sin(t * 2 + q.ph) * q.wob * (1 - ph);
      const y = lerp(y0, my, EZ.io(ph)) + Math.cos(t * 1.7 + q.ph) * q.wob * .6 * (1 - ph);
      q.e.setAttribute('cx', x.toFixed(1)); q.e.setAttribute('cy', y.toFixed(1));
      O(q.e, (i / s.pt.ps.length < dens ? 1 : 0) * q.o * Math.min(1, ph * 4) * (1 - Math.max(0, ph - .9) * 10));
    });
    O(s.haze, R(t, at(n, 1), 3.5) * .9);
    O(s.prof.throat, .5 * R(t, .2, .6));
    [.0, .2, .43, .72].forEach((f, i) => { const a = R(t, at(n, 1, f) - .08, .35, 'back'); O(s.chips[i], R(t, at(n, 1, f) - .08, .2)); T(s.chips[i], (1 - a) * 60, 0); });
  }
};

// ================= JAPAN =================
SC.japan = {
  build(root) {
    const s = this;
    bg(root, B.warm);
    s.k = caps(root, 'IN JAPAN', CX, 330);
    s.l = [head(root, 'you gargle every time', CX, 440, { size: 76 }), head(root, 'you come home.', CX, 530, { size: 76, italic: true, fill: B.sageD })];
    s.door = g(root);
    const x0 = 290, y0 = 700, w = 500, h = 760;
    s.inside = g(s.door);
    radial('gInside', [[0, '#FFF8EA'], [1, '#EBDDC3']]);
    el('rect', { x: x0, y: y0, width: w, height: h, fill: 'url(#gInside)' }, s.inside);
    s.mk = ensoMark(s.inside, 200); T(s.mk.root, CX, 1060);
    s.rip = [0, 1, 2].map(() => el('circle', { cx: CX, cy: 1060, r: 10, fill: 'none', stroke: B.sage, 'stroke-width': 3 }, s.inside));
    const panel = (px) => { const p = g(s.door); el('rect', { x: 0, y: 0, width: w / 2, height: h, fill: '#F8F2E6' }, p);
      for (let i = 1; i < 3; i++) el('line', { x1: i * w / 6, y1: 0, x2: i * w / 6, y2: h, stroke: '#A88E6A', 'stroke-width': 4 }, p);
      for (let i = 1; i < 8; i++) el('line', { x1: 0, y1: i * h / 8, x2: w / 2, y2: i * h / 8, stroke: '#A88E6A', 'stroke-width': 4 }, p);
      el('rect', { x: 0, y: 0, width: w / 2, height: h, fill: 'none', stroke: '#7A5A3C', 'stroke-width': 10 }, p); return p; };
    s.pl = panel(); s.pr = panel();
    el('rect', { x: x0 - 16, y: y0 - 16, width: w + 32, height: h + 32, fill: 'none', stroke: '#7A5A3C', 'stroke-width': 16 }, s.door);
    s.ugai = text(root, 'うがい  ·  ugai', CX, 1560, { font: FONT.thin, size: 40, fill: '#6b6660', ls: 3 });
    s.x0 = x0; s.y0 = y0; s.w = w;
  },
  draw(t) {
    const s = this, n = 'japan';
    O(s.k, R(t, .05, .4)); s.l.forEach((l, i) => kin(l, t, .12 + i * .25, 1e9, 40, .45));
    const op = R(t, at(n, 0, .45), 1.2, 'io');
    T(s.pl, s.x0 - op * (s.w / 2 - 20), s.y0); T(s.pr, s.x0 + s.w / 2 + op * (s.w / 2 - 20), s.y0);
    s.mk.set(lerp(300, 50, R(t, at(n, 0, .55), 1.4, 'out')), Math.sin(t * 1.2) * .4);
    s.rip.forEach((r, i) => { const ph = (t * .6 + i / 3) % 1; r.setAttribute('r', (130 + ph * 160).toFixed(1)); O(r, op * (1 - ph) * .6); });
    O(s.ugai, R(t, at(n, 0, .6), .6));
  }
};

// ================= REVEAL =================
const PS = 900 / 768;
SC.reveal = {
  build(root) {
    const s = this;
    bg(root, B.paper);
    s.meet = g(root);
    head(s.meet, 'Meet', 300, 345, { size: 100, weight: 400, italic: true, anchor: 'middle' });
    s.wm = wordmark(s.meet, 640, 345, 100, { weight: 400 });
    const fx = 60, fy = 420, fw = 960, fh = 900;
    s.clip = clipRect(fx, fy, fw, fh, 36);
    s.ph = g(root, { 'clip-path': s.clip.url });
    s.cam = g(s.ph);
    const iw = 1376 * PS;
    image(s.cam, '01_hero_bottle_stone_countertop.jpg', fx + fw / 2 - 689 * PS, fy, iw, fh);
    s.iris = el('circle', { cx: CX, cy: fy + fh / 2, r: 10, fill: 'none', stroke: B.ink, 'stroke-width': 0 }, root);
    s.ring = ensoMark(root, 700, { ink: '#F4F0E9' }); T(s.ring.root, CX, fy + fh / 2); O(s.ring.water, 0);
    s.sub = head(root, 'A daily rinse for your throat.', CX, 1430, { size: 64, italic: true, weight: 400, fill: B.sageD });
    s.fy = fy; s.fh = fh;
  },
  draw(t) {
    const s = this, n = 'reveal', D = s.dur;
    kin(s.meet, t, at(n, 0) - .2, 1e9, 30, .5);
    // iris reveal of the photo, traced by an enso stroke
    const ir = R(t, 0, 1.0, 'out');
    s.clip.r.setAttribute('rx', lerp(450, 36, ir).toFixed(1));
    const sz = lerp(160, 960, ir);
    s.clip.r.setAttribute('x', (CX - sz / 2).toFixed(1)); s.clip.r.setAttribute('width', sz.toFixed(1));
    const hz = lerp(160, s.fh, ir);
    s.clip.r.setAttribute('y', (s.fy + s.fh / 2 - hz / 2).toFixed(1)); s.clip.r.setAttribute('height', hz.toFixed(1));
    strokeReveal(s.ring.ring, R(t, 0, .8, 'out')); O(s.ring.root, 1 - R(t, .5, .5));
    T(s.ring.root, CX, s.fy + s.fh / 2, lerp(.25, 1.6, ir));
    zoomTo(s.cam, lerp(1.0, 1.1, EZ.sine(clamp(t / D))), CX, 900);
    kin(s.sub, t, at(n, 1) - .1, 1e9, 30, .5);
  }
};

// ================= RITUAL =================
SC.ritual = {
  build(root) {
    const s = this;
    linear('gRit', [[0, '#EEF1EC'], [1, '#D9E2D6']]);
    bg(root, 'url(#gRit)');
    s.words = ['Pour.', 'Gargle.', 'Spit.', 'Breathe.'].map(w => head(root, w, CX, 400, { size: 130, weight: 400 }));
    s.sec = caps(root, '20 SECONDS', CX, 470);
    s.steps = g(root);
    s.dots = [0, 1, 2, 3].map(i => el('circle', { cx: CX - 90 + i * 60, cy: 300, r: 9, fill: B.sageD }, s.steps));
    s.cam = g(root);
    s.glow = el('circle', { cx: 700, cy: 1150, r: 10, fill: 'url(#gSpot)', opacity: 0 }, s.cam);
    s.b = bottle(s.cam); T(s.b.root, 360, 1360, 1.15);
    s.c = cup(s.cam); T(s.c.root, 730, 1360, 1.3);
    s.stream = el('path', { d: '', fill: 'none', stroke: '#A9C6CC', 'stroke-width': 10, 'stroke-linecap': 'round' }, s.cam);
    s.timer = el('circle', { cx: 730, cy: 1240, r: 210, fill: 'none', stroke: B.sageD, 'stroke-width': 6, 'stroke-linecap': 'round', transform: 'rotate(-90 730 1240)' }, s.cam);
    s.count = text(s.cam, '20', 730, 960, { font: FONT.cg, size: 110, fill: B.sageD, weight: 400 });
    s.bub = g(s.cam); s.bubL = Array.from({ length: 24 }, () => el('circle', { r: 4, fill: 'none', stroke: '#7FA2AC', 'stroke-width': 2.6 }, s.bub));
    s.drops = Array.from({ length: 6 }, () => el('path', { d: 'M0 -16 C 7 -4 9 2 0 9 C -9 2 -7 -4 0 -16 Z', fill: '#A9C6CC' }, s.cam));
    s.breath = el('circle', { cx: 730, cy: 1240, r: 10, fill: 'none', stroke: B.sage, 'stroke-width': 4 }, s.cam);
  },
  draw(t) {
    const s = this, n = 'ritual', D = s.dur;
    const step = t < at(n, 1) - .1 ? 0 : t < at(n, 2) - .1 ? 1 : t < at(n, 3) - .1 ? 2 : 3;
    s.words.forEach((w, i) => kin(w, t, at(n, i) - .12, i < 3 ? at(n, i + 1) - .2 : 1e9, 40, .3));
    kin(s.sec, t, at(n, 1) + .1, at(n, 2) - .2, 20, .3);
    s.dots.forEach((d, i) => { O(d, i === step ? 1 : .25); d.setAttribute('r', i === step ? 11 : 8); });
    const nx = 360 + 84 * 1.15, ny = 1360 - 464 * 1.15;
    s.stream.setAttribute('d', `M${nx} ${ny} C ${nx + 150} ${ny - 40} ${700} ${ny + 80} ${730} ${1360 - 175 * 1.3}`);
    strokeReveal(s.stream, R(t, at(n, 0) - .25, .35, 'out')); O(s.stream, win(t, at(n, 0) - .25, at(n, 1) - .05, .05, .2));
    const lvl = .62 * R(t, at(n, 0) - .2, .8) * (1 - R(t, at(n, 2) - .05, .5, 'in'));
    s.c.level(lvl);
    const gk = R(t, at(n, 1), endOf(n, 1) - at(n, 1) + .2, 'lin');
    O(s.timer, win(t, at(n, 1) - .1, at(n, 2) - .05, .2, .2)); strokeReveal(s.timer, gk);
    s.count.textContent = String(Math.max(0, Math.round(20 * (1 - gk))));
    O(s.count, win(t, at(n, 1), at(n, 2) - .05, .2, .2));
    const bk = win(t, at(n, 1), at(n, 2) - .1, .2, .2); const rr = rng(6);
    s.bubL.forEach((b, i) => { const ph = (t * 1.6 + rr()) % 1; const x0 = 730 - 70 + rr() * 140; b.setAttribute('cx', (x0 + Math.sin(ph * 8 + i) * 8).toFixed(1)); b.setAttribute('cy', (1360 - 234 * lvl - ph * 200).toFixed(1)); b.setAttribute('r', (3 + rr() * 7).toFixed(1)); O(b, bk * (1 - ph)); });
    const dk = clamp((t - at(n, 2) + .05) / .8);
    s.drops.forEach((d, i) => { const p = clamp(dk * 1.6 - i * .12); T(d, 730 + (i - 2.5) * 16, 1385 + p * 160); O(d, p > 0 && p < 1 ? .9 * (1 - p) : 0); });
    const br = R(t, at(n, 3) - .1, 1.6, 'out');
    s.breath.setAttribute('r', (80 + br * 700).toFixed(1)); O(s.breath, (1 - br) * .9 * (br > 0 ? 1 : 0));
    s.glow.setAttribute('r', (40 + br * 900).toFixed(1)); O(s.glow, br * .75);
  }
};

// ================= CLEAN =================
const PS2 = 800 / 768;
SC.clean = {
  build(root) {
    const s = this;
    bg(root, B.paper);
    const fx = 60, fy = 300, fw = 960, fh = 800;
    s.cl = clipRect(fx, fy, fw, fh, 36);
    s.ph = g(root, { 'clip-path': s.cl.url }); s.cam = g(s.ph);
    image(s.cam, '08_botanical_ingredients_flatlay.jpg', fx + fw / 2 - 689 * PS2, fy, 1376 * PS2, fh);
    s.rows = [['No alcohol.', 1250], ['No sting.', 1360], ['Just clean.', 1470]].map(([w, y], i) => {
      const grp = g(root);
      el('circle', { cx: 250, cy: y - 26, r: 30, fill: i === 2 ? B.forest : 'none', stroke: B.forest, 'stroke-width': 3 }, grp);
      el('path', { d: `M236 ${y - 26} L247 ${y - 14} L266 ${y - 40}`, fill: 'none', stroke: i === 2 ? '#F1EEE7' : B.forest, 'stroke-width': 4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, grp);
      head(grp, w, 310, y, { size: 84, anchor: 'start', weight: i === 2 ? 500 : 400, italic: i === 2 });
      return grp;
    });
  },
  draw(t) {
    const s = this, n = 'clean', D = s.dur;
    const k = lerp(1.12, 1.0, EZ.out(clamp(t / D)));
    zoomTo(s.cam, k, CX, 700);
    s.cam.setAttribute('transform', s.cam.getAttribute('transform') + ` rotate(${(-2 + t * .5).toFixed(2)} 540 700)`);
    [0, .33, .64].forEach((f, i) => kin(s.rows[i], t, at(n, 0, f) - .1, 1e9, 30, .35));
  }
};

// ================= CTA =================
SC.cta = {
  build(root) {
    const s = this;
    radial('gCta', [[0, '#F4F0E9'], [1, '#E4DED2']]);
    el('rect', { width: W, height: H, fill: 'url(#gCta)' }, root);
    s.mark = ensoMark(root, 330); T(s.mark.root, CX, 640);
    s.wm = wordmark(root, CX + 18, 930, 112, { weight: 300 });
    s.dtr = caps(root, 'DAILY THROAT RINSE', CX, 1000, { fill: '#4c5a50', size: 24, ls: 9 });
    s.tag = head(root, 'A shower for your throat.', CX, 1130, { size: 66, italic: true, weight: 400, fill: B.sageD });
    s.btn = g(root);
    el('rect', { x: CX - 320, y: 1230, width: 640, height: 116, rx: 58, fill: B.forest }, s.btn);
    text(s.btn, 'Join the waitlist', CX, 1305, { font: FONT.sans, size: 42, fill: '#F1EEE7', weight: 500, ls: .5 });
    s.batch = caps(root, 'BATCH 001  ·  EARLY ACCESS', CX, 1420, { size: 24, ls: 6, fill: '#6b6660' });
  },
  draw(t) {
    const s = this, n = 'cta', D = s.dur;
    strokeReveal(s.mark.ring, R(t, 0, 1.0, 'io'));
    s.mark.set(lerp(300, 50, R(t, .5, 1.2, 'out')), Math.sin(t * 1.1) * .4);
    kin(s.wm, t, .3, 1e9, 20, .6); kin(s.dtr, t, .5, 1e9, 14, .6);
    kin(s.tag, t, at(n, 0) - .1, 1e9, 30, .5);
    const b = R(t, at(n, 1) - .15, .45, 'back');
    O(s.btn, R(t, at(n, 1) - .15, .2));
    const pulse = 1 + .025 * Math.max(0, Math.sin((t - at(n, 1) - .6) * 3.2)) * (t > at(n, 1) + .6 ? 1 : 0);
    T(s.btn, CX * (1 - lerp(.85, 1, b) * pulse), 1288 * (1 - lerp(.85, 1, b) * pulse), lerp(.85, 1, b) * pulse);
    kin(s.batch, t, at(n, 1) + .3, 1e9, 14, .5);
  }
};

// ================= runtime =================
let FADEI;
function init() {
  const svg = document.getElementById('svg');
  DEFS = buildDefs(svg);
  ORDER.forEach(n => {
    const root = g(svg, { style: 'display:none' });
    SC[n].root = root;
    SC[n].dur = TIM[n].duration + (n === ORDER[ORDER.length - 1] ? END_HOLD : 0);
    SC[n].build(root);
  });
  FADEI = el('rect', { width: W, height: H, fill: B.paper, opacity: 0 }, svg);
}
function renderFrame(name, t) {
  ORDER.forEach(n => SC[n].root.style.display = n === name ? '' : 'none');
  const s = SC[name];
  s.draw(t);
  FADEI.setAttribute('fill', s.fadeIn || B.paper);
  O(FADEI, name === ORDER[0] ? 0 : 1 - R(t, 0, .22, 'lin'));
}
