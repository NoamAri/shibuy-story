// ---------- core helpers ----------
const NS = 'http://www.w3.org/2000/svg';
const W = window.STAGE_W || 1920, H = window.STAGE_H || 1080;
const C = {
  paper: '#F2EBDF', paper2: '#E8DDCB', cream: '#FBF7F0', sand: '#D9C3A0', sandD: '#BFA37A',
  clay: '#C98E6B', kaki: '#B96F47', pers: '#E39B62', persL: '#F2BE8C', flesh: '#F6D6AE',
  sage: '#A9B79F', sageL: '#C9D2BE', sageD: '#6F8069', moss: '#56644F',
  indigo: '#3F5668', indigoL: '#8FA7B8', mist: '#CBD5D4', rose: '#D9A9A0', roseL: '#EBCFC6',
  sumi: '#2B2926', ink: '#1C1A18', night: '#1F2B35', nightL: '#34495A', gold: '#D3AE66',
  skin: '#E6C4A1', straw: '#D6B77C', strawD: '#B4935C', robe: '#3A3936', robe2: '#4A4844', wood: '#7A5A3C',
};
const FONT = { serif: "'Newsreader', serif", sans: "'Inter', sans-serif", jp: "'Noto Serif CJK JP', 'Noto Serif JP', 'Hiragino Mincho ProN', serif",
  brush: "'Yuji Boku', serif", thin: "'Zen Kurenaido', serif" };

