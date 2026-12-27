/** "The Frog": Blender cartoon (rendered to public/frog_bg.mp4) + captions, comic pops and the end card. */
import React from 'react';
import { AbsoluteFill, Audio, OffthreadVideo, staticFile, useCurrentFrame } from 'remotion';
import tim from './data/timings.json';
import words from './data/words.json';
import meta from './data/meta.json';
import { makeTL, loadFontList, clamp, lerp, R, spr, W, H, CX, FPS, E, pagesOf, currentPage, Word } from '../core';

export const tl = makeTL(tim, words, meta.endHold);
const { wt, STARTS, ORDER } = tl;
const st = (n: string) => STARTS[ORDER.indexOf(n)] / FPS;
loadFontList('frog', [['Fredoka', 'fredoka-latin-600-normal.woff2', '600'], ['Fredoka', 'fredoka-latin-700-normal.woff2', '700'],
  ['Cormorant Garamond', 'cormorant-garamond-latin-300-normal.woff2', '300']]);

const K = { ink: '#2E2827', cream: '#F1EEE7', yellow: '#FFD45E', sage: '#9FB5A0', sageD: '#5E7D67', water: '#34495A', coral: '#F09A85' };
const FRED = "'Fredoka', sans-serif";
const inked = (px: number): React.CSSProperties => ({ WebkitTextStroke: `${px}px ${K.ink}`, paintOrder: 'stroke fill' });

/** word-by-word cartoon captions: white with an ink outline, the spoken word in yellow */
const Caps: React.FC<{ t: number }> = ({ t }) => {
  const all: Word[] = [];
  ORDER.filter((n) => n !== 'cta').forEach((n) => words[n as keyof typeof words].forEach((w: Word) => all.push({ ...w, t: w.t + st(n), line: w.line + ORDER.indexOf(n) * 100 })));
  const page = currentPage(pagesOf(all, 3, 0.3), t, 0.45);
  if (!page) return null;
  const k = spr(t, page[0].t - 0.04, 14, 0.5);
  return (
    <div style={{ position: 'absolute', left: 60, right: 60, top: 1300, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0 22px',
      transform: `scale(${lerp(0.86, 1, k)})`, opacity: clamp(k * 2) }}>
      {page.map((w, i) => {
        const on = t >= w.t - 0.03; const now = on && (i === page.length - 1 || t < page[i + 1].t - 0.03);
        const pk = spr(t, w.t - 0.03, 18, 0.45);
        return <span key={i} style={{ fontFamily: FRED, fontWeight: 700, fontSize: 92, lineHeight: 1.12, color: now ? K.yellow : '#fff', opacity: on ? 1 : 0.0,
          ...inked(18), filter: 'drop-shadow(0 8px 0 rgba(46,40,39,0.35))', display: 'inline-block', transform: `translateY(${(1 - pk) * 14}px) scale(${now ? lerp(1.12, 1.04, pk) : 1})` }}>{w.w.replace(/[,.?!]$/, '')}</span>;
      })}
    </div>
  );
};

