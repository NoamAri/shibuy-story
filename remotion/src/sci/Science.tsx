import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, Easing } from 'remotion';
import { ORDER, LENS, STARTS, FPS, W, H, clamp, lerp, loadSciFonts, Captions, WORDS, C, at } from './kit';
import { SCI_SCENES, DARK } from './scenes';

loadSciFonts();

type Tr = { type: 'zoom' | 'dissolve' | 'slideUp' | 'wave' | 'iris'; x?: number; y?: number };
const IN: Record<string, Tr> = {
  air: { type: 'zoom' }, defense: { type: 'zoom' }, problem: { type: 'dissolve' }, japan: { type: 'slideUp' },
  product: { type: 'wave' }, ritual: { type: 'slideUp' }, cta: { type: 'iris', x: 540, y: 960 },
};
const T = 14;
const ease = Easing.bezier(0.7, 0, 0.2, 1);

const wavePath = (e: number, lead = 0) => {
  // a wavy water line rising from the bottom
  const y = lerp(H + 120, -160, e) - lead;
  let d = `M0 ${H} L0 ${y}`;
  for (let x = 0; x <= W; x += 40) d += ` L${x} ${(y + 50 * Math.sin(x / 120 + e * 8)).toFixed(1)}`;
  return d + ` L${W} ${H} Z`;
};
const waveMask = (e: number) => {
  const d = wavePath(e);
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${W}' height='${H}'><path d='${d}' fill='black'/></svg>`;
  return `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")`;
};

const styleIn = (tr: Tr, p: number): React.CSSProperties => {
  if (p >= 1) return {};
  const e = ease(clamp(p));
  switch (tr.type) {
    case 'zoom': return { opacity: clamp(e * 1.6), transform: `scale(${lerp(0.55, 1, e)})`, filter: `blur(${(1 - e) * 12}px)` };
    case 'slideUp': return { transform: `translateY(${(1 - e) * H}px)` };
    case 'wave': { const m = waveMask(e); return { WebkitMaskImage: m, maskImage: m, WebkitMaskSize: '100% 100%', maskSize: '100% 100%' } as React.CSSProperties; }
    case 'iris': { const m = `radial-gradient(circle ${(e * 1300).toFixed(1)}px at ${tr.x}px ${tr.y}px, #000 99%, transparent 100%)`; return { WebkitMaskImage: m, maskImage: m }; }
    default: return { opacity: e };
  }
};
const styleOut = (tr: Tr | undefined, p: number): React.CSSProperties => {
  if (!tr || p <= 0) return {};
  const e = ease(clamp(p));
  switch (tr.type) {
    case 'zoom': return { transform: `scale(${lerp(1, 2.2, e)})`, opacity: 1 - e };
    case 'slideUp': return { transform: `translateY(${-e * H * 0.35}px)`, filter: `brightness(${1 - 0.3 * e})` };
    default: return {};
  }
};

export const Science: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: C.deep2 }}>
      {ORDER.map((n, i) => {
        const from = i === 0 ? 0 : STARTS[i] - T / 2;
        const lead = i === 0 ? 0 : T / 2;
        const tail = i === ORDER.length - 1 ? 0 : T / 2;
        const S = SCI_SCENES[n];
        const local = frame - from;
        const pIn = i === 0 ? 1 : local / T;
        const pOut = i === ORDER.length - 1 ? 0 : (frame - (STARTS[i + 1] - T / 2)) / T;
        const so = styleOut(IN[ORDER[i + 1]], pOut), si = styleIn(IN[n] || { type: 'dissolve' }, pIn);
        const style: React.CSSProperties = { ...so, ...si };
        if (so.transform && si.transform) style.transform = `${so.transform} ${si.transform}`;
        const t = (local - lead) / FPS;
        return (
          <Sequence key={n} from={from} durationInFrames={LENS[i] + lead + tail} name={n}>
            {IN[n]?.type === 'wave' && pIn > 0 && pIn < 1 && (
              <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
                <path d={wavePath(ease(clamp(pIn)), 140)} fill={C.mint} opacity={0.55} />
                <path d={wavePath(ease(clamp(pIn)), 70)} fill={C.mintD} />
              </svg>
            )}
            <AbsoluteFill style={style}>
              <S t={t} />
            </AbsoluteFill>
            <AbsoluteFill style={{ opacity: clamp(pIn * 2) * (1 - clamp(pOut * 2)) }}>
              <Captions words={WORDS[n]} t={t} dark={DARK[n] || (n === 'product' && t > at('product', 2) - 0.1)} hide={n === 'cta'} />
            </AbsoluteFill>
          </Sequence>
        );
      })}
      <Audio src={staticFile('mix_sci.m4a')} />
    </AbsoluteFill>
  );
};