function el(tag, attrs = {}, parent) {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(e);
  return e;
}
function g(parent, attrs = {}) { return el('g', attrs, parent); }
function text(parent, s, x, y, o = {}) {
  const e = el('text', {
    x, y, 'font-family': o.font || FONT.serif, 'font-size': o.size || 48, fill: o.fill || C.sumi,
    'text-anchor': o.anchor || 'middle', 'font-weight': o.weight || 400,
    'font-style': o.italic ? 'italic' : 'normal', 'letter-spacing': o.ls || 0,
    'dominant-baseline': o.baseline || 'alphabetic',
  }, parent);
  if (o.vertical) e.setAttribute('style', 'writing-mode: vertical-rl;');
  e.textContent = s;
  return e;
}
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const EZ = {
  lin: x => x,
  io: x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2,
  out: x => 1 - Math.pow(1 - x, 3),
  in: x => x * x * x,
  back: x => { const c1 = 1.5, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); },
  sine: x => -(Math.cos(Math.PI * x) - 1) / 2,
};
function R(t, t0, d, e = 'io') { return EZ[e](clamp((t - t0) / d)); }
const lerp = (a, b, p) => a + (b - a) * p;
function win(t, t0, t1, fi = .5, fo = .5) { return Math.max(0, Math.min(R(t, t0, fi, 'out'), 1 - R(t, t1 - fo, fo, 'in'))); }
function T(e, x = 0, y = 0, s = 1, rot = 0, sy) {
  e.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${rot.toFixed(2)}) scale(${s.toFixed(4)} ${(sy === undefined ? s : sy).toFixed(4)})`);
}
function O(e, o) { e.setAttribute('opacity', clamp(o).toFixed(3)); }
function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

// ---------- defs ----------
function buildDefs(svg) {
  const d = el('defs', {}, svg);
  const lin = (id, stops, x2 = 0, y2 = 1) => {
    const l = el('linearGradient', { id, x1: 0, y1: 0, x2, y2 }, d);
    stops.forEach(([o, c, a = 1]) => el('stop', { offset: o, 'stop-color': c, 'stop-opacity': a }, l));
  };
  const rad = (id, stops, cx = .5, cy = .5, r = .5) => {
    const l = el('radialGradient', { id, cx, cy, r }, d);
    stops.forEach(([o, c, a = 1]) => el('stop', { offset: o, 'stop-color': c, 'stop-opacity': a }, l));
  };
  rad('gPers', [[0, '#F6C08E'], [.55, '#E79A5E'], [1, '#C9733F']], .38, .32, .8);
  lin('bgWarm', [[0, '#F5EEE3'], [1, '#EADFCD']]);
  lin('bgSage', [[0, '#E9EDE3'], [1, '#D6DECF']]);
  lin('bgMist', [[0, '#EEF0EC'], [1, '#DCE2DF']]);
  lin('bgDusk', [[0, '#E9D6CB'], [1, '#D9C1B0']]);
  lin('bgNight', [[0, '#1B2630'], [1, '#2E4150']]);
  lin('bgSea', [[0, '#A9BFC9'], [1, '#7E9DAC']]);
  lin('bgAutumn', [[0, '#F1E3D6'], [1, '#E2C9B5']]);
  lin('gBowl', [[0, '#9C6A4E'], [.6, '#7B4E38'], [1, '#5E3A2A']]);
  lin('gGlaze', [[0, '#E9DFCC'], [1, '#CDBFA5']]);
  rad('gMoonGlow', [[0, '#F6EFDC', .9], [.35, '#F6EFDC', .35], [1, '#F6EFDC', 0]]);
  rad('gSpot', [[0, '#FFF8EC', .9], [1, '#FFF8EC', 0]]);
  lin('gMtn1', [[0, '#B9C2B2'], [1, '#B9C2B2', .2]]);
  lin('gMtn2', [[0, '#93A28E'], [1, '#93A28E', .35]]);
  lin('gMtn3', [[0, '#6F8069'], [1, '#6F8069', .7]]);
  lin('gSky', [[0, '#E6E2D6'], [1, '#F3EDE2']]);
  return d;
}

// ---------- reusable illustrations ----------
function scallopPath(cx, cy, r, n = 9, depth = 9) {
  let d = '';
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2;
    const x = cx + r * Math.cos(a), y = cy + r * Math.sin(a);
    if (i === 0) { d += `M${x.toFixed(1)} ${y.toFixed(1)}`; continue; }
    const am = ((i - .5) / n) * Math.PI * 2, rm = r + depth;
    d += ` Q${(cx + rm * Math.cos(am)).toFixed(1)} ${(cy + rm * Math.sin(am)).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}`;
  }
  return d + 'Z';
}

let _uid = 0;
const uid = p => `${p}${++_uid}`;

function persimmon(p, defs) {
  const root = g(p);
  const shadow = el('ellipse', { cx: 0, cy: 205, rx: 170, ry: 20, fill: C.sumi, opacity: .10 }, root);
  const mid = uid('bm');
  const mask = el('mask', { id: mid }, defs);
  el('rect', { x: -400, y: -400, width: 800, height: 800, fill: 'white' }, mask);
  const hole = el('path', { d: '', fill: 'black' }, mask);
  const body = g(root, { mask: `url(#${mid})` });
  el('ellipse', { cx: 0, cy: 0, rx: 200, ry: 178, fill: 'url(#gPers)' }, body);
  el('path', { d: 'M-70 -160 Q -105 0 -60 168', stroke: '#C46D3A', opacity: .22, 'stroke-width': 5, fill: 'none' }, body);
  el('path', { d: 'M70 -160 Q 105 0 60 168', stroke: '#C46D3A', opacity: .22, 'stroke-width': 5, fill: 'none' }, body);
  el('ellipse', { cx: -85, cy: -78, rx: 58, ry: 30, fill: '#fff', opacity: .22, transform: 'rotate(-32 -85 -78)' }, body);
  const cid = uid('bc');
  const clip = el('clipPath', { id: cid }, defs);
  el('ellipse', { cx: 0, cy: 0, rx: 200, ry: 178 }, clip);
  const flesh = el('path', { d: '', fill: C.flesh, 'clip-path': `url(#${cid})` }, body);
  const cal = g(root, { transform: 'translate(0 -165)' });
  [-158, -118, -62, -22].forEach((a, i) => {
    el('path', { d: 'M0 0 C 26 -14 62 -10 92 10 C 58 24 24 18 0 0 Z', fill: i % 2 ? C.moss : '#66755C', transform: `rotate(${a + 90})` }, cal);
  });
  el('rect', { x: -7, y: -34, width: 14, height: 34, rx: 5, fill: '#6B4E36' }, cal);
  return {
    root, body, shadow, setBite(k) {
      if (k <= 0) { hole.setAttribute('d', ''); flesh.setAttribute('d', ''); return; }
      hole.setAttribute('d', scallopPath(205, -70, 82 * k, 9, 10 * k));
      flesh.setAttribute('d', scallopPath(205, -70, (82 + 20) * k, 9, 10 * k));
    }
  };
}

