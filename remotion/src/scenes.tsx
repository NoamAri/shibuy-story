import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { B, P, CX, W, H, CAPS, at, endOf, R, win, spr, lerp, clamp, nz, rng, durOf, Words, Leak, SERIF, SANS } from './lib';
import { Person, Pose, ik, blink, walk, mouthAt } from './rig';
import { Enso, Wordmark, Bottle, Cup, Plant, Branch, Dapple, Beams, Motes, WindowArch, Trees, Tiles } from './elements';

type SP = { t: number };
const Svg: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', left: 0, top: 0, ...style }}>{children}</svg>
);
/** camera: zoom k about (cx, cy) plus a slow organic drift */
const cam = (k: number, cx: number, cy: number, t: number, drift = 6, seed = 'c') =>
  `translate(${(cx * (1 - k) + nz(seed + 'x', t * 0.12) * drift).toFixed(2)} ${(cy * (1 - k) + nz(seed + 'y', t * 0.1) * drift).toFixed(2)}) scale(${k.toFixed(4)})`;

// ======================= HOOK =======================
export const Hook: React.FC<SP> = ({ t }) => {
  const n = 'hook', D = durOf(n);
  const br = (Math.sin(t * 1.15 - 1.2) + 1) / 2;
  const pose: Pose = { head: -7 - br * 3, eyes: 1, smile: 0.9, breath: br, armF: [12, 150], armB: [-6, 10], bunLag: Math.sin(t * 1.15) * 0.1 };
  const k = lerp(1.07, 1.0, R(t, -0.4, D + 0.6, 'out'));
  return (
    <AbsoluteFill style={{ background: 'linear-gradient(#F4EDE2, #E9DFD0)' }}>
      <Svg>
        <g transform={cam(k, 600, 1000, t)}>
          <WindowArch x={640} y={520} w={420} h={900}>
            <circle cx={900} cy={760} r={160} fill="#FFF6E4" opacity={0.85} style={{ filter: 'blur(40px)' }} />
            <Trees x={700} y={640} t={t} n={7} op={0.5} />
          </WindowArch>
          <Plant x={960} y={1400} s={0.8} t={t} seed={3} />
          <Beams x={760} y={420} n={5} ang={32} len={1700} wid={70} op={0.55} t={t} />
          <Dapple n={16} seed={4} box={[80, 700, 900, 900]} t={t} />
          <Motes n={30} seed={5} box={[380, 700, 600, 800]} t={t} />
          <Person pose={pose} x={410} y={1830} s={2.15} />
        </g>
        <g transform={cam(lerp(1.1, 1.0, R(t, -0.4, D + 0.6, 'out')), 100, 600, t, 14, 'fg')}>
          <Branch x={-90} y={560} s={1.6} t={t} rot={-28} blur={16} opacity={0.75} />
        </g>
      </Svg>
      <Leak t={t} strength={0.55} x={0.85} y={0.3} />
      <Words text={CAPS.hook[0]} t={t} t0={at(n, 0) - 0.15} y={330} size={84} lh={96} />
    </AbsoluteFill>
  );
};

