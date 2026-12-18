// escalofrios (Ni Idea): chills from music. Real things: goosebumps (hair erection on the skin), dopamine
// (C8H11NO2: a catechol ring + an ethylamine chain), Salimpoor et al. 2011 (McGill, Montreal): PET with raclopride,
// dopamine release in the caudate during anticipation and in the nucleus accumbens at the peak.
import React from "react";
import { useScene } from "../../../src/engine";
import { Canvas, clamp, commentCard, dust, eout, G, glow, hash, lerp, rr, smooth, text } from "../../carga-80/scenes/CargaKit";
import { brain } from "../../sueno/scenes/Sueno";
import { ACC, back, burst, cam, emoji, Faces, flash, HOT, shake, shout, sticker } from "../../voz/scenes/Pop";

const DOP = "255,80,200";   // dopamine: magenta

/** a music player card: art, title, progress p (0..1) with a marked chorus at c */
function player(g: G, cx: number, cy: number, w: number, p: number, c: number, f: number, dark: boolean) {
  const h = w * 0.62;
  g.fillStyle = dark ? "#1c1c22" : "#fff"; rr(g, cx - w / 2, cy - h / 2, w, h, 36); g.fill();
  const art = h * 0.5;
  const gr = g.createLinearGradient(cx - w / 2 + 40, cy - h / 2 + 40, cx - w / 2 + 40 + art, cy - h / 2 + 40 + art); gr.addColorStop(0, "#ff5fa2"); gr.addColorStop(1, "#6a5cff");
  g.fillStyle = gr; rr(g, cx - w / 2 + 40, cy - h / 2 + 40, art, art, 20); g.fill();
  emoji(g, "🎵", cx - w / 2 + 40 + art / 2, cy - h / 2 + 40 + art / 2, art * 0.5, 999, 0);
  text(g, "tu canción", cx - w / 2 + 80 + art, cy - h / 2 + 40 + art * 0.35, 40, dark ? "#fff" : "#111", 800, "left");
  text(g, "favorita ❤️", cx - w / 2 + 80 + art, cy - h / 2 + 40 + art * 0.7, 34, dark ? "rgba(255,255,255,0.6)" : "#666", 600, "left");
  const bx = cx - w / 2 + 40, bw = w - 80, by = cy + h / 2 - 70;
  g.fillStyle = dark ? "rgba(255,255,255,0.2)" : "rgba(0,0,0,0.12)"; rr(g, bx, by, bw, 10, 5); g.fill();
  g.fillStyle = dark ? "#fff" : "#111"; rr(g, bx, by, bw * p, 10, 5); g.fill();
  g.beginPath(); g.arc(bx + bw * p, by + 5, 16, 0, Math.PI * 2); g.fill();
  g.fillStyle = `rgb(${DOP})`; g.beginPath(); g.moveTo(bx + bw * c, by - 10); g.lineTo(bx + bw * c - 14, by - 34); g.lineTo(bx + bw * c + 14, by - 34); g.fill();
  void f;
}

/** skin with hairs; bumps 0..1 raises the bumps and stands the hairs up */
function skin(g: G, cx: number, cy: number, w: number, h: number, bumps: number, f: number) {
  g.fillStyle = "#e8b894"; rr(g, cx - w / 2, cy - h / 2, w, h, 30); g.fill();
  for (let i = 0; i < 60; i++) {
    const x = cx - w / 2 + 30 + hash(i, 1) * (w - 60), y = cy - h / 2 + 40 + hash(i, 2) * (h - 60);
    const b = bumps * (0.7 + 0.3 * Math.sin(f * 0.4 + i));
    g.fillStyle = `rgba(190,120,90,${0.25 + 0.5 * b})`; g.beginPath(); g.arc(x, y, 6 + 10 * b, 0, Math.PI * 2); g.fill();
    const a = lerp(1.2, 0.1, b) * (hash(i, 3) > 0.5 ? 1 : -1);
    g.strokeStyle = "#5a3a2a"; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.sin(a) * 34, y - Math.cos(a) * 34); g.stroke();
  }
}

