// gordo (Ni Idea): the maths of Spain's Christmas lottery. Real things: 100,000 numbers (00000-99999), a 20 EUR
// décimo, 1 in 100,000, about 70 % of sales returned as prizes, the first prize of 400,000 EUR per décimo and 20 %
// tax above 40,000 EUR (328,000 EUR left), cave paintings around 45,000-50,000 years old. The ticket is generic.
import React from "react";
import { useScene } from "../../../src/engine";
import { Canvas, clamp, coin, commentCard, dust, eout, G, glow, hash, lerp, rr, smooth, text } from "../../carga-80/scenes/CargaKit";
import { ACC, back, burst, cam, counter, emoji, Faces, flash, HOT, shake, shout, sticker } from "../../voz/scenes/Pop";

const GOLD = "255,196,40";

/** a lottery ball with a number */
function ball(g: G, x: number, y: number, r: number, label: string, gold = false) {
  const b = g.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.1, x, y, r);
  if (gold) { b.addColorStop(0, "#fff6c8"); b.addColorStop(1, "#d79a12"); } else { b.addColorStop(0, "#ffffff"); b.addColorStop(1, "#b9b9c2"); }
  g.fillStyle = b; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  g.font = `800 ${r * 0.62}px Inter, sans-serif`; g.fillStyle = "#222"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(label, x, y + 1);
}

/** the drum: a golden sphere cage spinning, balls tumbling inside */
function drum(g: G, cx: number, cy: number, r: number, f: number, speed = 1) {
  glow(g, cx, cy, r * 1.6, GOLD, 0.25);
  const rot = f * 0.04 * speed;
  for (let i = 0; i < 26; i++) {
    const a = hash(i, 1) * Math.PI * 2 + rot * (0.6 + hash(i, 2)), rr2 = Math.sqrt(hash(i, 3)) * r * 0.8;
    ball(g, cx + Math.cos(a) * rr2, cy + Math.sin(a) * rr2 * 0.9 + r * 0.15, 34, String(Math.floor(hash(i, 5) * 99999)).padStart(5, "0").slice(0, 2));
  }
  g.strokeStyle = `rgba(${GOLD},0.95)`; g.lineWidth = 8;
  g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.stroke();
  for (let k = 0; k < 6; k++) { const a = rot + (k * Math.PI) / 6; g.lineWidth = 5; g.beginPath(); g.ellipse(cx, cy, Math.abs(Math.cos(a)) * r, r, 0, 0, Math.PI * 2); g.stroke(); }
  g.fillStyle = `rgb(${GOLD})`; g.fillRect(cx - 12, cy + r, 24, 90); rr(g, cx - 140, cy + r + 80, 280, 30, 12); g.fill();
}

/** a generic décimo: cream paper, a red band, a 5-digit number and the price */
function ticket(g: G, cx: number, cy: number, w: number, num: string, rot = 0) {
  const h = w * 0.55;
  g.save(); g.translate(cx, cy); g.rotate(rot);
  g.fillStyle = "rgba(0,0,0,0.35)"; rr(g, -w / 2 + 10, -h / 2 + 14, w, h, 14); g.fill();
  g.fillStyle = "#f5ecd7"; rr(g, -w / 2, -h / 2, w, h, 14); g.fill();
  g.fillStyle = "#c8102e"; g.fillRect(-w / 2, -h / 2 + h * 0.1, w, h * 0.16);
  text(g, "SORTEO DE NAVIDAD", 0, -h / 2 + h * 0.18, h * 0.09, "#fff", 900);
  text(g, num, 0, h * 0.06, h * 0.3, "#1a1a1a", 900);
  text(g, "20 €", w * 0.36, h * 0.36, h * 0.12, "#c8102e", 900);
  text(g, "DÉCIMO", -w * 0.33, h * 0.36, h * 0.09, "#555", 800);
  g.restore();
}

// ---------------------------------------------------------------- scenes
/** hook, dark: the drum spinning from frame 0, a golden ball drops out on "Gordo."; "pierden": euros fly away;
 *  "matemáticas.": 1/100.000 slams in. */