// ======================= DAY: the train =======================
// (removed: pill labels read like chat bubbles)
const _Pill: React.FC<{ s: string; x: number; y: number; p: number }> = ({ s, x, y, p }) => (
  <div style={{ position: 'absolute', right: W - x, top: y - 46, height: 70, padding: '0 36px', borderRadius: 35, background: 'rgba(251,248,242,0.92)',
    fontFamily: SANS, fontSize: 32, color: B.ink, display: 'flex', alignItems: 'center', boxShadow: '0 10px 30px rgba(60,40,20,0.08)',
    opacity: clamp(p * 1.5), transform: `translateY(${(1 - p) * 30}px) scale(${lerp(0.9, 1, p)})` }}>{s}</div>
);
export const Day: React.FC<SP> = ({ t }) => {
  const n = 'day', D = durOf(n);
  const wy = 560, wh = 560;
  const rr = rng(21);
  const layers = [['#D3DAD7', 60, 260], ['#BCC7C3', 140, 160], ['#A9B6B1', 260, 80]].map(([col, sp, base]) => {
    const rects: { x: number; w: number; h: number }[] = [];
    let x = 0;
    while (x < 2600) { const w = 60 + rr() * 120, h = (base as number) + rr() * 240; rects.push({ x, w, h }); x += w; }
    return { col: col as string, sp: sp as number, rects };
  });
  const sway = Math.sin(t * 1.3) * 1.6 + nz('sw', t * 0.5) * 0.8;
  const px = 400, py = 1240, ps = 1.32;
  const sa = (sway * 1.4 * Math.PI) / 180;
  const hx = (600 - Math.sin(sa) * 136 - px) / ps, hy = (410 + 136 * Math.cos(sa) - py) / ps;
  const pose: Pose = { armF: ik(hx - 4, hy + 284), armB: [-4, 12], head: 2 + Math.sin(t * 0.7) * 1.5, eyes: blink(t), smile: 0.15, legF: [3, 2], legB: [-5, 2], bunLag: sway * 0.2 };
  const k = lerp(1.0, 1.06, R(t, 0, D, 'sine'));
  const dk = 0.3 + 0.7 * R(t, at(n, 1) - 0.5, 3);
  const mr = rng(33);
  const motes = Array.from({ length: 70 }, (_, i) => ({ x: mr() * W, y: 500 + mr() * 900, sp: 20 + mr() * 50, ph: mr() * 6.28, o: 0.25 + mr() * 0.45, i }));
  return (
    <AbsoluteFill style={{ background: 'linear-gradient(#F1EADF, #E5DACA)' }}>
      <Svg>
        <g transform={cam(k, 480, 900, t, 5, 'd') + ` rotate(${(sway * 0.12).toFixed(3)} 540 960)`}>
          {[[40, 470], [560, 480]].map(([x, w], wi) => (
            <g key={wi}>
              <rect x={x - 14} y={wy - 14} width={w + 28} height={wh + 28} rx={50} fill="#E2D8C8" />
              <clipPath id={`tw${wi}`}><rect x={x} y={wy} width={w} height={wh} rx={40} /></clipPath>
              <g clipPath={`url(#tw${wi})`}>
                <rect x={x} y={wy} width={w} height={wh} fill="#E6ECEA" />
                <circle cx={x + w * 0.7} cy={wy + 140} r={120} fill="#FFF4DE" opacity={0.9} style={{ filter: 'blur(40px)' }} />
                {layers.map((L, li) => (
                  <g key={li} transform={`translate(${-((t * L.sp) % 1300)} 0)`} style={li === 2 ? { filter: 'blur(1.5px)' } : undefined}>
                    {L.rects.map((r, ri) => <rect key={ri} x={r.x} y={wy + wh - r.h} width={r.w - 8} height={r.h} rx={6} fill={L.col} />)}
                  </g>
                ))}
                <g transform={`translate(${-((t * 900) % 900) + 600} 0)`} style={{ filter: 'blur(6px)' }}>
                  {[0, 900, 1800].map((x0) => <rect key={x0} x={x0} y={wy} width={22} height={wh} fill="#7E8C87" opacity={0.4} />)}
                </g>
              </g>
            </g>
          ))}
          <rect x={0} y={404} width={W} height={14} rx={7} fill="#D6CBBB" />
          {[220, 600, 900].map((x, i) => (
            <g key={x} transform={`translate(${x} 410) rotate(${(sway * 1.4 + Math.sin(t * 1.3 + i) * 0.6).toFixed(2)})`}>
              <line x1={0} y1={0} x2={0} y2={110} stroke="#CFC4B4" strokeWidth={10} strokeLinecap="round" />
              <circle cx={0} cy={136} r={26} fill="none" stroke="#E9E2D6" strokeWidth={11} />
            </g>
          ))}
          <rect x={0} y={1240} width={W} height={680} fill="#E3D8C7" />
          <rect x={0} y={1380} width={W} height={120} rx={30} fill="#A9B8A7" />
          <rect x={0} y={1490} width={W} height={40} fill="#94A592" />
          <rect x={0} y={1700} width={W} height={220} fill="#D3C6B3" />
          <Person pose={{ legF: [88, 88], legB: [84, 92], armF: [52, 70], armB: [40, 60], head: 14, eyes: blink(t, 1.4), smile: 0 }}
            look={{ short: true, top: '#B9B3C6', topS: '#A29CB0', topL: '#CBC6D6', pants: '#5B5F6E', pantsS: '#4C5060', hair: '#4A3B32', rim: 0.3 }} x={820} y={1390} s={1}
            held={<rect x={-8} y={-34} width={30} height={52} rx={6} fill="#3C3E46" />} />
          <Person pose={pose} look={{ coat: true }} x={px} y={py} s={ps} rotate={sway * 0.35} />
          {motes.map((m) => {
            const x = (m.x + t * m.sp) % W, y = m.y + Math.sin(t * 0.8 + m.ph) * 18;
            return <circle key={m.i} cx={x} cy={y} r={2 + (m.i % 5)} fill="#8D877C" opacity={m.o * (m.i / 70 < dk ? 1 : 0) * R(t, (m.i % 10) * 0.12, 0.6)} />;
          })}
          {/* shadows of passing poles sweep across the carriage */}
          <rect x={((t * 700) % 2400) - 600} y={0} width={160} height={H} fill="#5A5040" opacity={0.05} style={{ filter: 'blur(40px)' }} transform="skewX(-12)" />
        </g>
        {/* a strap very close to the lens, out of focus */}
        <g transform={`translate(980 -40) rotate(${(sway * 2).toFixed(2)})`} style={{ filter: 'blur(18px)' }} opacity={0.8}>
          <line x1={0} y1={0} x2={0} y2={300} stroke="#BFB3A2" strokeWidth={34} strokeLinecap="round" />
          <circle cx={0} cy={380} r={80} fill="none" stroke="#E5DDD0" strokeWidth={34} />
        </g>
      </Svg>
      <Leak t={t} strength={0.35} x={0.75} y={0.32} />
      <Words text={CAPS.day[0]} t={t} t0={at(n, 0) - 0.2} y={250} size={76} lh={88} out={at(n, 1) - 0.35} />
      {[['Morning trains.', 0, 0.3], ['Office air.', 0.3, 0.55], ['Long conversations.', 0.55, 2]].map(([w, f, f2], i) => (
        <Words key={i} text={w as string} t={t} t0={at(n, 1, f as number) - 0.05} y={290} size={80} italic color={B.sageD} stagger={0.1}
          out={(f2 as number) > 1 ? 1e9 : at(n, 1, f2 as number) - 0.2} />
      ))}
      <div style={{ position: 'absolute', left: CX - 60, width: 120, top: 340, height: 2, background: B.sageD, opacity: 0.5 * R(t, at(n, 1) - 0.1, 0.6),
        transform: `scaleX(${R(t, at(n, 1) - 0.1, 0.8, 'out')})` }} />
    </AbsoluteFill>
  );
};

