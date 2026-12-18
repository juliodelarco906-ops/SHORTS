// monster (Ni Idea): the energy-drink crash. Real things: a 500 ml energy can (generic, no brand art), adenosine
// building up while awake and sitting in its receptors, caffeine fitting the same receptor and blocking it, the crash
// when caffeine clears, about 55 g of sugar in a 500 ml can vs the WHO's 50 g a day, caffeine's half-life of ~5 h.
import React from "react";
import { useScene } from "../../../src/engine";
import { Canvas, clamp, commentCard, dust, eout, G, glow, hash, lerp, rr, smooth, text } from "../../carga-80/scenes/CargaKit";
import { brain } from "../../sueno/scenes/Sueno";
import { ACC, back, burst, cam, counter, emoji, Faces, flash, HOT, shake, shout, sticker } from "../../voz/scenes/Pop";

const NEON = "120,255,60";
const ADE = "90,150,255";   // adenosine: blue
const CAF = "120,255,60";   // caffeine: the can's green

/** a tall energy can, black with neon claw-like slashes (generic), tilt in radians */
function can(g: G, cx: number, cy: number, h: number, tilt = 0, glowA = 0.5) {
  const w = h * 0.36;
  g.save(); g.translate(cx, cy); g.rotate(tilt);
  if (glowA > 0) glow(g, 0, 0, h * 0.8, NEON, glowA * 0.5);
  const b = g.createLinearGradient(-w / 2, 0, w / 2, 0); b.addColorStop(0, "#0a0a0a"); b.addColorStop(0.35, "#3a3a3a"); b.addColorStop(0.6, "#111"); b.addColorStop(1, "#000");
  g.fillStyle = b; rr(g, -w / 2, -h / 2, w, h, w * 0.12); g.fill();
  g.fillStyle = "#bfc3c8"; rr(g, -w / 2 + 6, -h / 2 - 8, w - 12, 22, 8); g.fill();
  g.strokeStyle = `rgb(${NEON})`; g.lineWidth = w * 0.07; g.lineCap = "round";
  for (let i = -1; i <= 1; i++) { g.beginPath(); g.moveTo(i * w * 0.2 - w * 0.06, -h * 0.22); g.quadraticCurveTo(i * w * 0.22 + w * 0.04, 0, i * w * 0.18, h * 0.2); g.stroke(); }
  g.font = `900 ${w * 0.2}px Inter, sans-serif`; g.fillStyle = `rgb(${NEON})`; g.textAlign = "center"; g.fillText("ENERGY", 0, h * 0.36);
  g.restore();
}

/** the player's own battery: pct 0..1, colour by level */
function battery(g: G, cx: number, cy: number, w: number, pct: number, f: number, dark: boolean) {
  const h = w * 0.45;
  g.strokeStyle = dark ? "#fff" : "#111"; g.lineWidth = 8; rr(g, cx - w / 2, cy - h / 2, w, h, 20); g.stroke();
  g.fillStyle = dark ? "#fff" : "#111"; rr(g, cx + w / 2 + 6, cy - h * 0.18, 16, h * 0.36, 6); g.fill();
  const col = pct > 0.5 ? NEON : pct > 0.2 ? ACC : HOT;
  g.fillStyle = `rgb(${col})`; rr(g, cx - w / 2 + 14, cy - h / 2 + 14, Math.max(8, (w - 28) * pct), h - 28, 10); g.fill();
  text(g, `${Math.round(pct * 100)}%`, cx, cy, h * 0.38, pct > 0.5 ? "#111" : dark ? "#fff" : "#111", 900);
  void f;
}

