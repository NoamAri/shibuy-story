// shibui brand film: 8 scenes. Uses engine.js helpers. Timing comes from TIM (sentence cues).
FONT.he = "'Frank Ruhl Libre', serif";
FONT.hs = "'Heebo', sans-serif";
FONT.cg = "'Cormorant Garamond', serif";
const B = {
  paper: '#EDE8E0', paper2: '#E4DDD1', ink: '#262322', water: '#34495A', sage: '#8FA593', sageD: '#5E7D67',
  sageL: '#DDE5DC', forest: '#1F2D24', stone: '#D8D3C8', warm: '#F1E8DA', glass: '#BFD3D6',
};
const SC = {};
let DEFS;
const ORDER = ['open', 'monk', 'noise', 'ugai', 'product', 'ritual', 'blends', 'end'].filter(n => TIM[n]);
const END_HOLD = 3.0;
const IMG = 'brand/img/';
const EN = (typeof CAPS !== 'undefined' && CAPS._lang === 'en');
const L = (he, en) => EN ? en : he;

// ---------- helpers ----------
function at(name, i, f = 0) { const tm = TIM[name]; return tm.cues[i] + tm.durs[i] * f; }
function endOf(name, i) { const tm = TIM[name]; return tm.cues[i] + tm.durs[i]; }
function bg(root, fill) { return el('rect', { width: W, height: H, fill }, root); }
function zoomTo(e, k, cx, cy) { T(e, cx * (1 - k), cy * (1 - k), k); }
function rtl(e) { if (!EN) e.setAttribute('direction', 'rtl'); return e; }
function htext(p, s, x, y, o = {}) { return rtl(text(p, s, x, y, Object.assign({ font: EN ? FONT.cg : FONT.he, size: 56, weight: EN ? 500 : 400, fill: B.ink }, o))); }
function image(p, file, x, y, w, h, o = {}) {
  return el('image', Object.assign({ href: IMG + file, x, y, width: w, height: h, preserveAspectRatio: 'xMidYMid slice' }, o), p);
}
function pill(p, s, x, y, o = {}) {
  const grp = g(p);
  const size = o.size || 32, w = o.w || (s.length * size * .56 + 96);
  el('rect', { x: x - w / 2, y: y - 30, width: w, height: 60, rx: 30, fill: o.bg || '#FBF8F2', opacity: o.bgo === undefined ? .9 : o.bgo }, grp);
  el('circle', { cx: EN ? x - w / 2 + 30 : x + w / 2 - 30, cy: y, r: 6, fill: o.dot || B.sageD }, grp);
  rtl(text(grp, s, EN ? x + 10 : x - 10, y + 11, { font: FONT.hs, size, weight: 400, fill: o.fill || B.ink, anchor: 'middle' }));
  return grp;
}
function radial(id, stops) {
  const l = el('radialGradient', { id, cx: .5, cy: .5, r: .5 }, DEFS);
  stops.forEach(([o, c, a = 1]) => el('stop', { offset: o, 'stop-color': c, 'stop-opacity': a }, l));
}
function linear(id, stops, x2 = 0, y2 = 1) {
  const l = el('linearGradient', { id, x1: 0, y1: 0, x2, y2 }, DEFS);
  stops.forEach(([o, c, a = 1]) => el('stop', { offset: o, 'stop-color': c, 'stop-opacity': a }, l));
}
function clipCircle(r) { const id = uid('cc'); const c = el('clipPath', { id }, DEFS); el('circle', { cx: 0, cy: 0, r }, c); return `url(#${id})`; }

// the shibui mark: open enso + water. Native box is -300..300.
function waveD(level, ph, amp = 35) {
  let d = `M-300 ${level + amp * Math.sin((-300 + 90) / 330 * Math.PI + ph)}`;
  for (let x = -290; x <= 300; x += 10) d += ` L${x} ${(level + amp * Math.sin((x + 90) / 330 * Math.PI + ph)).toFixed(1)}`;
  return d + ' L300 320 L-300 320 Z';
}
function ensoMark(p, size, o = {}) {
  const root = g(p), inner = g(root);
  T(inner, 0, 0, size / 600);
  const ring = el('path', { d: 'M129.3 -246.1 A278 278 0 1 1 -24.2 -276.9', fill: 'none', stroke: o.ink || B.ink, 'stroke-width': 23, 'stroke-linecap': 'round' }, inner);
  const wg = g(inner, { 'clip-path': clipCircle(246) });
  const water = el('path', { d: waveD(50, 0), fill: o.water || B.water }, wg);
  return {
    root, ring, water,
    set(level = 50, ph = 0, amp = 35) { water.setAttribute('d', waveD(level, ph, amp)); },
  };
}
function wordmark(p, x, y, size, o = {}) {
  return text(p, 'shibui', x, y, { font: FONT.cg, size, weight: o.weight || 400, ls: size * .3, fill: o.fill || B.ink, anchor: o.anchor || 'middle' });
}
function adult(p, col = '#7D8C83', hair = B.ink, o = {}) {
  const root = g(p), inner = g(root);
  el('ellipse', { cx: -14, cy: 0, rx: 13, ry: 5, fill: B.ink }, inner);
  el('ellipse', { cx: 14, cy: 0, rx: 13, ry: 5, fill: B.ink }, inner);
  el('path', { d: 'M-24 -2 L-22 -70 L22 -70 L24 -2 Z', fill: o.legs || '#4A4F52' }, inner);
  el('path', { d: 'M-36 -66 C -38 -120 -30 -160 -18 -176 Q 0 -184 18 -176 C 30 -160 38 -120 36 -66 Q 0 -58 -36 -66 Z', fill: col }, inner);
  el('circle', { cx: 0, cy: -202, r: 24, fill: C.skin }, inner);
  el('path', { d: o.long ? 'M-26 -198 C -30 -236 30 -236 26 -198 C 28 -180 26 -168 22 -160 L18 -200 C 8 -214 -10 -214 -18 -200 L-22 -160 C -26 -168 -28 -180 -26 -198 Z' : 'M-25 -204 C -26 -234 26 -234 25 -204 C 16 -216 -14 -218 -25 -204 Z', fill: hair }, inner);
  return { root, inner, walk(ph, amp = 1) { T(inner, 0, -Math.abs(Math.sin(ph * Math.PI)) * 5 * amp); } };
}
function particles(p, n, seed, col = '#FFFFFF', rmax = 4) {
  const grp = g(p); const rr = rng(seed);
  const ps = Array.from({ length: n }, () => ({ e: el('circle', { r: 1 + rr() * rmax, fill: col }, grp), x: rr() * 1920, y: rr() * 1080, vx: -20 + rr() * 60, vy: -14 + rr() * 22, f: .3 + rr(), ph: rr() * 6.28, o: .25 + rr() * .6 }));
  return {
    grp, ps, draw(t, density = 1, fx) {
      ps.forEach((q, i) => {
        let x = ((q.x + t * q.vx + 30 * Math.sin(t * q.f + q.ph)) % 1920 + 1920) % 1920;
        let y = ((q.y + t * q.vy + 24 * Math.cos(t * q.f * .8 + q.ph)) % 1080 + 1080) % 1080;
        q.e.setAttribute('cx', x.toFixed(1)); q.e.setAttribute('cy', y.toFixed(1));
        let o = (i / ps.length < density ? 1 : 0) * q.o;
        if (fx) o *= fx(x, y);
        q.e.setAttribute('opacity', o.toFixed(3));
      });
    }
  };
}
function vertJP(p, s, x, y, size, o = {}) {
  const grp = g(p);
  [...s].forEach((ch, i) => text(grp, ch, x, y + i * size * 1.08, Object.assign({ font: FONT.thin, size, fill: B.ink, baseline: 'middle' }, o)));
  return grp;
}
function cup(p) {
  const root = g(p);
  const cid = uid('cup'); const cl = el('clipPath', { id: cid }, DEFS);
  el('path', { d: 'M-80 -190 L80 -190 L66 0 L-66 0 Z' }, cl);
  el('ellipse', { cx: 0, cy: 6, rx: 90, ry: 12, fill: B.ink, opacity: .08 }, root);
  el('path', { d: 'M-80 -190 L80 -190 L66 0 L-66 0 Z', fill: '#FFFFFF', opacity: .35 }, root);
  const liq = el('rect', { x: -90, y: 0, width: 180, height: 0, fill: B.glass, opacity: .85, 'clip-path': `url(#${cid})` }, root);
  const surf = el('ellipse', { cx: 0, cy: 0, rx: 70, ry: 7, fill: '#E3EEF0', opacity: 0, 'clip-path': `url(#${cid})` }, root);
  el('path', { d: 'M-80 -190 L80 -190 L66 0 L-66 0 Z', fill: 'none', stroke: '#9DB0A6', 'stroke-width': 4, 'stroke-linejoin': 'round' }, root);
  [-150, -115, -80].forEach((y, i) => el('line', { x1: 40 + i * 0, y1: y, x2: 58, y2: y, stroke: '#9DB0A6', 'stroke-width': 3 }, root));
  el('path', { d: 'M-62 -176 L-54 -20', stroke: '#fff', 'stroke-width': 8, opacity: .55, 'stroke-linecap': 'round' }, root);
  return {
    root, level(k) {
      const top = -180 * k;
      liq.setAttribute('y', top.toFixed(1)); liq.setAttribute('height', (-top).toFixed(1));
      surf.setAttribute('cy', top.toFixed(1)); surf.setAttribute('rx', (66 + 14 * k).toFixed(1)); O(surf, k > .02 ? .9 : 0);
    }
  };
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
  return { root, mark: m, nozzle: [84, -464] };
}