// ======================= HOME =======================
export const Home: React.FC<SP> = ({ t }) => {
  const n = 'home', D = durOf(n);
  const op = R(t, 0.05, 1.0, 'io');
  const wk = R(t, 0.35, 2.1, 'io'), x = lerp(150, 470, wk);
  const moving = wk > 0 && wk < 1 ? 1 : 0;
  const w = walk((x - 150) / 42, Math.min(1, Math.sin(Math.PI * wk) * 1.6) * moving);
  const ex = R(t, 2.4, 1.2, 'io');
  const pose: Pose = { ...w, breath: Math.sin(Math.PI * ex), head: lerp(3, -4, ex), eyes: t > 2.5 ? 1 : blink(t, 2), smile: lerp(0.1, 0.8, ex) };
  const camX = lerp(-60, 30, R(t, 0.2, 2.6, 'io'));
  const k = lerp(1.08, 1.0, R(t, -0.4, D + 0.6, 'out'));
  const rr = rng(9);
  const lights = Array.from({ length: 14 }, () => ({ x: 100 + rr() * 280, y: 1200 + rr() * 260, r: 3 + rr() * 4, ph: rr() * 6 }));
  return (
    <AbsoluteFill style={{ background: 'linear-gradient(#F4E8DA, #EBDAC6)' }}>
      <Svg>
        <defs>
          <linearGradient id="dusk" x1={0} y1={0} x2={0} y2={1}><stop offset={0} stopColor="#8FA4B4" /><stop offset={0.7} stopColor="#D6C3B3" /><stop offset={1} stopColor="#E7CDB5" /></linearGradient>
          <radialGradient id="lamp"><stop offset={0} stopColor="#FFF4DE" stopOpacity={0.95} /><stop offset={1} stopColor="#FFF4DE" stopOpacity={0} /></radialGradient>
        </defs>
        <g transform={cam(k, 500, 1200, t) + ` translate(${-camX} 0)`}>
          <circle cx={860} cy={760} r={420} fill="url(#lamp)" opacity={0.8} />
          <rect x={54} y={534} width={372} height={1206} rx={12} fill="#E3D2BE" />
          <rect x={80} y={560} width={320} height={1180} fill="url(#dusk)" />
          {lights.map((l, i) => <circle key={i} cx={l.x} cy={l.y} r={l.r} fill="#FFE9C4" opacity={0.6 + 0.3 * Math.sin(t * 2 + l.ph)} />)}
          <rect x={80} y={1490} width={320} height={250} fill="#B4A596" opacity={0.6} />
          {/* the door swings open in perspective */}
          <g transform={`translate(80 560) scale(${lerp(1, 0.18, op).toFixed(3)} 1) skewY(${(-op * 8).toFixed(2)})`}>
            <rect x={0} y={0} width={320} height={1180} fill={P.wood} />
            <rect x={30} y={40} width={260} height={1100} rx={6} fill="none" stroke={P.woodS} strokeWidth={6} opacity={0.6} />
            <circle cx={280} cy={600} r={12} fill="#E9D8B8" />
          </g>
          <rect x={0} y={1740} width={W + 200} height={180} fill="#DCC9B2" />
          {/* warm light spilling across the floor from the lamp */}
          <ellipse cx={860} cy={1760} rx={380} ry={50} fill="#FFF1D8" opacity={0.5} style={{ filter: 'blur(20px)' }} />
          <rect x={700} y={1360} width={320} height={22} rx={8} fill={P.wood} />
          <rect x={720} y={1382} width={14} height={358} fill={P.woodS} />
          <rect x={986} y={1382} width={14} height={358} fill={P.woodS} />
          <circle cx={920} cy={1150} r={260} fill="url(#lamp)" opacity={0.85 + 0.05 * Math.sin(t * 7)} />
          <path d="M880 1360 L 960 1360 L 948 1330 L 892 1330 Z" fill="#D9CDBB" />
          <line x1={920} y1={1330} x2={920} y2={1180} stroke="#9C8A74" strokeWidth={6} />
          <path d="M860 1190 L 980 1190 L 950 1100 L 890 1100 Z" fill="#F3E3C8" />
          <ellipse cx={780} cy={1352} rx={44} ry={10} fill="#CDBBA3" />
          <Plant x={1020} y={1660} s={0.8} t={t} seed={5} />
          <rect x={560} y={820} width={140} height={12} rx={6} fill={P.woodS} />
          {[585, 640].map((xx) => <circle key={xx} cx={xx} cy={842} r={8} fill={P.woodS} />)}
          <path d="M640 846 C 610 900 600 1010 616 1080 L 690 1080 C 700 1000 680 900 640 846 Z" fill="#B8C6B6" />
          <g opacity={R(t, 0.15, 0.25)}><Person pose={pose} look={{ coat: true, rim: 0.4 }} x={x} y={1745 - 420 * 1.3} s={1.3} /></g>
        </g>
      </Svg>
      <Leak t={t} strength={0.45 + 0.25 * op} x={0.12} y={0.5} hue="255,214,170" />
      <Words text={CAPS.home[0]} t={t} t0={at(n, 0) - 0.2} y={330} size={84} />
    </AbsoluteFill>
  );
};