/** dopamine ball-and-stick: ring of 6 C with two OH, a chain C-C-N */
function dopamine(g: G, cx: number, cy: number, s: number, rot: number) {
  const at: [number, number, string][] = [];
  for (let i = 0; i < 6; i++) { const t = Math.PI / 6 + (i * Math.PI) / 3; at.push([Math.cos(t) * 60, Math.sin(t) * 60, "C"]); }
  at.push([-115, -66, "O"], [-115, 66, "O"], [120, 0, "C"], [180, -60, "C"], [250, -40, "N"]);
  const bonds: [number, number][] = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [3, 6], [2, 7], [0, 8], [8, 9], [9, 10]];
  g.save(); g.translate(cx, cy); g.rotate(rot); g.scale(s, s);
  g.strokeStyle = "#9a9aa2"; g.lineWidth = 12; for (const [i, j] of bonds) { g.beginPath(); g.moveTo(at[i][0], at[i][1]); g.lineTo(at[j][0], at[j][1]); g.stroke(); }
  for (const [x, y, e] of at) { g.fillStyle = e === "C" ? "#3a3a42" : e === "O" ? "#e8453c" : "#4a6cff"; g.beginPath(); g.arc(x, y, e === "C" ? 22 : 26, 0, Math.PI * 2); g.fill(); }
  g.restore();
}

/** magenta specks rising from (x,y) */
function specks(g: G, x: number, y: number, n: number, f: number, a: number, spread = 160) {
  if (a <= 0) return;
  g.save(); g.globalCompositeOperation = "lighter";
  for (let i = 0; i < n; i++) { const u = ((f * 0.02 + hash(i, 1)) % 1); const px = x + (hash(i, 2) - 0.5) * spread * (0.4 + u), py = y - u * 160; glow(g, px, py, 16, DOP, a * (1 - u)); }
  g.restore();
}

// ---------------------------------------------------------------- scenes
/** hook, dark: the player playing from frame 0; "gallina": the arm's skin with goosebumps rising; "drop.": flash and
 *  the hairs stand; "droga.": 💊; "Bueno,": 😏. */
export const Hook: React.FC = () => {
  const { f, cue } = useScene();
  const esc = cue("escalofrío"), gal = cue("gallina"), drop = cue("drop."), sol = cue("soltando"), bue = cue("Bueno,");
  const draw = (g: G) => {
    cam(g, f, [drop, sol], { kick: 0.09 });
    const sk = smooth(gal - 8, gal + 4, f);
    g.save(); g.globalAlpha = 1 - 0.85 * sk; player(g, 540, 960, 760, clamp(f / 260) * 0.7, 0.62, f, true); g.restore();
    if (sk > 0) { g.save(); g.globalAlpha = sk; skin(g, 540 + shake(f, drop, 12), 1000, 760, 520, eout(drop - 6, drop + 8, f), f); g.restore(); }
    flash(g, f, drop, DOP, 0.45);
    emoji(g, "🥶", 900, 700, 120, f, esc, { out: gal });
    emoji(g, "💊", 820, 720, 150, f, sol, { out: bue + 20 });
    emoji(g, "😏", 260, 720, 150, f, bue);
    g.restore();
    dust(g, f, true, 18);
    g.restore();
  };
  return <Canvas f={f} draw={draw} />;
};

/** droga, light: "Dopamina.": the molecule spins in with a burst; "comer,": 🍕; "ganar.": 🏆. */
export const Droga: React.FC = () => {
  const { f, cue, scene } = useScene();
  const dro = cue("droga?"), dop = cue("Dopamina."), com = cue("comer,"), gan = cue("ganar.");
  const draw = (g: G) => {
    cam(g, f, [dop, com, gan]);
    shout(g, "¿?", 540, 980, 200, f, scene.from, `rgb(${DOP})`, { out: dop - 4 }); void dro;
    if (f > dop - 4) { const k = back(dop - 2, dop + 12, f); g.save(); g.translate(540, 960); g.scale(k, k); dopamine(g, 0, 0, 1.2, f * 0.01); g.restore(); burst(g, 540, 960, 320, f, dop, DOP); }
    sticker(g, "DOPAMINA", 540, 700, 64, f, dop, { bg: `rgb(${DOP})`, fg: "#fff" });
    emoji(g, "🍕", 270, 1300, 140, f, com);
    emoji(g, "🏆", 810, 1300, 140, f, gan);
    g.restore();
    g.restore();
  };
  return <Canvas f={f} draw={draw} />;
};

