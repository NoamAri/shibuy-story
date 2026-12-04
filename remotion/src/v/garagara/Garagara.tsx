import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import tim from './data/timings.json';
import words from './data/words.json';
import meta from './data/meta.json';
import { makeTL, loadFontList, Composer, Svg, TR, SceneP, clamp, lerp, R, spr, nz, rng, W, H, CX, E, pagesOf, currentPage, Word } from '../core';

export const tl = makeTL(tim, words, meta.endHold);
const { wt, at } = tl;
loadFontList('garagara', [['Dela', 'dela-gothic-one-latin-400-normal.woff2'], ['Dela102', 'dela-gothic-one-102-400-normal.woff2'], ['Dela116', 'dela-gothic-one-116-400-normal.woff2'],
  ['Dela119', 'dela-gothic-one-119-400-normal.woff2'], ['Cormorant Garamond', 'cormorant-garamond-latin-300-normal.woff2', '300']]);

const K = { paper: '#FAF7F0', ink: '#141414', tone: '#BDB8AE', water: '#5FB3A3', waterL: '#9EDBCF', coral: '#F09A85', coralD: '#D9745F', skin: '#FBE3D3', skinS: '#EFC6AE', shirt: '#9EDBCF' };
const DELA = "'Dela','Dela116','Dela119','Dela102', sans-serif";

const Defs: React.FC = () => (
  <svg width={0} height={0} style={{ position: 'absolute' }}><defs>
    <pattern id="dots" width="18" height="18" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><circle cx="9" cy="9" r="4.2" fill={K.ink} /></pattern>
    <pattern id="dotsS" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><circle cx="7" cy="7" r="2.4" fill={K.ink} /></pattern>
  </defs></svg>
);

/** manga focus lines (集中線): fixed random layout that breathes smoothly (no per-frame redraw, so no strobing) */
const Focus: React.FC<{ cx?: number; cy?: number; r0?: number; n?: number; op?: number; c?: string }> = ({ cx = CX, cy = 900, r0 = 330, n = 120, op = 1, c = K.ink }) => {
  const t = useCurrentFrame() / 30; const r = rng(n * 7 + Math.round(r0));
  return (
    <g opacity={op} transform={`rotate(${t * 2} ${cx} ${cy})`}>
      {Array.from({ length: n }, (_, i) => {
        const a = (i / n) * Math.PI * 2 + r() * 0.05, w = 0.004 + r() * 0.012, ri = r0 + r() * 220 + 40 * nz('f', t * 0.8, i * 0.37), ro = 1500;
        return <path key={i} d={`M${cx + Math.cos(a - w) * ro} ${cy + Math.sin(a - w) * ro} L${cx + Math.cos(a) * ri} ${cy + Math.sin(a) * ri} L${cx + Math.cos(a + w) * ro} ${cy + Math.sin(a + w) * ro} Z`} fill={c} />;
      })}
    </g>
  );
};
/** horizontal speed lines */
const Speed: React.FC<{ t: number; y0: number; y1: number; op?: number }> = ({ t, y0, y1, op = 0.8 }) => {
  const r = rng(Math.floor(t * 15) * 7 + 1);
  return <g opacity={op}>{Array.from({ length: 40 }, (_, i) => { const y = y0 + r() * (y1 - y0), x = r() * W, L = 200 + r() * 500; return <rect key={i} x={x - L / 2} y={y} width={L} height={2 + r() * 5} fill={K.ink} />; })}</g>;
};

