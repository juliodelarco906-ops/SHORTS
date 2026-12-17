// `metro`, light, 20.1 to 32.3 s: "Cargar la batería es mover iones de litio de un lado a otro, como gente entrando en
// un vagón de metro. Al principio el vagón está vacío, así que el cargador empuja con toda la corriente que puede, y
// entran a toda velocidad."
// The cell in section (aluminium foil and oxide grains | separator | graphite sheets on copper). "iones": the lithium
// in the oxide lights green. "lado / otro,": they cross the separator into the graphite. "gente": the lens dives
// into the graphite and its sheets become the floors of a metro car. "vacío,": the car, empty, every seat shown.
// "empuja": the doors open and the charger's ammeter swings to full. "entran / velocidad.": they pour in.
import React from "react";
import { useScene } from "../../../src/engine";
import { Canvas, clamp, dust, eout, G, GREEN, glow, hash, lerp, rr, smooth, text } from "./CargaKit";
import { car, carSlots, fill } from "./MetroShared";

/** the analog ammeter of the bench charger: 0 to 3 A */
export function ammeter(g: G, f: number, cx: number, cy: number, r: number, amps: number, dark: boolean, label = "corriente") {
  g.save();
  g.fillStyle = dark ? "#1c1c1e" : "#ffffff"; rr(g, cx - r * 1.2, cy - r * 1.05, r * 2.4, r * 1.55, 18); g.fill();
  g.strokeStyle = dark ? "rgba(255,255,255,0.2)" : "rgba(0,0,0,0.15)"; g.lineWidth = 3; rr(g, cx - r * 1.2, cy - r * 1.05, r * 2.4, r * 1.55, 18); g.stroke();
  const a0 = Math.PI * 1.15, a1 = Math.PI * 1.85;
  g.strokeStyle = dark ? "#ddd" : "#222"; g.lineWidth = 3; g.beginPath(); g.arc(cx, cy + r * 0.25, r * 0.95, a0, a1); g.stroke();
  for (let i = 0; i <= 30; i++) {
    const a = lerp(a0, a1, i / 30), l = i % 10 ? 0.08 : 0.16;
    g.beginPath(); g.moveTo(cx + Math.cos(a) * r * 0.95, cy + r * 0.25 + Math.sin(a) * r * 0.95); g.lineTo(cx + Math.cos(a) * r * (0.95 - l), cy + r * 0.25 + Math.sin(a) * r * (0.95 - l)); g.stroke();
    if (i % 10 === 0) text(g, `${i / 10}`, cx + Math.cos(a) * r * 0.66, cy + r * 0.25 + Math.sin(a) * r * 0.66, r * 0.2, dark ? "#ddd" : "#222", 600);
  }
  const jit = amps > 0.1 ? Math.sin(f * 0.9) * 0.02 : 0;
  const a = lerp(a0, a1, clamp(amps / 3 + jit));
  g.strokeStyle = "#c8102e"; g.lineWidth = 5; g.lineCap = "round";
  g.beginPath(); g.moveTo(cx, cy + r * 0.25); g.lineTo(cx + Math.cos(a) * r * 0.9, cy + r * 0.25 + Math.sin(a) * r * 0.9); g.stroke();
  g.fillStyle = dark ? "#eee" : "#222"; g.beginPath(); g.arc(cx, cy + r * 0.25, 8, 0, Math.PI * 2); g.fill();
  text(g, "A", cx, cy - r * 0.2, r * 0.26, dark ? "#eee" : "#222", 700);
  text(g, label, cx, cy + r * 0.36, r * 0.22, dark ? "rgba(255,255,255,0.7)" : "rgba(0,0,0,0.6)", 600);
  g.restore();
}