/** cancion, dark: the player; the playhead creeps toward the chorus marker; "estribillo.": it pulses, about to hit. */
export const Cancion: React.FC = () => {
  const { f, cue, scene } = useScene();
  const fav = cue("favorita,"), est = cue("estribillo.");
  const draw = (g: G) => {
    cam(g, f, [fav, est]);
    const p = lerp(0.35, 0.58, clamp((f - scene.from) / Math.max(1, scene.to - scene.from)));
    player(g, 540, 980, 800, p, 0.62, f, true);
    const pulse = smooth(est - 6, est, f);
    if (pulse > 0) { glow(g, 540 - 360 + 720 * 0.62, 1130, 120 + 20 * Math.sin(f * 0.5), DOP, 0.7 * pulse); sticker(g, "ESTRIBILLO", 740, 720, 50, f, est, { bg: `rgb(${DOP})`, fg: "#fff" }); }
    emoji(g, "🎧", 300, 720, 120, f, fav);
    dust(g, f, true, 14);
    g.restore();
    g.restore();
  };
  return <Canvas f={f} draw={draw} />;
};

/** predice, light: the brain; "predice": a dotted arrow ahead along a little waveform; "espera,": the caudate glows,
 *  magenta specks start; "dopamina.": DOPAMINA ↑. */
export const Predice: React.FC = () => {
  const { f, cue } = useScene();
  const cer = cue("cerebro"), pre = cue("predice"), esp = cue("espera,"), dop = cue("dopamina.");
  const draw = (g: G) => {
    cam(g, f, [pre, dop]);
    brain(g, 520, 1030, 1.05, f, 0);
    const pr = smooth(pre - 6, pre + 10, f);
    if (pr > 0) { g.save(); g.globalAlpha = pr; g.strokeStyle = "#111"; g.lineWidth = 6; g.setLineDash([16, 12]); g.lineDashOffset = -f * 2; g.beginPath(); g.moveTo(260, 690); g.bezierCurveTo(420, 600, 640, 600, 820, 690); g.stroke(); g.setLineDash([]); emoji(g, "🔮", 860, 700, 90, f, pre); g.restore(); }
    const on = smooth(esp - 6, esp + 8, f);
    glow(g, 470, 980, 140, DOP, 0.6 * on);
    specks(g, 470, 980, 24, f, on);
    shout(g, "DOPAMINA ↑", 540, 1420, 76, f, dop, `rgb(${DOP})`);
    void cer;
    g.restore();
    g.restore();
  };
  return <Canvas f={f} draw={draw} />;
};

/** drop, dark: the playhead hits the marker ("momento,"): flash, shake, waveform blows up; "descarga,": a second
 *  burst in another zone (the accumbens); "eriza": the skin bristles, 🤯. */
export const Drop: React.FC = () => {
  const { f, cue } = useScene();
  const mom = cue("momento,"), sub = cue("subidón"), des = cue("descarga,"), cer = cue("cerebro."), eri = cue("eriza");
  const draw = (g: G) => {
    cam(g, f, [mom, sub, des, eri], { kick: 0.1 });
    // waveform bars blowing up on the drop
    const big = smooth(mom - 4, mom + 2, f);
    for (let i = 0; i < 30; i++) { const x = 130 + i * 28, a = (0.2 + 0.8 * Math.abs(Math.sin(f * 0.3 + i * 0.8))) * lerp(60, 360, big) * (1 - 0.5 * smooth(des - 10, des, f)); g.fillStyle = `rgba(${DOP},${0.4 + 0.6 * big})`; rr(g, x, 760 - a / 2, 16, a, 8); g.fill(); }
    flash(g, f, mom, DOP, 0.5);
    shout(g, "DROP", 540 + shake(f, mom, 18), 760, 150, f, mom, "#fff", { rot: -0.06, out: des - 6 });
    const br = smooth(des - 10, des, f) * (1 - smooth(eri - 8, eri, f));
    if (br > 0) { g.save(); g.globalAlpha = br; brain(g, 520, 1150, 0.8, f, 0); g.restore(); glow(g, 600, 1170, 110, DOP, br); burst(g, 600, 1170, 160, f, des, DOP); specks(g, 600, 1170, 30, f, br); }
    if (f > eri - 8) { g.save(); g.globalAlpha = smooth(eri - 8, eri, f); skin(g, 540, 1000, 820, 560, 1, f); g.restore(); emoji(g, "🤯", 540, 700, 160, f, eri); }
    void cer;
    dust(g, f, true, 16);
    g.restore();
    g.restore();
  };
  return <Canvas f={f} draw={draw} />;
};

/** estudio, light: a PET slice (a head outline with heat blobs), "2011" and "Montreal" labels, a dopamine trace that
 *  spikes at the peak. */
