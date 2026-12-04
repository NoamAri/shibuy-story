import React from 'react';
import { B, P, nz, rng, clamp } from './lib';

// ---------- the shibui mark: open enso + water ----------
export const waveD = (level: number, ph: number, amp = 35) => {
  let d = `M-300 ${level + amp * Math.sin(((-300 + 90) / 330) * Math.PI + ph)}`;
  for (let x = -290; x <= 300; x += 10) d += ` L${x} ${(level + amp * Math.sin(((x + 90) / 330) * Math.PI + ph)).toFixed(1)}`;
  return d + ' L300 320 L-300 320 Z';
};
const RING = 'M129.3 -246.1 A278 278 0 1 1 -24.2 -276.9';
const RING_LEN = 1630;
let _id = 0;
export const useId = (p: string) => React.useMemo(() => `${p}${++_id}`, [p]);

export const Enso: React.FC<{ x: number; y: number; size: number; draw?: number; level?: number; ph?: number; amp?: number; ink?: string; water?: string; waterOpacity?: number }> =
  ({ x, y, size, draw = 1, level = 50, ph = 0, amp = 35, ink = B.ink, water = B.water, waterOpacity = 1 }) => {
    const id = useId('enso');
    return (
      <g transform={`translate(${x} ${y}) scale(${size / 600})`}>
        <defs><clipPath id={id}><circle cx={0} cy={0} r={246} /></clipPath></defs>
        <path d={RING} fill="none" stroke={ink} strokeWidth={23} strokeLinecap="round" strokeDasharray={RING_LEN} strokeDashoffset={RING_LEN * (1 - draw)} />
        <g clipPath={`url(#${id})`}><path d={waveD(level, ph, amp)} fill={water} opacity={waterOpacity} /></g>
      </g>
    );
  };

export const Wordmark: React.FC<{ x: number; y: number; size: number; weight?: number; fill?: string; track?: number; opacity?: number }> =
  ({ x, y, size, weight = 300, fill = B.ink, track = 0.3, opacity = 1 }) => (
    <text x={x + size * track * 0.5} y={y} fontFamily="'Cormorant Garamond', serif" fontSize={size} fontWeight={weight} letterSpacing={size * track} fill={fill} textAnchor="middle" opacity={opacity}>shibui</text>
  );

export const Bottle: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => {
  const id = useId('gB');
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <defs><linearGradient id={id} x1={0} y1={0} x2={0} y2={1}><stop offset={0} stopColor="#F7F6F1" /><stop offset={0.55} stopColor="#DCE4DA" /><stop offset={1} stopColor="#9FB3A0" /></linearGradient></defs>
      <ellipse cx={0} cy={6} rx={110} ry={14} fill={B.ink} opacity={0.09} />
      <rect x={-95} y={-330} width={190} height={330} rx={18} fill={`url(#${id})`} />
      <rect x={-95} y={-330} width={190} height={44} rx={18} fill="#9FB3A0" />
      <rect x={-95} y={-34} width={190} height={34} rx={14} fill="#94AA96" opacity={0.9} />
      <rect x={-52} y={-430} width={104} height={104} rx={10} fill="#FAFAF7" />
      <rect x={-26} y={-478} width={52} height={50} rx={6} fill="#FAFAF7" />
      <path d="M20 -472 L74 -472 Q 84 -472 84 -462 L84 -456 L20 -456 Z" fill="#FAFAF7" />
      <rect x={-62} y={-440} width={124} height={14} rx={6} fill="#E9E8E2" />
      <Enso x={0} y={-205} size={54} />
      <Wordmark x={0} y={-135} size={30} weight={400} />
      <text x={0} y={-108} fontFamily="'Cormorant Garamond', serif" fontSize={12} letterSpacing={2.6} fill="#4c5a50" fontWeight={500} textAnchor="middle">DAILY THROAT RINSE</text>
      <rect x={-86} y={-318} width={16} height={290} rx={8} fill="#fff" opacity={0.35} />
    </g>
  );
};

export const Cup: React.FC<{ x?: number; y?: number; s?: number; level: number }> = ({ x = 0, y = 0, s = 1, level }) => {
  const id = useId('cup');
  const top = -180 * level;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <defs><clipPath id={id}><path d="M-80 -190 L80 -190 L66 0 L-66 0 Z" /></clipPath></defs>
      <ellipse cx={0} cy={6} rx={90} ry={12} fill={B.ink} opacity={0.08} />
      <path d="M-80 -190 L80 -190 L66 0 L-66 0 Z" fill="#FFFFFF" opacity={0.35} />
      <rect x={-90} y={top} width={180} height={-top} fill={B.glass} opacity={0.85} clipPath={`url(#${id})`} />
      <path d="M-80 -190 L80 -190 L66 0 L-66 0 Z" fill="none" stroke="#9DB0A6" strokeWidth={4} strokeLinejoin="round" />
      {[-150, -115, -80].map((yy) => <line key={yy} x1={40} y1={yy} x2={58} y2={yy} stroke="#9DB0A6" strokeWidth={3} />)}
      <path d="M-62 -176 L-54 -20" stroke="#fff" strokeWidth={8} opacity={0.55} strokeLinecap="round" />
    </g>
  );
};