/** receptor slots along a membrane; occupied[i] = 0 empty, 1 adenosine, 2 caffeine */
function receptors(g: G, cx: number, y: number, n: number, occ: (i: number) => number, f: number) {
  const gap = 150, x0 = cx - ((n - 1) * gap) / 2;
  g.fillStyle = "rgba(255,255,255,0.12)"; g.fillRect(cx - 500, y + 30, 1000, 40);
  for (let i = 0; i < n; i++) {
    const x = x0 + i * gap;
    g.fillStyle = "#c06bff"; g.beginPath(); g.moveTo(x - 50, y + 40); g.lineTo(x - 50, y - 10); g.lineTo(x - 22, y - 10); g.arc(x, y - 10, 22, Math.PI, 0, true); g.lineTo(x + 50, y - 10); g.lineTo(x + 50, y + 40); g.fill();
    const o = occ(i);
    if (o === 1) { g.fillStyle = `rgb(${ADE})`; g.beginPath(); g.arc(x, y - 16, 20, 0, Math.PI * 2); g.fill(); }
    if (o === 2) { glow(g, x, y - 16, 40, CAF, 0.6); g.fillStyle = `rgb(${CAF})`; g.beginPath(); g.arc(x, y - 16 + Math.sin(f * 0.3 + i) * 2, 21, 0, Math.PI * 2); g.fill(); }
  }
}

// ---------------------------------------------------------------- scenes
/** hook, dark: the can slams in on frame 0, your battery shoots to 100 %; "horas": a clock spins two hours;
 *  "reventado": the battery crashes to 4 %, red, 💀; "química.": ⚗️ sticker. */
export const Hook: React.FC = () => {
  const { f, cue } = useScene();
  const est = cue("estudiar,"), hor = cue("horas"), rev = cue("reventado"), qui = cue("química.");
  const draw = (g: G) => {
    cam(g, f, [0, rev, qui], { kick: 0.09 });
    const drop = eout(-20, 10, f);
    can(g, 330 + shake(f, rev, 12), lerp(-300, 1000, drop), 560, -0.12, 0.6);
    const up = eout(6, est + 20, f), down = eout(rev - 6, rev + 10, f);
    battery(g, 770, 880, 300, clamp(lerp(0.3, 1, up) - down * 0.96, 0.04, 1), f, true);
    if (f > hor - 4 && f < rev) { const k = smooth(hor - 4, hor + 4, f); g.save(); g.globalAlpha = k; text(g, "+2 h", 770, 1060, 80, "#fff", 900); emoji(g, "⏰", 770, 1190, 110, f, hor); g.restore(); }
    emoji(g, "💀", 770, 1130, 170, f, rev, { out: qui - 4 });
    flash(g, f, rev, HOT, 0.4);
    sticker(g, "QUÍMICA ⚗️", 760, 1180, 60, f, qui, { bg: `rgb(${NEON})` });
    g.restore();
    dust(g, f, true, 18);
    g.restore();
    g.restore();
  };
  return <Canvas f={f} draw={draw} />;
};

/** presta, light: "cansar": 🥱; "energía?": a ⚡; "presta.": a receipt slides in: PRÉSTAMO ⚡ +100 %, a devolver: luego. */
export const Presta: React.FC = () => {
  const { f, cue, scene } = useScene();
  const can_ = cue("cansar"), ene = cue("energía?"), pre = cue("presta.");
  const draw = (g: G) => {
    cam(g, f, [ene, pre], { kick: 0.08 });
    emoji(g, "🥱", 330, 900, 220, f, scene.from, { out: pre - 8 }); void can_;
    emoji(g, "⚡", 750, 900, 220, f, ene, { out: pre - 8 });
    if (f > pre - 10) {
      const k = back(pre - 8, pre + 8, f);
      g.save(); g.translate(540, 1020); g.rotate(-0.05); g.scale(k, k);
      g.fillStyle = "rgba(0,0,0,0.25)"; rr(g, -280 + 12, -300 + 16, 560, 600, 16); g.fill();
      g.fillStyle = "#fff"; rr(g, -280, -300, 560, 600, 16); g.fill();
      text(g, "PRÉSTAMO", 0, -220, 64, "#111", 900);
      g.strokeStyle = "rgba(0,0,0,0.2)"; g.setLineDash([10, 10]); g.lineWidth = 3; g.beginPath(); g.moveTo(-240, -160); g.lineTo(240, -160); g.stroke(); g.setLineDash([]);
      text(g, "energía", -220, -90, 40, "#444", 600, "left"); text(g, "+100 %", 220, -90, 44, "#0a8a2a", 900, "right");
      text(g, "interés", -220, 0, 40, "#444", 600, "left"); text(g, "alto", 220, 0, 44, "#111", 900, "right");
      text(g, "a devolver", -220, 90, 40, "#444", 600, "left"); text(g, "luego 💀", 220, 90, 44, `rgb(${HOT})`, 900, "right");
      g.restore();
    }
    burst(g, 540, 1020, 360, f, pre);
    g.restore();
    g.restore();
  };
  return <Canvas f={f} draw={draw} />;
};

