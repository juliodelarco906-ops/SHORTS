// `noche`, dark, 56.3 to 69.2 s: "Y hay un segundo truco. Tu móvil aprende a qué hora te levantas. Si lo dejas cargando
// de noche, se queda en el 80 % y solo termina un rato antes de que te despiertes. Porque pasar horas al 100 %
// desgasta la batería."
// A bedroom at night: window with the moon over rooftops, the nightstand, the phone on charge. "truco.": the phone
// lights. "hora": a week of wake-up times stacks up on its screen's alarm, 7:00 each day. "noche,": the room goes dark,
// the clock on the phone starts running. "80": the figure stops at 80 % and holds while the hours fly and the moon
// crosses. "termina": at 6:20 it starts again. "despiertes.": 7:00, the alarm, dawn in the window, 100 %.
// "100": hours at 100 % in a row on a strip. "desgasta": Ajustes' Capacidad máxima ticks down.
import React from "react";
import { useScene } from "../../../src/engine";
import { Canvas, clamp, dust, eout, G, GREEN, glow, hash, lerp, phone, rr, smooth, text } from "./CargaKit";

function room(g: G, f: number, night: number, dawn: number, moonU: number) {
  // wall
  const wall = g.createLinearGradient(0, 520, 0, 1450);
  wall.addColorStop(0, `rgb(${Math.round(lerp(34, 14, night) + 30 * dawn)},${Math.round(lerp(32, 16, night) + 22 * dawn)},${Math.round(lerp(40, 26, night) + 10 * dawn)})`);
  wall.addColorStop(1, "#0b0b10");
  g.fillStyle = wall; g.fillRect(0, 480, 1080, 1000);
  // window: sky, moon, rooftops of a city
  const wx = 560, wy = 580, ww = 440, wh = 460;
  const sky = g.createLinearGradient(0, wy, 0, wy + wh);
  sky.addColorStop(0, `rgb(${Math.round(lerp(12, 255, dawn * 0.4))},${Math.round(lerp(18, 170, dawn * 0.5))},${Math.round(lerp(44, 140, dawn * 0.5))})`);
  sky.addColorStop(1, `rgb(${Math.round(lerp(30, 255, dawn * 0.8))},${Math.round(lerp(30, 190, dawn * 0.8))},${Math.round(lerp(60, 120, dawn * 0.7))})`);
  g.fillStyle = sky; g.fillRect(wx, wy, ww, wh);
  g.save(); g.beginPath(); g.rect(wx, wy, ww, wh); g.clip();
  for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(255,255,255,${(0.5 * (1 - dawn) * hash(i, 3)).toFixed(3)})`; g.fillRect(wx + hash(i, 1) * ww, wy + hash(i, 2) * wh * 0.6, 3, 3); }
  const mx = lerp(wx + 40, wx + ww - 40, moonU), my = wy + 140 - Math.sin(moonU * Math.PI) * 80;
  glow(g, mx, my, 120, "255,250,230", 0.3 * (1 - dawn)); g.fillStyle = `rgba(250,246,230,${1 - dawn})`; g.beginPath(); g.arc(mx, my, 34, 0, Math.PI * 2); g.fill();
  if (dawn > 0) glow(g, wx + ww * 0.3, wy + wh, 400, "255,170,90", 0.6 * dawn);
  // rooftops, lit windows going out through the night
  for (let i = 0; i < 9; i++) {
    const bx = wx + i * 52 - 10, bh = 90 + hash(i, 5) * 140;
    g.fillStyle = "#08080c"; g.fillRect(bx, wy + wh - bh, 50, bh);
    for (let k = 0; k < 6; k++) if (hash(i * 7 + k, 6) > 0.4 + 0.5 * night) { g.fillStyle = "rgba(255,210,140,0.8)"; g.fillRect(bx + 8 + (k % 3) * 13, wy + wh - bh + 14 + Math.floor(k / 3) * 22, 7, 10); }
  }
  g.restore();
  // frame and sill
  g.strokeStyle = "#e9e4da"; g.lineWidth = 18; g.strokeRect(wx, wy, ww, wh);
  g.lineWidth = 10; g.beginPath(); g.moveTo(wx + ww / 2, wy); g.lineTo(wx + ww / 2, wy + wh); g.stroke();
  // moonlight falling into the room
  g.save(); g.globalCompositeOperation = "lighter"; g.fillStyle = `rgba(150,170,220,${(0.06 * (1 - dawn)).toFixed(3)})`;
  g.beginPath(); g.moveTo(wx, wy + wh); g.lineTo(wx + ww, wy + wh); g.lineTo(wx + ww - 200, 1450); g.lineTo(wx - 360, 1450); g.closePath(); g.fill(); g.restore();
  // nightstand
  const ns = g.createLinearGradient(0, 1200, 0, 1450); ns.addColorStop(0, "#6b4d35"); ns.addColorStop(1, "#3a281b");
  g.fillStyle = ns; g.fillRect(60, 1230, 560, 260);
  g.fillStyle = "#7c5a3f"; g.fillRect(40, 1210, 600, 26);
  g.fillStyle = "#2a1d14"; rr(g, 300, 1300, 60, 10, 5); g.fill();
  // the bed's edge on the left, a pillow
  g.fillStyle = "#d9d6cf"; rr(g, -200, 1100, 220, 400, 40); g.fill();
  void f;
}

export const NocheMesilla: React.FC = () => {
  const { f, cue, scene } = useScene();
  const truco = cue("truco."), hora = cue("hora"), noche = cue("noche,"), p80 = cue("80"), termina = cue("termina"), desp = cue("despiertes."),
    c100 = cue("100"), desg = cue("desgasta");
  const draw = (g: G) => {
    const night = smooth(noche - 10, noche + 10, f), dawn = smooth(termina, desp, f) * (1 - smooth(c100 + 20, scene.to, f) * 0.3);
    // the hours: 23:30 at "noche", 6:20 at "termina", 7:00 at "despiertes"
    let mins = 23 * 60 + 30;
    if (f > noche) mins = lerp(23 * 60 + 30, 30 * 60 + 20, eout(noche, termina, f));
    if (f > termina) mins = lerp(30 * 60 + 20, 31 * 60, smooth(termina, desp, f));
    const clockStr = `${Math.floor(mins / 60) % 24}:${Math.floor(mins % 60).toString().padStart(2, "0")}`;
    room(g, f, night, dawn, clamp((mins - 23.5 * 60) / (7.5 * 60)));
    // the phone, propped on its stand on the nightstand
    let pct = lerp(62, 80, eout(noche, p80, f));
    if (f > termina) pct = lerp(80, 100, smooth(termina, desp, f));
    const ring = f > desp && f < desp + 70;
    const sh = ring ? Math.sin(f * 2.2) * 5 : 0;
    const cx = 330 + sh, cy = 1010, w = 270;
    g.fillStyle = "#c9ccd1"; g.beginPath(); g.moveTo(cx - 70, 1212); g.lineTo(cx + 70, 1212); g.lineTo(cx + 40, 1180); g.lineTo(cx - 40, 1180); g.closePath(); g.fill();
    phone(g, cx, cy, w, {
      pct, charging: true, big: 1, cable: 0, dark: true, clock: clockStr, hold: f > p80 && f < termina, date: f > noche + 10 && mins > 24 * 60 ? "martes, 16 de diciembre" : "lunes, 15 de diciembre",
      extraFn: (gg, sw, sh2) => {
        // the alarm: on "hora" its little row; on "despiertes" it rings full screen
        const a = smooth(hora - 6, hora + 6, f);
        if (a > 0 && !ring) { gg.save(); gg.globalAlpha = a; const ax = cx - w / 2 + w * 0.048; text(gg, "⏰ 7:00", ax + sw / 2, cy - (w * 147.6 / 71.6) / 2 + sh2 * 0.29, sw * 0.07, "rgba(255,255,255,0.9)", 700); gg.restore(); }
        if (ring) { gg.fillStyle = "rgba(255,160,60,0.25)"; gg.fillRect(cx - w / 2, cy - w, w, w * 2.2); }
      },
    });
    glow(g, cx, cy, 260, GREEN, 0.06 + 0.06 * Math.sin(f * 0.05));
    // a charging cable behind the stand
    g.strokeStyle = "#e6e6e6"; g.lineWidth = 10; g.beginPath(); g.moveTo(cx, 1218); g.bezierCurveTo(cx + 40, 1260, cx + 160, 1240, cx + 250, 1300); g.stroke();
    // hours spent at 100 %: a strip of the night, each hour a cell, the cells at 100 % in red-orange
    const strip = smooth(c100 - 10, c100 + 8, f);
    if (strip > 0) {
      g.save(); g.globalAlpha = strip;
      const x0 = 560, y0 = 1110, cw = 46;
      for (let h = 0; h < 9; h++) {
        const full = h >= 1 && eout(c100 + h * 3, c100 + h * 3 + 8, f) > 0.5;
        g.fillStyle = full ? "rgba(255,96,40,0.85)" : "rgba(255,255,255,0.12)"; rr(g, x0 + h * cw, y0, cw - 6, 60, 6); g.fill();
        text(g, `${(23 + h) % 24}h`, x0 + h * cw + cw / 2 - 3, y0 + 84, 22, "rgba(255,255,255,0.55)", 600);
      }
      text(g, "horas al 100 %", x0, y0 - 30, 32, "#fff", 700, "left");
      g.restore();
    }
    // Ajustes > Batería: Capacidad máxima, ticking down on "desgasta"
    const cap = smooth(desg - 12, desg, f);
    if (cap > 0) {
      g.save(); g.globalAlpha = cap;
      g.fillStyle = "#1c1c1e"; rr(g, 560, 1250, 450, 110, 22); g.fill();
      text(g, "Capacidad máxima", 590, 1305, 32, "#fff", 500, "left");
      const v = Math.round(lerp(100, 94, eout(desg, scene.to, f)));
      text(g, `${v} %`, 985, 1305, 36, v < 100 ? "#ff8a5c" : "#fff", 700, "right");
      g.restore();
    }
    void truco;
    dust(g, f, true, 26);
  };
  return <Canvas f={f} draw={draw} />;
};
