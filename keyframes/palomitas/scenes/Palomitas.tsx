// palomitas (Ni Idea): every scene of the reel, one component each, sharing the ticket, the bucket and the coins.
// Beats in ../plan.md. Real things: a printed cinema ticket with its stub, the striped paper bucket, euro coins,
// a 35 mm film reel, the hall, a digital projector, the entrance sign.
import React from "react";
import { Img, staticFile } from "remotion";
import { useScene } from "../../../src/engine";
import { arc, Canvas, clamp, coin, commentCard, dust, eout, G, GREEN, glow, hash, lerp, rr, smooth, text } from "../../carga-80/scenes/CargaKit";

// ---------------------------------------------------------------- the things
/** a printed ticket: cream paper, red band, perforated stub. tear 0..1 = where it is torn, split = how far apart */
function ticket(g: G, cx: number, cy: number, w: number, o: { rot?: number; tear?: number; split?: number; dim?: number; labels?: number } = {}) {
  const h = w * 0.42, x0 = -w / 2, y0 = -h / 2, tear = o.tear ?? 0, split = o.split ?? 0;
  g.save(); g.translate(cx, cy); g.rotate(o.rot ?? 0);
  const piece = (a: number, b: number, dx: number) => {
    g.save(); g.translate(dx, 0);
    g.beginPath(); g.rect(x0 + w * a, y0 - 10, w * (b - a), h + 20); g.clip();
    g.save(); g.globalAlpha = 0.35; g.filter = "blur(10px)"; g.fillStyle = "#000"; rr(g, x0 + 8, y0 + 14, w, h, 14); g.fill(); g.restore();
    const p = g.createLinearGradient(0, y0, 0, y0 + h); p.addColorStop(0, "#fbf4e2"); p.addColorStop(1, "#eadfc4");
    g.fillStyle = p; rr(g, x0, y0, w, h, 14); g.fill();
    g.fillStyle = "#c8102e"; g.fillRect(x0, y0, w, h * 0.2);
    text(g, "CINE · ENTRADA", x0 + w * 0.36, y0 + h * 0.1, h * 0.09, "#fff", 800);
    const rows = ["SALA 7", "FILA H · BUTACA 12", "VIE 18 DIC · 22:15"];
    rows.forEach((r, i) => text(g, r, x0 + w * 0.06, y0 + h * (0.34 + i * 0.13), h * 0.075, "#3b2f22", 600, "left"));
    text(g, "9,50 €", x0 + w * 0.06, y0 + h * 0.82, h * 0.16, "#111", 800, "left");
    // stub with its perforation
    g.fillStyle = "rgba(0,0,0,0.05)"; g.fillRect(x0 + w * 0.74, y0 + h * 0.2, w * 0.26, h * 0.8);
    for (let i = 0; i < 14; i++) { g.fillStyle = "#cbbf9f"; g.beginPath(); g.arc(x0 + w * 0.74, y0 + h * 0.24 + i * h * 0.055, 3, 0, Math.PI * 2); g.fill(); }
    for (let i = 0; i < 22; i++) { g.fillStyle = "#222"; g.fillRect(x0 + w * 0.79 + (i % 2) * 2 + i * w * 0.008, y0 + h * 0.35, (hash(i, 4) * 3 + 1.5), h * 0.45); }
    // wear: a fold and the grain of the paper
    g.strokeStyle = "rgba(0,0,0,0.05)"; g.lineWidth = 3; g.beginPath(); g.moveTo(x0 + w * 0.5, y0 + h * 0.2); g.lineTo(x0 + w * 0.47, y0 + h); g.stroke();
    g.restore();
  };
  if (tear <= 0) piece(0, 1, 0);
  else {
    piece(0, tear, -split * w * 0.1);
    piece(tear, 1, split * w * 0.14);
    // the torn edge, ragged
    g.save(); g.globalAlpha = clamp(tear * 5);
    g.strokeStyle = "#cbbf9f"; g.lineWidth = 3; g.beginPath();
    for (let i = 0; i <= 20; i++) { const y = y0 + (i / 20) * h, x = x0 + w * tear + (hash(i, 2) - 0.5) * 8; i ? g.lineTo(x - split * w * 0.1, y) : g.moveTo(x - split * w * 0.1, y); }
    g.stroke(); g.restore();
  }
  if (o.dim) { g.fillStyle = `rgba(16,16,16,${o.dim})`; rr(g, x0 - 2, y0 - 2, w + 4, h + 4, 14); g.fill(); }
  g.restore();
}