/** examen, dark: a desk lamp, the clock spinning through the evening, 👀 wide awake. */
export const Examen: React.FC = () => {
  const { f, cue, scene } = useScene();
  const des = cue("despierto");
  const draw = (g: G) => {
    cam(g, f, [des]);
    glow(g, 540, 1100, 520, "255,214,150", 0.35);
    g.fillStyle = "#3a2a1e"; g.fillRect(0, 1240, 1080, 220);
    g.fillStyle = "#f4f1e8"; g.save(); g.translate(540, 1290); g.rotate(-0.04); g.fillRect(-220, -60, 440, 120); g.restore();
    const hrs = 16 + clamp((f - scene.from) / 120) * 9;
    const hh = Math.floor(hrs) % 24, mm = Math.floor((hrs % 1) * 60);
    text(g, `${hh.toString().padStart(2, "0")}:${mm.toString().padStart(2, "0")}`, 540, 800, 150, "#fff", 900);
    emoji(g, "👀", 540, 1080, 180, f, des);
    sticker(g, "EXAMEN MAÑANA", 540, 640, 46, f, scene.from + 4, { bg: `rgb(${HOT})`, fg: "#fff" });
    dust(g, f, true, 18);
    g.restore();
    g.restore();
    g.restore();
  };
  return <Canvas f={f} draw={draw} />;
};

/** adenosina, light: the brain; blue adenosine dots pile up ("acumulando"); "adenosina.": a label; "sueño": a sleep
 *  bar fills, 😴. */
export const Adenosina: React.FC = () => {
  const { f, cue, scene } = useScene();
  const acu = cue("acumulando"), ade = cue("adenosina."), sue = cue("sueño");
  const draw = (g: G) => {
    cam(g, f, [ade, sue]);
    brain(g, 500, 1000, 1.05, f, 0);
    const n = Math.round(clamp((f - scene.from) / Math.max(1, sue - scene.from + 20)) * 120);
    for (let i = 0; i < n; i++) { const a = hash(i, 1) * Math.PI * 2, r = Math.sqrt(hash(i, 2)) * 220; const x = 500 + Math.cos(a) * r * 1.2, y = 960 + Math.sin(a) * r * 0.7; g.fillStyle = `rgb(${ADE})`; g.beginPath(); g.arc(x, y, 11, 0, Math.PI * 2); g.fill(); }
    sticker(g, "adenosina", 500, 700, 54, f, ade, { bg: `rgb(${ADE})`, fg: "#fff" });
    const lv = smooth(acu, sue + 10, f);
    g.strokeStyle = "#111"; g.lineWidth = 5; rr(g, 900, 760, 70, 480, 35); g.stroke();
    g.fillStyle = `rgb(${ADE})`; rr(g, 908, 768 + 464 * (1 - lv), 54, 464 * lv, 27); g.fill();
    emoji(g, "😴", 935, 1310, 110, f, sue);
    g.restore();
    g.restore();
  };
  return <Canvas f={f} draw={draw} />;
};

/** bloqueo, dark: receptors; caffeine (green) drops into every slot ("cafeína ... bloquea."), 🔒; adenosine (blue)
 *  piles up above, waiting ("acumulando, esperando fuera."). */