// ======================= POUR (macro) =======================
export const Pour: React.FC<SP> = ({ t }) => {
  const n = 'pour', D = durOf(n);
  const k = lerp(1.0, 1.06, R(t, 0, D, 'sine'));
  const nx = 330 + 84 * 1.25, ny = 1362 - 464 * 1.25;
  const p0 = at(n, 0) - 0.1;
  const flow = win(t, p0, p0 + 1.25, 0.08, 0.3);
  const reveal = R(t, p0, 0.35, 'out');
  const wob = nz('st', t * 3) * 8;
  const level = 0.5 * R(t, p0 + 0.1, 1.2);
  const handIn = 1 - spr(t, -0.2, 7, 0.85);
  const surfY = 1362 - 180 * 1.25 * level;
  return (
    <AbsoluteFill style={{ background: '#E1E8DF' }}>
      <Svg>
        <g transform={cam(k, 600, 1200, t, 4, 'p')}>
          <defs><filter id="soft5" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="5" /></filter></defs>
          <g filter="url(#soft5)">
            <Tiles x0={-100} y0={-100} w={W + 200} h={1560} size={160} col="#E1E8DF" line="#EDF1EB" />
            <circle cx={540} cy={300} r={380} fill="#F3F1EA" stroke="#C9B79E" strokeWidth={18} />
          </g>
          <circle cx={760} cy={900} r={500} fill="#FFF8EC" opacity={0.5} style={{ filter: 'blur(60px)' }} />
          <rect x={-100} y={1360} width={W + 200} height={700} fill="#EEE7DB" />
          <rect x={-100} y={1360} width={W + 200} height={16} fill="#DCD2C3" />
          <Dapple n={14} seed={8} box={[0, 500, 1080, 900]} t={t} col="#5E6F5A" op={0.08} />
          <Plant x={960} y={1360} s={0.75} t={t} seed={8} blur={3} />
          <Bottle x={330} y={1362} s={1.25} />
          <Cup x={720} y={1362} s={1.25} level={level} />
          <ellipse cx={720} cy={surfY} rx={lerp(70, 90, level * 2) * (1 + 0.04 * Math.sin(t * 9))} ry={8} fill="#E7F0F1" opacity={level > 0.02 ? 0.7 : 0} />
          <path d={`M${nx} ${ny} C ${nx + 170} ${ny - 50} ${690 + wob} ${ny + 90} ${720 + wob * 0.4} ${surfY}`} fill="none" stroke="#A9C6CC" strokeWidth={11} strokeLinecap="round"
            pathLength={1} strokeDasharray={1} strokeDashoffset={1 - reveal} opacity={flow} />
          {Array.from({ length: 7 }, (_, i) => {
            const ph = (t * 2.2 + i / 7) % 1;
            return <circle key={i} cx={720 + Math.cos(i * 2.3) * (20 + ph * 50)} cy={surfY - Math.sin(ph * Math.PI) * 34} r={3 + (i % 3)} fill="#CFE2E5" opacity={flow * (1 - ph) * (level > 0.03 ? 1 : 0)} />;
          })}
          <g transform={`translate(${handIn * 260} 0)`}>
            <path d="M1120 1180 C 1000 1170 930 1185 880 1205 L 880 1265 C 940 1262 1010 1262 1120 1270 Z" fill={P.top} />
            <path d="M880 1200 C 846 1196 820 1204 808 1222 C 800 1240 812 1262 836 1266 L 884 1266 Z" fill={P.skin} />
            <path d="M812 1232 C 798 1236 794 1250 806 1256" fill="none" stroke={P.skinS} strokeWidth={4} strokeLinecap="round" />
          </g>
        </g>
        <g style={{ filter: 'blur(20px)' }} opacity={0.7}><Plant x={60} y={1980} s={1.6} t={t} seed={13} /></g>
      </Svg>
      <Leak t={t} strength={0.35} x={0.8} y={0.35} />
      <Words text={CAPS.pour[0]} t={t} t0={at(n, 0) - 0.2} y={330} size={92} />
    </AbsoluteFill>
  );
};