function teaBowl(p, seed = 4) {
  const root = g(p);
  el('ellipse', { cx: 0, cy: 112, rx: 150, ry: 16, fill: C.sumi, opacity: .12 }, root);
  el('path', { d: 'M-62 80 L-58 108 L58 108 L62 80 Z', fill: '#6A4532' }, root);
  el('path', { d: 'M-178 -110 C -182 40 -110 96 0 96 C 110 96 182 40 178 -110 Z', fill: 'url(#gBowl)' }, root);
  el('path', { d: 'M-178 -110 C -178 -60 -170 -40 -150 -30 C -120 -50 -90 -20 -60 -38 C -30 -55 10 -18 40 -36 C 80 -58 110 -22 150 -34 C 170 -44 178 -70 178 -110 Z', fill: 'url(#gGlaze)', opacity: .92 }, root);
  el('ellipse', { cx: 0, cy: -110, rx: 178, ry: 30, fill: '#4B3022' }, root);
  el('ellipse', { cx: 0, cy: -110, rx: 178, ry: 30, fill: 'none', stroke: '#E3D6BF', 'stroke-width': 7 }, root);
  const rr = rng(seed);
  const specks = g(root, { opacity: .9 });
  for (let i = 0; i < 70; i++) {
    const a = rr() * Math.PI, rad = rr();
    const x = -160 + rr() * 320, y = -90 + rr() * 170;
    const inside = Math.abs(x) < 165 - Math.max(0, y) * .6;
    if (!inside) continue;
    el('circle', { cx: x, cy: y, r: 1 + rr() * 2.6, fill: y < -30 ? '#8C7A60' : '#3A2419', opacity: .35 + rr() * .4 }, specks);
  }
  const crack = el('path', { d: 'M-40 -82 C -20 -40 -38 0 -8 30 C 6 46 0 70 12 92', fill: 'none', stroke: C.gold, 'stroke-width': 3.2, 'stroke-linecap': 'round', opacity: 0 }, root);
  return { root, specks, crack };
}

function hut(p, s = 1) {
  const root = g(p, { transform: `scale(${s})` });
  const w = 150, h = 70, rh = 80;
  el('rect', { x: -w / 2, y: -h, width: w, height: h, fill: '#CDB792' }, root);
  el('rect', { x: -w / 2 + 20, y: -h + 18, width: 32, height: h - 18, fill: C.sumi, opacity: .82 }, root);
  const win = el('rect', { x: 14, y: -h + 18, width: 40, height: 26, fill: '#F1E2B8' }, root);
  el('path', { d: `M34 ${-h + 18} v26 M14 ${-h + 31} h40`, stroke: '#8A7A5C', 'stroke-width': 2 }, root);
  el('path', { d: `M${-w / 2 - 30} ${-h + 4} L-24 ${-h - rh} L24 ${-h - rh} L${w / 2 + 30} ${-h + 4} Z`, fill: '#6A5D4B' }, root);
  for (let i = 0; i < 7; i++) el('path', { d: `M${-20 + i * 7} ${-h - rh + 6} L${-70 + i * 23} ${-h}`, stroke: '#54493B', 'stroke-width': 2, opacity: .6 }, root);
  el('path', { d: `M${-w / 2 - 30} ${-h + 4} L${w / 2 + 30} ${-h + 4}`, stroke: C.sumi, 'stroke-width': 5, 'stroke-linecap': 'round' }, root);
  el('path', { d: `M-24 ${-h - rh} L24 ${-h - rh}`, stroke: C.sumi, 'stroke-width': 7, 'stroke-linecap': 'round' }, root);
  return { root, win };
}