/** one popped kernel: puffy white lobes with a yellow hull bit */
function kernel(g: G, x: number, y: number, r: number, s: number) {
  for (let i = 0; i < 5; i++) {
    const a = s * 7 + i * 1.3, rr2 = r * (0.5 + hash(s * 10 + i, 3) * 0.4);
    const gx = x + Math.cos(a) * r * 0.45, gy = y + Math.sin(a) * r * 0.4;
    const gr = g.createRadialGradient(gx - rr2 * 0.3, gy - rr2 * 0.3, 1, gx, gy, rr2);
    gr.addColorStop(0, "#fffdf3"); gr.addColorStop(1, "#ecd9a6");
    g.fillStyle = gr; g.beginPath(); g.arc(gx, gy, rr2, 0, Math.PI * 2); g.fill();
  }
  g.fillStyle = "#d9a53a"; g.beginPath(); g.ellipse(x + r * 0.2, y + r * 0.3, r * 0.25, r * 0.14, s, 0, Math.PI * 2); g.fill();
}

/** the paper bucket: red and white stripes, tapered, popcorn heaped on top. by = its bottom */
function bucket(g: G, cx: number, by: number, w: number, f: number, o: { heap?: number; cut?: number; glowA?: number } = {}) {
  const h = w * 1.15, top = by - h, wt = w, wb = w * 0.72;
  const L = (y: number) => cx - lerp(wb, wt, (by - y) / h) / 2, R = (y: number) => cx + lerp(wb, wt, (by - y) / h) / 2;
  g.save(); g.globalAlpha = 0.45; g.filter = "blur(14px)"; g.fillStyle = "#000"; g.beginPath(); g.ellipse(cx, by + 6, wb * 0.7, 20, 0, 0, Math.PI * 2); g.fill(); g.restore();
  if (o.glowA) glow(g, cx, top + h * 0.3, w * 1.2, GREEN, o.glowA);
  // the heap behind the rim
  const heap = o.heap ?? 1;
  for (let i = 0; i < 70 * heap; i++) {
    const u = hash(i, 1), x = lerp(L(top) + 10, R(top) - 10, u), mound = Math.sin(u * Math.PI) * w * 0.32 * heap;
    kernel(g, x, top - hash(i, 2) * mound + 6, 20 + hash(i, 3) * 10, i);
  }
  // body
  g.save();
  g.beginPath(); g.moveTo(L(top), top); g.lineTo(R(top), top); g.lineTo(R(by), by); g.lineTo(L(by), by); g.closePath(); g.clip();
  const n = 9;
  for (let i = 0; i < n; i++) {
    g.fillStyle = i % 2 ? "#f7f3ea" : "#d01f2e";
    g.beginPath();
    g.moveTo(lerp(L(top), R(top), i / n), top); g.lineTo(lerp(L(top), R(top), (i + 1) / n), top);
    g.lineTo(lerp(L(by), R(by), (i + 1) / n), by); g.lineTo(lerp(L(by), R(by), i / n), by); g.closePath(); g.fill();
  }
  // roundness: shade at the sides, light on the left
  const sh = g.createLinearGradient(L(top), 0, R(top), 0);
  sh.addColorStop(0, "rgba(0,0,0,0.3)"); sh.addColorStop(0.25, "rgba(255,255,255,0.12)"); sh.addColorStop(0.7, "rgba(0,0,0,0.05)"); sh.addColorStop(1, "rgba(0,0,0,0.38)");
  g.fillStyle = sh; g.fillRect(L(top), top, wt, h);
  // the cut-away: what is inside
  if (o.cut) {
    g.globalAlpha = o.cut;
    g.fillStyle = "#2a1f14"; g.fillRect(L(top), top, wt, h);
    for (let i = 0; i < 90; i++) kernel(g, lerp(L(by), R(by), hash(i, 5)) + (hash(i, 9) - 0.5) * 60 * ((by - (top + hash(i, 6) * h)) / h), top + 20 + hash(i, 6) * (h - 40), 18, i + 100);
    g.globalAlpha = 1;
  }
  g.restore();
  // rim
  g.fillStyle = "#e9e2d2"; rr(g, L(top) - 6, top - 6, wt + 12, 16, 8); g.fill();
  // front kernels spilling over the rim
  for (let i = 0; i < 14 * heap; i++) kernel(g, lerp(L(top), R(top), hash(i, 11)), top - 4 + hash(i, 12) * 14, 22, i + 300);
  // one kernel always hopping off the top: the heap is alive
  const hop = (f % 40) / 40, hx = cx + (hash(Math.floor(f / 40), 3) - 0.5) * w * 0.6;
  if (heap > 0.5) kernel(g, hx + hop * 40, top - w * 0.3 - Math.sin(hop * Math.PI) * 80, 20, Math.floor(f / 40));
  return top;
}

