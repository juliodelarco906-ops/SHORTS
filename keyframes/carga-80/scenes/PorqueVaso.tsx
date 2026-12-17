// `porque`, light, 6.1 to 15.8 s: "Y no es un fallo, lo hace a propósito. ¿Por qué frena justo ahí? Porque llenar
// una batería es como llenar un vaso hasta el borde: el final se hace despacio, para no derramar."
// The hook's phone, on daylight. "fallo,": it shakes its head (the iOS wrong-code shake). "propósito.": the glass
// turns to X-ray: the battery pouch filling green and, by the port, the charge chip, lit. "frena": the stream into
// the pouch thins to drops. "ahí?": the 80 % line on the pouch. "batería": the pouch comes out of the phone and grows;
// its green becomes water: "vaso": it is a glass under a tap, the water at 80 %. "borde:": the lens climbs to the
// rim. "despacio,": the tap closes to a thread, then drops. "derramar.": the water domes over the rim and holds.
import React from "react";
import { useScene } from "../../../src/engine";
import { Canvas, clamp, dust, eout, G, GREEN, glow, hash, lerp, phone, rr, smooth, text } from "./CargaKit";
import { cableStream } from "./HookX1";

/** the inside of the phone through its glass: logic board on top, the pouch below, the charge chip by the port */
function xray(g: G, cx: number, cy: number, w: number, a: number, fill: number, chip: number, line: number) {
  const h = w * 147.6 / 71.6, x = cx - w / 2, y = cy - h / 2;
  g.save(); g.globalAlpha = a;
  g.fillStyle = "rgba(12,16,20,0.92)"; rr(g, x + w * 0.05, y + w * 0.05, w * 0.9, h - w * 0.1, w * 0.13); g.fill();
  // logic board with its chips
  g.fillStyle = "#1e3a2c"; rr(g, x + w * 0.12, y + h * 0.06, w * 0.76, h * 0.2, 10); g.fill();
  for (let i = 0; i < 9; i++) { g.fillStyle = i === 3 ? "#3a3b3f" : "#2b2c30"; rr(g, x + w * (0.16 + (i % 3) * 0.24), y + h * (0.08 + Math.floor(i / 3) * 0.06), w * 0.18, h * 0.045, 3); g.fill(); }
  // battery pouch
  const bx = x + w * 0.14, by = y + h * 0.3, bw = w * 0.72, bh = h * 0.56;
  g.fillStyle = "#2a2b2e"; rr(g, bx, by, bw, bh, 12); g.fill();
  const gf = g.createLinearGradient(0, by + bh, 0, by);
  gf.addColorStop(0, "#1f9f42"); gf.addColorStop(1, "#5ee07c");
  g.save(); rr(g, bx, by, bw, bh, 12); g.clip();
  g.fillStyle = gf; g.fillRect(bx, by + bh * (1 - fill), bw, bh * fill);
  // a slow light across the foil
  glow(g, bx + bw * 0.5, by + bh * (1 - fill), bw * 0.7, "255,255,255", 0.08);
  g.restore();
  g.strokeStyle = "rgba(255,255,255,0.35)"; g.lineWidth = 3; rr(g, bx, by, bw, bh, 12); g.stroke();
  // the 80 % line
  if (line > 0) {
    const ly = by + bh * 0.2;
    g.strokeStyle = `rgba(255,255,255,${0.9 * line})`; g.lineWidth = 3; g.beginPath(); g.moveTo(bx - 14, ly); g.lineTo(bx + (bw + (x + w + 20 - bx - bw)) * line, ly); g.stroke();
    g.globalAlpha = a * line; text(g, "80 %", x + w + 30, ly, 36, "#111", 700, "left"); g.globalAlpha = a;
  }
  // the charge chip by the port
  const chx = cx - w * 0.2, chy = y + h * 0.92;
  g.fillStyle = "#3a3b3f"; rr(g, chx - 22, chy - 16, 44, 32, 4); g.fill();
  if (chip > 0) {
    glow(g, chx, chy, 90, GREEN, 0.6 * chip);
    g.fillStyle = `rgba(${GREEN},${chip})`; rr(g, chx - 22, chy - 16, 44, 32, 4); g.fill();
  }
  g.restore();
  return { bx, by, bw, bh, chx, chy };
}

