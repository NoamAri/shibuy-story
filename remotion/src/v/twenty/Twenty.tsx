import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import tim from './data/timings.json';
import words from './data/words.json';
import meta from './data/meta.json';
import { makeTL, loadFontList, Composer, Svg, TR, SceneP, clamp, lerp, R, spr, nz, rng, W, H, CX, E } from '../core';

export const tl = makeTL(tim, words, meta.endHold);
loadFontList('twenty', [['Cormorant Garamond', 'cormorant-garamond-latin-300-normal.woff2', '300'], ['Cormorant Garamond', 'cormorant-garamond-latin-300-italic.woff2', '300', 'italic'],
  ['Cormorant Garamond', 'cormorant-garamond-latin-400-italic.woff2', '400', 'italic'], ['Inter', 'inter-latin-300-normal.woff2', '300'], ['Inter', 'inter-latin-500-normal.woff2', '500']]);

const K = { ink: '#2B3A35', liquid: '#BFE3DA', liquidD: '#86C4B6', tea: '#B9D49A', teaD: '#6F9A55', mint: '#7ED6B0', salt: '#FFFFFF' };
const SERIF = "'Cormorant Garamond', serif";

const Defs: React.FC = () => (
  <svg width={0} height={0} style={{ position: 'absolute' }}><defs>
    <filter id="goo"><feGaussianBlur in="SourceGraphic" stdDeviation="14" result="b" /><feColorMatrix in="b" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 24 -10" /></filter>
    <radialGradient id="gloss" cx="35%" cy="30%" r="70%"><stop offset="0%" stopColor="#fff" stopOpacity={0.95} /><stop offset="35%" stopColor="#fff" stopOpacity={0.25} /><stop offset="100%" stopColor="#fff" stopOpacity={0} /></radialGradient>
    <linearGradient id="liq" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#D5EFE8" /><stop offset="100%" stopColor={K.liquidD} /></linearGradient>
    <linearGradient id="glass" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stopColor="#fff" stopOpacity={0.55} /><stop offset="20%" stopColor="#fff" stopOpacity={0.08} /><stop offset="80%" stopColor="#fff" stopOpacity={0.05} /><stop offset="100%" stopColor="#fff" stopOpacity={0.45} /></linearGradient>
    <radialGradient id="pool" cx="50%" cy="45%" r="60%"><stop offset="0%" stopColor="#E6F6F1" /><stop offset="70%" stopColor={K.liquid} /><stop offset="100%" stopColor={K.liquidD} /></radialGradient>
    <radialGradient id="poolTea" cx="50%" cy="45%" r="60%"><stop offset="0%" stopColor="#EEF5DE" /><stop offset="70%" stopColor={K.tea} /><stop offset="100%" stopColor="#93B676" /></radialGradient>
    <linearGradient id="leaf" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#9BCB7A" /><stop offset="100%" stopColor="#4E7A3A" /></linearGradient>
    <linearGradient id="mleaf" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#A6EBC8" /><stop offset="100%" stopColor="#36A37A" /></linearGradient>
  </defs></svg>
);

const Whisper: React.FC<{ t: number; t0?: number; text: string; d: number; y?: number; c?: string }> = ({ t, t0 = 0.5, text, d, y = 1420, c = K.ink }) => {
  const k = R(t, t0, 0.8, 'out') * (1 - R(t, d - 0.55, 0.45));
  return <div style={{ position: 'absolute', top: y, width: W, textAlign: 'center', fontFamily: SERIF, fontStyle: 'italic', fontWeight: 300, fontSize: 84, color: c, opacity: k, letterSpacing: 2,
    transform: `translateY(${(1 - k) * 16}px)`, filter: `blur(${(1 - k) * 6}px)` }}>{text}</div>;
};
const bg = (a: string, b: string) => ({ background: `radial-gradient(120% 80% at 50% 35%, ${a} 0%, ${b} 100%)` });