/** big katakana sound effect with an outline and a pop */
const Sfx: React.FC<{ t: number; t0: number; x: number; y: number; size: number; text: string; rot?: number; fill?: string; shake?: number }> = ({ t, t0, x, y, size, text, rot = -8, fill = K.ink, shake = 0 }) => {
  const s = spr(t, t0, 13, 0.45);
  if (s <= 0) return null;
  const j = shake ? nz('s', t * 20, x) * shake : 0;
  return (
    <div style={{ position: 'absolute', left: x - 600, width: 1200, top: y - size * 0.9, textAlign: 'center', fontFamily: DELA, fontSize: size, lineHeight: 1, color: fill, whiteSpace: 'nowrap',
      WebkitTextStroke: `${Math.round(size * 0.05)}px #fff`, paintOrder: 'stroke fill', textShadow: `${size * 0.04}px ${size * 0.04}px 0 ${K.ink}`,
      transform: `translate(${j}px, ${-j}px) rotate(${rot}deg) scale(${lerp(1.8, 1, clamp(s, 0, 1.2))})`, opacity: clamp(s * 4) }}>{text}</div>
  );
};
const Banner: React.FC<{ t: number; t0: number; y: number; text: string; bg?: string; c?: string; size?: number }> = ({ t, t0, y, text, bg = K.ink, c = '#fff', size = 60 }) => {
  const k = E(R(t, t0, 0.3, 'lin'));
  return k > 0 ? (
    <div style={{ position: 'absolute', left: 0, width: W, top: y, display: 'flex', justifyContent: 'center' }}>
      <div style={{ background: bg, color: c, fontFamily: DELA, fontSize: size, padding: '14px 40px', transform: `skewX(-10deg) scaleX(${k})`, letterSpacing: 4 }}>{text}</div>
    </div>
  ) : null;
};

