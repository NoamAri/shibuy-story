// Hebrew version: 7 scenes, captions instead of narration
FONT.he = "'Frank Ruhl Libre', serif";
FONT.hs = "'Heebo', sans-serif";
FONT.lat = "'Newsreader', serif";
const SC = {};
let DEFS;
const ORDER = ['meaning', 'birth', 'road', 'hut', 'kite', 'thief', 'essence'];
const END_HOLD = 3.0;

function camPush(s, t, dur, k0 = 1, k1 = 1.035, cx = 960, cy = 540) { const k = lerp(k0, k1, clamp(t / dur)); T(s.cam, cx * (1 - k), cy * (1 - k), k); }
function zoomTo(e, k, cx, cy) { T(e, cx * (1 - k), cy * (1 - k), k); }
function bg(root, fill) { return el('rect', { width: W, height: H, fill }, root); }
function chip(p, s, x, y, o = {}) {
  const grp = g(p);
  const size = o.size || 30;
  const w = o.w || (s.length * size * .52 + 60);
  el('rect', { x: x - w / 2, y: y - 32, width: w, height: 64, rx: 32, fill: o.bg || C.cream, opacity: o.bgo === undefined ? .92 : o.bgo }, grp);
  text(grp, s, x, y + 10, { font: FONT.hs, size, weight: 500, fill: o.fill || C.sumi });
  return grp;
}
function htext(p, s, x, y, o = {}) { return text(p, s, x, y, Object.assign({ font: FONT.he, size: 56, weight: 400 }, o)); }
function strike(p, x1, x2, y) { return el('path', { d: `M${x1} ${y} L${x2} ${y - 6}`, stroke: '#B23A2B', 'stroke-width': 7, 'stroke-linecap': 'round' }, p); }
// position inside sentence i: start + fraction of its duration
function at(name, i, f = 0) { const tm = TIM[name]; return tm.cues[i] + tm.durs[i] * f; }

// ================= 1. MEANING =================
SC.meaning = {
  build(root) {
    const s = this;
    bg(root, 'url(#bgWarm)');
    s.cam = g(root);
    s.word = g(s.cam);
    heavy(text(s.word, '渋い', 960, 470, { font: FONT.thin, size: 260, fill: C.ink }), 4);
    s.wordHe = htext(s.word, 'שיבוי', 960, 600, { size: 84, weight: 500 });
    s.wordLat = text(s.word, 'shibui', 960, 665, { font: FONT.lat, size: 44, italic: true, weight: 300, fill: '#6b6660' });
    s.B = g(s.cam);
    s.bowl = teaBowl(s.B, 9); T(s.bowl.root, 960, 520, 1.25);
    s.lbls = [['שקט', 600, 300, 760, 400], ['פשוט, לא דל', 1340, 300, 1160, 400], ['מאופק', 600, 760, 760, 640], ['טבעי', 1340, 760, 1160, 640]].map(([w, x, y, ax, ay]) => {
      const grp = g(s.B);
      el('path', { d: `M${x < 960 ? x + 70 : x - 110} ${y - 14} L${ax} ${ay}`, stroke: C.sandD, 'stroke-width': 2.5, fill: 'none' }, grp);
      el('circle', { cx: ax, cy: ay, r: 7, fill: C.kaki }, grp);
      htext(grp, w, x, y, { size: 58 });
      return grp;
    });
    s.Dg = g(root);
    s.mt = mountains(s.Dg, [
      [[[0, 600], [300, 480], [520, 550], [760, 390], [1000, 520], [1240, 430], [1500, 520], [1720, 440], [1920, 520]], 'url(#gMtn1)'],
      [[[0, 720], [260, 610], [520, 660], [820, 560], [1100, 650], [1400, 580], [1700, 660], [1920, 610]], 'url(#gMtn2)'],
      [[[0, 840], [400, 760], [800, 800], [1200, 740], [1600, 800], [1920, 760]], 'url(#gMtn3)'],
    ]);
    s.walker = monk(s.Dg);
    s.floatW = ['פשוט', 'שקט', 'מאופק', 'טבעי', 'עדין', 'עמוק'].map(w => htext(root, w, 960, 500, { size: 60, fill: C.sumi }));
  },
  draw(t) {
    const s = this, n = 'meaning';
    const wk = R(t, .3, .9, 'out');
    O(s.word, wk * (1 - R(t, at(n, 0, .62), .5))); T(s.word, 0, (1 - wk) * 30);
    O(s.wordLat, R(t, at(n, 0, .3), .6));
    O(s.B, R(t, at(n, 0, .62), .8) * (1 - R(t, at(n, 3) - .1, .6)));
    O(s.lbls[0], R(t, at(n, 0, .85), .5));
    [[1, .05], [2, .45], [3, .72]].forEach(([i, f]) => O(s.lbls[i], R(t, at(n, 1, f), .5)));
    s.lbls.forEach(l => l.setAttribute('opacity', (+l.getAttribute('opacity') * (1 - R(t, at(n, 2) - .2, .5))).toFixed(3)));
    const z = R(t, at(n, 2), 4.4, 'sine') * (1 - R(t, at(n, 3) - .2, .8));
    zoomTo(s.cam, lerp(1, 2.3, z), 960, 400);
    O(s.bowl.crack, R(t, at(n, 2, .35), .8)); strokeReveal(s.bowl.crack, R(t, at(n, 2, .35), 2.4));
    s.floatW.forEach(w => O(w, 0));
    const dIn = R(t, at(n, 3) + .1, 1.4, 'out');
    O(s.Dg, dIn); s.mt.forEach((m, i) => T(m, 0, (1 - dIn) * (80 + i * 60)));
    const wkk = clamp((t - at(n, 3, .35)) / 4.5);
    O(s.walker.root, R(t, at(n, 3, .35), .6)); T(s.walker.root, lerp(1100, 860, wkk), 820, -.45, 0, .45);
    s.walker.walk(t * 1.6);
  }
};