export const Hook: React.FC = () => {
  const { f, cue } = useScene();
  const dic = cue("diciembre,"), gor = cue("Gordo."), pie = cue("pierden"), sue = cue("suerte."), mat = cue("matemáticas.");
  const draw = (g: G) => {
    cam(g, f, [gor, pie, mat], { kick: 0.08 });
    const away = smooth(mat - 10, mat, f);
    g.save(); g.globalAlpha = 1 - 0.8 * away; drum(g, 540, 930, 260, f, 1 + smooth(dic, gor, f) * 2); g.restore();
    sticker(g, "22 DIC 🎄", 540, 600, 56, f, dic, { bg: "#c8102e", fg: "#fff", out: mat - 8 });
    if (f > gor - 2) { const y = lerp(1220, 1320, eout(gor, gor + 14, f)); ball(g, 540 + shake(f, gor, 8), y, 70, "🍀", true); burst(g, 540, y, 140, f, gor, GOLD); }
    for (let i = 0; i < 12; i++) { const t0 = pie + i * 2; if (f < t0) continue; const u = (f - t0) / 50; if (u > 1) continue; const x = 540 + (hash(i, 7) - 0.5) * 900 * u, y = 1200 - 600 * u + 400 * u * u; g.save(); g.globalAlpha = 1 - u; emoji(g, "💸", x, y, 80, f, t0); g.restore(); }
    emoji(g, "🍀", 300, 1120, 120, f, sue, { out: mat - 6 }); emoji(g, "❌", 300, 1120, 90, f, sue + 6, { out: mat - 6 });
    if (f > mat - 2) { shout(g, "1 / 100.000", 540, 1000, 130, f, mat, `rgb(${ACC})`, { rot: -0.05 }); flash(g, f, mat); }
    g.restore();
    dust(g, f, true, 16);
    g.restore();
  };
  return <Canvas f={f} draw={draw} />;
};

/** posibilidades, light: a slot-machine style counter that spins and lands on "1 entre 100.000" ("cien"). */
export const Posibilidades: React.FC = () => {
  const { f, cue, scene } = useScene();
  const pos = cue("posibilidades"), cien = cue("cien");
  const draw = (g: G) => {
    cam(g, f, [cien], { kick: 0.1 });
    emoji(g, "🤔", 540, 760, 200, f, scene.from, { out: cien - 6 }); void pos;
    if (f < cien) { const n = Math.floor(hash(Math.floor(f / 2), 9) * 100000); text(g, `1 entre ${n.toLocaleString("es-ES")}`, 540, 1080, 96, "rgba(0,0,0,0.35)", 900); }
    else { counter(g, f, cien, cien + 1, 100000, 100000, 540, 1080, 120, `rgb(${HOT})`, { prefix: "1 entre " }); burst(g, 540, 1080, 420, f, cien, HOT); }
    g.restore();
  };
  return <Canvas f={f} draw={draw} />;
};

/** decimo, dark: the décimo slides in, spinning; "veinte": the 20 € price stamps. */
export const Decimo: React.FC = () => {
  const { f, cue, scene } = useScene();
  const com = cue("compras"), vei = cue("veinte");
  const draw = (g: G) => {
    cam(g, f, [vei], { kick: 0.08 });
    const k = back(scene.from, scene.from + 16, f);
    g.save(); g.translate(540, 1000); g.scale(k, k); ticket(g, 0, 0, 720, "37 482", -0.06 + Math.sin(f * 0.05) * 0.02); g.restore();
    sticker(g, "-20 € 💸", 780, 1300, 60, f, vei, { bg: `rgb(${HOT})`, fg: "#fff" });
    void com;
    dust(g, f, true, 14);
    g.restore();
    g.restore();
  };
  return <Canvas f={f} draw={draw} />;
};

/** bombo, light: 100,000 numbers as a field of 160 x 160 tiny tiles (each about 4 numbers) filling in ("números,");
 *  "Gordo.": everything greys out but one gold tile, which pops. */