// ---------- the chibi ----------
type Mood = 'shock' | 'happy' | 'puff' | 'spit' | 'gargle' | 'proud';
const Chibi: React.FC<{ t: number; x: number; y: number; s?: number; mood: Mood; tilt?: number; puff?: number }> = ({ t, x, y, s = 1, mood, tilt = 0, puff = 0 }) => {
  const blink = (t % 2.8) > 2.7 && mood !== 'shock';
  const bob = Math.sin(t * 3) * 4;
  const look = mood === 'gargle' ? -14 * tilt : 0;
  return (
    <g transform={`translate(${x} ${y + bob}) scale(${s})`}>
      {/* body: shoulders and shirt */}
      <path d="M-230 330 Q -220 170 -90 140 L 90 140 Q 220 170 230 330 Z" fill={K.shirt} stroke={K.ink} strokeWidth={9} strokeLinejoin="round" />
      <path d="M-60 150 Q 0 205 60 150" fill="none" stroke={K.ink} strokeWidth={8} />
      <rect x={-44} y={90} width={88} height={70} fill={K.skin} stroke={K.ink} strokeWidth={8} />
      {tilt > 0.05 && <path d={`M-40 ${110 - 20 * tilt} Q 0 ${150 - 10 * tilt} 40 ${110 - 20 * tilt}`} fill="none" stroke={K.ink} strokeWidth={6} opacity={tilt} />}
      {/* head pivots at the neck: tilting back moves the face up and shows the chin */}
      <g transform={`translate(0 ${-tilt * 40}) scale(1 ${1 - tilt * 0.12})`}>
        <ellipse cx={-176} cy={-20 - look} rx={30} ry={40} fill={K.skin} stroke={K.ink} strokeWidth={8} />
        <ellipse cx={176} cy={-20 - look} rx={30} ry={40} fill={K.skin} stroke={K.ink} strokeWidth={8} />
        <path d="M-170 -40 Q -175 120 0 128 Q 175 120 170 -40 Q 160 -200 0 -205 Q -160 -200 -170 -40 Z" fill={K.skin} stroke={K.ink} strokeWidth={9} />
        {/* puffed cheeks */}
        {mood === 'puff' && [-1, 1].map((sg) => { const p = sg < 0 ? puff : 1 - puff; return <circle key={sg} cx={sg * (120 + 30 * p)} cy={40} r={44 + 26 * p} fill={K.skin} stroke={K.ink} strokeWidth={8} />; })}
        {/* hair */}
        <path d="M-178 -30 Q -200 -230 0 -240 Q 200 -230 178 -30 Q 160 -120 110 -130 L 120 -70 L 60 -140 L 40 -80 L -10 -150 L -40 -85 L -80 -140 L -110 -70 L -105 -135 Q -160 -120 -178 -30 Z" fill={K.ink} />
        <path d="M-90 -205 Q -40 -225 10 -215" fill="none" stroke="#fff" strokeWidth={10} strokeLinecap="round" opacity={0.6} />
        {/* eyes */}
        <g transform={`translate(0 ${look})`}>
          {[-1, 1].map((sg) => {
            const ex = sg * 72, ey = 0;
            if (mood === 'shock') return <g key={sg}><ellipse cx={ex} cy={ey} rx={34} ry={42} fill="#fff" stroke={K.ink} strokeWidth={7} /><circle cx={ex} cy={ey} r={8} fill={K.ink} /></g>;
            if (mood === 'happy' || mood === 'proud' || blink) return <path key={sg} d={`M${ex - 30} ${ey + 8} Q ${ex} ${ey - 26} ${ex + 30} ${ey + 8}`} fill="none" stroke={K.ink} strokeWidth={9} strokeLinecap="round" />;
            if (mood === 'puff') return <path key={sg} d={`M${ex - 28} ${ey - 4} L ${ex + 28} ${ey + 6 * sg}`} stroke={K.ink} strokeWidth={10} strokeLinecap="round" />;
            return (
              <g key={sg}>
                <ellipse cx={ex} cy={ey} rx={28} ry={40} fill={K.ink} />
                <circle cx={ex - 9} cy={ey - 16 - (mood === 'gargle' ? 6 : 0)} r={10} fill="#fff" />
                <circle cx={ex + 10} cy={ey + 12} r={5} fill="#fff" />
              </g>
            );
          })}
          {/* brows */}
          {[-1, 1].map((sg) => <path key={'b' + sg} d={mood === 'shock' ? `M${sg * 40} -70 L ${sg * 105} -82` : mood === 'puff' ? `M${sg * 40} -50 L ${sg * 100} -66` : `M${sg * 42} -62 Q ${sg * 72} -76 ${sg * 102} -64`} fill="none" stroke={K.ink} strokeWidth={8} strokeLinecap="round" />)}
          {/* blush */}
          {[-1, 1].map((sg) => <ellipse key={'c' + sg} cx={sg * 112} cy={52} rx={30} ry={14} fill={K.coral} opacity={0.6} />)}
          {/* mouth */}
          {mood === 'shock' && <ellipse cx={0} cy={78} rx={26} ry={32} fill={K.ink} />}
          {mood === 'happy' && <path d="M-34 66 Q 0 104 34 66 Z" fill={K.ink} />}
          {mood === 'proud' && <path d="M-30 70 Q 0 96 30 70" fill="none" stroke={K.ink} strokeWidth={8} strokeLinecap="round" />}
          {mood === 'puff' && <path d="M-16 82 Q 0 74 16 82" fill="none" stroke={K.ink} strokeWidth={8} strokeLinecap="round" />}
          {mood === 'spit' && <ellipse cx={0} cy={82} rx={16} ry={12} fill={K.ink} />}
          {mood === 'gargle' && <g><ellipse cx={0} cy={66} rx={44} ry={30 + 6 * Math.sin(t * 30)} fill={K.ink} /><ellipse cx={0} cy={56} rx={34} ry={12 + 4 * Math.sin(t * 30)} fill={K.waterL} /></g>}
        </g>
      </g>
      {mood === 'shock' && <path d="M190 -150 q 20 30 0 50 q -20 -20 0 -50" fill={K.waterL} stroke={K.ink} strokeWidth={6} />}
    </g>
  );
};

// ---------- scenes ----------
const Hook: React.FC<SceneP> = ({ t }) => {
  const w = wt('hook', 'wrong');
  const shake = t > w - 0.05 ? Math.max(0, 1 - (t - w) * 2.5) * 18 : 0;
  return (
    <AbsoluteFill style={{ background: K.paper, transform: `translate(${nz('a', t * 25) * shake}px, ${nz('b', t * 25) * shake}px)` }}>
      <Svg><Focus cy={980} r0={360} op={R(t, w - 0.1, 0.2)} /><Chibi t={t} x={CX} y={980} s={1.25} mood={t > w - 0.1 ? 'shock' : 'happy'} /></Svg>
      <Sfx t={t} t0={wt('hook', 'probably') - 0.1} x={CX} y={420} size={78} text="YOU'RE GARGLING" rot={-4} />
      <Sfx t={t} t0={w - 0.08} x={CX} y={640} size={180} text="WRONG!?" rot={-6} fill={K.coralD} shake={shake * 0.5} />
    </AbsoluteFill>
  );
};

