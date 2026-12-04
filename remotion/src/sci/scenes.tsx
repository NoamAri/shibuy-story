import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { C, W, H, CX, SANS, SERIF, JP, at, wt, TIM, R, spr, clamp, lerp, nz, rng, Svg, Pop, Tag, Callout, Critter, Kind } from './kit';
import { Bottle, Cup, Enso, Wordmark } from '../elements';

type SP = { t: number };
const darkBg = 'radial-gradient(circle at 50% 42%, #1E5563 0%, #123642 55%, #0C2730 100%)';

// ---------- shared: flowing air ----------
const Streams: React.FC<{ t: number; n?: number; y0?: number; y1?: number; op?: number; speed?: number }> = ({ t, n = 8, y0 = 300, y1 = 1500, op = 0.22, speed = 260 }) => (
  <g>
    {Array.from({ length: n }, (_, i) => {
      const y = lerp(y0, y1, i / (n - 1)), a = 26 + (i % 3) * 14, ph = i * 1.3;
      let d = `M-60 ${y}`;
      for (let x = -60; x <= W + 60; x += 30) d += ` L${x} ${(y + a * Math.sin(x / 170 + ph + t * 0.8)).toFixed(1)}`;
      return <path key={i} d={d} fill="none" stroke={C.mint} strokeWidth={4} strokeLinecap="round" strokeDasharray="70 46" strokeDashoffset={-t * speed - i * 40} opacity={op} />;
    })}
  </g>
);

// ======================= HOOK =======================
const Tub: React.FC<{ x: number; y: number; s: number; fill: number; id: string }> = ({ x, y, s, fill, id }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <clipPath id={id}><path d="M-34 -6 L34 -6 Q 34 22 14 24 L-14 24 Q -34 22 -34 -6 Z" /></clipPath>
    <path d="M-34 -6 L34 -6 Q 34 22 14 24 L-14 24 Q -34 22 -34 -6 Z" fill="#E8F3F1" />
    <rect x={-40} y={24 - 30 * fill} width={80} height={40} fill={C.mint} clipPath={`url(#${id})`} />
    <rect x={-39} y={-11} width={78} height={8} rx={4} fill="#fff" />
    <path d="M-20 24 L-24 32 M20 24 L24 32" stroke="#fff" strokeWidth={4} strokeLinecap="round" />
    <path d="M26 -11 L26 -26 Q 26 -32 20 -32 L14 -32" fill="none" stroke="#fff" strokeWidth={4} strokeLinecap="round" />
  </g>
);
export const Hook: React.FC<SP> = ({ t }) => {
  const n = 'hook';
  const c0 = at(n, 0) + 0.7, c1 = at(n, 1);
  const cnt = Math.round(11000 * R(t, c0, 1.0, 'out') / 10) * 10;
  const up = spr(t, c1 - 0.15, 9, 0.75);
  const ny = lerp(800, 430, up), ns = lerp(1, 0.62, up);
  return (
    <AbsoluteFill style={{ background: darkBg }}>
      <Svg><Streams t={t} /></Svg>
      <div style={{ position: 'absolute', left: 0, width: W, top: ny - 200, textAlign: 'center', transform: `scale(${ns})`, transformOrigin: '50% 60%' }}>
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 230, color: C.white, letterSpacing: -6, lineHeight: 1, opacity: clamp((t - c0 + 0.2) / 0.2),
          transform: `scale(${lerp(0.7, 1, spr(t, c0 - 0.2, 10, 0.55))})` }}>{cnt.toLocaleString('en-US')}</div>
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 40, color: C.mint, letterSpacing: 8, marginTop: 18, opacity: R(t, c0 + 0.6, 0.4) }}>LITERS OF AIR · EVERY DAY</div>
      </div>
      <Svg>
        {Array.from({ length: 70 }, (_, i) => {
          const col = i % 10, row = Math.floor(i / 10);
          const t0 = c1 + 0.1 + (row * 10 + col) * 0.018;
          const s = spr(t, t0, 14, 0.5);
          if (s <= 0) return null;
          return <Tub key={i} id={`tub${i}`} x={135 + col * 90} y={690 + row * 82} s={0.95 * clamp(s, 0, 1.3)} fill={R(t, t0 + 0.2, 0.8)} />;
        })}
      </Svg>
      <Pop t={t} t0={c1 + 0.9} y={1330} size={70} color={C.yellow}>≈ 70 bathtubs</Pop>
    </AbsoluteFill>
  );
};

