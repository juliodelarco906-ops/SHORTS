// voz (Ni Idea): why your voice sounds wrong in a voice note. Real things: a WhatsApp-style voice-note bubble (green,
// play button, waveform, 0:07), air conduction (mouth -> air -> the listener's ear) and bone conduction (throat ->
// skull -> your own cochlea), bone passing the lows better, a phone mic hearing only the air.
import React from "react";
import { useScene } from "../../../src/engine";
import { Canvas, clamp, commentCard, dust, eout, G, glow, hash, lerp, rr, smooth, text } from "../../carga-80/scenes/CargaKit";
import { ACC, back, burst, bust, cam, emoji, Faces, flash, HOT, shake, shout, sticker } from "./Pop";

const WA = "#25D366";

/** a voice-note bubble: play button, waveform (played up to p), duration */
function note(g: G, cx: number, cy: number, w: number, p: number, f: number, o: { low?: number; tag?: string } = {}) {
  const h = w * 0.22;
  g.save(); g.fillStyle = "rgba(0,0,0,0.35)"; rr(g, cx - w / 2 + 8, cy - h / 2 + 12, w, h, h / 2); g.fill();
  g.fillStyle = "#DCF8C6"; rr(g, cx - w / 2, cy - h / 2, w, h, h / 2); g.fill();
  g.fillStyle = WA; g.beginPath(); g.arc(cx - w / 2 + h * 0.55, cy, h * 0.36, 0, Math.PI * 2); g.fill();
  g.fillStyle = "#fff"; g.beginPath(); g.moveTo(cx - w / 2 + h * 0.45, cy - h * 0.16); g.lineTo(cx - w / 2 + h * 0.72, cy); g.lineTo(cx - w / 2 + h * 0.45, cy + h * 0.16); g.fill();
  const x0 = cx - w / 2 + h * 1.1, x1 = cx + w / 2 - h * 0.9, n = 34;
  for (let i = 0; i < n; i++) {
    const x = lerp(x0, x1, i / (n - 1));
    const live = Math.abs(Math.sin(f * 0.25 + i * 0.7)) * (x - x0 < p * (x1 - x0) + 30 && x - x0 > p * (x1 - x0) - 60 ? 1 : 0.3);
    const amp = (0.25 + 0.75 * hash(i, 4)) * (0.5 + 0.5 * live) * (1 - (o.low ?? 0) * (0.6 * hash(i, 9)));
    g.fillStyle = x - x0 < p * (x1 - x0) ? "#128C7E" : "rgba(18,140,126,0.35)";
    rr(g, x - 4, cy - amp * h * 0.32, 8, amp * h * 0.64, 4); g.fill();
  }
  text(g, o.tag ?? "0:07", cx + w / 2 - h * 0.45, cy + h * 0.3, h * 0.2, "#667", 600);
  g.restore();
}

/** a head in profile facing right, simple and flat; the skull drawn when bone > 0 */
function head(g: G, x: number, y: number, s: number, bone: number, col = "#e8b894") {
  g.save(); g.translate(x, y); g.scale(s, s);
  g.fillStyle = col;
  g.beginPath(); g.moveTo(-40, 160); g.lineTo(-40, 120); g.bezierCurveTo(-120, 90, -130, -120, 0, -150); g.bezierCurveTo(110, -150, 130, -60, 120, -20);
  g.lineTo(150, 30); g.lineTo(118, 40); g.bezierCurveTo(125, 70, 110, 95, 70, 100); g.lineTo(60, 160); g.closePath(); g.fill();
  // ear
  g.fillStyle = "rgba(160,90,60,0.5)"; g.beginPath(); g.ellipse(-20, 0, 18, 30, 0, 0, Math.PI * 2); g.fill();
  if (bone > 0) {
    g.globalAlpha *= bone;
    g.fillStyle = "rgba(245,240,225,0.95)"; g.beginPath(); g.moveTo(-30, 90); g.bezierCurveTo(-100, 60, -105, -110, 0, -128); g.bezierCurveTo(95, -128, 110, -50, 100, -10); g.lineTo(108, 40); g.bezierCurveTo(100, 70, 80, 80, 50, 80); g.closePath(); g.fill();
    g.fillStyle = "#1a1a1a"; g.beginPath(); g.ellipse(55, -25, 22, 18, 0, 0, Math.PI * 2); g.fill();
    // cochlea: a small spiral by the ear
    g.strokeStyle = "#ff7a00"; g.lineWidth = 4; g.beginPath(); for (let a = 0; a < 12; a += 0.2) { const r = 2 + a * 1.4; const px = -20 + Math.cos(a) * r, py = Math.sin(a) * r; a ? g.lineTo(px, py) : g.moveTo(px, py); } g.stroke();
  }
  g.restore();
}

