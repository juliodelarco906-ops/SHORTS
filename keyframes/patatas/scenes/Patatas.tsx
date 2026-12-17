// patatas (Ni Idea): soggy delivery fries. Real things: a red fries carton, a paper delivery bag folded shut, a fry in
// cross-section (dry crust round a starchy, wet core), water moving out as vapour while hot and into the crust as it
// cools, condensation inside a closed bag, an air fryer and a dry pan. Water has one colour in this reel: blue-grey.
import React from "react";
import { useScene } from "../../../src/engine";
import { Canvas, clamp, commentCard, dust, eout, G, glow, hash, lerp, rr, smooth, text } from "../../carga-80/scenes/CargaKit";
import { People } from "../../sueno/scenes/Sueno";

const WAT = "120,180,230";

/** one fry, axis-aligned, centred; soggy 0..1 bends it and darkens it */
function fry(g: G, x: number, y: number, len: number, rot: number, soggy: number) {
  g.save(); g.translate(x, y); g.rotate(rot);
  const w = len * 0.16;
  g.beginPath(); g.moveTo(-len / 2, -w / 2);
  g.quadraticCurveTo(0, -w / 2 + soggy * len * 0.18, len / 2, -w / 2 + soggy * len * 0.3);
  g.lineTo(len / 2, w / 2 + soggy * len * 0.3); g.quadraticCurveTo(0, w / 2 + soggy * len * 0.18, -len / 2, w / 2); g.closePath();
  const c = g.createLinearGradient(0, -w, 0, w);
  c.addColorStop(0, `rgb(${Math.round(lerp(250, 222, soggy))},${Math.round(lerp(204, 190, soggy))},${Math.round(lerp(92, 120, soggy))})`);
  c.addColorStop(1, `rgb(${Math.round(lerp(226, 200, soggy))},${Math.round(lerp(160, 160, soggy))},${Math.round(lerp(50, 100, soggy))})`);
  g.fillStyle = c; g.fill();
  g.strokeStyle = "rgba(160,100,30,0.35)"; g.lineWidth = 2; g.stroke();
  g.restore();
}

/** the red fries carton with fries standing in it */
function carton(g: G, cx: number, cy: number, w: number, soggy: number, f: number) {
  const h = w * 1.05;
  for (let i = 0; i < 11; i++) {
    const fx = cx - w * 0.36 + (i / 10) * w * 0.72, len = w * (0.7 + hash(i, 3) * 0.25);
    const droop = soggy * (i % 2 ? 1 : -1) * 0.6 * (0.5 + hash(i, 4));
    fry(g, fx + Math.sin(droop) * len * 0.3, cy - h * 0.35 - len * 0.25 * Math.cos(droop), len, -Math.PI / 2 + droop + (hash(i, 5) - 0.5) * 0.2, soggy * 0.6);
  }
  g.fillStyle = "#d81f26"; g.beginPath(); g.moveTo(cx - w / 2, cy - h * 0.3); g.quadraticCurveTo(cx, cy - h * 0.15, cx + w / 2, cy - h * 0.3); g.lineTo(cx + w * 0.38, cy + h / 2); g.lineTo(cx - w * 0.38, cy + h / 2); g.closePath(); g.fill();
  g.fillStyle = "rgba(0,0,0,0.12)"; g.beginPath(); g.moveTo(cx + w * 0.1, cy - h * 0.22); g.lineTo(cx + w / 2, cy - h * 0.3); g.lineTo(cx + w * 0.38, cy + h / 2); g.lineTo(cx + w * 0.05, cy + h / 2); g.closePath(); g.fill();
  void f;
}