// ======================= AIR =======================
const AIR: { kind: Kind; word: string; x: number; y: number; label: string }[] = [
  { kind: 'dust', word: 'Dust', x: 390, y: 700, label: 'Dust' },
  { kind: 'pollen', word: 'Pollen', x: 700, y: 650, label: 'Pollen' },
  { kind: 'smoke', word: 'Smoke', x: 420, y: 985, label: 'Smoke' },
  { kind: 'city', word: 'city', x: 705, y: 1000, label: 'City grime' },
];
export const Air: React.FC<SP> = ({ t }) => {
  const n = 'air';
  const lens = spr(t, 0.05, 8, 0.7);
  return (
    <AbsoluteFill style={{ background: darkBg }}>
      <Svg>
        <Streams t={t} op={0.12} />
        <g transform={`translate(540 840) scale(${lerp(0.2, 1, clamp(lens, 0, 1.2))}) translate(-540 -840)`}>
          <clipPath id="lens"><circle cx={540} cy={840} r={400} /></clipPath>
          <circle cx={540} cy={840} r={400} fill="#0E2E38" />
          <g clipPath="url(#lens)">
            <Streams t={t * 0.5} n={6} y0={500} y1={1180} op={0.18} speed={120} />
            {Array.from({ length: 26 }, (_, i) => { const r = rng(i + 3); return <circle key={i} cx={150 + r() * 800 + nz('ax', t * 0.2, i) * 30} cy={460 + r() * 760 + nz('ay', t * 0.2, i) * 30} r={2 + r() * 4} fill={C.mint} opacity={0.35} />; })}
            {AIR.map((a, i) => {
              const t0 = wt(n, a.word) - 0.05;
              const s = spr(t, t0, 10, 0.5);
              if (s <= 0) return null;
              return <Critter key={a.kind} kind={a.kind} x={a.x + nz('cx', t * 0.4, i) * 18} y={a.y + nz('cy', t * 0.4, i) * 18} s={1.25 * clamp(s, 0, 1.3)} t={t} seed={i} rot={nz('cr', t * 0.3, i) * 10} />;
            })}
          </g>
          <circle cx={540} cy={840} r={400} fill="none" stroke="#EAF6F3" strokeWidth={22} />
          <path d="M822 1122 L 960 1260" stroke="#EAF6F3" strokeWidth={46} strokeLinecap="round" />
        </g>
      </Svg>
      {AIR.map((a) => <Tag key={a.kind} t={t} t0={wt(n, a.word) + 0.1} x={a.x} y={a.y + 105} bg="rgba(255,255,255,0.92)" color={C.deep} size={24}>{a.label}</Tag>)}
      <Tag t={t} t0={0.5} x={850} y={470} bg={C.yellow} color={C.deep}>×1000</Tag>
      <Pop t={t} t0={at(n, 0) - 0.05} y={330} size={78} out={at(n, 1) - 0.1}>Not just air.</Pop>
    </AbsoluteFill>
  );
};