function padPath(cx, cy, w, h, seed) {
  const rr = rng(seed); const n = 5, x0 = cx - w / 2, bw = w / n;
  let d = `M${x0} ${cy}`;
  for (let i = 0; i < n; i++) {
    const xs = x0 + i * bw, top = cy - h * (.75 + .45 * rr());
    d += ` Q${xs + bw / 2} ${top - h * .35} ${xs + bw} ${cy - h * (.15 + .25 * rr())}`;
  }
  d += ` Q${cx + w * .2} ${cy + h * .55} ${cx} ${cy + h * .35} Q${cx - w * .25} ${cy + h * .5} ${x0} ${cy} Z`;
  return d;
}
function pine(p, s = 1, col = C.sumi) {
  const root = g(p, { transform: `scale(${s})` });
  el('path', { d: 'M0 0 C -8 -30 12 -52 -4 -100', stroke: col, 'stroke-width': 4.5, fill: 'none', 'stroke-linecap': 'round' }, root);
  ['M2 -44 C 14 -50 26 -48 36 -56', 'M1 -60 C -10 -64 -22 -62 -30 -70', 'M-1 -80 C 8 -84 16 -84 22 -90'].forEach(d =>
    el('path', { d, stroke: col, 'stroke-width': 2.4, fill: 'none', 'stroke-linecap': 'round' }, root));
  [[34, -58, 46, 11, 1, .8], [-28, -72, 42, 10, 2, .72], [18, -92, 36, 9, 3, .84], [-4, -104, 26, 7, 4, .68], [6, -40, 34, 8, 5, .62]]
    .forEach(([cx, cy, w, h, sd, o]) => el('path', { d: padPath(cx, cy, w, h, sd), fill: col, opacity: o }, root));
  return root;
}

function monk(p, o = {}) {
  const root = g(p);
  const inner = g(root);
  const feet = [el('ellipse', { cx: -18, cy: 0, rx: 16, ry: 7, fill: C.ink }, inner), el('ellipse', { cx: 18, cy: 0, rx: 16, ry: 7, fill: C.ink }, inner)];
  const staff = g(inner);
  el('line', { x1: 62, y1: 8, x2: 74, y2: -250, stroke: C.wood, 'stroke-width': 6, 'stroke-linecap': 'round' }, staff);
  el('circle', { cx: 75, cy: -258, r: 11, fill: 'none', stroke: C.gold, 'stroke-width': 3.5 }, staff);
  if (o.noStaff) O(staff, 0);
  el('path', { d: 'M-58 -4 C -60 -60 -50 -120 -36 -158 Q 0 -176 36 -158 C 50 -120 60 -60 58 -4 Q 0 6 -58 -4 Z', fill: o.robe || C.robe }, inner);
  el('path', { d: 'M-20 -160 L0 -112 L20 -160 Z', fill: o.collar || '#E9DFCC' }, inner);
  el('path', { d: 'M-36 -158 C -66 -120 -64 -90 -40 -80 C -20 -74 10 -90 30 -96', fill: 'none', stroke: o.robe2 || C.robe2, 'stroke-width': 26, 'stroke-linecap': 'round' }, inner);
  const bowl = g(inner);
  el('path', { d: 'M18 -112 Q 40 -86 62 -112 Z', fill: o.bowl || '#E9DFCC' }, bowl);
  if (o.noBowl) O(bowl, 0);
  el('circle', { cx: 0, cy: -176, r: 26, fill: C.skin }, inner);
  const hat = g(inner);
  el('path', { d: 'M-92 -182 Q 0 -250 92 -182 Q 0 -170 -92 -182 Z', fill: C.straw }, hat);
  for (let i = -3; i <= 3; i++) el('path', { d: `M0 -228 L${i * 26} -178`, stroke: C.strawD, 'stroke-width': 1.6, opacity: .8 }, hat);
  el('path', { d: 'M-92 -182 Q 0 -170 92 -182', stroke: C.strawD, 'stroke-width': 3, fill: 'none' }, hat);
  if (o.noHat) O(hat, 0);
  return {
    root, inner, hat, staff, bowl,
    walk(ph, amp = 1) {
      const b = Math.abs(Math.sin(ph * Math.PI)) * 6 * amp;
      T(inner, 0, -b, 1, Math.sin(ph * Math.PI * 2) * 1.2 * amp);
      T(feet[0], Math.sin(ph * Math.PI * 2) * 10 * amp, 0);
      T(feet[1], -Math.sin(ph * Math.PI * 2) * 10 * amp, 0);
    }
  };
}

