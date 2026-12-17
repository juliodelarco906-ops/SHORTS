import React from "react";
import { interpolate } from "remotion";
import { GOLD, rnd, useT } from "./kit";

// Night on Lubang: a burning rice field, the tree line, a soldier backlit by the fire.
// fire: 0..1 intensity · soldierX: px · run: 0..1 (running pose) · flash: time of the shots or -1

const Palm: React.FC<{ x: number; y: number; h: number; seed: number; color: string; sway: number }> = ({ x, y, h, seed, color, sway }) => {
  const lean = (rnd(seed) - 0.5) * 90;
  const tx = x + lean, ty = y - h;
  const fronds = Array.from({ length: 9 }, (_, i) => {
    const a = (-170 + i * (160 / 8) + (rnd(seed * 3 + i) - 0.5) * 18) * (Math.PI / 180) + sway * 0.03;
    const len = h * (0.32 + rnd(seed + i * 7) * 0.14);
    const ex = tx + Math.cos(a) * len, ey = ty + Math.sin(a) * len * 0.55 + len * 0.42;
    const cx = tx + Math.cos(a) * len * 0.55, cy = ty + Math.sin(a) * len * 0.6 - len * 0.12;
    const leaflets = Array.from({ length: 10 }, (_, k) => {
      const u = (k + 1) / 11;
      const px = (1 - u) * (1 - u) * tx + 2 * (1 - u) * u * cx + u * u * ex;
      const py = (1 - u) * (1 - u) * ty + 2 * (1 - u) * u * cy + u * u * ey;
      const l = 30 * (1 - u * 0.6);
      return <path key={k} d={`M${px},${py} l${-l * 0.4},${l} M${px},${py} l${l * 0.4},${l}`} stroke={color} strokeWidth={4} />;
    });
    return (
      <g key={i}>
        <path d={`M${tx},${ty} Q${cx},${cy} ${ex},${ey}`} stroke={color} strokeWidth={9} fill="none" strokeLinecap="round" />
        {leaflets}
      </g>
    );
  });
  return (
    <g>
      <path d={`M${x - 10},${y} Q${x + lean * 0.3},${y - h * 0.5} ${tx - 5},${ty} L${tx + 5},${ty} Q${x + lean * 0.3 + 14},${y - h * 0.5} ${x + 10},${y} Z`} fill={color} />
      {fronds}
    </g>
  );
};

const Soldier: React.FC<{ x: number; y: number; run: number; t: number }> = ({ x, y, run, t }) => {
  const step = Math.sin(t * 16) * run;
  const bob = Math.abs(Math.sin(t * 16)) * 8 * run;
  const lean = run * 12;
  const c = "#050505";
  return (
    <g transform={`translate(${x},${y - bob}) rotate(${-lean})`}>
      {/* legs */}
      <path d={`M-10,-105 L${-14 - step * 30},0`} stroke={c} strokeWidth={20} strokeLinecap="round" />
      <path d={`M10,-105 L${14 + step * 30},0`} stroke={c} strokeWidth={20} strokeLinecap="round" />
      {/* puttees */}
      {/* body */}
      <path d="M-30,-200 Q-34,-150 -24,-100 L24,-100 Q34,-150 28,-200 Q0,-214 -30,-200 Z" fill={c} />
      {/* pack */}
      <rect x={18} y={-196} width={26} height={60} rx={6} fill={c} />
      {/* arm + rifle */}
      <path d={`M-22,-190 L${-40 + run * 10},-140`} stroke={c} strokeWidth={15} strokeLinecap="round" />
      <path d={`M${-70 + run * 20},-120 L${40 - run * 10},-230`} stroke={c} strokeWidth={8} strokeLinecap="round" />
      {/* head + field cap with neck flaps */}
      <circle cx={0} cy={-228} r={20} fill={c} />
      <path d="M-24,-236 Q0,-262 24,-236 L30,-232 L-30,-232 Z" fill={c} />
      <path d="M-22,-232 L-24,-208 L-14,-212 Z M22,-232 L24,-208 L14,-212 Z" fill={c} />
    </g>
  );
};

