// tripas (Ni Idea): stomach rumbles. Real things: the migrating motor complex (in the fasting gut, a wave of
// contractions every ~90-120 min that sweeps food residue, fluid and gas onward), borborygmi (the sound of gas and fluid
// squeezed through the bowel), louder on an empty stomach.
import React from "react";
import { useScene } from "../../../src/engine";
import { Canvas, clamp, commentCard, dust, eout, G, glow, hash, lerp, rr, smooth, text } from "../../carga-80/scenes/CargaKit";
import { ACC, back, burst, bust, cam, emoji, Faces, flash, HOT, shake, shout, sticker } from "../../voz/scenes/Pop";

const GUT = "#f08a8a";

/** the gut as a thick winding tube; a peristaltic squeeze travels along it at u (0..1, or -1 for none); bubbles n */
function gut(g: G, cx: number, cy: number, s: number, u: number, f: number, bubbles: number, stomach = true) {
  const path: [number, number][] = [];
  for (let i = 0; i <= 200; i++) { const t = i / 200; const row = Math.floor(t * 4), v = (t * 4) % 1; const x = row % 2 ? lerp(300, -300, v) : lerp(-300, 300, v); const y = -150 + row * 110 + Math.sin(v * Math.PI) * 20; path.push([cx + x * s, cy + y * s]); }
  // stomach at the start
  if (stomach) { g.fillStyle = GUT; g.beginPath(); g.ellipse(cx - 330 * s, cy - 260 * s, 150 * s, 100 * s, -0.4, 0, Math.PI * 2); g.fill(); }
  g.lineCap = "round"; g.lineJoin = "round";
  g.strokeStyle = "#c95e5e"; g.lineWidth = 92 * s; g.beginPath(); path.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke();
  g.strokeStyle = GUT; g.lineWidth = 76 * s; g.stroke();
  // the squeeze: a narrowing ring
  if (u >= 0) { const k = Math.min(200, Math.floor(u * 200)); const [x, y] = path[k]; g.fillStyle = "#b04a4a"; g.beginPath(); g.ellipse(x, y, 18 * s, 50 * s, 0, 0, Math.PI * 2); g.fill(); glow(g, x, y, 90 * s, "255,214,10", 0.5); }
  // gas bubbles and fluid ahead of the squeeze
  for (let i = 0; i < bubbles; i++) {
    const t = ((hash(i, 1) + f * 0.004) % 1); const k = Math.floor(t * 200); const [x, y] = path[k];
    g.fillStyle = "rgba(255,255,255,0.85)"; g.beginPath(); g.arc(x + (hash(i, 2) - 0.5) * 30 * s, y + (hash(i, 3) - 0.5) * 30 * s, (8 + hash(i, 4) * 14) * s, 0, Math.PI * 2); g.fill();
  }
  return path;
}

/** a classroom in an exam: rows of desks with students seen from behind; turn 0..1 heads turn round */
function exam(g: G, f: number, turn: number) {
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) {
    const x = 200 + c * 230, y = 820 + r * 200, s = 0.8 + r * 0.15;
    g.fillStyle = "#b58b5b"; rr(g, x - 90 * s, y + 40 * s, 180 * s, 40 * s, 8); g.fill();
    const t = turn * (hash(r * 4 + c, 5) > 0.3 ? 1 : 0);
    bust(g, x, y, 90 * s, ["#5b8def", "#f26d6d", "#9b6bf2", "#34c759"][(r + c) % 4], t > 0.5 ? "#e8b894" : "#3a2a1e");
    if (t > 0.5) { g.fillStyle = "#111"; g.beginPath(); g.arc(x - 12 * s, y - 14 * s, 5, 0, Math.PI * 2); g.arc(x + 12 * s, y - 14 * s, 5, 0, Math.PI * 2); g.fill(); }
  }
  void f;
}

// ---------------------------------------------------------------- scenes
/** hook, dark: the exam room from frame 0, dead still; "repente,": the screen shakes; "rugiendo": GRRRR; "dinosaurio.":
 *  🦖; "hambre.": 🍔 crossed out. */
export const Hook: React.FC = () => {
  const { f, cue } = useScene();
  const sil = cue("silencio"), rep = cue("repente,"), rug = cue("rugiendo"), din = cue("dinosaurio."), ham = cue("hambre.");
  const draw = (g: G) => {
    cam(g, f, [rug, din], { kick: 0.1 });
    g.save(); g.translate(shake(f, rug, 16, 30), 0);
    exam(g, f, smooth(din, din + 10, f));
    g.restore();
    sticker(g, "🤫 EXAMEN", 540, 640, 54, f, Math.min(sil, 6), { bg: "#fff", out: rug - 6 });
    shout(g, "GRRRRR", 540, 700, 150, f, rug, `rgb(${HOT})`, { rot: -0.08 });
    emoji(g, "🦖", 860, 1340, 170, f, din);
    flash(g, f, rug, HOT, 0.3);
    if (f > ham - 4) { emoji(g, "🍔", 240, 1340, 140, f, ham); emoji(g, "❌", 240, 1340, 170, f, ham + 6); }
    void rep;
    g.restore();
    dust(g, f, true, 14);
    g.restore();
  };
  return <Canvas f={f} draw={draw} />;
};