// ================= 1. OPEN =================
SC.open = {
  build(root) {
    const s = this;
    radial('gOpenBg', [[0, '#F4F0E9'], [1, '#E6E0D5']]);
    el('rect', { width: W, height: H, fill: 'url(#gOpenBg)' }, root);
    s.cam = g(root);
    s.kanji = text(s.cam, '渋', 960, 700, { font: FONT.brush, size: 820, fill: B.ink });
    s.mark = ensoMark(s.cam, 330); T(s.mark.root, 960, 430);
    s.wm = wordmark(s.cam, 975, 720, 92, { weight: 300 });
    s.t1 = htext(s.cam, L('יופי שקט', 'Quiet beauty'), 960, 840, EN ? { size: 70, weight: 400, italic: true } : { size: 62, weight: 400 });
    s.t2 = rtl(text(s.cam, L('פשוט  ·  מאופק  ·  עמוק', 'SIMPLE   ·   SUBTLE   ·   DEEP'), 960, 905, EN ? { font: FONT.cg, size: 28, weight: 500, fill: B.sageD, ls: 7 } : { font: FONT.hs, size: 32, weight: 300, fill: B.sageD, ls: 2 }));
  },
  draw(t) {
    const s = this, n = 'open', D = s.dur;
    zoomTo(s.cam, lerp(1.0, 1.06, EZ.sine(clamp(t / D))), 960, 520);
    const ring = R(t, .35, 1.7, 'io');
    strokeReveal(s.mark.ring, ring); O(s.mark.ring, ring > 0 ? 1 : 0);
    const fill = R(t, 1.5, 1.9, 'out');
    s.mark.set(lerp(330, 50, fill), Math.sin(t * .9) * .35 + (1 - fill) * 2, 35 * (0.6 + .4 * fill));
    O(s.kanji, .045 * R(t, .2, 2.5) * (1 - R(t, D - 1.2, 1)));
    T(s.kanji, 0, -t * 6);
    O(s.wm, R(t, at(n, 0) - .2, 1.0, 'out')); T(s.wm, 0, (1 - R(t, at(n, 0) - .2, 1.0, 'out')) * 16);
    O(s.t1, R(t, at(n, 1) - .1, .9, 'out'));
    O(s.t2, R(t, at(n, 1, .45), .9, 'out'));
    T(s.t2, 0, (1 - R(t, at(n, 1, .45), .9, 'out')) * 12);
  }
};

