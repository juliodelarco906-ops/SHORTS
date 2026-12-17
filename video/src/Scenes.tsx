import React from "react";
import { interpolate } from "remotion";
import { Jungle, fireAt } from "./Jungle";
import { at, ease, FONT, GOLD, INK, DIM, Label, Photo, rnd, useP, useT } from "./kit";

const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };

// ---------- 1. the hook: 1972, a soldier burns rice, shots, he runs into the jungle
export const SceneHook: React.FC = () => {
  const t = useT();
  const fire = fireAt(t, at("quema") - 4.8, 99);
  const runStart = at("huye");
  const run = interpolate(t, [runStart - 0.1, runStart + 0.2], [0, 1], clamp);
  const x = interpolate(t, [0, runStart], [690, 640], clamp) - Math.max(0, t - runStart) * 520;
  const yr = useP(0, 0.35, ease.back);
  return (
    <>
      <Jungle fire={fire} soldierX={x} run={run} flash={at("fuego") - 0.05} />
      <div style={{ position: "absolute", top: 560, width: 1080, textAlign: "center", fontFamily: FONT, fontWeight: 700, fontSize: 40, letterSpacing: "0.3em", color: GOLD, opacity: yr * interpolate(t, [at("soldado"), at("soldado") + 0.4], [1, 0.0], clamp) }}>
        ISLA DE LUBANG · FILIPINAS
      </div>
      <Label x={540} y={1560} align="center" text="Recreación" p={0.55} size={24} color={DIM} />
    </>
  );
};

// ---------- 2. the date: the war ended in 1945, this is 1972
export const SceneDate: React.FC = () => {
  const t = useT();
  const t0 = at("fecha");
  const roll = interpolate(t, [at("27") - 0.6, at("27") + 0.2], [0, 1], { ...clamp, easing: ease.inOut });
  const year = Math.round(1945 + 27 * roll);
  const p0 = useP(t0, 0.4);
  const tagP = useP(at("27"), 0.4, ease.back);
  const x0 = 170, x1 = 910;
  const xs = (y: number) => x0 + ((y - 1940) / 35) * (x1 - x0);
  return (
    <>
      <Jungle fire={0.25} dim={0.72} />
      <div style={{ position: "absolute", top: 640, width: 1080, textAlign: "center", fontFamily: FONT, fontWeight: 700, fontSize: 250, color: INK, letterSpacing: "-0.03em", opacity: p0, transform: `scale(${0.9 + 0.1 * p0})`, fontVariantNumeric: "tabular-nums" }}>
        {year}
      </div>
      <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, opacity: p0 }}>
        <line x1={x0} y1={1080} x2={x1} y2={1080} stroke="#555" strokeWidth={3} />
        {Array.from({ length: 36 }, (_, i) => (
          <line key={i} x1={xs(1940 + i)} y1={1080} x2={xs(1940 + i)} y2={i % 5 === 0 ? 1056 : 1068} stroke="#777" strokeWidth={i % 5 === 0 ? 3 : 2} />
        ))}
        <rect x={xs(1945)} y={1074} width={(xs(1972) - xs(1945)) * roll} height={12} fill={GOLD} />
        <circle cx={xs(1945)} cy={1080} r={14} fill={INK} />
        <circle cx={xs(1945 + 27 * roll)} cy={1080} r={14} fill={GOLD} />
        <text x={xs(1945)} y={1140} fill={INK} fontFamily="Figtree" fontWeight={700} fontSize={34} textAnchor="middle">1945</text>
        <text x={xs(1945)} y={1182} fill={DIM} fontFamily="Figtree" fontWeight={700} fontSize={24} letterSpacing="3" textAnchor="middle">FIN DE LA GUERRA</text>
        <text x={xs(1972)} y={1140} fill={GOLD} fontFamily="Figtree" fontWeight={700} fontSize={34} textAnchor="middle" opacity={roll}>1972</text>
      </svg>
      <div style={{ position: "absolute", top: 1240, width: 1080, textAlign: "center", fontFamily: FONT, fontWeight: 700, fontSize: 64, color: GOLD, opacity: tagP, transform: `scale(${0.8 + 0.2 * tagP})` }}>
        +27 años
      </div>
    </>
  );
};