// ================= 2. BIRTH =================
SC.birth = {
  build(root) {
    const s = this;
    s.port = g(root);
    bg(s.port, 'url(#gSky)');
    s.cam = g(s.port);
    mountains(s.cam, [[[[0, 480], [260, 410], [520, 460], [800, 390], [1100, 460], [1400, 400], [1700, 460], [1920, 430]], '#C3CBBE']]);
    el('rect', { x: 0, y: 520, width: W, height: 300, fill: 'url(#bgSea)' }, s.cam);
    s.waves = [0, 1, 2, 3].map(() => el('path', { d: '', stroke: '#E8EEF0', 'stroke-width': 3, fill: 'none', opacity: .55 }, s.cam));
    s.boats = [[1320, 600, 1], [1560, 650, .8], [1760, 585, .65]].map(([x, y, sc]) => {
      const b = g(s.cam);
      el('path', { d: 'M-70 0 Q 0 30 70 0 L58 -10 L-58 -10 Z', fill: '#6A4E38' }, b);
      el('line', { x1: 0, y1: -10, x2: 0, y2: -120, stroke: '#6A4E38', 'stroke-width': 4 }, b);
      el('rect', { x: -40, y: -118, width: 80, height: 92, fill: C.cream, opacity: .95 }, b);
      return [b, x, y, sc];
    });
    el('path', { d: 'M0 720 C 300 700 700 710 1100 730 C 1300 740 1500 760 1920 750 L1920 1080 L0 1080 Z', fill: '#D9C9A8' }, s.cam);
    el('path', { d: 'M0 780 C 400 760 900 775 1920 790 L1920 1080 L0 1080 Z', fill: '#CDBA94' }, s.cam);
    const house = (x, w, h, roof, wall = '#E9DCC4', base = 760) => {
      const hg = g(s.cam);
      el('rect', { x: x - w / 2, y: base - h, width: w, height: h, fill: wall }, hg);
      el('path', { d: `M${x - w / 2 - 18} ${base - h + 4} L${x} ${base - h - roof} L${x + w / 2 + 18} ${base - h + 4} Z`, fill: '#4E4A45' }, hg);
      el('rect', { x: x - 14, y: base - 44, width: 28, height: 44, fill: '#5A4A3A' }, hg);
      return hg;
    };
    [[180, 120, 80, 50], [330, 140, 90, 54], [480, 110, 76, 46], [1040, 120, 80, 48], [1180, 130, 86, 52]].forEach(a => house(...a));
    s.big = g(s.cam); s.big.appendChild(house(720, 230, 120, 70));
    const kura = g(s.big);
    el('rect', { x: 860, y: 600, width: 110, height: 160, fill: '#F4EFE6' }, kura);
    el('path', { d: 'M846 604 L915 560 L984 604 Z', fill: '#3A3631' }, kura);
    el('rect', { x: 860, y: 720, width: 110, height: 40, fill: '#5C5650' }, kura);
    s.title = g(root);
    text(s.title, '1758', 1720, 220, { font: FONT.lat, size: 150, weight: 300, anchor: 'end' });
    htext(s.title, 'איזומוזאקי, יפן', 1714, 290, { size: 46, anchor: 'end', weight: 500 });
    text(s.title, 'עיר נמל לחוף ים יפן', 1714, 345, { font: FONT.hs, size: 32, anchor: 'end', fill: '#5b5752' });
    s.pin = g(s.cam);
    el('path', { d: 'M0 0 C -26 -34 -26 -60 0 -60 C 26 -60 26 -34 0 0 Z', fill: C.kaki }, s.pin);
    el('circle', { cx: 0, cy: -40, r: 9, fill: C.cream }, s.pin);
    s.nameCard = g(s.cam);
    el('rect', { x: 540, y: 370, width: 360, height: 120, rx: 18, fill: C.cream }, s.nameCard);
    htext(s.nameCard, 'יאמאמוטו אייזו', 720, 425, { size: 44, weight: 500 });
    text(s.nameCard, 'נולד למשפחה עשירה', 720, 468, { font: FONT.hs, size: 24, fill: C.sandD, weight: 500 });
    s.boy = child(s.cam, C.indigoL); T(s.boy.root, 640, 820, 1.05);
    s.tags = [['הבן הבכור', 440, 640], ['היורש', 440, 720]].map(([w, x, y]) => chip(s.cam, w, x, y));
    s.road = g(root);
    bg(s.road, 'url(#bgWarm)');
    s.rc = g(s.road);
    mountains(s.rc, [[[[0, 580], [300, 520], [700, 560], [1100, 480], [1500, 540], [1920, 500]], 'url(#gMtn1)'], [[[0, 720], [500, 680], [1000, 700], [1400, 640], [1920, 680]], C.sageL]]);
    el('path', { d: 'M0 820 C 500 800 1000 810 1920 780 L1920 1080 L0 1080 Z', fill: C.sand }, s.rc);
    el('path', { d: 'M-20 860 C 500 840 1000 840 1500 800', stroke: '#C9B48E', 'stroke-width': 40, fill: 'none', 'stroke-linecap': 'round' }, s.rc);
    const hs = g(s.rc); el('rect', { x: 120, y: 740, width: 150, height: 100, fill: '#E9DCC4' }, hs); el('path', { d: 'M100 744 L195 690 L290 744 Z', fill: '#4E4A45' }, hs);
    const tp = g(s.rc);
    el('rect', { x: 1440, y: 760, width: 320, height: 28, fill: '#8C7A62' }, tp);
    [1480, 1560, 1640, 1720].forEach(x => el('rect', { x: x - 9, y: 650, width: 18, height: 110, fill: '#8B3A2E' }, tp));
    el('path', { d: 'M1390 660 C 1470 650 1520 600 1600 570 C 1680 600 1730 650 1810 660 L1790 672 L1410 672 Z', fill: '#3F3A35' }, tp);
    s.youth = child(s.rc, C.indigoL);
    s.young = monk(s.rc);
    s.ageTag = chip(s.road, 'בערך בגיל 18', 960, 220);
    s.names = g(root);
    bg(s.names, 'url(#bgWarm)');
    s.nmTitle = g(s.names);
    htext(s.nmTitle, 'ריוקאן טאיגו', 960, 200, { size: 104, weight: 500 });
    text(s.nmTitle, 'Ryōkan Taigu  ·  大愚良寛', 960, 268, { font: FONT.lat, size: 38, italic: true, weight: 300, fill: '#6b6660' });
    s.cards = [['良', 'טוב', 560], ['寛', 'רחב לב', 960], ['大愚', 'השוטה הגדול', 1360]].map(([k, e, x], i) => {
      const cg = g(s.names);
      el('rect', { x: x - 180, y: 340, width: 360, height: 380, rx: 26, fill: i === 2 ? '#E9D9C6' : C.cream }, cg);
      text(cg, k, x, 540, { font: FONT.jp, size: k.length > 1 ? 120 : 150, fill: [C.indigo, C.moss, C.kaki][i] });
      htext(cg, e, x, 650, { size: 50 });
      return cg;
    });
    s.bracket = g(s.names);
    el('path', { d: 'M400 750 Q 400 780 430 780 L1090 780 Q 1120 780 1120 750', stroke: C.sandD, 'stroke-width': 3, fill: 'none' }, s.bracket);
    htext(s.bracket, 'ריוקאן', 760, 830, { size: 34, fill: C.sandD });
    el('path', { d: 'M1200 750 Q 1200 780 1230 780 L1490 780 Q 1520 780 1520 750', stroke: C.sandD, 'stroke-width': 3, fill: 'none' }, s.bracket);
    htext(s.bracket, 'טאיגו', 1360, 830, { size: 34, fill: C.sandD });
  },
  draw(t) {
    const s = this, n = 'birth';
    s.waves.forEach((w, i) => w.setAttribute('d', wavyPath(0, 1920, 560 + i * 45, 5, 260 + i * 40, t * (1 + i * .3) + i)));
    s.boats.forEach(([b, x, y, sc], i) => T(b, x + Math.sin(t * .3 + i) * 10, y + Math.sin(t * 1.3 + i * 2) * 5, sc, Math.sin(t * 1.1 + i) * 2));
    O(s.port, 1 - R(t, at(n, 2) - .1, .7));
    O(s.title, R(t, at(n, 0) + .2, .8) * (1 - R(t, at(n, 1) - .4, .5)));
    const pk = R(t, at(n, 0, .55), .6, 'back');
    O(s.pin, R(t, at(n, 0, .55), .3)); T(s.pin, 720, 600 - 40 * (1 - pk), 1);
    O(s.nameCard, R(t, at(n, 0, .7), .6) * (1 - R(t, at(n, 1, .5), .4)));
    const z = R(t, at(n, 1) - .3, 1.4);
    zoomTo(s.cam, lerp(1, 1.5, z), lerp(960, 690, z), lerp(540, 720, z));
    O(s.boy.root, R(t, at(n, 1), .5)); s.boy.hop(t * 1.2, .3);
    O(s.tags[0], R(t, at(n, 1, .05), .5)); O(s.tags[1], R(t, at(n, 1, .55), .5));
    O(s.road, R(t, at(n, 2) - .1, .7) * (1 - R(t, at(n, 3) - .3, .6)));
    const wk = clamp((t - (at(n, 2) + .3)) / 3.6);
    const x = lerp(400, 1280, EZ.sine(wk));
    const morph = R(t, at(n, 2, .6), .8);
    T(s.youth.root, x, 850, 1.35); O(s.youth.root, 1 - morph); s.youth.hop(t * 2.4, wk < 1 ? .4 : 0);
    T(s.young.root, x, 850, .62); O(s.young.root, morph); s.young.walk(t * 1.2, wk < 1 ? 1 : 0);
    O(s.ageTag, R(t, at(n, 2, .1), .6));
    O(s.names, R(t, at(n, 3) - .3, .6));
    O(s.nmTitle, R(t, at(n, 3, .2), .7));
    [.08, .32, .62].forEach((f, i) => { const k = R(t, at(n, 4, f), .6, 'back'); O(s.cards[i], R(t, at(n, 4, f), .3)); T(s.cards[i], 0, (1 - k) * 60); });
    O(s.bracket, R(t, at(n, 4, .85), .5));
  }
};

