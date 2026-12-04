import React from 'react';
import { staticFile, delayRender, continueRender } from 'remotion';
import timings from './data/timings.json';
import words from './data/words.json';
import { clamp, lerp, R, spr, nz, rng } from '../lib';

export { clamp, lerp, R, spr, nz, rng };
export const FPS = 30, W = 1080, H = 1920, CX = 540;
export const END_HOLD = 2.0;
type Tim = { duration: number; cues: number[]; durs: number[] };
export type Word = { w: string; t: number; d: number; line: number };
export const TIM = timings as Record<string, Tim>;
export const WORDS = words as Record<string, Word[]>;
export const ORDER = Object.keys(TIM);
export const LENS = ORDER.map((n, i) => Math.ceil((TIM[n].duration + (i === ORDER.length - 1 ? END_HOLD : 0)) * FPS));
export const STARTS = LENS.map((_, i) => LENS.slice(0, i).reduce((a, b) => a + b, 0));
export const TOTAL = LENS.reduce((a, b) => a + b, 0);
export const at = (n: string, i: number, f = 0) => TIM[n].cues[i] + TIM[n].durs[i] * f;
/** time (scene-local, seconds) a word is spoken; k-th match */
export const wt = (n: string, w: string, k = 0) => {
  const hits = WORDS[n].filter((x) => x.w.replace(/[.,!?]/g, '').toLowerCase() === w.toLowerCase());
  return hits.length ? hits[Math.min(k, hits.length - 1)].t : 0;
};

// palette: brand colours pushed brighter for an explainer
export const C = {
  deep: '#123642', deep2: '#0C2730', teal: '#1E5563', ink: '#262322', cream: '#F4EFE6', paper: '#EDE8E0',
  sage: '#8FA593', sageD: '#5E7D67', water: '#34495A', mint: '#9EDBCF', mintD: '#5FB3A3',
  coral: '#F09A85', coralD: '#D9745F', blush: '#F6C2B4', yellow: '#FFD45E', lilac: '#B8B0CC', char: '#4B4E5A', clay: '#C98A5B',
  white: '#FFFFFF', forest: '#1F2D24',
};
export const SANS = "'Inter', sans-serif";
export const SERIF = "'Cormorant Garamond', serif";
export const JP = "'Noto Serif JP', serif";

const FONTS: [string, string, string, string][] = [
  ['Inter', 'inter-latin-500-normal.woff2', '500', 'normal'], ['Inter', 'inter-latin-600-normal.woff2', '600', 'normal'],
  ['Inter', 'inter-latin-700-normal.woff2', '700', 'normal'], ['Inter', 'inter-latin-800-normal.woff2', '800', 'normal'],
  ['Cormorant Garamond', 'cormorant-garamond-latin-300-normal.woff2', '300', 'normal'], ['Cormorant Garamond', 'cormorant-garamond-latin-400-normal.woff2', '400', 'normal'],
  ['Cormorant Garamond', 'cormorant-garamond-latin-400-italic.woff2', '400', 'italic'], ['Noto Serif JP', 'noto-serif-jp-119-400-normal.woff2', '400', 'normal'],
];
let loaded = false;
export const loadSciFonts = () => {
  if (loaded || typeof document === 'undefined') return;
  loaded = true;
  const h = delayRender('sci fonts');
  Promise.all(FONTS.map(([f, file, w, s]) => new FontFace(f, `url(${staticFile('fonts/' + file)})`, { weight: w, style: s }).load().then((ff) => { document.fonts.add(ff); })))
    .then(() => continueRender(h)).catch(() => continueRender(h));
};

export const Svg: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', left: 0, top: 0, ...style }}>{children}</svg>
);

/** big kinetic headline: pops in with a spring, optional exit */
export const Pop: React.FC<{ t: number; t0: number; out?: number; x?: number; y: number; size: number; color?: string; weight?: number; font?: string; children: React.ReactNode; ls?: number; italic?: boolean; align?: 'center' | 'left' }> =
  ({ t, t0, out = 1e9, x = CX, y, size, color = C.white, weight = 800, font = SANS, children, ls = -1, italic, align = 'center' }) => {
    const s = spr(t, t0, 11, 0.55), o = clamp((t - t0) / 0.12) * (1 - R(t, out, 0.2, 'in'));
    if (o <= 0) return null;
    return (
      <div style={{ position: 'absolute', left: align === 'center' ? x - 540 : x, width: 1080, top: y - size, textAlign: align, fontFamily: font, fontWeight: weight, fontSize: size,
        letterSpacing: ls, color, opacity: o, lineHeight: 1.05, fontStyle: italic ? 'italic' : 'normal', transform: `scale(${lerp(0.6, 1, s)})`, transformOrigin: align === 'center' ? '50% 70%' : '0% 70%' }}>{children}</div>
    );
  };