export const Jungle: React.FC<{ fire: number; soldierX?: number; run?: number; flash?: number; dim?: number }> = ({ fire, soldierX, run = 0, flash = -1, dim = 0 }) => {
  const t = useT();
  const flick = 0.85 + 0.15 * Math.sin(t * 23) * Math.sin(t * 7.3);
  const glow = fire * flick;
  // shots: three quick bursts after `flash`
  const shot = flash >= 0 ? [0, 0.22, 0.5].map((d) => Math.max(0, 1 - Math.abs(t - flash - d) / 0.06)).reduce((a, b) => Math.max(a, b), 0) : 0;
  const fx = 540, fy = 1220;
  return (
    <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
      <defs>
        <radialGradient id="sky" cx="50%" cy="58%" r="70%">
          <stop offset="0%" stopColor={`rgb(${70 + 120 * glow},${36 + 50 * glow},${18})`} />
          <stop offset="45%" stopColor="#14110f" />
          <stop offset="100%" stopColor="#0a0b0d" />
        </radialGradient>
        <radialGradient id="fireglow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffb347" stopOpacity={0.75 * glow} />
          <stop offset="60%" stopColor="#ff6a1a" stopOpacity={0.25 * glow} />
          <stop offset="100%" stopColor="#ff6a1a" stopOpacity={0} />
        </radialGradient>
        <linearGradient id="paddy" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={`rgb(${40 + 60 * glow},${32 + 30 * glow},${16})`} />
          <stop offset="100%" stopColor="#07090a" />
        </linearGradient>
        <filter id="blur18"><feGaussianBlur stdDeviation="18" /></filter>
        <filter id="blur6"><feGaussianBlur stdDeviation="6" /></filter>
      </defs>
      <rect width="1080" height="1920" fill="url(#sky)" />
      {/* stars */}
      {Array.from({ length: 70 }, (_, i) => (
        <circle key={i} cx={rnd(i) * 1080} cy={rnd(i + 99) * 700 + 80} r={rnd(i + 7) * 1.8 + 0.4} fill="#fff" opacity={(0.25 + 0.5 * rnd(i + 3)) * (0.6 + 0.4 * Math.sin(t * 2 + i))} />
      ))}
      {/* far tree line */}
      <g opacity={0.95}>
        {Array.from({ length: 34 }, (_, i) => (
          <circle key={i} cx={i * 34 - 20} cy={1010 - rnd(i + 40) * 60} r={50 + rnd(i + 41) * 40} fill="#0c100d" />
        ))}
        <rect x={0} y={1000} width={1080} height={80} fill="#0c100d" />
      </g>
      {/* palms, back */}
      {[90, 300, 820, 1000].map((x, i) => (
        <Palm key={i} x={x} y={1060} h={360 + rnd(i + 5) * 160} seed={i + 1} color="#0a0d0b" sway={Math.sin(t * 0.8 + i)} />
      ))}
      {/* rice paddy with perspective rows */}
      <rect x={0} y={1060} width={1080} height={860} fill="url(#paddy)" />
      {Array.from({ length: 26 }, (_, i) => {
        const x0 = -900 + i * 115;
        return <line key={i} x1={540 + (x0 - 540) * 0.08} y1={1060} x2={x0} y2={1920} stroke={`rgba(${120 + 100 * glow},${100 + 60 * glow},40,${0.18 + 0.2 * glow})`} strokeWidth={3} />;
      })}
      {Array.from({ length: 12 }, (_, i) => {
        const y = 1060 + Math.pow(i / 12, 1.8) * 860;
        return <line key={i} x1={0} y1={y} x2={1080} y2={y} stroke={`rgba(255,200,120,${0.05 + 0.1 * glow})`} strokeWidth={2} />;
      })}
      {/* fire */}
      {fire > 0.01 && (
        <g>
          <ellipse cx={fx} cy={fy - 40} rx={520} ry={360} fill="url(#fireglow)" />
          {Array.from({ length: 14 }, (_, i) => {
            const x = fx - 300 + i * 46 + Math.sin(t * 3 + i) * 8;
            const h = (120 + rnd(i + 60) * 180) * fire * (0.75 + 0.25 * Math.sin(t * (9 + i) + i));
            return <path key={i} d={`M${x - 34},${fy + 30} Q${x - 20},${fy - h * 0.5} ${x + Math.sin(t * 6 + i) * 14},${fy - h} Q${x + 20},${fy - h * 0.5} ${x + 34},${fy + 30} Z`} fill={i % 3 === 0 ? "#ffd27a" : "#ff7a1a"} opacity={0.85} filter="url(#blur6)" />;
          })}
          {/* smoke */}
          {Array.from({ length: 10 }, (_, i) => {
            const life = (t * 0.25 + rnd(i + 200)) % 1;
            return <circle key={i} cx={fx - 200 + rnd(i + 210) * 400 + life * 120} cy={fy - 200 - life * 700} r={90 + life * 160} fill="#2a2522" opacity={0.45 * (1 - life) * fire} filter="url(#blur18)" />;
          })}
          {/* embers */}
          {Array.from({ length: 60 }, (_, i) => {
            const life = (t * (0.35 + rnd(i + 300) * 0.4) + rnd(i + 301)) % 1;
            return <circle key={i} cx={fx - 300 + rnd(i + 302) * 600 + Math.sin(t * 3 + i) * 30 * life} cy={fy - life * 820} r={2 + rnd(i + 303) * 3} fill={GOLD} opacity={(1 - life) * fire} />;
          })}
        </g>
      )}
      {/* front foliage */}
      {[-40, 1110].map((x, i) => (
        <Palm key={i} x={x} y={1920} h={900} seed={i + 20} color="#030403" sway={Math.sin(t * 0.6 + i * 2)} />
      ))}
      {soldierX !== undefined && <Soldier x={soldierX} y={1300} run={run} t={t} />}
      {shot > 0 && (
        <g>
          <circle cx={1010} cy={1180} r={40 * shot} fill="#fff6d8" filter="url(#blur6)" />
          <rect width="1080" height="1920" fill="#fff3d0" opacity={0.12 * shot} />
        </g>
      )}
      <rect width="1080" height="1920" fill="#000" opacity={dim} />
    </svg>
  );
};

export const fireAt = (t: number, on: number, off: number) =>
  interpolate(t, [on, on + 0.6, off, off + 1.2], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