/** a 35 mm film reel: aluminium flanges with their six cut-outs, film wound on the hub */
function filmReel(g: G, cx: number, cy: number, r: number, f: number) {
  g.save(); g.translate(cx, cy); g.rotate(f * 0.03);
  g.fillStyle = "#2b2420"; g.beginPath(); g.arc(0, 0, r * 0.82, 0, Math.PI * 2); g.fill();
  for (let i = 0; i < 8; i++) { g.strokeStyle = "rgba(255,255,255,0.05)"; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, r * (0.3 + i * 0.065), 0, Math.PI * 2); g.stroke(); }
  const al = g.createLinearGradient(-r, -r, r, r); al.addColorStop(0, "#e7e9ec"); al.addColorStop(1, "#8e949b");
  g.fillStyle = al; g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2);
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; g.moveTo(Math.cos(a) * r * 0.62 + r * 0.2, Math.sin(a) * r * 0.62); g.arc(Math.cos(a) * r * 0.62, Math.sin(a) * r * 0.62, r * 0.2, 0, Math.PI * 2, true); }
  g.fill("evenodd");
  g.fillStyle = "#6b7076"; g.beginPath(); g.arc(0, 0, r * 0.14, 0, Math.PI * 2); g.fill();
  g.fillStyle = "#222"; g.fillRect(-r * 0.04, -r * 0.04, r * 0.08, r * 0.08);
  g.restore();
}

const fallingCoins = (g: G, f: number, from: [number, number], to: [number, number], start: number, n: number, every = 4, dur = 26, r = 30) => {
  for (let i = 0; i < n; i++) {
    const u = clamp((f - start - i * every) / dur);
    if (u <= 0 || u >= 1) continue;
    const x = lerp(from[0], to[0], u) + (hash(i, 1) - 0.5) * 60, y = lerp(from[1], to[1], u) - Math.sin(u * Math.PI) * 180;
    coin(g, x, y, r, i % 3 ? "1" : "2", f * 0.2 + i);
  }
};

// ---------------------------------------------------------------- the scenes
/** hook, dark: "El cine casi no gana dinero con tu entrada. Lo gana con tus palomitas." The ticket and the bucket side
 *  by side from frame 0. "dinero": coins spring out of the ticket and fly off, away from the cinema. "entrada.": the
 *  ticket goes dim. "palomitas.": the coins turn and rain into the bucket, which glows. */
export const Hook: React.FC = () => {
  const { f, cue, scene } = useScene();
  const dinero = cue("dinero"), entrada = cue("entrada."), palo = cue("palomitas.");
  const draw = (g: G) => {
    const k = 1 + 0.04 * smooth(0, scene.to, f);
    g.save(); g.translate(540, 990); g.scale(k, k); g.translate(-540, -990);
    glow(g, 540, 1300, 700, "255,190,110", 0.06);
    ticket(g, 300, 900 + Math.sin(f * 0.05) * 6, 460, { rot: -0.12 + 0.02 * Math.sin(f * 0.03), dim: 0.55 * smooth(entrada, entrada + 12, f) });
    bucket(g, 770, 1370, 330, f, { glowA: 0.35 * smooth(palo - 4, palo + 10, f) });
    // the ticket's money leaves the cinema
    fallingCoins(g, f, [300, 900], [-120, 600], Math.max(0, dinero - 8), 7, 3, 30, 28);
    // and the bucket's money lands in it
    fallingCoins(g, f, [770, 520], [770, 1000], palo - 10, 10, 3, 18, 30);
    g.restore();
    dust(g, f, true, 26);
  };
  return <Canvas f={f} draw={draw} />;
};