export const Plant: React.FC<{ x: number; y: number; s: number; t: number; seed?: number; blur?: number }> = ({ x, y, s, t, seed = 2, blur = 0 }) => {
  const rr = rng(seed);
  const leaves = Array.from({ length: 9 }, (_, i) => ({ a: -80 + i * 20 + (rr() - 0.5) * 10, L: 120 + rr() * 110 }));
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} style={blur ? { filter: `blur(${blur}px)` } : undefined}>
      {leaves.map((lf, i) => (
        <path key={i} transform={`rotate(${(lf.a + Math.sin(t * 0.9 + i) * 2.4 + nz('pl' + seed, t * 0.3, i) * 2).toFixed(2)})`}
          d={`M0 0 C -18 ${-lf.L * 0.35} -14 ${-lf.L * 0.8} 0 ${-lf.L} C 14 ${-lf.L * 0.8} 18 ${-lf.L * 0.35} 0 0 Z`} fill={i % 2 ? P.leaf : P.leafD} />
      ))}
      <path d="M-46 0 L 46 0 L 38 70 Q 0 80 -38 70 Z" fill="#E7DED0" />
      <path d="M-46 0 L 46 0 L 44 14 L -44 14 Z" fill="#D8CDBC" />
    </g>
  );
};

/** a foreground branch, out of focus, swaying in front of the camera */
export const Branch: React.FC<{ x: number; y: number; s: number; t: number; rot?: number; blur?: number; opacity?: number; seed?: number }> =
  ({ x, y, s, t, rot = 0, blur = 14, opacity = 0.9, seed = 1 }) => {
    const rr = rng(seed);
    const lv = Array.from({ length: 11 }, (_, i) => ({ p: i / 10, side: i % 2 ? 1 : -1, L: 70 + rr() * 60 }));
    const sway = Math.sin(t * 0.8) * 3 + nz('br' + seed, t * 0.4) * 3;
    return (
      <g transform={`translate(${x} ${y}) rotate(${(rot + sway).toFixed(2)}) scale(${s})`} style={{ filter: `blur(${blur}px)` }} opacity={opacity}>
        <path d="M0 0 C 80 -60 200 -90 360 -80" fill="none" stroke="#4E6550" strokeWidth={8} strokeLinecap="round" />
        {lv.map((l, i) => {
          const px = l.p * 340, py = -l.p * 80 - Math.sin(l.p * 3) * 10;
          return <path key={i} transform={`translate(${px} ${py}) rotate(${l.side * 50 - 20 + Math.sin(t + i) * 4})`}
            d={`M0 0 C 12 ${-l.L * 0.3} 10 ${-l.L * 0.8} 0 ${-l.L} C -10 ${-l.L * 0.8} -12 ${-l.L * 0.3} 0 0 Z`} fill={i % 3 ? '#5E7A60' : '#6F8C70'} />;
        })}
      </g>
    );
  };

/** soft dappled leaf shadows drifting over a surface */
export const Dapple: React.FC<{ n: number; seed: number; box: [number, number, number, number]; t: number; col?: string; op?: number; blur?: number }> =
  ({ n, seed, box, t, col = '#6B6250', op = 0.09, blur = 7 }) => {
    const rr = rng(seed);
    const items = Array.from({ length: n }, () => ({ L: 30 + rr() * 40, w: 14 + rr() * 14, x: box[0] + rr() * box[2], y: box[1] + rr() * box[3], ph: rr() * 6.28, a: rr() * 180 }));
    return (
      <g opacity={op} style={{ filter: `blur(${blur}px)` }}>
        {items.map((it, i) => (
          <path key={i} transform={`translate(${(it.x + Math.sin(t * 0.5 + it.ph) * 16 + nz('dx' + seed, t * 0.2, i) * 10).toFixed(1)} ${(it.y + Math.cos(t * 0.37 + it.ph) * 10).toFixed(1)}) rotate(${(it.a + Math.sin(t * 0.3 + it.ph) * 8).toFixed(1)})`}
            d={`M${-it.L} 0 Q 0 ${-it.w} ${it.L} 0 Q 0 ${it.w} ${-it.L} 0 Z`} fill={col} />
        ))}
      </g>
    );
  };