// ---------- pour ----------
const Pour: React.FC<SceneP> = ({ t, d }) => {
  const lvl = R(t, 0.9, 2.8, 'io');
  const gx = CX, gTop = 640, gBot = 1260, half = 230;
  const surf = lerp(gBot - 10, gTop + 200, lvl);
  const stream = R(t, 0.35, 0.4, 'out') * (1 - R(t, 3.4, 0.4, 'in'));
  let wave = `M${gx - half - 20} ${surf}`;
  for (let x = -half - 20; x <= half + 20; x += 10) wave += ` L${gx + x} ${(surf + 9 * Math.sin(x / 40 + t * 6) * (0.3 + stream) + 6 * Math.sin(x / 17 - t * 9) * stream).toFixed(1)}`;
  wave += ` L${gx + half + 20} ${gBot + 40} L ${gx - half - 20} ${gBot + 40} Z`;
  const r = rng(Math.floor(t * 30));
  return (
    <AbsoluteFill style={bg('#F6F3EC', '#DCE6DF')}>
      <Svg>
        <ellipse cx={gx} cy={gBot + 50} rx={300} ry={36} fill="#000" opacity={0.08} />
        <clipPath id="glassIn"><path d={`M${gx - half} ${gTop} L ${gx + half} ${gTop} L ${gx + half - 30} ${gBot} Q ${gx} ${gBot + 26} ${gx - half + 30} ${gBot} Z`} /></clipPath>
        <g clipPath="url(#glassIn)">
          <path d={wave} fill="url(#liq)" />
          {Array.from({ length: 16 }, (_, i) => { const ph = (t * 0.5 + i / 16) % 1; const y = lerp(gBot, surf + 20, ph); return y > surf + 10 ? <circle key={i} cx={gx - 180 + ((i * 97) % 360)} cy={y} r={4 + (i % 4) * 2} fill="#fff" opacity={0.6 * lvl} /> : null; })}
        </g>
        <g filter="url(#goo)">
          {stream > 0.01 && <rect x={gx - 18 * stream - 3 * Math.sin(t * 20)} y={-20} width={36 * stream + 6 * Math.sin(t * 20)} height={surf + 20} rx={18} fill={K.liquidD} />}
          {stream > 0.2 && Array.from({ length: 6 }, (_, i) => { const a = -Math.PI / 2 + (r() - 0.5) * 2.2, s = 30 + r() * 70; return <circle key={i} cx={gx + Math.cos(a) * s} cy={surf + Math.sin(a) * s * 0.7} r={8 + r() * 10} fill={K.liquidD} />; })}
          <rect x={gx - half + 10} y={surf + 4} width={half * 2 - 20} height={30} fill={K.liquidD} opacity={0} />
        </g>
        <path d={`M${gx - half} ${gTop} L ${gx - half + 30} ${gBot} Q ${gx} ${gBot + 26} ${gx + half - 30} ${gBot} L ${gx + half} ${gTop}`} fill="url(#glass)" stroke="#fff" strokeWidth={6} opacity={0.95} />
        <ellipse cx={gx} cy={gTop} rx={half} ry={22} fill="none" stroke="#fff" strokeWidth={6} opacity={0.9} />
        <path d={`M${gx - half + 40} ${gTop + 60} L ${gx - half + 62} ${gBot - 80}`} stroke="#fff" strokeWidth={14} strokeLinecap="round" opacity={0.55} />
      </Svg>
      <Whisper t={t} text="pour." d={d} t0={1.2} />
    </AbsoluteFill>
  );
};

