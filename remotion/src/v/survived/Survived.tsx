import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import tim from './data/timings.json';
import words from './data/words.json';
import meta from './data/meta.json';
import { makeTL, loadFontList, Composer, Svg, TR, SceneP, clamp, lerp, R, spr, nz, W, H, CX, E } from '../core';
import { Enso } from '../../elements';

export const tl = makeTL(tim, words, meta.endHold);
const { wt } = tl;
loadFontList('survived', [['Anton', 'anton-latin-400-normal.woff2'], ['Space Mono', 'space-mono-latin-400-normal.woff2'], ['Space Mono', 'space-mono-latin-700-normal.woff2', '700'],
  ['Cormorant Garamond', 'cormorant-garamond-latin-300-normal.woff2', '300'], ['Inter', 'inter-latin-800-normal.woff2', '800']]);

const K = { ink: '#1F2D24', cream: '#F1EEE7', paper: '#FBFAF6', coral: '#F09A85', coralD: '#D9745F', sage: '#8FA593', sky: '#A9C6CC', yellow: '#FFD45E', plum: '#3B2A33' };
const ANTON = "'Anton', sans-serif", MONO = "'Space Mono', monospace";

/** a line of display type that rises out of a mask on its word, with a little overshoot */
const Rise: React.FC<{ t: number; t0: number; y: number; size: number; color: string; children: React.ReactNode; stroke?: boolean; x?: number; jitter?: number; ls?: number }> =
  ({ t, t0, y, size, color, children, stroke, x = CX, jitter = 0, ls = 0 }) => {
    const s = spr(t, t0, 14, 0.62);
    if (t < t0 - 0.01) return null;
    const jx = jitter ? nz('j', t * 18, y) * jitter : 0, jy = jitter ? nz('k', t * 18, y) * jitter : 0;
    return (
      <div style={{ position: 'absolute', left: x - 540, width: W, top: y - size * 0.95, height: size * 1.12, overflow: 'hidden', textAlign: 'center' }}>
        <div style={{ fontFamily: ANTON, fontSize: size, lineHeight: `${size * 1.1}px`, color: stroke ? 'transparent' : color, WebkitTextStroke: stroke ? `4px ${color}` : undefined, letterSpacing: ls, whiteSpace: 'nowrap',
          transform: `translate(${jx}px, ${(1 - s) * size * 1.1 + jy}px)`, textTransform: 'uppercase' }}>{children}</div>
      </div>
    );
  };

const Hud: React.FC<{ time: string; idx?: number; color: string; t: number }> = ({ time, idx, color, t }) => (
  <div style={{ position: 'absolute', top: 236, left: 80, right: 80, display: 'flex', justifyContent: 'space-between', fontFamily: MONO, fontWeight: 700, fontSize: 32, color, opacity: R(t, 0, 0.2) }}>
    <span><span style={{ display: 'inline-block', width: 16, height: 16, borderRadius: 8, background: color, marginRight: 14, opacity: Math.sin(t * 8) > 0 ? 1 : 0.3 }} />{time}</span>
    {idx !== undefined && <span>{String(idx).padStart(2, '0')}/06</span>}
  </div>
);

const Open: React.FC<SceneP> = ({ t }) => (
  <AbsoluteFill style={{ background: K.ink }}>
    <Hud time="06:47" color={K.cream} t={t} />
    <Rise t={t} t0={wt('open', 'Things') - 0.04} y={700} size={190} color={K.cream}>Things</Rise>
    <Rise t={t} t0={wt('open', 'your') - 0.04} y={900} size={190} color={K.cream}>your throat</Rise>
    <Rise t={t} t0={wt('open', 'survived') - 0.04} y={1140} size={250} color={K.coral}>survived</Rise>
    <Rise t={t} t0={wt('open', 'today') - 0.04} y={1340} size={190} color={K.cream} stroke>today</Rise>
  </AbsoluteFill>
);