// ================= 2. MONK =================
SC.monk = {
  fadeOut: '#1B2630',
  build(root) {
    const s = this;
    bg(root, 'url(#gSky)');
    s.cam = g(root);
    s.sun = el('circle', { cx: 560, cy: 330, r: 64, fill: '#F1DDB4', opacity: .9 }, s.cam);
    s.far = g(s.cam); s.mid = g(s.cam); s.near = g(s.cam);
    mountains(s.far, [[[[-200, 560], [200, 430], [560, 520], [940, 300], [1320, 470], [1700, 390], [2120, 500]], 'url(#gMtn1)']]);
    mountains(s.mid, [[[[-200, 720], [300, 610], [700, 660], [1120, 540], [1500, 620], [2120, 570]], 'url(#gMtn2)']]);
    mountains(s.near, [[[[-200, 880], [400, 820], [800, 790], [1160, 700], [1500, 740], [2120, 760]], 'url(#gMtn3)']]);
    el('path', { d: 'M120 1000 C 500 930 820 850 1100 730', stroke: '#8E9A84', 'stroke-width': 20, fill: 'none', 'stroke-linecap': 'round', opacity: .55 }, s.near);
    s.h = hut(s.near, 1.15); s.h.root.setAttribute('transform', 'translate(1190 728) scale(1.15)');
    s.smoke = el('path', { d: '', fill: 'none', stroke: '#F4F1EA', 'stroke-width': 5, 'stroke-linecap': 'round', opacity: 0 }, s.near);
    const pn = pine(s.near, 1, '#3F4A3B'); pn.setAttribute('transform', 'translate(1420 745) scale(2.5)');
    s.walker = monk(s.near);
    s.mist = el('rect', { x: -200, y: 640, width: 2400, height: 200, fill: '#F3EFE6', opacity: .35 }, s.cam);
    s.name = vertJP(root, '良寛', 1760, 170, 74, { fill: B.ink });
    s.years = text(root, '1758 – 1831', 1760, 380, { font: FONT.cg, size: 30, fill: '#5b5752', ls: 2 });
    s.nightR = el('rect', { width: W, height: H, fill: '#16212B' }, root);
    s.stars = g(root); const rr = rng(11);
    s.starL = Array.from({ length: 70 }, () => el('circle', { cx: rr() * 1920, cy: rr() * 520, r: .8 + rr() * 2, fill: '#F4EFE0', opacity: .3 + rr() * .6 }, s.stars));
    s.glow = el('circle', { cx: 640, cy: 330, r: 330, fill: 'url(#gMoonGlow)' }, root);
    s.moon = el('circle', { cx: 640, cy: 330, r: 92, fill: '#F2ECDC' }, root);
    s.enso = el('path', { d: 'M705 135 A210 210 0 1 1 610 123', fill: 'none', stroke: '#EDE6D4', 'stroke-width': 7, 'stroke-linecap': 'round', opacity: 0 }, root);
    s.hutGlow = el('circle', { cx: 1190 + 34 * 1.15, cy: 728 - 39 * 1.15, r: 60, fill: 'url(#gMoonGlow)', opacity: 0 }, root);
  },
  draw(t) {
    const s = this, n = 'monk', D = s.dur;
    const push = R(t, at(n, 1) - .4, 5.5, 'sine');
    zoomTo(s.cam, lerp(1.0, 1.32, push), 1190, 650);
    T(s.far, -t * 4, 0); T(s.mid, -t * 8, 0); T(s.near, -t * 14, 0);
    const wk = clamp((t - .2) / (at(n, 1) - .2));
    T(s.walker.root, lerp(250, 1090, EZ.sine(wk)), lerp(990, 742, EZ.sine(wk)), lerp(.62, .36, wk));
    s.walker.walk(t * 1.5, wk < 1 ? 1 : 0);
    O(s.walker.root, 1 - R(t, at(n, 1) + .2, .6));
    O(s.name, R(t, at(n, 0, .55), .9) * (1 - R(t, at(n, 1, .3), .8)));
    O(s.years, R(t, at(n, 0, .7), .9) * (1 - R(t, at(n, 1, .3), .8)));
    let sd = 'M1150 560'; const sk = R(t, at(n, 1, .25), 2.5, 'out');
    for (let i = 1; i <= 14; i++) sd += ` L${(1150 + Math.sin(i * .7 + t * 1.3) * 10 * i / 6).toFixed(1)} ${(560 - i * 16 * sk).toFixed(1)}`;
    s.smoke.setAttribute('d', sd); O(s.smoke, .5 * sk * (1 - R(t, at(n, 2) + 1, 1)));
    const night = R(t, at(n, 2) - .3, 2.2, 'sine');
    O(s.nightR, night * .78); O(s.stars, night); O(s.sun, 1 - night);
    const mr = R(t, at(n, 2) + .3, 2.4, 'out');
    O(s.moon, mr); O(s.glow, mr); s.moon.setAttribute('cy', (330 + (1 - mr) * 60).toFixed(1)); s.glow.setAttribute('cy', (330 + (1 - mr) * 60).toFixed(1));
    O(s.hutGlow, night * .9);
    const hk = 1190 + 34 * 1.15, hy = 728 - 39 * 1.15, k = lerp(1.0, 1.32, push);
    s.hutGlow.setAttribute('cx', (1190 * (1 - k) + (hk - t * 14) * k).toFixed(1)); s.hutGlow.setAttribute('cy', (650 * (1 - k) + hy * k).toFixed(1));
    const ek = R(t, at(n, 2, .55), 2.2, 'io');
    O(s.enso, ek > 0 ? .85 : 0); strokeReveal(s.enso, ek);
  },
  capDark(t) { return t > at('monk', 2) + .6; }
};