// ---------- salt: top-down pool with crystals dropping in ----------
const Cube: React.FC<{ x: number; y: number; s: number; rot: number; op?: number }> = ({ x, y, s, rot, op = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity={op}>
    <path d="M0 -40 L 36 -20 L 0 0 L -36 -20 Z" fill="#FFFFFF" />
    <path d="M-36 -20 L 0 0 L 0 42 L -36 22 Z" fill="#E3ECEA" />
    <path d="M36 -20 L 0 0 L 0 42 L 36 22 Z" fill="#C9D8D5" />
    <path d="M0 -40 L 36 -20 L 0 0 L -36 -20 Z" fill="url(#gloss)" />
  </g>
);
const Pool: React.FC<{ t: number; fill: string; children?: React.ReactNode; ripples?: { x: number; y: number; t0: number }[] }> = ({ t, fill, children, ripples = [] }) => (
  <g>
    <circle cx={CX} cy={900} r={470} fill={`url(#${fill})`} />
    {Array.from({ length: 5 }, (_, i) => <ellipse key={i} cx={CX + 120 * nz('cx', t * 0.3, i)} cy={900 + 120 * nz('cy', t * 0.3, i)} rx={140 + 40 * i} ry={60 + 20 * i} fill="none" stroke="#fff" strokeWidth={3} opacity={0.18} transform={`rotate(${i * 36 + t * 8} ${CX} 900)`} />)}
    {ripples.map((rp, i) => { const k = (t - rp.t0) / 1.4; return k > 0 && k < 1 ? [0, 0.25].map((o) => { const kk = k - o; return kk > 0 ? <ellipse key={`${i}${o}`} cx={rp.x} cy={rp.y} rx={20 + 170 * kk} ry={14 + 120 * kk} fill="none" stroke="#fff" strokeWidth={5 * (1 - kk)} opacity={0.9 * (1 - kk)} /> : null; }) : null; })}
    {children}
    <circle cx={CX} cy={900} r={470} fill="none" stroke="#fff" strokeWidth={10} opacity={0.7} />
    <ellipse cx={CX - 170} cy={720} rx={130} ry={60} fill="url(#gloss)" opacity={0.6} transform={`rotate(-30 ${CX - 170} 720)`} />
  </g>
);
const SALT = Array.from({ length: 7 }, (_, i) => { const r = rng(i + 11); return { x: CX + (r() - 0.5) * 520, y: 900 + (r() - 0.5) * 420, t0: 0.35 + i * 0.22, rot: r() * 360 }; });
const Salt: React.FC<SceneP> = ({ t, d }) => (
  <AbsoluteFill style={bg('#F3F7F6', '#D6E6E8')}>
    <Svg>
      <Pool t={t} fill="pool" ripples={SALT.map((s) => ({ x: s.x, y: s.y, t0: s.t0 + 0.6 }))}>
        {SALT.map((s, i) => { const k = clamp((t - s.t0) / 0.6); if (k <= 0) return null; const sink = clamp((t - s.t0 - 0.6) / 1.2); return <Cube key={i} x={s.x} y={s.y - 40 * sink} s={lerp(2.4, 0.9, E(k)) * (1 - 0.3 * sink)} rot={s.rot + t * 30} op={1 - sink * 0.6} />; })}
      </Pool>
    </Svg>
    <Whisper t={t} text="sea salt." d={d} />
  </AbsoluteFill>
);

// ---------- tea: leaves spiralling into the pool ----------
const Leaf: React.FC<{ x: number; y: number; s: number; rot: number; grad: string; serrate?: boolean; op?: number }> = ({ x, y, s, rot, grad, serrate, op = 1 }) => {
  let d = 'M0 -60';
  if (serrate) { for (let i = 0; i <= 10; i++) { const k = i / 10, yy = -60 + 120 * k, w = 34 * Math.sin(Math.PI * k); d += ` L${(w + (i % 2 ? 6 : 0)).toFixed(1)} ${yy.toFixed(1)}`; } for (let i = 10; i >= 0; i--) { const k = i / 10, yy = -60 + 120 * k, w = 34 * Math.sin(Math.PI * k); d += ` L${(-w - (i % 2 ? 6 : 0)).toFixed(1)} ${yy.toFixed(1)}`; } d += ' Z'; }
  else d = 'M0 -60 C 40 -30 40 30 0 60 C -40 30 -40 -30 0 -60 Z';
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity={op}>
      <path d={d} fill={`url(#${grad})`} />
      <path d="M0 -56 L 0 60" stroke="#fff" strokeWidth={2.5} opacity={0.5} />
      {[-30, -10, 10, 30].map((yy) => <path key={yy} d={`M0 ${yy} L 18 ${yy - 14} M 0 ${yy} L -18 ${yy - 14}`} stroke="#fff" strokeWidth={1.8} opacity={0.35} />)}
      <ellipse cx={-10} cy={-20} rx={8} ry={20} fill="#fff" opacity={0.25} />
    </g>
  );
};
const Tea: React.FC<SceneP> = ({ t, d }) => (
  <AbsoluteFill style={bg('#F5F6EC', '#DDE5CB')}>
    <Svg>
      <Pool t={t} fill="poolTea">
        {Array.from({ length: 4 }, (_, i) => <path key={i} d={`M${CX} 900 m ${300 - i * 60} 0 a ${300 - i * 60} ${300 - i * 60} 0 0 1 ${-(300 - i * 60)} ${300 - i * 60}`} fill="none" stroke="#fff" strokeWidth={4} opacity={0.3} transform={`rotate(${t * 90 + i * 70} ${CX} 900)`} strokeLinecap="round" />)}
        {Array.from({ length: 9 }, (_, i) => { const a = i * 0.7 + t * (1.3 + i * 0.05), rr = lerp(430, 90 + i * 22, R(t, 0, 2.6, 'out')); return <Leaf key={i} x={CX + Math.cos(a) * rr} y={900 + Math.sin(a) * rr} s={0.9 + (i % 3) * 0.25} rot={(a * 180) / Math.PI + 90} grad="leaf" op={R(t, i * 0.06, 0.3)} />; })}
      </Pool>
    </Svg>
    <Whisper t={t} text="green tea." d={d} />
  </AbsoluteFill>
);

