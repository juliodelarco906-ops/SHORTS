// `casa`, dark, 15.8 to 20.1 s: "Imagina que enchufas el móvil antes de salir de casa, y lo miras cada cinco minutos."
// A hallway at night, one warm lamp. A Spanish Schuko socket, the 20 W USB-C brick, the cable to the phone propped on
// the console, the wall clock, the front door with the keys on their hook. "enchufas": the brick slides in and seats,
// the phone wakes. "casa,": the keys come off the hook and the door opens on the landing light. "miras": the phone
// lights again, higher. "cinco": the clock's minute hand jumps five minutes and the phone lights higher still;
// "minutos." once more.
import React from "react";
import { useScene } from "../../../src/engine";
import { Canvas, clamp, dust, eout, G, GREEN, glow, hash, lerp, phone, rr, smooth, text } from "./CargaKit";

function wall(g: G, f: number) {
  const w = g.createLinearGradient(0, 520, 0, 1450);
  w.addColorStop(0, "#2a2420"); w.addColorStop(1, "#16120f");
  g.fillStyle = w; g.fillRect(0, 480, 1080, 1000);
  // plaster texture
  for (let i = 0; i < 900; i++) {
    g.fillStyle = `rgba(255,240,220,${(0.01 + hash(i, 1) * 0.025).toFixed(3)})`;
    g.fillRect(hash(i, 2) * 1080, 500 + hash(i, 3) * 960, 2 + hash(i, 4) * 3, 2 + hash(i, 5) * 3);
  }
  // the lamp's pool of light, breathing a little
  glow(g, 430, 760, 620, "255,190,120", 0.16 + 0.01 * Math.sin(f * 0.05));
  // skirting board and floor
  g.fillStyle = "#0f0c0a"; g.fillRect(0, 1380, 1080, 100);
  g.fillStyle = "#3a332d"; g.fillRect(0, 1366, 1080, 14);
}

function clock(g: G, cx: number, cy: number, r: number, minutes: number) {
  g.save(); g.globalAlpha = 0.6; g.filter = "blur(10px)"; g.fillStyle = "#000"; g.beginPath(); g.arc(cx + 10, cy + 16, r, 0, Math.PI * 2); g.fill(); g.restore();
  const rim = g.createLinearGradient(cx - r, cy - r, cx + r, cy + r); rim.addColorStop(0, "#4a4a4e"); rim.addColorStop(1, "#161618");
  g.fillStyle = rim; g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fill();
  g.fillStyle = "#efe9df"; g.beginPath(); g.arc(cx, cy, r * 0.9, 0, Math.PI * 2); g.fill();
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2, l = i % 5 ? 0.05 : 0.12;
    g.strokeStyle = "#1a1a1a"; g.lineWidth = i % 5 ? 2 : 5;
    g.beginPath(); g.moveTo(cx + Math.sin(a) * r * 0.84, cy - Math.cos(a) * r * 0.84); g.lineTo(cx + Math.sin(a) * r * (0.84 - l), cy - Math.cos(a) * r * (0.84 - l)); g.stroke();
  }
  for (let hNum = 1; hNum <= 12; hNum++) { const a = (hNum / 12) * Math.PI * 2; text(g, `${hNum}`, cx + Math.sin(a) * r * 0.6, cy - Math.cos(a) * r * 0.6, r * 0.17, "#1a1a1a", 600); }
  const ha = ((minutes / 60) / 12) * Math.PI * 2, ma = ((minutes % 60) / 60) * Math.PI * 2;
  g.lineCap = "round";
  g.strokeStyle = "#111"; g.lineWidth = 10; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.sin(ha) * r * 0.45, cy - Math.cos(ha) * r * 0.45); g.stroke();
  g.lineWidth = 6; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.sin(ma) * r * 0.74, cy - Math.cos(ma) * r * 0.74); g.stroke();
  g.fillStyle = "#c33"; g.beginPath(); g.arc(cx, cy, 7, 0, Math.PI * 2); g.fill();
  // glass reflection
  g.save(); g.globalAlpha = 0.18; g.fillStyle = "#fff"; g.beginPath(); g.ellipse(cx - r * 0.3, cy - r * 0.4, r * 0.5, r * 0.22, -0.6, 0, Math.PI * 2); g.fill(); g.restore();
}