/** adonde, light: "¿Entonces adónde va el dinero de tu entrada? A quien hizo la película." The ticket alone, big;
 *  "adónde": its coins rise out of it; "película.": they arc right into a film reel that starts spinning. */
export const Adonde: React.FC = () => {
  const { f, cue } = useScene();
  const adonde = cue("adónde"), dinero = cue("dinero"), peli = cue("película.");
  const draw = (g: G) => {
    const slide = eout(peli - 20, peli + 10, f);
    ticket(g, lerp(540, 330, slide), 900, 600, { rot: -0.05 });
    const reelA = smooth(peli - 14, peli + 4, f);
    if (reelA > 0) { g.save(); g.globalAlpha = reelA; filmReel(g, 800, 1150, 190 * (0.7 + 0.3 * reelA), f * (1 + 2 * reelA)); g.restore(); }
    // the film strip leaving the reel, its frames and perforations
    if (reelA > 0.3) {
      g.save(); g.globalAlpha = reelA;
      g.fillStyle = "#1d1a18"; g.fillRect(800, 1330, 300, 80);
      for (let i = 0; i < 10; i++) { const x = 800 + ((i * 34 + f * 2) % 300); g.fillStyle = "#e6e0d4"; g.fillRect(x, 1336, 14, 10); g.fillRect(x, 1394, 14, 10); g.fillStyle = "#5c4a3a"; g.fillRect(x - 10, 1352, 28, 36); }
      g.restore();
    }
    fallingCoins(g, f, [lerp(540, 330, slide), 900], [800, 1150], adonde - 4, 12, 7, 60, 34);
    if (f > dinero && f < peli) for (let i = 0; i < 3; i++) glow(g, 540 + (i - 1) * 140, 900, 120, "255,210,120", 0.2 * arc(f, dinero, peli));
  };
  return <Canvas f={f} draw={draw} />;
};

/** estreno, dark: "Imagina el estreno más esperado del año, el primer fin de semana." The hall from the back row:
 *  the screen alive, the projector beam, the seats filling head by head to a full house on "semana." */
export const Estreno: React.FC = () => {
  const { f, cue, scene } = useScene();
  const estreno = cue("estreno"), esperado = cue("esperado"), semana = cue("semana.");
  const draw = (g: G) => {
    // screen
    const sx = 140, sy = 600, sw = 800, sh = 340;
    const flick = 0.85 + 0.15 * Math.sin(f * 0.4) * Math.sin(f * 0.13);
    const scr = g.createLinearGradient(sx, sy, sx + sw, sy + sh);
    scr.addColorStop(0, `rgba(255,200,140,${0.9 * flick})`); scr.addColorStop(0.5, `rgba(200,120,90,${0.85 * flick})`); scr.addColorStop(1, `rgba(80,60,90,${0.9 * flick})`);
    g.fillStyle = scr; g.fillRect(sx, sy, sw, sh);
    glow(g, 540, 770, 700, "255,190,130", 0.18 * flick * smooth(scene.from, estreno, f));
    // the beam from the booth behind us
    g.save(); g.globalCompositeOperation = "lighter"; g.fillStyle = "rgba(255,230,190,0.06)";
    g.beginPath(); g.moveTo(520, 540); g.lineTo(560, 540); g.lineTo(sx + sw, sy + sh); g.lineTo(sx, sy + sh); g.closePath(); g.fill(); g.restore();
    // curtains
    g.fillStyle = "#4a0d14"; g.fillRect(60, 560, 80, 420); g.fillRect(940, 560, 80, 420);
    // rows of red seats, nearer rows bigger; heads appear as the house fills
    const full = eout(estreno - 10, semana + 10, f);
    for (let r = 0; r < 7; r++) {
      const y = 1000 + r * 62, n = 10 + r, sw2 = 900 / n * (1 + r * 0.03), ox = 540 - (n * sw2) / 2;
      for (let i = 0; i < n; i++) {
        const x = ox + i * sw2 + sw2 / 2;
        g.fillStyle = "#7a1420"; rr(g, x - sw2 * 0.42, y, sw2 * 0.84, 54 + r * 4, 10); g.fill();
        g.fillStyle = "#5a0e17"; g.fillRect(x - sw2 * 0.42, y + 40 + r * 3, sw2 * 0.84, 12);
        if (hash(r * 40 + i, 7) < full) {
          g.fillStyle = "#0c0a0a"; g.beginPath(); g.arc(x, y - 8, 18 + r * 1.6, 0, Math.PI * 2); g.fill();
          g.fillStyle = "rgba(255,190,130,0.25)"; g.beginPath(); g.arc(x - 4, y - 14, 8 + r, 0, Math.PI * 2); g.fill();
        }
      }
    }
    void esperado;
    dust(g, f, true, 40);
  };
  return <Canvas f={f} draw={draw} />;
};