function seated(p, col = C.robe) {
  const root = g(p);
  el('path', { d: 'M-110 0 C -110 -50 -70 -90 -40 -104 Q 0 -120 40 -104 C 70 -90 110 -50 110 0 Z', fill: col }, root);
  el('path', { d: 'M-16 -106 L0 -70 L16 -106 Z', fill: '#E9DFCC' }, root);
  el('ellipse', { cx: 0, cy: -56, rx: 34, ry: 14, fill: '#2a2826', opacity: .35 }, root);
  el('circle', { cx: 0, cy: -132, r: 26, fill: C.skin }, root);
  return root;
}

function child(p, col = C.rose, hair = C.sumi) {
  const root = g(p);
  const inner = g(root);
  el('ellipse', { cx: -10, cy: 0, rx: 9, ry: 4, fill: C.ink }, inner);
  el('ellipse', { cx: 10, cy: 0, rx: 9, ry: 4, fill: C.ink }, inner);
  el('path', { d: 'M-30 -2 C -30 -40 -24 -70 -16 -84 Q 0 -92 16 -84 C 24 -70 30 -40 30 -2 Q 0 4 -30 -2 Z', fill: col }, inner);
  el('path', { d: 'M-16 -84 C -34 -70 -38 -56 -30 -48', stroke: col, 'stroke-width': 13, fill: 'none', 'stroke-linecap': 'round' }, inner);
  el('path', { d: 'M16 -84 C 34 -70 38 -56 30 -48', stroke: col, 'stroke-width': 13, fill: 'none', 'stroke-linecap': 'round' }, inner);
  el('rect', { x: -30, y: -48, width: 60, height: 8, fill: C.sand, opacity: .9 }, inner);
  el('circle', { cx: 0, cy: -104, r: 20, fill: C.skin }, inner);
  el('path', { d: 'M-21 -104 C -22 -128 22 -128 21 -104 C 14 -114 -12 -116 -21 -104 Z', fill: hair }, inner);
  return { root, inner, hop(ph, amp = 1) { T(inner, 0, -Math.abs(Math.sin(ph * Math.PI)) * 10 * amp); } };
}

function temari(p, r = 40) {
  const root = g(p);
  const cid = uid('tm');
  const clip = el('clipPath', { id: cid }, root);
  el('circle', { cx: 0, cy: 0, r }, clip);
  el('circle', { cx: 0, cy: 0, r, fill: '#F2E9D8' }, root);
  const inner = g(root, { 'clip-path': `url(#${cid})` });
  const cols = ['#B23A2B', C.indigo, C.gold];
  for (let i = 0; i < 12; i++) {
    const a = i * 15 * Math.PI / 180;
    el('ellipse', { cx: 0, cy: 0, rx: Math.abs(r * Math.cos(a)), ry: r, fill: 'none', stroke: cols[i % 3], 'stroke-width': r * .045 }, inner);
  }
  el('rect', { x: -r, y: -r * .1, width: 2 * r, height: r * .2, fill: '#B23A2B', opacity: .9 }, inner);
  el('circle', { cx: 0, cy: 0, r: r * .22, fill: C.indigo }, inner);
  el('circle', { cx: 0, cy: 0, r, fill: 'none', stroke: '#00000022', 'stroke-width': 2 }, root);
  return root;
}

