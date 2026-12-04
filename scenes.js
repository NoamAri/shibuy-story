const SC = {};
let DEFS;
const ORDER = ['persimmon', 'meaning', 'birth', 'road', 'hut', 'kite', 'thief', 'brush', 'essence', 'farewell'];
const END_HOLD = 3.0;

function camPush(s, t, dur, k0 = 1, k1 = 1.035, cx = 960, cy = 540) {
  const k = lerp(k0, k1, clamp(t / dur));
  T(s.cam, cx * (1 - k), cy * (1 - k), k);
}
function zoomTo(e, k, cx, cy) { T(e, cx * (1 - k), cy * (1 - k), k); }
function bg(root, fill) { return el('rect', { width: W, height: H, fill }, root); }
function underline(p, x1, x2, y, col = C.kaki) { return el('path', { d: `M${x1} ${y} Q ${(x1 + x2) / 2} ${y + 8} ${x2} ${y - 2}`, stroke: col, 'stroke-width': 5, fill: 'none', 'stroke-linecap': 'round' }, p); }
function chip(p, s, x, y, o = {}) {
  const grp = g(p);
  const w = o.w || (s.length * (o.size || 28) * .56 + 56);
  el('rect', { x: x - w / 2, y: y - 30, width: w, height: 60, rx: 30, fill: o.bg || C.cream, opacity: o.bgo || .92 }, grp);
  text(grp, s, x, y + 10, { font: FONT.sans, size: o.size || 28, weight: 500, fill: o.fill || C.sumi, ls: .5 });
  return grp;
}
function strike(p, x1, x2, y) { return el('path', { d: `M${x1} ${y} L${x2} ${y - 6}`, stroke: '#B23A2B', 'stroke-width': 7, 'stroke-linecap': 'round' }, p); }

// ================= 1. PERSIMMON =================
SC.persimmon = {
  build(root) {
    const s = this;
    bg(root, 'url(#bgWarm)');
    s.cam = g(root);
    s.link = g(s.cam);
    s.linkLine = el('path', { d: 'M720 560 L1160 560', stroke: C.sandD, 'stroke-width': 4, 'stroke-dasharray': '4 14', 'stroke-linecap': 'round', fill: 'none' }, s.link);
    s.linkK = heavy(text(s.link, '渋い', 940, 520, { font: FONT.thin, size: 96, fill: C.ink }), 2);
    s.linkT = text(s.link, 'the same word', 940, 610, { font: FONT.sans, size: 28, fill: C.sandD, weight: 500, ls: 2 });
    s.p = persimmon(s.cam, DEFS);
    s.words = ['dry.', 'bitter.', 'astringent.'].map((w, i) => {
      const grp = g(s.cam);
      text(grp, w, 1150, 420 + i * 130, { font: FONT.serif, size: 92, italic: true, weight: 300, anchor: 'start' });
      underline(grp, 1150, 1150 + w.length * 40, 448 + i * 130, [C.kaki, C.indigo, C.moss][i]);
      return grp;
    });
    s.kanji = g(s.cam);
    heavy(text(s.kanji, '渋い', 1330, 610, { font: FONT.thin, size: 290, fill: C.ink }), 5);
    s.romaji = g(s.cam);
    text(s.romaji, 'shibui', 1330, 730, { font: FONT.serif, size: 76, italic: true, weight: 300 });
    text(s.romaji, 'ASTRINGENT', 1330, 790, { font: FONT.sans, size: 24, fill: C.sandD, weight: 500, ls: 6 });
    s.art = g(s.cam);
    el('path', { d: 'M1330 0 L1520 0 L1700 780 L1150 780 Z', fill: 'url(#gSpot)', opacity: .7 }, s.art);
    el('rect', { x: 1220, y: 720, width: 360, height: 34, rx: 4, fill: C.wood, opacity: .85 }, s.art);
    s.bowl = teaBowl(s.art);
    T(s.bowl.root, 1400, 598, .9);
    s.tag = g(s.cam);
    el('rect', { x: 1490, y: 330, width: 260, height: 92, rx: 46, fill: C.cream }, s.tag);
    el('path', { d: 'M1540 418 L1520 460 L1580 420 Z', fill: C.cream }, s.tag);
    heavy(text(s.tag, '渋い！', 1620, 395, { font: FONT.thin, size: 52, fill: C.ink }), 1.5);
    s.tagL = text(s.cam, 'high praise', 1620, 300, { font: FONT.sans, size: 28, fill: C.kaki, weight: 500, ls: 2 });
  },
  draw(t) {
    const s = this, q = TIM.persimmon.cues, D = this.dur;
    camPush(s, t, D);
    const app = R(t, .3, 1.1, 'back');
    const toLeft = R(t, q[1] - .1, 1.1);
    const toArt = R(t, q[3] - .2, 1.3);
    const bob = Math.sin(t * 1.4) * 6;
    const px = lerp(lerp(960, 640, toLeft), 520, toArt), py = lerp(540, 560, toArt) + bob;
    T(s.p.root, px, py, (.6 + .4 * app) * lerp(1, .62, toArt));
    O(s.p.root, R(t, .3, .5));
    s.p.setBite(R(t, q[0] + 1.35, .22, 'out'));
    const pk = t - (q[0] + 3.0);
    const sq = pk > 0 && pk < 1.2 ? .07 * Math.sin(pk * Math.PI * 5) * (1 - pk / 1.2) : 0;
    T(s.p.body, 0, 0, 1 + sq, 0, 1 - sq);
    s.words.forEach((w, i) => {
      const k = R(t, q[1] + .35 + i * .62, .5, 'out');
      O(w, k * (1 - R(t, q[2] - .2, .4)));
      T(w, 0, (1 - k) * 30);
    });
    const kk = R(t, q[2] + .2, .9, 'out');
    O(s.kanji, kk * (1 - R(t, q[3] - .1, .5)));
    T(s.kanji, 0, (1 - kk) * 40);
    O(s.romaji, R(t, q[2] + 2.3, .6) * (1 - R(t, q[3] - .1, .5)));
    const ak = R(t, q[3] + .3, 1.0, 'out');
    O(s.art, ak); T(s.art, (1 - ak) * 120, 0);
    O(s.link, R(t, q[3] + 1.2, .8));
    strokeReveal(s.linkLine, R(t, q[3] + 1.2, 1.2));
    const tg = R(t, q[3] + 3.4, .6, 'back');
    O(s.tag, R(t, q[3] + 3.4, .3)); T(s.tag, 1620 * (1 - tg), 420 * (1 - tg), tg);
    O(s.tagL, R(t, q[3] + 4.0, .5));
  }
};