// ---------- mint: leaves drifting, frost sparkles ----------
const Sparkle: React.FC<{ x: number; y: number; s: number; op: number }> = ({ x, y, s, op }) => (
  <path d="M0 -30 Q 4 -4 30 0 Q 4 4 0 30 Q -4 4 -30 0 Q -4 -4 0 -30 Z" transform={`translate(${x} ${y}) scale(${s})`} fill="#fff" opacity={op} />
);
const Mint: React.FC<SceneP> = ({ t, d }) => (
  <AbsoluteFill style={bg('#F1FAF7', '#CDEBE3')}>
    <Svg>
      {Array.from({ length: 6 }, (_, i) => { const r = rng(i + 40); const x0 = 160 + r() * 760, y0 = 500 + r() * 700; return (
        <Leaf key={i} x={x0 + 60 * Math.sin(t * 0.8 + i)} y={y0 - t * 30 + 30 * Math.cos(t * 0.6 + i)} s={(1.6 + r() * 0.9) * clamp(spr(t, 0.1 + i * 0.12, 6, 0.7), 0, 1.1)} rot={r() * 360 + t * (10 + i * 4) * (i % 2 ? 1 : -1)} grad="mleaf" serrate />); })}
      {Array.from({ length: 26 }, (_, i) => { const r = rng(i + 90); const tw = Math.max(0, Math.sin(t * (2 + r() * 2) + i * 1.7)); return <Sparkle key={i} x={80 + r() * 920} y={300 + r() * 1150} s={0.3 + r() * 0.6} op={tw * R(t, 0.4, 0.5)} />; })}
    </Svg>
    <Whisper t={t} text="mint." d={d} />
  </AbsoluteFill>
);

// ---------- count: 20 -> 0 with gooey bubbles rising ----------
const Count: React.FC<SceneP> = ({ t, d }) => {
  const c0 = 0.4, c1 = d - 0.6;
  const k = clamp((t - c0) / (c1 - c0));
  const num = Math.max(0, 20 - Math.floor(k * 20 + 1e-6));
  const pulse = t < c0 || k >= 1 ? 1 : 1 + 0.04 * Math.exp(-(((t - c0) * 20 / (c1 - c0)) % 1) * 6);
  return (
    <AbsoluteFill style={bg('#F4F2EC', '#D8E7E2')}>
      <Svg>
        <g filter="url(#goo)">
          {Array.from({ length: 22 }, (_, i) => { const r = rng(i + 5); const sp = 0.25 + r() * 0.35; const ph = (t * sp + r()) % 1; return <circle key={i} cx={CX + (r() - 0.5) * 520 + 30 * Math.sin(t * 2 + i)} cy={lerp(1950, 300, ph)} r={22 + r() * 46} fill={K.liquid} />; })}
          <rect x={0} y={1820} width={W} height={200} fill={K.liquid} />
        </g>
        <circle cx={CX} cy={860} r={330} fill="#fff" opacity={0.55} />
        <circle cx={CX} cy={860} r={330} fill="none" stroke={K.liquidD} strokeWidth={14} opacity={0.25} />
        <circle cx={CX} cy={860} r={330} fill="none" stroke={K.liquidD} strokeWidth={14} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={k} transform={`rotate(-90 ${CX} 860)`} />
      </Svg>
      <div style={{ position: 'absolute', top: 860 - 230, width: W, textAlign: 'center', fontFamily: "'Inter', sans-serif", fontWeight: 300, fontSize: 380, lineHeight: '460px', letterSpacing: -16, color: K.ink,
        transform: `scale(${pulse})`, fontVariantNumeric: 'tabular-nums' }}>{num}</div>
      <Whisper t={t} text="gargle." d={d} t0={0.2} />
    </AbsoluteFill>
  );
};

