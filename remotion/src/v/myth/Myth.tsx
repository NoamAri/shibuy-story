import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import tim from './data/timings.json';
import words from './data/words.json';
import meta from './data/meta.json';
import { makeTL, loadFontList, Composer, Svg, TR, SceneP, clamp, lerp, R, spr, nz, W, H, CX, E, pagesOf, currentPage, Word } from '../core';

export const tl = makeTL(tim, words, meta.endHold);
const { wt, at, endOf } = tl;
loadFontList('myth', [['Caveat', 'caveat-latin-700-normal.woff2', '700'], ['Caveat', 'caveat-latin-500-normal.woff2', '500'], ['Anton', 'anton-latin-400-normal.woff2'],
  ['Kurenaido', 'zen-kurenaido-119-400-normal.woff2'], ['Kurenaido2', 'zen-kurenaido-116-400-normal.woff2'], ['Kurenaido3', 'zen-kurenaido-102-400-normal.woff2'],
  ['Cormorant Garamond', 'cormorant-garamond-latin-300-normal.woff2', '300'], ['Cormorant Garamond', 'cormorant-garamond-latin-400-italic.woff2', '400', 'italic']]);

const K = { paper: '#FBF8F1', grid: '#D4E3EC', margin: '#F3A6A0', ink: '#1E2A44', red: '#E4572E', green: '#2E9E6A', hl: 'rgba(255,224,90,0.75)', note: '#FFE98A', noteS: '#F2D865', tape: 'rgba(214,201,168,0.75)', mint: '#8FD3C1', lilac: '#B8B0CC' };
const HAND = "'Caveat', cursive", ANTON = "'Anton', sans-serif", JPH = "'Kurenaido','Kurenaido2','Kurenaido3', serif";

/** hand-drawn "boil": displacement noise that changes every 3 frames */
const Boil: React.FC = () => {
  const f = useCurrentFrame(); const seed = Math.floor(f / 3) % 7;
  return (
    <svg width={0} height={0} style={{ position: 'absolute' }}><defs>
      <filter id="boil" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.025" numOctaves={2} seed={seed} /><feDisplacementMap in="SourceGraphic" scale={5} /></filter>
      <filter id="rough"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={3} result="n" /><feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.2 1.6" result="m" /><feComposite in="SourceGraphic" in2="m" operator="in" /></filter>
    </defs></svg>
  );
};

const Paper: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill style={{ background: K.paper, backgroundImage: `linear-gradient(${K.grid} 2px, transparent 2px), linear-gradient(90deg, ${K.grid} 2px, transparent 2px)`, backgroundSize: '54px 54px', backgroundPosition: '-2px 10px' }}>
    <div style={{ position: 'absolute', left: 120, top: 0, bottom: 0, width: 3, background: K.margin }} />
    {children}
  </AbsoluteFill>
);

/** a stroke that draws itself between t0 and t0+d */
const Draw: React.FC<{ d: string; t: number; t0: number; dur?: number; c?: string; w?: number; fill?: string }> = ({ d, t, t0, dur = 0.5, c = K.ink, w = 8, fill = 'none' }) => {
  const k = R(t, t0, dur, 'out');
  if (k <= 0) return null;
  return <path d={d} fill={fill} fillOpacity={fill === 'none' ? 0 : k} stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - k} />;
};
/** handwritten text that writes on left to right */
const Write: React.FC<{ t: number; t0: number; x: number; y: number; size: number; c?: string; children: string; dur?: number; anchor?: 'start' | 'middle' | 'end'; font?: string; rot?: number }> =
  ({ t, t0, x, y, size, c = K.ink, children, dur, anchor = 'middle', font = HAND, rot = 0 }) => {
    const d = dur ?? Math.max(0.25, children.length * 0.035);
    const k = R(t, t0, d, 'lin');
    if (k <= 0) return null;
    const wEst = children.length * size * 0.42 * (font === JPH ? 2.3 : 1);
    const x0 = anchor === 'middle' ? x - wEst / 2 - 20 : anchor === 'end' ? x - wEst - 20 : x - 20;
    const id = `w${Math.round(x)}${Math.round(y)}${children.length}`;
    return (
      <g transform={`rotate(${rot} ${x} ${y})`}>
        <clipPath id={id}><rect x={x0} y={y - size * 1.1} width={(wEst + 50) * k} height={size * 1.5} /></clipPath>
        <text x={x} y={y} textAnchor={anchor} fontFamily={font} fontWeight={700} fontSize={size} fill={c} clipPath={`url(#${id})`}>{children}</text>
      </g>
    );
  };