// ================= 3. ROAD =================
SC.road = {
  build(root) {
    const s = this;
    s.A = g(root);
    bg(s.A, 'url(#bgMist)');
    el('rect', { x: 0, y: 780, width: W, height: 300, fill: '#C9BBA2' }, s.A);
    el('rect', { x: 0, y: 772, width: W, height: 10, fill: '#A8977A' }, s.A);
    [380, 1540].forEach(x => el('rect', { x: x - 14, y: 300, width: 28, height: 480, fill: '#8B3A2E', opacity: .85 }, s.A));
    el('rect', { x: 340, y: 280, width: 1240, height: 26, fill: '#3F3A35' }, s.A);
    s.teacher = seated(s.A, '#5E5A63'); T(s.teacher, 1160, 780, 1.25);
    s.student = seated(s.A, C.robe); T(s.student, 760, 780, 1.05);
    s.smoke = el('path', { d: '', stroke: '#8E8A84', 'stroke-width': 3, fill: 'none', opacity: .6 }, s.A);
    el('rect', { x: 955, y: 720, width: 10, height: 60, fill: '#6B4E36' }, s.A);
    s.kTag = chip(s.A, 'קוקוסן, המורה שלו', 1160, 520);
    s.tl = g(s.A);
    el('line', { x1: 560, y1: 170, x2: 1360, y2: 170, stroke: C.sandD, 'stroke-width': 4, 'stroke-linecap': 'round' }, s.tl);
    s.tlFill = el('line', { x1: 1360, y1: 170, x2: 1360, y2: 170, stroke: C.kaki, 'stroke-width': 6, 'stroke-linecap': 'round' }, s.tl);
    s.tlDot = el('circle', { cx: 1360, cy: 170, r: 13, fill: C.kaki }, s.tl);
    s.tlYear = text(s.tl, '1779', 1360, 135, { font: FONT.lat, size: 46 });
    text(s.tl, '1779', 1360, 220, { font: FONT.hs, size: 24, fill: C.sandD, weight: 500 });
    text(s.tl, '1791', 560, 220, { font: FONT.hs, size: 24, fill: C.sandD, weight: 500 });
    s.parts = g(s.A);
    s.pp = Array.from({ length: 40 }, () => el('circle', { r: 5, fill: C.rose, opacity: .7 }, s.parts));
    s.B = g(root);
    bg(s.B, 'url(#gSky)');
    s.far = g(s.B); s.mid = g(s.B); s.near = g(s.B);
    const ridge = (p, y, amp, col, seed, op = 1) => {
      const rr = rng(seed); const pts = [];
      for (let x = -2300; x <= 2200; x += 200) pts.push([x, y - rr() * amp]);
      el('path', { d: 'M' + pts.map(([x, yy]) => `${x} ${yy.toFixed(0)}`).join(' L') + ' L2200 1080 L-2300 1080 Z', fill: col, opacity: op }, p);
    };
    ridge(s.far, 520, 160, '#C7CEC0', 3); ridge(s.mid, 660, 140, C.sage, 5, .9);
    el('path', { d: 'M-2300 800 L2200 800 L2200 1080 L-2300 1080 Z', fill: '#D8C7A6' }, s.near);
    el('path', { d: 'M-2300 840 C -1700 820 -1200 860 -600 830 C 0 800 600 860 1200 830 C 1600 810 1900 840 2200 830', stroke: '#C4AE88', 'stroke-width': 46, fill: 'none' }, s.near);
    [-1800, -1100, -400, 300, 1000, 1700].forEach((x, i) => { const pn = pine(s.near, 1, '#4E5C49'); pn.setAttribute('transform', `translate(${x} 820) scale(${1.8 + (i % 2) * .5})`); });
    s.walker = monk(s.B);
    s.wTag = chip(s.B, 'נזיר נודד', 960, 240);
    s.yTag = text(s.B, '1791', 960, 160, { font: FONT.lat, size: 48 });
  },
  draw(t) {
    const s = this, n = 'road';
    O(s.A, 1 - R(t, at(n, 1) - .2, .8));
    const k = clamp((t - .6) / (at(n, 1) - 1.2));
    const x = lerp(1360, 560, EZ.io(k));
    s.tlFill.setAttribute('x2', x.toFixed(1)); s.tlDot.setAttribute('cx', x.toFixed(1));
    s.tlYear.setAttribute('x', x.toFixed(1)); s.tlYear.textContent = String(Math.round(lerp(1779, 1791, EZ.io(k))));
    O(s.tl, R(t, .3, .6));
    O(s.kTag, R(t, at(n, 0, .4), .5) * (1 - R(t, at(n, 1) - .5, .4)));
    O(s.teacher, 1 - R(t, at(n, 0, .75), 1.0));
    let d = 'M960 720';
    for (let i = 1; i < 12; i++) d += ` L${(960 + Math.sin(t * 1.3 + i * .7) * 10 * (i / 12)).toFixed(1)} ${720 - i * 22}`;
    s.smoke.setAttribute('d', d); O(s.smoke, .55 * (1 - R(t, at(n, 0, .7), 1.0)));
    const cols = [C.rose, C.sageL, C.clay, '#FFFFFF'];
    const rr = rng(11);
    s.pp.forEach((c, i) => {
      const sx = rr() * 1920, sp = 60 + rr() * 60, ph = rr() * 10;
      c.setAttribute('cx', (sx + Math.sin(t + i) * 30).toFixed(1)); c.setAttribute('cy', (((t * sp + ph * 100) % 900) + 100).toFixed(1));
      c.setAttribute('fill', cols[((Math.floor((t - .5) / 1.3) % 4) + 4) % 4]);
    });
    O(s.parts, .8 * (1 - R(t, at(n, 1) - .4, .6)));
    O(s.B, R(t, at(n, 1) - .2, .8));
    const tb = Math.max(0, t - (at(n, 1) - .2));
    T(s.far, tb * 30, 0); T(s.mid, tb * 70, 0); T(s.near, tb * 160, 0);
    T(s.walker.root, 960, 860, -.62, 0, .62); s.walker.walk(tb * 1.6);
    O(s.wTag, R(t, at(n, 1, .35), .6)); O(s.yTag, R(t, at(n, 1, .1), .6));
  }
};