// ================= 3. NOISE =================
SC.noise = {
  fadeIn: '#1B2630',
  build(root) {
    const s = this;
    linear('gCity', [[0, '#D9DCDC'], [1, '#B8BEC1']]);
    bg(root, 'url(#gCity)');
    s.cam = g(root);
    const rr = rng(21);
    const layer = (col, base, hmin, hmax, wmin, wmax, win) => {
      const grp = g(s.cam); let x = -300; const wins = [];
      while (x < 3200) {
        const w = wmin + rr() * (wmax - wmin), h = hmin + rr() * (hmax - hmin);
        el('rect', { x, y: base - h, width: w, height: h + 300, fill: col }, grp);
        if (win) for (let yy = base - h + 26; yy < base - 30; yy += 38) for (let xx = x + 16; xx < x + w - 24; xx += 30) wins.push(el('rect', { x: xx, y: yy, width: 14, height: 20, fill: '#E9EDEA', opacity: .18 }, grp));
        x += w + 8 + rr() * 30;
      }
      return { grp, wins };
    };
    s.L1 = layer('#AAB2B7', 700, 240, 460, 90, 200);
    s.L2 = layer('#8F9AA1', 780, 200, 380, 110, 220, true);
    s.train = g(s.cam);
    el('rect', { x: 0, y: -46, width: 1300, height: 76, rx: 30, fill: '#5E6A72' }, s.train);
    for (let i = 0; i < 26; i++) el('rect', { x: 40 + i * 48, y: -30, width: 30, height: 24, rx: 4, fill: '#DCE3E2', opacity: .8 }, s.train);
    el('rect', { x: 0, y: 18, width: 1300, height: 6, fill: '#3F474D' }, s.train);
    s.L3 = layer('#717E87', 900, 150, 300, 140, 260, true);
    el('rect', { x: -400, y: 880, width: 3000, height: 300, fill: '#8B959A' }, s.cam);
    s.kids = [0, 1, 2, 3].map(i => child(s.cam, ['#C9A7A0', '#8FA7B8', '#D6B77C', '#A9B79F'][i]));
    s.haze = el('rect', { width: W, height: H, fill: '#C9CDCB', opacity: 0 }, root);
    s.dust = particles(root, 260, 3, '#FFFFFF', 3.5);
    s.door = g(s.cam);
    el('rect', { x: 1640, y: 600, width: 170, height: 290, fill: '#5B5146' }, s.door);
    s.doorLight = el('rect', { x: 1655, y: 615, width: 140, height: 275, fill: '#F3E3C2' }, s.door);
    for (let i = 1; i < 4; i++) el('line', { x1: 1655 + i * 35, y1: 615, x2: 1655 + i * 35, y2: 890, stroke: '#B79F80', 'stroke-width': 3 }, s.door);
    for (let i = 1; i < 6; i++) el('line', { x1: 1655, y1: 615 + i * 46, x2: 1795, y2: 615 + i * 46, stroke: '#B79F80', 'stroke-width': 3 }, s.door);
    s.mom = adult(s.cam, '#7F8E86', B.ink, { long: true });
    s.kid = child(s.cam, '#C9A7A0');
    s.warm = el('rect', { width: W, height: H, fill: '#F1E8DA', opacity: 0 }, root);
  },
  draw(t) {
    const s = this, n = 'noise', D = s.dur;
    const t2 = at(n, 2);
    const k = lerp(1, 1.04, clamp(t / t2)) * lerp(1, 2.4, R(t, t2 + 1.6, D - t2 - 1.4, 'in'));
    zoomTo(s.cam, k, 1725, 760);
    const pan = Math.min(t, t2) ;
    T(s.L1.grp, -pan * 10, 0); T(s.L2.grp, -pan * 20, 0); T(s.L3.grp, -pan * 34, 0);
    const tt = at(n, 1);
    const tr = clamp((t - tt + .2) / 2.4);
    T(s.train, lerp(2000, -1500, EZ.io(tr)), 760); O(s.train, tr > 0 && tr < 1 ? 1 : 0);
    const off = R(t, at(n, 1, .28), .6);
    [s.L2, s.L3].forEach((L, li) => { const rr = rng(40 + li); L.wins.forEach(w => { const on = rr() < .55 * off; w.setAttribute('opacity', on ? (.55 + .3 * Math.sin(t * 3 + rr() * 6)).toFixed(2) : .16); w.setAttribute('fill', on ? '#F4E9C8' : '#E9EDEA'); }); });
    const kk = clamp((t - at(n, 1, .5)) / 3.2);
    s.kids.forEach((c, i) => { T(c.root, lerp(-120 - i * 90, 2100 - i * 90, kk), 975, .95); c.hop(t * 2.4 + i * .3, 1); O(c.root, kk > 0 && kk < 1 ? 1 : 0); });
    const air = .25 + .75 * R(t, at(n, 1, .7), 1.8);
    s.dust.draw(t, air * (1 - R(t, t2 + 1.5, 1.5)));
    O(s.haze, .3 * R(t, at(n, 1, .7), 1.8) * (1 - R(t, t2 + .5, 2)));
    const fw = clamp((t - t2 + .3) / 3.3);
    T(s.mom.root, lerp(1000, 1690, EZ.sine(fw)), 893, .82); s.mom.walk(t * 1.8, fw < 1 ? 1 : 0);
    T(s.kid.root, lerp(900, 1610, EZ.sine(fw)), 893, .9); s.kid.hop(t * 2, fw < 1 ? .6 : 0);
    O(s.mom.root, R(t, t2 - .3, .5)); O(s.kid.root, R(t, t2 - .3, .5));
    O(s.doorLight, .75 + .25 * R(t, t2, 1.5));
    O(s.warm, R(t, D - 1.0, .9, 'in'));
  }
};