/** a fry in cross-section, a square with rounded corners: crust ring and wet core. wetCrust 0..1 */
function section(g: G, cx: number, cy: number, s: number, wetCrust: number, f: number, dots: number, outward: number) {
  const crust = s * 0.14;
  g.fillStyle = `rgb(${Math.round(lerp(214, 190, wetCrust))},${Math.round(lerp(150, 158, wetCrust))},${Math.round(lerp(50, 110, wetCrust))})`; rr(g, cx - s / 2, cy - s / 2, s, s, s * 0.12); g.fill();
  g.fillStyle = "#f7e9b8"; rr(g, cx - s / 2 + crust, cy - s / 2 + crust, s - 2 * crust, s - 2 * crust, s * 0.06); g.fill();
  // starch granules
  for (let i = 0; i < 40; i++) { g.fillStyle = "rgba(230,210,150,0.8)"; g.beginPath(); g.arc(cx + (hash(i, 1) - 0.5) * (s - 2.6 * crust), cy + (hash(i, 2) - 0.5) * (s - 2.6 * crust), 8, 0, Math.PI * 2); g.fill(); }
  // water dots: move outward (outward = +1 through and out, 0 = stop at the crust)
  for (let i = 0; i < dots; i++) {
    const a = hash(i, 5) * Math.PI * 2, t = ((f * 0.008 + hash(i, 6)) % 1);
    const reach = outward > 0.5 ? s * 0.85 : s * 0.42;
    const d = t * reach;
    const x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d;
    const fade = outward > 0.5 ? 1 - clamp((d - s * 0.5) / (s * 0.35)) : 1;
    g.fillStyle = `rgba(${WAT},${0.9 * fade})`; g.beginPath(); g.arc(x, y, 9, 0, Math.PI * 2); g.fill();
  }
  if (wetCrust > 0) { g.strokeStyle = `rgba(${WAT},${0.6 * wetCrust})`; g.lineWidth = crust * 0.8; rr(g, cx - s / 2 + crust / 2, cy - s / 2 + crust / 2, s - crust, s - crust, s * 0.1); g.stroke(); }
}

/** a brown paper delivery bag, folded shut on top when closed > 0 */
function bag(g: G, cx: number, cy: number, w: number, closed: number) {
  const h = w * 1.3;
  g.fillStyle = "#b98b57"; g.fillRect(cx - w / 2, cy - h / 2, w, h);
  g.fillStyle = "rgba(0,0,0,0.08)"; g.fillRect(cx + w * 0.25, cy - h / 2, w * 0.25, h);
  if (closed > 0) { g.fillStyle = "#a57a48"; for (let i = 0; i < 2; i++) g.fillRect(cx - w / 2, cy - h / 2 - i * 22 * closed, w, 26); }
  g.strokeStyle = "rgba(80,50,20,0.25)"; g.lineWidth = 3; g.strokeRect(cx - w / 2, cy - h / 2, w, h);
}

function steam(g: G, x: number, y: number, a: number, f: number, n = 6, spread = 120) {
  if (a <= 0) return;
  g.save(); g.lineCap = "round";
  for (let i = 0; i < n; i++) {
    const t = ((f * 0.01 + i / n) % 1), px = x + (i - n / 2) * (spread / n) + Math.sin(t * 6 + i) * 14;
    g.strokeStyle = `rgba(230,240,250,${a * 0.5 * (1 - t)})`; g.lineWidth = 12 * (1 - t) + 2;
    g.beginPath(); g.moveTo(px, y - t * 260); g.quadraticCurveTo(px + 20, y - t * 260 - 40, px, y - t * 260 - 80); g.stroke();
  }
  g.restore();
}

// ---------------------------------------------------------------- the scenes
/** hook, dark: the carton, crisp, steaming ("crujientes"); "blandas.": the same carton, fries flopped over;
 *  "física.": the water dots inside one fry. */
export const Hook: React.FC = () => {
  const { f, cue } = useScene();
  const cru = cue("crujientes"), bla = cue("blandas."), mal = cue("malas,"), fis = cue("física.");
  const draw = (g: G) => {
    const sog = eout(bla - 14, bla + 10, f);
    const phys = smooth(fis - 10, fis + 4, f);
    g.save(); g.globalAlpha = 1 - phys;
    carton(g, 540, 1130, 420, sog, f);
    steam(g, 540, 820, smooth(cru - 10, cru, f) * (1 - sog), f);
    glow(g, 540, 1000, 500, "255,200,80", 0.12 * (1 - sog));
    g.restore();
    if (phys > 0) { g.save(); g.globalAlpha = phys; section(g, 540, 1000, 420, 0, f, 30, 0); g.restore(); }
    void mal;
    dust(g, f, true, 20);
  };
  return <Canvas f={f} draw={draw} />;
};

