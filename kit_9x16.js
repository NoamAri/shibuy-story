// Shared 9:16 brand kit (palette, timing helpers, enso mark, bottle, cup). Loaded before a scenes file.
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