/** reparto, light: "El cine no se queda tu entrada entera, la reparte con la distribuidora. Y en los grandes estrenos,
 *  más de la mitad de cada entrada se va directamente al estudio." The ticket, whole. "reparte": it tears. "distri-
 *  buidora.": the bigger piece slides off with its label. "mitad": a bracket over it. "estudio.": it flies to the reel. */
export const Reparto: React.FC = () => {
  const { f, cue } = useScene();
  const entera = cue("entera,"), reparte = cue("reparte"), distri = cue("distribuidora."), mitad = cue("mitad"), estudio = cue("estudio.");
  const draw = (g: G) => {
    const tear = smooth(reparte - 6, reparte + 4, f) * 0.4, split = eout(distri - 6, distri + 14, f), gone = eout(estudio - 6, estudio + 22, f);
    g.save(); g.translate(gone * 600, -gone * 300);
    if (gone > 0) { g.beginPath(); g.rect(540 - 380 + 760 * 0.4 + split * 760 * 0.14 - 6, 0, 2000, 1920); g.clip(); }
    ticket(g, 540, 900, 760, { tear: tear > 0 ? 0.4 : 0, split });
    g.restore();
    if (gone > 0) {
      // the cinema's piece stays where it is: redraw it untouched by the flight
      g.save(); g.beginPath(); g.rect(0, 0, 540 - 760 / 2 + 760 * 0.4 - split * 760 * 0.1 + 2, 1920); g.clip(); ticket(g, 540, 900, 760, { tear: 0.4, split }); g.restore();
      filmReel(g, 900, 1180, 150, f * 3);
    }
    if (split > 0.4) {
      const a = smooth(distri, distri + 10, f);
      g.save(); g.globalAlpha = a;
      g.strokeStyle = "rgba(0,0,0,0.6)"; g.lineWidth = 2;
      g.beginPath(); g.moveTo(240, 1080); g.lineTo(240, 1130); g.stroke(); text(g, "cine", 240, 1160, 36, "#111", 700);
      g.globalAlpha = a * (1 - gone);
      g.beginPath(); g.moveTo(720, 1080); g.lineTo(720, 1130); g.stroke(); text(g, "distribuidora (estudio)", 720, 1160, 36, "#111", 700);
      g.restore();
    }
    const br = smooth(mitad - 6, mitad + 6, f) * (1 - gone);
    if (br > 0) {
      g.save(); g.globalAlpha = br;
      const x0 = 540 - 380 + 760 * 0.4 + split * 760 * 0.14, x1 = 540 + 380 + split * 760 * 0.14;
      g.strokeStyle = "#111"; g.lineWidth = 4; g.beginPath(); g.moveTo(x0, 700); g.lineTo(x0, 680); g.lineTo(x1, 680); g.lineTo(x1, 700); g.stroke();
      text(g, "más de la mitad", (x0 + x1) / 2, 640, 40, "#111", 800);
      g.restore();
    }
    void entera;
  };
  return <Canvas f={f} draw={draw} />;
};

/** gastos, dark: "Con lo que queda, el cine paga una sala enorme, la luz, los proyectores, y a la gente que trabaja
 *  allí." The cinema's piece of ticket over a short stack of coins; on each cost its thing arrives and two coins go to it. */