const Highlight: React.FC<{ t: number; t0: number; x: number; y: number; w: number; h?: number; c?: string }> = ({ t, t0, x, y, w, h = 44, c = K.hl }) => {
  const k = R(t, t0, 0.3, 'out');
  return k > 0 ? <rect x={x} y={y} width={w * k} height={h} rx={10} fill={c} transform={`skewX(-8) rotate(-1 ${x} ${y})`} style={{ mixBlendMode: 'multiply' }} /> : null;
};

// ---------- intro ----------
const Intro: React.FC<SceneP> = ({ t }) => (
  <Paper>
    <Svg style={{ filter: 'url(#boil)' }}>
      <Highlight t={t} t0={wt('intro', 'Myth') + 0.15} x={250} y={600} w={290} h={70} c="rgba(228,87,46,0.25)" />
      <Highlight t={t} t0={wt('intro', 'fact') + 0.2} x={560} y={800} w={330} h={70} c="rgba(46,158,106,0.25)" />
      <Write t={t} t0={wt('intro', 'Myth') - 0.05} x={390} y={650} size={210} c={K.red} dur={0.35}>Myth</Write>
      <Write t={t} t0={wt('intro', 'or') - 0.05} x={760} y={640} size={130} dur={0.2}>or</Write>
      <Write t={t} t0={wt('intro', 'fact') - 0.05} x={720} y={850} size={210} c={K.green} dur={0.35}>Fact?</Write>
      <Write t={t} t0={wt('intro', 'Three') - 0.05} x={CX} y={1060} size={84} dur={0.9}>3 things about your throat</Write>
      {[0, 1, 2].map((i) => <Draw key={i} t={t} t0={wt('intro', 'throat') + i * 0.12} d={`M${320 + i * 170} 1180 l90 -4 l4 90 l-92 3 z`} w={7} />)}
      {[0, 1, 2].map((i) => <Write key={'n' + i} t={t} t0={wt('intro', 'throat') + 0.2 + i * 0.12} x={365 + i * 170} y={1250} size={64} c={K.red}>{String(i + 1)}</Write>)}
    </Svg>
  </Paper>
);