// ======================= THROAT DIAGRAM (defense + problem) =======================
type Stuck = { kind: Kind; x: number; land: number; seed: number };
const Throat: React.FC<{ t: number; mucusH: number; mucusDry: number; amp: number; freq: number; conveyor: number; stuck: Stuck[]; tStart?: number; sad?: boolean }> =
  ({ t, mucusH, mucusDry, amp, freq, conveyor, stuck, sad }) => {
    const base = 1080, L = 120, top = base - L - 10;
    const mTop = top - mucusH;
    let wave = `M-40 ${top + 10}`;
    for (let x = -40; x <= W + 40; x += 20) wave += ` L${x} ${(mTop + 8 * Math.sin(x / 90 + t * 1.2 + conveyor / 90)).toFixed(1)}`;
    wave += ` L${W + 40} ${top + 10} Z`;
    const mucusCol = `rgb(${lerp(158, 196, mucusDry)},${lerp(219, 200, mucusDry)},${lerp(207, 176, mucusDry)})`;
    return (
      <g>
        {/* cells */}
        {Array.from({ length: 8 }, (_, i) => (
          <g key={i} transform={`translate(${-40 + i * 150} ${base})`}>
            <rect x={4} y={0} width={142} height={260} rx={34} fill={C.coral} />
            <rect x={18} y={14} width={114} height={232} rx={26} fill="#F5AE9C" />
            <ellipse cx={75} cy={150 + Math.sin(t * 1.5 + i) * 4} rx={30} ry={26} fill={C.coralD} />
            <circle cx={66} cy={142} r={8} fill="#fff" opacity={0.25} />
          </g>
        ))}
        {/* cilia: a travelling (metachronal) wave */}
        {Array.from({ length: 64 }, (_, i) => {
          const x = 6 + i * 16.8;
          const th = (amp * Math.sin(t * freq * Math.PI * 2 - x / 60) + 8 * amp / 30) * Math.PI / 180;
          const tx = x + L * Math.sin(th), ty = base - L * Math.cos(th);
          return <path key={i} d={`M${x} ${base} Q ${x + L * 0.25 * Math.sin(th * 0.4)} ${base - L * 0.55} ${tx.toFixed(1)} ${ty.toFixed(1)}`} fill="none" stroke={C.blush} strokeWidth={7} strokeLinecap="round" />;
        })}
        {/* mucus blanket */}
        {mucusH > 1 && (
          <g>
            <path d={wave} fill={mucusCol} opacity={0.82} />
            <path d={wave.replace(/ L[-\d.]+ [\d.]+ Z$/, '')} fill="none" stroke="#fff" strokeWidth={5} opacity={0.4} transform="translate(0 10)" />
            {Array.from({ length: 10 }, (_, i) => <circle key={i} cx={((i * 137 + conveyor) % (W + 80)) - 40} cy={mTop + mucusH * 0.5 + Math.sin(i) * mucusH * 0.2} r={5 + (i % 3) * 3} fill="#fff" opacity={0.35} />)}
          </g>
        )}
        {stuck.map((p, i) => {
          const fall = clamp((t - p.land + 0.5) / 0.5);
          if (fall <= 0) return null;
          const landed = t >= p.land;
          const y = landed ? mTop + Math.min(mucusH * 0.35, 30) : lerp(300, mTop, fall * fall);
          const sq = landed ? Math.max(0, 1 - (t - p.land) * 4) * Math.sin((t - p.land) * 20) * 0.5 : 0;
          const x = landed ? p.x + conveyor : p.x;
          return <Critter key={i} kind={p.kind} x={((x % (W + 300)) + W + 300) % (W + 300) - 150} y={y} s={0.62} t={t} seed={p.seed} squash={sq} mood={sad ? 'sad' : landed ? 'grumpy' : 'happy'} />;
        })}
      </g>
    );
  };
const STUCK = (t0: number, n: number, seed: number): Stuck[] => {
  const r = rng(seed), kinds: Kind[] = ['dust', 'pollen', 'smoke', 'city'];
  return Array.from({ length: n }, (_, i) => ({ kind: kinds[i % 4], x: 90 + r() * 900, land: t0 + i * 0.3 + r() * 0.1, seed: i }));
};