export const Gastos: React.FC = () => {
  const { f, cue } = useScene();
  const queda = cue("queda,"), sala = cue("sala"), luz = cue("luz,"), proy = cue("proyectores,"), gente = cue("gente"), alli = cue("allí.");
  const costs = [sala, luz, proy, gente];
  const spots: [number, number][] = [[230, 1180], [430, 1180], [650, 1180], [860, 1180]];
  const draw = (g: G) => {
    g.save(); g.translate(540, 1000); g.scale(1.25, 1.25); g.translate(-540, -960);
    ticket(g, 540, 640, 300, { tear: 0, rot: 0.04 });
    // the stack: 8 coins, two leave on each cost
    let left = 8;
    costs.forEach((c) => { if (f > c + 10) left -= 2; });
    for (let i = 0; i < left; i++) coin(g, 540, 820 - i * 12, 52, "1", 1.25);
    costs.forEach((c, k) => fallingCoins(g, f, [540, 800], spots[k], c - 6, 2, 4, 20, 34));
    const a = (c: number) => smooth(c - 8, c + 4, f);
    // the hall
    g.save(); g.globalAlpha = a(sala);
    for (let r = 0; r < 3; r++) for (let i = 0; i < 5; i++) { g.fillStyle = "#7a1420"; rr(g, 150 + i * 34, 1150 + r * 40, 28, 30, 6); g.fill(); }
    g.fillStyle = "#e8d9c0"; g.fillRect(150, 1110, 165, 26);
    text(g, "sala", 230, 1300, 32, "#ddd", 600); g.restore();
    // the light: a hanging bulb, lit
    g.save(); g.globalAlpha = a(luz);
    g.strokeStyle = "#888"; g.lineWidth = 3; g.beginPath(); g.moveTo(430, 1060); g.lineTo(430, 1120); g.stroke();
    glow(g, 430, 1170, 110, "255,214,140", 0.6); g.fillStyle = "#ffe9b0"; g.beginPath(); g.arc(430, 1170, 40, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#9a9a9a"; g.fillRect(414, 1118, 32, 18);
    text(g, "luz", 430, 1300, 32, "#ddd", 600); g.restore();
    // the projector, with its beam
    g.save(); g.globalAlpha = a(proy);
    g.fillStyle = "#2c2d31"; rr(g, 590, 1140, 130, 80, 10); g.fill(); g.fillStyle = "#16171a"; g.beginPath(); g.arc(720, 1180, 22, 0, Math.PI * 2); g.fill();
    g.save(); g.globalCompositeOperation = "lighter"; g.fillStyle = "rgba(255,240,210,0.12)"; g.beginPath(); g.moveTo(720, 1170); g.lineTo(1080, 1060); g.lineTo(1080, 1300); g.closePath(); g.fill(); g.restore();
    text(g, "proyectores", 650, 1300, 32, "#ddd", 600); g.restore();
    // the people who work there: the staff vest with its badge
    g.save(); g.globalAlpha = a(gente);
    g.fillStyle = "#c8102e"; rr(g, 810, 1120, 100, 120, 18); g.fill(); g.fillStyle = "#111"; g.fillRect(855, 1120, 10, 120);
    g.fillStyle = "#fff"; rr(g, 820, 1150, 30, 20, 3); g.fill();
    text(g, "personal", 860, 1300, 32, "#ddd", 600); g.restore();
    void queda; void alli;
    g.restore();
    dust(g, f, true, 26);
  };
  return <Canvas f={f} draw={draw} />;
};

/** cubo, light: "Pero las palomitas son solo suyas. No las reparte con nadie. Y un cubo cuesta muy poco de hacer, maíz,
 *  aceite y sal. De cada euro que pagas por palomitas, al cine le quedan unos 80 céntimos." The bucket, whole and its own
 *  ("suyas."); "cuesta": it opens in section; maíz, aceite, sal each arrive small at its foot; "euro": a 1 € coin;
 *  "80": the counter rolls to 0,80 € and that part of the coin glows green, the rest drops away. */
export const Cubo: React.FC = () => {
  const { f, cue } = useScene();
  const suyas = cue("suyas."), nadie = cue("nadie."), cuesta = cue("cuesta"), maiz = cue("maíz,"), aceite = cue("aceite"), sal = cue("sal."), euro = cue("euro"), c80 = cue("80");
  const draw = (g: G) => {
    const move = eout(euro - 10, euro + 10, f);
    const bx = lerp(540, 330, move);
    bucket(g, bx, 1330, 380, f, { cut: smooth(cuesta - 6, cuesta + 10, f) * (1 - move), glowA: 0.25 * smooth(suyas - 6, suyas + 6, f) * (1 - smooth(nadie + 10, nadie + 30, f)) });
    // the three ingredients, small, at its foot
    const ing = (c: number, x: number, draw2: () => void, label: string) => { const a = smooth(c - 6, c + 4, f) * (1 - move); if (a <= 0) return; g.save(); g.globalAlpha = a; draw2(); text(g, label, x, 1410, 32, "#111", 600); g.restore(); };
    ing(maiz, 300, () => { for (let i = 0; i < 9; i++) { g.fillStyle = "#e9b43a"; g.beginPath(); g.ellipse(270 + (i % 3) * 24, 1340 + Math.floor(i / 3) * 18, 11, 8, i, 0, Math.PI * 2); g.fill(); } }, "maíz");
    ing(aceite, 540, () => { g.fillStyle = "rgba(230,190,60,0.85)"; rr(g, 515, 1290, 50, 80, 10); g.fill(); g.fillStyle = "#2f7d32"; g.fillRect(527, 1272, 26, 18); }, "aceite");
    ing(sal, 780, () => { g.fillStyle = "#f4f4f4"; rr(g, 755, 1300, 50, 70, 10); g.fill(); g.strokeStyle = "#aaa"; g.lineWidth = 2; rr(g, 755, 1300, 50, 70, 10); g.stroke(); g.fillStyle = "#bbb"; rr(g, 757, 1284, 46, 18, 6); g.fill(); }, "sal");
    if (move > 0) {
      // the euro: the part that stays with the cinema in green
      const kept = eout(c80 - 30, c80 + 4, f), cx = 760, cy = 900;
      coin(g, cx, cy, 150, "1");
      if (kept > 0) {
        g.save(); g.globalCompositeOperation = "source-atop"; g.fillStyle = `rgba(${GREEN},0.55)`;
        g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, 152, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * 0.8 * kept); g.closePath(); g.fill(); g.restore();
      }
      const cents = Math.round(80 * kept);
      text(g, `${(cents / 100).toFixed(2).replace(".", ",")} €`, cx, cy + 230, 72, "#111", 800);
      text(g, "se queda el cine", cx, cy + 290, 32, "rgba(0,0,0,0.6)", 600);
    }
    dust(g, f, false, 18);
  };
  return <Canvas f={f} draw={draw} />;
};