// ---------- 3. who he is, where, the order
export const SceneOnoda: React.FC = () => {
  const t = useT();
  const t0 = at("llama");
  const tMap = at("isla", 2);
  const tOrder = at("orden");
  const pPhoto = useP(t0 - 0.1, 0.5);
  const toMap = interpolate(t, [tMap - 0.15, tMap + 0.35], [0, 1], { ...clamp, easing: ease.inOut });
  const toOrder = interpolate(t, [tOrder, tOrder + 0.45], [0, 1], { ...clamp, easing: ease.inOut });
  return (
    <>
      <div style={{ position: "absolute", inset: 0, background: "#101010" }} />
      {/* photo */}
      <div style={{ position: "absolute", inset: 0, opacity: pPhoto * (1 - toMap), transform: `translateY(${(1 - pPhoto) * 40}px) scale(${1 - 0.1 * toMap})` }}>
        <Photo src="img/onoda_young.jpg" t0={t0} t1={tMap} zoom={[1.02, 1.12]} style={{ left: 170, top: 560, width: 740, height: 900, borderRadius: 6, boxShadow: "0 30px 80px rgba(0,0,0,0.6)" }} />
        <Label x={170} y={1490} text="Hiroo Onoda · 1944" p={useP(at("Onoda") + 0.1, 0.4)} />
        <div style={{ position: "absolute", left: 170, top: 1480, width: 740 * useP(at("Onoda") + 0.1, 0.5), height: 2, background: GOLD }} />
      </div>
      {/* map */}
      <MapPH p={toMap * (1 - toOrder)} t={t} t0={tMap} />
      {/* the order */}
      <Order p={toOrder} t={t} lines={["NO RENDIRSE JAMÁS.", "NO QUITARSE LA VIDA."]} gold={at("jamás")} title="ORDEN · 1944" note="Recreación" />
    </>
  );
};

import data from "./data.json";
const MapPH: React.FC<{ p: number; t: number; t0: number }> = ({ p, t, t0 }) => {
  if (p <= 0.001) return null;
  const m = data.map;
  const [lx, ly] = m.lubang as [number, number];
  const z = interpolate(t, [t0 + 0.4, t0 + 2.2], [1, 2.1], { ...clamp, easing: ease.inOut });
  const pulse = (t * 1.2) % 1;
  return (
    <div style={{ position: "absolute", left: 0, top: 520, width: 1080, height: 1120, opacity: p, overflow: "hidden" }}>
      <svg viewBox="0 0 1080 1120" style={{ width: "100%", height: "100%" }}>
        <g transform={`translate(${lx},${ly}) scale(${z}) translate(${-lx},${-ly})`}>
          {Array.from({ length: 19 }, (_, i) => <line key={i} x1={0} y1={i * 60} x2={1080} y2={i * 60} stroke="rgba(255,255,255,0.04)" strokeWidth={1 / z} />)}
          {Array.from({ length: 19 }, (_, i) => <line key={"v" + i} x1={i * 60} y1={0} x2={i * 60} y2={1120} stroke="rgba(255,255,255,0.04)" strokeWidth={1 / z} />)}
          <path d={m.ph} fill="#2a2c2e" stroke="#6a6d70" strokeWidth={1.5 / z} />
          <circle cx={lx} cy={ly} r={(10 + 40 * pulse) / z} fill="none" stroke={GOLD} strokeWidth={3 / z} opacity={1 - pulse} />
          <circle cx={lx} cy={ly} r={9 / z} fill={GOLD} />
        </g>
      </svg>
      <Label x={lx + (540 - lx) * 0 + 40} y={ly - 20} text="Isla de Lubang" p={interpolate(t, [t0 + 0.6, t0 + 1], [0, 1], clamp)} color={GOLD} />
      <Label x={60} y={40} text="Filipinas" p={0.7} color={DIM} size={26} />
    </div>
  );
};