/** comic sound word that punches in and floats away */
const Pow: React.FC<{ t: number; t0: number; x: number; y: number; text: string; size?: number; rot?: number; color?: string; life?: number }> = ({ t, t0, x, y, text, size = 120, rot = -8, color = K.yellow, life = 0.9 }) => {
  if (t < t0 - 0.02 || t > t0 + life + 0.3) return null;
  const k = spr(t, t0, 16, 0.38); const out = R(t, t0 + life, 0.25);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${lerp(0.2, 1, k) * (1 + out * 0.2)})`, opacity: 1 - out,
      fontFamily: FRED, fontWeight: 700, fontSize: size, color, ...inked(size * 0.16), whiteSpace: 'nowrap', letterSpacing: 2, filter: 'drop-shadow(0 10px 0 rgba(46,40,39,0.3))' }}>{text}</div>
  );
};

const Enso: React.FC<{ size: number; p: number }> = ({ size, p }) => (
  <svg width={size} height={size} viewBox="-300 -300 600 600">
    <path d="M129.3 -246.1 A278 278 0 1 1 -24.2 -276.9" fill="none" stroke={K.ink} strokeWidth={23} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
    <path d="M-247 15 C -170 5 -110 25 -40 58 C 20 85 110 88 243 38 A246 246 0 0 1 -247 15 Z" fill={K.water} opacity={clamp((p - 0.5) * 2)} transform={`translate(0 ${(1 - E(clamp((p - 0.4) * 1.7))) * 40})`} />
  </svg>
);

/** end card: a cream sheet rises over the bottom of the last shot */
const EndCard: React.FC<{ t: number }> = ({ t }) => {
  const t0 = st('cta') + wt('cta', 'Shibui') - 0.12;
  if (t < t0) return null;
  const up = E(R(t, t0, 0.55, 'lin'));
  const logo = R(t, t0 + 0.2, 1.0, 'lin');
  const tag = spr(t, t0 + wt('cta', 'shower') - wt('cta', 'Shibui') - 0.05, 14, 0.5);
  const btn = spr(t, t0 + 1.9, 12, 0.5);
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top: 1080, height: H - 1080, transform: `translateY(${(1 - up) * 1000}px)` }}>
      <svg width={W} height={H - 1080} style={{ position: 'absolute', inset: 0 }}>
        <path d={`M0 60 Q ${CX} -40 ${W} 60 L ${W} ${H} L 0 ${H} Z`} fill={K.cream} stroke={K.ink} strokeWidth={10} />
      </svg>
      <div style={{ position: 'absolute', top: 56, width: W, display: 'flex', justifyContent: 'center' }}><Enso size={160} p={logo} /></div>
      <div style={{ position: 'absolute', top: 212, width: W, textAlign: 'center', fontFamily: "'Cormorant Garamond', serif", fontWeight: 300, fontSize: 128, letterSpacing: 30, paddingLeft: 30, color: K.ink,
        opacity: R(t, t0 + 0.25, 0.35) }}>shibui</div>
      <div style={{ position: 'absolute', top: 382, width: W, textAlign: 'center', fontFamily: FRED, fontWeight: 600, fontSize: 52, color: K.sageD,
        opacity: clamp(tag * 2), transform: `translateY(${(1 - tag) * 20}px)` }}>A shower for your throat</div>
      <div style={{ position: 'absolute', left: CX - 280, top: 470, width: 560, height: 104, borderRadius: 52, background: K.ink, color: '#fff', fontFamily: FRED, fontWeight: 600, fontSize: 44,
        display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', boxShadow: `0 10px 0 ${K.sageD}`, opacity: clamp(btn * 3), transform: `scale(${lerp(0.7, 1, btn)})` }}>Join the waitlist</div>
    </div>
  );
};

export const Frog: React.FC = () => {
  const f = useCurrentFrame(); const t = f / FPS;
  return (
    <AbsoluteFill style={{ background: K.cream }}>
      <OffthreadVideo src={staticFile('frog_bg.mp4')} muted style={{ width: W, height: H }} />
      <Pow t={t} t0={0.76} x={CX - 40} y={420} text="RIBBIT!" size={150} rot={-7} />
      <Pow t={t} t0={1.46} x={790} y={640} text="ribbit" size={84} rot={9} color="#9EE3A9" life={0.7} />
      <Pow t={t} t0={st('frog') + 3.0} x={300} y={760} text="ribbit ♪" size={78} rot={-8} color="#9EE3A9" life={0.8} />
      <Pow t={t} t0={st('gargle') + 1.4} x={CX} y={360} text="gargle gargle" size={86} rot={-4} color="#BFE6EE" life={2.4} />
      <Caps t={t} />
      <EndCard t={t} />
      <Audio src={staticFile('v_frog.m4a')} />
    </AbsoluteFill>
  );
};