const CupIcon: React.FC<{ x: number; y: number; s: number; t: number; k: number }> = ({ x, y, s, t, k }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[-22, 0, 22].map((dx, i) => <path key={i} d={`M${dx} -190 q 14 -20 0 -40 q -14 -20 0 -40`} fill="none" stroke={K.cream} strokeWidth={8} strokeLinecap="round"
      opacity={0.7} transform={`translate(${Math.sin(t * 4 + i + k) * 6} ${-((t * 40 + i * 20) % 30)})`} />)}
    <path d="M-80 -120 L80 -120 L62 110 Q60 130 40 130 L-40 130 Q-60 130 -62 110 Z" fill={K.cream} />
    <rect x={-92} y={-150} width={184} height={36} rx={14} fill={K.ink} />
    <path d="M-74 -40 L74 -40 L68 40 L-68 40 Z" fill={K.ink} />
    <text x={0} y={14} textAnchor="middle" fontFamily={ANTON} fontSize={44} fill={K.coral}>{k + 1}</text>
  </g>
);
const Coffee: React.FC<SceneP> = ({ t }) => (
  <AbsoluteFill style={{ background: K.coral }}>
    <Hud time="07:30" idx={1} color={K.ink} t={t} />
    <Svg>{[0, 1, 2].map((k) => { const s = spr(t, 0.05 + k * 0.22, 12, 0.5); return s > 0 ? <CupIcon key={k} x={250 + k * 290} y={lerp(380, 760, clamp(s, 0, 1.2))} s={1.05} t={t} k={k} /> : null; })}</Svg>
    <Rise t={t} t0={wt('coffee', '3') - 0.05} y={1170} size={300} color={K.cream}>3</Rise>
    <Rise t={t} t0={wt('coffee', 'coffees') - 0.05} y={1390} size={230} color={K.ink}>coffees</Rise>
  </AbsoluteFill>
);