// ================= 4. UGAI =================
SC.ugai = {
  fadeIn: '#F1E8DA',
  build(root) {
    const s = this;
    bg(root, B.warm);
    s.cam = g(root);
    el('rect', { x: 0, y: 820, width: W, height: 260, fill: '#DCCBAE' }, s.cam);
    for (let i = 0; i < 8; i++) el('line', { x1: i * 280, y1: 820, x2: i * 280 - 120, y2: 1080, stroke: '#C9B48F', 'stroke-width': 3 }, s.cam);
    el('rect', { x: 0, y: 812, width: W, height: 10, fill: '#B89D74' }, s.cam);
    // doorway with outside behind
    s.outside = g(s.cam);
    el('rect', { x: 180, y: 230, width: 420, height: 590, fill: '#B9C0C3' }, s.outside);
    s.outDust = particles(s.outside, 70, 8, '#FFFFFF', 3);
    const oc = el('clipPath', { id: 'outClip' }, DEFS); el('rect', { x: 180, y: 230, width: 420, height: 590 }, oc);
    s.outside.setAttribute('clip-path', 'url(#outClip)');
    s.panel = g(s.cam);
    el('rect', { x: 0, y: 0, width: 210, height: 590, fill: '#F8F2E6' }, s.panel);
    for (let i = 1; i < 3; i++) el('line', { x1: i * 70, y1: 0, x2: i * 70, y2: 590, stroke: '#A88E6A', 'stroke-width': 4 }, s.panel);
    for (let i = 1; i < 7; i++) el('line', { x1: 0, y1: i * 84, x2: 210, y2: i * 84, stroke: '#A88E6A', 'stroke-width': 4 }, s.panel);
    el('rect', { x: 0, y: 0, width: 210, height: 590, fill: 'none', stroke: '#7A5A3C', 'stroke-width': 10 }, s.panel);
    el('rect', { x: 165, y: 220, width: 450, height: 14, fill: '#7A5A3C' }, s.cam);
    el('rect', { x: 165, y: 220, width: 14, height: 600, fill: '#7A5A3C' }, s.cam);
    el('rect', { x: 600, y: 220, width: 14, height: 600, fill: '#7A5A3C' }, s.cam);
    // bamboo spout and stone basin (tsukubai)
    s.basin = g(s.cam);
    el('ellipse', { cx: 1240, cy: 822, rx: 200, ry: 18, fill: B.ink, opacity: .1 }, s.basin);
    el('path', { d: 'M1060 700 C 1060 800 1110 822 1240 822 C 1370 822 1420 800 1420 700 Z', fill: '#9C9A92' }, s.basin);
    el('ellipse', { cx: 1240, cy: 700, rx: 180, ry: 30, fill: '#7F7D76' }, s.basin);
    s.pool = el('ellipse', { cx: 1240, cy: 702, rx: 160, ry: 24, fill: '#8FB0BA' }, s.basin);
    s.ripples = [0, 1, 2].map(() => el('ellipse', { cx: 1240, cy: 702, rx: 10, ry: 2, fill: 'none', stroke: '#E4EEF0', 'stroke-width': 3 }, s.basin));
    el('path', { d: 'M1560 470 L1300 520', stroke: '#9DAE73', 'stroke-width': 30, 'stroke-linecap': 'round' }, s.basin);
    el('path', { d: 'M1560 470 L1300 520', stroke: '#B6C48C', 'stroke-width': 10, 'stroke-linecap': 'round', opacity: .7 }, s.basin);
    el('line', { x1: 1560, y1: 455, x2: 1560, y2: 820, stroke: '#8A9A63', 'stroke-width': 26 }, s.basin);
    s.stream = el('path', { d: 'M1300 522 C 1280 560 1262 620 1252 700', fill: 'none', stroke: '#C7DCE0', 'stroke-width': 9, 'stroke-linecap': 'round' }, s.basin);
    s.mom = adult(s.cam, '#7F8E86', B.ink, { long: true });
    s.kid = child(s.cam, '#C9A7A0');
    s.cupK = g(s.cam);
    el('path', { d: 'M-16 -26 L16 -26 L12 0 L-12 0 Z', fill: '#E7F0F1', stroke: '#9DB0A6', 'stroke-width': 3 }, s.cupK);
    s.bub = g(s.cam); s.bubL = Array.from({ length: 16 }, () => el('circle', { r: 5, fill: 'none', stroke: '#8FB0BA', 'stroke-width': 2.5 }, s.bub));
    // title
    s.dim = el('rect', { width: W, height: H, fill: B.warm, opacity: 0 }, root);
    s.title = g(root);
    s.jp = vertJP(s.title, 'うがい', 1240, 250, 150, { fill: B.ink });
    htext(s.title, L('אוּגַאי', 'ugai'), 760, 520, EN ? { size: 150, weight: 400, italic: true } : { size: 120, weight: 400 });
    text(s.title, L('ugai  ·  gargling on coming home', 'GARGLING ON COMING HOME'), 760, 600, EN ? { font: FONT.cg, size: 28, fill: B.sageD, ls: 7, weight: 500 } : { font: FONT.cg, size: 36, italic: true, fill: B.sageD, ls: 1 });
    // threshold: outside / inside
    s.split = g(root);
    el('rect', { x: 0, y: 0, width: 960, height: H, fill: '#B3BBBF' }, s.split);
    el('rect', { x: 960, y: 0, width: 960, height: H, fill: '#F4EDE2' }, s.split);
    s.splitDust = particles(s.split, 190, 17, '#FFFFFF', 3.4);
    el('rect', { x: 940, y: 0, width: 40, height: H, fill: '#7A5A3C' }, s.split);
    s.calm = [0, 1, 2].map(i => el('circle', { cx: 1440, cy: 540, r: 10, fill: 'none', stroke: B.sage, 'stroke-width': 3 }, s.split));
    s.splitMark = ensoMark(s.split, 150, { ink: B.ink }); T(s.splitMark.root, 1440, 540);
  },
  draw(t) {
    const s = this, n = 'ugai', D = s.dur;
    zoomTo(s.cam, lerp(1, 1.06, clamp(t / at(n, 2))), 900, 600);
    const op = R(t, .2, 1.6, 'io');
    T(s.panel, lerp(390, 180, op), 230);
    s.outDust.draw(t, 1);
    const en = clamp((t - .9) / 2.6);
    T(s.mom.root, lerp(390, 860, EZ.sine(en)), 812, .95); s.mom.walk(t * 1.8, en < 1 ? 1 : 0);
    T(s.kid.root, lerp(330, 720, EZ.sine(clamp(en * 1.1))), 812, 1.25); s.kid.hop(t * 2, en < 1 ? .6 : 0);
    // water
    const ww = R(t, at(n, 1) - .2, .6);
    O(s.stream, .9 * ww * (1 - R(t, at(n, 3) - .4, .4)));
    s.ripples.forEach((r, i) => { const ph = ((t * .7 + i / 3) % 1); r.setAttribute('rx', (10 + ph * 150).toFixed(1)); r.setAttribute('ry', (2 + ph * 22).toFixed(1)); O(r, ww * (1 - ph) * .8); });
    // child gargles
    const gk = R(t, at(n, 1, .6), .4);
    const kx = lerp(330, 720, EZ.sine(clamp(en * 1.1)));
    T(s.cupK, kx + 30, 812 - 118 * 1.25); O(s.cupK, gk * (1 - R(t, at(n, 2) + .3, .4)));
    const rr = rng(4);
    s.bubL.forEach((b, i) => { const ph = (t * .9 + rr()) % 1; b.setAttribute('cx', (kx + 10 + Math.sin(ph * 9 + i) * 14).toFixed(1)); b.setAttribute('cy', (812 - 140 * 1.25 - ph * 120).toFixed(1)); b.setAttribute('r', (3 + rr() * 6).toFixed(1)); O(b, gk * (1 - ph) * (1 - R(t, at(n, 2) + .3, .4))); });
    // title
    const tk = win(t, at(n, 2) - .2, at(n, 3) + .2, .7, .5);
    O(s.dim, tk * .82); O(s.title, tk); T(s.title, 0, (1 - R(t, at(n, 2) - .2, .9, 'out')) * 18);
    // threshold
    const sk = R(t, at(n, 3) - .3, .8);
    O(s.split, sk);
    s.splitDust.draw(t * 1.4, 1, (x) => x < 930 ? 1 : 0);
    s.calm.forEach((c, i) => { const ph = ((t * .35 + i / 3) % 1); c.setAttribute('r', (120 + ph * 260).toFixed(1)); O(c, (1 - ph) * .5); });
    s.splitMark.set(50, Math.sin(t * .9) * .35);
  }
};