export const Bloqueo: React.FC = () => {
  const { f, cue } = useScene();
  const caf = cue("cafeína"), blo = cue("bloquea."), des = cue("desaparece."), acu = cue("acumulando,"), esp = cue("esperando");
  const draw = (g: G) => {
    cam(g, f, [blo, esp]);
    receptors(g, 540, 1180, 6, (i) => (f > caf + i * 6 ? 2 : 0), f);
    for (let i = 0; i < 6; i++) { const t0 = caf + i * 6 - 16; if (f > t0 && f < t0 + 16) { const y = lerp(700, 1164, eout(t0, t0 + 16, f)); g.fillStyle = `rgb(${CAF})`; g.beginPath(); g.arc(165 + i * 150, y, 21, 0, Math.PI * 2); g.fill(); } }
    emoji(g, "🔒", 540, 1330, 110, f, blo);
    const pile = Math.round(clamp((f - des + 10) / Math.max(1, esp + 40 - des)) * 70);
    for (let i = 0; i < pile; i++) { const x = 140 + hash(i, 3) * 800, y = 1080 - hash(i, 4) * 340 - Math.floor(i / 20) * 20; g.fillStyle = `rgb(${ADE})`; g.beginPath(); g.arc(x + Math.sin(f * 0.1 + i) * 4, y, 16, 0, Math.PI * 2); g.fill(); }
    sticker(g, "esperando fuera 😤", 540, 680, 50, f, esp, { bg: `rgb(${ADE})`, fg: "#fff" });
    void acu;
    dust(g, f, true, 14);
    g.restore();
    g.restore();
  };
  return <Canvas f={f} draw={draw} />;
};

/** bajon, light: caffeine leaves the slots, adenosine floods in ("golpe."); "bajón.": BAJÓN shout, the battery hits
 *  2 %; "55": a pile of sugar cubes counts up next to the WHO line at 50 g. */
export const Bajon: React.FC = () => {
  const { f, cue } = useScene();
  const caf = cue("cafeína"), gol = cue("golpe."), baj = cue("bajón."), cin = cue("55"), oms = cue("OMS");
  const draw = (g: G) => {
    const sugar = smooth(cin - 14, cin - 4, f);
    cam(g, f, [gol, baj, cin], { kick: 0.08 });
    if (sugar < 1) {
      g.save(); g.globalAlpha = 1 - sugar;
      g.fillStyle = "#1a1a1a"; rr(g, 60, 880, 960, 460, 40); g.fill();
      receptors(g, 540, 1180, 6, (i) => (f < caf + 10 + i * 3 ? 2 : f > gol - 4 + i * 2 ? 1 : 0), f);
      for (let i = 0; i < 40; i++) { const u = clamp((f - gol + 10 - (i % 6) * 2) / 14); const x = lerp(160 + hash(i, 3) * 760, 165 + (i % 6) * 150, u), y = lerp(960 - hash(i, 4) * 60, 1164, u); g.fillStyle = `rgb(${ADE})`; g.beginPath(); g.arc(x, y, 14, 0, Math.PI * 2); g.fill(); }
      shout(g, "BAJÓN", 540 + shake(f, baj, 18), 760, 150, f, baj, `rgb(${HOT})`, { rot: -0.06 });
      flash(g, f, baj, HOT, 0.35);
      g.restore();
    }
    if (sugar > 0) {
      g.save(); g.globalAlpha = sugar;
      const n = Math.round(clamp((f - cin + 4) / 50) * 14);
      for (let i = 0; i < n; i++) { const x = 300 + (i % 4) * 110, y = 1320 - Math.floor(i / 4) * 105; g.fillStyle = "#fff"; g.strokeStyle = "rgba(0,0,0,0.55)"; g.lineWidth = 4; rr(g, x - 48, y - 48, 96, 96, 12); g.fill(); g.stroke(); }
      counter(g, f, cin - 2, cin + 50, 0, 55, 820, 760, 140, `rgb(${HOT})`, { suffix: " g" });
      text(g, "de azúcar", 820, 860, 44, "#111", 800);
      const ok = smooth(oms - 6, oms + 6, f);
      if (ok > 0) { g.save(); g.globalAlpha = sugar * ok; g.strokeStyle = "#111"; g.lineWidth = 6; g.setLineDash([18, 12]); g.beginPath(); g.moveTo(200, 1040); g.lineTo(760, 1040); g.stroke(); g.setLineDash([]); text(g, "límite OMS: 50 g al día", 200, 1000, 36, "#111", 800, "left"); g.restore(); }
      g.restore();
    }
    g.restore();
    g.restore();
  };
  return <Canvas f={f} draw={draw} />;
};