const Snow: React.FC<{ x: number; y: number; r: number; rot: number; c: string }> = ({ x, y, r, rot, c }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`} stroke={c} strokeWidth={r * 0.12} strokeLinecap="round">
    {[0, 60, 120].map((a) => <g key={a} transform={`rotate(${a})`}><line x1={0} y1={-r} x2={0} y2={r} />
      {[-1, 1].map((sg) => <g key={sg}><line x1={0} y1={sg * r * 0.6} x2={r * 0.25} y2={sg * r * 0.85} /><line x1={0} y1={sg * r * 0.6} x2={-r * 0.25} y2={sg * r * 0.85} /></g>)}</g>)}
  </g>
);
const Ac: React.FC<SceneP> = ({ t }) => {
  const shiver = 3 + 5 * R(t, 0.8, 0.6);
  return (
    <AbsoluteFill style={{ background: K.sky }}>
      <Hud time="09:00" idx={2} color={K.ink} t={t} />
      <Svg>
        {Array.from({ length: 9 }, (_, i) => { const y = 380 + i * 120, x = ((t * 1400 + i * 330) % 1700) - 400; return <line key={i} x1={x} y1={y} x2={x + 260} y2={y} stroke="#fff" strokeWidth={10} strokeLinecap="round" opacity={0.6} />; })}
        <g transform={`translate(0 ${(1 - clamp(spr(t, 0.05, 10, 0.6), 0, 1.1)) * -500})`}><Snow x={CX} y={560} r={150} rot={t * 60} c={K.ink} /></g>
      </Svg>
      <Rise t={t} t0={wt('ac', '8') - 0.05} y={1080} size={300} color={K.ink} jitter={shiver}>8 hrs</Rise>
      <Rise t={t} t0={wt('ac', 'office') - 0.05} y={1240} size={120} color="#fff" jitter={shiver * 0.6}>office air con</Rise>
    </AbsoluteFill>
  );
};

const Meeting: React.FC<SceneP> = ({ t }) => {
  const g = R(t, 0.3, 1.3, 'out');
  return (
    <AbsoluteFill style={{ background: K.yellow }}>
      <Hud time="14:00" idx={3} color={K.ink} t={t} />
      <Svg>
        {Array.from({ length: 24 }, (_, i) => { const h = 30 + 160 * Math.abs(nz('w', t * 6, i * 0.7)) * (0.4 + 0.6 * g); return <rect key={i} x={120 + i * 36} y={560 - h / 2} width={20} height={h} rx={10} fill={K.ink} />; })}
      </Svg>
      <div style={{ position: 'absolute', top: 760, left: 120, width: 840, fontFamily: MONO, fontWeight: 700, fontSize: 30, color: K.ink, letterSpacing: 2 }}>TALK TIME</div>
      <div style={{ position: 'absolute', top: 810, left: 120, width: 840, height: 90, borderRadius: 16, background: 'rgba(31,45,36,0.12)', overflow: 'hidden', display: 'flex' }}>
        <div style={{ width: `${87 * g}%`, background: K.ink, color: K.yellow, fontFamily: MONO, fontWeight: 700, fontSize: 32, display: 'flex', alignItems: 'center', paddingLeft: 24, whiteSpace: 'nowrap', overflow: 'hidden' }}>YOU {Math.round(87 * g)}%</div>
        <div style={{ flex: 1, background: K.coral, color: K.ink, fontFamily: MONO, fontWeight: 700, fontSize: 26, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: g }}>THEM</div>
      </div>
      <Rise t={t} t0={wt('meeting', 'all') - 0.05} y={1170} size={170} color={K.ink}>all the</Rise>
      <Rise t={t} t0={wt('meeting', 'talking') - 0.05} y={1370} size={230} color={K.ink}>talking</Rise>
    </AbsoluteFill>
  );
};

const Commute: React.FC<SceneP> = ({ t }) => {
  const bx = lerp(-420, 1300, R(t, 0.05, 1.5, 'io'));
  return (
    <AbsoluteFill style={{ background: K.sage }}>
      <Hud time="18:30" idx={4} color={K.ink} t={t} />
      <Svg>
        <line x1={0} y1={820} x2={W} y2={820} stroke={K.ink} strokeWidth={8} />
        {Array.from({ length: 8 }, (_, i) => <line key={i} x1={((i * 180 - t * 900) % 1440 + 1440) % 1440 - 180} y1={850} x2={((i * 180 - t * 900) % 1440 + 1440) % 1440 - 80} y2={850} stroke={K.cream} strokeWidth={8} strokeLinecap="round" />)}
        {Array.from({ length: 10 }, (_, i) => { const age = (t * 3 + i / 10) % 1; return <circle key={i} cx={bx - 220 - age * 260} cy={770 - age * 80 + Math.sin(i) * 20} r={14 + age * 40} fill="#6E6A60" opacity={0.5 * (1 - age)} />; })}
        <g transform={`translate(${bx} ${640 + Math.abs(Math.sin(t * 16)) * 4})`}>
          <rect x={-200} y={0} width={400} height={170} rx={30} fill={K.cream} />
          {[0, 1, 2].map((k) => <rect key={k} x={-170 + k * 110} y={26} width={90} height={60} rx={10} fill={K.sky} />)}
          <rect x={160} y={26} width={22} height={100} rx={8} fill={K.sky} />
          <rect x={-200} y={110} width={400} height={16} fill={K.coral} />
          {[-120, 120].map((wx) => <g key={wx}><circle cx={wx} cy={170} r={36} fill={K.ink} /><circle cx={wx} cy={170} r={12} fill={K.cream} /></g>)}
        </g>
      </Svg>
      <Rise t={t} t0={wt('commute', 'The') - 0.05} y={1150} size={170} color={K.cream}>the</Rise>
      <Rise t={t} t0={wt('commute', 'commute') - 0.05} y={1380} size={250} color={K.ink}>commute</Rise>
    </AbsoluteFill>
  );
};

const Gym: React.FC<SceneP> = ({ t }) => {
  const lift = Math.abs(Math.sin(t * 5.5));
  let d = 'M0 760';
  for (let x = 0; x <= W; x += 6) { const ph = (x / 260 - t * 2.5) % 1, k = ph < 0 ? ph + 1 : ph; const y = k > 0.4 && k < 0.47 ? 760 - 150 * Math.sin((k - 0.4) / 0.07 * Math.PI) * (k < 0.435 ? 1 : -0.4) : 760; d += ` L${x} ${y.toFixed(1)}`; }
  return (
    <AbsoluteFill style={{ background: K.ink }}>
      <Hud time="19:30" idx={5} color={K.coral} t={t} />
      <Svg>
        <path d={d} fill="none" stroke={K.coral} strokeWidth={8} strokeLinejoin="round" opacity={0.45} />
        <g transform={`translate(${CX} ${560 - lift * 90})`}>
          <rect x={-230} y={-14} width={460} height={28} rx={14} fill={K.cream} />
          {[-1, 1].map((sg) => <g key={sg}><rect x={sg > 0 ? 150 : -190} y={-90} width={40} height={180} rx={12} fill={K.coral} /><rect x={sg > 0 ? 196 : -226} y={-65} width={30} height={130} rx={10} fill={K.coral} /></g>)}
        </g>
      </Svg>
      <Rise t={t} t0={wt('gym', 'The') - 0.05} y={1100} size={170} color={K.cream}>the</Rise>
      <Rise t={t} t0={wt('gym', 'gym') - 0.05} y={1420} size={380} color={K.coral}>gym</Rise>
    </AbsoluteFill>
  );
};

const Dinner: React.FC<SceneP> = ({ t }) => {
  const loud = R(t, wt('dinner', 'loud') - 0.1, 0.2);
  return (
    <AbsoluteFill style={{ background: K.coralD }}>
      <Hud time="21:00" idx={6} color={K.cream} t={t} />
      <Svg>
        {Array.from({ length: 12 }, (_, i) => {
          const lv = clamp(0.25 + 0.75 * loud * (0.6 + 0.4 * Math.abs(nz('v', t * 7, i))) - Math.abs(i - 5.5) * 0.04);
          return Array.from({ length: 10 }, (_, j) => j / 10 < lv ? <rect key={`${i}-${j}`} x={130 + i * 70} y={720 - j * 44} width={52} height={34} rx={6} fill={j >= 8 ? K.yellow : K.cream} opacity={j >= 8 ? 1 : 0.85} /> : null);
        })}
      </Svg>
      <Rise t={t} t0={wt('dinner', 'one') - 0.05} y={950} size={130} color={K.cream}>one very</Rise>
      <Rise t={t} t0={wt('dinner', 'loud') - 0.05} y={1250} size={360} color={K.yellow} jitter={10 * loud}>loud</Rise>
      <Rise t={t} t0={wt('dinner', 'dinner') - 0.05} y={1420} size={150} color={K.cream}>dinner</Rise>
    </AbsoluteFill>
  );
};

// ---------- the receipt (shared by two scenes so the cut between them is seamless) ----------
const ITEMS = ['3x COFFEE', '8h AIR CON', '1x MEETING', '1x COMMUTE', '1x GYM', '1x LOUD DINNER'];
const dots = (a: string, b: string, n = 27) => a + ' ' + '.'.repeat(Math.max(2, n - a.length - b.length - 2)) + ' ' + b;
const Receipt: React.FC<{ t: number; print: number; complaints: number; pay: number; stamp: number }> = ({ t, print, complaints, pay, stamp }) => {
  const rows: { s: string; bold?: boolean; color?: string; k?: number }[] = [
    { s: "TODAY'S RECEIPT", bold: true }, { s: 'THU  23:12' }, { s: '-'.repeat(27) },
    ...ITEMS.map((i) => ({ s: dots(i, 'OK') })), { s: '-'.repeat(27) },
    { s: dots('COMPLAINTS', '0'), bold: true, k: complaints },
  ];
  if (pay > 0) rows.push({ s: dots('PAYMENT DUE', '20 SEC'), bold: true, color: K.coralD, k: pay });
  const lh = 58, full = 80 + rows.length * lh + 60;
  const hgt = print * full;
  const shake = stamp > 0 && stamp < 1 ? (1 - stamp) * 14 * Math.sin(t * 90) : 0;
  return (
    <AbsoluteFill style={{ transform: `translate(${shake}px, ${shake * 0.6}px)` }}>
      <div style={{ position: 'absolute', left: 170, width: 740, top: 250, height: 44, borderRadius: 22, background: K.ink }} />
      <div style={{ position: 'absolute', left: 210, width: 660, top: 272, height: hgt, overflow: 'hidden', filter: 'drop-shadow(0 18px 30px rgba(0,0,0,0.12))' }}>
        <div style={{ position: 'absolute', left: 0, bottom: 0, width: 660, height: full, background: K.paper,
          WebkitMaskImage: 'linear-gradient(#000,#000)', clipPath: `polygon(0 0,100% 0,100% calc(100% - 18px),${Array.from({ length: 23 }, (_, i) => `${100 - (i + 0.5) * 100 / 22}% ${i % 2 ? 'calc(100% - 18px)' : '100%'}`).join(',')},0 calc(100% - 18px))` }}>
          {rows.map((r, i) => (
            <div key={i} style={{ position: 'absolute', top: 60 + i * lh, left: 0, width: 660, textAlign: 'center', fontFamily: MONO, fontWeight: r.bold ? 700 : 400, fontSize: 34,
              color: r.color || K.ink, whiteSpace: 'pre', opacity: r.k === undefined ? 1 : clamp(r.k * 4), transform: `scale(${r.k === undefined ? 1 : lerp(1.25, 1, clamp(r.k))})` }}>{r.s}</div>
          ))}
        </div>
      </div>
      {stamp > 0 && (
        <div style={{ position: 'absolute', left: CX - 330, top: 1090, width: 660, height: 230, border: `14px solid ${K.coralD}`, borderRadius: 26, color: K.coralD,
          display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontFamily: ANTON, fontSize: 150, lineHeight: '150px',
          transform: `rotate(-9deg) scale(${lerp(2.6, 1, E(stamp))})`, opacity: clamp(stamp * 3) * 0.92, mixBlendMode: 'multiply' }}>
          20 SECONDS
        </div>
      )}
    </AbsoluteFill>
  );
};
const ReceiptS: React.FC<SceneP> = ({ t }) => (
  <AbsoluteFill style={{ background: K.cream }}>
    <Receipt t={t} print={R(t, 0.05, 1.5, 'out')} complaints={R(t, wt('receipt', 'word') - 0.1, 0.25)} pay={0} stamp={0} />
  </AbsoluteFill>
);
const Give: React.FC<SceneP> = ({ t }) => (
  <AbsoluteFill style={{ background: K.cream }}>
    <Receipt t={t} print={1} complaints={1} pay={R(t, wt('give', 'give') - 0.1, 0.25)} stamp={R(t, wt('give', '20') - 0.12, 0.18, 'in')} />
  </AbsoluteFill>
);

const Product: React.FC<SceneP> = ({ t }) => {
  const lines: [string, string, string, number][] = [['sea salt', 'sea', K.coral, -1], ['green tea', 'green', K.sage, 1], ['mint', 'mint', K.sky, -1]];
  return (
    <AbsoluteFill style={{ background: K.ink }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: W, height: 1000, overflow: 'hidden' }}>
        <Img src={staticFile('img/01_hero_bottle_stone_countertop.jpg')} style={{ width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${1.25 - 0.05 * t})`, transformOrigin: '50% 65%' }} />
        </div>
      <div style={{ position: 'absolute', top: 1020, width: W, textAlign: 'center', fontFamily: "'Cormorant Garamond', serif", fontWeight: 300, fontSize: 104, letterSpacing: 30, paddingLeft: 30, color: K.cream,
        opacity: R(t, 0.05, 0.4), transform: `translateY(${(1 - R(t, 0.05, 0.6, 'out')) * 30}px)` }}>shibui</div>
      <div style={{ position: 'absolute', top: 1160, width: W, textAlign: 'center', fontFamily: MONO, fontWeight: 700, fontSize: 30, letterSpacing: 6, color: K.cream, opacity: R(t, wt('product', 'daily') - 0.1, 0.3) * 0.8 }}>A DAILY THROAT RINSE</div>
      {lines.map(([s, w, c, dir], i) => {
        const k = E(R(t, wt('product', w) - 0.12, 0.3, 'lin'));
        return <div key={s} style={{ position: 'absolute', top: 1230 + i * 100, width: W, textAlign: 'center', fontFamily: ANTON, fontSize: 92, lineHeight: '100px', color: c, textTransform: 'uppercase',
          transform: `translateX(${(1 - k) * dir * 1100}px)` }}>{s}</div>;
      })}
    </AbsoluteFill>
  );
};