// ---------- the question card + answer stamp ----------
type QDef = { n: string; num: number; lines: string[]; ans: 'FACT' | 'MYTH'; doodle: React.FC<{ t: number }> };
const Stamp: React.FC<{ k: number; ans: 'FACT' | 'MYTH'; x: number; y: number }> = ({ k, ans, x, y }) => {
  if (k <= 0) return null;
  const c = ans === 'FACT' ? K.green : K.red;
  return (
    <div style={{ position: 'absolute', left: x - 220, top: y - 90, width: 440, height: 180, border: `12px solid ${c}`, borderRadius: 22, color: c, fontFamily: ANTON, fontSize: 140, lineHeight: '150px',
      display: 'flex', alignItems: 'center', justifyContent: 'center', letterSpacing: 8, transform: `rotate(${ans === 'FACT' ? -8 : 7}deg) scale(${lerp(2.4, 1, E(k))})`, opacity: clamp(k * 3) * 0.9, filter: 'url(#rough)' }}>{ans}</div>
  );
};
const Question: React.FC<{ q: QDef; t: number }> = ({ q, t }) => {
  const { n } = q;
  const slap = spr(t, 0.05, 12, 0.55);
  const thinkA = endOf(n, 0), thinkB = at(n, 1);
  const ans = R(t, thinkB - 0.08, 0.16, 'in');
  const up = R(t, at(n, 2) - 0.25, 0.6, 'io');
  const noteY = lerp(560, 300, up), noteS = lerp(1, 0.62, up);
  const ws = tl.WORDS[n].filter((w) => w.line === 0);
  const words0 = ws.slice(1); // drop the spoken number
  const per = Math.ceil(words0.length / q.lines.length);
  return (
    <Paper>
      <Svg style={{ filter: 'url(#boil)' }}><g transform="translate(540 1060) scale(1.22) translate(-540 -1060)"><q.doodle t={t} /></g></Svg>
      {/* the sticky note */}
      <div style={{ position: 'absolute', left: CX - 390, top: noteY, width: 780, height: 470, transformOrigin: '50% 0%',
        transform: `scale(${noteS * lerp(1.25, 1, clamp(slap, 0, 1.1))}) rotate(${-2.5 + (1 - clamp(slap)) * -6}deg)`, opacity: clamp(slap * 4) }}>
        <div style={{ position: 'absolute', inset: 0, background: K.note, boxShadow: '0 22px 30px rgba(60,50,20,0.18)', borderBottomRightRadius: 30 }} />
        <div style={{ position: 'absolute', left: 290, top: -26, width: 200, height: 56, background: K.tape, transform: 'rotate(3deg)' }} />
        <Svg style={{ left: -150, top: -200 } as React.CSSProperties}>
          <g transform="translate(150 200)">
            <text x={50} y={110} fontFamily={HAND} fontWeight={700} fontSize={84} fill={K.red}>#{q.num}</text>
            {q.lines.map((line, li) => {
              const t0 = (words0[li * per] || words0[0]).t - 0.05;
              return <Write key={li} t={t} t0={t0} x={390} y={230 + li * 100} size={94} dur={0.45}>{line}</Write>;
            })}
          </g>
        </Svg>
        <Stamp k={ans} ans={q.ans} x={560} y={400} />
      </div>
      {/* answer buttons + countdown, until the explanation starts */}
      <div style={{ position: 'absolute', inset: 0, opacity: 1 - up }}>
        {(['MYTH', 'FACT'] as const).map((b, i) => {
          const right = b === q.ans; const c = b === 'FACT' ? K.green : K.red;
          const on = right ? ans : 0;
          return (
            <div key={b} style={{ position: 'absolute', left: i ? 650 : 130, top: 1140, width: 300, height: 150, borderRadius: 24, border: `7px solid ${c}`, background: on > 0 ? c : 'rgba(255,255,255,0.6)',
              color: on > 0 ? '#fff' : c, fontFamily: ANTON, fontSize: 80, display: 'flex', alignItems: 'center', justifyContent: 'center', letterSpacing: 4,
              opacity: (R(t, 0.4 + i * 0.1, 0.3)) * (ans > 0 && !right ? 0.3 : 1), transform: `scale(${lerp(0.8, 1, spr(t, 0.4 + i * 0.1, 12, 0.6)) * (1 + 0.08 * Math.sin(Math.PI * on))})` }}>{b}{on > 0.5 ? ' ✓' : ''}</div>
          );
        })}
        {t > thinkA - 0.1 && t < thinkB + 0.1 && (() => {
          const k = clamp((t - thinkA) / (thinkB - thinkA)); const num = 3 - Math.min(2, Math.floor(k * 3));
          return (
            <Svg style={{ filter: 'url(#boil)' }}>
              <circle cx={CX} cy={1215} r={66} fill="none" stroke={K.grid} strokeWidth={10} />
              <circle cx={CX} cy={1215} r={66} fill="none" stroke={K.ink} strokeWidth={10} pathLength={1} strokeDasharray={1} strokeDashoffset={k} transform={`rotate(-90 ${CX} 1215)`} strokeLinecap="round" />
              <text x={CX} y={1245} textAnchor="middle" fontFamily={HAND} fontWeight={700} fontSize={90} fill={K.ink}>{num}</text>
            </Svg>
          );
        })()}
      </div>
    </Paper>
  );
};

