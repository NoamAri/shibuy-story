import React from 'react';
import { P, clamp } from './lib';

// A side-view person facing right. Hips at the origin, about 870 units tall.
// Angles in degrees: arm/leg [forward swing, bend]; head tilt (negative = chin up); lean (forward).
export type Pose = {
  head?: number; eyes?: number; smile?: number; breath?: number; lean?: number; bob?: number;
  armF?: [number, number]; armB?: [number, number]; legF?: [number, number]; legB?: [number, number];
  holdTilt?: number; bunLag?: number;
};
export type Look = { coat?: boolean; short?: boolean; top?: string; topS?: string; topL?: string; pants?: string; pantsS?: string; hair?: string; scarf?: string; rim?: number };

const tr = (x: number, y: number, a = 0) => `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${a.toFixed(2)})`;
const d2r = (d: number) => (d * Math.PI) / 180;

const Limb: React.FC<{ x: number; y: number; a: [number, number]; l1: number; w1: number; l2: number; w2: number; col: string; light?: string; children?: React.ReactNode; end?: React.ReactNode }> =
  ({ x, y, a, l1, w1, l2, w2, col, light, children, end }) => (
    <g transform={tr(x, y, -a[0])}>
      <line x1={0} y1={0} x2={0} y2={l1} stroke={col} strokeWidth={w1} strokeLinecap="round" />
      {light && <line x1={w1 * 0.28} y1={6} x2={w1 * 0.28} y2={l1 - 6} stroke={light} strokeWidth={w1 * 0.22} strokeLinecap="round" opacity={0.55} />}
      <g transform={tr(0, l1, -a[1])}>
        <line x1={0} y1={0} x2={0} y2={l2} stroke={col} strokeWidth={w2} strokeLinecap="round" />
        {children}
        <g transform={tr(0, l2)}>{end}</g>
      </g>
    </g>
  );

const Shoe: React.FC<{ col: string; a: number }> = ({ col, a }) => (
  <g transform={`rotate(${a.toFixed(2)})`}><path d="M-18 -6 Q -20 12 -4 14 L 40 14 Q 52 12 46 2 Q 30 -10 8 -12 Z" fill={col} /></g>
);