const Japan: React.FC<SceneP> = ({ t }) => {
  const p2 = at('japan', 1);
  const panel = (k: number): React.CSSProperties => ({ transform: `translateX(${(1 - E(k)) * 1100}px)` });
  return (
    <AbsoluteFill style={{ background: '#fff' }}>
      <div style={{ position: 'absolute', left: 50, top: 230, width: 980, height: 620, border: `9px solid ${K.ink}`, background: K.paper, overflow: 'hidden', ...panel(R(t, 0, 0.35, 'lin')) }}>
        <Svg style={{ left: -50, top: -230 } as React.CSSProperties}>
          <rect x={50} y={230} width={980} height={360} fill="url(#dotsS)" opacity={0.18} />
          <path d={`M90 820 L 420 ${520} Q 540 440 660 520 L 990 820 Z`} fill="#fff" stroke={K.ink} strokeWidth={9} strokeLinejoin="round" transform={`translate(0 ${(1 - R(t, 0.2, 0.6, 'out')) * 300})`} />
          <path d="M420 520 Q 470 570 500 545 Q 540 590 580 545 Q 610 570 660 520 Q 540 440 420 520 Z" fill={K.ink} transform={`translate(0 ${(1 - R(t, 0.2, 0.6, 'out')) * 300})`} />
          <circle cx={850} cy={380} r={70} fill={K.coral} opacity={R(t, 0.4, 0.4)} />
        </Svg>
        <div style={{ position: 'absolute', left: 40, top: 30, fontFamily: DELA, fontSize: 64, color: K.ink, opacity: R(t, wt('japan', 'Japan') - 0.1, 0.2) }}>IN JAPAN...</div>
      </div>
      <Sfx t={t} t0={wt('japan', 'two') - 0.1} x={CX} y={790} size={170} text="2 STEPS" rot={-5} fill={K.coralD} />
      <div style={{ position: 'absolute', left: 50, top: 890, width: 980, height: 500, border: `9px solid ${K.ink}`, background: K.paper, overflow: 'hidden', ...panel(R(t, p2 - 0.2, 0.35, 'lin')) }}>
        <Svg style={{ left: -50, top: -890 } as React.CSSProperties}><Focus cx={540} cy={1140} r0={250} n={90} op={0.5} /></Svg>
      </div>
      <Sfx t={t} t0={wt('japan', 'named') - 0.05} x={320} y={1150} size={120} text="ブクブク" rot={-8} />
      <Sfx t={t} t0={wt('japan', 'sound') - 0.05} x={760} y={1260} size={120} text="ガラガラ" rot={6} fill={K.water} />
    </AbsoluteFill>
  );
};

const Bubbles: React.FC<{ t: number; x: number; y: number; n?: number; spread?: number; up?: number; seed?: number }> = ({ t, x, y, n = 10, spread = 120, up = 200, seed = 1 }) => (
  <g>{Array.from({ length: n }, (_, i) => { const ph = (t * 1.6 + i / n + seed * 0.13) % 1; const r = 8 + ((i * 7) % 5) * 5; return <circle key={i} cx={x + Math.sin(i * 2.3 + ph * 5) * spread * (0.4 + ph)} cy={y - ph * up} r={r * (1 - ph * 0.3)} fill="#fff" stroke={K.ink} strokeWidth={5} opacity={1 - ph} />; })}</g>
);