/** limpieza, light: "ruido?": 🔊 ?; "intestino": the gut appears; "limpieza.": 🧹 sweeps along it, sparkles. */
export const Limpieza: React.FC = () => {
  const { f, cue, scene } = useScene();
  const rui = cue("ruido?"), int = cue("intestino");
  const draw = (g: G) => {
    cam(g, f, [int], { kick: 0.09 });
    emoji(g, "🔊", 540, 980, 200, f, scene.from + 2, { out: int - 6 }); shout(g, "?", 700, 860, 120, f, rui, `rgb(${ACC})`, { out: int - 6 });
    if (f > int - 6) {
      const k = back(int - 6, int + 8, f); g.save(); g.translate(540, 1000); g.scale(k, k); g.translate(-540, -1000);
      const path = gut(g, 540, 1040, 1, -1, f, 0, false);
      const u = clamp((f - int) / 70); const [x, y] = path[Math.floor(u * 200)];
      emoji(g, "🧹", x, y - 60, 120, f, int);
      for (let i = 0; i < 6; i++) emoji(g, "✨", x - 80 - i * 50 + Math.sin(f * 0.3 + i) * 10, y - 20 + Math.cos(i) * 30, 40, f, int + i * 3);
      g.restore();
    }
    g.restore();
    g.restore();
  };
  return <Canvas f={f} draw={draw} />;
};

/** clase, dark: a clock racing, the last snack long gone; "comer,": 🍽️ empty; "clase.": 📚. */
export const Clase: React.FC = () => {
  const { f, cue, scene } = useScene();
  const com = cue("comer,"), cla = cue("clase.");
  const draw = (g: G) => {
    cam(g, f, [com, cla]);
    const h = 8 + clamp((f - scene.from) / 90) * 5;
    text(g, `${Math.floor(h)}:${String(Math.floor((h % 1) * 60)).padStart(2, "0")}`, 540, 820, 170, "#fff", 900);
    emoji(g, "🍽️", 330, 1150, 150, f, com);
    emoji(g, "📚", 750, 1150, 150, f, cla);
    sticker(g, "0 comida", 330, 1320, 44, f, com + 6, { bg: `rgb(${HOT})`, fg: "#fff" });
    dust(g, f, true, 14);
    g.restore();
    g.restore();
  };
  return <Canvas f={f} draw={draw} />;
};

/** ola, light: the stomach empties ("vacía,"); a timer 1:30-2:00 h; "contracciones": the squeeze travels down the gut
 *  pushing everything; "comida,", "líquido,", "gas": 🍞 💧 💨 tagged on. */
export const Ola: React.FC = () => {
  const { f, cue } = useScene();
  const est = cue("estómago"), med = cue("media"), hor = cue("horas,"), emp = cue("empieza"), con = cue("contracciones"), del = cue("delante."), com = cue("comida,"), liq = cue("líquido,"), gas = cue("gas.");
  const draw = (g: G) => {
    cam(g, f, [emp, del]);
    const u = f > con - 10 ? ((f - con + 10) / 140) % 1 : -1;
    gut(g, 560, 1090, 0.95, u, f, f > con ? 14 : 0);
    sticker(g, "⏱ cada 1,5-2 h", 540, 650, 50, f, med, { bg: "#111", fg: "#fff" });
    emoji(g, "🍞", 230, 1440, 90, f, com); emoji(g, "💧", 540, 1440, 90, f, liq); emoji(g, "💨", 850, 1440, 90, f, gas);
    void est; void hor;
    g.restore();
    g.restore();
  };
  return <Canvas f={f} draw={draw} />;
};

/** burbujas, dark: a close-up of one bend; the squeeze pushes bubbles through ("burbujas."); "rugido.": BLOP BLOP and
 *  sound rings; "borborigmo.": the word as a sticker. */
export const Burbujas: React.FC = () => {
  const { f, cue } = useScene();
  const apr = cue("apretados"), bur = cue("burbujas."), rug = cue("rugido."), bor = cue("borborigmo.");
  const draw = (g: G) => {
    cam(g, f, [bur, rug, bor], { kick: 0.09 });
    g.save(); g.translate(540, 1000); g.scale(2.2, 2.2); g.translate(-540, -1000);
    gut(g, 540, 1080, 1, ((f * 0.008) % 1), f, f > bur - 10 ? 40 : 10, false);
    g.restore();
    if (f > rug - 4) { for (let k = 0; k < 3; k++) { const u = ((f - rug) * 0.03 + k / 3) % 1; g.strokeStyle = `rgba(255,255,255,${1 - u})`; g.lineWidth = 6; g.beginPath(); g.arc(540, 1000, 80 + u * 380, 0, Math.PI * 2); g.stroke(); } }
    shout(g, "BLOP", 300, 760, 90, f, rug, "#fff", { rot: -0.1 });
    shout(g, "BLOP", 780, 1260, 90, f, rug + 8, "#fff", { rot: 0.1 });
    sticker(g, "BORBORIGMO 🤓", 540, 1400, 54, f, bor);
    void apr;
    g.restore();
    g.restore();
  };
  return <Canvas f={f} draw={draw} />;
};