// doodles for each answer (drawn after the note moves up; area y 720..1330)
const Label: React.FC<{ t: number; t0: number; x: number; y: number; text: string; ax: number; ay: number; c?: string }> = ({ t, t0, x, y, text, ax, ay, c = K.red }) => (
  <g>
    <Write t={t} t0={t0} x={x} y={y} size={72} c={c} dur={0.3}>{text}</Write>
    <Draw t={t} t0={t0 + 0.15} d={`M${x} ${y + 16} Q ${(x + ax) / 2 + 40} ${(y + ay) / 2} ${ax} ${ay} m -22 -4 l 22 4 l -6 -22`} c={c} w={6} dur={0.35} />
  </g>
);
const Cilia: React.FC<{ t: number; t0: number; y: number; droop?: number; n?: number }> = ({ t, t0, y, droop = 0, n = 15 }) => (
  <g>
    {Array.from({ length: n }, (_, i) => {
      const x = 200 + i * 48; const a = droop ? 40 * droop + 6 * Math.sin(t * 2 + i) : 26 * Math.sin(t * 9 - i * 0.6);
      const r = (a * Math.PI) / 180; const L = 70;
      return <Draw key={i} t={t} t0={t0 + i * 0.02} d={`M${x} ${y} Q ${x + L * 0.3 * Math.sin(r)} ${y - L * 0.6} ${x + L * Math.sin(r)} ${y - L * Math.cos(r)}`} w={7} dur={0.25} />;
    })}
    <Draw t={t} t0={t0} d={`M170 ${y + 6} L ${910} ${y + 6}`} w={7} />
  </g>
);
const D1: React.FC<{ t: number }> = ({ t }) => {
  const n = 'q1'; const t0 = at(n, 2);
  const flow = Math.max(0, t - wt(n, 'sweep')) * 160;
  return (
    <g>
      <Draw t={t} t0={wt(n, 'mucus') - 0.1} d="M170 1040 C 300 1010 420 1070 560 1040 S 800 1010 910 1040 L 910 1120 L 170 1120 Z" c={K.green} w={7} fill="rgba(143,211,193,0.55)" dur={0.6} />
      <Cilia t={t} t0={wt(n, 'cilia') - 0.15} y={1200} />
      {Array.from({ length: 6 }, (_, i) => { const k = R(t, wt(n, 'mucus') + 0.2 + i * 0.1, 0.25); const x = 220 + i * 120 + flow; return k > 0 && x < 980 ? <g key={i} transform={`translate(${x} 1075) scale(${k})`}><circle r={18} fill={K.lilac} stroke={K.ink} strokeWidth={5} /><circle cx={-6} cy={-3} r={3} fill={K.ink} /><circle cx={6} cy={-3} r={3} fill={K.ink} /></g> : null; })}
      <Label t={t} t0={wt(n, 'mucus')} x={300} y={900} text="mucus" ax={360} ay={1030} c={K.green} />
      <Label t={t} t0={wt(n, 'cilia')} x={760} y={1330} text="cilia" ax={640} ay={1200} />
      <Draw t={t} t0={wt(n, 'sweep')} d="M640 930 L 900 930 m -40 -26 l 40 26 l -40 26" w={9} c={K.ink} dur={0.35} />
      <Write t={t} t0={wt(n, 'sweep') + 0.1} x={770} y={900} size={58} dur={0.3}>swept out</Write>
      {t0 > 0 && null}
    </g>
  );
};
const D2: React.FC<{ t: number }> = ({ t }) => {
  const n = 'q2'; const slow = R(t, wt(n, 'slow') - 0.1, 0.8);
  const sun = wt(n, 'Dry') - 0.1, pl = wt(n, 'flights') - 0.1, ck = wt(n, 'days') - 0.1;
  return (
    <g>
      <Draw t={t} t0={sun} d="M270 860 m -55 0 a 55 55 0 1 0 110 0 a 55 55 0 1 0 -110 0" c={K.red} w={8} />
      {Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4; return <Draw key={i} t={t} t0={sun + 0.2 + i * 0.03} d={`M${270 + 75 * Math.cos(a)} ${860 + 75 * Math.sin(a)} L ${270 + 105 * Math.cos(a)} ${860 + 105 * Math.sin(a)}`} c={K.red} w={8} dur={0.15} />; })}
      <Write t={t} t0={sun + 0.3} x={270} y={1020} size={58}>dry air</Write>
      <Draw t={t} t0={pl} d="M460 870 L 640 850 Q 670 848 670 862 Q 668 876 640 876 L 460 880 Z M 560 858 L 520 790 L 548 790 L 610 856 M 560 878 L 525 940 L 553 940 L 612 878 M 470 870 L 455 830 L 478 830 L 500 866" w={7} />
      <Write t={t} t0={pl + 0.3} x={565} y={1020} size={58}>flights</Write>
      <Draw t={t} t0={ck} d="M820 860 m -60 0 a 60 60 0 1 0 120 0 a 60 60 0 1 0 -120 0 M 820 860 L 820 820 M 820 860 L 850 875" w={8} />
      <Write t={t} t0={ck + 0.3} x={820} y={1020} size={58}>long days</Write>
      <Cilia t={t} t0={wt(n, 'Dry') - 0.2} y={1260} droop={slow} />
      {slow > 0 && <Write t={t} t0={wt(n, 'slow')} x={860} y={1160} size={80} c={K.red} rot={-8}>zzz</Write>}
    </g>
  );
};
const D3: React.FC<{ t: number }> = ({ t }) => {
  const n = 'q3';
  const jp = wt(n, 'Japan') - 0.1, hm = wt(n, 'home') - 0.15, ug = wt(n, 'ugai') - 0.15;
  return (
    <g>
      <Draw t={t} t0={jp} d="M190 820 Q 300 800 410 820 M 205 860 L 395 860 M 240 820 L 245 1010 M 355 820 L 350 1010" c={K.red} w={12} dur={0.5} />
      <Write t={t} t0={jp + 0.2} x={300} y={1080} size={58}>Japan</Write>
      <Draw t={t} t0={hm} d="M600 900 L 700 820 L 800 900 M 620 885 L 620 1010 L 780 1010 L 780 885 M 680 1010 L 680 940 L 722 940 L 722 1010" w={8} dur={0.5} />
      <Write t={t} t0={hm + 0.2} x={700} y={1080} size={58}>every day</Write>
      <Write t={t} t0={ug} x={CX} y={1290} size={130} font={JPH} c={K.ink} dur={0.4}>うがい</Write>
      <Draw t={t} t0={ug + 0.3} d="M330 1200 C 330 1140 760 1130 770 1210 C 780 1300 330 1320 320 1230 C 316 1190 380 1160 440 1158" c={K.red} w={7} dur={0.5} />
    </g>
  );
};
const QS: QDef[] = [
  { n: 'q1', num: 1, lines: ['Your throat', 'cleans itself.'], ans: 'FACT', doodle: D1 },
  { n: 'q2', num: 2, lines: ['So it never', 'needs a hand.'], ans: 'MYTH', doodle: D2 },
  { n: 'q3', num: 3, lines: ['Gargling is only', "for when you're sick."], ans: 'MYTH', doodle: D3 },
];