const Buku: React.FC<SceneP> = ({ t }) => {
  const b1 = wt('buku', 'buku', 0), b2 = wt('buku', 'buku', 1), sp = wt('buku', 'spit');
  const spit = t > sp - 0.15;
  const puff = 0.5 + 0.5 * Math.sin(t * 9);
  const arc = R(t, sp - 0.05, 0.5, 'out');
  return (
    <AbsoluteFill style={{ background: K.paper }}>
      <Svg>
        <rect x={0} y={0} width={W} height={H} fill="url(#dotsS)" opacity={0.08} />
        {!spit && <Focus cy={1000} r0={400} n={80} op={0.35} />}
        <Chibi t={t} x={spit ? 470 : CX} y={1000} s={1.15} mood={spit ? 'spit' : t > b1 - 0.1 ? 'puff' : 'happy'} puff={puff} />
        {!spit && t > b1 && <><Bubbles t={t} x={CX - 290} y={1080} n={7} spread={40} up={260} /><Bubbles t={t} x={CX + 290} y={1080} n={7} spread={40} up={260} seed={5} /></>}
        {spit && (
          <g>
            <path d={`M520 1100 Q 700 ${1000} ${lerp(560, 900, arc)} ${lerp(1100, 1300, arc)}`} fill="none" stroke={K.water} strokeWidth={26} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - arc} />
            {arc > 0.9 && Array.from({ length: 8 }, (_, i) => { const a = -Math.PI * (0.15 + 0.7 * i / 7), k = R(t, sp + 0.35, 0.4, 'out'); return <circle key={i} cx={900 + Math.cos(a) * 90 * k} cy={1300 + Math.sin(a) * 90 * k} r={12 * (1 - k * 0.6)} fill={K.waterL} stroke={K.ink} strokeWidth={4} />; })}
          </g>
        )}
      </Svg>
      <Banner t={t} t0={wt('buku', 'Step') - 0.05} y={250} text="STEP 1" />
      <Sfx t={t} t0={b1 - 0.05} x={330} y={520} size={150} text="ブク" rot={-12} fill={K.ink} shake={4} />
      <Sfx t={t} t0={b2 - 0.05} x={740} y={600} size={150} text="ブク" rot={8} fill={K.ink} shake={4} />
      <div style={{ position: 'absolute', top: 640, width: W, textAlign: 'center', fontFamily: DELA, fontSize: 52, color: K.coralD, letterSpacing: 6, opacity: R(t, b2 + 0.1, 0.3) * (spit ? 0 : 1) }}>BUKU BUKU = SWISH</div>
      {spit && <Sfx t={t} t0={sp - 0.05} x={820} y={1100} size={150} text="ペッ!" rot={10} fill={K.water} />}
    </AbsoluteFill>
  );
};

