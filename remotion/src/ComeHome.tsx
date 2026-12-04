import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, Easing } from 'remotion';
import { ORDER, LENS, STARTS, FPS, W, H, clamp, lerp, Finish, loadFonts } from './lib';
import { SCENES } from './scenes';

loadFonts();

// how each scene arrives (the previous scene leaves to match)
type Tr = { type: 'dissolve' | 'bloom' | 'whip' | 'iris' | 'zoom'; x?: number; y?: number };
const IN: Record<string, Tr> = {
  day: { type: 'bloom' }, home: { type: 'whip' }, pour: { type: 'iris', x: 720, y: 1180 }, gargle: { type: 'zoom' },
  breathe: { type: 'bloom' }, product: { type: 'iris', x: 540, y: 920 }, end: { type: 'dissolve' },
};
const T = 20; // transition length in frames
const ease = Easing.bezier(0.6, 0, 0.2, 1);

const styleIn = (tr: Tr, p: number): React.CSSProperties => {
  const e = ease(clamp(p));
  if (p >= 1) return {};
  switch (tr.type) {
    case 'whip': return { transform: `translateX(${(1 - e) * W}px)`, filter: `url(#whip${Math.round(Math.sin(Math.PI * p) * 8)})` };
    case 'iris': { const m = `radial-gradient(circle ${(e * 1500).toFixed(1)}px at ${tr.x}px ${tr.y}px, #000 99%, transparent 100%)`; return { WebkitMaskImage: m, maskImage: m }; }
    case 'zoom': return { opacity: e, transform: `scale(${lerp(1.14, 1, e)})` };
    default: return { opacity: e };
  }
};
const styleOut = (tr: Tr | undefined, p: number): React.CSSProperties => {
  if (!tr || p <= 0) return {};
  const e = ease(clamp(p));
  switch (tr.type) {
    case 'whip': return { transform: `translateX(${-e * W}px)`, filter: `url(#whip${Math.round(Math.sin(Math.PI * p) * 8)})` };
    case 'iris': return { transform: `scale(${1 + 0.06 * e})` };
    case 'zoom': return { transform: `scale(${lerp(1, 0.9, e)})` };
    default: return {};
  }
};

export const ComeHome: React.FC = () => {
  const frame = useCurrentFrame();
  // overlays that belong to the cut itself: a warm bloom, or an enso ring riding the iris edge
  let bloom = 0;
  let ring = null as { r: number; x: number; y: number; o: number } | null;
  ORDER.forEach((n, i) => {
    if (i === 0) return;
    const p = (frame - (STARTS[i] - T / 2)) / T;
    if (p <= 0 || p >= 1) return;
    const tr = IN[n];
    if (tr.type === 'bloom') bloom = Math.max(bloom, Math.sin(Math.PI * p));
    if (tr.type === 'iris') ring = { r: ease(p) * 1500, x: tr.x!, y: tr.y!, o: Math.sin(Math.PI * p) };
  });
  return (
    <AbsoluteFill style={{ background: '#EDE8E0' }}>
      <svg width={0} height={0} style={{ position: 'absolute' }}>
        <defs>{Array.from({ length: 9 }, (_, k) => <filter key={k} id={`whip${k}`} x="-20%" y="0" width="140%" height="100%"><feGaussianBlur stdDeviation={`${k * 9} 0`} /></filter>)}</defs>
      </svg>
      {ORDER.map((n, i) => {
        const from = i === 0 ? 0 : STARTS[i] - T / 2;
        const lead = i === 0 ? 0 : T / 2;
        const tail = i === ORDER.length - 1 ? 0 : T / 2;
        const S = SCENES[n];
        const local = frame - from;
        const pIn = i === 0 ? 1 : local / T;
        const pOut = i === ORDER.length - 1 ? 0 : (frame - (STARTS[i + 1] - T / 2)) / T;
        const style = { ...styleOut(IN[ORDER[i + 1]], pOut), ...styleIn(IN[n] || { type: 'dissolve' }, pIn) };
        if (pIn < 1 && pOut > 0) Object.assign(style, { transform: `${styleOut(IN[ORDER[i + 1]], pOut).transform || ''} ${styleIn(IN[n], pIn).transform || ''}` });
        return (
          <Sequence key={n} from={from} durationInFrames={LENS[i] + lead + tail} name={n}>
            <AbsoluteFill style={style}>
              <S t={(local - lead) / FPS} />
            </AbsoluteFill>
          </Sequence>
        );
      })}
      {bloom > 0 && <AbsoluteFill style={{ background: 'radial-gradient(circle at 60% 35%, #FFF8EA, #FBEFDD 60%, #F4E4CF)', opacity: bloom * 0.7 }} />}
      {ring !== null && (() => { const rg = ring as { r: number; x: number; y: number; o: number }; return (
        <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
          <circle cx={rg.x} cy={rg.y} r={rg.r} fill="none" stroke="#F6F1E8" strokeWidth={26} opacity={rg.o * 0.9} strokeLinecap="round" strokeDasharray={`${rg.r * 2 * Math.PI * 0.86} 99999`} transform={`rotate(-70 ${rg.x} ${rg.y})`} />
        </svg>
      ); })()}
      <Finish frame={frame} />
      <Audio src={staticFile('mix.m4a')} />
    </AbsoluteFill>
  );
};