// ======================= GARGLE =======================
export const Gargle: React.FC<SP> = ({ t }) => {
  const n = 'gargle', D = durOf(n);
  const g0 = at(n, 0), g1 = at(n, 1);
  const sip = R(t, 0, 0.7, 'io') * (1 - R(t, 0.9, 0.5, 'io'));
  const back = R(t, 1.0, 0.5, 'io') * (1 - R(t, g1 - 0.35, 0.4, 'io'));
  const lean = R(t, g1 - 0.3, 0.5, 'io') * (1 - R(t, g1 + 0.9, 0.7, 'io'));
  const relax = R(t, g1 + 0.9, 0.8, 'io');
  const tilt = -4 - back * 26 + lean * 16 - sip * 8;
  const px = 440, ps = 1.3, py = 1745 - 420 * ps;
  const tx = lerp(62, 60, sip), ty = lerp(-230, -338, sip);
  const pose: Pose = { armF: ik(tx - 4, ty + 284), armB: [-6, 10], head: tilt, lean: lean * 10, eyes: back > 0.3 || relax > 0.3 ? 1 : blink(t, 1),
    smile: lerp(0.25, 0.9, relax), holdTilt: -sip * 30, breath: relax * Math.sin(Math.PI * relax), bunLag: (back - lean) * 0.6 + Math.sin(t * 9) * 0.06 * back };
  const [mx, my] = mouthAt(pose, px, py, ps);
  const mX = 800, mY = 760;
  const tk = R(t, g0, g1 - 0.2 - g0, 'lin');
  const go = R(t, g1 - 0.1, 2.2, 'in');
  const k = lerp(1.05, 1.0, R(t, -0.4, D + 0.6, 'out'));
  const br = rng(14), dr = rng(52);
  const bubs = Array.from({ length: 18 }, () => ({ x: br() * 36 - 18, sp: 0.8 + br(), r: 3 + br() * 6, ph: br() }));
  const motes = Array.from({ length: 46 }, () => ({ x: 360 + dr() * 300, y: 700 + dr() * 500, vx: 40 + dr() * 140, vy: -60 - dr() * 160, o: 0.3 + dr() * 0.4, d: dr() * 0.6, r: 2 + dr() * 4 }));
  const RL = 2 * Math.PI * 238;
  return (
    <AbsoluteFill style={{ background: '#E1E8DF' }}>
      <Svg>
        <defs><linearGradient id="mir" x1={0} y1={0} x2={1} y2={1}><stop offset={0} stopColor="#F4F6F3" /><stop offset={1} stopColor="#DCE5E2" /></linearGradient></defs>
        <g transform={cam(k, 600, 1000, t)}>
          <Tiles x0={-100} y0={-100} w={W + 200} h={1380} size={150} col="#E1E8DF" line="#EDF1EB" />
          <circle cx={mX} cy={mY} r={214} fill="#D4C3AA" />
          <circle cx={mX} cy={mY} r={196} fill="url(#mir)" />
          {/* her soft reflection */}
          <clipPath id="mirc"><circle cx={mX} cy={mY} r={196} /></clipPath>
          <g clipPath="url(#mirc)" opacity={0.28} style={{ filter: 'blur(6px)' }}>
            <Person pose={pose} x={mX * 2 - px + 260} y={py - 40} s={ps * 0.9} flip />
          </g>
          <path d={`M${mX - 110} ${mY + 40} L ${mX + 30} ${mY - 100} M${mX - 80} ${mY + 90} L ${mX + 70} ${mY - 60}`} stroke="#fff" strokeWidth={10} opacity={0.6} strokeLinecap="round" />
          <circle cx={mX} cy={mY} r={238} fill="none" stroke={B.sageD} strokeWidth={9} strokeLinecap="round" transform={`rotate(-90 ${mX} ${mY})`}
            strokeDasharray={RL} strokeDashoffset={RL * (1 - tk)} opacity={win(t, g0 - 0.1, D + 1, 0.3, 0.4)} />
          <g opacity={win(t, g0, g1 + 0.6, 0.3, 0.5)}>
            <text x={mX} y={mY + 44} fontFamily={SERIF} fontSize={140} fill={B.sageD} textAnchor="middle">{Math.max(0, Math.round(20 * (1 - tk)))}</text>
            <text x={mX} y={mY + 96} fontFamily={SANS} fontSize={22} letterSpacing={6} fill={B.sageD} textAnchor="middle" fontWeight={500}>SECONDS</text>
          </g>
          <rect x={600} y={1180} width={600} height={40} rx={10} fill="#EEE7DB" />
          <path d="M640 1220 L 1100 1220 L 1080 1300 Q 870 1330 660 1300 Z" fill="#E4DCCE" />
          <rect x={600} y={1300} width={600} height={700} fill="#D9CCB9" />
          <rect x={-100} y={1280} width={700} height={700} fill="#DCD2C3" />
          <path d="M 980 1180 L 980 1120 Q 980 1100 1000 1100 L 1040 1100" fill="none" stroke="#C8C0B2" strokeWidth={12} strokeLinecap="round" />
          <Bottle x={700} y={1180} s={0.5} />
          <Plant x={1060} y={1180} s={0.55} t={t} seed={11} />
          <rect x={0} y={1740} width={W} height={180} fill="#D3C6B3" />
          <Person pose={pose} x={px} y={py} s={ps} held={<Cup x={22} y={36} s={0.34} level={0.5 * (1 - R(t, 0.7, 0.3))} />} />
          {bubs.map((b, i) => {
            const ph = (t * b.sp + b.ph) % 1;
            return <circle key={i} cx={mx + 6 + b.x * 0.6 + Math.sin(ph * 7 + i) * 5} cy={my - 10 - ph * 120} r={b.r} fill="none" stroke="#7FA2AC" strokeWidth={2.4} opacity={back * (1 - ph) * 0.9} />;
          })}
          {Array.from({ length: 6 }, (_, i) => {
            const p = clamp(clamp((t - g1 + 0.05) / 0.8) * 1.6 - i * 0.12);
            return <path key={i} transform={`translate(${mx + 20 + (i - 2.5) * 6} ${my + 20 + p * 240})`} d="M0 -12 C 5 -3 7 2 0 7 C -7 2 -5 -3 0 -12 Z" fill="#A9C6CC" opacity={p > 0 && p < 1 ? 0.9 * (1 - p) : 0} />;
          })}
          {motes.map((m, i) => {
            const kk = clamp(go * 1.4 - m.d);
            return <circle key={i} cx={m.x + Math.sin(t + m.y) * 8 + m.vx * kk * 3} cy={m.y + m.vy * kk * 3} r={m.r} fill="#F3E6C8" opacity={(m.o + 0.3) * Math.sin(Math.PI * kk)} />;
          })}
        </g>
      </Svg>
      <Leak t={t} strength={0.25 + 0.5 * R(t, g1, 1.5)} x={0.8} y={0.25} />
      <Words text={CAPS.gargle[0]} t={t} t0={g0 - 0.2} y={330} size={80} out={g1 - 0.35} />
      <Words text={CAPS.gargle[1]} t={t} t0={g1 - 0.1} y={330} size={84} italic color={B.sageD} />
    </AbsoluteFill>
  );
};