export const Estudio: React.FC = () => {
  const { f, cue, scene } = useScene();
  const y11 = cue("2011,"), mon = cue("Montreal"), esc = cue("escáneres,"), dop = cue("dopamina"), mom = cue("momentos.");
  const draw = (g: G) => {
    cam(g, f, [y11, mom]);
    sticker(g, "2011", 300, 680, 60, f, scene.from);
    sticker(g, "Montreal 🇨🇦", 720, 680, 50, f, mon, { bg: "#111", fg: "#fff" });
    const sc = smooth(esc - 6, esc + 6, f);
    if (sc > 0) {
      g.save(); g.globalAlpha = sc;
      g.fillStyle = "#0d0d18"; g.beginPath(); g.ellipse(540, 1000, 220, 260, 0, 0, Math.PI * 2); g.fill();
      for (const [x, y, r, c] of [[480, 980, 70, "255,200,0"], [600, 980, 70, "255,200,0"], [540, 1060, 60, DOP]] as [number, number, number, string][]) glow(g, x, y, r * (1 + 0.5 * smooth(dop - 4, mom, f)), c, 0.8);
      g.restore();
    }
    // trace
    const tr = smooth(dop - 6, dop + 4, f);
    if (tr > 0) {
      g.save(); g.globalAlpha = tr; g.strokeStyle = `rgb(${DOP})`; g.lineWidth = 8; g.beginPath();
      const upto = eout(dop - 4, mom + 10, f);
      for (let i = 0; i <= 100 * upto; i++) { const x = 140 + i * 8, spike = Math.exp(-Math.pow((i - 78) / 6, 2)); const y = 1400 - 30 * Math.sin(i * 0.3) * 0.3 - 220 * spike - i * 0.6; i ? g.lineTo(x, y) : g.moveTo(x, y); }
      g.stroke(); g.restore();
    }
    g.restore();
    g.restore();
  };
  return <Canvas f={f} draw={draw} />;
};

/** sorpresa, dark: a waveform with a gap of silence ("silencio,"), a key change arrow ("cambio,"), then 😱 and a hit
 *  on "sorpresa". */
export const Sorpresa: React.FC = () => {
  const { f, cue } = useScene();
  const fun = cue("funciona"), sil = cue("silencio,"), cam_ = cue("cambio,"), esp = cue("esperabas."), sor = cue("sorpresa");
  const draw = (g: G) => {
    cam(g, f, [sil, sor], { kick: 0.09 });
    for (let i = 0; i < 32; i++) {
      const x = 120 + i * 27; const gap = i >= 12 && i <= 17 && f > sil - 4;
      const amp = gap ? 4 : (0.25 + 0.75 * Math.abs(Math.sin(f * 0.25 + i * 0.7))) * (i > 17 && f > sor - 4 ? 380 : 200);
      g.fillStyle = gap ? "rgba(255,255,255,0.25)" : i > 17 ? `rgb(${DOP})` : "rgba(255,255,255,0.8)"; rr(g, x, 1000 - amp / 2, 16, amp, 8); g.fill();
    }
    sticker(g, "🤫 silencio", 420, 720, 46, f, sil);
    sticker(g, "↗ cambio", 760, 1300, 46, f, cam_, { bg: "#fff" });
    emoji(g, "😱", 820, 720, 140, f, esp);
    flash(g, f, sor, DOP, 0.45);
    void fun;
    dust(g, f, true, 14);
    g.restore();
    g.restore();
  };
  return <Canvas f={f} draw={draw} />;
};

/** close, light: headphones and the skin bristling once more; then the comment and share. */
export const Close: React.FC = () => {
  const { f, cue } = useScene();
  const esc = cue("escalofrío"), pre = cue("premiándote"), com = cue("Comenta"), man = cue("mándaselo");
  const typed = Array.from("Ese drop a las 3 de la mañana 🥶");
  const draw = (g: G) => {
    const out = smooth(com - 10, com + 6, f);
    if (out < 1) {
      cam(g, f, [esc, pre]);
      g.globalAlpha = 1 - out;
      skin(g, 540, 1050, 760, 460, 0.8, f);
      emoji(g, "🎧", 540, 760, 160, f, esc);
      sticker(g, "+ DOPAMINA 🏆", 540, 1340, 54, f, pre, { bg: `rgb(${DOP})`, fg: "#fff" });
      g.restore();
    }
    if (out > 0) { g.save(); g.globalAlpha = out; commentCard(g, 540, 820, 920, typed.slice(0, Math.floor(typed.length * eout(com, man - 10, f))).join(""), smooth(man - 10, man, f), false); g.restore(); }
    g.restore();
  };
  return (<><Canvas f={f} draw={draw} /><Faces f={f} at={man} pick={0} slug="escalofrios" /></>);
};