/** truco, dark: ☀️ morning yes, 🌙 night no; "mitad,": a decay curve halving at 5 h; "destroza": 🌙 cracks, 😵. */
export const Truco: React.FC = () => {
  const { f, cue, scene } = useScene();
  const man = cue("mañana."), caf = cue("cafeína"), mit = cue("mitad,"), noc = cue("noche"), des = cue("destroza");
  const draw = (g: G) => {
    cam(g, f, [man, mit, des]);
    emoji(g, "☀️", 300, 760, 170, f, scene.from);
    emoji(g, "✅", 420, 850, 80, f, man + 6);
    emoji(g, "🌙", 780, 760, 170, f, noc);
    emoji(g, "❌", 900, 850, 80, f, des);
    // half-life curve
    const on = smooth(caf - 6, caf + 6, f);
    if (on > 0) {
      g.save(); g.globalAlpha = on;
      const x0 = 160, y0 = 1380, w = 760, h = 360;
      g.strokeStyle = "rgba(255,255,255,0.4)"; g.lineWidth = 3; g.beginPath(); g.moveTo(x0, y0 - h); g.lineTo(x0, y0); g.lineTo(x0 + w, y0); g.stroke();
      const upto = eout(caf, mit + 10, f);
      g.strokeStyle = `rgb(${CAF})`; g.lineWidth = 9; g.beginPath();
      for (let i = 0; i <= 100 * upto; i++) { const t = (i / 100) * 15, x = x0 + (t / 15) * w, y = y0 - h * Math.pow(0.5, t / 5); i ? g.lineTo(x, y) : g.moveTo(x, y); }
      g.stroke();
      if (f > mit - 4) { const k = smooth(mit - 4, mit + 6, f); g.globalAlpha = on * k; g.setLineDash([10, 10]); g.strokeStyle = "#fff"; g.lineWidth = 3; g.beginPath(); g.moveTo(x0 + w / 3, y0); g.lineTo(x0 + w / 3, y0 - h / 2); g.lineTo(x0, y0 - h / 2); g.stroke(); g.setLineDash([]); text(g, "5 h → la mitad", x0 + w / 3 + 20, y0 - h / 2 - 30, 38, "#fff", 800, "left"); }
      g.restore();
    }
    shout(g, "😵 0 sueño", 540, 1000, 70, f, des, `rgb(${HOT})`);
    dust(g, f, true, 14);
    g.restore();
    g.restore();
    g.restore();
  };
  return <Canvas f={f} draw={draw} />;
};

/** close, light: the can and the receipt stamped COBRADO; then the comment and share. */
export const Close: React.FC = () => {
  const { f, cue } = useScene();
  const pre = cue("presta,"), cob = cue("cobra."), com = cue("Comenta"), man = cue("mándaselo");
  const typed = Array.from("3 al día y sigo vivo 💀");
  const draw = (g: G) => {
    const out = smooth(com - 10, com + 6, f);
    if (out < 1) {
      cam(g, f, [pre, cob], { kick: 0.09 });
      g.globalAlpha = 1 - out;
      can(g, 300, 1020, 520, -0.1, 0.3);
      sticker(g, "PRESTADO", 760, 880, 56, f, pre, { bg: `rgb(${NEON})` });
      if (f > cob - 2) { const k = 1 + 0.7 * (1 - eout(cob - 2, cob + 6, f)); g.save(); g.translate(760, 1080 + shake(f, cob, 10)); g.rotate(-0.18); g.scale(k, k); g.strokeStyle = `rgb(${HOT})`; g.lineWidth = 10; rr(g, -190, -60, 380, 120, 16); g.stroke(); text(g, "COBRADO", 0, 4, 70, `rgb(${HOT})`, 900); g.restore(); }
      g.restore();
    }
    if (out > 0) { g.save(); g.globalAlpha = out; commentCard(g, 540, 820, 920, typed.slice(0, Math.floor(typed.length * eout(com, man - 10, f))).join(""), smooth(man - 10, man, f), false); g.restore(); }
    g.restore();
    g.restore();
  };
  return (<><Canvas f={f} draw={draw} /><Faces f={f} at={man} pick={3} slug="monster" /></>);
};