const Product: React.FC<SceneP> = ({ t }) => {
  const n = 'product';
  const ph = spr(t, wt(n, 'Shibui') - 0.15, 11, 0.6);
  return (
    <Paper>
      <div style={{ position: 'absolute', left: 230, top: 330, width: 620, height: 720, background: '#fff', padding: 26, boxShadow: '0 20px 36px rgba(40,40,30,0.2)',
        transform: `rotate(${lerp(-12, 3, clamp(ph))}deg) scale(${lerp(1.3, 1, clamp(ph, 0, 1.1))})`, opacity: clamp(ph * 4) }}>
        <div style={{ width: 568, height: 600, overflow: 'hidden' }}><Img src={staticFile('img/01_hero_bottle_stone_countertop.jpg')} style={{ width: '100%', height: '100%', objectFit: 'cover', transform: 'scale(1.2)' }} /></div>
        <div style={{ position: 'absolute', left: 230, top: -26, width: 160, height: 52, background: K.tape, transform: 'rotate(-4deg)' }} />
      </div>
      <Svg style={{ filter: 'url(#boil)' }}>
        <Write t={t} t0={0.1} x={CX} y={290} size={70} dur={0.6}>{"That's the idea behind"}</Write>
        <Label t={t} t0={wt(n, 'salt') - 0.15} x={180} y={1180} text="sea salt" ax={300} ay={1000} />
        <Label t={t} t0={wt(n, 'tea') - 0.2} x={880} y={1160} text="green tea" ax={780} ay={980} c={K.green} />
        <Label t={t} t0={wt(n, 'mint') - 0.2} x={540} y={1290} text="+ mint" ax={540} ay={1080} c={K.green} />
        <Write t={t} t0={wt(n, '20-second') - 0.05} x={890} y={420} size={86} c={K.red} rot={10} dur={0.3}>20 sec!</Write>
        <Draw t={t} t0={wt(n, '20-second') + 0.2} d="M790 420 C 780 340 1000 330 1000 400 C 1000 470 800 480 780 420" c={K.red} w={6} dur={0.4} />
      </Svg>
    </Paper>
  );
};