/** fuera, dark: "Por eso muchos cines no te dejan entrar con comida de fuera, protegen lo que de verdad les da dinero."
 *  The entrance: glass doors, the sign by them. "fuera,": a supermarket bag of crisps comes in and is stopped.
 *  "protegen": the bucket on the counter behind, lit, the rope stanchions closing in front of it. */
export const Fuera: React.FC = () => {
  const { f, cue } = useScene();
  const comida = cue("comida"), fuera = cue("fuera,"), prot = cue("protegen"), dinero = cue("dinero.");
  const draw = (g: G) => {
    // counter with the bucket, behind
    g.fillStyle = "#2a1c14"; g.fillRect(560, 1180, 520, 220);
    g.fillStyle = "#3d2a1e"; g.fillRect(560, 1170, 520, 20);
    bucket(g, 820, 1170, 220, f, { glowA: 0.3 * smooth(prot - 6, prot + 6, f) });
    // stanchions with their red rope, closing on "protegen"
    const close = eout(prot - 4, prot + 16, f);
    for (const x of [600, 1040]) { g.fillStyle = "#c9b27a"; g.fillRect(x - 6, 1230, 12, 170); g.beginPath(); g.arc(x, 1228, 14, 0, Math.PI * 2); g.fill(); }
    if (close > 0) { g.strokeStyle = "#a3122a"; g.lineWidth = 12; g.beginPath(); g.moveTo(600, 1240); g.quadraticCurveTo(820, 1240 + 60 * close, lerp(600, 1040, close), 1240); g.stroke(); }
    // the sign by the door
    g.fillStyle = "#f4f1ea"; rr(g, 80, 600, 440, 300, 16); g.fill();
    g.strokeStyle = "#c8102e"; g.lineWidth = 12; g.beginPath(); g.arc(300, 710, 80, 0, Math.PI * 2); g.stroke();
    g.beginPath(); g.moveTo(244, 654); g.lineTo(356, 766); g.stroke();
    g.fillStyle = "#333"; rr(g, 272, 690, 56, 46, 8); g.fill();
    text(g, "No se permite entrar", 300, 830, 32, "#111", 700);
    text(g, "con comida del exterior", 300, 870, 30, "#111", 600);
    // the bag of crisps that tries to come in
    const inX = lerp(-200, 300, eout(comida - 20, fuera, f)), stop = f > fuera ? Math.sin((f - fuera) * 1.3) * 14 * Math.exp(-(f - fuera) / 14) : 0;
    g.save(); g.translate(inX + stop, 1180);
    g.fillStyle = "rgba(255,255,255,0.88)"; g.beginPath(); g.moveTo(-90, -40); g.lineTo(90, -40); g.lineTo(110, 200); g.lineTo(-110, 200); g.closePath(); g.fill();
    g.strokeStyle = "rgba(0,0,0,0.15)"; g.lineWidth = 3; g.stroke();
    g.fillStyle = "#e7b416"; rr(g, -60, -110, 120, 160, 14); g.fill(); g.fillStyle = "#c8102e"; g.fillRect(-60, -60, 120, 40);
    g.restore();
    if (f > fuera) { const a = smooth(fuera, fuera + 6, f); g.save(); g.globalAlpha = a; glow(g, 300, 1180, 200, "215,37,58", 0.35); g.restore(); }
    void dinero;
    dust(g, f, true, 24);
  };
  return <Canvas f={f} draw={draw} />;
};