export const Order: React.FC<{ p: number; t: number; lines: string[]; gold: number; title: string; note?: string; tear?: number }> = ({ p, t, lines, gold, title, note, tear = 0 }) => {
  if (p <= 0.001) return null;
  const g = interpolate(t, [gold, gold + 0.4], [0, 1], { ...clamp, easing: ease.out });
  const paper: React.CSSProperties = { position: "absolute", left: 160, top: 640, width: 760, height: 760, background: "linear-gradient(170deg,#efe6cf,#d9cba8)", boxShadow: "0 40px 90px rgba(0,0,0,0.7)", borderRadius: 4 };
  const body = (
    <>
      <div style={{ position: "absolute", top: 60, left: 60, right: 60, fontFamily: FONT, fontWeight: 700, fontSize: 28, letterSpacing: "0.25em", color: "#6b5b3a" }}>{title}</div>
      <div style={{ position: "absolute", top: 104, left: 60, right: 60, height: 2, background: "#b8a57c" }} />
      {Array.from({ length: 5 }, (_, i) => <div key={i} style={{ position: "absolute", top: 520 + i * 34, left: 60, width: 640 - rnd(i) * 200, height: 10, background: "#c9b98f", borderRadius: 4 }} />)}
      {lines.map((l, i) => (
        <div key={i} style={{ position: "absolute", top: 180 + i * 120, left: 60, right: 60, fontFamily: FONT, fontWeight: 700, fontSize: 50, lineHeight: "60px", color: "#1d1912" }}>
          <span style={{ position: "relative" }}>
            {i === 0 && <span style={{ position: "absolute", left: -8, right: -8, bottom: 2, height: 22, background: GOLD, opacity: 0.85, transform: `scaleX(${g})`, transformOrigin: "left" }} />}
            <span style={{ position: "relative" }}>{l}</span>
          </span>
        </div>
      ))}
    </>
  );
  const rot = (1 - p) * -8;
  if (tear <= 0) {
    return (
      <div style={{ position: "absolute", inset: 0, opacity: p, transform: `translateY(${(1 - p) * 120}px) rotate(${rot}deg)` }}>
        <div style={paper}>{body}</div>
        {note && <Label x={540} y={1440} align="center" text={note} p={0.55} size={24} color={DIM} />}
      </div>
    );
  }
  // torn in two halves that fall apart
  const half = (side: 0 | 1) => (
    <div style={{ position: "absolute", inset: 0, clipPath: side === 0 ? "polygon(0 0, 52% 0, 47% 20%, 53% 40%, 46% 60%, 52% 80%, 48% 100%, 0 100%)" : "polygon(52% 0, 100% 0, 100% 100%, 48% 100%, 52% 80%, 46% 60%, 53% 40%, 47% 20%)", transform: `translate(${(side ? 1 : -1) * tear * 220}px, ${tear * tear * 900}px) rotate(${(side ? 1 : -1) * tear * 24}deg)`, opacity: 1 - tear * 0.6 }}>
      <div style={paper}>{body}</div>
    </div>
  );
  return <div style={{ position: "absolute", inset: 0 }}>{half(0)}{half(1)}</div>;
};