export const Person: React.FC<{ pose: Pose; look?: Look; x: number; y: number; s: number; rotate?: number; held?: React.ReactNode; flip?: boolean }> =
  ({ pose: q, look: o = {}, x, y, s, rotate = 0, held, flip }) => {
    const b = q.breath || 0, bob = q.bob || 0, lean = q.lean || 0, hd = q.head || 0;
    const lf = q.legF || [4, 2], lb = q.legB || [-4, 2], af = q.armF || [6, 8], ab = q.armB || [-8, 8];
    const sleeve = o.coat ? P.coat : o.top || P.top, sleeveS = o.coat ? P.coatS : o.topS || P.topS, sleeveL = o.coat ? P.coatL : o.topL || P.topL;
    const hairC = o.hair || P.hair, rim = o.rim ?? 0.6;
    const closed = (q.eyes || 0) > 0.5, sm = q.smile ?? 0.4;
    const lag = clamp(q.bunLag || 0, -1, 1);
    return (
      <g transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${rotate.toFixed(2)} 0 420) scale(${flip ? -s : s} ${s})`}>
        <ellipse cx={6} cy={424} rx={120} ry={14} fill="#3a3027" opacity={0.13} />
        <g transform={`translate(0 ${-bob})`}>
          <Limb x={-6} y={-14} a={lb} l1={205} w1={50} l2={205} w2={42} col={o.pantsS || P.pantsS} end={<Shoe col={P.shoeS} a={lb[0] - lb[1]} />} />
          <Limb x={8} y={-14} a={lf} l1={205} w1={52} l2={205} w2={44} col={o.pants || P.pants} light={rim ? '#4F6678' : undefined} end={<Shoe col={P.shoe} a={lf[0] - lf[1]} />} />
          <g transform={`rotate(${lean.toFixed(2)} 0 -10) translate(0 ${(-b * 6).toFixed(2)})`}>
            <Limb x={-4} y={-288} a={ab} l1={148} w1={38} l2={132} w2={32} col={sleeveS} end={<ellipse cx={0} cy={10} rx={13} ry={17} fill={P.skinS} />} />
            <g transform={`translate(0 -150) scale(${1 + b * 0.025} ${1 + b * 0.012}) translate(0 150)`}>
              {o.coat ? (
                <>
                  <path d="M-50 -302 C -20 -326 30 -326 50 -298 C 70 -258 68 -200 62 -150 C 64 -40 78 120 86 226 Q 20 240 -64 232 C -74 120 -74 -120 -50 -302 Z" fill={P.coat} />
                  <path d="M-50 -302 C -74 -120 -74 120 -64 232 Q -40 236 -24 236 C -40 120 -44 -120 -28 -300 Z" fill={P.coatS} opacity={0.7} />
                  <path d="M50 -298 C 70 -258 68 -200 62 -150 C 64 -40 78 120 86 226 L 72 226 C 66 120 52 -40 50 -150 C 54 -200 56 -250 40 -296 Z" fill={P.coatL} opacity={0.6 * rim} />
                  <path d="M18 -306 L 44 -230 L 58 -150" fill="none" stroke={P.coatS} strokeWidth={5} strokeLinecap="round" />
                  <rect x={-64} y={-40} width={136} height={16} rx={6} fill={P.coatS} />
                  <path d="M-6 -318 C 10 -330 36 -322 40 -300 L 24 -290 C 18 -306 6 -310 -6 -306 Z" fill={o.scarf || '#E9E2D3'} />
                </>
              ) : (
                <>
                  <path d="M-46 -300 C -20 -324 28 -322 48 -298 C 64 -270 66 -228 60 -190 C 56 -150 56 -90 60 -18 Q 62 8 40 10 L -44 10 Q -64 8 -62 -18 C -60 -100 -68 -220 -46 -300 Z" fill={o.top || P.top} />
                  <path d="M-46 -300 C -68 -220 -60 -100 -62 -18 Q -64 8 -44 10 L -30 10 C -40 -90 -44 -200 -30 -298 Z" fill={o.topS || P.topS} opacity={0.6} />
                  <path d="M48 -298 C 64 -270 66 -228 60 -190 C 56 -150 56 -90 60 -18 L 48 -18 C 46 -90 46 -150 50 -190 C 54 -230 50 -270 36 -296 Z" fill={sleeveL} opacity={0.65 * rim} />
                  <path d="M-58 -6 L 58 -6" stroke={o.topS || P.topS} strokeWidth={6} opacity={0.7} />
                  <path d="M-4 -318 C 10 -324 26 -318 34 -306" fill="none" stroke={o.topS || P.topS} strokeWidth={7} strokeLinecap="round" />
                  <path d="M-20 -150 Q 0 -140 22 -152 M-28 -90 Q -4 -80 20 -92" fill="none" stroke={o.topS || P.topS} strokeWidth={3} opacity={0.35} strokeLinecap="round" />
                </>
              )}
            </g>
            <path d="M-14 -356 L 16 -356 L 20 -300 L -12 -300 Z" fill={P.skin} />
            <path d="M-14 -356 L 16 -356 L 17 -336 Q 0 -330 -14 -340 Z" fill={P.skinS} opacity={0.8} />
            <g transform={tr(2, -346, hd)}>
              <g transform="translate(-2 -46)">
                {!o.short && (
                  <g transform={`rotate(${(lag * 10).toFixed(2)} -20 -30)`}>
                    <circle cx={-48} cy={-40} r={27} fill={hairC} />
                    <path d="M-64 -46 Q -50 -58 -36 -44" fill="none" stroke={P.hairL} strokeWidth={3} opacity={0.8} />
                  </g>
                )}
                <circle cx={0} cy={0} r={54} fill={P.skin} />
                <path d="M22 -48 C 46 -40 56 -20 56 -4 L 64 12 Q 67 18 59 20 Q 60 27 58 31 Q 59 36 56 39 Q 54 48 44 54 Q 28 62 8 58 L -22 30 Z" fill={P.skin} />
                <path d="M40 -42 C 52 -32 56 -18 56 -4 L 64 12 Q 66 17 61 19 L 50 -8 Z" fill={P.skinL} opacity={0.55 * rim} />
                <path d="M8 58 Q 28 62 44 54 Q 34 66 12 66 Z" fill={P.skinS} opacity={0.55} />
                <path d={o.short ? 'M50 -42 C 44 -68 10 -80 -20 -74 C -50 -68 -64 -44 -62 -14 C -60 4 -54 18 -44 26 C -36 16 -26 8 -16 4 C -8 -12 4 -28 22 -34 C 34 -38 44 -38 50 -42 Z'
                  : 'M52 -40 C 42 -64 10 -78 -16 -74 C -48 -70 -68 -42 -66 -10 C -64 18 -58 38 -40 54 C -30 50 -20 40 -14 26 C -10 14 -6 2 0 -10 C 8 -24 24 -36 52 -40 Z'} fill={hairC} />
                <path d="M30 -48 C 6 -64 -30 -62 -46 -36" fill="none" stroke={P.hairL} strokeWidth={3} opacity={0.6} strokeLinecap="round" />
                {!o.short && <path d={`M-12 22 Q ${-16 + lag * 6} 40 ${-10 + lag * 8} 58`} fill="none" stroke={hairC} strokeWidth={2.6} strokeLinecap="round" />}
                <path d="M24 -14 Q 34 -19 45 -14" fill="none" stroke={hairC} strokeWidth={3.4} strokeLinecap="round" />
                {closed ? (
                  <>
                    <path d="M27 1 Q 34 7 43 2" fill="none" stroke={P.line} strokeWidth={3} strokeLinecap="round" />
                    <path d="M30 5 L 28 9 M35 6 L 34 10" fill="none" stroke={P.line} strokeWidth={1.8} strokeLinecap="round" />
                  </>
                ) : (
                  <>
                    <ellipse cx={35} cy={0} rx={3.6} ry={4.6} fill={P.line} />
                    <circle cx={36.2} cy={-1.4} r={1.1} fill="#fff" opacity={0.8} />
                    <path d="M27 -4 Q 34 -9 43 -4" fill="none" stroke={P.line} strokeWidth={2.6} strokeLinecap="round" />
                  </>
                )}
                <ellipse cx={30} cy={20} rx={12} ry={7} fill={P.blush} opacity={0.22 + 0.2 * sm} />
                <path d={`M45 ${34 - sm} Q 49 ${36 + sm * 2} 54 ${34 - sm * 0.5}`} fill="none" stroke={P.line} strokeWidth={2.2} strokeLinecap="round" opacity={0.7} />
              </g>
            </g>
            <Limb x={4} y={-284} a={af} l1={148} w1={40} l2={132} w2={34} col={sleeve} light={rim ? sleeveL : undefined}
              end={<>
                <ellipse cx={0} cy={10} rx={14} ry={18} fill={P.skin} />
                <g transform={tr(0, 10, af[0] + af[1] + lean + (q.holdTilt || 0))}>{held}</g>
              </>}>
              {!o.coat && <line x1={0} y1={118} x2={0} y2={126} stroke={o.topS || P.topS} strokeWidth={34} opacity={0.5} />}
            </Limb>
          </g>
        </g>
      </g>
    );
  };

/** stage position of the mouth for a pose (forward kinematics of the head chain) */
export const mouthAt = (q: Pose, x: number, y: number, s: number) => {
  const b = q.breath || 0, lean = d2r(q.lean || 0), h = d2r(q.head || 0);
  // mouth in head-pivot space
  const mx = 50, my = -12;
  let px = 2 + mx * Math.cos(h) - my * Math.sin(h), py = -346 + mx * Math.sin(h) + my * Math.cos(h);
  py -= b * 6;
  const lx = px * Math.cos(lean) - (py + 10) * Math.sin(lean), ly = px * Math.sin(lean) + (py + 10) * Math.cos(lean) - 10;
  return [x + lx * s, y + (ly - (q.bob || 0)) * s] as const;
};

/** two-link IK for an arm: target relative to the shoulder -> [forward, bend] */
export const ik = (dx: number, dy: number, l1 = 148, l2 = 142): [number, number] => {
  const d = Math.min(Math.hypot(dx, dy), l1 + l2 - 1);
  const c = clamp((d * d - l1 * l1 - l2 * l2) / (2 * l1 * l2), -1, 1);
  const a2 = Math.acos(c);
  const phi = Math.atan2(dx, dy);
  const a1 = phi - Math.atan2(l2 * Math.sin(a2), l1 + l2 * Math.cos(a2));
  return [(a1 * 180) / Math.PI, (a2 * 180) / Math.PI];
};
export const blink = (t: number, seed = 0) => (((t + seed) % 3.7) > 3.55 ? 1 : 0);
export const walk = (ph: number, k = 1): Pose => {
  const s = Math.sin(ph);
  return {
    legF: [17 * s * k, Math.max(0, -38 * Math.sin(ph - 0.9)) * k + 4], legB: [-17 * s * k, Math.max(0, 38 * Math.sin(ph - 0.9)) * k + 4],
    armF: [-16 * s * k, 14], armB: [16 * s * k, 14], bob: Math.abs(Math.cos(ph)) * 7 * k, bunLag: Math.sin(ph * 2) * 0.5 * k,
  };
};