const Breathe: React.FC<SceneP> = ({ t, d }) => {
  const inh = R(t, 0.1, 1.6, 'sine'), exh = R(t, 1.8, 1.9, 'sine');
  const b = inh - exh;
  return (
    <AbsoluteFill style={bg('#F6F4EE', '#E3EAE3')}>
      <Svg>
        {[0, 1, 2, 3].map((i) => <circle key={i} cx={CX} cy={880} r={(160 + i * 90) * (0.75 + 0.35 * b)} fill="none" stroke={K.liquidD} strokeWidth={3} opacity={(0.5 - i * 0.1) * (0.6 + 0.4 * b)} />)}
        <circle cx={CX} cy={880} r={150 * (0.8 + 0.4 * b)} fill="#fff" opacity={0.85} />
        <circle cx={CX} cy={880} r={150 * (0.8 + 0.4 * b)} fill="url(#gloss)" />
      </Svg>
      <Whisper t={t} text="breathe in." d={1.9} t0={0.15} />
      {t > 1.6 && <Whisper t={t - 1.6} text="and out." d={d - 1.6} t0={0.2} />}
    </AbsoluteFill>
  );
};

const End: React.FC<SceneP> = ({ t }) => {
  const k = R(t, 0.1, 1.2, 'out');
  return (
    <AbsoluteFill style={bg('#F6F3EC', '#E4E2D8')}>
      <div style={{ position: 'absolute', left: 190, top: 330, width: 700, height: 820, borderRadius: 40, overflow: 'hidden', boxShadow: '0 40px 80px rgba(40,50,45,0.18)', opacity: k, transform: `scale(${lerp(0.94, 1, k)})` }}>
        <Img src={staticFile('img/01_hero_bottle_stone_countertop.jpg')} style={{ width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${1.2 - t * 0.02})` }} />
      </div>
      <div style={{ position: 'absolute', top: 1210, width: W, textAlign: 'center', fontFamily: SERIF, fontWeight: 300, fontSize: 112, letterSpacing: 32, paddingLeft: 32, color: K.ink, opacity: R(t, 0.8, 0.8) }}>shibui</div>
      <div style={{ position: 'absolute', top: 1360, width: W, textAlign: 'center', fontFamily: SERIF, fontStyle: 'italic', fontWeight: 300, fontSize: 60, color: '#5E7D67', opacity: R(t, 1.3, 0.8) }}>a shower for your throat.</div>
      <div style={{ position: 'absolute', top: 1460, width: W, textAlign: 'center', fontFamily: "'Inter', sans-serif", fontWeight: 500, fontSize: 28, letterSpacing: 8, color: K.ink, opacity: R(t, 2.0, 0.8) * 0.7 }}>JOIN THE WAITLIST</div>
    </AbsoluteFill>
  );
};

const SCENES = { pour: Pour, salt: Salt, tea: Tea, mint: Mint, count: Count, breathe: Breathe, end: End };
const soft = (T = 20): typeof TR.cut => ({ T, in: (p) => ({ opacity: E(p), transform: `scale(${lerp(1.04, 1, E(p))})`, filter: `blur(${(1 - E(p)) * 14}px)` }) });
const TRANS = { salt: soft(), tea: soft(), mint: soft(), count: soft(), breathe: soft(), end: soft(24) };
export const Twenty: React.FC = () => (
  <>
    <Defs />
    <Composer tl={tl} scenes={SCENES} trans={TRANS} audio="v_twenty.m4a" bg="#F4F2EC" />
  </>
);