const Gara: React.FC<SceneP> = ({ t }) => {
  const g1 = wt('gara', 'gara', 0), g2 = wt('gara', 'gara', 1);
  const tilt = R(t, g1 - 0.3, 0.4, 'out');
  const timer = wt('gara', 'About'), once = wt('gara', 'once');
  const tk = R(t, timer + 0.2, 1.6, 'lin');
  const vib = t > g1 ? Math.sin(t * 60) * 3 : 0;
  return (
    <AbsoluteFill style={{ background: K.paper }}>
      <Svg>
        <rect x={0} y={0} width={W} height={H} fill="url(#dotsS)" opacity={0.08} />
        <Focus cy={1000} r0={420} n={80} op={0.3} />
        <g transform={`translate(${vib} 0)`}><Chibi t={t} x={CX} y={1040} s={1.1} mood={t > g1 - 0.2 ? 'gargle' : 'happy'} tilt={tilt} /></g>
        {t > g1 && <Bubbles t={t} x={CX} y={1080} n={8} spread={26} up={60} seed={3} />}
        {/* look up arrow */}
        {t > wt('gara', 'look') - 0.1 && <g opacity={R(t, wt('gara', 'look') - 0.1, 0.2)} transform={`translate(860 ${760 - 20 * Math.abs(Math.sin(t * 5))})`}>
          <path d="M0 120 L0 -60 M -50 -10 L 0 -60 L 50 -10" fill="none" stroke={K.coralD} strokeWidth={22} strokeLinecap="round" strokeLinejoin="round" /></g>}
        {/* throat pointer */}
        {t > wt('gara', 'throat') - 0.15 && <g opacity={R(t, wt('gara', 'throat') - 0.15, 0.2)}>
          <path d="M230 1220 Q 330 1190 470 1150" fill="none" stroke={K.coralD} strokeWidth={10} strokeLinecap="round" strokeDasharray="20 16" />
          <circle cx={490} cy={1145} r={16} fill={K.coralD} /></g>}
        {/* timer */}
        {t > timer - 0.1 && <g transform={`translate(860 1250) scale(${clamp(spr(t, timer - 0.1, 12, 0.6), 0, 1.1)})`}>
          <circle r={110} fill="#fff" stroke={K.ink} strokeWidth={10} />
          <path d={`M0 0 L0 -96 A 96 96 0 ${tk > 0.5 ? 1 : 0} 1 ${96 * Math.sin(tk * Math.PI * 2)} ${-96 * Math.cos(tk * Math.PI * 2)} Z`} fill={K.waterL} />
          <text y={22} textAnchor="middle" fontFamily={DELA} fontSize={60} fill={K.ink}>{Math.round(15 * tk)}s</text>
        </g>}
      </Svg>
      <Banner t={t} t0={wt('gara', 'Step') - 0.05} y={250} text="STEP 2" />
      <Sfx t={t} t0={g1 - 0.05} x={320} y={500} size={150} text="ガラ" rot={-10} fill={K.water} shake={6} />
      <Sfx t={t} t0={g2 - 0.05} x={760} y={580} size={150} text="ガラ" rot={8} fill={K.water} shake={6} />
      <div style={{ position: 'absolute', left: 500, top: 730, fontFamily: DELA, fontSize: 52, color: K.coralD, opacity: R(t, wt('gara', 'look') - 0.1, 0.2) * (t < timer ? 1 : 0) }}>LOOK UP</div>
      <div style={{ position: 'absolute', left: 90, top: 1240, fontFamily: DELA, fontSize: 48, color: K.coralD, opacity: R(t, wt('gara', 'throat') - 0.1, 0.2) * (t < timer ? 1 : 0) }}>DEEP</div>
      {t > once - 0.1 && <Sfx t={t} t0={once - 0.1} x={860} y={1080} size={130} text="×2" rot={-10} fill={K.coralD} />}
    </AbsoluteFill>
  );
};

