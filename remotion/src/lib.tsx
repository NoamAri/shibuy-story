import React from 'react';
import { Easing, staticFile, continueRender, delayRender } from 'remotion';
import { noise2D } from '@remotion/noise';
import timings from './data/timings.json';
import captions from './data/captions.json';

export const FPS = 30;
export const W = 1080;
export const H = 1920;
export const CX = W / 2;
export const END_HOLD = 2.5;

type Tim = { duration: number; cues: number[]; durs: number[] };
export const TIM = timings as Record<string, Tim>;
export const CAPS = captions as unknown as Record<string, string[]>;
export const ORDER = Object.keys(TIM);
export const LENS = ORDER.map((n, i) => Math.ceil((TIM[n].duration + (i === ORDER.length - 1 ? END_HOLD : 0)) * FPS));
export const STARTS = LENS.map((_, i) => LENS.slice(0, i).reduce((a, b) => a + b, 0));
export const TOTAL = LENS.reduce((a, b) => a + b, 0);
export const durOf = (n: string) => LENS[ORDER.indexOf(n)] / FPS;

export const at = (n: string, i: number, f = 0) => TIM[n].cues[i] + TIM[n].durs[i] * f;
export const endOf = (n: string, i: number) => TIM[n].cues[i] + TIM[n].durs[i];

