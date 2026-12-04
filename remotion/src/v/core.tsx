import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, Easing, delayRender, continueRender } from 'remotion';
import { clamp, lerp, R, spr, nz, rng } from '../lib';

export { clamp, lerp, R, spr, nz, rng };
export const FPS = 30, W = 1080, H = 1920, CX = 540;

type Tim = Record<string, { duration: number; cues: number[]; durs: number[] }>;
export type Word = { w: string; t: number; d: number; line: number };

/** the scene timeline of one ad, built from its pipeline data */
export const makeTL = (tim: Tim, words: Record<string, Word[]>, endHold: number) => {
  const ORDER = Object.keys(tim);
  const LENS = ORDER.map((n, i) => Math.ceil((tim[n].duration + (i === ORDER.length - 1 ? endHold : 0)) * FPS));
  const STARTS = LENS.map((_, i) => LENS.slice(0, i).reduce((a, b) => a + b, 0));
  const TOTAL = LENS.reduce((a, b) => a + b, 0);
  const at = (n: string, i: number) => tim[n].cues[i];
  const endOf = (n: string, i: number) => tim[n].cues[i] + tim[n].durs[i];
  const dur = (n: string) => LENS[ORDER.indexOf(n)] / FPS;
  const wt = (n: string, w: string, k = 0) => {
    const hits = words[n].filter((x) => x.w.replace(/[.,!?]/g, '').toLowerCase() === w.toLowerCase());
    if (!hits.length) throw new Error(`word ${w} not in ${n}`);
    return hits[Math.min(k, hits.length - 1)].t;
  };
  return { ORDER, LENS, STARTS, TOTAL, at, endOf, dur, wt, WORDS: words };
};
export type TLT = ReturnType<typeof makeTL>;

/** load a list of [family, file, weight, style] from /public/fonts before the first frame */
const loadedSets = new Set<string>();
export const loadFontList = (key: string, list: [string, string, string?, string?][]) => {
  if (loadedSets.has(key) || typeof document === 'undefined') return;
  loadedSets.add(key);
  const h = delayRender('fonts ' + key);
  Promise.all(list.map(([f, file, w = '400', s = 'normal']) => new FontFace(f, `url(${staticFile('fonts/' + file)})`, { weight: w, style: s }).load().then((ff) => { document.fonts.add(ff); })))
    .then(() => continueRender(h)).catch(() => continueRender(h));
};

export const Svg: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', left: 0, top: 0, ...style }}>{children}</svg>
);

export type SceneP = { t: number; d: number };
/** a transition = how the incoming scene arrives and the outgoing one leaves, as styles at progress p (0..1) */
export type Tr = { in: (p: number) => React.CSSProperties; out?: (p: number) => React.CSSProperties; T?: number; overlay?: (p: number) => React.ReactNode };

const ez = Easing.bezier(0.7, 0, 0.2, 1);
export const E = (p: number) => ez(clamp(p));
export const TR = {
  cut: { in: () => ({}), T: 2 } as Tr,
  push: (dx: number, dy: number, T = 8): Tr => ({ T, in: (p) => ({ transform: `translate(${(1 - E(p)) * dx * W}px, ${(1 - E(p)) * dy * H}px)` }),
    out: (p) => ({ transform: `translate(${-E(p) * dx * W * 0.3}px, ${-E(p) * dy * H * 0.3}px)` }) }),
  fade: (T = 14): Tr => ({ T, in: (p) => ({ opacity: E(p) }) }),
  zoom: (T = 12): Tr => ({ T, in: (p) => ({ opacity: clamp(E(p) * 1.6), transform: `scale(${lerp(0.6, 1, E(p))})` }), out: (p) => ({ transform: `scale(${lerp(1, 1.8, E(p))})`, opacity: 1 - E(p) }) }),
  iris: (x: number, y: number, T = 16): Tr => ({ T, in: (p) => { const m = `radial-gradient(circle ${(E(p) * 1500).toFixed(1)}px at ${x}px ${y}px, #000 99%, transparent 100%)`; return { WebkitMaskImage: m, maskImage: m }; } }),
  wipe: (T = 10, angle = 'to bottom'): Tr => ({ T, in: (p) => { const k = (E(p) * 100).toFixed(2); const m = `linear-gradient(${angle}, #000 ${k}%, transparent ${k}%)`; return { WebkitMaskImage: m, maskImage: m }; } }),
};

/** lays scenes on the timeline with overlapping transitions; each scene gets scene-local time t (0 at its slot start) */
export const Composer: React.FC<{ tl: TLT; scenes: Record<string, React.FC<SceneP>>; trans: Record<string, Tr>; audio: string; bg: string;
  over?: (n: string, t: number, pIn: number, pOut: number) => React.ReactNode; top?: (frame: number) => React.ReactNode }> = ({ tl, scenes, trans, audio, bg, over, top }) => {
  const frame = useCurrentFrame();
  const { ORDER, STARTS, LENS } = tl;
  return (
    <AbsoluteFill style={{ background: bg, overflow: 'hidden' }}>
      {ORDER.map((n, i) => {
        const tr = trans[n] || TR.cut; const T = i === 0 ? 0 : tr.T ?? 10;
        const nx = ORDER[i + 1]; const trN = nx ? trans[nx] || TR.cut : undefined; const Tn = trN ? trN.T ?? 10 : 0;
        const from = STARTS[i] - Math.round(T / 2);
        const lead = Math.round(T / 2), tail = Math.round(Tn / 2);
        const local = frame - from;
        const pIn = i === 0 ? 1 : local / Math.max(1, T);
        const pOut = nx ? (frame - (STARTS[i + 1] - Math.round(Tn / 2))) / Math.max(1, Tn) : 0;
        const si = pIn < 1 ? tr.in(pIn) : {};
        const so = pOut > 0 && trN?.out ? trN.out(pOut) : {};
        const style: React.CSSProperties = { ...so, ...si };
        if (so.transform && si.transform) style.transform = `${so.transform} ${si.transform}`;
        const S = scenes[n];
        const t = (local - lead) / FPS;
        return (
          <Sequence key={n} from={from} durationInFrames={LENS[i] + lead + tail} name={n}>
            {tr.overlay && pIn < 1 && pIn > 0 && tr.overlay(pIn)}
            <AbsoluteFill style={style}><S t={t} d={LENS[i] / FPS} /></AbsoluteFill>
            {over && over(n, t, pIn, pOut)}
          </Sequence>
        );
      })}
      {top && top(frame)}
      <Audio src={staticFile(audio)} />
    </AbsoluteFill>
  );
};

/** caption pages of up to `max` words, the spoken word styled by `active` */
export const pagesOf = (words: Word[], max = 3, gap = 0.28) => {
  const pages: Word[][] = []; let cur: Word[] = [];
  words.forEach((w, i) => {
    const prev = words[i - 1];
    if (cur.length && (cur.length >= max || (prev && w.t - (prev.t + prev.d) > gap) || (prev && w.line !== prev.line))) { pages.push(cur); cur = []; }
    cur.push(w);
  });
  if (cur.length) pages.push(cur);
  return pages;
};
export const currentPage = (pages: Word[][], t: number, linger = 0.6) => {
  const pi = pages.findIndex((p, i) => t >= p[0].t - 0.05 && (i === pages.length - 1 || t < pages[i + 1][0].t - 0.05));
  if (pi < 0) return null;
  const page = pages[pi]; const last = page[page.length - 1];
  if (t > last.t + last.d + linger && (pi === pages.length - 1 || pages[pi + 1][0].line !== last.line)) return null;
  return page;
};
