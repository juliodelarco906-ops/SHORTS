// `ajustes`, light, 69.2 to 75.9 s: "Por eso muchos móviles te dejan limitar la carga al 80 % en los ajustes, y la
// batería te aguanta más años."
// iOS 18 on an iPhone 15, Ajustes > Batería > Carga, redrawn at its geometry (Apple support 108055: a charge limit from
// 80 to 100 % in steps of 5; Carga optimizada only at 100 %). "móviles": the screen rises. "limitar": a fingertip
// lands on the slider's thumb at 100. "80": it drags it down to 80, through each step. "ajustes,": the Carga optimizada
// row greys out (as iOS does under 100 %). "años.": the years roll on the battery's own row, its capacity holding.
import React from "react";
import { useScene } from "../../../src/engine";
import { Canvas, clamp, dust, eout, G, lerp, rr, smooth, text } from "./CargaKit";

export const AjustesLimite: React.FC = () => {
  const { f, cue, scene } = useScene();
  const moviles = cue("móviles"), limitar = cue("limitar"), c80 = cue("80"), ajustes = cue("ajustes,"), anos = cue("años.");
  const draw = (g: G) => {
    const rise = eout(scene.from - 6, moviles, f);
    g.save(); g.translate(0, 120 * (1 - rise)); g.globalAlpha = rise;
    // the phone, big, its screen filling the stage
    const x = 150, y = 560, w = 780, h = 1100;
    g.save(); g.globalAlpha = 0.25 * rise; g.filter = "blur(24px)"; g.fillStyle = "#000"; rr(g, x + 10, y + 20, w, h, 110); g.fill(); g.restore();
    const band = g.createLinearGradient(x, 0, x + w, 0); band.addColorStop(0, "#5a5c60"); band.addColorStop(0.03, "#d3d5d9"); band.addColorStop(0.97, "#d3d5d9"); band.addColorStop(1, "#5a5c60");
    g.fillStyle = band; rr(g, x, y, w, h, 110); g.fill();
    g.fillStyle = "#050505"; rr(g, x + 14, y + 14, w - 28, h - 28, 98); g.fill();
    const sx = x + 34, sy = y + 34, sw = w - 68;
    g.save(); rr(g, sx, sy, sw, h - 68, 80); g.clip();
    g.fillStyle = "#F2F2F7"; g.fillRect(sx, sy, sw, h);
    // status bar + island
    text(g, "22:41", sx + 90, sy + 46, 32, "#000", 600);
    g.fillStyle = "#000"; rr(g, sx + sw / 2 - 110, sy + 18, 220, 62, 31); g.fill();
    // nav
    text(g, "‹ Batería", sx + 30, sy + 140, 36, "#1f9a45", 400, "left");
    text(g, "Carga", sx + sw / 2, sy + 140, 36, "#000", 600);
    // section: Límite de carga
    text(g, "LÍMITE DE CARGA", sx + 50, sy + 230, 26, "#6D6D72", 500, "left");
    g.fillStyle = "#fff"; rr(g, sx + 30, sy + 255, sw - 60, 190, 26); g.fill();
    const steps = [80, 85, 90, 95, 100], tx0 = sx + 80, tx1 = sx + sw - 80;
    // the value: 100 until the finger lands, then dragged to 80 by "80"
    const drag = eout(limitar + 10, c80, f), val = lerp(100, 80, drag);
    const snapped = Math.round(val / 5) * 5;
    steps.forEach((s, i) => text(g, `${s} %`, lerp(tx0, tx1, i / 4), sy + 300, 28, s === snapped ? "#000" : "#8E8E93", s === snapped ? 700 : 500));
    const ty = sy + 380;
    g.fillStyle = "#E5E5EA"; rr(g, tx0, ty - 4, tx1 - tx0, 8, 4); g.fill();
    const thumbX = lerp(tx0, tx1, (val - 80) / 20);
    g.fillStyle = "#34C759"; rr(g, tx0, ty - 4, thumbX - tx0, 8, 4); g.fill();
    steps.forEach((_, i) => { g.fillStyle = "#C7C7CC"; g.fillRect(lerp(tx0, tx1, i / 4) - 1.5, ty + 18, 3, 16); });
    g.save(); g.shadowColor = "rgba(0,0,0,0.25)"; g.shadowBlur = 14; g.shadowOffsetY = 4; g.fillStyle = "#fff"; g.beginPath(); g.arc(thumbX, ty, 30, 0, Math.PI * 2); g.fill(); g.restore();
    // the fingertip: a soft grey touch, as screen recordings show it
    const touch = smooth(limitar - 4, limitar + 6, f) * (1 - smooth(c80 + 30, c80 + 44, f));
    if (touch > 0) { g.fillStyle = `rgba(120,120,128,${0.45 * touch})`; g.beginPath(); g.arc(thumbX, ty, 46, 0, Math.PI * 2); g.fill(); }
    text(g, "El iPhone solo cargará hasta el límite", sx + 50, sy + 485, 26, "#6D6D72", 400, "left");
    text(g, "que elijas.", sx + 50, sy + 520, 26, "#6D6D72", 400, "left");
    // Carga optimizada de la batería: on at 100 %, unavailable under it
    const grey = smooth(c80 - 4, ajustes + 6, f);
    g.fillStyle = "#fff"; rr(g, sx + 30, sy + 570, sw - 60, 100, 26); g.fill();
    text(g, "Carga optimizada de la batería", sx + 60, sy + 620, 30, `rgba(0,0,0,${1 - 0.6 * grey})`, 400, "left");
    const on = 1 - grey;
    g.fillStyle = on > 0.5 ? "#34C759" : "#E9E9EA"; rr(g, sx + sw - 160, sy + 600, 100, 60, 30); g.fill();
    g.fillStyle = "#fff"; g.beginPath(); g.arc(lerp(sx + sw - 130, sx + sw - 90, on), sy + 630, 26, 0, Math.PI * 2); g.fill();
    // the battery's own row: capacity, with the years rolling on "años."
    g.fillStyle = "#fff"; rr(g, sx + 30, sy + 720, sw - 60, 100, 26); g.fill();
    text(g, "Capacidad máxima", sx + 60, sy + 770, 30, "#000", 400, "left");
    const yrs = eout(anos - 20, scene.to, f);
    const cap = Math.round(lerp(100, 96, yrs));
    text(g, `${cap} %`, sx + sw - 60, sy + 770, 30, "#8E8E93", 500, "right");
    if (yrs > 0) {
      const yr = Math.round(lerp(2026, 2029, yrs));
      g.globalAlpha = rise * clamp(yrs * 4);
      text(g, `${yr}`, sx + sw / 2, sy + 880, 64, "#111", 700);
      g.globalAlpha = rise;
    }
    g.restore();
    g.restore();
    dust(g, f, false, 16);
  };
  return <Canvas f={f} draw={draw} />;
};