export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
const EZ: Record<string, (x: number) => number> = {
  io: Easing.bezier(0.45, 0, 0.2, 1),
  out: Easing.bezier(0.16, 1, 0.3, 1),
  in: Easing.bezier(0.5, 0, 0.75, 0),
  sine: (x) => 0.5 - 0.5 * Math.cos(Math.PI * x),
  lin: (x) => x,
};
/** progress 0..1 starting at t0 lasting d seconds, eased */
export const R = (t: number, t0: number, d: number, e = 'io') => EZ[e](clamp((t - t0) / d));
export const win = (t: number, t0: number, t1: number, fi = 0.5, fo = 0.5) => Math.max(0, Math.min(R(t, t0, fi, 'out'), 1 - R(t, t1 - fo, fo, 'in')));
/** a critically-damped-ish spring from 0 to 1 starting at t0 (seconds), with a gentle overshoot */
export const spr = (t: number, t0: number, stiff = 9, damp = 0.72) => {
  const x = t - t0;
  if (x <= 0) return 0;
  const w = stiff, z = damp, wd = w * Math.sqrt(1 - z * z);
  return 1 - Math.exp(-z * w * x) * (Math.cos(wd * x) + (z * w / wd) * Math.sin(wd * x));
};
export const nz = (seed: string, x: number, y = 0) => noise2D(seed, x, y);
export const rng = (seed: number) => () => {
  seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

export const B = {
  paper: '#EDE8E0', ink: '#262322', water: '#34495A', sage: '#8FA593', sageD: '#5E7D67', sageL: '#DDE5DC',
  forest: '#1F2D24', cream: '#F1EEE7', glass: '#BFD3D6',
};
export const P = {
  skin: '#E2B496', skinS: '#CB9A7C', skinL: '#F0CBB0', hair: '#2A231F', hairL: '#4A3D35', top: '#8FA593', topS: '#748B7A', topL: '#A9BCA9',
  pants: '#34495A', pantsS: '#283A48', shoe: '#EFE8DC', shoeS: '#D8CFC1', coat: '#C7A27C', coatS: '#AD8A66', coatL: '#D8B993',
  blush: '#E48B79', line: '#3A2B25', wood: '#B68D68', woodS: '#9C7656', sun: '#FFF3DC', leaf: '#6E8A6F', leafD: '#557058',
};
export const SERIF = "'Cormorant Garamond', serif";
export const SANS = "'Inter', sans-serif";

/** fonts from /public, loaded before the first frame */
const FONTS: [string, string, string, string][] = [
  ['Cormorant Garamond', 'cormorant-garamond-latin-300-normal.woff2', '300', 'normal'],
  ['Cormorant Garamond', 'cormorant-garamond-latin-400-normal.woff2', '400', 'normal'],
  ['Cormorant Garamond', 'cormorant-garamond-latin-500-normal.woff2', '500', 'normal'],
  ['Cormorant Garamond', 'cormorant-garamond-latin-400-italic.woff2', '400', 'italic'],
  ['Inter', 'inter-latin-400-normal.woff2', '400', 'normal'],
  ['Inter', 'inter-latin-500-normal.woff2', '500', 'normal'],
];
let fontsLoaded = false;
export const loadFonts = () => {
  if (fontsLoaded || typeof document === 'undefined') return;
  fontsLoaded = true;
  const h = delayRender('fonts');
  Promise.all(FONTS.map(([fam, file, weight, style]) => {
    const f = new FontFace(fam, `url(${staticFile('fonts/' + file)})`, { weight, style });
    return f.load().then((ff) => { document.fonts.add(ff); });
  })).then(() => continueRender(h)).catch(() => continueRender(h));
};

/** words rise in one by one, from a soft blur, on a spring */
export const Words: React.FC<{ text: string; t: number; t0: number; x?: number; y: number; size?: number; lh?: number;
  italic?: boolean; weight?: number; color?: string; out?: number; stagger?: number; font?: string; ls?: number }> =
  ({ text, t, t0, x = CX, y, size = 84, lh, italic, weight = 400, color = B.ink, out = 1e9, stagger = 0.07, font = SERIF, ls = 0 }) => {
    const rows = text.split('|');
    let k = 0;
    const o = 1 - R(t, out, 0.35, 'in');
    return (
      <div style={{ position: 'absolute', left: 0, width: W, top: 0, height: H, pointerEvents: 'none', opacity: o }}>
        {rows.map((row, ri) => (
          <div key={ri} style={{ position: 'absolute', left: x - W / 2, width: W, top: y + ri * (lh || size * 1.12) - size, textAlign: 'center',
            fontFamily: font, fontSize: size, fontStyle: italic ? 'italic' : 'normal', fontWeight: weight, color, letterSpacing: ls, lineHeight: `${size * 1.2}px`, whiteSpace: 'pre' }}>
            {row.split(' ').map((w, wi) => {
              const s = spr(t, t0 + (k++) * stagger, 8, 0.8);
              const a = clamp(R(t, t0 + (k - 1) * stagger, 0.45, 'out'));
              return (
                <span key={wi} style={{ display: 'inline-block', opacity: a, transform: `translateY(${(1 - s) * 34}px)`, filter: `blur(${(1 - a) * 10}px)` }}>
                  {w}{wi < row.split(' ').length - 1 ? ' ' : ''}
                </span>
              );
            })}
          </div>
        ))}
      </div>
    );
  };

/** animated film grain + a soft vignette, over everything */
export const Finish: React.FC<{ frame: number }> = ({ frame }) => {
  const r = rng(frame * 7 + 3);
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(40,30,20,0.16) 100%)', pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', inset: -200, backgroundImage: `url(${staticFile('grain.png')})`, opacity: 0.38, mixBlendMode: 'multiply',
        transform: `translate(${Math.floor(r() * 200) - 100}px, ${Math.floor(r() * 200) - 100}px)`, pointerEvents: 'none' }} />
    </>
  );
};

/** a moving warm light leak (screen blend), driven by noise */
export const Leak: React.FC<{ t: number; strength: number; seed?: string; x?: number; y?: number; hue?: string }> = ({ t, strength, seed = 'a', x = 0.8, y = 0.2, hue = '255,222,170' }) => {
  if (strength <= 0.001) return null;
  const px = (x + 0.12 * nz(seed + 'x', t * 0.15)) * 100, py = (y + 0.1 * nz(seed + 'y', t * 0.12)) * 100;
  return (
    <div style={{ position: 'absolute', inset: 0, mixBlendMode: 'screen', opacity: strength * 0.6, pointerEvents: 'none',
      background: `radial-gradient(circle at ${px}% ${py}%, rgba(${hue},0.9) 0%, rgba(${hue},0.35) 28%, rgba(${hue},0) 62%),
                   radial-gradient(circle at ${100 - px * 0.6}% ${py + 40}%, rgba(255,190,150,0.35) 0%, rgba(255,190,150,0) 45%)` }} />
  );
};