// ---------- 4. leaflets from the sky, then letters from his family; both "fake"
export const SceneLeaflets: React.FC = () => {
  const t = useT();
  const t0 = at("45");
  const tSky = at("cielo");
  const tHero = at("octavillas");
  const tTrick = at("truco");
  const tLetters = at("después");
  const tFalse = at("falsas");
  const hero = interpolate(t, [tHero, tHero + 0.6], [0, 1], { ...clamp, easing: ease.out });
  const tear1 = interpolate(t, [tTrick + 0.1, tTrick + 1.1], [0, 1], { ...clamp, easing: ease.inOut });
  const letterIn = interpolate(t, [tLetters + 0.6, tLetters + 1.2], [0, 1], { ...clamp, easing: ease.out });
  const tear2 = interpolate(t, [tFalse + 0.1, tFalse + 1.1], [0, 1], { ...clamp, easing: ease.inOut });
  const yearP = useP(t0, 0.35, ease.back);
  return (
    <>
      <Jungle fire={0} dim={0.35} />
      {/* falling papers */}
      {Array.from({ length: 46 }, (_, i) => {
        const start = tSky - 0.3 + rnd(i) * 3.5;
        const life = t - start;
        if (life < 0) return null;
        const y = -120 + life * (230 + rnd(i + 1) * 160);
        const x = rnd(i + 2) * 1080 + Math.sin(life * 2 + i) * 60;
        const r = Math.sin(life * 2.4 + i) * 50;
        const isLetter = t > tLetters + 0.3 && i % 2 === 0;
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: 70, height: isLetter ? 46 : 96, background: isLetter ? "#d8cfbd" : "#e9e2cf", transform: `rotate(${r}deg) rotateX(${Math.sin(life * 3 + i) * 60}deg)`, boxShadow: "0 6px 16px rgba(0,0,0,0.4)", opacity: 0.85 * (t < tLetters ? 1 : 0.6) }} />;
      })}
      <div style={{ position: "absolute", top: 560, width: 1080, textAlign: "center", fontFamily: FONT, fontWeight: 700, fontSize: 40, letterSpacing: "0.3em", color: GOLD, opacity: yearP * (1 - hero) }}>AGOSTO DE 1945</div>
      {/* hero leaflet */}
      {t < tLetters + 0.4 && (
        <div style={{ position: "absolute", inset: 0, opacity: interpolate(t, [tLetters, tLetters + 0.4], [1, 0], clamp) }}>
          <Leaflet p={hero} tear={tear1} t={t} gold={at("terminado")} />
        </div>
      )}
      {/* the family letter with a real family photo */}
      {letterIn > 0 && <Letter p={letterIn} tear={tear2} t={t} tFam={at("familia")} />}
    </>
  );
};

const Leaflet: React.FC<{ p: number; tear: number; t: number; gold: number }> = ({ p, tear, t, gold }) => {
  if (p <= 0) return null;
  const g = interpolate(t, [gold, gold + 0.4], [0, 1], clamp);
  const paper = (
    <div style={{ position: "absolute", left: 200, top: 600, width: 680, height: 900, background: "linear-gradient(175deg,#f1ead6,#d8ccac)", boxShadow: "0 40px 90px rgba(0,0,0,0.7)" }}>
      <div style={{ position: "absolute", top: 70, width: "100%", textAlign: "center", fontFamily: "IPAGothic, sans-serif", fontSize: 92, color: "#1b1712", writingMode: "horizontal-tb" }}>戦争は終った</div>
      <div style={{ position: "absolute", top: 210, left: 60, right: 60, height: 3, background: "#1b1712" }} />
      {Array.from({ length: 7 }, (_, c) => (
        <div key={c} style={{ position: "absolute", top: 250, right: 70 + c * 80, fontFamily: "IPAGothic, sans-serif", fontSize: 40, lineHeight: "46px", color: "#2b251c", writingMode: "vertical-rl", height: 420, overflow: "hidden", opacity: 0.85 }}>
          {"日本は八月十五日に降伏した兵士は山を下りよ".slice(c * 3, c * 3 + 9)}
        </div>
      ))}
      <div style={{ position: "absolute", bottom: 60, left: 60, right: 60, textAlign: "center", fontFamily: FONT, fontWeight: 700, fontSize: 40, color: "#1b1712" }}>
        <span style={{ position: "relative" }}>
          <span style={{ position: "absolute", left: -10, right: -10, bottom: 0, height: 18, background: GOLD, transform: `scaleX(${g})`, transformOrigin: "left" }} />
          <span style={{ position: "relative" }}>«LA GUERRA HA TERMINADO»</span>
        </span>
      </div>
    </div>
  );
  if (tear <= 0) return <div style={{ position: "absolute", inset: 0, transform: `translateY(${(1 - p) * -500}px) rotate(${(1 - p) * 20}deg) scale(${0.6 + 0.4 * p})` }}>{paper}<Label x={540} y={1530} align="center" text="Octavilla · recreación" p={0.55} size={24} color={DIM} /></div>;
  const half = (s: 0 | 1) => (
    <div style={{ position: "absolute", inset: 0, clipPath: s === 0 ? "polygon(0 0, 52% 0, 47% 25%, 53% 50%, 46% 75%, 51% 100%, 0 100%)" : "polygon(52% 0, 100% 0, 100% 100%, 51% 100%, 46% 75%, 53% 50%, 47% 25%)", transform: `translate(${(s ? 1 : -1) * tear * 240}px, ${tear * tear * 1000}px) rotate(${(s ? 1 : -1) * tear * 26}deg)` }}>
      {paper}
    </div>
  );
  return <div style={{ position: "absolute", inset: 0 }}>{half(0)}{half(1)}</div>;
};