/** Schuko socket (Spain), white plate, the round recess, two pins' holes, the earth clips */
function socket(g: G, cx: number, cy: number, s: number) {
  g.fillStyle = "rgba(0,0,0,0.5)"; rr(g, cx - 92 * s + 6, cy - 92 * s + 8, 184 * s, 184 * s, 22 * s); g.fill();
  const pl = g.createLinearGradient(cx - 90 * s, cy - 90 * s, cx + 90 * s, cy + 90 * s); pl.addColorStop(0, "#f3f1ec"); pl.addColorStop(1, "#cfcac0");
  g.fillStyle = pl; rr(g, cx - 92 * s, cy - 92 * s, 184 * s, 184 * s, 22 * s); g.fill();
  g.fillStyle = "#d9d4ca"; g.beginPath(); g.arc(cx, cy, 64 * s, 0, Math.PI * 2); g.fill();
  g.fillStyle = "#bdb7ab"; g.beginPath(); g.arc(cx, cy, 58 * s, 0, Math.PI * 2); g.fill();
  g.fillStyle = "#2a2a2a"; for (const d of [-1, 1]) { g.beginPath(); g.arc(cx + d * 24 * s, cy, 7 * s, 0, Math.PI * 2); g.fill(); }
  g.fillStyle = "#9aa0a6"; for (const d of [-1, 1]) rr(g, cx - 9 * s, cy + d * 56 * s - 4 * s, 18 * s, 8 * s, 2), g.fill();
}

/** the 20 W USB-C power adapter: a white cube with its rounded edges, seen on its face */
function brick(g: G, cx: number, cy: number, s: number) {
  g.save(); g.globalAlpha = 0.55; g.filter = "blur(12px)"; g.fillStyle = "#000"; rr(g, cx - 60 * s + 14, cy - 60 * s + 18, 120 * s, 120 * s, 22 * s); g.fill(); g.restore();
  const b = g.createLinearGradient(cx - 60 * s, cy - 60 * s, cx + 60 * s, cy + 60 * s); b.addColorStop(0, "#ffffff"); b.addColorStop(1, "#d2d2d4");
  g.fillStyle = b; rr(g, cx - 60 * s, cy - 60 * s, 120 * s, 120 * s, 22 * s); g.fill();
  g.strokeStyle = "rgba(0,0,0,0.08)"; g.lineWidth = 2; rr(g, cx - 54 * s, cy - 54 * s, 108 * s, 108 * s, 18 * s); g.stroke();
  // USB-C port at its bottom face, seen from slightly above
  g.fillStyle = "#1c1c1e"; rr(g, cx - 16 * s, cy + 46 * s, 32 * s, 10 * s, 5 * s); g.fill();
}

function door(g: G, f: number, open: number) {
  // frame
  g.fillStyle = "#2f2822"; g.fillRect(800, 560, 300, 820);
  g.fillStyle = "#1a1512"; g.fillRect(830, 590, 260, 790);
  // the landing light behind it, revealed as it opens
  if (open > 0) {
    const l = g.createLinearGradient(830, 0, 1080, 0); l.addColorStop(0, `rgba(255,236,200,${0.85 * open})`); l.addColorStop(1, `rgba(255,220,170,${0.5 * open})`);
    g.fillStyle = l; g.fillRect(830, 590, 260, 790);
    // light spilling on the floor
    g.save(); g.globalCompositeOperation = "lighter"; g.fillStyle = `rgba(255,220,170,${0.18 * open})`;
    g.beginPath(); g.moveTo(830, 1380); g.lineTo(1080, 1380); g.lineTo(1080, 1480); g.lineTo(520, 1480); g.closePath(); g.fill(); g.restore();
  }
  // the door leaf, swinging in: narrower as it opens
  const w = 260 * (1 - 0.72 * open);
  const d = g.createLinearGradient(830, 0, 830 + w, 0); d.addColorStop(0, "#5a4636"); d.addColorStop(1, "#3c2e24");
  g.fillStyle = d; g.fillRect(830, 590, w, 790);
  g.strokeStyle = "rgba(0,0,0,0.35)"; g.lineWidth = 3;
  for (const yy of [640, 1000]) g.strokeRect(830 + w * 0.15, yy, w * 0.7, 300);
  // handle
  g.fillStyle = "#c9b48a"; rr(g, 830 + w * 0.84, 1010, 40 * (1 - 0.5 * open), 12, 6); g.fill();
  void f;
}