export const Defense: React.FC<SP> = ({ t }) => {
  const n = 'defense';
  const l1 = at(n, 1), l2 = at(n, 2);
  const dive = spr(t, -0.1, 6, 0.85);
  const mucus = 110 * clamp(spr(t, l1 - 0.1, 7, 0.7), 0, 1.15);
  const sweep = R(t, l2 + 0.6, 1.0, 'in');
  const conv = Math.max(0, t - (l2 + 0.6)) * 260 * sweep;
  const amp = lerp(10, 30, R(t, l2 - 0.2, 0.6));
  return (
    <AbsoluteFill style={{ background: darkBg }}>
      <Svg>
        <g transform={`translate(540 960) scale(${lerp(1.8, 1, clamp(dive, 0, 1.05))}) translate(-540 -960)`}>
          <Throat t={t} mucusH={mucus} mucusDry={0} amp={amp} freq={lerp(0.8, 2.2, R(t, l2, 0.5))} conveyor={conv} stuck={STUCK(l1 + 0.5, 7, 3)} />
        </g>
        {sweep > 0 && Array.from({ length: 5 }, (_, i) => {
          const x = ((t * 500 + i * 230) % 1300) - 100;
          return <path key={i} d={`M${x} 760 l60 0 l-16 -12 M${x + 60} 760 l-16 12`} stroke={C.yellow} strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.7 * sweep} />;
        })}
      </Svg>
      <Tag t={t} t0={0.15} x={CX} y={300} bg={C.mint} color={C.deep}>Inside your throat</Tag>
      <Pop t={t} t0={at(n, 0) + 0.9} y={500} size={72} out={l1 - 0.2}>Cleaning crew</Pop>
      <Callout t={t} t0={wt(n, 'mucus') - 0.1} x={330} y={880} lx={200} ly={650} title="Mucus" sub="a sticky trap" out={l2 - 0.15} />
      <Callout t={t} t0={wt(n, 'cilia') - 0.1} x={560} y={1000} lx={200} ly={650} title="Cilia" sub="beat up to 15× a second" />
    </AbsoluteFill>
  );
};

// ======================= PROBLEM =======================
const Gauge: React.FC<{ t: number; v: number; x: number; y: number }> = ({ v, x, y }) => {
  const a = Math.PI * (1 - v / 100);
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M-150 0 A150 150 0 0 1 150 0" fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth={26} strokeLinecap="round" />
      <path d="M-150 0 A150 150 0 0 1 150 0" fill="none" stroke={v < 35 ? C.coral : C.mint} strokeWidth={26} strokeLinecap="round" pathLength={1} strokeDasharray={`${v / 100} 1`} />
      <line x1={0} y1={0} x2={Math.cos(a) * 120} y2={-Math.sin(a) * 120} stroke="#fff" strokeWidth={8} strokeLinecap="round" />
      <circle r={14} fill="#fff" />
      <text x={0} y={70} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={58} fill="#fff">{Math.round(v)}%</text>
      <text x={0} y={112} textAnchor="middle" fontFamily={SANS} fontWeight={700} fontSize={24} letterSpacing={5} fill={C.mint}>HUMIDITY</text>
    </g>
  );
};
export const Problem: React.FC<SP> = ({ t }) => {
  const n = 'problem';
  const dry = R(t, wt(n, 'dry') - 0.1, 2.2, 'io');
  const hum = lerp(55, 18, dry);
  return (
    <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 42%, ${dry > 0.5 ? '#4A4A3E' : '#1E5563'} 0%, #123642 60%, #0C2730 100%)` }}>
      <AbsoluteFill style={{ background: 'radial-gradient(circle at 50% 40%, #5A4A38, #2B2A26)', opacity: dry * 0.55 }} />
      <Svg>
        <Throat t={t} mucusH={lerp(110, 26, dry)} mucusDry={dry} amp={lerp(30, 10, dry)} freq={lerp(2.2, 0.5, dry)} conveyor={0}
          stuck={[...STUCK(-1, 5, 3), ...STUCK(wt(n, 'flights'), 8, 9)]} sad={dry > 0.6} />
        <Gauge t={t} v={hum} x={CX} y={560} />
      </Svg>
      {[['Dry air', 'dry', 210], ['Long flights', 'flights', 540], ['Long days', 'days', 870]].map(([label, w, x]) => (
        <Tag key={label as string} t={t} t0={wt(n, w as string) - 0.05} x={x as number} y={320} bg={C.coral} color="#fff" size={26}>{label}</Tag>
      ))}
      <Tag t={t} t0={wt(n, 'down') - 0.05} x={CX} y={1300} bg="#fff" color={C.coralD} size={30}>Crew slows down</Tag>
    </AbsoluteFill>
  );
};