/** a straight drinking glass with a thick base, under a chrome tap; level 0..1 of the glass, dome over the rim */
function glass(g: G, f: number, cx: number, top: number, w: number, h: number, level: number, flow: number, dome: number, drip: number) {
  const x0 = cx - w / 2, taper = w * 0.06;
  const L = (yy: number) => x0 + taper * (1 - (yy - top) / h), Rr = (yy: number) => x0 + w - taper * (1 - (yy - top) / h);
  const base = h * 0.1, inner = top + h - base;
  // the tap above, chrome, out of the top of the stage
  const tapY = top - 210;
  const tg = g.createLinearGradient(0, tapY - 40, 0, tapY + 40);
  tg.addColorStop(0, "#f4f5f7"); tg.addColorStop(0.5, "#9aa0a8"); tg.addColorStop(1, "#e2e4e8");
  g.fillStyle = tg; rr(g, cx - 40, tapY - 300, 80, 300, 30); g.fill();
  rr(g, cx - 46, tapY - 30, 92, 54, 18); g.fill();
  g.fillStyle = "#6f747c"; rr(g, cx - 30, tapY + 18, 60, 12, 5); g.fill();
  // the stream: its width is the flow; at the end only drops fall
  const surf = inner - (inner - top) * Math.min(1, level * 0.96);
  if (flow > 0.04) {
    const sw = 6 + 40 * flow;
    const sg = g.createLinearGradient(cx - sw / 2, 0, cx + sw / 2, 0);
    sg.addColorStop(0, "rgba(170,215,205,0.55)"); sg.addColorStop(0.5, "rgba(240,255,250,0.85)"); sg.addColorStop(1, "rgba(150,200,190,0.55)");
    g.fillStyle = sg;
    g.beginPath(); g.moveTo(cx - sw / 2 - 4, tapY + 30); g.lineTo(cx + sw / 2 + 4, tapY + 30);
    for (let yy = tapY + 30; yy <= surf; yy += 20) g.lineTo(cx + sw / 2 + Math.sin(yy * 0.05 + f * 0.6) * 1.5, yy);
    g.lineTo(cx - sw / 2, surf); g.closePath(); g.fill();
    // splash where it hits
    for (let i = 0; i < 10 * flow; i++) {
      const a = hash(i, Math.floor(f / 3)) * Math.PI, r = 20 + 40 * hash(i, 7);
      g.fillStyle = "rgba(255,255,255,0.7)"; g.beginPath(); g.arc(cx + Math.cos(a) * r * 0.9 * (hash(i, 2) > 0.5 ? 1 : -1), surf - Math.sin(a) * r * 0.5, 3, 0, Math.PI * 2); g.fill();
    }
  } else if (drip > 0) {
    const u = (f % 40) / 40, dy = tapY + 34 + (surf - tapY - 34) * u * u;
    g.fillStyle = "rgba(220,245,240,0.95)"; g.beginPath(); g.ellipse(cx, dy, 8, 12, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = "rgba(120,160,150,0.5)"; g.lineWidth = 2; g.stroke();
  }
  // glass back wall
  g.fillStyle = "rgba(220,232,230,0.35)";
  g.beginPath(); g.moveTo(L(top), top); g.lineTo(Rr(top), top); g.lineTo(Rr(top + h), top + h); g.lineTo(L(top + h), top + h); g.closePath(); g.fill();
  // water
  const wg = g.createLinearGradient(0, surf, 0, inner);
  wg.addColorStop(0, "rgba(160,215,200,0.65)"); wg.addColorStop(1, "rgba(90,170,150,0.75)");
  g.fillStyle = wg;
  g.beginPath();
  const domeH = 26 * dome;
  g.moveTo(L(surf) + 10, surf);
  if (domeH > 0) g.quadraticCurveTo(cx, surf - domeH * 2, Rr(surf) - 10, surf); else g.lineTo(Rr(surf) - 10, surf);
  g.lineTo(Rr(inner) - 12, inner); g.lineTo(L(inner) + 12, inner); g.closePath(); g.fill();
  // the surface seen from slightly above: a thin ellipse with a bright meniscus line
  g.strokeStyle = "rgba(255,255,255,0.9)"; g.lineWidth = 4;
  g.beginPath(); g.ellipse(cx, surf, (Rr(surf) - L(surf)) / 2 - 10, 16, 0, 0, Math.PI * 2); g.stroke();
  // bubbles rising
  for (let i = 0; i < 26; i++) {
    const bx = L(inner) + 30 + hash(i, 3) * (w - 90), sp = 0.6 + hash(i, 4) * 1.6;
    const by = inner - ((f * sp + hash(i, 5) * 900) % Math.max(1, inner - surf));
    g.strokeStyle = "rgba(255,255,255,0.6)"; g.lineWidth = 2; g.beginPath(); g.arc(bx, by, 2 + hash(i, 6) * 5, 0, Math.PI * 2); g.stroke();
  }
  // thick base
  const bgr = g.createLinearGradient(0, inner, 0, top + h);
  bgr.addColorStop(0, "rgba(200,225,220,0.6)"); bgr.addColorStop(1, "rgba(150,180,175,0.8)");
  g.fillStyle = bgr; g.beginPath(); g.moveTo(L(inner), inner); g.lineTo(Rr(inner), inner); g.lineTo(Rr(top + h), top + h); g.lineTo(L(top + h), top + h); g.closePath(); g.fill();
  // walls: two highlights and the rim
  g.strokeStyle = "rgba(110,130,130,0.55)"; g.lineWidth = 4;
  g.beginPath(); g.moveTo(L(top), top); g.lineTo(L(top + h), top + h); g.lineTo(Rr(top + h), top + h); g.lineTo(Rr(top), top); g.stroke();
  g.strokeStyle = "rgba(255,255,255,0.95)"; g.lineWidth = 10;
  g.beginPath(); g.moveTo(L(top) + 22, top + 30); g.lineTo(L(top + h) + 20, top + h - 40); g.stroke();
  g.lineWidth = 4; g.beginPath(); g.moveTo(Rr(top) - 30, top + 40); g.lineTo(Rr(top + h) - 28, top + h * 0.5); g.stroke();
  g.strokeStyle = "rgba(120,140,140,0.8)"; g.lineWidth = 4; g.beginPath(); g.ellipse(cx, top, w / 2, 18, 0, 0, Math.PI * 2); g.stroke();
  // the printed level marks of a measuring glass, in the battery's units
  for (const p of [20, 40, 60, 80, 100]) {
    const yy = inner - (inner - top) * (p / 100) * 0.96;
    g.strokeStyle = "rgba(40,50,50,0.7)"; g.lineWidth = 3; g.beginPath(); g.moveTo(Rr(yy) - 60, yy); g.lineTo(Rr(yy) - 18, yy); g.stroke();
    text(g, `${p} %`, Rr(yy) - 118, yy, 32, p === 80 || p === 100 ? "#111" : "rgba(17,17,17,0.55)", 700);
  }
  // shadow on the counter
  g.save(); g.globalAlpha = 0.25; g.filter = "blur(14px)"; g.fillStyle = "#000"; g.beginPath(); g.ellipse(cx, top + h + 8, w * 0.62, 18, 0, 0, Math.PI * 2); g.fill(); g.restore();
  return surf;
}

export const PorqueVaso: React.FC = () => {
  const { f, cue, scene } = useScene();
  const fallo = cue("fallo,"), prop = cue("propósito."), frena = cue("frena"), ahi = cue("ahí?"), bat = cue("batería"),
    vaso = cue("vaso"), borde = cue("borde:"), desp = cue("despacio,"), derr = cue("derramar.");
  const draw = (g: G) => {
    // phase A, the phone
    const out = smooth(bat - 10, bat + 22, f);
    if (out < 1) {
      const shake = f > fallo && f < fallo + 26 ? Math.sin((f - fallo) * 1.1) * 26 * (1 - (f - fallo) / 26) : 0;
      const cx = 540 + shake, cy = 980, w = 340 * (1 + 0.6 * out);
      g.save(); g.globalAlpha = 1 - out;
      const xr = smooth(prop - 6, prop + 6, f);
      const fill = 0.8 + 0.01 * smooth(frena, bat, f);
      const rate = Math.max(0.06, 1 - smooth(frena - 6, frena + 24, f));
      const h = w * 147.6 / 71.6;
      cableStream(g, f, cx, cy + h / 2, w, xr > 0.5 ? rate : 0.12);
      phone(g, cx, cy, w, { pct: 80, charging: true, big: 1 - xr, cable: 1 });
      if (xr > 0) {
        const r = xray(g, cx, cy, w, xr, fill, smooth(prop, prop + 8, f), eout(ahi - 6, ahi + 10, f));
        // the drops of charge that still enter the pouch after "frena"
        if (f > frena) for (let i = 0; i < 3; i++) {
          const u = ((f - frena) / 50 + i / 3) % 1;
          const px = lerp(r.chx, r.bx + r.bw / 2, u), py = lerp(r.chy, r.by + r.bh * 0.21, u);
          glow(g, px, py, 26, GREEN, 0.7 * (1 - out)); g.fillStyle = "#e8ffe9"; g.beginPath(); g.arc(px, py, 5, 0, Math.PI * 2); g.fill();
        }
        if (smooth(prop, prop + 8, f) > 0.5) { // hairline label on the chip
          g.strokeStyle = "rgba(0,0,0,0.6)"; g.lineWidth = 2; g.beginPath(); g.moveTo(r.chx - 26, r.chy); g.lineTo(cx - w / 2 - 30, r.chy); g.stroke();
          text(g, "chip de carga", cx - w / 2 - 40, r.chy, 32, "#111", 600, "right");
        }
      }
      g.restore();
    }
    // phase B, the glass: its water is the pouch's green, carried over
    if (out > 0) {
      const climb = smooth(borde - 10, borde + 30, f);
      g.save(); g.globalAlpha = out;
      g.translate(0, 40 * (1 - out) + 200 * climb); // the lens climbs to the rim
      const sc = 1 + 0.35 * climb; g.translate(540, 760); g.scale(sc, sc); g.translate(-540, -760);
      // the counter
      const ct = g.createLinearGradient(0, 1300, 0, 1520); ct.addColorStop(0, "#e9e4dc"); ct.addColorStop(1, "#d5cec3");
      g.fillStyle = ct; g.fillRect(-200, 1300, 1500, 600);
      // window light behind
      glow(g, 860, 700, 520, "255,236,200", 0.35);
      const lvlFast = 0.8 * eout(bat, borde, f);
      const lvl = Math.min(1.04, lvlFast + 0.24 * smooth(borde, derr + 6, f));
      const flow = f < borde ? 1 : Math.max(0, 1 - smooth(borde, desp + 10, f));
      const surf = glass(g, f, 540, 640, 380, 640, lvl, flow, smooth(derr - 10, derr + 10, f), f > desp ? 1 : 0);
      // the drop that wobbles on the lip and stays
      if (f > derr - 4) {
        const wob = Math.sin((f - derr) * 0.35) * 3 * Math.exp(-(f - derr) / 30);
        g.fillStyle = "rgba(150,210,195,0.9)"; g.beginPath(); g.ellipse(540 + 196, 650 + wob, 12, 16 + wob, 0, 0, Math.PI * 2); g.fill();
        g.strokeStyle = "rgba(255,255,255,0.9)"; g.lineWidth = 3; g.stroke();
      }
      void surf; void hash; void clamp;
      g.restore();
    }
    void scene;
    dust(g, f, false, 24);
  };
  return <Canvas f={f} draw={draw} />;
};