/** sound waves as arcs travelling from (x,y) to the right, a = 0..1 */
function waves(g: G, x: number, y: number, len: number, f: number, a: number, rgb: string, dir = 1) {
  if (a <= 0) return;
  g.save(); g.lineCap = "round";
  for (let k = 0; k < 5; k++) {
    const u = ((f * 0.02 + k / 5) % 1), r = 30 + u * len;
    g.strokeStyle = `rgba(${rgb},${a * (1 - u)})`; g.lineWidth = 8;
    g.beginPath(); g.arc(x, y, r, dir > 0 ? -0.5 : Math.PI - 0.5, dir > 0 ? 0.5 : Math.PI + 0.5); g.stroke();
  }
  g.restore();
}

/** an EQ: bars low to high; lowCut 0..1 removes the lows */
function eq(g: G, cx: number, cy: number, w: number, h: number, f: number, lowCut: number, lowBoost: number, dark: boolean) {
  const n = 16;
  for (let i = 0; i < n; i++) {
    const x = cx - w / 2 + (i + 0.5) * (w / n), low = 1 - i / (n - 1);
    let v = 0.35 + 0.35 * Math.abs(Math.sin(f * 0.18 + i * 0.9)) ;
    v *= 1 + lowBoost * low * 0.9; v *= 1 - lowCut * Math.max(0, low - 0.35) * 1.4;
    const hh = clamp(v, 0.04, 1) * h;
    g.fillStyle = low > 0.6 ? `rgb(${ACC})` : dark ? "rgba(255,255,255,0.75)" : "rgba(0,0,0,0.6)";
    rr(g, x - w / n * 0.35, cy - hh, w / n * 0.7, hh, 6); g.fill();
  }
  text(g, "graves", cx - w / 2 + w * 0.18, cy + 36, 30, dark ? "#fff" : "#111", 700);
  text(g, "agudos", cx + w / 2 - w * 0.18, cy + 36, 30, dark ? "#fff" : "#111", 700);
}

// ---------------------------------------------------------------- scenes
/** hook, dark: the phone screen with a voice note playing from frame 0. "serio": 😳; "cringe ... flipas.": CRINGE
 *  sticker, shake; "real.": a second note slides in with a "?" between them. */
export const Hook: React.FC = () => {
  const { f, cue } = useScene();
  const wa = cue("WhatsApp"), ser = cue("serio"), fli = cue("flipas."), real = cue("real.");
  const draw = (g: G) => {
    cam(g, f, [wa, fli, real]);
    // chat wallpaper
    g.fillStyle = "#0b141a"; rr(g, 140, 560, 800, 860, 50); g.fill();
    g.save(); g.globalAlpha = 0.06; for (let i = 0; i < 40; i++) emoji(g, ["🎧", "💬", "🎙️", "😂"][i % 4], 180 + (i % 8) * 100, 600 + Math.floor(i / 8) * 170, 40, 999, 0); g.restore();
    const y = lerp(1500, 980, eout(0, 16, f));
    note(g, 540 + shake(f, fli, 16), y, 680, clamp(f / 300), f);
    emoji(g, "😳", 820, 760, 150, f, ser, { out: real - 8 });
    sticker(g, "CRINGE", 330, 760, 86, f, fli, { bg: `rgb(${HOT})`, fg: "#fff", rot: -0.12, out: real - 8 });
    flash(g, f, fli);
    if (f > real - 8) { const k = smooth(real - 8, real + 6, f); g.save(); g.globalAlpha = k; note(g, 540, 1260, 560, 0.5, f, { tag: "tú" }); g.restore(); shout(g, "?", 900, 1120, 160, f, real, `rgb(${ACC})`); }
    g.restore();
    g.restore();
    g.restore();
  };
  return <Canvas f={f} draw={draw} />;
};

/** verdad, light: two notes, "la que oyes tú" and "la del audio"; "audio.": the audio one gets ✅ and grows;
 *  "demás.": three friends around it nod. */