export const Beams: React.FC<{ x: number; y: number; n: number; ang: number; len: number; wid: number; op: number; t: number }> = ({ x, y, n, ang, len, wid, op, t }) => (
  <g transform={`translate(${x} ${y}) rotate(${ang})`} style={{ filter: 'blur(22px)', mixBlendMode: 'screen' }}>
    {Array.from({ length: n }, (_, i) => (
      <rect key={i} x={-wid / 2 + i * wid * 1.6} y={0} width={wid * (0.6 + (i % 3) * 0.3)} height={len} fill={P.sun} opacity={op * (0.6 + 0.4 * (0.5 + 0.5 * nz('beam', t * 0.35, i)))} />
    ))}
  </g>
);

/** floating dust motes in a sunbeam */
export const Motes: React.FC<{ n: number; seed: number; box: [number, number, number, number]; t: number; col?: string; op?: number }> = ({ n, seed, box, t, col = '#FFF6E0', op = 0.8 }) => {
  const rr = rng(seed);
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const x0 = box[0] + rr() * box[2], y0 = box[1] + rr() * box[3], r = 1.5 + rr() * 3, ph = rr() * 10;
        const x = x0 + nz('mx' + seed, t * 0.08, i) * 60, y = y0 + nz('my' + seed, t * 0.08, i + 50) * 60 - t * 6;
        return <circle key={i} cx={x} cy={y} r={r} fill={col} opacity={op * (0.4 + 0.6 * (0.5 + 0.5 * Math.sin(t * 1.3 + ph)))} />;
      })}
    </g>
  );
};

export const WindowArch: React.FC<{ x: number; y: number; w: number; h: number; sky?: string; children?: React.ReactNode }> = ({ x, y, w, h, sky = '#E3EBE6', children }) => {
  const id = useId('win');
  const r = w / 2, i = 16;
  return (
    <g>
      <path d={`M${x} ${y + h} L ${x} ${y + r} A ${r} ${r} 0 0 1 ${x + w} ${y + r} L ${x + w} ${y + h} Z`} fill="#F7F1E6" />
      <defs><clipPath id={id}><path d={`M${x + i} ${y + h - i} L ${x + i} ${y + r} A ${r - i} ${r - i} 0 0 1 ${x + w - i} ${y + r} L ${x + w - i} ${y + h - i} Z`} /></clipPath></defs>
      <g clipPath={`url(#${id})`}>
        <rect x={x} y={y} width={w} height={h} fill={sky} />
        {children}
      </g>
      <line x1={x + w / 2} y1={y + 8} x2={x + w / 2} y2={y + h} stroke="#F7F1E6" strokeWidth={10} />
      <line x1={x} y1={y + h * 0.55} x2={x + w} y2={y + h * 0.55} stroke="#F7F1E6" strokeWidth={10} />
      <rect x={x - 24} y={y + h - 6} width={w + 48} height={22} rx={6} fill="#E7DCCB" />
    </g>
  );
};

/** soft trees seen through a window, moving in the breeze */
export const Trees: React.FC<{ x: number; y: number; t: number; n?: number; op?: number }> = ({ x, y, t, n = 8, op = 0.55 }) => (
  <g opacity={op} style={{ filter: 'blur(14px)' }}>
    {Array.from({ length: n }, (_, i) => (
      <ellipse key={i} cx={x + i * 60 + nz('tr', t * 0.25, i) * 14} cy={y + (i % 3) * 80 + nz('ty', t * 0.25, i) * 8} rx={90} ry={60} fill="#AFC2AE" />
    ))}
  </g>
);

export const Tiles: React.FC<{ x0: number; y0: number; w: number; h: number; size: number; col: string; line: string }> = ({ x0, y0, w, h, size, col, line }) => {
  const xs: number[] = [], ys: number[] = [];
  for (let x = x0; x <= x0 + w; x += size) xs.push(x);
  for (let y = y0; y <= y0 + h; y += size * 0.5) ys.push(y);
  return (
    <g>
      <rect x={x0} y={y0} width={w} height={h} fill={col} />
      {xs.map((x) => <line key={'x' + x} x1={x} y1={y0} x2={x} y2={y0 + h} stroke={line} strokeWidth={3} />)}
      {ys.map((y) => <line key={'y' + y} x1={x0} y1={y} x2={x0 + w} y2={y} stroke={line} strokeWidth={3} />)}
    </g>
  );
};

export const lin = clamp;