export const Bombo: React.FC = () => {
  const { f, cue, scene } = useScene();
  const bom = cue("bombo"), num = cue("números,"), gor = cue("Gordo.");
  const draw = (g: G) => {
    cam(g, f, [num, gor], { kick: 0.08 });
    const fill = clamp((f - scene.from + 4) / Math.max(1, num + 30 - scene.from));
    const cells = 160, size = 720, c = size / cells, x0 = 540 - size / 2, y0 = 970 - size / 2;
    const shown = Math.floor(cells * cells * fill), dim = smooth(gor - 6, gor + 4, f);
    g.fillStyle = `rgba(60,60,80,${lerp(0.85, 0.18, dim)})`;
    for (let k = 0; k < shown; k++) { const r = Math.floor(k / cells), q = k % cells; g.fillRect(x0 + q * c, y0 + r * c, c * 0.72, c * 0.72); }
    if (f < gor - 4) text(g, `${Math.round(fill * 100000).toLocaleString("es-ES")} números`, 540, 1395, 48, "#111", 900);
    if (dim > 0) { const k = back(gor, gor + 12, f); const gx = x0 + 97 * c, gy = y0 + 61 * c; g.save(); g.translate(gx, gy); g.scale(k, k); glow(g, 0, 0, 160, GOLD, 0.9); ball(g, 0, 0, 70, "🍀", true); g.restore(); burst(g, gx, gy, 180, f, gor, GOLD); text(g, "solo 1", 540, 1395, 60, "#111", 900); }
    g.restore();
  };
  return <Canvas f={f} draw={draw} />;
};

/** anos, dark: a years counter racing to 100.000; "Joder,": 🤯; "cuevas.": a cave-painting hand stamped on a timeline
 *  at 45.000 años, short of our 100.000. */
export const Anos: React.FC = () => {
  const { f, cue, scene } = useScene();
  const com = cue("compraras"), tar = cue("tardarías"), toc = cue("tocara."), jod = cue("Joder,"), cue_ = cue("cuevas.");
  const draw = (g: G) => {
    cam(g, f, [toc, jod, cue_], { kick: 0.08 });
    emoji(g, "🎟️", 540, 720, 120, f, scene.from, { out: tar }); void com;
    counter(g, f, tar, toc, 0, 100000, 540, 880, 130, `rgb(${ACC})`, { suffix: "" });
    if (f > tar) text(g, "años", 540, 990, 54, "#fff", 800);
    emoji(g, "🤯", 860, 760, 150, f, jod);
    // the timeline
    const tl = smooth(jod - 6, jod + 8, f);
    if (tl > 0) {
      g.save(); g.globalAlpha = tl;
      const x0 = 120, x1 = 960, y = 1260;
      g.strokeStyle = "#fff"; g.lineWidth = 6; g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y); g.stroke();
      text(g, "hace 100.000", x0, y + 50, 30, "#fff", 700, "left"); text(g, "hoy", x1, y + 50, 30, "#fff", 700, "right");
      const hx = lerp(x1, x0, 0.45);
      emoji(g, "🖐️", hx, y - 70, 100, f, cue_);
      if (f > cue_) text(g, "pinturas rupestres", hx, y - 150, 32, `rgb(${ACC})`, 800);
      g.restore();
    }
    dust(g, f, true, 14);
    g.restore();
    g.restore();
  };
  return <Canvas f={f} draw={draw} />;
};