/** camino, light: a route on a map from the restaurant to a house, a scooter icon along it; "mojan": a drop;
 *  "dentro.": the drop inside a fry outline. */
export const Camino: React.FC = () => {
  const { f, cue, scene } = useScene();
  const cam = cue("camino?"), moj = cue("mojan"), den = cue("dentro.");
  const draw = (g: G) => {
    const swap = smooth(moj - 10, moj + 2, f);
    g.save(); g.globalAlpha = 1 - swap;
    g.fillStyle = "#eef0e9"; rr(g, 100, 640, 880, 720, 30); g.fill();
    g.strokeStyle = "#fff"; g.lineWidth = 26; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(100, 700 + i * 150); g.lineTo(980, 660 + i * 160); g.stroke(); g.beginPath(); g.moveTo(180 + i * 190, 640); g.lineTo(220 + i * 180, 1360); g.stroke(); }
    const pts = [[220, 1260], [240, 900], [600, 860], [620, 760], [860, 740]];
    g.strokeStyle = "#1a73e8"; g.lineWidth = 10; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke();
    const u = clamp((f - scene.from) / Math.max(1, cam - scene.from + 30)) * (pts.length - 1), k = Math.min(pts.length - 2, Math.floor(u)), t = u - k;
    const sx = lerp(pts[k][0], pts[k + 1][0], t), sy = lerp(pts[k][1], pts[k + 1][1], t);
    g.fillStyle = "#d81f26"; g.beginPath(); g.arc(220, 1260, 30, 0, Math.PI * 2); g.fill(); text(g, "M", 220, 1262, 34, "#ffc72c", 900);
    g.fillStyle = "#333"; g.beginPath(); g.moveTo(860, 700); g.lineTo(900, 740); g.lineTo(820, 740); g.fill(); g.fillRect(830, 740, 60, 40);
    g.fillStyle = "#fff"; g.beginPath(); g.arc(sx, sy, 34, 0, Math.PI * 2); g.fill(); g.strokeStyle = "#111"; g.lineWidth = 4; g.stroke(); text(g, "🛵", sx, sy + 2, 36, "#111", 400);
    g.restore();
    if (swap > 0) {
      g.save(); g.globalAlpha = swap;
      fry(g, 540, 1000, 700, 0, 0);
      const d = smooth(den - 8, den + 6, f), y = lerp(780, 1000, d);
      g.fillStyle = `rgb(${WAT})`; g.beginPath(); g.moveTo(540, y - 50); g.bezierCurveTo(580, y, 580, y + 40, 540, y + 40); g.bezierCurveTo(500, y + 40, 500, y, 540, y - 50); g.fill();
      g.restore();
    }
  };
  return <Canvas f={f} draw={draw} />;
};

/** domicilio, dark: the order on a phone-like card; "veinte": a 20:00 countdown running. */
export const Domicilio: React.FC = () => {
  const { f, cue } = useScene();
  const dom = cue("domicilio,"), vei = cue("veinte");
  const draw = (g: G) => {
    bag(g, 540, 1040, 330, 1);
    const card = smooth(dom - 8, dom + 4, f);
    if (card > 0) { g.save(); g.globalAlpha = card; g.fillStyle = "#1c1c1e"; rr(g, 240, 620, 600, 150, 30); g.fill(); text(g, "Tu pedido va en camino", 540, 670, 36, "#fff", 700); text(g, "Patatas grandes · 1", 540, 725, 30, "rgba(255,255,255,0.6)", 500); g.restore(); }
    if (f > vei - 6) {
      const left = Math.max(0, 20 * 60 - Math.floor((f - vei) * 14));
      text(g, `${Math.floor(left / 60)}:${(left % 60).toString().padStart(2, "0")}`, 540, 1320, 80, "#fff", 800);
      text(g, "minutos", 540, 1390, 30, "rgba(255,255,255,0.6)", 600);
    }
    steam(g, 540, 820, 0.5, f, 4, 200);
    dust(g, f, true, 18);
  };
  return <Canvas f={f} draw={draw} />;
};