export const Verdad: React.FC = () => {
  const { f, cue, scene } = useScene();
  const ver = cue("verdad?"), aud = cue("audio."), dem = cue("demás.");
  const draw = (g: G) => {
    cam(g, f, [aud, dem]);
    const win = smooth(aud - 4, aud + 10, f);
    g.save(); g.globalAlpha = 1 - 0.65 * win; note(g, 540, 760, lerp(620, 520, win), 0.6, f, { tag: "tú" }); text(g, "la que oyes tú", 540, 660, 34, "#555", 700); g.restore();
    note(g, 540, lerp(1060, 1020, win), lerp(620, 760, win), 0.6, f, { tag: "0:07" });
    text(g, "la del audio", 540, lerp(1170, 1180, win), 34, "#111", 800);
    shout(g, "?", 540, 900, 120, f, Math.max(scene.from + 2, ver - 6), `rgb(${ACC})`, { out: aud - 6 });
    emoji(g, "✅", 900, 960, 110, f, aud);
    burst(g, 540, 1020, 300, f, aud);
    for (let i = 0; i < 3; i++) { const k = back(dem - 2 + i * 4, dem + 10 + i * 4, f); if (k > 0) { g.save(); g.translate(260 + i * 280, 1360); g.scale(k, k); bust(g, 0, Math.sin(f * 0.2 + i) * 6, 90, ["#5b8def", "#f26d6d", "#9b6bf2"][i]); g.restore(); } }
    g.restore();
    g.restore();
  };
  return <Canvas f={f} draw={draw} />;
};

/** bus, dark: a bus window with street lights streaming past; you and two friends talking (speech bubbles). */
export const Bus: React.FC = () => {
  const { f, cue } = useScene();
  const hab = cue("hablas"), col = cue("colegas");
  const draw = (g: G) => {
    cam(g, f, [col]);
    g.fillStyle = "#1d2433"; rr(g, 100, 620, 880, 520, 40); g.fill();
    g.save(); rr(g, 100, 620, 880, 520, 40); g.clip();
    for (let i = 0; i < 10; i++) { const x = ((i * 220 - f * 9) % 2200 + 2200) % 2200 - 200; glow(g, x, 720, 90, "255,190,90", 0.6); g.fillStyle = "rgba(255,255,255,0.08)"; g.fillRect(x - 60, 900, 120, 240); }
    g.restore();
    g.strokeStyle = "#3a4152"; g.lineWidth = 22; rr(g, 100, 620, 880, 520, 40); g.stroke(); g.fillRect(530, 620, 22, 520);
    g.fillStyle = "#2b3345"; g.fillRect(60, 1140, 960, 300);
    const cols = ["#ffcc00", "#5b8def", "#f26d6d"];
    for (let i = 0; i < 3; i++) { const k = back(hab - 6 + i * 5, hab + 8 + i * 5, f); if (k <= 0) continue; g.save(); g.translate(250 + i * 290, 1250 + Math.sin(f * 0.3 + i) * 3); g.scale(k, k); bust(g, 0, 0, 120, cols[i]); g.restore(); }
    emoji(g, "🗣️", 250, 1050, 110, f, hab);
    emoji(g, "😂", 540, 1060, 100, f, col);
    emoji(g, "💀", 830, 1060, 100, f, col + 6);
    if (f > hab) { g.save(); g.globalAlpha = 0.9; waves(g, 300, 1130, 260, f, smooth(hab, hab + 10, f), ACC); g.restore(); }
    g.restore();
    g.restore();
  };
  return <Canvas f={f} draw={draw} />;
};

/** aire, light: you (left) and a friend (right) face to face; "boca": waves leave your mouth; "aire,": they cross;
 *  "oídos.": they enter her ear, which lights up; "ellos.": label "así te oyen". */
export const Aire: React.FC = () => {
  const { f, cue } = useScene();
  const boca = cue("boca,"), aire = cue("aire,"), oid = cue("oídos."), ell = cue("ellos.");
  const draw = (g: G) => {
    cam(g, f, [oid, ell]);
    head(g, 260, 1000, 1.1, 0);
    g.save(); g.translate(820, 1000); g.scale(-1.1, 1.1); head(g, 0, 0, 1, 0, "#c98f6b"); g.restore();
    const on = smooth(boca - 10, boca, f);
    waves(g, 420, 1010, lerp(120, 380, smooth(boca, aire + 10, f)), f, on, "60,120,255");
    if (f > aire - 4) { g.save(); g.globalAlpha = smooth(aire - 4, aire + 6, f); text(g, "aire", 560, 860, 40, "#3c78ff", 800); g.restore(); }
    const ear = smooth(oid - 4, oid + 6, f);
    if (ear > 0) { glow(g, 842, 1000, 90, "60,120,255", ear); burst(g, 842, 1000, 80, f, oid, "60,120,255"); }
    sticker(g, "así te oyen ellos", 540, 1380, 52, f, ell, { bg: "#3c78ff", fg: "#fff" });
    g.restore();
    g.restore();
  };
  return <Canvas f={f} draw={draw} />;
};