// ================= 4. HUT =================
SC.hut = {
  build(root) {
    const s = this;
    bg(root, 'url(#gSky)');
    s.cam = g(root);
    s.sun = el('circle', { r: 46, fill: '#F1D9A8' }, s.cam);
    mountains(s.cam, [
      [[[0, 560], [300, 480], [620, 520], [980, 260], [1300, 430], [1600, 380], [1920, 480]], 'url(#gMtn1)'],
      [[[0, 720], [400, 620], [760, 660], [1100, 550], [1500, 620], [1920, 580]], 'url(#gMtn2)'],
      [[[0, 860], [400, 820], [800, 780], [1150, 720], [1500, 760], [1920, 740]], 'url(#gMtn3)'],
    ]);
    el('path', { d: 'M300 960 C 600 890 800 820 1000 750', stroke: '#8E9A84', 'stroke-width': 18, fill: 'none', 'stroke-linecap': 'round', opacity: .6 }, s.cam);
    s.h = hut(s.cam, 1.1); s.h.root.setAttribute('transform', 'translate(1080 750) scale(1.1)');
    s.snowCap = el('path', { d: 'M976 622 L1056 554 L1104 554 L1184 622 Z', fill: '#FBFBF8', opacity: 0 }, s.cam);
    const pn = pine(s.cam, 1, '#3F4A3B'); pn.setAttribute('transform', 'translate(1300 760) scale(2.4)');
    s.wood = g(s.cam);
    [0, 1, 2, 3, 4].forEach(i => el('rect', { x: 880 + i * 6, y: 730 - i * 8, width: 70, height: 10, rx: 5, fill: '#8A6A48', transform: `rotate(-8 ${880 + i * 6} ${730 - i * 8})` }, s.wood));
    s.walker = monk(s.cam);
    s.kTag = chip(s.cam, 'הר קוגאמי', 980, 200);
    s.anTag = g(s.cam);
    el('rect', { x: 960, y: 420, width: 240, height: 92, rx: 16, fill: C.cream, opacity: .92 }, s.anTag);
    text(s.anTag, '五合庵', 1080, 470, { font: FONT.jp, size: 40 });
    text(s.anTag, 'גוגו־אן', 1080, 500, { font: FONT.hs, size: 22, fill: C.sandD, weight: 500 });
    s.yrs = g(root);
    s.yrN = text(s.yrs, '0', 1560, 340, { font: FONT.lat, size: 190, weight: 300 });
    htext(s.yrs, 'שנה', 1560, 410, { size: 44, fill: '#5b5752' });
    s.icons = g(root);
    s.badges = [['נדבות', 0], ['מדיטציה', 1], ['שירה', 2], ['כתיבה', 3]].map(([w, i]) => {
      const b = g(s.icons); const x = 1320 - i * 240, y = 170;
      el('circle', { cx: x, cy: y, r: 70, fill: C.cream }, b);
      const ic = g(b, { transform: `translate(${x} ${y})` });
      if (i === 0) { el('path', { d: 'M-40 -6 Q 0 50 40 -6 Z', fill: C.robe }, ic); el('ellipse', { cx: 0, cy: -6, rx: 40, ry: 9, fill: '#5a5652' }, ic); }
      if (i === 1) { const sd = seated(ic, C.robe); sd.setAttribute('transform', 'translate(0 40) scale(.42)'); }
      if (i === 2) { el('rect', { x: -34, y: -26, width: 68, height: 52, rx: 4, fill: '#E8DCC2', stroke: C.wood, 'stroke-width': 3 }, ic); [-12, 0, 12].forEach(yy => el('line', { x1: -22, y1: yy, x2: 22, y2: yy, stroke: '#8a7a5c', 'stroke-width': 3 }, ic)); }
      if (i === 3) { el('line', { x1: -26, y1: 30, x2: 22, y2: -34, stroke: C.wood, 'stroke-width': 8, 'stroke-linecap': 'round' }, ic); el('path', { d: 'M-26 30 L-38 46 L-18 38 Z', fill: C.ink }, ic); }
      text(b, w, x, y + 112, { font: FONT.hs, size: 30, weight: 500 });
      return b;
    });
    s.snow = g(s.cam); s.flakes = Array.from({ length: 90 }, () => el('circle', { r: 4, fill: '#fff' }, s.snow));
    s.nightR = el('rect', { width: W, height: H, fill: '#1E2C38' }, root);
    s.glow = el('circle', { cx: 1123, cy: 687, r: 70, fill: 'url(#gMoonGlow)' }, root);
    s.rain = g(root); s.drops = Array.from({ length: 120 }, () => el('line', { stroke: '#B8C8D4', 'stroke-width': 2, opacity: .55 }, s.rain));
  },
  draw(t) {
    const s = this, n = 'hut', D = this.dur;
    camPush(s, t, D, 1, 1.05, 1080, 660);
    const wk = clamp((t - .6) / 3.6);
    T(s.walker.root, lerp(380, 960, EZ.sine(wk)), lerp(950, 760, EZ.sine(wk)), lerp(.5, .38, wk));
    s.walker.walk(t * 1.6, wk < 1 ? 1 : 0);
    O(s.walker.root, 1 - R(t, at(n, 1) - .2, .5));
    O(s.kTag, R(t, at(n, 0, .55), .5) * (1 - R(t, at(n, 1) + .3, .5)));
    O(s.anTag, R(t, at(n, 0, .75), .5) * (1 - R(t, at(n, 2) - .2, .5)));
    O(s.yrs, R(t, at(n, 1), .5) * (1 - R(t, at(n, 2) - .2, .4)));
    s.yrN.textContent = String(Math.round(20 * R(t, at(n, 1) + .1, 1.8, 'out')));
    const t0 = at(n, 1), t1 = at(n, 2) + .6;
    const ph = (clamp((t - t0) / (t1 - t0)) * 4) % 1;
    s.sun.setAttribute('cx', lerp(300, 1700, ph).toFixed(1)); s.sun.setAttribute('cy', (380 - Math.sin(ph * Math.PI) * 260).toFixed(1));
    O(s.sun, (t > t0 && t < t1) ? Math.sin(ph * Math.PI) : 0);
    O(s.icons, R(t, at(n, 2) - .1, .4) * (1 - R(t, at(n, 3) - .2, .5)));
    [.06, .5, .72, .88].forEach((f, i) => { const k = R(t, at(n, 2, f), .45, 'back'); O(s.badges[i], R(t, at(n, 2, f), .3)); T(s.badges[i], 0, (1 - k) * 30); });
    O(s.wood, R(t, at(n, 3, .02), .4));
    O(s.snow, win(t, at(n, 3, .25), at(n, 3, .62), .4, .5));
    const rr = rng(5);
    s.flakes.forEach((f, i) => { const x0 = rr() * 1920, sp = 50 + rr() * 60; f.setAttribute('cx', (x0 + Math.sin(t * 1.5 + i) * 20).toFixed(1)); f.setAttribute('cy', (((t * sp + rr() * 1000) % 1100) - 20).toFixed(1)); f.setAttribute('r', (2 + rr() * 4).toFixed(1)); });
    O(s.snowCap, R(t, at(n, 3, .35), .6));
    const night = R(t, at(n, 3, .62), .8);
    O(s.nightR, night * .62); O(s.glow, night); O(s.rain, night);
    const r2 = rng(9);
    s.drops.forEach(dd => { const x0 = r2() * 2000, sp = 900 + r2() * 400; const y = ((t * sp + r2() * 1100) % 1150) - 60; dd.setAttribute('x1', x0.toFixed(0)); dd.setAttribute('y1', y.toFixed(0)); dd.setAttribute('x2', (x0 - 8).toFixed(0)); dd.setAttribute('y2', (y + 30).toFixed(0)); });
  }
};