const Letter: React.FC<{ p: number; tear: number; t: number; tFam: number }> = ({ p, tear, t, tFam }) => {
  const photoP = interpolate(t, [tFam - 0.2, tFam + 0.4], [0, 1], { ...clamp, easing: ease.out });
  const inner = (
    <>
      <div style={{ position: "absolute", left: 170, top: 1000, width: 740, height: 460, background: "#cfc5b0", boxShadow: "0 40px 90px rgba(0,0,0,0.7)" }}>
        <svg viewBox="0 0 740 460" style={{ position: "absolute", inset: 0 }}><path d="M0,0 L370,250 L740,0" fill="none" stroke="#a89a7c" strokeWidth={4} /></svg>
      </div>
      <div style={{ position: "absolute", left: 300, top: 1000 - 560 * photoP, width: 480, height: 640, background: "#f3efe6", padding: 18, boxSizing: "border-box", boxShadow: "0 20px 50px rgba(0,0,0,0.5)", transform: `rotate(${-3 * photoP}deg)` }}>
        <Photo src="img/onoda_1944.jpg" t0={tFam} t1={tFam + 3} zoom={[1, 1.06]} style={{ left: 18, top: 18, right: 18, bottom: 18 }} grade="sepia(0.35) contrast(1.05)" />
      </div>
      <Label x={540} y={1490} align="center" text="Foto real · con su hermano, 1944" p={photoP} size={26} color={DIM} />
    </>
  );
  if (tear <= 0) return <div style={{ position: "absolute", inset: 0, opacity: p, transform: `translateY(${(1 - p) * 200}px)` }}>{inner}</div>;
  const half = (s: 0 | 1) => (
    <div style={{ position: "absolute", inset: 0, clipPath: s === 0 ? "polygon(0 0, 52% 0, 47% 40%, 53% 60%, 48% 100%, 0 100%)" : "polygon(52% 0, 100% 0, 100% 100%, 48% 100%, 53% 60%, 47% 40%)", transform: `translate(${(s ? 1 : -1) * tear * 240}px, ${tear * tear * 1000}px) rotate(${(s ? 1 : -1) * tear * 22}deg)` }}>
      {inner}
    </div>
  );
  return <div style={{ position: "absolute", inset: 0 }}>{half(0)}{half(1)}</div>;
};

// ---------- 5. the comrades fall one by one
const Silhouette: React.FC = () => (
  <svg viewBox="0 0 200 260" style={{ position: "absolute", inset: 0, background: "linear-gradient(#2a2a2a,#1a1a1a)" }}>
    <circle cx={100} cy={100} r={44} fill="#3d3d3d" />
    <path d="M52,92 Q100,30 148,92 L156,98 L44,98 Z" fill="#454545" />
    <path d="M20,260 Q30,170 100,160 Q170,170 180,260 Z" fill="#3d3d3d" />
  </svg>
);

