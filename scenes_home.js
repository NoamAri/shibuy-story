// shibui "Come home" film, 1080x1920. Loaded after kit_9x16.js. A calm, human story drawn as warm editorial illustration.
// Safe area for Reels UI: keep key content between y 250 and y 1500, x 70 to 940.

// ---------- palette for people and interiors ----------
const P = {
  skin: '#E2B496', skinS: '#CB9A7C', hair: '#2A231F', hairL: '#41362F', top: '#8FA593', topS: '#748B7A',
  pants: '#34495A', pantsS: '#283A48', shoe: '#EFE8DC', shoeS: '#D8CFC1', coat: '#C7A27C', coatS: '#AD8A66',
  blush: '#E48B79', lip: '#BE6E62', line: '#3A2B25',
  wall: '#EFE8DE', wallS: '#E4DACB', wood: '#B68D68', woodS: '#9C7656', floor: '#DCCFBD', tile: '#DDE5DC', tileL: '#E9EEE7',
  sun: '#FFF3DC', leaf: '#6E8A6F', leafD: '#557058', sky: '#D9E3E2',
};
const rad2 = (d) => d * Math.PI / 180;
function rot(e, x, y, a) { e.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${a.toFixed(2)})`); }
function blurF(id, sd) { if (document.getElementById(id)) return `url(#${id})`; const f = el('filter', { id, x: '-50%', y: '-50%', width: '200%', height: '200%' }, DEFS); el('feGaussianBlur', { stdDeviation: sd }, f); return `url(#${id})`; }
function lines(p, str, x, y, size, lh, o = {}) {
  const grp = g(p);
  str.split('|').forEach((s, i) => head(grp, s, x, y + i * lh, Object.assign({ size, weight: 400 }, o)));
  return grp;
}

// ---------- the person: a side view facing right, hips at the origin, about 870 units tall ----------
// pose: { head: tilt deg (negative = chin up), eyes: 0 open..1 closed, smile 0..1, breath 0..1,
//         armF/armB: [shoulder fwd deg, elbow bend deg], legF/legB: [hip fwd deg, knee bend deg], bob }
function person(p, o = {}) {
  const S = {};
  const sleeve = o.coat ? P.coat : (o.top || P.top), sleeveS = o.coat ? P.coatS : (o.topS || P.topS);
  const hairC = o.hair || P.hair;
  S.root = g(p);
  S.shadow = el('ellipse', { cx: 6, cy: 424, rx: 120, ry: 14, fill: '#3a3027', opacity: .12 }, S.root);
  S.body = g(S.root);
  const limb = (parent, l1, w1, l2, w2, col) => {
    const a = g(parent); el('line', { x1: 0, y1: 0, x2: 0, y2: l1, stroke: col, 'stroke-width': w1, 'stroke-linecap': 'round' }, a);
    const b = g(a); el('line', { x1: 0, y1: 0, x2: 0, y2: l2, stroke: col, 'stroke-width': w2, 'stroke-linecap': 'round' }, b);
    const end = g(b); T(end, 0, l2);
    return { a, b, end, l1 };
  };
  const shoe = (end, col) => { const f = g(end); el('path', { d: 'M-18 -6 Q -20 12 -4 14 L 40 14 Q 52 12 46 2 Q 30 -10 8 -12 Z', fill: col }, f); return f; };
  // back limbs
  S.legB = limb(S.body, 205, 50, 205, 42, o.pantsS || P.pantsS); S.footB = shoe(S.legB.end, P.shoeS);
  S.legF = limb(S.body, 205, 52, 205, 44, o.pants || P.pants); S.footF = shoe(S.legF.end, P.shoe);
  S.upper = g(S.body);
  S.armB = limb(S.upper, 148, 38, 132, 32, sleeveS);
  S.handB = el('ellipse', { cx: 0, cy: 10, rx: 13, ry: 17, fill: P.skinS }, S.armB.end);
  // torso (sweater or coat)
  S.torso = g(S.upper);
  if (o.coat) {
    el('path', { d: 'M-50 -302 C -20 -326 30 -326 50 -298 C 70 -258 68 -200 62 -150 C 64 -40 78 120 86 226 Q 20 240 -64 232 C -74 120 -74 -120 -50 -302 Z', fill: P.coat }, S.torso);
    el('path', { d: 'M-50 -302 C -74 -120 -74 120 -64 232 Q -40 236 -24 236 C -40 120 -44 -120 -28 -300 Z', fill: P.coatS, opacity: .7 }, S.torso);
    el('path', { d: 'M18 -306 L 44 -230 L 58 -150', fill: 'none', stroke: P.coatS, 'stroke-width': 5, 'stroke-linecap': 'round' }, S.torso);
    el('rect', { x: -64, y: -40, width: 136, height: 16, rx: 6, fill: P.coatS }, S.torso);
    el('path', { d: 'M-6 -318 C 10 -330 36 -322 40 -300 L 24 -290 C 18 -306 6 -310 -6 -306 Z', fill: o.scarf || '#E9E2D3' }, S.torso);
  } else {
    el('path', { d: 'M-46 -300 C -20 -324 28 -322 48 -298 C 64 -270 66 -228 60 -190 C 56 -150 56 -90 60 -18 Q 62 8 40 10 L -44 10 Q -64 8 -62 -18 C -60 -100 -68 -220 -46 -300 Z', fill: o.top || P.top }, S.torso);
    el('path', { d: 'M-46 -300 C -68 -220 -60 -100 -62 -18 Q -64 8 -44 10 L -30 10 C -40 -90 -44 -200 -30 -298 Z', fill: o.topS || P.topS, opacity: .6 }, S.torso);
    el('path', { d: 'M-58 -6 L 58 -6', stroke: o.topS || P.topS, 'stroke-width': 6, opacity: .7 }, S.torso);
    el('path', { d: 'M-4 -318 C 10 -324 26 -318 34 -306', fill: 'none', stroke: o.topS || P.topS, 'stroke-width': 7, 'stroke-linecap': 'round' }, S.torso);
  }
  // neck
  S.neck = el('path', { d: 'M-14 -356 L 16 -356 L 20 -300 L -12 -300 Z', fill: P.skin }, S.upper);
  el('path', { d: 'M-14 -356 L 16 -356 L 17 -336 Q 0 -330 -14 -340 Z', fill: P.skinS, opacity: .8 }, S.upper);
  // head (pivot at the top of the neck)
  S.head = g(S.upper);
  const hd = g(S.head); T(hd, -2, -46);
  if (!o.short) el('circle', { cx: -48, cy: -40, r: 27, fill: hairC }, hd);        // bun
  if (!o.short) el('path', { d: 'M-64 -46 Q -50 -58 -36 -44', fill: 'none', stroke: P.hairL, 'stroke-width': 3, opacity: .7 }, hd);
  el('circle', { cx: 0, cy: 0, r: 54, fill: P.skin }, hd);
  el('path', { d: 'M22 -48 C 46 -40 56 -20 56 -4 L 64 12 Q 67 18 59 20 Q 60 27 58 31 Q 59 36 56 39 Q 54 48 44 54 Q 28 62 8 58 L -22 30 Z', fill: P.skin }, hd);
  el('path', { d: 'M8 58 Q 28 62 44 54 Q 34 66 12 66 Z', fill: P.skinS, opacity: .55 }, hd);   // under-jaw shade
  el('path', { d: o.short ? 'M50 -42 C 44 -68 10 -80 -20 -74 C -50 -68 -64 -44 -62 -14 C -60 4 -54 18 -44 26 C -36 16 -26 8 -16 4 C -8 -12 4 -28 22 -34 C 34 -38 44 -38 50 -42 Z'
    : 'M52 -40 C 42 -64 10 -78 -16 -74 C -48 -70 -68 -42 -66 -10 C -64 18 -58 38 -40 54 C -30 50 -20 40 -14 26 C -10 14 -6 2 0 -10 C 8 -24 24 -36 52 -40 Z', fill: hairC }, hd);
  el('path', { d: 'M30 -48 C 6 -64 -30 -62 -46 -36', fill: 'none', stroke: P.hairL, 'stroke-width': 3, opacity: .55, 'stroke-linecap': 'round' }, hd);
  el('path', { d: 'M24 -14 Q 34 -19 45 -14', fill: 'none', stroke: hairC, 'stroke-width': 3.4, 'stroke-linecap': 'round' }, hd);
  S.eyeOpen = g(hd);
  el('ellipse', { cx: 35, cy: 0, rx: 3.6, ry: 4.6, fill: P.line }, S.eyeOpen);
  el('path', { d: 'M27 -4 Q 34 -9 43 -4', fill: 'none', stroke: P.line, 'stroke-width': 2.6, 'stroke-linecap': 'round' }, S.eyeOpen);
  S.eyeClosed = g(hd);
  el('path', { d: 'M27 1 Q 34 7 43 2', fill: 'none', stroke: P.line, 'stroke-width': 3, 'stroke-linecap': 'round' }, S.eyeClosed);
  el('path', { d: 'M30 5 L 28 9 M35 6 L 34 10', fill: 'none', stroke: P.line, 'stroke-width': 1.8, 'stroke-linecap': 'round' }, S.eyeClosed);
  S.blush = el('ellipse', { cx: 30, cy: 20, rx: 12, ry: 7, fill: P.blush, opacity: .32 }, hd);
  S.mouth = el('path', { d: '', fill: 'none', stroke: P.line, 'stroke-width': 2.2, 'stroke-linecap': 'round', opacity: .7 }, hd);
  S.hd = hd;
  S.mouthPt = el('circle', { cx: 52, cy: 34, r: 0 }, hd);
  S.chestPt = el('circle', { cx: 40, cy: -230, r: 0 }, S.upper);
  // front arm on top
  S.armF = limb(S.upper, 148, 40, 132, 34, sleeve);
  if (!o.coat) el('line', { x1: 0, y1: 118, x2: 0, y2: 126, stroke: o.topS || P.topS, 'stroke-width': 34, opacity: .5 }, S.armF.b);
  S.handF = el('ellipse', { cx: 0, cy: 10, rx: 14, ry: 18, fill: P.skin }, S.armF.end);
  S.holdF = g(S.armF.end);      // objects held in the front hand (kept upright by pose)
  S.pose = function (q = {}) {
    const b = q.breath || 0, bob = q.bob || 0;
    T(S.body, 0, -bob);
    S.upper.setAttribute('transform', `rotate(${(q.lean || 0).toFixed(2)} 0 -10) translate(0 ${(-b * 6).toFixed(2)})`);
    S.torso.setAttribute('transform', `translate(0 -150) scale(${1 + b * .025} ${1 + b * .012}) translate(0 150)`);
    const lf = q.legF || [4, 2], lb = q.legB || [-4, 2];
    rot(S.legF.a, 8, -14, -lf[0]); rot(S.legF.b, 0, 205, lf[1]); rot(S.footF, 0, 205, lf[0] - lf[1]);
    rot(S.legB.a, -6, -14, -lb[0]); rot(S.legB.b, 0, 205, lb[1]); rot(S.footB, 0, 205, lb[0] - lb[1]);
    const af = q.armF || [6, 8], ab = q.armB || [-8, 8];
    rot(S.armF.a, 4, -284, -af[0]); rot(S.armF.b, 0, 148, -af[1]); rot(S.armF.end, 0, 132, 0);
    rot(S.armB.a, -4, -288, -ab[0]); rot(S.armB.b, 0, 148, -ab[1]); rot(S.armB.end, 0, 132, 0);
    rot(S.holdF, 0, 10, af[0] + af[1] + (q.lean || 0) + (q.holdTilt || 0));
    rot(S.head, 2, -346, q.head || 0);
    const closed = (q.eyes || 0) > .5;
    O(S.eyeOpen, closed ? 0 : 1); O(S.eyeClosed, closed ? 1 : 0);
    const sm = q.smile === undefined ? .4 : q.smile;
    S.mouth.setAttribute('d', `M45 ${34 - sm} Q 49 ${36 + sm * 2} 54 ${34 - sm * .5}`);
    O(S.blush, .22 + .2 * sm);
  };
  S.pose({});
  return S;
}
// two-link IK for an arm: target relative to the shoulder, in the person's local units -> [fwd, bend]
function ik(dx, dy, l1 = 148, l2 = 142) {
  const d = Math.min(Math.hypot(dx, dy), l1 + l2 - 1);
  const c = clamp((d * d - l1 * l1 - l2 * l2) / (2 * l1 * l2), -1, 1);
  const a2 = Math.acos(c);
  const phi = Math.atan2(dx, dy);
  const a1 = phi - Math.atan2(l2 * Math.sin(a2), l1 + l2 * Math.cos(a2));
  return [a1 * 180 / Math.PI, a2 * 180 / Math.PI];
}
// position of a zero-size marker in stage coordinates
function wpt(e) { const m = e.getCTM(); const x = +e.getAttribute('cx'), y = +e.getAttribute('cy'); return [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f]; }
function flip(e, x, y, s) { e.setAttribute('transform', `translate(${x} ${y}) scale(${-s} ${s})`); }
// a natural blink every few seconds
function blink(t, seed = 0) { const ph = (t + seed) % 3.7; return ph > 3.55 ? 1 : 0; }
// walk cycle at phase ph (radians)
function walk(ph, k = 1) {
  const s = Math.sin(ph);
  return { legF: [17 * s * k, Math.max(0, -38 * Math.sin(ph - .9)) * k + 4], legB: [-17 * s * k, Math.max(0, 38 * Math.sin(ph - .9)) * k + 4],
           armF: [-16 * s * k, 14], armB: [16 * s * k, 14], bob: Math.abs(Math.cos(ph)) * 7 * k };
}

// ---------- scenery pieces ----------
function plant(p, s = 1, seed = 2) {
  const root = g(p); const rr = rng(seed);
  el('path', { d: 'M-46 0 L 46 0 L 38 70 Q 0 80 -38 70 Z', fill: '#E7DED0' }, root);
  el('path', { d: 'M-46 0 L 46 0 L 44 14 L -44 14 Z', fill: '#D8CDBC' }, root);
  const leaves = g(root);
  for (let i = 0; i < 9; i++) {
    const a = -80 + i * 20 + (rr() - .5) * 10, L = 120 + rr() * 110;
    const lf = g(leaves); lf.dataset.a = a;
    el('path', { d: `M0 0 C ${-18} ${-L * .35} ${-14} ${-L * .8} 0 ${-L} C ${14} ${-L * .8} ${18} ${-L * .35} 0 0 Z`, fill: i % 2 ? P.leaf : P.leafD }, lf);
    rot(lf, 0, 0, a);
  }
  T(root, 0, 0, s);
  return { root, leaves, sway(t) { [...leaves.children].forEach((lf, i) => rot(lf, 0, 0, +lf.dataset.a + Math.sin(t * .9 + i) * 2.2)); } };
}
// soft dappled leaf shadows drifting over a surface
function dapple(p, n, seed, box, col = '#6B6250', op = .09) {
  const grp = g(p, { filter: blurF('blurL', 7), opacity: op }); const rr = rng(seed);
  const leafD = (L, w) => `M${-L} 0 Q 0 ${-w} ${L} 0 Q 0 ${w} ${-L} 0 Z`;
  const items = Array.from({ length: n }, () => ({ e: el('path', { d: leafD(30 + rr() * 40, 14 + rr() * 14), fill: col }, grp), x: box[0] + rr() * box[2], y: box[1] + rr() * box[3], ph: rr() * 6.28, a: rr() * 180 }));
  return { grp, move(t) { items.forEach(it => { it.e.setAttribute('transform', `translate(${(it.x + Math.sin(t * .5 + it.ph) * 16).toFixed(1)} ${(it.y + Math.cos(t * .37 + it.ph) * 10).toFixed(1)}) rotate(${(it.a + Math.sin(t * .3 + it.ph) * 8).toFixed(1)})`); }); } };
}
function sunBeams(p, x, y, n, ang, len, wid, op = .35) {
  const grp = g(p, { filter: blurF('blurB', 22) });
  const bs = Array.from({ length: n }, (_, i) => el('rect', { x: -wid / 2 + i * wid * 1.6, y: 0, width: wid * (.6 + (i % 3) * .3), height: len, fill: P.sun }, grp));
  T(grp, x, y, 1, ang);
  return { grp, move(t) { bs.forEach((b, i) => O(b, op * (.65 + .35 * Math.sin(t * .6 + i * 1.7)))); } };
}
function windowArch(p, x, y, w, h, o = {}) {
  const root = g(p);
  const r = w / 2;
  const d = `M${x} ${y + h} L ${x} ${y + r} A ${r} ${r} 0 0 1 ${x + w} ${y + r} L ${x + w} ${y + h} Z`;
  el('path', { d, fill: o.frame || '#F7F1E6' }, root);
  const cid = uid('win'); const cl = el('clipPath', { id: cid }, DEFS);
  const i = 16, di = `M${x + i} ${y + h - i} L ${x + i} ${y + r} A ${r - i} ${r - i} 0 0 1 ${x + w - i} ${y + r} L ${x + w - i} ${y + h - i} Z`;
  el('path', { d: di }, cl);
  const view = g(root, { 'clip-path': `url(#${cid})` });
  el('rect', { x, y, width: w, height: h, fill: o.sky || P.sky }, view);
  el('line', { x1: x + w / 2, y1: y + 8, x2: x + w / 2, y2: y + h, stroke: o.frame || '#F7F1E6', 'stroke-width': 10 }, root);
  el('line', { x1: x, y1: y + h * .55, x2: x + w, y2: y + h * .55, stroke: o.frame || '#F7F1E6', 'stroke-width': 10 }, root);
  el('rect', { x: x - 24, y: y + h - 6, width: w + 48, height: 22, rx: 6, fill: o.sill || '#E7DCCB' }, root);
  return { root, view };
}

// =============== HOOK: by the window, eyes closed, the morning light ===============
SC.hook = {
  fadeIn: '#F3ECE1',
  build(root) {
    const s = this;
    linear('gWallH', [[0, '#F4EDE2'], [1, '#E9DFD0']]);
    bg(root, 'url(#gWallH)');
    s.cam = g(root);
    s.win = windowArch(s.cam, 640, 520, 420, 900, { sky: '#E3EBE6' });
    el('circle', { cx: 900, cy: 760, r: 160, fill: '#FFF6E4', opacity: .8, filter: blurF('blurS', 40) }, s.win.view);
    s.tree = g(s.win.view, { opacity: .5 });
    for (let i = 0; i < 7; i++) el('ellipse', { cx: 700 + i * 60, cy: 640 + (i % 3) * 70, rx: 90, ry: 60, fill: '#AFC2AE', filter: blurF('blurT', 14) }, s.tree);
    s.pl = plant(s.cam, .9, 3); T(s.pl.root, 960, 1400, .9);
    s.beams = sunBeams(s.cam, 760, 420, 5, 32, 1700, 70, .55);
    s.dap = dapple(s.cam, 16, 4, [80, 700, 900, 900]);
    s.p = person(s.cam); T(s.p.root, 410, 1830, 2.15);
    s.txt = lines(root, CAPS.hook[0], CX, 330, 84, 96);
  },
  draw(t) {
    const s = this, n = 'hook', D = s.dur;
    zoomTo(s.cam, lerp(1.04, 1.0, EZ.out(clamp(t / D))), 600, 1000);
    s.beams.move(t); s.dap.move(t); s.pl.sway(t);
    const br = (Math.sin(t * 1.15 - 1.2) + 1) / 2;
    s.p.pose({ head: -7 - br * 3, eyes: 1, smile: .9, breath: br, armF: [12, 150], armB: [-6, 10] });
    kin(s.txt, t, at(n, 0) - .15, 1e9, 30, .7);
  }
};

// =============== DAY: the morning train, the world drifting in ===============
function strap(p, x, y0, len) {
  const grp = g(p);
  el('line', { x1: 0, y1: 0, x2: 0, y2: len, stroke: '#CFC4B4', 'stroke-width': 10, 'stroke-linecap': 'round' }, grp);
  el('circle', { cx: 0, cy: len + 26, r: 26, fill: 'none', stroke: '#E9E2D6', 'stroke-width': 11 }, grp);
  T(grp, x, y0);
  return grp;
}
function pillTag(p, s, x, y) {
  const grp = g(p);
  const w = s.length * 21 + 70;
  el('rect', { x: x - w, y: y - 46, width: w, height: 70, rx: 35, fill: '#FBF8F2', opacity: .92 }, grp);
  text(grp, s, x - w / 2, y + 0, { font: FONT.sans, size: 32, weight: 400, fill: B.ink });
  return grp;
}
SC.day = {
  fadeIn: '#EFE7DA',
  build(root) {
    const s = this;
    linear('gTrain', [[0, '#F1EADF'], [1, '#E5DACA']]);
    bg(root, 'url(#gTrain)');
    s.cam = g(root);
    // windows with the city passing
    const wy = 560, wh = 560;
    s.views = [[40, 470], [560, 480]].map(([x, w]) => {
      const cl = clipRect(x, wy, w, wh, 40);
      el('rect', { x: x - 14, y: wy - 14, width: w + 28, height: wh + 28, rx: 50, fill: '#E2D8C8' }, s.cam);
      const v = g(s.cam, { 'clip-path': cl.url });
      el('rect', { x, y: wy, width: w, height: wh, fill: '#E6ECEA' }, v);
      el('circle', { cx: x + w * .7, cy: wy + 140, r: 120, fill: '#FFF4DE', opacity: .9, filter: blurF('blurS', 40) }, v);
      return v;
    });
    s.layers = [];
    const rr = rng(21);
    [['#D3DAD7', .25, 60, 260], ['#BCC7C3', .55, 140, 160], ['#A9B6B1', 1.0, 260, 80]].forEach(([col, k, sp, base]) => {
      const tiles = s.views.map(v => {
        const grp = g(v); let x = 0;
        while (x < 2600) { const w = 60 + rr() * 120, h = base + rr() * 240; el('rect', { x, y: wy + wh - h, width: w - 8, height: h, rx: 6, fill: col }, grp); x += w; }
        return grp;
      });
      s.layers.push({ tiles, sp });
    });
    s.poles = s.views.map(v => { const grp = g(v); for (let i = 0; i < 3; i++) el('rect', { x: i * 900, y: wy, width: 14, height: wh, fill: '#8E9C97', opacity: .35 }, grp); return grp; });
    // rail, straps, bench
    el('rect', { x: 0, y: 404, width: W, height: 14, rx: 7, fill: '#D6CBBB' }, s.cam);
    s.straps = [220, 600, 900].map(x => strap(s.cam, x, 410, 110));
    el('rect', { x: 0, y: 1240, width: W, height: 680, fill: '#E3D8C7' }, s.cam);
    el('rect', { x: 0, y: 1380, width: W, height: 120, rx: 30, fill: '#A9B8A7' }, s.cam);
    el('rect', { x: 0, y: 1490, width: W, height: 40, fill: '#94A592' }, s.cam);
    el('rect', { x: 0, y: 1700, width: W, height: 220, fill: '#D3C6B3' }, s.cam);
    // a passenger reading, and her
    s.pass = person(s.cam, { short: true, top: '#B9B3C6', topS: '#A29CB0', pants: '#5B5F6E', pantsS: '#4C5060', hair: '#4A3B32' });
    T(s.pass.root, 820, 1390, 1.0);
    s.phone = el('rect', { x: -8, y: -34, width: 30, height: 52, rx: 6, fill: '#3C3E46' }, s.pass.holdF);
    s.p = person(s.cam, { coat: true }); s.px = 400; s.py = 1240; s.ps = 1.32;
    T(s.p.root, s.px, s.py, s.ps);
    // dust drifting in
    s.dust = g(s.cam); const dr = rng(33);
    s.motes = Array.from({ length: 70 }, () => ({ e: el('circle', { r: 2 + dr() * 4.5, fill: '#8D877C' }, s.dust), x: dr() * W, y: 500 + dr() * 900, sp: 20 + dr() * 50, ph: dr() * 6.28, o: .25 + dr() * .45, t0: dr() }));
    s.txt = lines(root, CAPS.day[0], CX, 250, 76, 88);
    s.tags = [['Morning trains', 0], ['Office air', .3], ['Long conversations', .55]].map(([w, f], i) => ({ e: pillTag(root, w, 1000, 1150 + i * 95), f }));
  },
  draw(t) {
    const s = this, n = 'day', D = s.dur;
    zoomTo(s.cam, lerp(1.0, 1.06, EZ.sine(clamp(t / D))), 480, 900);
    s.layers.forEach(L => L.tiles.forEach(g_ => T(g_, -((t * L.sp) % 1300))));
    s.poles.forEach(g_ => T(g_, -((t * 900) % 900) + 600));
    const sway = Math.sin(t * 1.3) * 1.6;
    s.straps.forEach((st, i) => T(st, [220, 600, 900][i], 410, 1, sway * 1.4 + Math.sin(t * 1.3 + i) * .6));
    // her: hand on the strap at x 600
    const lx = (600 + Math.sin(rad2(sway * 1.4)) * -136 - s.px) / s.ps, ly = (410 + 136 * Math.cos(rad2(sway * 1.4)) - s.py) / s.ps;
    const a = ik(lx - 4, ly + 284);
    s.p.pose({ armF: a, armB: [-4, 12], head: 2 + Math.sin(t * .7) * 1.5, eyes: blink(t), smile: .15, legF: [3, 2], legB: [-5, 2] });
    s.p.root.setAttribute('transform', `translate(${s.px} ${s.py}) rotate(${(sway * .35).toFixed(2)} 0 420) scale(${s.ps})`);
    s.pass.pose({ legF: [88, 88], legB: [84, 92], armF: [52, 70], armB: [40, 60], head: 14, eyes: blink(t, 1.4), smile: 0 });
    // dust gathers as the line goes on
    const k = .35 + .65 * R(t, at(n, 1) - .5, 3);
    s.motes.forEach((m, i) => {
      const x = (m.x + t * m.sp) % W, y = m.y + Math.sin(t * .8 + m.ph) * 18;
      m.e.setAttribute('cx', x.toFixed(1)); m.e.setAttribute('cy', y.toFixed(1));
      O(m.e, m.o * (i / s.motes.length < k ? 1 : 0) * R(t, m.t0 * 1.5, .6));
    });
    kin(s.txt, t, at(n, 0) - .2, at(n, 1) + 3.6, 30, .6);
    s.tags.forEach(tg => kin(tg.e, t, at(n, 1, tg.f) - .05, 1e9, 26, .4));
  }
};

// =============== HOME: the door opens, she walks in and exhales ===============
SC.home = {
  fadeIn: '#F2E5D6',
  build(root) {
    const s = this;
    linear('gHome', [[0, '#F4E8DA'], [1, '#EBDAC6']]);
    bg(root, 'url(#gHome)');
    s.cam = g(root);
    el('circle', { cx: 860, cy: 760, r: 420, fill: 'url(#gSpot)', opacity: .9 }, s.cam);
    // doorway to the evening outside
    linear('gDusk', [[0, '#8FA4B4'], [.7, '#D6C3B3'], [1, '#E7CDB5']]);
    const dx = 80, dy = 560, dw = 320, dh = 1180;
    el('rect', { x: dx - 26, y: dy - 26, width: dw + 52, height: dh + 26, rx: 12, fill: '#E3D2BE' }, s.cam);
    el('rect', { x: dx, y: dy, width: dw, height: dh, fill: 'url(#gDusk)' }, s.cam);
    const rr = rng(9);
    for (let i = 0; i < 14; i++) el('circle', { cx: dx + 20 + rr() * (dw - 40), cy: dy + 640 + rr() * 260, r: 3 + rr() * 4, fill: '#FFE9C4', opacity: .8 }, s.cam);
    el('rect', { x: dx, y: dy + 930, width: dw, height: dh - 930, fill: '#B4A596', opacity: .6 }, s.cam);
    s.door = g(s.cam);
    s.doorP = el('rect', { x: 0, y: 0, width: dw, height: dh, fill: P.wood }, s.door);
    s.doorI = el('rect', { x: 30, y: 40, width: dw - 60, height: dh - 80, rx: 6, fill: 'none', stroke: P.woodS, 'stroke-width': 6, opacity: .6 }, s.door);
    s.knob = el('circle', { cx: dw - 40, cy: 600, r: 12, fill: '#E9D8B8' }, s.door);
    T(s.door, dx, dy);
    // floor, console, lamp, plant, hooks
    el('rect', { x: 0, y: 1740, width: W, height: 180, fill: '#DCC9B2' }, s.cam);
    el('rect', { x: 0, y: 1740, width: W, height: 8, fill: '#CDB79C' }, s.cam);
    el('rect', { x: 700, y: 1360, width: 320, height: 22, rx: 8, fill: P.wood }, s.cam);
    el('rect', { x: 720, y: 1382, width: 14, height: 358, fill: P.woodS }, s.cam);
    el('rect', { x: 986, y: 1382, width: 14, height: 358, fill: P.woodS }, s.cam);
    s.lampGlow = el('circle', { cx: 920, cy: 1150, r: 260, fill: 'url(#gSpot)', opacity: .9 }, s.cam);
    el('path', { d: 'M880 1360 L 960 1360 L 948 1330 L 892 1330 Z', fill: '#D9CDBB' }, s.cam);
    el('line', { x1: 920, y1: 1330, x2: 920, y2: 1180, stroke: '#9C8A74', 'stroke-width': 6 }, s.cam);
    el('path', { d: 'M860 1190 L 980 1190 L 950 1100 L 890 1100 Z', fill: '#F3E3C8' }, s.cam);
    el('ellipse', { cx: 780, cy: 1352, rx: 44, ry: 10, fill: '#CDBBA3' }, s.cam);
    s.keys = g(s.cam); T(s.keys, 780, 1346);
    el('circle', { cx: 0, cy: 0, r: 9, fill: 'none', stroke: '#B79F78', 'stroke-width': 3 }, s.keys);
    s.pl = plant(s.cam, .8, 5); T(s.pl.root, 1020, 1660, .8);
    el('rect', { x: 560, y: 820, width: 140, height: 12, rx: 6, fill: P.woodS }, s.cam);
    [585, 640].forEach(x => el('circle', { cx: x, cy: 842, r: 8, fill: P.woodS }, s.cam));
    el('path', { d: 'M640 846 C 610 900 600 1010 616 1080 L 690 1080 C 700 1000 680 900 640 846 Z', fill: '#B8C6B6' }, s.cam);   // tote on the hook
    s.p = person(s.cam, { coat: true });
    s.txt = head(root, CAPS.home[0], CX, 330, { size: 84, weight: 400 });
  },
  draw(t) {
    const s = this, n = 'home', D = s.dur;
    zoomTo(s.cam, lerp(1.06, 1.0, EZ.out(clamp(t / D))), 500, 1200);
    const op = R(t, .05, 1.0, 'io');
    T(s.door, 80, 560, 1); s.door.setAttribute('transform', `translate(80 560) scale(${lerp(1, .2, op).toFixed(3)} 1)`);
    s.pl.sway(t);
    const wk = R(t, .35, 2.1, 'io'), x = lerp(150, 470, wk);
    const moving = wk > 0 && wk < 1 ? 1 : 0;
    const w = walk((x - 150) / 42, Math.min(1, Math.sin(Math.PI * wk) * 1.6) * moving);
    const ex = R(t, 2.4, 1.2, 'io');
    const br = Math.sin(Math.PI * ex);
    s.p.pose(Object.assign({}, w, { breath: br, head: lerp(3, -4, ex), eyes: t > 2.5 ? 1 : blink(t, 2), smile: lerp(.1, .8, ex) }));
    T(s.p.root, x, 1745 - 420 * 1.3, 1.3);
    O(s.p.root, R(t, .15, .25));
    kin(s.txt, t, at(n, 0) - .2, 1e9, 30, .6);
  }
};

// =============== POUR: close on the counter ===============
function tiles(p, x0, y0, w, h, size, col, line) {
  const grp = g(p);
  el('rect', { x: x0, y: y0, width: w, height: h, fill: col }, grp);
  for (let x = x0; x <= x0 + w; x += size) el('line', { x1: x, y1: y0, x2: x, y2: y0 + h, stroke: line, 'stroke-width': 3 }, grp);
  for (let y = y0; y <= y0 + h; y += size * .5) el('line', { x1: x0, y1: y, x2: x0 + w, y2: y, stroke: line, 'stroke-width': 3 }, grp);
  return grp;
}
SC.pour = {
  fadeIn: '#E4EBE2',
  build(root) {
    const s = this;
    s.cam = g(root);
    tiles(s.cam, -100, -100, W + 200, 1560, 160, '#E1E8DF', '#EDF1EB');
    el('circle', { cx: 540, cy: 300, r: 380, fill: '#F3F1EA', stroke: '#C9B79E', 'stroke-width': 18 }, s.cam);
    el('circle', { cx: 760, cy: 900, r: 500, fill: 'url(#gSpot)', opacity: .7 }, s.cam);
    el('rect', { x: -100, y: 1360, width: W + 200, height: 700, fill: '#EEE7DB' }, s.cam);
    el('rect', { x: -100, y: 1360, width: W + 200, height: 16, fill: '#DCD2C3' }, s.cam);
    s.dap = dapple(s.cam, 14, 8, [0, 500, 1080, 900], '#5E6F5A', .08);
    s.sprig = plant(s.cam, .7, 8); T(s.sprig.root, 960, 1360, .75);
    s.b = bottle(s.cam); T(s.b.root, 330, 1362, 1.25);
    s.c = cup(s.cam); T(s.c.root, 720, 1362, 1.25);
    s.stream = el('path', { d: '', fill: 'none', stroke: '#A9C6CC', 'stroke-width': 11, 'stroke-linecap': 'round' }, s.cam);
    // her hand steadies the cup
    s.hand = g(s.cam);
    el('path', { d: 'M1120 1180 C 1000 1170 930 1185 880 1205 L 880 1265 C 940 1262 1010 1262 1120 1270 Z', fill: P.top }, s.hand);
    el('path', { d: 'M880 1200 C 846 1196 820 1204 808 1222 C 800 1240 812 1262 836 1266 L 884 1266 Z', fill: P.skin }, s.hand);
    el('path', { d: 'M812 1232 C 798 1236 794 1250 806 1256', fill: 'none', stroke: P.skinS, 'stroke-width': 4, 'stroke-linecap': 'round' }, s.hand);
    s.txt = head(root, CAPS.pour[0], CX, 330, { size: 92, weight: 400 });
  },
  draw(t) {
    const s = this, n = 'pour', D = s.dur;
    zoomTo(s.cam, lerp(1.0, 1.05, EZ.sine(clamp(t / D))), 600, 1200);
    s.dap.move(t); s.sprig.sway(t);
    T(s.hand, lerp(220, 0, R(t, 0, .6, 'out')), 0);
    const nx = 330 + 84 * 1.25, ny = 1362 - 464 * 1.25;
    s.stream.setAttribute('d', `M${nx} ${ny} C ${nx + 170} ${ny - 50} ${690} ${ny + 90} ${720} ${1362 - 175 * 1.25}`);
    const p0 = at(n, 0) - .1;
    strokeReveal(s.stream, R(t, p0, .35, 'out')); O(s.stream, win(t, p0, p0 + 1.2, .05, .25));
    s.c.level(.5 * R(t, p0 + .1, 1.2));
    kin(s.txt, t, at(n, 0) - .2, 1e9, 30, .5);
  }
};

// =============== GARGLE: at the mirror; twenty seconds; let the day go ===============
SC.gargle = {
  fadeIn: '#E4EBE2',
  build(root) {
    const s = this;
    s.cam = g(root);
    tiles(s.cam, -100, -100, W + 200, 1380, 150, '#E1E8DF', '#EDF1EB');
    // round mirror with a timer ring around it
    s.mx = 800; s.my = 760;
    el('circle', { cx: s.mx, cy: s.my, r: 214, fill: '#D4C3AA' }, s.cam);
    linear('gMirror', [[0, '#F4F6F3'], [1, '#DCE5E2']], 1, 1);
    el('circle', { cx: s.mx, cy: s.my, r: 196, fill: 'url(#gMirror)' }, s.cam);
    el('path', { d: `M${s.mx - 110} ${s.my + 40} L ${s.mx + 30} ${s.my - 100} M${s.mx - 80} ${s.my + 90} L ${s.mx + 70} ${s.my - 60}`, stroke: '#fff', 'stroke-width': 10, opacity: .6, 'stroke-linecap': 'round' }, s.cam);
    s.ring = el('circle', { cx: s.mx, cy: s.my, r: 238, fill: 'none', stroke: B.sageD, 'stroke-width': 9, 'stroke-linecap': 'round', transform: `rotate(-90 ${s.mx} ${s.my})` }, s.cam);
    s.count = text(s.cam, '20', s.mx, s.my + 44, { font: FONT.cg, size: 140, fill: B.sageD, weight: 400 });
    s.sec = caps(s.cam, 'SECONDS', s.mx, s.my + 96, { size: 22, ls: 6 });
    // counter, sink, bottle, plant
    el('rect', { x: 600, y: 1180, width: 600, height: 40, rx: 10, fill: '#EEE7DB' }, s.cam);
    el('path', { d: 'M640 1220 L 1100 1220 L 1080 1300 Q 870 1330 660 1300 Z', fill: '#E4DCCE' }, s.cam);
    el('rect', { x: 600, y: 1300, width: 600, height: 700, fill: '#D9CCB9' }, s.cam);
    el('rect', { x: -100, y: 1280, width: 700, height: 700, fill: '#DCD2C3' }, s.cam);
    el('path', { d: 'M 980 1180 L 980 1120 Q 980 1100 1000 1100 L 1040 1100', fill: 'none', stroke: '#C8C0B2', 'stroke-width': 12, 'stroke-linecap': 'round' }, s.cam);
    s.b = bottle(s.cam); T(s.b.root, 700, 1180, .5);
    s.pl = plant(s.cam, .6, 11); T(s.pl.root, 1060, 1180, .55);
    el('rect', { x: 0, y: 1740, width: W, height: 180, fill: '#D3C6B3' }, s.cam);
    s.p = person(s.cam); s.px = 440; s.py = 1745 - 420 * 1.3; s.ps = 1.3;
    T(s.p.root, s.px, s.py, s.ps);
    s.cupG = cup(s.p.holdF); T(s.cupG.root, 22, 36, .34); s.cupG.level(.5);
    s.bub = g(s.cam); const br = rng(14);
    s.bubL = Array.from({ length: 18 }, () => ({ e: el('circle', { r: 4, fill: 'none', stroke: '#7FA2AC', 'stroke-width': 2.4 }, s.bub), x: br() * 36 - 18, sp: .8 + br(), r: 3 + br() * 6, ph: br() }));
    s.drops = Array.from({ length: 6 }, () => el('path', { d: 'M0 -12 C 5 -3 7 2 0 7 C -7 2 -5 -3 0 -12 Z', fill: '#A9C6CC' }, s.cam));
    // the day's dust lifting away
    s.dust = g(s.cam); const dr = rng(52);
    s.motes = Array.from({ length: 46 }, () => ({ e: el('circle', { r: 2 + dr() * 4, fill: '#E9DCC2' }, s.dust), x: 360 + dr() * 300, y: 700 + dr() * 500, vx: 40 + dr() * 140, vy: -60 - dr() * 160, o: .3 + dr() * .4, d: dr() * .6 }));
    s.t1 = head(root, CAPS.gargle[0], CX, 330, { size: 80, weight: 400 });
    s.t2 = head(root, CAPS.gargle[1], CX, 330, { size: 84, weight: 400, italic: true, fill: B.sageD });
  },
  draw(t) {
    const s = this, n = 'gargle', D = s.dur;
    zoomTo(s.cam, lerp(1.04, 1.0, EZ.out(clamp(t / D))), 600, 1000);
    s.pl.sway(t);
    const g0 = at(n, 0), g1 = at(n, 1);
    const sip = R(t, 0, .7, 'io') * (1 - R(t, .9, .5, 'io'));     // cup to the lips, then down
    const back = R(t, 1.0, .5, 'io') * (1 - R(t, g1 - .35, .4, 'io'));  // head back while gargling
    const lean = R(t, g1 - .3, .5, 'io') * (1 - R(t, g1 + .9, .7, 'io'));
    const tilt = -4 - back * 26 + lean * 16 + sip * -8;
    const relax = R(t, g1 + .9, .8, 'io');
    // hand: chest height, to the lips during the sip
    const mouthL = [54, -352], chest = [62, -230];
    const tx = lerp(chest[0], mouthL[0] + 6, sip), ty = lerp(chest[1], mouthL[1] + 14, sip);
    s.p.pose({ armF: ik(tx - 4, ty + 284), armB: [-6, 10], head: tilt, lean: lean * 10, eyes: back > .3 || relax > .3 ? 1 : blink(t, 1), smile: lerp(.25, .9, relax), holdTilt: -sip * 30, breath: relax * Math.sin(Math.PI * relax) });
    // timer around the mirror
    const tk = R(t, g0, (g1 - .2) - g0, 'lin');
    O(s.ring, win(t, g0 - .1, D, .3, .4)); strokeReveal(s.ring, tk);
    s.count.textContent = String(Math.max(0, Math.round(20 * (1 - tk))));
    O(s.count, win(t, g0, g1 + .6, .3, .5)); O(s.sec, win(t, g0, g1 + .6, .3, .5));
    // bubbles at the mouth while the head is back
    const [mx, my] = wpt(s.p.mouthPt);
    s.bubL.forEach((b, i) => {
      const ph = (t * b.sp + b.ph) % 1;
      b.e.setAttribute('cx', (mx + 6 + b.x * .6 + Math.sin(ph * 7 + i) * 5).toFixed(1));
      b.e.setAttribute('cy', (my - 10 - ph * 120).toFixed(1));
      b.e.setAttribute('r', b.r.toFixed(1)); O(b.e, back * (1 - ph) * .9);
    });
    const dk = clamp((t - g1 + .05) / .8);
    s.drops.forEach((d, i) => { const p = clamp(dk * 1.6 - i * .12); T(d, mx + 20 + (i - 2.5) * 6, my + 20 + p * 240); O(d, p > 0 && p < 1 ? .9 * (1 - p) : 0); });
    // dust around her, then lifting off into the light
    const go = R(t, g1 - .1, 2.2, 'in');
    s.motes.forEach(m => {
      const k = clamp(go * 1.4 - m.d);
      m.e.setAttribute('cx', (m.x + Math.sin(t + m.y) * 8 + m.vx * k * 3).toFixed(1));
      m.e.setAttribute('cy', (m.y + m.vy * k * 3).toFixed(1));
      O(m.e, (m.o + .3) * Math.sin(Math.PI * k));
    });
    kin(s.t1, t, g0 - .2, g1 - .35, 30, .5);
    kin(s.t2, t, g1 - .1, 1e9, 30, .5);
  }
};

// =============== BREATHE: full figure in the window light ===============
SC.breathe = {
  fadeIn: '#F6EEDF',
  build(root) {
    const s = this;
    linear('gWallB', [[0, '#F6EFE3'], [1, '#EEE2D0']]);
    bg(root, 'url(#gWallB)');
    s.cam = g(root);
    s.win = windowArch(s.cam, 520, 420, 470, 1060, { sky: '#E6EEE9' });
    el('circle', { cx: 820, cy: 700, r: 200, fill: '#FFF6E2', opacity: .95, filter: blurF('blurS', 40) }, s.win.view);
    s.tree = g(s.win.view, { opacity: .55 });
    for (let i = 0; i < 8; i++) el('ellipse', { cx: 560 + i * 60, cy: 560 + (i % 3) * 80, rx: 90, ry: 60, fill: '#AFC2AE', filter: blurF('blurT', 14) }, s.tree);
    el('rect', { x: 0, y: 1690, width: W, height: 230, fill: '#E2D5C2' }, s.cam);
    el('path', { d: 'M520 1690 L 990 1690 L 1180 1920 L 330 1920 Z', fill: '#FFF4DE', opacity: .55, filter: blurF('blurB', 22) }, s.cam);
    s.pl = plant(s.cam, 1, 3); T(s.pl.root, 980, 1690, 1.0);
    s.beams = sunBeams(s.cam, 700, 380, 6, 30, 1900, 80, .5);
    s.dap = dapple(s.cam, 18, 6, [0, 500, 600, 1200]);
    s.glow = el('circle', { cx: 400, cy: 1000, r: 10, fill: 'url(#gSpot)', opacity: 0 }, s.cam);
    s.p = person(s.cam); T(s.p.root, 330, 1690 - 420 * 1.32, 1.32);
    s.txt = head(root, CAPS.breathe[0], CX, 300, { size: 96, weight: 400, italic: true });
  },
  draw(t) {
    const s = this, n = 'breathe', D = s.dur;
    zoomTo(s.cam, lerp(1.1, 1.0, EZ.out(clamp(t / D))), 450, 1100);
    s.beams.move(t * 1.3); s.dap.move(t); s.pl.sway(t);
    const inh = R(t, .5, 1.8, 'io'), exh = R(t, 2.5, 1.0, 'io');
    const br = inh * (1 - exh * .7);
    s.p.pose({ breath: br * 1.4, head: -4 - br * 8, eyes: 1, smile: .85, armF: [4 + br * 4, 10], armB: [-6, 10] });
    O(s.glow, .6 * br); s.glow.setAttribute('r', (200 + br * 500).toFixed(1));
    kin(s.txt, t, at(n, 0) - .2, 1e9, 30, .8);
  }
};

// =============== PRODUCT: the real bottle, in sunlight ===============
const PS_H = 900 / 768, PS_F = 900 / 768;
SC.product = {
  fadeIn: '#EDE8E0',
  build(root) {
    const s = this;
    bg(root, B.paper);
    s.bgImg = g(root, { filter: blurF('blurBG', 30), opacity: .55 });
    image(s.bgImg, '01_hero_bottle_stone_countertop.jpg', -1100, 0, 3440, 1920);
    el('rect', { width: W, height: H, fill: '#F2EDE4', opacity: .45 }, root);
    s.wm = wordmark(root, CX + 20, 330, 120, { weight: 300 });
    s.dtr = caps(root, 'DAILY THROAT RINSE', CX, 400, { fill: '#4c5a50', size: 24, ls: 9 });
    const fx = 60, fy = 470, fw = 960, fh = 900;
    s.cl = clipRect(fx, fy, fw, fh, 40);
    s.card = g(root, { 'clip-path': s.cl.url });
    s.camA = g(s.card); image(s.camA, '01_hero_bottle_stone_countertop.jpg', fx + fw / 2 - 689 * PS_H, fy, 1376 * PS_H, fh);
    s.camB = g(s.card); image(s.camB, '08_botanical_ingredients_flatlay.jpg', fx + fw / 2 - 689 * PS_F, fy, 1376 * PS_F, fh);
    s.dap = dapple(s.card, 22, 12, [fx, fy, fw, fh], '#3E4A38', .16);
    s.sheen = el('rect', { x: -400, y: fy, width: 260, height: fh, fill: '#FFF7E8', opacity: .22, filter: blurF('blurB', 22) }, s.card);
    s.sub = head(root, CAPS.product[1], CX, 1470, { size: 62, italic: true, weight: 400, fill: B.sageD });
    s.trio = text(root, CAPS.product[2], CX, 1470, { font: FONT.cg, size: 54, weight: 500, fill: B.ink, ls: 1 });
  },
  draw(t) {
    const s = this, n = 'product', D = s.dur;
    const ir = R(t, 0, 1.1, 'out');
    const w = lerp(300, 960, ir), h = lerp(300, 900, ir);
    s.cl.r.setAttribute('x', (CX - w / 2).toFixed(1)); s.cl.r.setAttribute('width', w.toFixed(1));
    s.cl.r.setAttribute('y', (920 - h / 2).toFixed(1)); s.cl.r.setAttribute('height', h.toFixed(1));
    s.cl.r.setAttribute('rx', lerp(150, 40, ir).toFixed(1));
    zoomTo(s.camA, lerp(1.12, 1.0, EZ.out(clamp(t / 5))), CX, 900);
    const sw = R(t, at(n, 2) - .4, .9, 'io');
    O(s.camB, sw); zoomTo(s.camB, lerp(1.08, 1.0, clamp((t - at(n, 2)) / 4)), CX, 900);
    s.dap.move(t * 1.2);
    s.sheen.setAttribute('x', (-400 + R(t, .6, 2.2, 'io') * 1700).toFixed(1));
    kin(s.wm, t, at(n, 0) - .25, 1e9, 24, .6); kin(s.dtr, t, at(n, 0), 1e9, 14, .6);
    kin(s.sub, t, at(n, 1) - .15, at(n, 2) - .3, 30, .5);
    kin(s.trio, t, at(n, 2) - .05, 1e9, 30, .5);
  }
};

// =============== END: come home to your breath ===============
SC.end = {
  fadeIn: '#F1ECE3',
  build(root) {
    const s = this;
    radial('gEnd', [[0, '#F5F1EA'], [1, '#E6DFD3']]);
    el('rect', { width: W, height: H, fill: 'url(#gEnd)' }, root);
    s.dap = dapple(root, 20, 31, [0, 0, 1080, 1920], '#6B6250', .07);
    s.mark = ensoMark(root, 300); T(s.mark.root, CX, 560);
    s.wm = wordmark(root, CX + 18, 830, 104, { weight: 300 });
    s.dtr = caps(root, 'DAILY THROAT RINSE', CX, 896, { fill: '#4c5a50', size: 23, ls: 9 });
    s.tag = head(root, CAPS.end[0], CX, 1060, { size: 70, italic: true, weight: 400, fill: B.sageD });
    s.btn = g(root);
    el('rect', { x: CX - 300, y: 1170, width: 600, height: 112, rx: 56, fill: B.forest }, s.btn);
    text(s.btn, CAPS.end[1].replace(/\.$/, ''), CX, 1242, { font: FONT.sans, size: 40, fill: '#F1EEE7', weight: 500, ls: .5 });
    s.batch = caps(root, 'BATCH 001  ·  EARLY ACCESS', CX, 1360, { size: 23, ls: 6, fill: '#6b6660' });
  },
  draw(t) {
    const s = this, n = 'end', D = s.dur;
    s.dap.move(t);
    strokeReveal(s.mark.ring, R(t, 0, 1.1, 'io'));
    s.mark.set(lerp(300, 50, R(t, .5, 1.4, 'out')), Math.sin(t * 1.0) * .4);
    kin(s.wm, t, .4, 1e9, 20, .7); kin(s.dtr, t, .6, 1e9, 14, .7);
    kin(s.tag, t, at(n, 0) - .15, 1e9, 30, .6);
    const b = R(t, at(n, 1) - .15, .5, 'out');
    O(s.btn, R(t, at(n, 1) - .15, .25));
    T(s.btn, CX * (1 - lerp(.9, 1, b)), 1226 * (1 - lerp(.9, 1, b)), lerp(.9, 1, b));
    kin(s.batch, t, at(n, 1) + .3, 1e9, 14, .5);
  }
};

// ================= runtime =================
let FADEI;
function init() {
  const svg = document.getElementById('svg');
  DEFS = buildDefs(svg);
  ORDER.forEach(n => { SC[n] = SC[n] || {}; });
  ORDER.forEach(n => {
    const root = g(svg, { style: 'display:none' });
    SC[n].root = root;
    SC[n].dur = TIM[n].duration + (n === ORDER[ORDER.length - 1] ? END_HOLD : 0);
    if (SC[n].build) SC[n].build(root);
  });
  FADEI = el('rect', { width: W, height: H, fill: B.paper, opacity: 0 }, svg);
}
function renderFrame(name, t) {
  ORDER.forEach(n => SC[n].root.style.display = n === name ? '' : 'none');
  const s = SC[name];
  if (s.draw) s.draw(t);
  FADEI.setAttribute('fill', s.fadeIn || B.paper);
  O(FADEI, name === ORDER[0] ? 0 : 1 - R(t, 0, .35, 'lin'));
}