/** small-caps tag (a science label) */
export const Tag: React.FC<{ t: number; t0: number; x: number; y: number; children: React.ReactNode; color?: string; bg?: string; out?: number; size?: number; anchor?: 'left' | 'center' | 'right' }> =
  ({ t, t0, x, y, children, color = C.deep, bg = C.mint, out = 1e9, size = 26, anchor = 'center' }) => {
    const s = spr(t, t0, 12, 0.6), o = clamp((t - t0) / 0.1) * (1 - R(t, out, 0.2, 'in'));
    if (o <= 0) return null;
    const tx = anchor === 'center' ? '-50%' : anchor === 'right' ? '-100%' : '0%';
    return (
      <div style={{ position: 'absolute', left: x, top: y, transform: `translate(${tx}, -50%) scale(${lerp(0.7, 1, s)})`, opacity: o, background: bg, color, fontFamily: SANS, fontWeight: 800,
        fontSize: size, letterSpacing: 3, padding: '10px 20px', borderRadius: 10, whiteSpace: 'nowrap', textTransform: 'uppercase' }}>{children}</div>
    );
  };

/** a science callout: dot on the subject, a leader line, then a label */
export const Callout: React.FC<{ t: number; t0: number; x: number; y: number; lx: number; ly: number; title: string; sub?: string; color?: string; out?: number; align?: 'left' | 'right' }> =
  ({ t, t0, x, y, lx, ly, title, sub, color = C.white, out = 1e9, align = 'left' }) => {
    const k = R(t, t0, 0.35, 'out'), o = 1 - R(t, out, 0.2, 'in');
    if (k <= 0 || o <= 0) return null;
    const mx = lerp(x, lx, k), my = lerp(y, ly, k);
    const tk = R(t, t0 + 0.2, 0.35, 'out');
    return (
      <>
        <svg width={W} height={H} style={{ position: 'absolute', inset: 0, opacity: o }}>
          <circle cx={x} cy={y} r={9} fill={color} />
          <circle cx={x} cy={y} r={9 + 14 * (1 - k)} fill="none" stroke={color} strokeWidth={3} opacity={1 - k} />
          <line x1={x} y1={y} x2={mx} y2={my} stroke={color} strokeWidth={3} />
          <line x1={lx} y1={ly} x2={lx + (align === 'left' ? 1 : -1) * 60 * tk} y2={ly} stroke={color} strokeWidth={3} opacity={tk} />
        </svg>
        <div style={{ position: 'absolute', top: ly - 44, left: align === 'left' ? lx + 74 : undefined, right: align === 'right' ? W - lx + 74 : undefined, textAlign: align, opacity: tk * o,
          transform: `translateX(${(1 - tk) * (align === 'left' ? -20 : 20)}px)` }}>
          <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 40, color, letterSpacing: 1, textTransform: 'uppercase' }}>{title}</div>
          {sub && <div style={{ fontFamily: SANS, fontWeight: 500, fontSize: 30, color, opacity: 0.85, marginTop: 4 }}>{sub}</div>}
        </div>
      </>
    );
  };

/** cute eyes for the particle characters */
export const Eyes: React.FC<{ x: number; y: number; s?: number; t: number; seed?: number; look?: number; mood?: 'happy' | 'grumpy' | 'sad' }> = ({ x, y, s = 1, t, seed = 0, look = 0, mood = 'happy' }) => {
  const bl = ((t + seed * 0.7) % 3.1) > 2.98 ? 0.1 : 1;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {[-14, 14].map((ex) => (
        <g key={ex}>
          <ellipse cx={ex} cy={0} rx={9} ry={11 * bl} fill="#fff" />
          <circle cx={ex + 2 + look * 3} cy={1} r={5 * Math.min(1, bl * 2)} fill="#1d1d24" />
        </g>
      ))}
      {mood === 'grumpy' && <path d="M-24 -14 L-6 -9 M24 -14 L6 -9" stroke="#1d1d24" strokeWidth={3.5} strokeLinecap="round" />}
      {mood === 'happy' && <path d="M-6 16 Q 0 22 6 16" fill="none" stroke="#1d1d24" strokeWidth={3} strokeLinecap="round" />}
      {mood === 'sad' && <path d="M-6 20 Q 0 14 6 20" fill="none" stroke="#1d1d24" strokeWidth={3} strokeLinecap="round" />}
    </g>
  );
};