export const SceneComrades: React.FC = () => {
  const t = useT();
  const people = [
    { name: "Akatsu", src: "", ev: at("rinde"), tag: "1950 · se rinde" },
    { name: "Shimada", src: "", ev: at("muere"), tag: "1954 · muere" },
    { name: "Kozuka", src: "img/kozuka.jpg", ev: at("último"), tag: "1972 · muere" },
    { name: "Onoda", src: "img/onoda_young.jpg", ev: 1e9, tag: "" },
  ];
  const t0 = at("compañeros");
  const tSolo = at("solo");
  const alone = interpolate(t, [tSolo - 0.1, tSolo + 0.6], [0, 1], { ...clamp, easing: ease.inOut });
  const W = 210, H = 280, gap = 26;
  const x0 = (1080 - (4 * W + 3 * gap)) / 2;
  return (
    <>
      <Jungle fire={0} dim={0.6} />
      {people.map((p, i) => {
        const inP = interpolate(t, [t0 + i * 0.12, t0 + i * 0.12 + 0.5], [0, 1], { ...clamp, easing: ease.out });
        const gone = interpolate(t, [p.ev, p.ev + 0.5], [0, 1], clamp);
        const isOnoda = i === 3;
        const baseX = x0 + i * (W + gap), baseY = 860;
        const x = isOnoda ? interpolate(alone, [0, 1], [baseX, 540 - W * 0.9]) : baseX;
        const s = isOnoda ? 1 + 0.8 * alone : 1;
        const op = isOnoda ? inP : inP * (1 - alone * 0.85);
        return (
          <div key={i} style={{ position: "absolute", left: x, top: baseY + (1 - inP) * 60 - (isOnoda ? 120 * alone : 0), width: W, height: H, transform: `scale(${s})`, transformOrigin: "left top", opacity: op }}>
            <div style={{ position: "absolute", inset: 0, overflow: "hidden", borderRadius: 4, outline: isOnoda && alone > 0 ? `${3 / s}px solid ${GOLD}` : "1px solid #333", filter: gone > 0 ? `grayscale(1) brightness(${1 - 0.6 * gone})` : undefined }}>
              {p.src ? <Photo src={p.src} t0={t0} t1={tSolo + 1} zoom={[1.05, 1.1]} style={{ inset: 0 }} /> : <Silhouette />}
            </div>
            <div style={{ position: "absolute", top: H + 14, width: W, textAlign: "center", fontFamily: FONT, fontWeight: 700, fontSize: 30 / s, color: isOnoda ? GOLD : INK, letterSpacing: "0.06em", textTransform: "uppercase" }}>{p.name}</div>
            {gone > 0 && (
              <>
                <svg viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}><line x1={10} y1={H - 10} x2={10 + (W - 20) * gone} y2={H - 10 - (H - 20) * gone} stroke="#d7253a" strokeWidth={5} /></svg>
                <div style={{ position: "absolute", top: H + 54, width: W, textAlign: "center", fontFamily: FONT, fontWeight: 700, fontSize: 24, color: DIM, opacity: gone, textTransform: "uppercase", letterSpacing: "0.05em" }}>{p.tag}</div>
              </>
            )}
          </div>
        );
      })}
      <Label x={540} y={1560} align="center" text="Fotos reales de Kozuka y Onoda" p={0.5 * (1 - alone)} size={24} color={DIM} />
    </>
  );
};

// ---------- 6. 1974: a student looking for Onoda, a panda and the yeti
const Panda: React.FC = () => (
  <svg viewBox="0 0 200 200" style={{ width: "100%", height: "100%" }}>
    <circle cx={50} cy={50} r={30} fill="#111" /><circle cx={150} cy={50} r={30} fill="#111" />
    <ellipse cx={100} cy={110} rx={80} ry={72} fill="#f4f4f0" />
    <ellipse cx={68} cy={100} rx={20} ry={26} fill="#111" transform="rotate(-25 68 100)" /><ellipse cx={132} cy={100} rx={20} ry={26} fill="#111" transform="rotate(25 132 100)" />
    <circle cx={70} cy={98} r={6} fill="#fff" /><circle cx={130} cy={98} r={6} fill="#fff" />
    <ellipse cx={100} cy={135} rx={14} ry={10} fill="#111" />
    <path d="M88,152 Q100,162 112,152" stroke="#111" strokeWidth={4} fill="none" />
  </svg>
);
const Footprint: React.FC = () => (
  <svg viewBox="0 0 200 200" style={{ width: "100%", height: "100%" }}>
    <rect width={200} height={200} fill="#dfe6ec" />
    <ellipse cx={100} cy={122} rx={44} ry={64} fill="#9fb0bf" />
    {[[62, 54, 12], [84, 42, 13], [108, 40, 13], [130, 48, 12], [146, 64, 10]].map(([x, y, r], i) => <ellipse key={i} cx={x} cy={y} rx={r} ry={r * 1.2} fill="#9fb0bf" />)}
  </svg>
);