// ================= 5. PRODUCT =================
const PS = 1080 / 768, PX = (1920 - 1376 * PS) / 2;
SC.product = {
  build(root) {
    const s = this;
    s.cam = g(root);
    image(s.cam, '01_hero_bottle_stone_countertop.jpg', PX, 0, 1376 * PS, 1080);
    linear('gShadeR', [[0, '#000', 0], [1, '#000', .0]], 1, 0);
    s.bug = g(root);
    const m = ensoMark(s.bug, 58); T(m.root, 1834, 92); s.bugMark = m;
    wordmark(s.bug, 1786, 104, 34, { anchor: 'end' });
    s.head = g(root);
    htext(s.head, L('שטיפת גרון יומית', 'Daily Throat Rinse'), 1460, 214, EN ? { size: 70, weight: 400 } : { size: 68, weight: 400 });
    text(s.head, L('DAILY THROAT RINSE', 'INSPIRED BY JAPANESE UGAI'), EN ? 1460 : 1490, 262, { font: FONT.cg, size: 24, ls: 6, fill: '#4c5a50', weight: 500 });
    s.pills = [[L('0% אלכוהול', '0% alcohol'), 340], [L('בלי צריבה', 'No sting'), 415], [L('עדינה לכל המשפחה', 'Gentle for the whole family'), 490]].map(([w, y]) => pill(root, w, EN ? 1460 : 1490, y, EN ? { size: 26, w: 400 } : { size: 30, w: 330 }));
    s.lbl = g(root);
    s.l1 = el('path', { d: '', stroke: B.ink, 'stroke-width': 2, fill: 'none' }, s.lbl);
    s.l2 = el('path', { d: '', stroke: B.ink, 'stroke-width': 2, fill: 'none' }, s.lbl);
    s.d1 = el('circle', { r: 6, fill: B.sageD }, s.lbl); s.d2 = el('circle', { r: 6, fill: B.sageD }, s.lbl);
    s.tx1 = htext(s.lbl, L('בקבוק זכוכית', 'Glass bottle'), 0, 0, { size: EN ? 46 : 44, anchor: 'middle' });
    s.tx2 = htext(s.lbl, L('כוס מזיגה רב־פעמית', 'Reusable glass cup'), 0, 0, { size: EN ? 46 : 44, anchor: 'middle' });
  },
  draw(t) {
    const s = this, n = 'product', D = s.dur;
    const z1 = lerp(1.0, 1.07, EZ.sine(clamp(t / at(n, 2)))), z2 = R(t, at(n, 2) - .4, 3.2, 'io');
    const k = lerp(z1, 1.34, z2), cx = lerp(961, 1060, z2), cy = lerp(600, 640, z2);
    zoomTo(s.cam, k, cx, cy);
    const P = (sx, sy) => [cx * (1 - k) + k * (PX + sx * PS), cy * (1 - k) + k * (sy * PS)];
    O(s.bug, R(t, .4, 1) * (1 - z2));
    s.bugMark.set(50, Math.sin(t * .9) * .35);
    O(s.head, R(t, at(n, 0, .25), 1, 'out') * (1 - R(t, at(n, 2) - .5, .5))); T(s.head, 0, (1 - R(t, at(n, 0, .25), 1, 'out')) * 14);
    [.02, .32, .6].forEach((f, i) => { const a = R(t, at(n, 1, f), .6, 'out'); O(s.pills[i], a * (1 - R(t, at(n, 2) - .5, .5))); T(s.pills[i], (1 - a) * 30, 0); });
    const lk = R(t, at(n, 2, .2), .8, 'out');
    O(s.lbl, lk);
    const [bx, by] = P(612, 380), [ux, uy] = P(922, 500);
    s.l1.setAttribute('d', `M${bx} ${by} L${bx - 110} ${by - 110} L${bx - 250} ${by - 110}`);
    s.d1.setAttribute('cx', bx); s.d1.setAttribute('cy', by);
    s.tx1.setAttribute('x', bx - 180); s.tx1.setAttribute('y', by - 128);
    s.l2.setAttribute('d', `M${ux} ${uy} L${ux + 90} ${uy - 110} L${ux + 230} ${uy - 110}`);
    s.d2.setAttribute('cx', ux); s.d2.setAttribute('cy', uy);
    s.tx2.setAttribute('x', ux + 160); s.tx2.setAttribute('y', uy - 128);
    strokeReveal(s.l1, lk); strokeReveal(s.l2, R(t, at(n, 2, .45), .8, 'out'));
    O(s.tx2, R(t, at(n, 2, .45), .8, 'out')); O(s.d2, R(t, at(n, 2, .45), .3));
  }
};

// ================= 6. RITUAL =================
SC.ritual = {
  build(root) {
    const s = this;
    linear('gRit', [[0, '#EEF1EC'], [1, '#DCE4DA']]);
    bg(root, 'url(#gRit)');
    s.cam = g(root);
    s.glow = el('circle', { cx: 1190, cy: 610, r: 10, fill: 'url(#gSpot)', opacity: 0 }, root);
    s.b = bottle(s.cam); T(s.b.root, 760, 860, 1);
    s.c = cup(s.cam); T(s.c.root, 1190, 860, 1);
    s.stream = el('path', { d: '', fill: 'none', stroke: '#A9C6CC', 'stroke-width': 9, 'stroke-linecap': 'round' }, s.cam);
    s.timer = el('circle', { cx: 1190, cy: 770, r: 170, fill: 'none', stroke: B.sageD, 'stroke-width': 5, 'stroke-linecap': 'round', transform: 'rotate(-90 1190 770)' }, s.cam);
    s.secs = text(s.cam, '20″', 1190, 560, { font: FONT.cg, size: 64, fill: B.sageD, weight: 500 });
    s.bub = g(s.cam); s.bubL = Array.from({ length: 22 }, () => el('circle', { r: 4, fill: 'none', stroke: '#7FA2AC', 'stroke-width': 2.4 }, s.bub));
    s.drops = g(s.cam); s.dropL = Array.from({ length: 6 }, () => el('path', { d: 'M0 -14 C 6 -4 8 2 0 8 C -8 2 -6 -4 0 -14 Z', fill: '#A9C6CC' }, s.drops));
    s.breath = el('circle', { cx: 1190, cy: 760, r: 10, fill: 'none', stroke: B.sage, 'stroke-width': 3 }, s.cam);
    s.steps = [[L('מוזגים', 'Pour'), '1'], [L('מגרגרים 20 שניות', 'Gargle 20 sec'), '2'], [L('יורקים', 'Spit'), '3'], [L('נושמים', 'Breathe'), '4']].map(([w, nn], i) => {
      const grp = g(root), x = EN ? 360 + i * 400 : 1560 - i * 380;
      text(grp, nn, x, 140, { font: FONT.hs, size: 54, fill: B.ink, weight: 300 });
      rtl(text(grp, w, x, 192, EN ? { font: FONT.cg, size: 34, fill: B.ink, weight: 500, ls: 1 } : { font: FONT.hs, size: 30, fill: B.ink, weight: 400 }));
      const ul = el('line', { x1: x - 70, y1: 216, x2: x + 70, y2: 216, stroke: B.sageD, 'stroke-width': 3, 'stroke-linecap': 'round' }, grp);
      return { grp, ul };
    });
  },
  draw(t) {
    const s = this, n = 'ritual', D = s.dur;
    zoomTo(s.cam, lerp(1, 1.05, clamp(t / D)), 960, 700);
    const step = t < at(n, 1) - .1 ? 0 : t < at(n, 2) - .1 ? 1 : t < at(n, 3) - .1 ? 2 : 3;
    s.steps.forEach((st, i) => { O(st.grp, R(t, .2 + i * .08, .5) * (i === step ? 1 : .32)); O(st.ul, i === step ? 1 : 0); });
    // 1 pour
    const pk = R(t, at(n, 0) - .4, 1.4, 'io');
    const [nx, ny] = [760 + 84, 860 - 464];
    s.stream.setAttribute('d', `M${nx} ${ny} C ${nx + 140} ${ny - 30} ${1160} ${ny + 60} ${1190} ${690}`);
    strokeReveal(s.stream, R(t, at(n, 0) - .4, .5, 'out')); O(s.stream, win(t, at(n, 0) - .4, at(n, 1) - .3, .1, .3));
    const lvl = .62 * pk * (1 - R(t, at(n, 2) - .1, .8, 'in'));
    s.c.level(lvl);
    // 2 gargle: timer ring and bubbles
    const tk = R(t, at(n, 1), endOf(n, 1) - at(n, 1) + .5, 'lin');
    O(s.timer, win(t, at(n, 1) - .1, at(n, 2), .3, .3)); strokeReveal(s.timer, tk);
    O(s.secs, win(t, at(n, 1), at(n, 2), .3, .3));
    const bk = win(t, at(n, 1), at(n, 2) - .1, .3, .3); const rr = rng(6);
    s.bubL.forEach((b, i) => { const ph = (t * 1.3 + rr()) % 1; const x0 = 1190 - 55 + rr() * 110; b.setAttribute('cx', (x0 + Math.sin(ph * 8 + i) * 6).toFixed(1)); b.setAttribute('cy', (860 - 180 * lvl - ph * 150).toFixed(1)); b.setAttribute('r', (2 + rr() * 6).toFixed(1)); O(b, bk * (1 - ph)); });
    // 3 spit: drops fall
    const dk = clamp((t - at(n, 2) + .1) / 1.1);
    s.dropL.forEach((d, i) => { const p = clamp(dk * 1.6 - i * .12); T(d, 1190 + (i - 2.5) * 14, 880 + p * 140); O(d, p > 0 && p < 1 ? .9 * (1 - p) : 0); });
    // 4 breathe
    const br = R(t, at(n, 3) - .2, 2.4, 'out');
    s.breath.setAttribute('r', (60 + br * 520).toFixed(1)); O(s.breath, (1 - br) * .9 * (br > 0 ? 1 : 0));
    s.glow.setAttribute('r', (40 + br * 700).toFixed(1)); O(s.glow, br * .7);
  }
};