export const CasaRecibidor: React.FC = () => {
  const { f, cue, scene } = useScene();
  const ench = cue("enchufas"), casa = cue("casa,"), miras = cue("miras"), cinco = cue("cinco"), mins = cue("minutos.");
  const draw = (g: G) => {
    const k = 1 + 0.04 * smooth(scene.from - 6, scene.to, f);
    g.save(); g.translate(540, 1000); g.scale(k, k); g.translate(-540, -1000);
    wall(g, f);
    // the minutes on the wall clock: 8:15, then a jump of five at each look
    const m = 8 * 60 + 15 + 5 * eout(cinco, cinco + 6, f) + 5 * eout(mins, mins + 6, f) + 5 * eout(scene.to - 14, scene.to - 8, f);
    clock(g, 250, 700, 120, m);
    door(g, f, eout(casa, casa + 24, f));
    // keys on their hook by the door, lifted off on "casa,"
    const lift = eout(casa - 4, casa + 14, f);
    g.fillStyle = "#8b8f94"; g.beginPath(); g.arc(740, 820, 9, 0, Math.PI * 2); g.fill();
    if (lift < 1) {
      g.save(); g.globalAlpha = 1 - lift; g.translate(740 + 60 * lift, 820 - 120 * lift);
      const sw = Math.sin(f * 0.12) * 0.15;
      g.rotate(sw);
      g.strokeStyle = "#c8ccd1"; g.lineWidth = 5; g.beginPath(); g.arc(0, 26, 20, 0, Math.PI * 2); g.stroke();
      g.fillStyle = "#b8bcc2"; rr(g, -8, 44, 16, 80, 4); g.fill();
      g.fillStyle = "#c9a45a"; rr(g, 6, 44, 14, 68, 4); g.fill();
      g.restore();
    }
    // the console shelf
    const sh = g.createLinearGradient(0, 1250, 0, 1290); sh.addColorStop(0, "#7a5a3e"); sh.addColorStop(1, "#4a3424");
    g.fillStyle = sh; g.fillRect(80, 1250, 680, 36);
    g.fillStyle = "rgba(0,0,0,0.4)"; g.fillRect(80, 1286, 680, 18);
    // socket, and the brick sliding in on "enchufas"
    socket(g, 250, 1040, 0.95);
    const seat = eout(ench - 14, ench, f);
    const bx = 250, by = lerp(1250, 1040, seat), bs = 1.0;
    // the cable from the brick to the phone
    const pcx = 560, pcy = 1060, pw = 230, ph = pw * 147.6 / 71.6;
    g.strokeStyle = "#ececee"; g.lineWidth = 14; g.lineCap = "round";
    g.beginPath(); g.moveTo(bx, by + 56); g.bezierCurveTo(bx + 20, by + 260, pcx - 40, pcy + ph / 2 + 120, pcx, pcy + ph / 2 + 40); g.stroke();
    // charge running down it once plugged
    if (f > ench) for (let i = 0; i < 8; i++) {
      const u = ((f - ench) * 0.025 + i / 8) % 1, t = u;
      const P = (a: number, b: number, c: number, d: number) => (1 - t) ** 3 * a + 3 * (1 - t) ** 2 * t * b + 3 * (1 - t) * t * t * c + t ** 3 * d;
      const x = P(bx, bx + 20, pcx - 40, pcx), y = P(by + 56, by + 260, pcy + ph / 2 + 120, pcy + ph / 2 + 40);
      glow(g, x, y, 22, GREEN, 0.5); g.fillStyle = "#eaffee"; g.beginPath(); g.arc(x, y, 4, 0, Math.PI * 2); g.fill();
    }
    brick(g, bx, by, bs);
    // the phone propped on the shelf: its screen wakes on each look and shows a higher figure
    const looks = [ench + 4, miras, cinco + 4, mins + 4, scene.to - 10];
    const pcts = [23, 41, 57, 71, 80];
    let idx = -1; for (let i = 0; i < looks.length; i++) if (f >= looks[i]) idx = i;
    const lastLook = idx >= 0 ? looks[idx] : -999;
    const scr = idx < 0 ? 0 : clamp(1 - Math.max(0, f - lastLook - 40) / 12, 0.3, 1);
    const p = idx < 0 ? 22 : pcts[idx];
    const hh = Math.floor(m / 60), mm = Math.floor(m % 60);
    phone(g, pcx, pcy, pw, { pct: p, charging: f > ench, big: 1, screen: scr, cable: 0, dark: true, clock: `${hh}:${mm.toString().padStart(2, "0")}`, date: "lunes, 15 de diciembre" });
    if (f > ench && f < ench + 20) glow(g, pcx, pcy, 300, GREEN, 0.4 * (1 - (f - ench) / 20));
    g.restore();
    dust(g, f, true, 34);
  };
  return <Canvas f={f} draw={draw} />;
};