/** partes, light: a fry cut open; "partes.": the section; "costra": the crust ring outlined; "puré": the core; "agua":
 *  the water dots appear in the core. */
export const Partes: React.FC = () => {
  const { f, cue } = useScene();
  const par = cue("partes."), cos = cue("costra"), pur = cue("puré"), agu = cue("agua");
  const draw = (g: G) => {
    const sec = smooth(par - 10, par + 4, f);
    g.save(); g.globalAlpha = 1 - sec; fry(g, 540, 1000, 760, 0, 0); g.restore();
    if (sec > 0) {
      g.save(); g.globalAlpha = sec;
      section(g, 540, 1000, 480, 0, f, Math.round(36 * smooth(agu - 6, agu + 10, f)), 0);
      const c = smooth(cos - 6, cos + 4, f);
      if (c > 0) { g.globalAlpha = sec * c; g.strokeStyle = "#111"; g.lineWidth = 4; g.beginPath(); g.moveTo(300, 780); g.lineTo(200, 700); g.stroke(); text(g, "costra seca", 200, 670, 36, "#111", 800); }
      const p = smooth(pur - 6, pur + 4, f);
      if (p > 0) { g.globalAlpha = sec * p; g.beginPath(); g.moveTo(600, 1060); g.lineTo(820, 1330); g.stroke(); text(g, "puré con agua", 820, 1370, 36, "#111", 800); }
      g.restore();
    }
  };
  return <Canvas f={f} draw={draw} />;
};

/** vapor, dark: the section; hot: water leaves through the crust and steams away ("escapa."); "enfría,": the steam
 *  stops, dots stop at the crust; "empapa,": the crust ring turns wet; "ablanda.": the whole fry droops. */
export const Vapor: React.FC = () => {
  const { f, cue } = useScene();
  const cal = cue("caliente,"), esc = cue("escapa."), enf = cue("enfría,"), emp = cue("empapa,"), abl = cue("ablanda.");
  const draw = (g: G) => {
    const cold = smooth(enf - 6, enf + 10, f);
    const wet = smooth(emp - 10, emp + 10, f);
    const droop = smooth(abl - 16, abl + 4, f);
    g.save(); g.globalAlpha = 1 - droop;
    section(g, 540, 1000, 460, wet, f, 40, cold > 0.5 ? 0 : 1);
    glow(g, 540, 1000, 420, "255,140,40", 0.25 * (1 - cold) * smooth(cal - 6, cal, f));
    steam(g, 540, 760, (1 - cold) * smooth(esc - 30, esc, f), f, 7, 300);
    g.restore();
    if (droop > 0) { g.save(); g.globalAlpha = droop; fry(g, 540, 960, 720, 0, droop); g.restore(); }
    text(g, cold > 0.5 ? "frío" : "caliente", 540, 1380, 40, cold > 0.5 ? `rgb(${WAT})` : "#ff9a3c", 800);
    dust(g, f, true, 18);
  };
  return <Canvas f={f} draw={draw} />;
};

/** bolsa, light: the bag in section, closed; steam rises, hits the fold ("ir,"), condenses as drops and falls back
 *  on the fries ("caer"). */
export const Bolsa: React.FC = () => {
  const { f, cue } = useScene();
  const cer = cue("cerrada"), ir = cue("ir,"), caer = cue("caer");
  const draw = (g: G) => {
    bag(g, 540, 1000, 520, smooth(cer - 8, cer + 6, f));
    g.fillStyle = "rgba(255,255,255,0.0)";
    carton(g, 540, 1180, 260, smooth(caer, caer + 40, f), f);
    // steam inside, pooling under the fold
    const pool = smooth(ir - 20, ir + 10, f);
    g.save(); g.beginPath(); g.rect(280, 662, 520, 680); g.clip();
    steam(g, 540, 1000, 0.8, f, 6, 220);
    g.fillStyle = `rgba(235,240,245,${0.5 * pool})`; g.fillRect(280, 662, 520, 90);
    // drops falling back
    const fall = smooth(caer - 10, caer, f);
    for (let i = 0; i < 16 * fall; i++) { const t = ((f * 0.015 + hash(i, 2)) % 1); g.fillStyle = `rgba(${WAT},0.9)`; g.beginPath(); g.arc(320 + hash(i, 3) * 440, 760 + t * 280, 8, 0, Math.PI * 2); g.fill(); }
    g.restore();
  };
  return <Canvas f={f} draw={draw} />;
};