// ================= 7. BLENDS =================
SC.blends = {
  build(root) {
    const s = this;
    s.cam = g(root);
    s.photo = image(s.cam, '08_botanical_ingredients_flatlay.jpg', PX, 0, 1376 * PS, 1080);
    s.veil = el('rect', { width: W, height: H, fill: '#F1EEE7', opacity: 0 }, root);
    s.tag = g(root);
    text(s.tag, 'IN DEVELOPMENT', 960, 150, { font: FONT.cg, size: 28, ls: 8, fill: B.sageD, weight: 500 });
    s.items = [['salt', 'מלח ים', 'Sea Salt', 'Clean & mineral'], ['tea', 'תה ירוק', 'Green Tea', 'Soft herbal tea'], ['mint', 'מנטה וקסיליטול', 'Mint & Xylitol', 'Smooth & cool'], ['ectoin', 'אקטואין', 'Ectoin', 'Ultra mild'], ['citrus', 'הדרים', 'Citrus', 'Light citrus']].map(([f, he, en, taste], i) => {
      const x = EN ? 330 + i * 315 : 1590 - i * 315, y = 470, grp = g(root);
      const inner = g(grp, { transform: `translate(${x} ${y})` });
      const im = g(inner, { 'clip-path': clipCircle(128) });
      image(im, `ing_${f}.jpg`, -140, -140, 280, 280);
      const ring = el('circle', { cx: 0, cy: 0, r: 140, fill: 'none', stroke: B.sage, 'stroke-width': 3 }, inner);
      const hi = el('circle', { cx: 0, cy: 0, r: 154, fill: 'none', stroke: B.sageD, 'stroke-width': 5, opacity: 0 }, inner);
      text(grp, '0' + (i + 1), x, y + 205, { font: FONT.cg, size: 34, fill: B.sageD, weight: 500 });
      htext(grp, L(he, en), x, y + 258, { size: EN ? 44 : 42 });
      text(grp, EN ? taste : en, x, y + 298, { font: FONT.cg, size: 28, italic: true, fill: '#5b5752' });
      return { grp, inner, hi };
    });
    s.vote = g(root);
    el('rect', { x: 760, y: 104, width: 400, height: 64, rx: 32, fill: B.forest }, s.vote);
    rtl(text(s.vote, L('ההצבעה פתוחה', 'Voting is open'), 960, 148, { font: FONT.hs, size: 32, fill: '#F1EEE7', weight: 400 }));
  },
  draw(t) {
    const s = this, n = 'blends', D = s.dur;
    const k = lerp(1.0, 1.1, EZ.sine(clamp(t / D)));
    T(s.cam, 960 * (1 - k), 540 * (1 - k), k, 0);
    s.cam.setAttribute('transform', s.cam.getAttribute('transform') + ` rotate(${(t * .12).toFixed(3)} 960 540)`);
    const vk = R(t, at(n, 1) - .5, .9);
    O(s.veil, vk * .9);
    O(s.tag, R(t, at(n, 0, .3), .8) * (1 - R(t, at(n, 1) - .5, .5)));
    [.0, .17, .36, .66, .84].forEach((f, i) => {
      const a = R(t, at(n, 1, f) - .1, .7, 'out');
      O(s.items[i].grp, a); T(s.items[i].inner, 0, (1 - a) * 26, 1);
      s.items[i].inner.setAttribute('transform', `translate(${EN ? 330 + i * 315 : 1590 - i * 315} ${470 + (1 - a) * 26}) scale(${lerp(.9, 1, a).toFixed(3)})`);
    });
    const vs = at(n, 2) - .2;
    O(s.vote, R(t, vs, .6, 'out'));
    const cyc = t > vs ? Math.floor((t - vs) / .45) % 5 : -1;
    s.items.forEach((it, i) => O(it.hi, (i === cyc && t < D - .9) ? 1 : 0));
  }
};