// ================= 5. KITE =================
SC.kite = {
  build(root) {
    const s = this;
    bg(root, 'url(#gSky)');
    s.cam = g(root);
    mountains(s.cam, [[[[0, 580], [400, 520], [800, 560], [1200, 500], [1600, 550], [1920, 520]], '#C9D0C2'], [[[0, 720], [500, 660], [1000, 690], [1500, 650], [1920, 680]], C.sageL]]);
    [[300, 660], [420, 672], [1600, 665]].forEach(([x, y]) => { const hh = g(s.cam); el('rect', { x: x - 40, y: y - 40, width: 80, height: 40, fill: '#E2D6BE' }, hh); el('path', { d: `M${x - 52} ${y - 38} L${x} ${y - 70} L${x + 52} ${y - 38} Z`, fill: '#6A5D4B' }, hh); });
    el('path', { d: 'M0 800 C 500 780 1400 790 1920 780 L1920 1080 L0 1080 Z', fill: C.sage }, s.cam);
    s.monk = monk(s.cam, { noBowl: true, noStaff: true }); T(s.monk.root, 960, 840, .72);
    s.bowl = g(s.cam); el('path', { d: 'M-30 0 Q 0 34 30 0 Z', fill: C.robe }, s.bowl); el('ellipse', { cx: 0, cy: 0, rx: 30, ry: 7, fill: '#5a5652' }, s.bowl); T(s.bowl, 1090, 838, 1);
    s.kids = [[700, C.rose], [1240, C.indigoL], [1420, C.sand]].map(([x, c]) => { const k = child(s.cam, c); T(k.root, x, 846, 1.15); return k; });
    s.ball = temari(s.cam, 30);
    s.ballTag = chip(s.cam, 'טמארי, כדור בד', 960, 380);
    s.paperSmall = el('rect', { x: -26, y: -34, width: 52, height: 68, fill: C.cream, stroke: '#CDBFA5', 'stroke-width': 2 }, s.cam);
    s.adults = g(root);
    [[1400, 1], [1530, .95], [1660, 1.05]].forEach(([x, sc]) => {
      const a = g(s.adults, { transform: `translate(${x} 860) scale(${sc})` });
      el('path', { d: 'M-40 0 C -42 -80 -34 -160 -22 -190 Q 0 -200 22 -190 C 34 -160 42 -80 40 0 Z', fill: '#9C968E' }, a);
      el('circle', { cx: 0, cy: -214, r: 24, fill: '#B9B2A8' }, a);
      el('rect', { x: -66, y: -150, width: 40, height: 52, fill: C.cream, stroke: '#CDBFA5', 'stroke-width': 2 }, a);
    });
    el('path', { d: 'M1340 520 L1720 860 M1720 520 L1340 860', stroke: '#B23A2B', 'stroke-width': 10, 'stroke-linecap': 'round', opacity: .8 }, s.adults);
    chip(s.adults, 'מבוגרים: בדרך כלל לא', 1530, 460);
    s.sheet = g(root);
    s.frame = el('rect', { x: -230, y: -330, width: 460, height: 660, fill: 'none', stroke: '#6B5038', 'stroke-width': 22 }, s.sheet);
    el('rect', { x: -200, y: -300, width: 400, height: 600, fill: '#FBF8F1' }, s.sheet);
    el('rect', { x: -200, y: -300, width: 400, height: 600, fill: 'none', stroke: '#E3D8C4', 'stroke-width': 2 }, s.sheet);
    s.chars = ['天', '上', '大', '風'].map((ch, i) => text(s.sheet, ch, 0, -195 + i * 130, { font: FONT.thin, size: 120, fill: C.ink, baseline: 'middle' }));
    s.trans = htext(root, 'למעלה בשמיים, רוח גדולה', 540, 470, { size: 58, weight: 500 });
    s.romaji = text(root, 'tenjō taifū', 540, 540, { font: FONT.lat, size: 44, italic: true, weight: 300, fill: '#6b6660' });
    s.keep = chip(root, 'נשמר עד היום', 1160, 160);
    s.ghost = g(root);
    el('path', { d: 'M-90 -120 L90 -120 L90 120 L-90 120 Z M-90 -120 L90 120 M90 -120 L-90 120', stroke: C.indigo, 'stroke-width': 4, 'stroke-dasharray': '14 12', fill: 'none' }, s.ghost);
    el('path', { d: 'M0 120 C 30 200 -30 260 10 340', stroke: C.indigo, 'stroke-width': 4, 'stroke-dasharray': '14 12', fill: 'none' }, s.ghost);
    s.ghostT = chip(root, 'העפיפון: לא נבנה', 480, 160);
  },
  draw(t) {
    const s = this, n = 'kite', D = this.dur;
    camPush(s, t, D);
    const play = t < at(n, 1, .6);
    s.kids.forEach((k, i) => k.hop(t * (1.6 + i * .3), play ? .8 : .2));
    s.monk.walk(t * .8, .3);
    let bx = 830, by = 820;
    const bt = t - (at(n, 0, .3));
    if (bt > 0 && play) {
      const seq = [700, 960, 1240, 960, 1420, 960, 700, 960, 1240, 960];
      const u = bt / .9, i = Math.floor(u) % (seq.length - 1), f = u - Math.floor(u);
      bx = lerp(seq[i], seq[i + 1], f); by = 760 - 240 * 4 * f * (1 - f);
    }
    T(s.ball, bx, by, 1, t * 200);
    O(s.ball, R(t, .5, .5) * (1 - R(t, at(n, 1, .55), .4)));
    O(s.ballTag, R(t, at(n, 0, .4), .5) * (1 - R(t, at(n, 1) - .2, .4)));
    const kw = R(t, at(n, 1, .1), 1.4);
    T(s.kids[0].root, lerp(700, 870, kw), 846, 1.15);
    T(s.paperSmall, lerp(730, 900, kw), 760, 1); O(s.paperSmall, R(t, at(n, 1), .4) * (1 - R(t, at(n, 1, .7), .3)));
    const big = R(t, at(n, 1, .7), .9, 'out');
    const toFrame = R(t, at(n, 3) - .2, 1.0);
    T(s.sheet, lerp(lerp(900, 960, big), 1160, R(t, at(n, 2, .45), .8)), lerp(760, 440, big), lerp(.13, .68, big) * lerp(1, .97, toFrame));
    O(s.sheet, R(t, at(n, 1, .69), .2));
    O(s.frame, toFrame);
    O(s.adults, win(t, at(n, 2) + .1, at(n, 2, .45), .4, .4));
    [.5, .56, .62, .68].forEach((f, i) => O(s.chars[i], R(t, at(n, 2, f), .4, 'out')));
    O(s.trans, R(t, at(n, 2, .78), .5) * (1 - R(t, at(n, 3) - .2, .4)));
    O(s.romaji, R(t, at(n, 2, .82), .5) * (1 - R(t, at(n, 3) - .2, .4)));
    O(s.keep, R(t, at(n, 3, .05), .5));
    const gk = clamp((t - at(n, 3, .5)) / 2.2);
    T(s.ghost, 480 + Math.sin(gk * 6) * 20, lerp(860, 320, gk), .8, Math.sin(gk * 5) * 8);
    O(s.ghost, gk > 0 ? Math.sin(gk * Math.PI) * .9 : 0);
    O(s.ghostT, R(t, at(n, 3, .5), .5));
  }
};