/** hueso, dark: the head turns to an x-ray; "vibración": the throat buzzes; "huesos ... cráneo": the vibration runs up
 *  the skull to the cochlea in orange; "graves.": the EQ shows the lows passing; "potente.": they swell, kick. */
export const Hueso: React.FC = () => {
  const { f, cue } = useScene();
  const den = cue("dentro."), vib = cue("vibración"), hue = cue("huesos"), cra = cue("cráneo"), gra = cue("graves."), pot = cue("potente.");
  const draw = (g: G) => {
    cam(g, f, [den, cra, pot], { kick: 0.08 });
    const xr = smooth(den - 8, den + 6, f);
    const eqOn = smooth(gra - 12, gra, f);
    g.save(); g.translate(lerp(540, 380, eqOn), lerp(1000, 900, eqOn)); g.scale(lerp(1.7, 1.15, eqOn), lerp(1.7, 1.15, eqOn));
    head(g, 0, 0, 1, xr, xr > 0.5 ? "rgba(120,170,255,0.35)" : "#e8b894");
    // throat buzz
    const th = smooth(vib - 6, vib + 4, f);
    if (th > 0) { for (let k = 0; k < 3; k++) { g.strokeStyle = `rgba(255,122,0,${th * (0.8 - k * 0.2)})`; g.lineWidth = 5; g.beginPath(); g.arc(20 + Math.sin(f) * 3, 130, 20 + k * 14, 0, Math.PI * 2); g.stroke(); } }
    // the path through the bone, drawn on
    const run = eout(hue - 6, cra + 14, f);
    if (run > 0) {
      g.strokeStyle = "#ff7a00"; g.lineWidth = 10; g.lineCap = "round"; g.setLineDash([22, 14]); g.lineDashOffset = -f * 3;
      g.beginPath(); g.moveTo(20, 130);
      const pts = [[20, 130], [30, 80], [10, 40], [-20, 0]];
      const segs = Math.floor(run * (pts.length - 1)); for (let i = 1; i <= segs; i++) g.lineTo(pts[i][0], pts[i][1]);
      g.stroke(); g.setLineDash([]);
      if (run > 0.95) glow(g, -20, 0, 50, "255,122,0", 0.9);
    }
    g.restore();
    if (eqOn > 0) { g.save(); g.globalAlpha = eqOn; eq(g, 760, 1240, 460, 380, f, 0, smooth(gra, pot + 10, f), true); g.restore(); }
    shout(g, "+ GRAVE", 760, 760, 70, f, pot, `rgb(${ACC})`, { rot: -0.08 });
    flash(g, f, pot, "255,122,0", 0.35);
    dust(g, f, true, 16);
    g.restore();
    g.restore();
  };
  return <Canvas f={f} draw={draw} />;
};

/** grabacion, light: a phone's mic; only air waves reach it. "graves": the EQ's lows fall away; "agudo": a pitch arrow
 *  up; "flojito.": the note shrinks; "Joder,": 🤡; "persona.": a stranger's silhouette with your waveform. */