const Cta: React.FC<SceneP> = ({ t }) => {
  const n = 'cta';
  return (
    <Paper>
      <Svg style={{ filter: 'url(#boil)' }}>
        <Write t={t} t0={wt(n, 'How') - 0.05} x={CX} y={480} size={100} dur={0.9}>How many did you</Write>
        <Write t={t} t0={wt(n, 'get') - 0.05} x={CX} y={590} size={100} dur={0.5}>get right?</Write>
        <Write t={t} t0={wt(n, 'right') + 0.1} x={CX} y={820} size={230} c={K.red} dur={0.4}>_ /3</Write>
        <Write t={t} t0={wt(n, 'Tell') - 0.05} x={CX} y={980} size={84} c={K.green} dur={0.7}>tell us in the comments</Write>
        <Draw t={t} t0={wt(n, 'comments')} d="M540 1020 C 520 1080 570 1110 540 1170 m -30 -26 l 30 26 l 26 -32" c={K.green} w={8} dur={0.4} />
      </Svg>
      <div style={{ position: 'absolute', top: 1220, width: W, textAlign: 'center', fontFamily: "'Cormorant Garamond', serif", fontWeight: 300, fontSize: 96, letterSpacing: 28, paddingLeft: 28, color: K.ink, opacity: R(t, 1.0, 0.5) }}>shibui</div>
      <div style={{ position: 'absolute', top: 1350, width: W, textAlign: 'center', fontFamily: "'Cormorant Garamond', serif", fontStyle: 'italic', fontSize: 52, color: '#5E7D67', opacity: R(t, 1.3, 0.5) }}>a shower for your throat</div>
    </Paper>
  );
};

/** handwritten captions: active word gets a highlighter swipe */
const Caps: React.FC<{ ws: Word[]; t: number }> = ({ ws, t }) => {
  const page = currentPage(pagesOf(ws, 3, 0.3), t, 0.5);
  if (!page) return null;
  return (
    <div style={{ position: 'absolute', left: 60, right: 60, top: 1400, textAlign: 'center' }}>
      {page.map((w, i) => {
        const on = t >= w.t - 0.03; const now = on && (i === page.length - 1 || t < page[i + 1].t - 0.03);
        return <span key={i} style={{ display: 'inline-block', margin: '0 10px', padding: '0 8px', fontFamily: HAND, fontWeight: 700, fontSize: 84, color: K.ink, opacity: on ? 1 : 0.3,
          background: now ? K.hl : 'transparent', borderRadius: 10, transform: now ? 'rotate(-1.5deg)' : undefined }}>{w.w.replace(/[,]$/, '')}</span>;
      })}
    </div>
  );
};
const capLines: Record<string, number[]> = { q1: [2], q2: [2], q3: [2], product: [0] };

const SCENES: Record<string, React.FC<SceneP>> = { intro: Intro, product: Product, cta: Cta };
QS.forEach((q) => { SCENES[q.n] = ({ t }) => <Question q={q} t={t} />; });
const page = (T = 14) => ({ ...TR.push(1, 0, T), out: (p: number) => ({ transform: `translateX(${-E(p) * 260}px) rotate(${-E(p) * 3}deg)`, filter: `brightness(${1 - 0.15 * E(p)})` }) });
const TRANS = { q1: page(), q2: page(), q3: page(), product: page(), cta: page() };
export const Myth: React.FC = () => (
  <>
    <Boil />
    <Composer tl={tl} scenes={SCENES} trans={TRANS} audio="v_myth.m4a" bg={K.paper}
      over={(n, t, pIn, pOut) => capLines[n] ? <div style={{ position: 'absolute', inset: 0, opacity: clamp(pIn * 2) * (1 - clamp(pOut * 2)) }}><Caps ws={tl.WORDS[n].filter((w) => capLines[n].includes(w.line))} t={t} /></div> : null} />
  </>
);