export const SceneSuzuki: React.FC = () => {
  const t = useT();
  const t0 = at("1974");
  const items = [
    { el: <Photo src="img/onoda_young.jpg" t0={t0} t1={t0 + 12} zoom={[1.1, 1.18]} style={{ inset: 0 }} />, at: at("Onoda", 4), name: "Onoda" },
    { el: <Panda />, at: at("panda"), name: "Un panda" },
    { el: <Footprint />, at: at("nieves"), name: "El yeti" },
  ];
  const tFind = at("encuentra");
  const find = interpolate(t, [tFind, tFind + 0.6], [0, 1], { ...clamp, easing: ease.inOut });
  const tNo = at("rinde", 2);
  const shake = t > tNo && t < tNo + 0.4 ? Math.sin((t - tNo) * 70) * 14 * (1 - (t - tNo) / 0.4) : 0;
  const yrP = useP(t0 - 0.1, 0.4, ease.back);
  const stud = useP(at("joven"), 0.5);
  const sup = useP(at("superior"), 0.5);
  const size = 270, gap = 36, x0 = (1080 - (3 * size + 2 * gap)) / 2;
  return (
    <>
      <Jungle fire={0} dim={0.55} />
      <div style={{ position: "absolute", top: 540, width: 1080, textAlign: "center", fontFamily: FONT, fontWeight: 700, fontSize: 150, color: GOLD, opacity: yrP * (1 - find), transform: `scale(${0.85 + 0.15 * yrP})` }}>1974</div>
      <Label x={540} y={730} align="center" text="Norio Suzuki · estudiante, 24 años" p={stud * (1 - find)} size={30} />
      {items.map((it, i) => {
        const p = interpolate(t, [it.at - 0.05, it.at + 0.45], [0, 1], { ...clamp, easing: ease.back });
        const isO = i === 0;
        const cx = x0 + i * (size + gap);
        const x = isO ? interpolate(find, [0, 1], [cx, 540 - size * 1.1]) : cx;
        const y = isO ? interpolate(find, [0, 1], [880, 720]) : 880 + find * find * 900;
        const s = isO ? 1 + 1.2 * find : 1;
        return (
          <div key={i} style={{ position: "absolute", left: x + (isO ? shake : 0), top: y, width: size, height: size, transform: `scale(${s * (0.6 + 0.4 * p)})`, transformOrigin: "left top", opacity: p * (isO ? 1 : 1 - find) }}>
            <div style={{ position: "absolute", inset: 0, borderRadius: 999, overflow: "hidden", outline: `${(isO ? 5 : 3) / s}px solid ${isO ? GOLD : "#555"}`, background: "#222" }}>{it.el}</div>
            <div style={{ position: "absolute", top: size + 16, width: size, textAlign: "center", fontFamily: FONT, fontWeight: 700, fontSize: 30 / s, color: INK, textTransform: "uppercase", letterSpacing: "0.06em", opacity: 1 - find }}>{it.name}</div>
          </div>
        );
      })}
      <Label x={540} y={1400} align="center" text="Solo se rendirá ante su superior" p={sup} color={GOLD} size={34} />
    </>
  );
};