// ================= 2. MEANING =================
SC.meaning = {
  build(root) {
    const s = this;
    bg(root, 'url(#bgWarm)');
    s.cam = g(root);
    s.A = g(s.cam);
    s.pi = persimmon(s.A, DEFS); T(s.pi.root, 560, 520, .45); s.pi.setBite(1);
    text(s.A, 'taste', 560, 680, { font: FONT.sans, size: 30, fill: C.sandD, weight: 500, ls: 4 });
    s.eye = eyeIcon(s.A); T(s.eye, 1360, 520, 1);
    text(s.A, 'beauty', 1360, 680, { font: FONT.sans, size: 30, fill: C.sandD, weight: 500, ls: 4 });
    s.arc = el('path', { d: 'M690 440 Q 960 250 1220 440', stroke: C.kaki, 'stroke-width': 5, fill: 'none', 'stroke-linecap': 'round', 'stroke-dasharray': '1 0' }, s.A);
    s.arrowHead = el('path', { d: 'M1196 412 L1226 446 L1182 452', stroke: C.kaki, 'stroke-width': 5, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, s.A);
    s.arcK = heavy(text(s.A, '渋い', 960, 300, { font: FONT.thin, size: 70, fill: C.ink }), 1.5);
    s.B = g(s.cam);
    s.bowl = teaBowl(s.B, 9); T(s.bowl.root, 960, 600, 1.35);
    s.lbls = [['quiet', 560, 360], ['simple, not plain', 1380, 360], ['restrained', 560, 830], ['natural', 1380, 830]].map(([w, x, y]) => {
      const grp = g(s.B);
      const left = x < 960;
      el('path', { d: `M${left ? x + 120 : x - 160} ${y - 12} L${left ? 760 : 1160} ${y < 600 ? 470 : 700}`, stroke: C.sandD, 'stroke-width': 2.5, fill: 'none' }, grp);
      el('circle', { cx: left ? 760 : 1160, cy: y < 600 ? 470 : 700, r: 7, fill: C.kaki }, grp);
      text(grp, w, x, y, { font: FONT.serif, size: 54, italic: true, weight: 300 });
      return grp;
    });
    s.hint = chip(root, 'the longer you look, the more there is', 960, 120, { bg: C.cream });
    s.Dg = g(root);
    s.mt = mountains(s.Dg, [
      [[[0, 640], [300, 520], [520, 590], [760, 430], [1000, 560], [1240, 470], [1500, 560], [1720, 480], [1920, 560]], 'url(#gMtn1)'],
      [[[0, 760], [260, 650], [520, 700], [820, 600], [1100, 690], [1400, 620], [1700, 700], [1920, 650]], 'url(#gMtn2)'],
      [[[0, 880], [400, 800], [800, 840], [1200, 780], [1600, 840], [1920, 800]], 'url(#gMtn3)'],
    ]);
    s.walker = monk(s.Dg); T(s.walker.root, 900, 850, .45);
    s.floatW = ['simple', 'quiet', 'restrained', 'natural', 'subtle', 'plain?'].map((w, i) => {
      return text(root, w, 960, 540, { font: FONT.serif, size: 58, italic: true, weight: 300, fill: C.sumi });
    });
  },
  draw(t) {
    const s = this, q = TIM.meaning.cues, D = this.dur;
    O(s.A, R(t, .2, .6) * (1 - R(t, q[1] - .3, .5)));
    strokeReveal(s.arc, R(t, q[0] + 1.6, 1.6));
    O(s.arrowHead, R(t, q[0] + 3.1, .3));
    O(s.arcK, R(t, q[0] + 2.2, .6));
    const bIn = R(t, q[1] - .1, .9, 'out');
    O(s.B, bIn * (1 - R(t, q[3] + .2, .7)));
    [1.0, 2.6, 4.2, 5.2].forEach((d, i) => O(s.lbls[i], R(t, q[1] + d, .5) * (1 - R(t, q[2] - .2, .5))));
    const z = R(t, q[2] + .2, 5.2, 'sine') * (1 - R(t, q[3] - .1, 1.0));
    zoomTo(s.cam, lerp(1, 2.4, z), 960, 470);
    O(s.bowl.crack, R(t, q[2] + 2.4, 1.0));
    strokeReveal(s.bowl.crack, R(t, q[2] + 2.4, 2.4));
    O(s.hint, R(t, q[2] + 2.8, .6) * (1 - R(t, q[3] - .3, .5)));
    s.floatW.forEach((w, i) => {
      const t0 = q[3] + .3 + i * .35, k = clamp((t - t0) / 3.6);
      const ang = i * 1.05 + .4, rad = 80 + k * 520;
      w.setAttribute('x', (960 + Math.cos(ang) * rad).toFixed(1));
      w.setAttribute('y', (520 + Math.sin(ang) * rad * .55).toFixed(1));
      O(w, k > 0 ? Math.sin(Math.min(1, k) * Math.PI) * .9 : 0);
    });
    const dIn = R(t, q[3] + 3.6, 1.6, 'out');
    O(s.Dg, dIn);
    s.mt.forEach((m, i) => T(m, 0, (1 - dIn) * (80 + i * 60)));
    const wk = clamp((t - (q[3] + 4.6)) / 4);
    O(s.walker.root, R(t, q[3] + 4.6, .6));
    T(s.walker.root, lerp(760, 1060, wk), 850, .45);
    s.walker.walk(t * 1.6);
  }
};

// ================= 3. BIRTH =================
SC.birth = {
  build(root) {
    const s = this;
    s.port = g(root);
    bg(s.port, 'url(#gSky)');
    s.cam = g(s.port);
    mountains(s.cam, [[[[0, 520], [260, 450], [520, 500], [800, 430], [1100, 500], [1400, 440], [1700, 500], [1920, 470]], '#C3CBBE']]);
    el('rect', { x: 0, y: 560, width: W, height: 300, fill: 'url(#bgSea)' }, s.cam);
    s.waves = [0, 1, 2, 3].map(i => el('path', { d: '', stroke: '#E8EEF0', 'stroke-width': 3, fill: 'none', opacity: .55 }, s.cam));
    s.boats = [[1320, 640, 1], [1560, 690, .8], [1760, 625, .65]].map(([x, y, sc]) => {
      const b = g(s.cam);
      el('path', { d: 'M-70 0 Q 0 30 70 0 L58 -10 L-58 -10 Z', fill: '#6A4E38' }, b);
      el('line', { x1: 0, y1: -10, x2: 0, y2: -120, stroke: '#6A4E38', 'stroke-width': 4 }, b);
      el('rect', { x: -40, y: -118, width: 80, height: 92, fill: C.cream, opacity: .95 }, b);
      return [b, x, y, sc];
    });
    el('path', { d: 'M0 760 C 300 740 700 750 1100 770 C 1300 780 1500 800 1920 790 L1920 1080 L0 1080 Z', fill: '#D9C9A8' }, s.cam);
    el('path', { d: 'M0 820 C 400 800 900 815 1920 830 L1920 1080 L0 1080 Z', fill: '#CDBA94' }, s.cam);
    const house = (x, w, h, roof, wall = '#E9DCC4') => {
      const hg = g(s.cam);
      el('rect', { x: x - w / 2, y: 800 - h, width: w, height: h, fill: wall }, hg);
      el('path', { d: `M${x - w / 2 - 18} ${800 - h + 4} L${x} ${800 - h - roof} L${x + w / 2 + 18} ${800 - h + 4} Z`, fill: '#4E4A45' }, hg);
      el('rect', { x: x - 14, y: 800 - 44, width: 28, height: 44, fill: '#5A4A3A' }, hg);
      return hg;
    };
    [[180, 120, 80, 50], [330, 140, 90, 54], [480, 110, 76, 46], [1040, 120, 80, 48], [1180, 130, 86, 52]].forEach(a => house(...a));
    s.big = g(s.cam);
    const bh = house(720, 230, 120, 70); s.big.appendChild(bh);
    const kura = g(s.big);
    el('rect', { x: 860, y: 640, width: 110, height: 160, fill: '#F4EFE6' }, kura);
    el('path', { d: 'M846 644 L915 600 L984 644 Z', fill: '#3A3631' }, kura);
    el('rect', { x: 860, y: 760, width: 110, height: 40, fill: '#5C5650' }, kura);
    s.title = g(root);
    text(s.title, '1758', 200, 250, { font: FONT.serif, size: 150, weight: 300, anchor: 'start' });
    text(s.title, 'Izumozaki, Echigo Province', 206, 310, { font: FONT.sans, size: 32, weight: 500, anchor: 'start', ls: 1 });
    text(s.title, 'a busy port town on the Sea of Japan', 206, 360, { font: FONT.serif, size: 34, italic: true, weight: 300, anchor: 'start', fill: '#5b5752' });
    s.pin = g(s.cam);
    el('path', { d: 'M0 0 C -26 -34 -26 -60 0 -60 C 26 -60 26 -34 0 0 Z', fill: C.kaki }, s.pin);
    el('circle', { cx: 0, cy: -40, r: 9, fill: C.cream }, s.pin);
    s.nameCard = g(s.cam);
    el('rect', { x: 560, y: 410, width: 330, height: 110, rx: 18, fill: C.cream }, s.nameCard);
    text(s.nameCard, 'Yamamoto Eizō', 725, 462, { font: FONT.serif, size: 40, weight: 400 });
    text(s.nameCard, 'born to a wealthy family', 725, 500, { font: FONT.sans, size: 22, fill: C.sandD, weight: 500, ls: 1 });
    s.boy = child(s.cam, C.indigoL); T(s.boy.root, 640, 860, 1.05);
    s.tags = [['eldest son', 470, 700], ['the heir', 470, 770]].map(([w, x, y]) => chip(s.cam, w, x, y, { bg: C.cream }));
    // road to temple
    s.road = g(root);
    bg(s.road, 'url(#bgWarm)');
    s.rc = g(s.road);
    mountains(s.rc, [[[[0, 620], [300, 560], [700, 600], [1100, 520], [1500, 580], [1920, 540]], 'url(#gMtn1)'],
    [[[0, 760], [500, 720], [1000, 740], [1400, 680], [1920, 720]], C.sageL]]);
    el('path', { d: 'M0 860 C 500 840 1000 850 1920 820 L1920 1080 L0 1080 Z', fill: C.sand }, s.rc);
    el('path', { d: 'M-20 900 C 500 880 1000 880 1500 840', stroke: '#C9B48E', 'stroke-width': 40, fill: 'none', 'stroke-linecap': 'round' }, s.rc);
    const hs = g(s.rc); el('rect', { x: 120, y: 780, width: 150, height: 100, fill: '#E9DCC4' }, hs); el('path', { d: 'M100 784 L195 730 L290 784 Z', fill: '#4E4A45' }, hs);
    s.temple = g(s.rc);
    el('rect', { x: 1440, y: 800, width: 320, height: 28, fill: '#8C7A62' }, s.temple);
    [1480, 1560, 1640, 1720].forEach(x => el('rect', { x: x - 9, y: 690, width: 18, height: 110, fill: '#8B3A2E' }, s.temple));
    el('path', { d: 'M1390 700 C 1470 690 1520 640 1600 610 C 1680 640 1730 690 1810 700 L1790 712 L1410 712 Z', fill: '#3F3A35' }, s.temple);
    s.youth = child(s.rc, C.indigoL); T(s.youth.root, 400, 890, 1.35);
    s.young = monk(s.rc); T(s.young.root, 400, 890, .62);
    s.ageTag = chip(s.road, 'c. 1775, around age 18', 960, 220, { bg: C.cream });
    // name cards
    s.names = g(root);
    bg(s.names, 'url(#bgWarm)');
    text(s.names, 'Ryōkan Taigu', 960, 250, { font: FONT.serif, size: 104, weight: 300 });
    text(s.names, '大愚良寛', 960, 330, { font: FONT.jp, size: 46, ls: 18, fill: '#5b5752' });
    s.cards = [['良', 'good', 560], ['寛', 'broad-hearted', 960], ['大愚', 'the great fool', 1360]].map(([k, e, x], i) => {
      const cg = g(s.names);
      el('rect', { x: x - 180, y: 440, width: 360, height: 400, rx: 26, fill: i === 2 ? '#E9D9C6' : C.cream }, cg);
      text(cg, k, x, 650, { font: FONT.jp, size: k.length > 1 ? 120 : 150, fill: [C.indigo, C.moss, C.kaki][i] });
      text(cg, e, x, 760, { font: FONT.serif, size: 46, italic: true, weight: 300 });
      return cg;
    });
    s.bracket = g(s.names);
    el('path', { d: 'M400 880 Q 400 910 430 910 L1090 910 Q 1120 910 1120 880', stroke: C.sandD, 'stroke-width': 3, fill: 'none' }, s.bracket);
    text(s.bracket, 'Ryōkan', 760, 960, { font: FONT.sans, size: 28, weight: 500, fill: C.sandD, ls: 3 });
    el('path', { d: 'M1200 880 Q 1200 910 1230 910 L1490 910 Q 1520 910 1520 880', stroke: C.sandD, 'stroke-width': 3, fill: 'none' }, s.bracket);
    text(s.bracket, 'Taigu', 1360, 960, { font: FONT.sans, size: 28, weight: 500, fill: C.sandD, ls: 3 });
  },
  draw(t) {
    const s = this, q = TIM.birth.cues;
    s.waves.forEach((w, i) => w.setAttribute('d', wavyPath(0, 1920, 600 + i * 45, 5, 260 + i * 40, t * (1 + i * .3) + i)));
    s.boats.forEach(([b, x, y, sc], i) => T(b, x + Math.sin(t * .3 + i) * 10, y + Math.sin(t * 1.3 + i * 2) * 5, sc, Math.sin(t * 1.1 + i) * 2));
    const portVis = 1 - R(t, q[2] - .1, .7);
    O(s.port, portVis);
    O(s.title, R(t, q[0] + .2, .8) * (1 - R(t, q[1] - .4, .5)));
    const pk = R(t, q[0] + 6.0, .6, 'back');
    O(s.pin, R(t, q[0] + 6.0, .3)); T(s.pin, 720, 640 - 40 * (1 - pk), 1);
    O(s.nameCard, R(t, q[0] + 6.6, .6) * (1 - R(t, q[1] + 2.4, .4)));
    const z = R(t, q[1] - .3, 1.6);
    zoomTo(s.cam, lerp(1, 1.55, z) * (1 + .02 * t / 12), lerp(960, 690, z), lerp(540, 760, z));
    O(s.boy.root, R(t, q[1] + .2, .6)); s.boy.hop(t * 1.2, .3);
    O(s.tags[0], R(t, q[1] + .4, .5)); O(s.tags[1], R(t, q[1] + 1.6, .5));
    O(s.road, R(t, q[2] - .1, .7) * (1 - R(t, q[3] - .3, .6)));
    const wk = clamp((t - (q[2] + .4)) / 4.6);
    const x = lerp(400, 1280, EZ.sine(wk));
    const morph = R(t, q[2] + 3.4, .9);
    T(s.youth.root, x, 890, 1.35); O(s.youth.root, 1 - morph); s.youth.hop(t * 2.4, wk < 1 ? .4 : 0);
    T(s.young.root, x, 890, .62); O(s.young.root, morph); s.young.walk(t * 1.2, wk < 1 ? 1 : 0);
    O(s.ageTag, R(t, q[2] + .8, .6));
    O(s.names, R(t, q[3] - .3, .6));
    [3.0, 3.9, 5.2].forEach((d, i) => { const k = R(t, q[3] + d, .6, 'back'); O(s.cards[i], R(t, q[3] + d, .3)); T(s.cards[i], 0, (1 - k) * 60); });
    O(s.bracket, R(t, q[3] + 5.6, .6));
  }
};

// ================= 4. ROAD =================
SC.road = {
  build(root) {
    const s = this;
    s.A = g(root);
    bg(s.A, 'url(#bgMist)');
    el('rect', { x: 0, y: 820, width: W, height: 260, fill: '#C9BBA2' }, s.A);
    el('rect', { x: 0, y: 812, width: W, height: 10, fill: '#A8977A' }, s.A);
    [380, 1540].forEach(x => el('rect', { x: x - 14, y: 300, width: 28, height: 520, fill: '#8B3A2E', opacity: .85 }, s.A));
    el('rect', { x: 340, y: 280, width: 1240, height: 26, fill: '#3F3A35' }, s.A);
    s.teacher = seated(s.A, '#5E5A63'); T(s.teacher, 760, 820, 1.25);
    s.student = seated(s.A, C.robe); T(s.student, 1160, 820, 1.05);
    s.smoke = el('path', { d: '', stroke: '#8E8A84', 'stroke-width': 3, fill: 'none', opacity: .6 }, s.A);
    el('rect', { x: 955, y: 760, width: 10, height: 60, fill: '#6B4E36' }, s.A);
    s.kTag = chip(s.A, 'Kokusen, his teacher', 760, 560, { bg: C.cream });
    s.eTag = chip(s.A, 'Entsū-ji temple, far from home', 960, 950, { bg: C.cream });
    s.tl = g(s.A);
    el('line', { x1: 560, y1: 170, x2: 1360, y2: 170, stroke: C.sandD, 'stroke-width': 4, 'stroke-linecap': 'round' }, s.tl);
    s.tlFill = el('line', { x1: 560, y1: 170, x2: 560, y2: 170, stroke: C.kaki, 'stroke-width': 6, 'stroke-linecap': 'round' }, s.tl);
    s.tlDot = el('circle', { cx: 560, cy: 170, r: 13, fill: C.kaki }, s.tl);
    s.tlYear = text(s.tl, '1779', 560, 135, { font: FONT.serif, size: 46, weight: 400 });
    text(s.tl, '1779', 560, 220, { font: FONT.sans, size: 22, fill: C.sandD, weight: 500 });
    text(s.tl, '1791', 1360, 220, { font: FONT.sans, size: 22, fill: C.sandD, weight: 500 });
    s.parts = g(s.A);
    s.pp = Array.from({ length: 40 }, (_, i) => el('circle', { r: 5, fill: C.rose, opacity: .7 }, s.parts));
    s.B = g(root);
    bg(s.B, 'url(#gSky)');
    s.far = g(s.B); s.mid = g(s.B); s.near = g(s.B);
    const ridge = (p, y, amp, col, seed, op = 1) => {
      const rr = rng(seed); const pts = [];
      for (let x = -200; x <= 4200; x += 200) pts.push([x, y - rr() * amp]);
      const d = 'M' + pts.map(([x, yy]) => `${x} ${yy.toFixed(0)}`).join(' L') + ` L4200 1080 L-200 1080 Z`;
      el('path', { d, fill: col, opacity: op }, p);
    };
    ridge(s.far, 560, 160, '#C7CEC0', 3); ridge(s.mid, 700, 140, C.sage, 5, .9);
    el('path', { d: 'M-200 840 L4200 840 L4200 1080 L-200 1080 Z', fill: '#D8C7A6' }, s.near);
    el('path', { d: 'M-200 880 C 400 860 900 900 1500 870 C 2100 840 2700 900 3300 870 C 3700 850 4000 880 4200 870', stroke: '#C4AE88', 'stroke-width': 46, fill: 'none' }, s.near);
    s.trees = g(s.near);
    [300, 900, 1500, 2300, 2900, 3600].forEach((x, i) => { const pn = pine(s.trees, 1.8 + (i % 2) * .5, '#4E5C49'); pn.setAttribute('transform', `translate(${x} 860) scale(${1.8 + (i % 2) * .5})`); });
    s.steps = g(s.B);
    s.prints = Array.from({ length: 14 }, () => el('ellipse', { rx: 10, ry: 5, fill: '#A08B66', opacity: 0 }, s.steps));
    s.walker = monk(s.B);
    s.wTag = chip(s.B, 'a wandering monk', 960, 240, { bg: C.cream });
    s.yTag = chip(s.B, '1791', 960, 160, { bg: 'none', bgo: 0, size: 40 });
  },
  draw(t) {
    const s = this, q = TIM.road.cues, D = this.dur;
    O(s.A, 1 - R(t, q[1] + 2.4, .9));
    const k = clamp((t - (q[0] + .6)) / 5.4);
    const x = lerp(560, 1360, EZ.io(k));
    s.tlFill.setAttribute('x2', x.toFixed(1)); s.tlDot.setAttribute('cx', x.toFixed(1));
    s.tlYear.setAttribute('x', x.toFixed(1)); s.tlYear.textContent = String(Math.round(lerp(1779, 1791, EZ.io(k))));
    O(s.tl, R(t, .4, .6));
    O(s.kTag, R(t, q[0] + 4.0, .5) * (1 - R(t, q[1] - .2, .4)));
    O(s.eTag, R(t, q[0] + 4.8, .5) * (1 - R(t, q[1] - .2, .4)));
    O(s.teacher, 1 - R(t, q[1] + .3, 1.4));
    let d = 'M960 760';
    for (let i = 1; i < 12; i++) d += ` L${(960 + Math.sin(t * 1.3 + i * .7) * 10 * (i / 12)).toFixed(1)} ${760 - i * 22}`;
    s.smoke.setAttribute('d', d); O(s.smoke, .55 * (1 - R(t, q[1] + .2, 1.0)));
    const cols = [C.rose, C.sageL, C.clay, '#FFFFFF'];
    const rr = rng(11);
    s.pp.forEach((c, i) => {
      const sx = rr() * 1920, sp = 60 + rr() * 60, ph = rr() * 10;
      const yy = ((t * sp + ph * 100) % 900) + 100;
      c.setAttribute('cx', (sx + Math.sin(t + i) * 30).toFixed(1)); c.setAttribute('cy', yy.toFixed(1));
      const season = Math.floor(((t - .5) / 1.5)) % 4;
      c.setAttribute('fill', cols[(season + 4) % 4]);
    });
    O(s.parts, .8 * (1 - R(t, q[1], .6)));
    O(s.B, R(t, q[1] + 2.4, .9));
    const tb = Math.max(0, t - (q[1] + 2.4));
    T(s.far, -tb * 30, 0); T(s.mid, -tb * 70, 0); T(s.near, -tb * 160, 0);
    T(s.walker.root, 960, 900, .62); s.walker.walk(tb * 1.6);
    s.prints.forEach((p, i) => {
      const age = tb - i * .3;
      const px = 940 - (age * 160) + (i % 2) * 12;
      p.setAttribute('cx', px.toFixed(1)); p.setAttribute('cy', (906 + (i % 2) * 8).toFixed(1));
      O(p, age > 0 ? .5 * (1 - clamp(age / 3)) : 0);
    });
    O(s.wTag, R(t, q[1] + 4.6, .6)); O(s.yTag, R(t, q[1] + 2.8, .6));
  }
};

// ================= 5. HUT =================
SC.hut = {
  build(root) {
    const s = this;
    s.sky = bg(root, 'url(#gSky)');
    s.cam = g(root);
    s.sun = el('circle', { r: 46, fill: '#F1D9A8' }, s.cam);
    mountains(s.cam, [
      [[[0, 600], [300, 520], [620, 560], [980, 300], [1300, 470], [1600, 420], [1920, 520]], 'url(#gMtn1)'],
      [[[0, 760], [400, 660], [760, 700], [1100, 590], [1500, 660], [1920, 620]], 'url(#gMtn2)'],
      [[[0, 900], [400, 860], [800, 820], [1150, 760], [1500, 800], [1920, 780]], 'url(#gMtn3)'],
    ]);
    el('path', { d: 'M300 1000 C 600 930 800 860 1000 790', stroke: '#8E9A84', 'stroke-width': 18, fill: 'none', 'stroke-linecap': 'round', opacity: .6 }, s.cam);
    s.snowCap = el('path', { d: 'M976 662 L1056 594 L1104 594 L1184 662 Z', fill: '#FBFBF8', opacity: 0 }, s.cam);
    s.h = hut(s.cam, 1.1); s.h.root.setAttribute('transform', 'translate(1080 790) scale(1.1)');
    s.snowCap.parentNode.appendChild(s.snowCap);
    const pn = pine(s.cam, 2.4, '#3F4A3B'); pn.setAttribute('transform', 'translate(1300 800) scale(2.4)');
    s.wood = g(s.cam);
    [0, 1, 2, 3, 4].forEach(i => el('rect', { x: 880 + i * 6, y: 770 - i * 8, width: 70, height: 10, rx: 5, fill: '#8A6A48', transform: `rotate(-8 ${880 + i * 6} ${770 - i * 8})` }, s.wood));
    s.walker = monk(s.cam);
    s.kTag = chip(s.cam, 'Mount Kugami', 980, 250, { bg: C.cream });
    s.info = g(root);
    text(s.info, '五合庵', 400, 330, { font: FONT.jp, size: 110, fill: C.sumi });
    text(s.info, 'Gogō-an', 400, 410, { font: FONT.serif, size: 56, italic: true, weight: 300 });
    text(s.info, 'the hut of five measures', 400, 460, { font: FONT.sans, size: 26, fill: '#5b5752', weight: 500, ls: 1 });
    s.masu = [0, 1, 2, 3, 4].map(i => {
      const m = g(s.info);
      el('path', { d: 'M-36 -10 L36 -10 L30 44 L-30 44 Z', fill: '#C9A879' }, m);
      el('path', { d: 'M-36 -10 L36 -10', stroke: '#9A7A52', 'stroke-width': 4 }, m);
      const rice = el('path', { d: 'M-34 -10 Q 0 -44 34 -10 Z', fill: '#FBF8F1' }, m);
      m.rice = rice;
      return m;
    });
    s.riceTag = text(s.info, '5 gō of rice a day, about 0.9 litres', 400, 690, { font: FONT.sans, size: 26, weight: 500 });
    s.prevTag = text(s.info, 'the ration of a monk who lived there before him', 400, 730, { font: FONT.serif, size: 26, italic: true, weight: 300, fill: '#5b5752' });
    s.yrs = g(root);
    s.yrN = text(s.yrs, '0', 400, 380, { font: FONT.serif, size: 190, weight: 300 });
    text(s.yrs, 'years', 400, 450, { font: FONT.sans, size: 34, weight: 500, ls: 8, fill: '#5b5752' });
    s.icons = g(root);
    s.badges = [['beg', 0], ['meditate', 1], ['study poetry', 2], ['write', 3]].map(([w, i]) => {
      const b = g(s.icons); const x = 600 + i * 240;
      el('circle', { cx: x, cy: 900, r: 70, fill: C.cream }, b);
      const ic = g(b, { transform: `translate(${x} 900)` });
      if (i === 0) { el('path', { d: 'M-40 -6 Q 0 50 40 -6 Z', fill: C.robe }, ic); el('ellipse', { cx: 0, cy: -6, rx: 40, ry: 9, fill: '#5a5652' }, ic); }
      if (i === 1) { const sd = seated(ic, C.robe); sd.setAttribute('transform', 'translate(0 40) scale(.42)'); }
      if (i === 2) { el('rect', { x: -34, y: -26, width: 68, height: 52, rx: 4, fill: '#E8DCC2', stroke: C.wood, 'stroke-width': 3 }, ic); [-12, 0, 12].forEach(yy => el('line', { x1: -22, y1: yy, x2: 22, y2: yy, stroke: '#8a7a5c', 'stroke-width': 3 }, ic)); }
      if (i === 3) { el('line', { x1: -26, y1: 30, x2: 22, y2: -34, stroke: C.wood, 'stroke-width': 8, 'stroke-linecap': 'round' }, ic); el('path', { d: 'M-26 30 L-38 46 L-18 38 Z', fill: C.ink }, ic); }
      text(b, w, x, 1010, { font: FONT.sans, size: 26, weight: 500 });
      return b;
    });
    s.snow = g(s.cam); s.flakes = Array.from({ length: 90 }, () => el('circle', { r: 4, fill: '#fff' }, s.snow));
    s.nightR = el('rect', { width: W, height: H, fill: '#1E2C38' }, root);
    s.glow = el('circle', { cx: 1123, cy: 727, r: 70, fill: 'url(#gMoonGlow)' }, root);
    s.rain = g(root); s.drops = Array.from({ length: 120 }, () => el('line', { stroke: '#B8C8D4', 'stroke-width': 2, opacity: .55 }, s.rain));
    s.leaves = g(root);
    s.lv = Array.from({ length: 16 }, (_, i) => el('path', { d: 'M0 0 C 8 -12 24 -12 32 0 C 24 12 8 12 0 0 Z', fill: [C.kaki, C.clay, '#A2643F', C.gold][i % 4] }, s.leaves));
    s.haiku = g(root);
    el('rect', { x: 120, y: 300, width: 860, height: 440, rx: 24, fill: C.cream, opacity: .9 }, s.haiku);
    s.hjp = text(s.haiku, '焚くほどは　風がもてくる　落葉かな', 180, 380, { font: FONT.jp, size: 32, anchor: 'start', fill: C.kaki });
    s.hl = ['Enough to light a fire:', 'the wind brings it,', 'in fallen leaves.'].map((w, i) => text(s.haiku, w, 180, 480 + i * 80, { font: FONT.serif, size: 62, italic: true, weight: 300, anchor: 'start' }));
    s.hby = text(s.haiku, 'RYŌKAN', 182, 705, { font: FONT.sans, size: 22, anchor: 'start', fill: C.sandD, weight: 500, ls: 6 });
  },
  draw(t) {
    const s = this, q = TIM.hut.cues, D = this.dur;
    camPush(s, t, D, 1, 1.05, 1080, 700);
    const wk = clamp((t - (q[0] + .6)) / 4.2);
    T(s.walker.root, lerp(380, 960, EZ.sine(wk)), lerp(990, 800, EZ.sine(wk)), lerp(.5, .38, wk));
    s.walker.walk(t * 1.6, wk < 1 ? 1 : 0);
    O(s.walker.root, 1 - R(t, q[1] + .5, .6));
    O(s.kTag, R(t, q[0] + 3.6, .6) * (1 - R(t, q[1] + 1, .5)));
    O(s.info, R(t, q[1] + .1, .7) * (1 - R(t, q[2] - .3, .5)));
    s.masu.forEach((m, i) => {
      const k = R(t, q[1] + 2.4 + i * .25, .5, 'back');
      T(m, 240 + i * 80, 600 + (1 - k) * 40, 1); O(m, R(t, q[1] + 2.4 + i * .25, .3));
      O(m.rice, R(t, q[1] + 4.6 + i * .12, .4));
    });
    O(s.riceTag, R(t, q[1] + 5.0, .6)); O(s.prevTag, R(t, q[1] + 7.2, .6));
    O(s.yrs, R(t, q[2], .5) * (1 - R(t, q[3] - .3, .5)));
    s.yrN.textContent = String(Math.round(20 * R(t, q[2] + .2, 2.4, 'out')));
    const cyc = clamp((t - q[2]) / (q[3] - q[2] + 1));
    const ph = (cyc * 5) % 1;
    s.sun.setAttribute('cx', lerp(300, 1700, ph).toFixed(1));
    s.sun.setAttribute('cy', (420 - Math.sin(ph * Math.PI) * 300).toFixed(1));
    O(s.sun, (t > q[2] && t < q[3] + 1) ? Math.sin(ph * Math.PI) : 0);
    O(s.icons, R(t, q[3], .4) * (1 - R(t, q[4] - .2, .5)));
    [.5, 3.6, 4.7, 6.2].forEach((d, i) => { const k = R(t, q[3] + d, .5, 'back'); O(s.badges[i], R(t, q[3] + d, .3)); T(s.badges[i], 0, (1 - k) * 40); });
    O(s.wood, R(t, q[4] + .3, .5) * (1 - R(t, q[5] + 1.5, .8)));
    const snowK = win(t, q[4] + 1.4, q[4] + 3.6, .5, .6);
    O(s.snow, snowK);
    const rr = rng(5);
    s.flakes.forEach((f, i) => { const x0 = rr() * 1920, sp = 50 + rr() * 60; f.setAttribute('cx', (x0 + Math.sin(t * 1.5 + i) * 20).toFixed(1)); f.setAttribute('cy', (((t * sp + rr() * 1000) % 1100) - 20).toFixed(1)); f.setAttribute('r', (2 + rr() * 4).toFixed(1)); });
    O(s.snowCap, R(t, q[4] + 2.0, .8) * (1 - R(t, q[5], .8)));
    const night = win(t, q[4] + 3.1, q[5] + .3, .8, .9);
    O(s.nightR, night * .62); O(s.glow, night);
    O(s.rain, night);
    const r2 = rng(9);
    s.drops.forEach(dd => { const x0 = r2() * 2000, sp = 900 + r2() * 400; const y = ((t * sp + r2() * 1100) % 1150) - 60; dd.setAttribute('x1', x0.toFixed(0)); dd.setAttribute('y1', y.toFixed(0)); dd.setAttribute('x2', (x0 - 8).toFixed(0)); dd.setAttribute('y2', (y + 30).toFixed(0)); });
    const lt = t - (q[5] - .4);
    const r3 = rng(21);
    s.lv.forEach((l, i) => {
      const delay = r3() * 3, y0 = 200 + r3() * 700, sp = 260 + r3() * 220;
      const u = lt - delay;
      const x = -80 + u * sp, y = y0 + Math.sin(u * 2 + i) * 40 + u * 20;
      T(l, x, y, 1.2, u * 140 + i * 30);
      O(l, u > 0 && x < 2000 ? .95 : 0);
    });
    O(s.haiku, R(t, q[5] - .2, .6));
    O(s.hjp, R(t, q[5] - .2, .6));
    [0.1, 1.6, 2.9].forEach((d, i) => O(s.hl[i], R(t, q[5] + d, .6)));
    O(s.hby, R(t, q[5] + 3.6, .6));
  }
};

// ================= 6. KITE =================
SC.kite = {
  build(root) {
    const s = this;
    bg(root, 'url(#gSky)');
    s.cam = g(root);
    mountains(s.cam, [[[[0, 620], [400, 560], [800, 600], [1200, 540], [1600, 590], [1920, 560]], '#C9D0C2'],
    [[[0, 760], [500, 700], [1000, 730], [1500, 690], [1920, 720]], C.sageL]]);
    [[300, 700], [420, 712], [1600, 705]].forEach(([x, y]) => { const hh = g(s.cam); el('rect', { x: x - 40, y: y - 40, width: 80, height: 40, fill: '#E2D6BE' }, hh); el('path', { d: `M${x - 52} ${y - 38} L${x} ${y - 70} L${x + 52} ${y - 38} Z`, fill: '#6A5D4B' }, hh); });
    el('path', { d: 'M0 840 C 500 820 1400 830 1920 820 L1920 1080 L0 1080 Z', fill: C.sage }, s.cam);
    s.monk = monk(s.cam, { noBowl: true, noStaff: true }); T(s.monk.root, 960, 880, .72);
    s.bowl = g(s.cam); el('path', { d: 'M-30 0 Q 0 34 30 0 Z', fill: C.robe }, s.bowl); el('ellipse', { cx: 0, cy: 0, rx: 30, ry: 7, fill: '#5a5652' }, s.bowl); T(s.bowl, 1090, 878, 1);
    s.kids = [[700, C.rose], [1240, C.indigoL], [1420, C.sand]].map(([x, c]) => { const k = child(s.cam, c); T(k.root, x, 886, 1.15); k.x = x; return k; });
    s.ball = temari(s.cam, 30);
    s.ballTag = chip(s.cam, 'temari, a cloth ball', 960, 380, { bg: C.cream });
    s.hsTag = chip(s.cam, 'hide and seek', 960, 460, { bg: C.cream });
    s.paperSmall = el('rect', { x: -26, y: -34, width: 52, height: 68, fill: C.cream, stroke: '#CDBFA5', 'stroke-width': 2 }, s.cam);
    s.adults = g(root);
    [[260, 1], [390, .95], [520, 1.05]].forEach(([x, sc]) => {
      const a = g(s.adults, { transform: `translate(${x} 900) scale(${sc})` });
      el('path', { d: 'M-40 0 C -42 -80 -34 -160 -22 -190 Q 0 -200 22 -190 C 34 -160 42 -80 40 0 Z', fill: '#9C968E' }, a);
      el('circle', { cx: 0, cy: -214, r: 24, fill: '#B9B2A8' }, a);
      el('rect', { x: 26, y: -150, width: 40, height: 52, fill: C.cream, stroke: '#CDBFA5', 'stroke-width': 2 }, a);
    });
    el('path', { d: 'M200 560 L580 900 M580 560 L200 900', stroke: '#B23A2B', 'stroke-width': 10, 'stroke-linecap': 'round', opacity: .8 }, s.adults);
    text(s.adults, 'adults: usually, no', 390, 520, { font: FONT.sans, size: 28, weight: 500 });
    s.sheet = g(root);
    s.frame = el('rect', { x: -230, y: -330, width: 460, height: 660, fill: 'none', stroke: '#6B5038', 'stroke-width': 22 }, s.sheet);
    el('rect', { x: -200, y: -300, width: 400, height: 600, fill: '#FBF8F1' }, s.sheet);
    el('rect', { x: -200, y: -300, width: 400, height: 600, fill: 'none', stroke: '#E3D8C4', 'stroke-width': 2 }, s.sheet);
    s.chars = ['天', '上', '大', '風'].map((ch, i) => text(s.sheet, ch, 0, -175 + i * 125, { font: FONT.thin, size: 120, fill: C.ink, baseline: 'middle' }));
    s.romaji = text(root, 'tenjō taifū', 1440, 480, { font: FONT.serif, size: 64, italic: true, weight: 300 });
    s.trans = text(root, 'Above in the sky, a great wind', 1440, 560, { font: FONT.sans, size: 30, weight: 500 });
    s.keep = chip(root, 'still preserved today', 760, 200, { bg: C.cream });
    s.ghost = g(root);
    el('path', { d: 'M-90 -120 L90 -120 L90 120 L-90 120 Z M-90 -120 L90 120 M90 -120 L-90 120', stroke: C.indigo, 'stroke-width': 4, 'stroke-dasharray': '14 12', fill: 'none' }, s.ghost);
    el('path', { d: 'M0 120 C 30 200 -30 260 10 340', stroke: C.indigo, 'stroke-width': 4, 'stroke-dasharray': '14 12', fill: 'none' }, s.ghost);
    s.ghostT = chip(root, 'the kite: never made', 1440, 200, { bg: C.cream });
  },
  draw(t) {
    const s = this, q = TIM.kite.cues, D = this.dur;
    camPush(s, t, D);
    const play = t < q[2] + .5;
    s.kids.forEach((k, i) => k.hop(t * (1.6 + i * .3), play ? .8 : .2));
    s.monk.walk(t * .8, .3);
    let bx = 830, by = 860;
    const bt = t - (q[1] - .2);
    if (bt > 0 && t < q[2] + .6) {
      const seq = [700, 960, 1240, 960, 1420, 960, 700, 960];
      const u = bt / .9, i = Math.floor(u) % (seq.length - 1), f = u - Math.floor(u);
      bx = lerp(seq[i], seq[i + 1], f); by = 800 - 260 * 4 * f * (1 - f);
    }
    T(s.ball, bx, by, 1, t * 200);
    O(s.ball, R(t, q[0] + 1.0, .5) * (1 - R(t, q[2] + .3, .4)));
    O(s.ballTag, R(t, q[1] + .3, .5) * (1 - R(t, q[2] - .3, .4)));
    O(s.hsTag, R(t, q[1] + 1.6, .5) * (1 - R(t, q[2] - .3, .4)));
    const kw = R(t, q[2] + .6, 1.6);
    T(s.kids[0].root, lerp(700, 870, kw), 886, 1.15);
    T(s.paperSmall, lerp(730, 900, kw), 800, 1); O(s.paperSmall, R(t, q[2] + .4, .4) * (1 - R(t, q[2] + 3.2, .3)));
    const big = R(t, q[2] + 3.2, 1.0, 'out');
    const toLeft = R(t, q[3] + 4.6, 1.0);
    const toFrame = R(t, q[4] - .2, 1.0);
    T(s.sheet, lerp(lerp(900, 960, big), 760, toLeft), lerp(800, 540, big), lerp(.13, .82, big) * lerp(1, .95, toFrame));
    O(s.sheet, R(t, q[2] + 3.15, .2));
    O(s.frame, toFrame);
    O(s.adults, win(t, q[3] + .4, q[3] + 4.4, .5, .6));
    [6.0, 6.5, 7.0, 7.5].forEach((d, i) => { const k = R(t, q[3] + d, .45, 'out'); O(s.chars[i], k); });
    O(s.romaji, R(t, q[3] + 7.9, .6) * (1 - R(t, q[4] - .3, .4)));
    O(s.trans, R(t, q[3] + 9.2, .6) * (1 - R(t, q[4] - .3, .4)));
    O(s.keep, R(t, q[4] + .6, .5));
    const gk = clamp((t - (q[4] + 2.3)) / 2.4);
    T(s.ghost, 1440 + Math.sin(gk * 6) * 20, lerp(900, 300, gk), .8, Math.sin(gk * 5) * 8);
    O(s.ghost, gk > 0 ? Math.sin(gk * Math.PI) * .9 : 0);
    O(s.ghostT, R(t, q[4] + 2.4, .5));
  }
};

// ================= 7. THIEF =================
SC.thief = {
  build(root) {
    const s = this;
    bg(root, '#3A3431');
    s.cam = g(root);
    el('rect', { x: 0, y: 860, width: W, height: 220, fill: '#2A2421' }, s.cam);
    el('rect', { x: 0, y: 852, width: W, height: 10, fill: '#4A403A' }, s.cam);
    const cid = uid('win');
    const clip = el('clipPath', { id: cid }, DEFS); el('circle', { cx: 1300, cy: 430, r: 200 }, clip);
    const wg = g(s.cam, { 'clip-path': `url(#${cid})` });
    el('rect', { x: 1000, y: 130, width: 600, height: 600, fill: 'url(#bgNight)' }, wg);
    s.mglow = el('circle', { cx: 1370, cy: 360, r: 150, fill: 'url(#gMoonGlow)' }, wg);
    s.moon = el('circle', { cx: 1370, cy: 360, r: 52, fill: '#F4EFE0' }, wg);
    const br = g(wg, { stroke: '#121619', 'stroke-linecap': 'round', fill: 'none' });
    el('path', { d: 'M1110 560 C 1180 520 1240 500 1300 498 C 1340 496 1370 480 1400 450', 'stroke-width': 9 }, br);
    const needles = (cx, cy, r, a0, a1, n) => { for (let i = 0; i < n; i++) { const a = (a0 + (a1 - a0) * i / (n - 1)) * Math.PI / 180; el('path', { d: `M${cx} ${cy} L${cx + r * Math.cos(a)} ${cy - r * Math.sin(a)}`, 'stroke-width': 3 }, br); } };
    needles(1400, 450, 46, 20, 160, 11); needles(1300, 498, 40, 30, 170, 10); needles(1200, 520, 36, 30, 160, 9);
    el('circle', { cx: 1300, cy: 430, r: 200, fill: 'none', stroke: '#6A5844', 'stroke-width': 22 }, s.cam);
    s.cushion = el('ellipse', { cx: 860, cy: 856, rx: 70, ry: 16, fill: '#6E5A6A' }, s.cam);
    s.monk = seated(s.cam, C.robe); T(s.monk, 1060, 860, .95);
    s.thief = g(s.cam);
    el('path', { d: 'M-40 0 C -44 -60 -30 -130 -10 -160 Q 20 -176 44 -150 C 54 -110 50 -50 40 0 Z', fill: '#14181C' }, s.thief);
    el('circle', { cx: 8, cy: -178, r: 24, fill: '#14181C' }, s.thief);
    el('path', { d: 'M-16 -184 Q 8 -206 32 -184', stroke: '#2a3138', 'stroke-width': 6, fill: 'none' }, s.thief);
    s.bundle = g(s.cam); el('circle', { cx: 0, cy: 0, r: 30, fill: '#8C7A5E' }, s.bundle); el('path', { d: 'M-10 -30 L0 -46 L10 -30', fill: '#8C7A5E' }, s.bundle);
    s.tag = chip(s.cam, 'almost nothing to take', 700, 300, { bg: C.cream });
    s.haiku = g(root);
    s.hjp = text(s.haiku, '盗人に　取り残されし　窓の月', 160, 390, { font: FONT.jp, size: 32, anchor: 'start', fill: C.gold });
    s.hl = ['The one thing the thief left:', 'the moon, framed in my window.'].map((w, i) => text(s.haiku, w, 160, 490 + i * 84, { font: FONT.serif, size: 60, italic: true, weight: 300, anchor: 'start', fill: '#F4EFE6' }));
  },
  draw(t) {
    const s = this, q = TIM.thief.cues, D = this.dur;
    const zk = R(t, q[2] - .3, 3.0);
    zoomTo(s.cam, lerp(1 + .02 * t / D, 1.18, zk), lerp(960, 1300, zk), lerp(540, 430, zk));
    const enter = R(t, q[0] + .3, 2.6, 'sine');
    const leave = R(t, q[1] + 1.6, 2.2, 'in');
    const tx = lerp(-120, 640, enter) - leave * 900;
    const tip = Math.abs(Math.sin(t * 3)) * 8 * (enter < 1 || leave > 0 ? 1 : 0);
    T(s.thief, tx, 860 - tip, 1, Math.sin(t * 2) * 2);
    const look = R(t, q[0] + 3.0, .4) * (1 - R(t, q[0] + 4.4, .4));
    s.thief.setAttribute('transform', s.thief.getAttribute('transform') + ` scale(${1 - 2 * look} 1)`);
    O(s.tag, win(t, q[0] + 3.4, q[1] + .3, .5, .5));
    const give = R(t, q[1] + .2, 1.2);
    const bx = lerp(1010, tx + 40, give), by = 780 - Math.sin(give * Math.PI) * 60;
    T(s.bundle, give >= 1 ? tx + 40 : bx, give >= 1 ? 780 - tip : by, 1);
    O(s.bundle, R(t, q[1], .4));
    O(s.mglow, .5 + .5 * R(t, q[2] - .3, 1.5));
    O(s.haiku, R(t, q[2], .7));
    O(s.hjp, R(t, q[2], .7));
    O(s.hl[0], R(t, q[2] + .1, .7)); O(s.hl[1], R(t, q[2] + 1.9, .7));
  }
};

// ================= 8. BRUSH =================
SC.brush = {
  build(root) {
    const s = this;
    bg(root, 'url(#bgWarm)');
    s.A = g(root);
    el('rect', { x: 700, y: 120, width: 520, height: 840, fill: '#FBF8F1' }, s.A);
    el('rect', { x: 700, y: 120, width: 520, height: 840, fill: 'none', stroke: '#E1D6C2', 'stroke-width': 2 }, s.A);
    const cid = uid('wipe');
    const clip = el('clipPath', { id: cid }, DEFS);
    s.wipe = el('rect', { x: 700, y: 120, width: 520, height: 0 }, clip);
    const kg = g(s.A, { 'clip-path': `url(#${cid})` });
    text(kg, '渋', 960, 420, { font: FONT.thin, size: 330, fill: C.ink, baseline: 'middle' });
    text(kg, 'い', 960, 760, { font: FONT.thin, size: 330, fill: C.ink, baseline: 'middle' });
    s.notes = [['careless?', 470, 330, 740, 360], ['thin lines', 1460, 330, 1150, 380], ['uneven', 470, 640, 770, 660], ['almost childlike', 1470, 760, 1120, 760]].map(([w, x, y, ax, ay]) => {
      const n = g(s.A);
      el('path', { d: `M${x + (x < 960 ? 110 : -130)} ${y - 10} Q ${(x + ax) / 2} ${y - 60} ${ax} ${ay}`, stroke: C.kaki, 'stroke-width': 3, fill: 'none', 'stroke-dasharray': '2 9', 'stroke-linecap': 'round' }, n);
      text(n, w, x, y, { font: FONT.serif, size: 48, italic: true, weight: 300 });
      return n;
    });
    s.B = g(root);
    el('rect', { x: 560, y: 120, width: 800, height: 760, fill: '#D8CBB4' }, s.B);
    el('rect', { x: 520, y: 860, width: 880, height: 40, fill: '#7A5A3C' }, s.B);
    el('rect', { x: 840, y: 160, width: 240, height: 620, fill: '#5E6B5A' }, s.B);
    el('rect', { x: 860, y: 220, width: 200, height: 500, fill: '#F6F1E6' }, s.B);
    vtext(s.B, '天上大風', 960, 300, 84, { step: 1.2 });
    el('rect', { x: 830, y: 150, width: 260, height: 14, rx: 7, fill: '#3A3631' }, s.B);
    el('rect', { x: 830, y: 776, width: 260, height: 14, rx: 7, fill: '#3A3631' }, s.B);
    s.viewers = [[700, C.robe2], [1220, '#7D6E62']].map(([x, c]) => { const v = seated(s.B, c); T(v, x, 1010, .9); return v; });
    s.then = chip(s.B, 'in his lifetime', 420, 400, { bg: C.cream });
    s.now = chip(s.B, 'and today', 1500, 400, { bg: C.cream });
    s.Cq = g(root);
    text(s.Cq, 'How the novelist Natsume Sōseki saw it', 960, 420, { font: FONT.sans, size: 30, weight: 500, fill: '#5b5752', ls: 1 });
    s.qt = text(s.Cq, 'pure, innocent elegance', 960, 560, { font: FONT.serif, size: 104, italic: true, weight: 300 });
    s.qline = el('path', { d: 'M640 610 Q 960 640 1280 606', stroke: C.kaki, 'stroke-width': 5, fill: 'none', 'stroke-linecap': 'round' }, s.Cq);
  },
  draw(t) {
    const s = this, q = TIM.brush.cues;
    O(s.A, 1 - R(t, q[1] - .3, .6));
    s.wipe.setAttribute('height', (840 * R(t, q[0] + .2, 3.0, 'sine')).toFixed(1));
    [2.3, 3.9, 4.8, 5.8].forEach((d, i) => O(s.notes[i], R(t, q[0] + d, .5)));
    O(s.B, R(t, q[1] - .3, .7) * (1 - R(t, q[2] - .3, .6)));
    s.viewers.forEach((v, i) => T(v, i ? 1220 : 700, 1010, .9));
    O(s.then, R(t, q[1] + .9, .5)); O(s.now, R(t, q[1] + 3.0, .5));
    O(s.Cq, R(t, q[2] - .1, .6));
    O(s.qt, R(t, q[2] + 2.5, .8));
    strokeReveal(s.qline, R(t, q[2] + 3.0, 1.2));
  }
};

// ================= 9. ESSENCE =================
SC.essence = {
  build(root) {
    const s = this;
    bg(root, 'url(#bgWarm)');
    s.A = g(root);
    s.pp = persimmon(s.A, DEFS); T(s.pp.root, 560, 540, .55); s.pp.setBite(1);
    s.mk = monk(s.A); T(s.mk.root, 1360, 700, .8);
    s.dl = el('path', { d: 'M720 520 L1220 520', stroke: C.sandD, 'stroke-width': 4, 'stroke-dasharray': '4 14', 'stroke-linecap': 'round' }, s.A);
    s.qm = text(s.A, '?', 970, 480, { font: FONT.serif, size: 160, weight: 300, fill: C.kaki });
    s.B = g(root);
    s.orn = g(s.B); const r1 = rng(31);
    for (let i = 0; i < 46; i++) { const a = r1() * Math.PI * 2, rr2 = r1() * 170; el('circle', { cx: 560 + Math.cos(a) * rr2, cy: 520 + Math.sin(a) * rr2, r: 10 + r1() * 26, fill: [C.gold, '#B23A2B', C.indigo, C.rose, '#E0B35A'][i % 5], opacity: .85, stroke: '#7a5a2a', 'stroke-width': 2 }, s.orn); }
    for (let i = 0; i < 8; i++) el('path', { d: `M560 520 L${560 + Math.cos(i * .785) * 220} ${520 + Math.sin(i * .785) * 220}`, stroke: C.gold, 'stroke-width': 6 }, s.orn);
    s.ornT = text(s.B, 'decoration', 560, 820, { font: FONT.serif, size: 54, italic: true, weight: 300 });
    s.ornX = strike(s.B, 430, 690, 806);
    s.sph = g(s.B);
    const rg = el('radialGradient', { id: 'gShiny', cx: .35, cy: .3, r: .8 }, DEFS);
    [[0, '#FFFFFF'], [.25, '#E7EEF3'], [1, '#7D93A5']].forEach(([o, c]) => el('stop', { offset: o, 'stop-color': c }, rg));
    el('circle', { cx: 1360, cy: 520, r: 190, fill: 'url(#gShiny)' }, s.sph);
    s.sphT = text(s.B, 'perfection', 1360, 820, { font: FONT.serif, size: 54, italic: true, weight: 300 });
    s.sphX = strike(s.B, 1230, 1490, 806);
    s.stroke = el('path', { d: 'M760 560 C 860 500 980 470 1080 500 C 1140 518 1170 560 1160 600', stroke: C.ink, 'stroke-width': 26, fill: 'none', 'stroke-linecap': 'round' }, s.B);
    s.C = g(root);
    el('line', { x1: 260, y1: 780, x2: 1660, y2: 780, stroke: C.sandD, 'stroke-width': 3 }, s.C);
    s.items = [];
    const it0 = g(s.C); el('path', { d: 'M-90 20 C -40 -30 30 -40 80 -10 C 96 0 100 20 92 36', stroke: C.ink, 'stroke-width': 16, fill: 'none', 'stroke-linecap': 'round' }, it0); T(it0, 460, 700); s.items.push(it0);
    const it1 = g(s.C); hut(it1, .8); T(it1, 820, 780); s.items.push(it1);
    const it2 = g(s.C); const tb = teaBowl(it2); tb.root.setAttribute('transform', 'scale(.5)'); T(it2, 1160, 724); s.items.push(it2);
    const it3 = g(s.C); temari(it3, 56); T(it3, 1480, 722); s.items.push(it3);
    s.D = g(root);
    s.ripples = [0, 1, 2, 3].map(i => el('ellipse', { cx: 960, cy: 560, rx: 10, ry: 3, fill: 'none', stroke: C.indigoL, 'stroke-width': 3 }, s.D));
    s.big = heavy(text(s.D, '渋い', 960, 470, { font: FONT.thin, size: 230, fill: C.ink }), 3);
    s.words = ['quiet', 'unpolished', 'deeper than it first appears'].map((w, i) => text(s.D, w, 960, 690 + i * 68, { font: FONT.serif, size: i === 2 ? 52 : 48, italic: true, weight: 300 }));
    s.walker = monk(root);
  },
  draw(t) {
    const s = this, q = TIM.essence.cues;
    O(s.A, R(t, .2, .6) * (1 - R(t, q[1] - .3, .6)));
    strokeReveal(s.dl, R(t, q[0] + 1.2, 1.4));
    const qk = R(t, q[0] + 2.4, .6, 'back'); O(s.qm, R(t, q[0] + 2.4, .3)); T(s.qm, 970 * (1 - qk), 430 * (1 - qk), qk);
    O(s.B, R(t, q[1] - .1, .6) * (1 - R(t, q[2] - .3, .5)));
    O(s.orn, R(t, q[1], .5) * (1 - R(t, q[1] + 3.8, 1.0))); O(s.ornT, R(t, q[1], .5) * (1 - R(t, q[1] + 3.8, 1.0)));
    O(s.ornX, R(t, q[1] + 1.4, .3) * (1 - R(t, q[1] + 3.8, 1.0)));
    O(s.sph, R(t, q[1] + 2.0, .5) * (1 - R(t, q[1] + 3.8, 1.0))); O(s.sphT, R(t, q[1] + 2.0, .5) * (1 - R(t, q[1] + 3.8, 1.0)));
    O(s.sphX, R(t, q[1] + 2.9, .3) * (1 - R(t, q[1] + 3.8, 1.0)));
    strokeReveal(s.stroke, R(t, q[1] + 4.6, 1.4, 'out')); O(s.stroke, R(t, q[1] + 4.6, .2));
    O(s.C, R(t, q[2] - .1, .5) * (1 - R(t, q[3] - .2, .7)));
    [0.3, 1.7, 2.4, 3.2].forEach((d, i) => { const k = R(t, q[2] + d, .5, 'back'); O(s.items[i], R(t, q[2] + d, .3) * (1 - .7 * R(t, q[3], .8))); });
    O(s.D, R(t, q[3] - .1, .6));
    s.ripples.forEach((r, i) => {
      const u = ((t - q[3] - i * .9) / 3.6);
      const k = u > 0 ? u % 1 : -1;
      r.setAttribute('rx', (40 + 420 * Math.max(0, k)).toFixed(1)); r.setAttribute('ry', (12 + 110 * Math.max(0, k)).toFixed(1));
      O(r, k >= 0 ? .7 * (1 - k) : 0);
    });
    O(s.big, R(t, q[3] + .1, .9));
    [.4, 1.2, 2.2].forEach((d, i) => O(s.words[i], R(t, q[3] + d, .6) * (1 - .6 * R(t, q[4], .6))));
    const wk = clamp((t - (q[4] + .2)) / 5.0);
    T(s.walker.root, lerp(300, 1650, wk), 1010, .42); s.walker.walk(t * 1.6);
    O(s.walker.root, win(t, q[4] + .2, q[4] + 5.4, .6, .6));
  }
};

// ================= 10. FAREWELL =================
SC.farewell = {
  build(root) {
    const s = this;
    bg(root, 'url(#bgAutumn)');
    s.A = g(root);
    mountains(s.A, [[[[0, 680], [400, 600], [800, 640], [1200, 580], [1600, 640], [1920, 600]], '#D8C3B0'], [[[0, 820], [600, 780], [1200, 800], [1920, 770]], '#CBB09A']]);
    const h = hut(s.A, .9); h.root.setAttribute('transform', 'translate(1500 790) scale(.9)');
    s.ry = seated(s.A, C.robe); T(s.ry, 1080, 880, 1);
    s.te = g(s.A);
    const ts = seated(s.te, '#8D8796'); ts.setAttribute('transform', 'translate(780 880) scale(.92)');
    el('path', { d: 'M752 772 C 752 730 808 730 808 772 L810 800 L750 800 Z', fill: '#E9E4DC' }, s.te);
    s.teTag = chip(s.A, 'Teishin', 780, 560, { bg: C.cream });
    s.slips = Array.from({ length: 5 }, () => el('rect', { x: -16, y: -22, width: 32, height: 44, fill: C.cream, stroke: '#CDBFA5', 'stroke-width': 1.5 }, s.A));
    s.B = g(root);
    s.paper = g(s.B);
    el('rect', { x: 1260, y: 160, width: 380, height: 700, fill: '#FBF8F1' }, s.paper);
    s.vlines = ['ちるもみぢ', 'おもてを見せて', 'うらを見せ'].map((w, i) => vtext(s.paper, w, 1370 + i * 80, 240, 56));
    s.leaf = mapleLeaf(root);
    s.hl = ['First its back, then its face:', 'a maple leaf, falling.'].map((w, i) => text(root, w, 160, 470 + i * 84, { font: FONT.serif, size: 62, italic: true, weight: 300, anchor: 'start' }));
    s.n1 = text(root, 'Nothing hidden.', 160, 720, { font: FONT.sans, size: 40, weight: 500, anchor: 'start' });
    s.n2 = text(root, 'Nothing performed.', 160, 780, { font: FONT.sans, size: 40, weight: 500, anchor: 'start' });
    s.end = g(root);
    bg(s.end, 'url(#bgWarm)');
    const mk = g(s.end, { transform: 'translate(912 210) scale(.8)' });
    [['M46 34 q9 -7 18 0 t18 0'], ['M37 58 q10 -8 20 0 t20 0'], ['M27 84 q11 -9 22 0 t26 -13']].forEach(([d]) => el('path', { d, stroke: C.indigo, 'stroke-width': 7, fill: 'none', 'stroke-linecap': 'round' }, mk));
    heavy(text(s.end, '渋い', 960, 620, { font: FONT.thin, size: 250, fill: C.ink }), 4);
    text(s.end, 'shibui', 960, 760, { font: FONT.serif, size: 70, italic: true, weight: 300, ls: 12 });
    text(s.end, 'RYŌKAN TAIGU  ·  1758 · 1831', 960, 850, { font: FONT.sans, size: 24, weight: 500, fill: C.sandD, ls: 6 });
  },
  draw(t) {
    const s = this, q = TIM.farewell.cues;
    O(s.A, 1 - .55 * R(t, q[1] - .2, .8));
    O(s.teTag, R(t, q[0] + 3.0, .5) * (1 - R(t, q[1] - .3, .4)));
    const r1 = rng(4);
    s.slips.forEach((sl, i) => {
      const u = (t - (q[0] + 3.6) - i * .7) / 2.2;
      const dir = i % 2 ? -1 : 1;
      const x = dir > 0 ? lerp(820, 1040, u) : lerp(1040, 820, u);
      T(sl, x, 720 - Math.sin(clamp(u) * Math.PI) * 120, 1, Math.sin(u * 4) * 10);
      O(sl, u > 0 && u < 1 && t < q[1] ? Math.sin(u * Math.PI) : 0);
    });
    O(s.paper, R(t, q[1] + .1, .8) * (1 - R(t, q[4] - .4, .5)));
    s.vlines.forEach((v, i) => O(v, R(t, q[1] + .6 + (2 - i) * .45, .5)));
    const lt = t - (q[2] - .4);
    const fall = clamp(lt / 6.0);
    const ph = lt * 2.2;
    const sx = Math.cos(ph);
    T(s.leaf.root, 1000 + Math.sin(lt * 1.3) * 90, lerp(-120, 820, EZ.sine(fall)), 1, Math.sin(lt * 1.1) * 30, 1);
    s.leaf.root.setAttribute('transform', s.leaf.root.getAttribute('transform') + ` scale(${Math.max(.08, Math.abs(sx)).toFixed(3)} 1)`);
    O(s.leaf.fr, sx >= 0 ? 1 : 0); O(s.leaf.bk, sx < 0 ? 1 : 0); O(s.leaf.veins, sx >= 0 ? .5 : .25);
    O(s.leaf.root, lt > 0 ? (1 - R(t, q[4] - .4, .5)) : 0);
    O(s.hl[0], R(t, q[2] + .1, .7) * (1 - R(t, q[4] - .4, .5)));
    O(s.hl[1], R(t, q[2] + 1.8, .7) * (1 - R(t, q[4] - .4, .5)));
    O(s.n1, R(t, q[3] + .1, .6) * (1 - R(t, q[4] - .4, .5)));
    O(s.n2, R(t, q[3] + 1.2, .6) * (1 - R(t, q[4] - .4, .5)));
    O(s.end, R(t, q[4] - .3, 1.0));
  }
};

// ================= runtime =================
let FADE;
function init() {
  const svg = document.getElementById('svg');
  DEFS = buildDefs(svg);
  ORDER.forEach(n => {
    const root = g(svg, { style: 'display:none' });
    SC[n].root = root;
    SC[n].dur = TIM[n].duration + (n === 'farewell' ? END_HOLD : 0);
    SC[n].build(root);
  });
  FADE = el('rect', { width: W, height: H, fill: '#F2EBDF', opacity: 0 }, svg);
}
function renderFrame(name, t) {
  ORDER.forEach(n => SC[n].root.style.display = n === name ? '' : 'none');
  const s = SC[name];
  s.draw(t);
  const fin = name === 'persimmon' ? 1.0 : .45, fout = name === 'farewell' ? 1.4 : .45;
  O(FADE, Math.max(1 - R(t, 0, fin, 'lin'), R(t, s.dur - fout, fout, 'lin')));
}