function mapleLeaf(p, front = '#C2643F', back = '#E4A27E') {
  const root = g(p);
  const pts = [];
  for (let i = 0; i <= 200; i++) {
    const th = i / 200 * Math.PI * 2;
    const lobe = Math.pow(Math.abs(Math.cos(2.5 * (th + Math.PI / 2))), .55);
    let rad = 40 + 60 * lobe;
    if (Math.sin(th) > .55) rad *= .55 + .45 * (1 - (Math.sin(th) - .55) / .45);
    pts.push([rad * Math.cos(th), rad * Math.sin(th)]);
  }
  const d = 'M' + pts.map(p => p.map(v => v.toFixed(1)).join(' ')).join(' L') + 'Z';
  const fr = el('path', { d, fill: front }, root);
  const bk = el('path', { d, fill: back, opacity: 0 }, root);
  const veins = g(root, { stroke: '#7A3A22', 'stroke-width': 2.2, opacity: .5, fill: 'none' });
  [-90, -162, -18, 126, 54].forEach(a => { const r2 = a === -90 ? 88 : 72; el('path', { d: `M0 0 L${(r2 * Math.cos(a * Math.PI / 180)).toFixed(1)} ${(r2 * Math.sin(a * Math.PI / 180)).toFixed(1)}` }, veins); });
  el('path', { d: 'M0 0 L0 70', stroke: '#7A3A22', 'stroke-width': 3, fill: 'none' }, root);
  return { root, fr, bk, veins };
}

function eyeIcon(p) {
  const root = g(p);
  el('path', { d: 'M-110 0 Q 0 -78 110 0 Q 0 78 -110 0 Z', fill: C.cream, stroke: C.sumi, 'stroke-width': 6 }, root);
  el('circle', { cx: 0, cy: 0, r: 34, fill: C.indigo }, root);
  el('circle', { cx: 0, cy: 0, r: 15, fill: C.ink }, root);
  el('circle', { cx: 10, cy: -10, r: 6, fill: '#fff', opacity: .8 }, root);
  return root;
}

function mountains(p, layers) {
  return layers.map(([pts, fill, op]) => {
    const d = 'M' + pts.map(([x, y]) => `${x} ${y}`).join(' L') + ` L1920 1080 L0 1080 Z`;
    return el('path', { d, fill, opacity: op === undefined ? 1 : op }, p);
  });
}

function wavyPath(x0, x1, y, amp, len, ph) {
  let d = `M${x0} ${y}`;
  for (let x = x0; x <= x1; x += 20) d += ` L${x} ${(y + Math.sin((x / len) * Math.PI * 2 + ph) * amp).toFixed(1)}`;
  return d;
}

function label(p, s, x, y, o = {}) {
  const grp = g(p);
  const tt = text(grp, s, x, y, Object.assign({ font: FONT.sans, size: 30, fill: C.sumi, weight: 500, ls: 1 }, o));
  return grp;
}

function strokeReveal(path, k) {
  const L = path.getTotalLength();
  path.setAttribute('stroke-dasharray', L);
  path.setAttribute('stroke-dashoffset', (L * (1 - k)).toFixed(1));
}

function vtext(parent, str, x, y, size, o = {}) {
  const grp = g(parent);
  [...str].forEach((ch, i) => text(grp, ch, x, y + i * size * (o.step || 1.06), Object.assign({ font: FONT.thin, size, baseline: 'middle', fill: C.ink }, o)));
  return grp;
}
function heavy(e, w = 4, col = C.ink) { e.setAttribute('stroke', col); e.setAttribute('stroke-width', w); e.setAttribute('stroke-linejoin', 'round'); return e; }