export type Kind = 'dust' | 'pollen' | 'smoke' | 'city';
/** particle characters, drawn around (0,0), about 100 units across */
export const Critter: React.FC<{ kind: Kind; x: number; y: number; s: number; t: number; seed?: number; rot?: number; squash?: number; mood?: 'happy' | 'grumpy' | 'sad' }> =
  ({ kind, x, y, s, t, seed = 0, rot = 0, squash = 0, mood }) => {
    const wob = Math.sin(t * 3 + seed) * 0.04;
    const body = (() => {
      switch (kind) {
        case 'pollen': {
          const spikes = Array.from({ length: 16 }, (_, i) => {
            const a = (i / 16) * Math.PI * 2 + t * 0.4, r1 = 46, r2 = 62;
            const a1 = a - 0.12, a2 = a + 0.12;
            return `M${Math.cos(a1) * r1} ${Math.sin(a1) * r1} L${Math.cos(a) * r2} ${Math.sin(a) * r2} L${Math.cos(a2) * r1} ${Math.sin(a2) * r1} Z`;
          }).join(' ');
          return (<><path d={spikes} fill="#E9B23E" /><circle r={48} fill={C.yellow} /><circle cx={-14} cy={-16} r={14} fill="#fff" opacity={0.35} />
            {Array.from({ length: 7 }, (_, i) => <circle key={i} cx={Math.cos(i * 2.4) * 30} cy={Math.sin(i * 2.4) * 30} r={4} fill="#E9B23E" />)}</>);
        }
        case 'smoke':
          return (<>{[[-28, 6, 34], [4, -12, 40], [32, 8, 32], [0, 18, 36]].map(([cx, cy, r], i) => <circle key={i} cx={cx + Math.sin(t * 2 + i) * 3} cy={cy} r={r} fill={C.char} />)}
            <path d={`M40 -30 Q 60 -60 46 -84 Q 34 -104 52 -124`} fill="none" stroke={C.char} strokeWidth={10} strokeLinecap="round" opacity={0.5} /></>);
        case 'city':
          return (<><path d="M-46 -20 L-20 -50 L30 -44 L54 -6 L40 40 L-10 52 L-50 26 Z" fill={C.clay} /><path d="M-46 -20 L-20 -50 L30 -44 L10 -20 Z" fill="#DDA77A" />
            <path d="M40 40 L-10 52 L-50 26 L-6 30 Z" fill="#A86E45" /></>);
        default:
          return (<>{[[-26, 4, 30], [0, -18, 34], [26, 2, 30], [-6, 20, 32], [18, 22, 26]].map(([cx, cy, r], i) => <circle key={i} cx={cx} cy={cy} r={r} fill={C.lilac} />)}
            <circle cx={-10} cy={-24} r={12} fill="#fff" opacity={0.3} /></>);
      }
    })();
    return (
      <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s * (1 + wob + squash * 0.3)} ${s * (1 - wob - squash * 0.35)})`}>
        {body}
        <Eyes x={0} y={kind === 'city' ? 0 : 2} s={kind === 'smoke' ? 1.1 : 1} t={t} seed={seed} mood={mood || (kind === 'smoke' ? 'grumpy' : 'happy')} look={Math.sin(t + seed)} />
      </g>
    );
  };

/** TikTok-style captions: short pages of words, the spoken word lit up */
export const Captions: React.FC<{ words: Word[]; t: number; y?: number; dark?: boolean; hide?: boolean }> = ({ words, t, y = 1440, dark = true, hide }) => {
  if (hide || !words.length) return null;
  const pages: Word[][] = [];
  let cur: Word[] = [];
  words.forEach((w, i) => {
    const prev = words[i - 1];
    const gap = prev ? w.t - (prev.t + prev.d) : 0;
    if (cur.length && (cur.length >= 3 || gap > 0.28 || w.line !== prev.line)) { pages.push(cur); cur = []; }
    cur.push(w);
  });
  if (cur.length) pages.push(cur);
  const pi = pages.findIndex((p, i) => t >= p[0].t - 0.05 && (i === pages.length - 1 || t < pages[i + 1][0].t - 0.05));
  if (pi < 0) return null;
  const page = pages[pi];
  const last = page[page.length - 1];
  if (t > last.t + last.d + 0.6 && pi === pages.length - 1) return null;
  const enter = spr(t, page[0].t - 0.05, 16, 0.6);
  return (
    <div style={{ position: 'absolute', left: 60, right: 60, top: y - 60, textAlign: 'center', transform: `scale(${lerp(0.85, 1, enter)})` }}>
      {page.map((w, i) => {
        const on = t >= w.t - 0.03;
        const now = on && (i === page.length - 1 || t < page[i + 1].t - 0.03);
        const k = spr(t, w.t - 0.03, 18, 0.5);
        return (
          <span key={i} style={{ display: 'inline-block', margin: '0 10px', fontFamily: SANS, fontWeight: 800, fontSize: 66, letterSpacing: -0.5,
            color: now ? (dark ? C.yellow : C.coralD) : dark ? C.white : C.ink, opacity: on ? 1 : 0.35,
            transform: `scale(${now ? lerp(1, 1.08, clamp(k)) : 1})`,
            textShadow: dark ? '0 4px 18px rgba(0,0,0,0.35)' : 'none' }}>
            {w.w.replace(/[,]$/, '')}
          </span>
        );
      })}
    </div>
  );
};