/** vacio, light: two stomachs, full (muffled, small rings) and empty (big rings); "sonido.": the empty one's rings
 *  blast out; "Joder,": the class turns round, 😳; "examen.": 💀. */
export const Vacio: React.FC = () => {
  const { f, cue, scene } = useScene();
  const est = cue("estómago"), com = cue("comida"), son = cue("sonido."), jod = cue("Joder,"), exa = cue("examen.");
  const draw = (g: G) => {
    cam(g, f, [son, jod]);
    const cls = smooth(jod - 8, jod + 2, f);
    if (cls < 1) {
      g.save(); g.globalAlpha = 1 - cls;
      for (const [x, full, label] of [[300, true, "lleno"], [780, false, "vacío"]] as [number, boolean, string][]) {
        g.fillStyle = GUT; g.beginPath(); g.ellipse(x, 1000, 170, 120, -0.3, 0, Math.PI * 2); g.fill();
        if (full) for (let i = 0; i < 14; i++) emoji(g, ["🍞", "🍝", "🥦"][i % 3], x - 110 + (i % 5) * 55, 960 + Math.floor(i / 5) * 45, 44, 999, 0);
        const amp = full ? 0.4 : smooth(com, son + 6, f) + 0.4;
        for (let k = 0; k < 3; k++) { const u = ((f - scene.from) * 0.025 + k / 3) % 1; g.strokeStyle = `rgba(20,20,20,${(1 - u) * amp * 0.7})`; g.lineWidth = 5; g.beginPath(); g.arc(x, 1000, 150 + u * 160 * amp, 0, Math.PI * 2); g.stroke(); }
        text(g, label, x, 1260, 44, "#111", 800);
      }
      shout(g, "🔊🔊🔊", 780, 720, 70, f, son, "#111");
      void est;
      g.restore();
    }
    if (cls > 0) { g.save(); g.globalAlpha = cls; g.fillStyle = "#101010"; g.fillRect(0, 548, 1080, 900); exam(g, f, 1); g.restore(); emoji(g, "😳", 540, 700, 150, f, jod); emoji(g, "💀", 860, 700, 120, f, exa); }
    g.restore();
    g.restore();
  };
  return <Canvas f={f} draw={draw} />;
};

/** truco, dark: 🍌 a snack before, 💧 sips of water, ✅. */
export const Truco: React.FC = () => {
  const { f, cue, scene } = useScene();
  const tru = cue("truco,"), sor = cue("sorbos.");
  const draw = (g: G) => {
    cam(g, f, [tru, sor]);
    sticker(g, "EL TRUCO", 540, 680, 60, f, scene.from);
    emoji(g, "🍌", 330, 1000, 200, f, tru + 20);
    emoji(g, "🥤", 750, 1000, 200, f, sor - 10);
    for (let i = 0; i < 3; i++) emoji(g, "💧", 680 + i * 70, 1220, 60, f, sor + i * 5);
    emoji(g, "✅", 540, 1330, 110, f, sor + 20);
    dust(g, f, true, 14);
    g.restore();
    g.restore();
  };
  return <Canvas f={f} draw={draw} />;
};

/** close, light: the gut with the broom again ("limpiando."); then the comment and share. */
export const Close: React.FC = () => {
  const { f, cue } = useScene();
  const tro = cue("troleando."), lim = cue("limpiando."), com = cue("Comenta"), man = cue("mándaselo");
  const typed = Array.from("En el minuto de silencio 💀💀");
  const draw = (g: G) => {
    const out = smooth(com - 10, com + 6, f);
    if (out < 1) {
      cam(g, f, [tro, lim]);
      g.globalAlpha = 1 - out;
      const path = gut(g, 540, 1040, 0.9, -1, f, 0, false);
      const u = clamp((f - lim) / 60); const [x, y] = path[Math.floor(u * 200)];
      emoji(g, "🤡", 860, 700, 120, f, tro, { out: lim });
      emoji(g, "🧹", x, y - 60, 120, f, lim);
      sticker(g, "LIMPIANDO ✨", 540, 1400, 54, f, lim);
      g.restore();
    }
    if (out > 0) { g.save(); g.globalAlpha = out; commentCard(g, 540, 820, 920, typed.slice(0, Math.floor(typed.length * eout(com, man - 10, f))).join(""), smooth(man - 10, man, f), false); g.restore(); }
    g.restore();
  };
  return (<><Canvas f={f} draw={draw} /><Faces f={f} at={man} pick={1} slug="tripas" /></>);
};