// ======================= BREATHE =======================
export const Breathe: React.FC<SP> = ({ t }) => {
  const n = 'breathe', D = durOf(n);
  const inh = R(t, 0.5, 1.8, 'io'), exh = R(t, 2.5, 1.0, 'io');
  const br = inh * (1 - exh * 0.7);
  const pose: Pose = { breath: br * 1.4, head: -4 - br * 8, eyes: 1, smile: 0.85, armF: [4 + br * 4, 10], armB: [-6, 10], bunLag: -br * 0.2 };
  const k = lerp(1.12, 1.0, R(t, -0.4, D + 0.8, 'out'));
  return (
    <AbsoluteFill style={{ background: 'linear-gradient(#F6EFE3, #EEE2D0)' }}>
      <Svg>
        <g transform={cam(k, 450, 1100, t)}>
          <WindowArch x={520} y={420} w={470} h={1060} sky="#E6EEE9">
            <circle cx={820} cy={700} r={200} fill="#FFF6E2" opacity={0.95} style={{ filter: 'blur(40px)' }} />
            <Trees x={560} y={560} t={t} />
          </WindowArch>
          <rect x={0} y={1690} width={W} height={230} fill="#E2D5C2" />
          <path d="M520 1690 L 990 1690 L 1180 1920 L 330 1920 Z" fill="#FFF4DE" opacity={0.55} style={{ filter: 'blur(22px)' }} />
          <Plant x={980} y={1690} s={1} t={t} seed={3} />
          <Beams x={700} y={380} n={6} ang={30} len={1900} wid={80} op={0.5 + 0.2 * br} t={t} />
          <Dapple n={18} seed={6} box={[0, 500, 600, 1200]} t={t} />
          <circle cx={400} cy={1000} r={200 + br * 500} fill="#FFF8EC" opacity={0.45 * br} style={{ filter: 'blur(60px)' }} />
          <Motes n={40} seed={9} box={[300, 600, 700, 900]} t={t} />
          <Person pose={pose} x={330} y={1690 - 420 * 1.32} s={1.32} />
        </g>
        <g transform={cam(lerp(1.2, 1.0, R(t, -0.4, D + 0.8, 'out')), 540, 1900, t, 12, 'fg2')}>
          <Branch x={1180} y={1820} s={1.8} t={t} rot={200} blur={18} opacity={0.7} seed={4} />
        </g>
      </Svg>
      <Leak t={t} strength={0.4 + 0.35 * br} x={0.78} y={0.3} />
      <Words text={CAPS.breathe[0]} t={t} t0={at(n, 0) - 0.2} y={300} size={96} italic stagger={0.18} />
    </AbsoluteFill>
  );
};