export const Grabacion: React.FC = () => {
  const { f, cue } = useScene();
  const gra = cue("graba"), graves = cue("graves"), agu = cue("agudo"), flo = cue("flojito."), jod = cue("Joder,"), per = cue("persona.");
  const draw = (g: G) => {
    cam(g, f, [graves, jod, per]);
    // phone with mic at the bottom
    g.fillStyle = "#1c1c1e"; rr(g, 120, 640, 300, 600, 50); g.fill(); g.fillStyle = "#2c2c2e"; rr(g, 136, 656, 268, 568, 40); g.fill();
    g.fillStyle = "#ff3b30"; g.beginPath(); g.arc(270, 1100, 46 + 4 * Math.sin(f * 0.3), 0, Math.PI * 2); g.fill(); text(g, "REC", 270, 1100, 26, "#fff", 900);
    waves(g, 560, 900, 260, f, smooth(gra - 8, gra + 4, f), "60,120,255", -1);
    const cut = eout(graves - 4, graves + 14, f);
    eq(g, 700, 1360, 420, 280, f, cut, 0, false);
    if (cut > 0.5) { g.save(); g.globalAlpha = cut; g.strokeStyle = `rgb(${HOT})`; g.lineWidth = 10; g.beginPath(); g.moveTo(490, 1100); g.lineTo(650, 1380); g.stroke(); g.restore(); }
    shout(g, "↑ agudo", 700, 740, 64, f, agu, `rgb(${ACC})`, { out: jod - 6 });
    shout(g, "flojito", 700, 850, 52, f, flo, "#fff", { out: jod - 6 });
    emoji(g, "🤡", 700, 800, 160, f, jod, { out: per - 6 });
    if (f > per - 6) { const k = back(per - 4, per + 10, f); g.save(); g.translate(700, 880); g.scale(k, k); bust(g, 0, 0, 140, "#222", "#333"); text(g, "¿quién es este?", 0, -160, 36, "#111", 800); g.restore(); }
    g.restore();
    g.restore();
  };
  return <Canvas f={f} draw={draw} />;
};

/** truco, dark: headphones and a replay counter ticking up; "locutores": a studio mic; "youtubers": a red play
 *  button; "acostumbran.": ✅ and the counter stops. */
export const Truco: React.FC = () => {
  const { f, cue, scene } = useScene();
  const esc = cue("escucharte"), loc = cue("locutores"), you = cue("youtubers"), acos = cue("acostumbran.");
  const draw = (g: G) => {
    cam(g, f, [esc, acos]);
    emoji(g, "🎧", 540, 900, 260, f, scene.from + 2);
    const n = Math.floor(clamp((f - esc) / Math.max(1, acos - esc)) * 49) + 1;
    if (f > esc - 2) { const pop = 1 + 0.15 * Math.abs(Math.sin(f * 0.4)); g.save(); g.translate(540, 1140); g.scale(pop, pop); text(g, `x${n}`, 0, 0, 110, `rgb(${ACC})`, 900); g.restore(); }
    emoji(g, "🎙️", 230, 760, 140, f, loc);
    if (f > you - 2) { const k = back(you - 2, you + 10, f); g.save(); g.translate(850, 760); g.scale(k, k); g.fillStyle = "#ff0033"; rr(g, -90, -62, 180, 124, 36); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.moveTo(-24, -36); g.lineTo(40, 0); g.lineTo(-24, 36); g.fill(); g.restore(); }
    emoji(g, "✅", 540, 1330, 140, f, acos);
    burst(g, 540, 1330, 160, f, acos);
    dust(g, f, true, 16);
    g.restore();
    g.restore();
  };
  return <Canvas f={f} draw={draw} />;
};

/** close, light: the voice note with "tu voz real" (the audio one). Then the comment and share. */
export const Close: React.FC = () => {
  const { f, cue } = useScene();
  const aud = cue("audio,"), mun = cue("mundo."), com = cue("Comenta"), man = cue("mándaselo");
  const typed = Array.from("La odio con toda mi alma 😭😭");
  const draw = (g: G) => {
    const out = smooth(com - 10, com + 6, f);
    if (out < 1) {
      cam(g, f, [aud, mun]);
      g.globalAlpha = 1 - out;
      note(g, 540, 1000, 700, clamp(f / 120), f);
      sticker(g, "tu voz real", 540, 820, 56, f, aud, { bg: WA, fg: "#fff" });
      for (let i = 0; i < 5; i++) { const k = back(mun - 2 + i * 3, mun + 10 + i * 3, f); if (k > 0) { g.save(); g.translate(160 + i * 190, 1260); g.scale(k, k); bust(g, 0, 0, 80, ["#5b8def", "#f26d6d", "#9b6bf2", "#ffcc00", "#34c759"][i]); g.restore(); } }
      g.restore();
    }
    if (out > 0) { g.save(); g.globalAlpha = out; commentCard(g, 540, 820, 920, typed.slice(0, Math.floor(typed.length * eout(com, man - 10, f))).join(""), smooth(man - 10, man, f), false); g.restore(); }
    g.restore();
    g.restore();
  };
  return (<><Canvas f={f} draw={draw} /><Faces f={f} at={man} pick={1} slug="voz" /></>);
};