/** truco, dark: "freidora": an air fryer, its basket; "sartén": a dry pan beside it; "calor": hot glow, steam leaves;
 *  "crujir.": the fries straighten, crisp again. */
export const Truco: React.FC = () => {
  const { f, cue, scene } = useScene();
  const fre = cue("freidora"), sar = cue("sartén"), cal = cue("calor"), cru = cue("crujir.");
  const draw = (g: G) => {
    const a = smooth(scene.from, scene.from + 12, f), b = smooth(sar - 8, sar + 4, f), heat = smooth(cal - 6, cal + 10, f), crisp = eout(cru - 20, cru + 6, f);
    if (a > 0) {
      g.save(); g.globalAlpha = a;
      g.fillStyle = "#2a2a2c"; rr(g, 120, 760, 400, 520, 70); g.fill();
      g.fillStyle = "#3a3a3d"; rr(g, 150, 1010, 340, 230, 30); g.fill(); g.fillStyle = "#111"; rr(g, 280, 1090, 80, 30, 15); g.fill();
      g.fillStyle = "#111"; rr(g, 200, 800, 240, 100, 20); g.fill(); text(g, "200°", 320, 850, 50, `rgba(255,140,40,${0.4 + 0.6 * heat})`, 800);
      if (heat > 0) glow(g, 320, 1120, 260, "255,140,40", 0.3 * heat);
      for (let i = 0; i < 5; i++) fry(g, 320, 960 - i * 10 + 0, 150, 0.2 * (i - 2), 0.8 * (1 - crisp));
      g.restore();
    }
    if (b > 0) {
      g.save(); g.globalAlpha = b;
      g.fillStyle = "#333"; g.beginPath(); g.ellipse(780, 1150, 190, 60, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = "#1a1a1a"; g.beginPath(); g.ellipse(780, 1140, 165, 45, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#222"; g.fillRect(950, 1130, 140, 26);
      if (heat > 0) glow(g, 780, 1180, 220, "255,80,30", 0.35 * heat);
      for (let i = 0; i < 4; i++) fry(g, 740 + i * 26, 1130, 150, 0.1 * (i - 2), 0.8 * (1 - crisp));
      g.restore();
    }
    steam(g, 320, 780, heat * (1 - crisp), f, 4, 120); steam(g, 780, 1090, heat * (1 - crisp), f, 4, 160);
    dust(g, f, true, 18);
  };
  return <Canvas f={f} draw={draw} />;
};

/** close, light: the carton soggy ("malas."), the water dot inside a fry ("empaparon"), then the comment and share. */
export const Close: React.FC = () => {
  const { f, cue } = useScene();
  const emp = cue("empaparon"), comenta = cue("Comenta"), manda = cue("mándaselo");
  const typed = Array.from("Los nuggets llegan de goma 😭");
  const draw = (g: G) => {
    const out = smooth(comenta - 10, comenta + 6, f);
    if (out < 1) {
      g.save(); g.globalAlpha = 1 - out;
      const s = smooth(emp - 10, emp + 4, f);
      carton(g, lerp(540, 330, s), 1120, 380, 1, f);
      if (s > 0) { g.globalAlpha = (1 - out) * s; section(g, 780, 1000, 300, 1, f, 24, 0); }
      g.restore();
    }
    if (out > 0) { g.save(); g.globalAlpha = out; commentCard(g, 540, 820, 920, typed.slice(0, Math.floor(typed.length * eout(comenta, manda - 10, f))).join(""), smooth(manda - 10, manda, f), false); g.restore(); }
  };
  return (<><Canvas f={f} draw={draw} /><People f={f} at={manda} pick={3} slug="patatas" /></>);
};