/** the cell in section, full stage; k = the green of the ions crossing 0..1 */
function cell(g: G, f: number, cross: number, lit: number) {
  const top = 600, bot = 1380;
  // aluminium foil + tab, oxide grains
  const al = g.createLinearGradient(60, 0, 110, 0); al.addColorStop(0, "#80868d"); al.addColorStop(0.5, "#e3e6e9"); al.addColorStop(1, "#7c8188");
  g.fillStyle = al; g.fillRect(60, top, 50, bot - top);
  for (let i = 0; i < 260; i++) {
    const x = 125 + hash(i, 1) * 300, y = top + 10 + hash(i, 2) * (bot - top - 20), r = 9 + hash(i, 3) * 16;
    const gg = g.createRadialGradient(x - r * 0.3, y - r * 0.3, 1, x, y, r);
    gg.addColorStop(0, "#9a9a9e"); gg.addColorStop(1, "#3e3e42");
    g.fillStyle = gg; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  }
  // separator: a white porous film
  g.fillStyle = "#f4f4f2"; g.fillRect(450, top, 60, bot - top);
  for (let i = 0; i < 120; i++) { g.fillStyle = "rgba(0,0,0,0.08)"; g.fillRect(450 + hash(i, 4) * 60, top + hash(i, 5) * (bot - top), 10, 3); }
  // graphite: stacked sheets on copper
  for (let l = 0; l < 22; l++) {
    const y = top + 20 + l * ((bot - top - 40) / 21);
    g.fillStyle = "#2b2c2f"; rr(g, 530, y - 6, 440, 12, 4); g.fill();
    g.fillStyle = "rgba(255,255,255,0.12)"; g.fillRect(530, y - 6, 440, 2);
  }
  const cu = g.createLinearGradient(975, 0, 1025, 0); cu.addColorStop(0, "#8a4622"); cu.addColorStop(0.5, "#f6c497"); cu.addColorStop(1, "#8a4622");
  g.fillStyle = cu; g.fillRect(975, top, 50, bot - top);
  // labels, small, with a hairline
  text(g, "+", 85, top - 30, 44, "#111", 700); text(g, "−", 1000, top - 30, 44, "#111", 700);
  // the lithium: starts among the grains, crosses into the gaps between sheets
  for (let i = 0; i < 70; i++) {
    const sx = 140 + hash(i, 7) * 280, sy = top + 20 + hash(i, 8) * (bot - top - 40);
    const lane = Math.floor(hash(i, 9) * 21), ly = top + 20 + (lane + 0.5) * ((bot - top - 40) / 21);
    const tx = 560 + hash(i, 10) * 380;
    const u = clamp((cross - hash(i, 11) * 0.5) / 0.5);
    const e = u * u * (3 - 2 * u);
    const x = lerp(sx, tx, e), y = lerp(sy, ly, Math.min(1, e * 1.4));
    glow(g, x, y, 26, GREEN, 0.5 * lit);
    g.fillStyle = lit > 0.5 ? `rgb(${GREEN})` : "#9fa3a8"; g.beginPath(); g.arc(x, y, 9, 0, Math.PI * 2); g.fill();
  }
  g.fillStyle = "rgba(0,0,0,0.6)"; g.strokeStyle = "rgba(0,0,0,0.6)"; g.lineWidth = 2;
}

export const MetroVagon: React.FC = () => {
  const { f, cue, scene } = useScene();
  const iones = cue("iones"), lado = cue("lado"), otro = cue("otro,"), gente = cue("gente"), vagon = cue("vagón"), vacio = cue("vacío,"),
    empuja = cue("empuja"), corr = cue("corriente"), entran = cue("entran"), vel = cue("velocidad.");
  const slots = carSlots(860);
  const draw = (g: G) => {
    const dive = smooth(gente - 4, vagon + 6, f);
    if (dive < 1) {
      // the cell, the lens diving into the graphite on "gente"
      g.save(); g.globalAlpha = 1 - smooth(gente + 10, vagon + 6, f);
      const k = 1 + 2.2 * dive * dive; g.translate(760, 990); g.scale(k, k); g.translate(-760, -990);
      cell(g, f, eout(lado - 10, otro + 20, f), smooth(iones - 4, iones + 6, f));
      g.restore();
      if (dive < 0.2) {
        const a = 1 - dive * 5;
        g.save(); g.globalAlpha = a;
        g.strokeStyle = "rgba(0,0,0,0.6)"; g.lineWidth = 2;
        g.beginPath(); g.moveTo(285, 1395); g.lineTo(285, 1420); g.stroke(); text(g, "lado positivo", 285, 1440, 30, "#111", 600);
        g.beginPath(); g.moveTo(750, 1395); g.lineTo(750, 1420); g.stroke(); text(g, "lado negativo", 750, 1440, 30, "#111", 600);
        if (f > iones) { g.beginPath(); g.moveTo(300, 590); g.lineTo(300, 560); g.stroke(); text(g, "ion de litio", 300, 545, 30, "#111", 600); }
        g.restore();
      }
    }
    if (dive > 0) {
      g.save(); g.globalAlpha = smooth(gente + 4, vagon + 6, f);
      const k = 1.5 - 0.5 * eout(gente, vacio, f); g.translate(540, 1060); g.scale(k, k); g.translate(-540, -1060);
      // the car, a slow drift along
      g.translate(Math.sin(f * 0.01) * 6, 0);
      car(g, f, 860, { doors: eout(empuja - 6, empuja + 10, f), dark: false, label: smooth(vagon, vagon + 12, f) * (1 - smooth(empuja, empuja + 10, f)) });
      // empty seats flash once on "vacío,"
      if (f > vacio && f < vacio + 40) for (const s of slots) { glow(g, s.x, s.y, 30, "255,255,255", 0.5 * (1 - (f - vacio) / 40)); g.strokeStyle = `rgba(0,0,0,${0.35 * (1 - (f - vacio) / 40)})`; g.lineWidth = 2; g.beginPath(); g.arc(s.x, s.y - 12, 14, 0, Math.PI * 2); g.stroke(); }
      // they pour in: from "empuja" to the end, 26 of 44 places
      const placed = f < empuja + 6 ? 0 : 26 * Math.pow(clamp((f - empuja - 6) / (scene.to - empuja - 6)), 0.75);
      fill(g, f, 860, slots, placed, { speed: 1 });
      g.restore();
      // the charger's ammeter, top left
      const am = eout(empuja - 2, corr, f) * 2.95;
      g.save(); g.globalAlpha = smooth(vacio, empuja, f);
      ammeter(g, f, 220, 690, 110, am, false);
      if (f > corr && f < corr + 26) glow(g, 220, 640, 160, "200,16,46", 0.25 * (1 - (f - corr) / 26));
      g.restore();
      void entran; void vel;
    }
    dust(g, f, false, 20);
  };
  return <Canvas f={f} draw={draw} />;
};