const Cta: React.FC<SceneP> = ({ t }) => {
  const b = spr(t, wt('cta', 'shower') + 0.4, 10, 0.55);
  return (
    <AbsoluteFill style={{ background: K.cream }}>
      <Svg><Enso x={CX} y={660} size={300} draw={R(t, 0, 0.9, 'io')} level={lerp(300, 50, spr(t, 0.3, 4, 0.6))} ph={Math.sin(t) * 0.4} ink={K.ink} /></Svg>
      <div style={{ position: 'absolute', top: 870, width: W, textAlign: 'center', fontFamily: "'Cormorant Garamond', serif", fontWeight: 300, fontSize: 120, letterSpacing: 34, paddingLeft: 34, color: K.ink, opacity: R(t, 0.1, 0.5) }}>shibui</div>
      <Rise t={t} t0={wt('cta', 'shower') - 0.1} y={1140} size={88} color={K.ink}>a shower for your throat</Rise>
      <div style={{ position: 'absolute', left: CX - 300, top: 1230, width: 600, height: 116, borderRadius: 58, background: K.coralD, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontFamily: ANTON, fontSize: 52, letterSpacing: 2, opacity: clamp(b * 3), transform: `scale(${lerp(0.7, 1, b)})` }}>JOIN THE WAITLIST</div>
    </AbsoluteFill>
  );
};

const SCENES = { open: Open, coffee: Coffee, ac: Ac, meeting: Meeting, commute: Commute, gym: Gym, dinner: Dinner, receipt: ReceiptS, give: Give, product: Product, cta: Cta };
const TRANS = {
  coffee: TR.push(0, 1, 7), ac: TR.push(1, 0, 7), meeting: TR.push(-1, 0, 7), commute: TR.push(0, 1, 7), gym: TR.push(1, 0, 7), dinner: TR.push(0, -1, 7),
  receipt: TR.wipe(10), give: TR.cut, product: TR.push(0, 1, 10), cta: TR.iris(540, 660, 16),
};
export const Survived: React.FC = () => <Composer tl={tl} scenes={SCENES} trans={TRANS} audio="v_survived.m4a" bg={K.ink} />;