// ================= 6. THIEF =================
SC.thief = {
  build(root) {
    const s = this;
    bg(root, '#3A3431');
    s.cam = g(root);
    el('rect', { x: 0, y: 820, width: W, height: 260, fill: '#2A2421' }, s.cam);
    el('rect', { x: 0, y: 812, width: W, height: 10, fill: '#4A403A' }, s.cam);
    const cid = uid('win');
    const clip = el('clipPath', { id: cid }, DEFS); el('circle', { cx: 620, cy: 400, r: 200 }, clip);
    const wg = g(s.cam, { 'clip-path': `url(#${cid})` });
    el('rect', { x: 320, y: 100, width: 600, height: 600, fill: 'url(#bgNight)' }, wg);
    s.mglow = el('circle', { cx: 560, cy: 330, r: 150, fill: 'url(#gMoonGlow)' }, wg);
    el('circle', { cx: 560, cy: 330, r: 52, fill: '#F4EFE0' }, wg);
    const br = g(wg, { stroke: '#121619', 'stroke-linecap': 'round', fill: 'none' });
    el('path', { d: 'M810 530 C 740 490 680 470 620 468 C 580 466 550 450 520 420', 'stroke-width': 9 }, br);
    const needles = (cx, cy, r, a0, a1, n) => { for (let i = 0; i < n; i++) { const a = (a0 + (a1 - a0) * i / (n - 1)) * Math.PI / 180; el('path', { d: `M${cx} ${cy} L${cx + r * Math.cos(a)} ${cy - r * Math.sin(a)}`, 'stroke-width': 3 }, br); } };
    needles(520, 420, 46, 20, 160, 11); needles(620, 468, 40, 10, 150, 10); needles(720, 490, 36, 20, 150, 9);
    el('circle', { cx: 620, cy: 400, r: 200, fill: 'none', stroke: '#6A5844', 'stroke-width': 22 }, s.cam);
    el('ellipse', { cx: 1060, cy: 816, rx: 70, ry: 16, fill: '#6E5A6A' }, s.cam);
    s.monk = seated(s.cam, C.robe); T(s.monk, 860, 820, .95);
    s.thief = g(s.cam);
    el('path', { d: 'M-40 0 C -44 -60 -30 -130 -10 -160 Q 20 -176 44 -150 C 54 -110 50 -50 40 0 Z', fill: '#14181C' }, s.thief);
    el('circle', { cx: 8, cy: -178, r: 24, fill: '#14181C' }, s.thief);
    el('path', { d: 'M-16 -184 Q 8 -206 32 -184', stroke: '#2a3138', 'stroke-width': 6, fill: 'none' }, s.thief);
    s.bundle = g(s.cam); el('circle', { cx: 0, cy: 0, r: 30, fill: '#8C7A5E' }, s.bundle); el('path', { d: 'M-10 -30 L0 -46 L10 -30', fill: '#8C7A5E' }, s.bundle);
    s.tag = chip(s.cam, 'כמעט שום דבר לגנוב', 1240, 300);
    s.haiku = g(root);
    s.hjp = text(s.haiku, '盗人に　取り残されし　窓の月', 1760, 380, { font: FONT.jp, size: 32, anchor: 'end', fill: C.gold });
    s.hl = ['את זה הגנב השאיר:', 'הירח בחלון.'].map((w, i) => htext(s.haiku, w, 1760, 490 + i * 96, { size: 74, anchor: 'end', fill: '#F4EFE6' }));
    s.hby = text(s.haiku, 'ריוקאן', 1762, 690, { font: FONT.hs, size: 28, anchor: 'end', fill: C.gold, weight: 500 });
  },
  draw(t) {
    const s = this, n = 'thief', D = this.dur;
    const zk = R(t, at(n, 2) - .3, 2.6);
    zoomTo(s.cam, lerp(1 + .02 * t / D, 1.15, zk), lerp(960, 620, zk), lerp(540, 400, zk));
    const enter = R(t, .3, 2.4, 'sine');
    const leave = R(t, at(n, 1, .5), 2.0, 'in');
    const tx = lerp(2040, 1280, enter) + leave * 900;
    const tip = Math.abs(Math.sin(t * 3)) * 8 * (enter < 1 || leave > 0 ? 1 : 0);
    const look = R(t, at(n, 0, .5), .4) * (1 - R(t, at(n, 0, .8), .4));
    T(s.thief, tx, 820 - tip, -1 + 2 * look, Math.sin(t * 2) * 2, 1);
    O(s.tag, win(t, at(n, 0, .55), at(n, 1) + .3, .5, .5));
    const give = R(t, at(n, 1, .05), 1.1);
    const bx = lerp(910, tx - 40, give), by = 740 - Math.sin(give * Math.PI) * 60;
    T(s.bundle, give >= 1 ? tx - 40 : bx, give >= 1 ? 740 - tip : by, 1);
    O(s.bundle, R(t, at(n, 1) - .1, .4));
    O(s.mglow, .5 + .5 * R(t, at(n, 2) - .3, 1.5));
    O(s.haiku, R(t, at(n, 2) - .1, .6));
    O(s.hl[0], R(t, at(n, 2), .6)); O(s.hl[1], R(t, at(n, 2, .45), .6)); O(s.hby, R(t, at(n, 2, .8), .5));
  }
};