/** reparto, light: one euro as a pie; "setenta": a 70 % green slice, PREMIOS; "Estado.": the 30 % red slice pulls out. */
export const Reparto: React.FC = () => {
  const { f, cue, scene } = useScene();
  const jue = cue("juega,"), set = cue("setenta"), est = cue("Estado.");
  const draw = (g: G) => {
    cam(g, f, [set, est], { kick: 0.08 });
    text(g, "por cada 1 € que se juega", 540, 640, 44, "#111", 800);
    const r = 300, cx = 540, cy = 1040;
    const k = back(scene.from, scene.from + 14, f);
    g.save(); g.translate(cx, cy); g.scale(k, k);
    coin(g, 0, 0, r, "1", 0);
    const a70 = eout(set - 4, set + 14, f) * Math.PI * 2 * 0.7;
    if (a70 > 0) { g.fillStyle = "rgba(52,199,89,0.92)"; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, r, -Math.PI / 2, -Math.PI / 2 + a70); g.closePath(); g.fill(); }
    const pull = eout(est - 4, est + 10, f);
    if (pull > 0) { const mid = -Math.PI / 2 + Math.PI * 2 * 0.85; g.save(); g.translate(Math.cos(mid) * 60 * pull, Math.sin(mid) * 60 * pull); g.fillStyle = `rgba(${HOT},0.95)`; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, r, -Math.PI / 2 + Math.PI * 2 * 0.7, -Math.PI / 2 + Math.PI * 2); g.closePath(); g.fill(); g.restore(); }
    g.restore();
    if (a70 > 0) { shout(g, "70 cént.", 640, 1130, 80, f, set + 4, "#fff"); sticker(g, "premios 🎁", 700, 1420, 44, f, set + 8, { bg: "rgb(52,199,89)", fg: "#fff" }); }
    if (pull > 0) { shout(g, "30", 330, 820, 80, f, est, "#fff"); sticker(g, "Estado 🏛️", 300, 1420, 44, f, est + 4, { bg: `rgb(${HOT})`, fg: "#fff" }); }
    void jue;
    g.restore();
  };
  return <Canvas f={f} draw={draw} />;
};

/** hacienda, dark: 400.000 € pops; "Hacienda": a bite chomps -72.000; "trescientos": 328.000 € lands. */
export const Hacienda: React.FC = () => {
  const { f, cue, scene } = useScene();
  const cua = cue("cuatrocientos"), hac = cue("Hacienda"), tre = cue("trescientos");
  const draw = (g: G) => {
    cam(g, f, [cua, hac, tre], { kick: 0.09 });
    if (f < tre - 4) counter(g, f, cua - 2, cua + 16, 0, 400000, 540, 900, 130, `rgb(${GOLD})`, { suffix: " €" });
    else counter(g, f, tre - 4, tre + 20, 400000, 328000, 540, 900, 130, `rgb(${GOLD})`, { suffix: " €" });
    emoji(g, "🎟️", 540, 960, 200, f, scene.from + 2, { out: cua - 4 });
    emoji(g, "🤑", 540, 700, 140, f, cua, { out: hac - 2 });
    if (f > hac - 2) { emoji(g, "🦈", 820 + shake(f, hac, 14), 1120, 170, f, hac); shout(g, "-72.000 €", 420, 1130, 84, f, hac + 6, `rgb(${HOT})`, { rot: 0.05 }); }
    flash(g, f, hac, HOT, 0.3);
    dust(g, f, true, 14);
    g.restore();
    g.restore();
  };
  return <Canvas f={f} draw={draw} />;
};

/** close, light: the décimo with a dream cloud ("sueña."); then the comment and share. */
export const Close: React.FC = () => {
  const { f, cue, scene } = useScene();
  const sue = cue("sueña."), com = cue("Comenta"), man = cue("mándaselo");
  const typed = Array.from("Me piro a Japón y no vuelvo ✈️");
  const draw = (g: G) => {
    const out = smooth(com - 10, com + 6, f);
    if (out < 1) {
      cam(g, f, [sue], { kick: 0.08 });
      g.globalAlpha = 1 - out;
      ticket(g, 540, 1180, 560, "37 482", -0.05);
      const k = back(sue - 4, sue + 10, f);
      if (k > 0) { g.save(); g.translate(540, 820); g.scale(k, k); g.fillStyle = "#fff"; for (const [x, y, r] of [[-120, 0, 110], [0, -40, 130], [130, 0, 110], [0, 50, 110]]) { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); } emoji(g, "🏝️", -80, 0, 100, 999, 0); emoji(g, "🏎️", 80, 10, 100, 999, 0); g.restore(); }
      void scene;
      g.restore();
    }
    if (out > 0) { g.save(); g.globalAlpha = out; commentCard(g, 540, 820, 920, typed.slice(0, Math.floor(typed.length * eout(com, man - 10, f))).join(""), smooth(man - 10, man, f), false); g.restore(); }
    g.restore();
  };
  return (<><Canvas f={f} draw={draw} /><Faces f={f} at={man} pick={2} slug="gordo" /></>);
};