// ---------- 7. the commander, now a bookseller, reads the order in the jungle
export const SceneCommander: React.FC = () => {
  const t = useT();
  const t0 = at("Japón");
  const tJungle = at("selva", 2);
  const tOrder = at("orden", 2);
  const toJ = interpolate(t, [tJungle - 0.3, tJungle + 0.4], [0, 1], { ...clamp, easing: ease.inOut });
  const orderP = interpolate(t, [tOrder - 0.1, tOrder + 0.5], [0, 1], { ...clamp, easing: ease.out });
  const lab = useP(at("comandante"), 0.4);
  const books = useP(at("libros") - 0.4, 0.6);
  return (
    <>
      <div style={{ position: "absolute", inset: 0, background: "#151210" }} />
      {/* bookshop */}
      <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, opacity: (0.3 + 0.7 * books) * (1 - toJ), transform: `scale(${1.04 + 0.06 * interpolate(t, [t0, tJungle], [0, 1], clamp)})` }}>
        {Array.from({ length: 6 }, (_, row) => {
          let x = 40;
          const els = [];
          for (let k = 0; x < 1040; k++) {
            const w = 26 + rnd(row * 50 + k) * 34, h = 150 + rnd(row * 50 + k + 9) * 50;
            const hue = [20, 30, 200, 0, 140, 40][Math.floor(rnd(row * 50 + k + 3) * 6)];
            els.push(<rect key={k} x={x} y={560 + row * 220 + (200 - h)} width={w - 4} height={h} fill={`hsl(${hue},${20 + rnd(k) * 25}%,${16 + rnd(k + 1) * 16}%)`} />);
            els.push(<rect key={"l" + k} x={x + 4} y={560 + row * 220 + (200 - h) + 20} width={w - 12} height={4} fill="rgba(232,180,76,0.35)" />);
            x += w;
          }
          return <g key={row}>{els}<rect x={20} y={760 + row * 220} width={1040} height={16} fill="#2b2118" /></g>;
        })}
        <rect width={1080} height={1920} fill="url(#vig)" />
        <defs><radialGradient id="vig" cx="50%" cy="55%" r="65%"><stop offset="40%" stopColor="#000" stopOpacity={0} /><stop offset="100%" stopColor="#000" stopOpacity={0.85} /></radialGradient></defs>
        {/* the man, a silhouette in a suit */}
        <g transform="translate(540,1520)" opacity={lab}>
          <path d="M-120,0 Q-110,-260 0,-280 Q110,-260 120,0 Z" fill="#0a0908" />
          <path d="M-20,-280 L0,-200 L20,-280 Z" fill="#cfc8bb" />
          <circle cx={0} cy={-340} r={60} fill="#0a0908" />
        </g>
      </svg>
      <Label x={540} y={1560} align="center" text="Mayor Yoshimi Taniguchi" p={lab * (1 - toJ)} size={34} />
      <Label x={540} y={1610} align="center" text="Ahora, librero" p={books * (1 - toJ)} size={28} color={GOLD} />
      {toJ > 0 && <div style={{ position: "absolute", inset: 0, opacity: toJ }}><Jungle fire={0} dim={0.25} /></div>}
      <Order p={orderP} t={t} lines={["LA GUERRA HA TERMINADO.", "CESE TODA ACTIVIDAD."]} gold={at("terminado", 2)} title="ORDEN · 9 MARZO 1974" note="Recreación" />
    </>
  );
};

// ---------- 8. the surrender, the real photo, 29 years
export const SceneEnd: React.FC = () => {
  const t = useT();
  const t0 = at("después", 2);
  const p = useP(t0 - 0.2, 0.6);
  const n = useP(at("29") - 0.1, 0.5, ease.back);
  const lab = useP(at("fusil") - 0.4, 0.5);
  return (
    <>
      <div style={{ position: "absolute", inset: 0, background: "#101010" }} />
      <div style={{ position: "absolute", inset: 0, opacity: p }}>
        <Photo src="img/marcos_onoda.jpg" t0={t0} t1={t0 + 5} zoom={[1.0, 1.22]} origin="62% 42%" style={{ left: 0, top: 640, width: 1080, height: 814 }} />
      </div>
      <div style={{ position: "absolute", top: 1490, width: 1080, textAlign: "center", fontFamily: FONT, fontWeight: 700, fontSize: 96, color: GOLD, opacity: n, transform: `scale(${0.8 + 0.2 * n})` }}>29 años</div>
      <Label x={540} y={1610} align="center" text="Manila, 11 de marzo de 1974 · foto real" p={lab} size={26} color={DIM} />
    </>
  );
};