// ================= 8. END =================
SC.end = {
  build(root) {
    const s = this;
    radial('gEndBg', [[0, '#F4F0E9'], [1, '#E6E0D5']]);
    el('rect', { width: W, height: H, fill: 'url(#gEndBg)' }, root);
    s.line = g(root);
    htext(s.line, L('עשרים שניות של שקט.', 'Twenty seconds of quiet.'), 960, 500, { size: EN ? 96 : 84, weight: 400 });
    s.line2 = htext(root, L('כל יום.', 'Every day.'), 960, 615, { size: EN ? 96 : 84, weight: 400, fill: B.sageD, italic: EN });
    s.lock = g(root);
    s.mark = ensoMark(s.lock, 230); T(s.mark.root, 670, 450);
    wordmark(s.lock, 1100, 492, 124, { weight: 300 });
    s.sub = g(root);
    rtl(text(s.sub, L('שטיפת גרון יומית  ·  DAILY THROAT RINSE', 'DAILY THROAT RINSE'), 960, 640, EN ? { font: FONT.cg, size: 30, weight: 500, fill: '#4c5a50', ls: 9 } : { font: FONT.hs, size: 32, weight: 300, fill: '#4c5a50', ls: 1 }));
    s.cta = g(root);
    el('rect', { x: 600, y: 730, width: 720, height: 84, rx: 42, fill: B.forest }, s.cta);
    rtl(text(s.cta, L('הצטרפו לרשימת ההמתנה  ·  אצווה 001', 'Join the waitlist   ·   Batch 001'), 960, 784, EN ? { font: FONT.sans, size: 32, fill: '#F1EEE7', weight: 400, ls: 1 } : { font: FONT.hs, size: 36, fill: '#F1EEE7', weight: 400 }));
  },
  draw(t) {
    const s = this, n = 'end', D = s.dur;
    const out1 = 1 - R(t, at(n, 1) - .8, .6);
    O(s.line, R(t, at(n, 0) - .2, .9, 'out') * out1); O(s.line2, R(t, at(n, 0, .55), .9, 'out') * out1);
    const lk = R(t, at(n, 1) - .3, 1.2, 'out');
    O(s.lock, lk); T(s.lock, 0, (1 - lk) * 16);
    strokeReveal(s.mark.ring, R(t, at(n, 1) - .3, 1.5, 'io'));
    s.mark.set(lerp(300, 50, R(t, at(n, 1) + .4, 1.6, 'out')), Math.sin(t * .9) * .35);
    O(s.sub, R(t, at(n, 1, .3), .9, 'out'));
    O(s.cta, R(t, at(n, 1, .55), .9, 'out')); T(s.cta, 0, (1 - R(t, at(n, 1, .55), .9, 'out')) * 14);
  }
};

// ================= captions + runtime =================
let FADEI, FADEO, CAPG, CAPR, CAPT;
function init() {
  const svg = document.getElementById('svg');
  DEFS = buildDefs(svg);
  ORDER.forEach(n => {
    const root = g(svg, { style: 'display:none' });
    SC[n].root = root;
    SC[n].dur = TIM[n].duration + (n === ORDER[ORDER.length - 1] ? END_HOLD : 0);
    SC[n].build(root);
  });
  CAPG = g(svg);
  CAPR = el('rect', { rx: 28, fill: '#FBF8F2', opacity: .86 }, CAPG);
  CAPT = [0, 1].map(() => el('text', EN ? { 'font-family': FONT.sans, 'font-size': 36, 'font-weight': 400, fill: B.ink, 'text-anchor': 'middle', 'letter-spacing': .3 } : { 'font-family': FONT.hs, 'font-size': 40, 'font-weight': 400, fill: B.ink, 'text-anchor': 'middle', direction: 'rtl' }, CAPG));
  FADEI = el('rect', { width: W, height: H, fill: B.paper, opacity: 0 }, svg);
  FADEO = el('rect', { width: W, height: H, fill: B.paper, opacity: 0 }, svg);
}
function splitCap(s) {
  if (s.length <= (EN ? 58 : 44)) return [s];
  const mid = s.length / 2; let best = -1, bd = 1e9;
  for (let i = 0; i < s.length; i++) if (s[i] === ' ') { const sc = Math.abs(i - mid) - (/[.,:]/.test(s[i - 1]) ? 8 : 0); if (sc < bd) { bd = sc; best = i; } }
  return [s.slice(0, best), s.slice(best + 1)];
}
function renderFrame(name, t) {
  ORDER.forEach(n => SC[n].root.style.display = n === name ? '' : 'none');
  const s = SC[name];
  s.draw(t);
  const tm = TIM[name], caps = CAPS[name] || [];
  let idx = -1;
  for (let i = 0; i < tm.cues.length; i++) if (t >= tm.cues[i] - .05) idx = i;
  let o = 0;
  if (idx >= 0 && caps[idx]) {
    const t0 = tm.cues[idx], t1 = idx + 1 < tm.cues.length ? tm.cues[idx + 1] - .1 : s.dur - .5;
    o = Math.min(R(t, t0 - .05, .3, 'out'), 1 - R(t, t1 - .3, .3, 'in'));
    const lines = splitCap(caps[idx]);
    CAPT.forEach((te, i) => { te.textContent = lines[i] || ''; });
    const y0 = lines.length === 1 ? 1000 : 972;
    CAPT[0].setAttribute('x', 960); CAPT[0].setAttribute('y', y0);
    CAPT[1].setAttribute('x', 960); CAPT[1].setAttribute('y', y0 + 54);
    const w = Math.max(...CAPT.map(te => te.textContent ? te.getComputedTextLength() : 0)) + 84;
    const h = lines.length === 1 ? 78 : 132;
    CAPR.setAttribute('x', 960 - w / 2); CAPR.setAttribute('width', w);
    CAPR.setAttribute('y', (lines.length === 1 ? 948 : 918)); CAPR.setAttribute('height', h);
    const dark = s.capDark ? s.capDark(t) : false;
    CAPR.setAttribute('fill', dark ? '#1E2A33' : '#FBF8F2');
    CAPT.forEach(te => te.setAttribute('fill', dark ? '#F1EEE7' : B.ink));
  }
  O(CAPG, o);
  const first = name === ORDER[0], last = name === ORDER[ORDER.length - 1];
  FADEI.setAttribute('fill', s.fadeIn || B.paper); FADEO.setAttribute('fill', s.fadeOut || B.paper);
  O(FADEI, 1 - R(t, 0, first ? .8 : .5, 'lin'));
  O(FADEO, R(t, s.dur - (last ? 1.6 : .5), last ? 1.6 : .5, 'lin'));
}