// ======================= PRODUCT =======================
const Card: React.FC<{ file: string; t: number; k: number; o?: number; blur?: number; rot?: number }> = ({ file, k, o = 1, blur = 0, rot = 0 }) => (
  <div style={{ position: 'absolute', inset: 0, opacity: o, overflow: 'hidden' }}>
    <Img src={staticFile('img/' + file)} style={{ position: 'absolute', height: 900, left: 480 - 689 * (900 / 768), top: 0,
      transform: `scale(${k}) rotate(${rot}deg)`, transformOrigin: `${689 * (900 / 768)}px 430px`, filter: blur ? `blur(${blur}px)` : undefined }} />
  </div>
);
const CHIPS = ['ing_salt.jpg', 'ing_tea.jpg', 'ing_mint.jpg', 'ing_ectoin.jpg', 'ing_citrus.jpg'];
export const Product: React.FC<SP> = ({ t }) => {
  const n = 'product';
  const open = spr(t, 0.0, 5.5, 0.9);
  const radius = lerp(120, 1400, clamp(open));
  const focus = 1 - R(t, 0.2, 1.2, 'out');
  const sw = R(t, at(n, 2) - 0.4, 0.9, 'io');
  const tiltY = lerp(-8, 0, R(t, 0, 2.5, 'out')) + nz('tilt', t * 0.2) * 1.2;
  const sheen = R(t, 0.8, 2.2, 'io');
  return (
    <AbsoluteFill style={{ background: B.paper }}>
      <Img src={staticFile('img/01_hero_bottle_stone_countertop.jpg')} style={{ position: 'absolute', height: H, left: -1100, top: 0, filter: 'blur(34px)', opacity: 0.55, transform: `scale(${1.1 + t * 0.01})` }} />
      <div style={{ position: 'absolute', inset: 0, background: 'rgba(242,237,228,0.45)' }} />
      <div style={{ position: 'absolute', left: 60, top: 470, width: 960, height: 900, perspective: 1600 }}>
        <div style={{ position: 'absolute', inset: 0, borderRadius: 40, overflow: 'hidden', clipPath: `circle(${radius}px at 50% 50%)`,
          transform: `rotateY(${tiltY}deg)`, boxShadow: '0 40px 80px rgba(60,45,30,0.18)' }}>
          <Card file="01_hero_bottle_stone_countertop.jpg" t={t} k={lerp(1.14, 1.0, R(t, 0, 5, 'out'))} blur={focus * 14} />
          <Card file="08_botanical_ingredients_flatlay.jpg" t={t} k={lerp(1.1, 1.0, R(t, at(n, 2) - 0.4, 4, 'out'))} o={sw} rot={lerp(-3, 0, R(t, at(n, 2) - 0.4, 4, 'out'))} />
          <svg width={960} height={900} style={{ position: 'absolute', inset: 0, mixBlendMode: 'multiply' }}>
            <Dapple n={22} seed={12} box={[0, 0, 960, 900]} t={t * 1.2} col="#3E4A38" op={0.16} />
          </svg>
          <div style={{ position: 'absolute', top: 0, bottom: 0, width: 260, left: -300 + sheen * 1500, background: 'linear-gradient(90deg, rgba(255,247,232,0), rgba(255,247,232,0.35), rgba(255,247,232,0))', transform: 'skewX(-14deg)' }} />
        </div>
        {/* an enso ring traces the opening */}
        <svg width={960} height={900} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
          <g opacity={1 - R(t, 0.5, 0.5)}><Enso x={480} y={450} size={lerp(200, 1500, clamp(open))} draw={R(t, 0, 0.8, 'out')} ink="#F4F0E9" waterOpacity={0} /></g>
        </svg>
      </div>
      {CHIPS.map((c, i) => {
        const p = spr(t, at(n, 2, 0.15) + i * 0.12, 9, 0.6);
        return (
          <div key={c} style={{ position: 'absolute', left: CX - 2.5 * 150 + i * 150 + 15, top: 1300, width: 120, height: 120, borderRadius: 60, overflow: 'hidden',
            border: '5px solid #F6F2EA', boxShadow: '0 12px 30px rgba(60,45,30,0.18)', opacity: clamp(p * 2), transform: `translateY(${(1 - p) * 60}px) scale(${lerp(0.6, 1, clamp(p))})` }}>
            <Img src={staticFile('img/' + c)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          </div>
        );
      })}
      <Svg>
        <g opacity={R(t, at(n, 0) - 0.25, 0.8, 'out')} transform={`translate(0 ${(1 - spr(t, at(n, 0) - 0.25, 7, 0.85)) * 24})`}>
          <Wordmark x={CX} y={330} size={120} track={lerp(0.6, 0.3, R(t, at(n, 0) - 0.25, 1.4, 'out'))} />
          <text x={CX} y={400} fontFamily={SANS} fontSize={24} letterSpacing={9} fill="#4c5a50" textAnchor="middle" fontWeight={500} opacity={R(t, at(n, 0) + 0.2, 0.6)}>DAILY THROAT RINSE</text>
        </g>
      </Svg>
      <Words text={CAPS.product[1]} t={t} t0={at(n, 1) - 0.15} y={1500} size={62} italic color={B.sageD} out={at(n, 2) - 0.3} />
      <Words text={CAPS.product[2]} t={t} t0={at(n, 2) - 0.05} y={1500} size={54} weight={500} stagger={0.12} />
      <Leak t={t} strength={0.3 + 0.3 * (1 - R(t, 0, 1.5))} x={0.8} y={0.25} />
    </AbsoluteFill>
  );
};

// ======================= END =======================
export const End: React.FC<SP> = ({ t }) => {
  const n = 'end';
  const btn = spr(t, at(n, 1) - 0.15, 9, 0.55);
  const shimmer = ((t - at(n, 1) - 0.6) % 2.4) / 2.4;
  return (
    <AbsoluteFill style={{ background: 'radial-gradient(circle at 50% 40%, #F5F1EA, #E6DFD3)' }}>
      <Svg>
        <Dapple n={20} seed={31} box={[0, 0, 1080, 1920]} t={t} op={0.07} />
        <Enso x={CX} y={560} size={300} draw={R(t, 0, 1.2, 'io')} level={lerp(300, 50, spr(t, 0.5, 4, 0.55))} ph={Math.sin(t) * 0.4} amp={lerp(60, 35, R(t, 0.5, 2))} />
        <g opacity={R(t, 0.4, 0.8, 'out')}>
          <Wordmark x={CX} y={830} size={104} track={lerp(0.7, 0.3, R(t, 0.4, 1.6, 'out'))} />
          <text x={CX} y={896} fontFamily={SANS} fontSize={23} letterSpacing={9} fill="#4c5a50" textAnchor="middle" fontWeight={500} opacity={R(t, 0.8, 0.6)}>DAILY THROAT RINSE</text>
        </g>
      </Svg>
      <Words text={CAPS.end[0]} t={t} t0={at(n, 0) - 0.15} y={1060} size={70} italic color={B.sageD} />
      <div style={{ position: 'absolute', left: CX - 300, top: 1170, width: 600, height: 112, borderRadius: 56, background: B.forest, overflow: 'hidden',
        display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: SANS, fontSize: 40, fontWeight: 500, color: '#F1EEE7',
        boxShadow: '0 18px 40px rgba(31,45,36,0.25)', opacity: clamp(btn * 3), transform: `scale(${lerp(0.85, 1, btn)})` }}>
        {CAPS.end[1].replace(/\.$/, '')}
        {t > at(n, 1) + 0.6 && <div style={{ position: 'absolute', top: 0, bottom: 0, width: 120, left: -160 + shimmer * 900, background: 'linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,0.18), rgba(255,255,255,0))', transform: 'skewX(-20deg)' }} />}
      </div>
      <Words text="BATCH 001  ·  EARLY ACCESS" t={t} t0={at(n, 1) + 0.3} y={1370} size={23} font={SANS} weight={500} color="#6b6660" ls={6} stagger={0.03} />
      <Leak t={t} strength={0.3} x={0.5} y={0.25} />
    </AbsoluteFill>
  );
};

export const SCENES: Record<string, React.FC<SP>> = { hook: Hook, day: Day, home: Home, pour: Pour, gargle: Gargle, breathe: Breathe, product: Product, end: End };
export { endOf };