// ======================= JAPAN + STUDY =======================
export const Japan: React.FC<SP> = ({ t }) => {
  const n = 'japan';
  const l1 = at(n, 1);
  const away = R(t, l1 - 0.3, 0.5, 'io');
  const door = R(t, 0.6, 0.8, 'io');
  const bar = (v: number, t0: number) => v * clamp(spr(t, t0, 6, 0.8), 0, 1.05);
  const s0 = wt(n, 'study') + 0.1;
  return (
    <AbsoluteFill style={{ background: C.cream }}>
      <div style={{ position: 'absolute', inset: 0, opacity: 1 - away, transform: `translateY(${-away * 120}px)` }}>
        <div style={{ position: 'absolute', top: 330, width: W, textAlign: 'center', fontFamily: JP, fontSize: 250, color: C.ink, opacity: R(t, 0.1, 0.4),
          transform: `scale(${lerp(0.8, 1, spr(t, 0.05, 9, 0.6))})` }}>うがい</div>
        <Tag t={t} t0={wt(n, 'ugai') - 0.1} x={CX} y={680} bg={C.sageD} color="#fff" size={34}>ugai · 嗽</Tag>
        <Svg>
          <g transform="translate(540 1010)">
            <path d="M-170 40 L0 -110 L170 40" fill="none" stroke={C.sageD} strokeWidth={14} strokeLinejoin="round" strokeLinecap="round" />
            <rect x={-130} y={30} width={260} height={210} rx={8} fill="none" stroke={C.sageD} strokeWidth={14} />
            <rect x={-48} y={98} width={96} height={142} fill="#F7D9A8" />
            <rect x={-48} y={98} width={96} height={142} fill={C.sage} transform={`translate(-48 0) scale(${1 - door * 0.8} 1) translate(48 0)`} />
            <g transform={`translate(${lerp(-300, -70, R(t, 0.9, 1.1, 'out'))} 150)`}>
              <circle cx={0} cy={-62} r={22} fill={C.coralD} />
              <rect x={-24} y={-36} width={48} height={70} rx={22} fill={C.coral} />
              <rect x={-18} y={30} width={14} height={60} rx={7} fill={C.water} transform={`rotate(${Math.sin(t * 9) * 14 * (1 - R(t, 1.6, 0.4))} -11 30)`} />
              <rect x={4} y={30} width={14} height={60} rx={7} fill={C.water} transform={`rotate(${-Math.sin(t * 9) * 14 * (1 - R(t, 1.6, 0.4))} 11 30)`} />
            </g>
            <path d={`M90 ${140 - 60 * Math.abs(Math.sin(t * 4))} c 10 14 12 22 0 30 c -12 -8 -10 -16 0 -30 z`} fill={C.mintD} opacity={R(t, 1.6, 0.3)} />
          </g>
        </Svg>
      </div>
      <div style={{ position: 'absolute', inset: 0, opacity: R(t, l1 - 0.2, 0.4) }}>
        <Pop t={t} t0={l1 - 0.1} y={330} size={46} color={C.sageD} weight={800} ls={4}>ONE STUDY · 387 ADULTS</Pop>
        <Svg>
          {[{ x: 330, v: 1, col: '#B9B4AA', label: 'No gargling', t0: s0 }, { x: 750, v: 0.64, col: C.mintD, label: 'Gargled water', t0: s0 + 0.35 }].map((b) => {
            const h = 560 * bar(b.v, b.t0);
            return (
              <g key={b.x}>
                <rect x={b.x - 110} y={1180 - h} width={220} height={h} rx={22} fill={b.col} />
                <text x={b.x} y={1240} textAnchor="middle" fontFamily={SANS} fontWeight={700} fontSize={36} fill={C.ink} opacity={R(t, b.t0, 0.3)}>{b.label}</text>
                <text x={b.x} y={1180 - h + 64} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={50} fill="#fff" opacity={R(t, b.t0 + 0.4, 0.3)}>{Math.round(100 * b.v * clamp(R(t, b.t0, 1.0, 'out')))}</text>
              </g>
            );
          })}
          <line x1={140} y1={1180} x2={940} y2={1180} stroke={C.ink} strokeWidth={4} opacity={R(t, s0, 0.3)} />
        </Svg>
        {(() => {
          const s = spr(t, wt(n, 'third') - 0.05, 10, 0.45);
          if (s <= 0) return null;
          return (
            <div style={{ position: 'absolute', left: 750 - 120, top: 470, width: 240, height: 240, borderRadius: 120, background: C.coral, color: '#fff',
              display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', transform: `scale(${s}) rotate(${(1 - s) * -20}deg)`, fontFamily: SANS, boxShadow: '0 16px 40px rgba(217,116,95,0.35)' }}>
              <div style={{ fontWeight: 800, fontSize: 82, letterSpacing: -2 }}>−36%</div>
              <div style={{ fontWeight: 700, fontSize: 24, letterSpacing: 2 }}>COLDS*</div>
            </div>
          );
        })()}
        <div style={{ position: 'absolute', top: 1290, width: W, textAlign: 'center', fontFamily: SANS, fontWeight: 500, fontSize: 24, color: '#6b6660', opacity: R(t, s0 + 0.5, 0.4) }}>
          *upper respiratory infections · plain water, 3×/day · Satomura et al., Am J Prev Med 2005
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ======================= PRODUCT =======================
const INGR = [
  { w: 'salt', img: 'ing_salt.jpg', label: 'Sea salt', sub: 'rinse', x: 220 },
  { w: 'tea', img: 'ing_tea.jpg', label: 'Green tea', sub: 'refresh', x: 540 },
  { w: 'mint', img: 'ing_mint.jpg', label: 'Mint', sub: 'refresh', x: 860 },
];
const Molecule: React.FC<{ t: number; t0: number; tw: number }> = ({ t, t0, tw }) => {
  const s = spr(t, t0, 8, 0.6);
  if (s <= 0) return null;
  const ring = Array.from({ length: 6 }, (_, i) => { const a = (i / 6) * Math.PI * 2 - Math.PI / 2; return [Math.cos(a) * 120, Math.sin(a) * 120]; });
  const N = [1, 4];
  return (
    <g transform={`translate(540 760) scale(${clamp(s, 0, 1.2)}) rotate(${t * 6})`}>
      {ring.map(([x, y], i) => { const [x2, y2] = ring[(i + 1) % 6]; return <line key={i} x1={x} y1={y} x2={x2} y2={y2} stroke="#fff" strokeWidth={12} strokeLinecap="round" />; })}
      <line x1={ring[0][0]} y1={ring[0][1]} x2={0} y2={-230} stroke="#fff" strokeWidth={12} strokeLinecap="round" />
      <line x1={ring[3][0]} y1={ring[3][1]} x2={0} y2={230} stroke="#fff" strokeWidth={12} strokeLinecap="round" />
      <line x1={ring[2][0]} y1={ring[2][1]} x2={200} y2={150} stroke="#fff" strokeWidth={12} strokeLinecap="round" />
      {ring.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={34} fill={N.includes(i) ? '#7FB2E5' : C.char} stroke="#fff" strokeWidth={5} />)}
      <circle cx={0} cy={-230} r={28} fill={C.char} stroke="#fff" strokeWidth={5} />
      <circle cx={0} cy={230} r={30} fill={C.coral} stroke="#fff" strokeWidth={5} />
      <circle cx={200} cy={150} r={30} fill={C.coral} stroke="#fff" strokeWidth={5} />
      {/* water molecules docking around it */}
      {Array.from({ length: 10 }, (_, i) => {
        const a = (i / 10) * Math.PI * 2 + 0.3, k = clamp(spr(t, tw + i * 0.06, 9, 0.7), 0, 1.1);
        const r = lerp(620, 330, k);
        const x = Math.cos(a) * r, y = Math.sin(a) * r;
        return (
          <g key={i} transform={`translate(${x} ${y}) rotate(${(a * 180) / Math.PI + 90 - t * 6})`} opacity={clamp(k * 2)}>
            <circle r={30} fill="#4FA3D9" /><circle cx={-24} cy={-22} r={15} fill="#fff" /><circle cx={24} cy={-22} r={15} fill="#fff" />
          </g>
        );
      })}
    </g>
  );
};
export const Product: React.FC<SP> = ({ t }) => {
  const n = 'product';
  const l2 = at(n, 2);
  const card = spr(t, 0.1, 8, 0.75);
  const away = R(t, l2 - 0.2, 0.5, 'io');
  return (
    <AbsoluteFill style={{ background: `linear-gradient(${C.cream}, #E6EDE5)` }}>
      <div style={{ position: 'absolute', inset: 0, opacity: 1 - away, transform: `translateY(${-away * 80}px) scale(${1 - away * 0.08})` }}>
        <div style={{ position: 'absolute', left: 140, top: 330, width: 800, height: 640, borderRadius: 44, overflow: 'hidden', boxShadow: '0 30px 70px rgba(40,60,50,0.22)',
          transform: `scale(${clamp(card, 0, 1.1)}) rotate(${(1 - clamp(card)) * -6}deg)` }}>
          <Img src={staticFile('img/01_hero_bottle_stone_countertop.jpg')} style={{ width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${1.15 - t * 0.012})`, transformOrigin: '50% 60%' }} />
        </div>
        <Tag t={t} t0={wt(n, 'ritual') - 0.1} x={CX} y={270} bg={C.sageD} color="#fff" size={28}>Daily ritual</Tag>
        {INGR.map((g) => {
          const s = spr(t, wt(n, g.w) - 0.08, 11, 0.5);
          if (s <= 0) return null;
          return (
            <div key={g.w} style={{ position: 'absolute', left: g.x - 100, top: 1000, width: 200, textAlign: 'center', transform: `scale(${clamp(s, 0, 1.2)})` }}>
              <div style={{ width: 170, height: 170, margin: '0 auto', borderRadius: 85, overflow: 'hidden', border: '7px solid #fff', boxShadow: '0 12px 30px rgba(40,60,50,0.2)' }}>
                <Img src={staticFile('img/' + g.img)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              </div>
              <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 34, color: C.ink, marginTop: 14 }}>{g.label}</div>
              <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 26, color: C.sageD, letterSpacing: 2, textTransform: 'uppercase' }}>{g.sub}</div>
            </div>
          );
        })}
      </div>
      <AbsoluteFill style={{ background: darkBg, opacity: R(t, l2 - 0.2, 0.45), clipPath: `circle(${R(t, l2 - 0.25, 0.6, 'io') * 1400}px at 540px 760px)` }}>
        <Svg><Molecule t={t} t0={wt(n, 'ectoin') - 0.1} tw={wt(n, 'water') - 0.6} /></Svg>
        <Tag t={t} t0={wt(n, 'ectoin')} x={CX} y={330} bg={C.mint} color={C.deep} size={34}>Ectoin</Tag>
        <Pop t={t} t0={wt(n, 'microbes') - 0.05} y={1260} size={40} weight={700} color={C.mint}>first found in salt-loving bacteria (1985)</Pop>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ======================= RITUAL =======================
export const Ritual: React.FC<SP> = ({ t }) => {
  const n = 'ritual';
  const tp = wt(n, 'Pour'), tg = wt(n, 'Gargle'), tb = wt(n, 'Breathe');
  const step = t < tg - 0.1 ? 0 : t < tb - 0.1 ? 1 : 2;
  const timer = R(t, tg, tb - tg - 0.1, 'lin');
  const breath = R(t, tb - 0.1, 1.4, 'out');
  return (
    <AbsoluteFill style={{ background: 'linear-gradient(#E4ECE2, #D3DFD2)' }}>
      <div style={{ position: 'absolute', top: 260, width: W, display: 'flex', justifyContent: 'center', gap: 22 }}>
        {['1 Pour', '2 Gargle', '3 Breathe'].map((s, i) => (
          <div key={s} style={{ fontFamily: SANS, fontWeight: 800, fontSize: 30, letterSpacing: 2, padding: '12px 26px', borderRadius: 40, textTransform: 'uppercase',
            background: i === step ? C.forest : 'rgba(255,255,255,0.6)', color: i === step ? '#fff' : C.sageD, transform: `scale(${i === step ? 1.06 : 1})` }}>{s}</div>
        ))}
      </div>
      <Svg>
        <g opacity={1 - R(t, tb - 0.2, 0.3)}>
          <g transform={`translate(300 1180) rotate(${-38 * R(t, tp - 0.1, 0.4, 'out') * (1 - R(t, tg - 0.3, 0.3))} 0 -200)`}><Bottle x={0} y={0} s={1.0} /></g>
          <Cup x={720} y={1180} s={1.2} level={0.55 * R(t, tp + 0.1, 0.7)} />
          <path d={`M390 ${720} C 560 690 690 820 720 ${1180 - 200}`} fill="none" stroke="#A9C6CC" strokeWidth={12} strokeLinecap="round" pathLength={1} strokeDasharray={1}
            strokeDashoffset={1 - R(t, tp, 0.3, 'out')} opacity={clamp((t - tp) / 0.1) * (1 - R(t, tg - 0.4, 0.2))} />
          {step === 1 && (
            <g>
              <circle cx={720} cy={1040} r={230} fill="none" stroke="rgba(94,125,103,0.2)" strokeWidth={14} />
              <circle cx={720} cy={1040} r={230} fill="none" stroke={C.sageD} strokeWidth={14} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - timer} transform="rotate(-90 720 1040)" />
              <text x={720} y={790} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={90} fill={C.forest}>{Math.max(0, Math.round(20 * (1 - timer)))}s</text>
              {Array.from({ length: 14 }, (_, i) => { const ph = (t * 1.8 + i / 14) % 1; return <circle key={i} cx={720 + Math.sin(i * 2.1 + ph * 6) * 50} cy={1100 - ph * 220} r={5 + (i % 4) * 3} fill="none" stroke="#7FA2AC" strokeWidth={3} opacity={1 - ph} />; })}
            </g>
          )}
        </g>
        {step === 2 && (
          <g>
            <circle cx={540} cy={960} r={140 + breath * 330} fill="none" stroke={C.sageD} strokeWidth={10} opacity={1 - breath * 0.7} />
            <circle cx={540} cy={960} r={80 + breath * 200} fill="#fff" opacity={0.5 * (1 - breath * 0.5)} />
            <Enso x={540} y={960} size={240} draw={R(t, tb, 0.8, 'out')} level={lerp(300, 50, R(t, tb + 0.2, 1.0, 'out'))} ph={t} />
          </g>
        )}
      </Svg>
    </AbsoluteFill>
  );
};

// ======================= CTA =======================
export const Cta: React.FC<SP> = ({ t }) => {
  const n = 'cta';
  const btn = spr(t, at(n, 1) - 0.15, 9, 0.55);
  return (
    <AbsoluteFill style={{ background: 'radial-gradient(circle at 50% 40%, #F5F1EA, #E6DFD3)' }}>
      <Svg>
        <Enso x={CX} y={600} size={320} draw={R(t, 0, 1.0, 'io')} level={lerp(300, 50, spr(t, 0.4, 4, 0.55))} ph={Math.sin(t) * 0.4} />
        <g opacity={R(t, 0.3, 0.6, 'out')}><Wordmark x={CX} y={890} size={110} track={lerp(0.7, 0.3, R(t, 0.3, 1.4, 'out'))} /></g>
      </Svg>
      <Pop t={t} t0={at(n, 0) + 0.5} y={1060} size={68} font={SERIF} weight={400} italic color={C.sageD}>A shower for your throat.</Pop>
      <div style={{ position: 'absolute', left: CX - 310, top: 1160, width: 620, height: 120, borderRadius: 60, background: C.forest, display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontFamily: SANS, fontWeight: 700, fontSize: 44, color: '#F1EEE7', opacity: clamp(btn * 3), transform: `scale(${lerp(0.8, 1, btn)})`, boxShadow: '0 18px 40px rgba(31,45,36,0.25)' }}>Join the waitlist</div>
      <div style={{ position: 'absolute', top: 1330, width: W, textAlign: 'center', fontFamily: SANS, fontWeight: 600, fontSize: 26, letterSpacing: 6, color: '#6b6660', opacity: R(t, at(n, 1) + 0.4, 0.4) }}>
        SHI-BOO-EE · DAILY THROAT RINSE
      </div>
    </AbsoluteFill>
  );
};

export const SCI_SCENES: Record<string, React.FC<SP>> = { hook: Hook, air: Air, defense: Defense, problem: Problem, japan: Japan, product: Product, ritual: Ritual, cta: Cta };
export const DARK: Record<string, boolean> = { hook: true, air: true, defense: true, problem: true, japan: false, product: false, ritual: false, cta: false };
export { TIM };