// ================= 7. ESSENCE =================
SC.essence = {
  build(root) {
    const s = this;
    bg(root, 'url(#bgWarm)');
    s.B = g(root);
    s.orn = g(s.B); const r1 = rng(31);
    for (let i = 0; i < 46; i++) { const a = r1() * Math.PI * 2, rr2 = r1() * 170; el('circle', { cx: 1360 + Math.cos(a) * rr2, cy: 470 + Math.sin(a) * rr2, r: 10 + r1() * 26, fill: [C.gold, '#B23A2B', C.indigo, C.rose, '#E0B35A'][i % 5], opacity: .85, stroke: '#7a5a2a', 'stroke-width': 2 }, s.orn); }
    for (let i = 0; i < 8; i++) el('path', { d: `M1360 470 L${1360 + Math.cos(i * .785) * 220} ${470 + Math.sin(i * .785) * 220}`, stroke: C.gold, 'stroke-width': 6 }, s.orn);
    s.ornT = htext(s.B, 'קישוט', 1360, 770, { size: 60 });
    s.ornX = strike(s.B, 1250, 1470, 752);
    const rg = el('radialGradient', { id: 'gShiny', cx: .35, cy: .3, r: .8 }, DEFS);
    [[0, '#FFFFFF'], [.25, '#E7EEF3'], [1, '#7D93A5']].forEach(([o, c]) => el('stop', { offset: o, 'stop-color': c }, rg));
    s.sph = el('circle', { cx: 560, cy: 470, r: 190, fill: 'url(#gShiny)' }, s.B);
    s.sphT = htext(s.B, 'שלמות', 560, 770, { size: 60 });
    s.sphX = strike(s.B, 440, 680, 752);
    s.stroke = el('path', { d: 'M1160 500 C 1060 440 940 410 840 440 C 780 458 750 500 760 540', stroke: C.ink, 'stroke-width': 26, fill: 'none', 'stroke-linecap': 'round' }, s.B);
    s.C = g(root);
    el('line', { x1: 260, y1: 740, x2: 1660, y2: 740, stroke: C.sandD, 'stroke-width': 3 }, s.C);
    s.items = [];
    const it0 = g(s.C); el('path', { d: 'M90 20 C 40 -30 -30 -40 -80 -10 C -96 0 -100 20 -92 36', stroke: C.ink, 'stroke-width': 16, fill: 'none', 'stroke-linecap': 'round' }, it0); T(it0, 1460, 660); s.items.push(it0);
    const it1 = g(s.C); hut(it1, .8); T(it1, 1100, 740); s.items.push(it1);
    const it2 = g(s.C); const tb = teaBowl(it2); tb.root.setAttribute('transform', 'scale(.5)'); T(it2, 760, 684); s.items.push(it2);
    const it3 = g(s.C); temari(it3, 56); T(it3, 440, 682); s.items.push(it3);
    s.D = g(root);
    s.ripples = [0, 1, 2, 3].map(() => el('ellipse', { cx: 960, cy: 540, rx: 10, ry: 3, fill: 'none', stroke: C.indigoL, 'stroke-width': 3 }, s.D));
    s.big = heavy(text(s.D, '渋い', 960, 450, { font: FONT.thin, size: 230, fill: C.ink }), 3);
    s.walker = monk(root);
    s.end = g(root);
    bg(s.end, 'url(#bgWarm)');
    const mk = g(s.end, { transform: 'translate(912 150) scale(.8)' });
    ['M46 34 q9 -7 18 0 t18 0', 'M37 58 q10 -8 20 0 t20 0', 'M27 84 q11 -9 22 0 t26 -13'].forEach(d => el('path', { d, stroke: C.indigo, 'stroke-width': 7, fill: 'none', 'stroke-linecap': 'round' }, mk));
    heavy(text(s.end, '渋い', 960, 520, { font: FONT.thin, size: 240, fill: C.ink }), 4);
    htext(s.end, 'שיבוי', 960, 660, { size: 96, weight: 500 });
    text(s.end, 'shibui', 960, 730, { font: FONT.lat, size: 46, italic: true, weight: 300, fill: '#6b6660' });
    text(s.end, 'ריוקאן טאיגו  ·  1758 · 1831', 960, 820, { font: FONT.hs, size: 28, weight: 500, fill: C.sandD });
  },
  draw(t) {
    const s = this, n = 'essence';
    O(s.B, R(t, .2, .5) * (1 - R(t, at(n, 2) - .2, .5)));
    const fade = 1 - R(t, at(n, 1, .15), .8);
    O(s.orn, R(t, .3, .5) * fade); O(s.ornT, R(t, .3, .5) * fade); O(s.ornX, R(t, at(n, 0, .4), .3) * fade);
    O(s.sph, R(t, at(n, 0, .5), .5) * fade); O(s.sphT, R(t, at(n, 0, .5), .5) * fade); O(s.sphX, R(t, at(n, 0, .85), .3) * fade);
    strokeReveal(s.stroke, R(t, at(n, 1, .45), 1.2, 'out')); O(s.stroke, R(t, at(n, 1, .45), .2));
    O(s.C, R(t, at(n, 2) - .1, .5) * (1 - R(t, at(n, 3) - .2, .6)));
    [.02, .3, .45, .62].forEach((f, i) => { const k = R(t, at(n, 2, f), .45, 'back'); O(s.items[i], R(t, at(n, 2, f), .3)); T(s.items[i], [1460, 1100, 760, 440][i], [660, 740, 684, 682][i] + (1 - k) * 30); });
    O(s.D, R(t, at(n, 3) - .1, .6) * (1 - R(t, at(n, 4) - .3, .4)));
    s.ripples.forEach((r, i) => {
      const u = (t - at(n, 3) - i * .9) / 3.4; const k = u > 0 ? u % 1 : -1;
      r.setAttribute('rx', (40 + 420 * Math.max(0, k)).toFixed(1)); r.setAttribute('ry', (12 + 110 * Math.max(0, k)).toFixed(1));
      O(r, k >= 0 ? .7 * (1 - k) : 0);
    });
    const wk = clamp((t - at(n, 3, .1)) / 4.4);
    T(s.walker.root, lerp(1650, 300, wk), 860, -.42, 0, .42); s.walker.walk(t * 1.6);
    O(s.walker.root, win(t, at(n, 3, .1), at(n, 3, .1) + 4.4, .5, .5));
    O(s.end, R(t, at(n, 4) - .3, .9));
  }
};