/** close, light: the hook's two things again. "cine,": the ticket slides to the doors; "abierto.": the bucket holds the
 *  door open, light through it. "Comenta": a comment types; "mándaselo": the share row with four friends, one picked. */
export const Close: React.FC = () => {
  const { f, cue } = useScene();
  const cine = cue("cine,"), abierto = cue("abierto."), comenta = cue("Comenta"), pag = cue("pagaste"), manda = cue("mándaselo"), casa = cue("casa.");
  const typed = Array.from("Pagué 9 € por unas medianas 💀");
  const draw = (g: G) => {
    const out = smooth(comenta - 10, comenta + 6, f);
    g.save(); g.globalAlpha = 1 - out; g.translate(0, -out * 200);
    // the doors, opening
    const open = eout(abierto - 10, abierto + 12, f);
    g.fillStyle = "#3a3a3e"; g.fillRect(560, 600, 400, 700);
    glow(g, 760, 950, 300, "255,220,160", 0.6 * open);
    g.fillStyle = "#fff3da"; g.fillRect(580 + 180 * (1 - open), 620, 360 * open, 680);
    g.fillStyle = "rgba(200,220,230,0.5)"; g.fillRect(580, 620, 180 * (1 - open) + 4, 680); g.fillRect(760 + 180 * open, 620, 180 * (1 - open), 680);
    ticket(g, lerp(260, 680, eout(cine - 20, cine + 6, f)), 820, 360, { rot: -0.08 });
    bucket(g, 760, 1360, 240, f, { glowA: 0.2 * open });
    g.restore();
    if (out > 0) {
      g.save(); g.globalAlpha = out;
      const n = Math.floor(typed.length * eout(comenta, manda - 10, f));
      commentCard(g, 540, 820, 920, typed.slice(0, n).join(""), smooth(manda - 10, manda, f), false);
      g.restore();
    }
    void pag; void casa;
  };
  const row = smooth(manda - 6, manda + 10, f);
  const people = [["sofia", "Sofía"], ["daniel", "Dani"], ["mei", "Mei"], ["lucas", "Lucas"]];
  return (
    <>
      <Canvas f={f} draw={draw} />
      {row > 0.01 ? (
        <div style={{ position: "absolute", left: 90, top: 980, width: 900, display: "flex", justifyContent: "space-around", opacity: row, transform: `translateY(${(1 - row) * 40}px)`, fontFamily: "Inter, Figtree, sans-serif" }}>
          {people.map(([file, name], i) => {
            const picked = i === 2 && f > casa - 10;
            return (
              <div key={file} style={{ textAlign: "center", color: "#111", fontSize: 32, fontWeight: picked ? 700 : 500 }}>
                <Img src={staticFile(`palomitas/close-face-${file}.jpg`)} style={{ width: 150, height: 150, borderRadius: "50%", objectFit: "cover", display: "block", outline: picked ? "6px solid #34C759" : "none", outlineOffset: 4 }} />
                <div style={{ marginTop: 12 }}>{name}</div>
              </div>
            );
          })}
        </div>
      ) : null}
    </>
  );
};