const Product: React.FC<SceneP> = ({ t }) => {
  const k = spr(t, 0.05, 10, 0.6);
  const tags: [string, string, number][] = [['SEA SALT', 'Sea', 0], ['GREEN TEA', 'green', 1], ['MINT', 'mint', 2]];
  return (
    <AbsoluteFill style={{ background: '#fff' }}>
      <Svg><Focus cy={720} r0={420} n={110} op={0.9} /></Svg>
      <div style={{ position: 'absolute', left: 150, top: 330, width: 780, height: 800, border: `12px solid ${K.ink}`, overflow: 'hidden', background: '#fff',
        transform: `rotate(${lerp(-10, -2, clamp(k))}deg) scale(${lerp(0.6, 1, clamp(k, 0, 1.1))})`, boxShadow: `18px 18px 0 ${K.ink}` }}>
        <Img src={staticFile('img/01_hero_bottle_stone_countertop.jpg')} style={{ width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${1.15 - t * 0.02})` }} />
      </div>
      <div style={{ position: 'absolute', left: 620, top: 250, width: 330, height: 150, background: K.coralD, color: '#fff', fontFamily: DELA, fontSize: 46, lineHeight: '56px', textAlign: 'center',
        display: 'flex', alignItems: 'center', justifyContent: 'center', border: `8px solid ${K.ink}`, transform: `rotate(8deg) scale(${clamp(spr(t, wt('product', 'step') - 0.1, 12, 0.5), 0, 1.2)})` }}>MADE FOR<br />STEP 2</div>
      {tags.map(([s, w, i]) => {
        const kk = spr(t, wt('product', w) - 0.1, 12, 0.55);
        return kk > 0 ? <div key={s} style={{ position: 'absolute', left: [110, 430, 760][i] - 20, top: 1180 + (i % 2) * 40, background: K.ink, color: '#fff', fontFamily: DELA, fontSize: 44, padding: '12px 24px',
          transform: `rotate(${[-4, 3, -3][i]}deg) scale(${clamp(kk, 0, 1.2)})`, whiteSpace: 'nowrap' }}>{s}</div> : null;
      })}
    </AbsoluteFill>
  );
};

const Cta: React.FC<SceneP> = ({ t }) => {
  const sh = wt('cta', 'Shibui');
  const b = spr(t, sh + 0.5, 10, 0.55);
  return (
    <AbsoluteFill style={{ background: K.paper }}>
      <Svg><rect x={0} y={0} width={W} height={H} fill="url(#dotsS)" opacity={0.08} /></Svg>
      <Sfx t={t} t0={wt('cta', 'buku', 0) - 0.05} x={CX} y={470} size={150} text="ブクブク" rot={-6} />
      <Sfx t={t} t0={wt('cta', 'gara', 0) - 0.05} x={CX} y={680} size={150} text="ガラガラ" rot={5} fill={K.water} />
      <div style={{ position: 'absolute', top: 820, width: W, textAlign: 'center', fontFamily: "'Cormorant Garamond', serif", fontWeight: 300, fontSize: 150, letterSpacing: 40, paddingLeft: 40, color: K.ink,
        opacity: R(t, sh - 0.05, 0.3), transform: `scale(${lerp(1.3, 1, E(R(t, sh - 0.05, 0.4, 'lin')))})` }}>shibui</div>
      <div style={{ position: 'absolute', top: 1040, width: W, textAlign: 'center', fontFamily: DELA, fontSize: 46, letterSpacing: 4, color: K.ink, opacity: R(t, sh + 0.3, 0.3) }}>A SHOWER FOR YOUR THROAT</div>
      <div style={{ position: 'absolute', left: CX - 320, top: 1150, width: 640, height: 120, background: K.ink, color: '#fff', fontFamily: DELA, fontSize: 42, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', justifyContent: 'center',
        boxShadow: `10px 10px 0 ${K.coralD}`, opacity: clamp(b * 3), transform: `scale(${lerp(0.7, 1, b)})` }}>JOIN THE WAITLIST</div>
    </AbsoluteFill>
  );
};

/** manga narration-box captions */
const Caps: React.FC<{ ws: Word[]; t: number }> = ({ ws, t }) => {
  const page = currentPage(pagesOf(ws, 3, 0.3), t, 0.5);
  if (!page) return null;
  const k = spr(t, page[0].t - 0.05, 16, 0.6);
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top: 1420, display: 'flex', justifyContent: 'center' }}>
      <div style={{ background: '#fff', border: `6px solid ${K.ink}`, boxShadow: `10px 10px 0 ${K.ink}`, padding: '14px 30px', transform: `scale(${lerp(0.9, 1, k)}) rotate(-1deg)` }}>
        {page.map((w, i) => {
          const on = t >= w.t - 0.03; const now = on && (i === page.length - 1 || t < page[i + 1].t - 0.03);
          return <span key={i} style={{ fontFamily: DELA, fontSize: 56, margin: '0 10px', color: now ? K.coralD : K.ink, opacity: on ? 1 : 0.3, textTransform: 'uppercase' }}>{w.w.replace(/[,]$/, '')}</span>;
        })}
      </div>
    </div>
  );
};
const CAPS = new Set(['japan', 'buku', 'gara', 'product']);
const SCENES = { hook: Hook, japan: Japan, buku: Buku, gara: Gara, product: Product, cta: Cta };
const slash = (T = 10) => TR.wipe(T, '115deg');
const TRANS = { japan: slash(), buku: slash(), gara: slash(), product: TR.zoom(10), cta: slash(12) };
export const Garagara: React.FC = () => (
  <>
    <Defs />
    <Composer tl={tl} scenes={SCENES} trans={TRANS} audio="v_garagara.m4a" bg="#fff"
      over={(n, t, pIn, pOut) => CAPS.has(n) ? <div style={{ position: 'absolute', inset: 0, opacity: clamp(pIn * 2) * (1 - clamp(pOut * 2)) }}><Caps ws={tl.WORDS[n]} t={t} /></div> : null} />
  </>
);