// ================= captions + runtime =================
let FADE, CAPG, CAPR, CAPT;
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
  CAPR = el('rect', { rx: 22, fill: '#FBF7F0', opacity: .9 }, CAPG);
  CAPT = [0, 1].map(() => el('text', { 'font-family': FONT.hs, 'font-size': 44, 'font-weight': 500, fill: C.sumi, 'text-anchor': 'middle', direction: 'rtl' }, CAPG));
  FADE = el('rect', { width: W, height: H, fill: '#F2EBDF', opacity: 0 }, svg);
}
function splitCap(s) {
  if (s.length <= 46) return [s];
  const mid = s.length / 2; let best = -1, bd = 1e9;
  for (let i = 0; i < s.length; i++) if (s[i] === ' ') { const sc = Math.abs(i - mid) - (/[.,:]/.test(s[i - 1]) ? 8 : 0); if (sc < bd) { bd = sc; best = i; } }
  return [s.slice(0, best), s.slice(best + 1)];
}
function renderFrame(name, t) {
  ORDER.forEach(n => SC[n].root.style.display = n === name ? '' : 'none');
  const s = SC[name];
  s.draw(t);
  const tm = TIM[name], caps = CAPS[name];
  let idx = -1;
  for (let i = 0; i < tm.cues.length; i++) if (t >= tm.cues[i] - .05) idx = i;
  let o = 0;
  if (idx >= 0 && caps[idx]) {
    const t0 = tm.cues[idx], t1 = idx + 1 < tm.cues.length ? tm.cues[idx + 1] - .1 : s.dur - .5;
    o = Math.min(R(t, t0 - .05, .25, 'out'), 1 - R(t, t1 - .25, .25, 'in'));
    const lines = splitCap(caps[idx]);
    CAPT.forEach((te, i) => { te.textContent = lines[i] || ''; });
    const y0 = lines.length === 1 ? 1000 : 968;
    CAPT[0].setAttribute('x', 960); CAPT[0].setAttribute('y', y0);
    CAPT[1].setAttribute('x', 960); CAPT[1].setAttribute('y', y0 + 58);
    const w = Math.max(...CAPT.map(te => te.textContent ? te.getComputedTextLength() : 0)) + 80;
    const h = lines.length === 1 ? 84 : 142;
    CAPR.setAttribute('x', 960 - w / 2); CAPR.setAttribute('width', w);
    CAPR.setAttribute('y', (lines.length === 1 ? 944 : 912)); CAPR.setAttribute('height', h);
    CAPR.setAttribute('fill', name === 'thief' ? '#2A2421' : '#FBF7F0');
    CAPT.forEach(te => te.setAttribute('fill', name === 'thief' ? '#F4EFE6' : C.sumi));
  }
  O(CAPG, o);
  const last = name === ORDER[ORDER.length - 1];
  O(FADE, Math.max(1 - R(t, 0, name === ORDER[0] ? 1.0 : .45, 'lin'), R(t, s.dur - (last ? 1.4 : .45), last ? 1.4 : .45, 'lin')));
}
