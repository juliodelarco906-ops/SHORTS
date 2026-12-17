// carga-80, the reel's own drawing kit: one canvas per scene, the iPhone 15 (thread object 1), the CC-CV charge
// curve (thread object 2), and small helpers. Geometry of the phone from Apple's iPhone 15 spec sheet
// (71.6 x 147.6 mm, Dynamic Island, USB-C) and its iOS lock screen.
import React, { useLayoutEffect, useRef } from "react";

export type G = CanvasRenderingContext2D;
export const GREEN = "52,199,89"; // iOS charging green: the one colour of charge in this reel
export const HEAT = "255,96,40";
export const FONT = "Inter, Figtree, system-ui, sans-serif";

export const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const smooth = (a: number, b: number, f: number) => { const u = clamp((f - a) / (b - a)); return u * u * (3 - 2 * u); };
export const eout = (a: number, b: number, f: number) => { const u = clamp((f - a) / (b - a)); return 1 - Math.pow(1 - u, 3); };
export const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
export const hash = (i: number, s = 0) => { const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };

export function rr(g: G, x: number, y: number, w: number, h: number, r: number) {
  r = Math.min(r, w / 2, h / 2);
  g.beginPath();
  g.moveTo(x + r, y); g.lineTo(x + w - r, y); g.quadraticCurveTo(x + w, y, x + w, y + r);
  g.lineTo(x + w, y + h - r); g.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  g.lineTo(x + r, y + h); g.quadraticCurveTo(x, y + h, x, y + h - r);
  g.lineTo(x, y + r); g.quadraticCurveTo(x, y, x + r, y); g.closePath();
}

export function glow(g: G, x: number, y: number, r: number, rgb: string, a: number) {
  if (a <= 0.003 || r <= 0) return;
  const gr = g.createRadialGradient(x, y, 0, x, y, r);
  gr.addColorStop(0, `rgba(${rgb},${a.toFixed(3)})`); gr.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
}

export function text(g: G, s: string, x: number, y: number, size: number, color: string, weight = 600, align: CanvasTextAlign = "center") {
  g.font = `${weight} ${size}px ${FONT}`; g.fillStyle = color; g.textAlign = align; g.textBaseline = "middle"; g.fillText(s, x, y);
}

/** dust in the air in front of everything, out of focus: the stage is never still */
export function dust(g: G, f: number, dark: boolean, n = 40) {
  g.save();
  for (let i = 0; i < n; i++) {
    const x = (hash(i, 1) * 1180 + f * (0.15 + hash(i, 2) * 0.4)) % 1180 - 50;
    const y = 540 + ((hash(i, 3) * 900 + 900 - f * (0.08 + hash(i, 4) * 0.2)) % 900);
    g.globalAlpha = (0.08 + 0.2 * hash(i, 5)) * (0.6 + 0.4 * Math.sin(f * 0.05 + i));
    g.fillStyle = dark ? "#fff3dc" : "#8a7a66";
    g.beginPath(); g.arc(x, y, 1 + hash(i, 6) * 1.8, 0, Math.PI * 2); g.fill();
  }
  g.restore();
}

/** charge curve of a phone on a fast charger (BU-409): constant current to ~80 % in 42 % of the time, then the
 *  voltage is held and the current decays, so the last 20 % takes the rest */
export const KNEE = 0.42;
export const pctAt = (t: number) => {
  t = clamp(t);
  if (t < KNEE) { const u = t / KNEE; return 80 * (u * 1.12 - 0.12 * u * u); }
  const u = (t - KNEE) / (1 - KNEE);
  return 80 + 20 * (1 - Math.exp(-3.2 * u)) / (1 - Math.exp(-3.2));
};
/** inverse: the time at which the curve reaches p */
export const timeAt = (p: number) => { let a = 0, b = 1; for (let i = 0; i < 30; i++) { const m = (a + b) / 2; if (pctAt(m) < p) a = m; else b = m; } return (a + b) / 2; };

export type PhoneOpts = {
  pct: number; charging?: boolean; screen?: number; clock?: string; date?: string; cable?: number; dark?: boolean;
  big?: number; // 0..1 the iOS charging card (big battery + figure) instead of the small status glyph
  hold?: boolean; // optimised charging: the "carga en espera" line
  notif?: string; extraFn?: (g: G, w: number, h: number) => void;
};

/** iPhone 15 seen from the front, centred on (cx, cy), w wide (real ratio 71.6 : 147.6) */
export function phone(g: G, cx: number, cy: number, w: number, o: PhoneOpts) {
  const h = w * 147.6 / 71.6, x = cx - w / 2, y = cy - h / 2, R = w * 0.17;
  const screen = o.screen ?? 1;
  g.save();
  // shadow on the ground
  g.save(); g.globalAlpha = o.dark ? 0.6 : 0.22; g.filter = `blur(${(w * 0.08).toFixed(0)}px)`;
  g.fillStyle = "#000"; rr(g, x + w * 0.05, y + h * 0.04, w, h, R); g.fill(); g.restore();
  // cable first: it leaves the port at the bottom
  if ((o.cable ?? 0) > 0) cableUSBC(g, cx, y + h, w, o.cable ?? 1);
  // aluminium band
  const band = g.createLinearGradient(x, 0, x + w, 0);
  band.addColorStop(0, "#3a3b3e"); band.addColorStop(0.06, "#c9cbd0"); band.addColorStop(0.12, "#55575b");
  band.addColorStop(0.88, "#55575b"); band.addColorStop(0.94, "#d6d8dc"); band.addColorStop(1, "#3a3b3e");
  g.fillStyle = band; rr(g, x, y, w, h, R); g.fill();
  // side buttons
  g.fillStyle = "#6d6f74";
  rr(g, x - w * 0.018, y + h * 0.17, w * 0.02, h * 0.05, 3); g.fill();
  rr(g, x - w * 0.018, y + h * 0.25, w * 0.02, h * 0.08, 3); g.fill();
  rr(g, x - w * 0.018, y + h * 0.35, w * 0.02, h * 0.08, 3); g.fill();
  rr(g, x + w - w * 0.002, y + h * 0.26, w * 0.02, h * 0.12, 3); g.fill();
  // black glass
  const b = w * 0.028; g.fillStyle = "#050506"; rr(g, x + b, y + b, w - 2 * b, h - 2 * b, R - b); g.fill();
  // the display
  const m = w * 0.048, sx = x + m, sy = y + m, sw = w - 2 * m, sh = h - 2 * m, sr = R - m;
  g.save(); rr(g, sx, sy, sw, sh, sr); g.clip();
  if (screen > 0.001) {
    g.globalAlpha = screen;
    const wall = g.createLinearGradient(0, sy, 0, sy + sh);
    wall.addColorStop(0, "#1b2433"); wall.addColorStop(0.45, "#2c2140"); wall.addColorStop(1, "#0d0d14");
    g.fillStyle = wall; g.fillRect(sx, sy, sw, sh);
    // soft wallpaper shapes
    glow(g, sx + sw * 0.25, sy + sh * 0.72, sw * 0.7, "120,80,190", 0.35);
    glow(g, sx + sw * 0.85, sy + sh * 0.35, sw * 0.6, "40,110,150", 0.3);
    const u = sw / 100;
    // status bar
    text(g, o.clock ?? "21:30", sx + sw * 0.17, sy + sh * 0.035, 4.6 * u, "#fff", 600);
    statusBattery(g, sx + sw * 0.86, sy + sh * 0.035, 7.5 * u, o.pct, !!o.charging);
    // date + big clock
    text(g, o.date ?? "miércoles, 17 de diciembre", sx + sw / 2, sy + sh * 0.13, 4.6 * u, "rgba(255,255,255,0.85)", 600);
    text(g, o.clock ?? "21:30", sx + sw / 2, sy + sh * 0.215, 24 * u, "rgba(255,255,255,0.95)", 700);
    const big = o.big ?? 0;
    if (big > 0.01) {
      g.save(); g.globalAlpha = screen * big;
      const by = sy + sh * 0.52;
      bigBattery(g, sx + sw / 2, by, sw * 0.62, o.pct, !!o.charging);
      text(g, `${Math.floor(o.pct)} %`, sx + sw / 2, by + sw * 0.32, 13 * u, `rgb(${GREEN})`, 700);
      if (o.hold) text(g, "Carga en espera", sx + sw / 2, by + sw * 0.46, 5.4 * u, "rgba(255,255,255,0.8)", 600);
      g.restore();
    }
    if (o.notif) {
      const ny = sy + sh * 0.8;
      g.fillStyle = "rgba(60,60,70,0.72)"; rr(g, sx + sw * 0.05, ny, sw * 0.9, sh * 0.1, sw * 0.06); g.fill();
      text(g, o.notif, sx + sw * 0.5, ny + sh * 0.05, 4.4 * u, "#fff", 600);
    }
    // the two lock-screen buttons
    for (const k of [0.17, 0.83]) { g.fillStyle = "rgba(255,255,255,0.16)"; g.beginPath(); g.arc(sx + sw * k, sy + sh * 0.92, sw * 0.07, 0, Math.PI * 2); g.fill(); }
    g.fillStyle = "rgba(255,255,255,0.8)"; rr(g, sx + sw * 0.35, sy + sh * 0.975, sw * 0.3, sh * 0.007, 3); g.fill();
    o.extraFn?.(g, sw, sh);
  }
  g.restore();
  // Dynamic Island
  g.fillStyle = "#000"; rr(g, cx - w * 0.16, sy + sh * 0.015, w * 0.32, w * 0.09, w * 0.045); g.fill();
  g.fillStyle = "#101a2a"; g.beginPath(); g.arc(cx + w * 0.1, sy + sh * 0.015 + w * 0.045, w * 0.022, 0, Math.PI * 2); g.fill();
  // glass reflection
  g.save(); rr(g, x + b, y + b, w - 2 * b, h - 2 * b, R - b); g.clip();
  const refl = g.createLinearGradient(x, y, x + w, y + h * 0.6);
  refl.addColorStop(0, "rgba(255,255,255,0.10)"); refl.addColorStop(0.35, "rgba(255,255,255,0.02)"); refl.addColorStop(0.36, "rgba(255,255,255,0)");
  g.fillStyle = refl; g.fillRect(x, y, w, h); g.restore();
  g.restore();
}

/** the small battery glyph of the status bar */
export function statusBattery(g: G, cx: number, cy: number, w: number, pct: number, charging: boolean) {
  const h = w * 0.48, x = cx - w / 2, y = cy - h / 2;
  g.strokeStyle = "rgba(255,255,255,0.55)"; g.lineWidth = Math.max(1, w * 0.06); rr(g, x, y, w, h, h * 0.3); g.stroke();
  g.fillStyle = "rgba(255,255,255,0.55)"; rr(g, x + w + w * 0.03, cy - h * 0.18, w * 0.07, h * 0.36, 2); g.fill();
  g.fillStyle = charging ? `rgb(${GREEN})` : "#fff"; rr(g, x + w * 0.1, y + h * 0.18, (w * 0.8) * clamp(pct / 100), h * 0.64, h * 0.18); g.fill();
  if (charging) bolt(g, cx, cy, h * 0.8, "#fff");
}

export function bolt(g: G, cx: number, cy: number, s: number, color: string) {
  g.fillStyle = color; g.beginPath();
  g.moveTo(cx + s * 0.08, cy - s * 0.5); g.lineTo(cx - s * 0.28, cy + s * 0.06); g.lineTo(cx - s * 0.02, cy + s * 0.06);
  g.lineTo(cx - s * 0.1, cy + s * 0.5); g.lineTo(cx + s * 0.28, cy - s * 0.08); g.lineTo(cx + s * 0.02, cy - s * 0.08); g.closePath(); g.fill();
}

/** the big battery of the iOS charging card */
export function bigBattery(g: G, cx: number, cy: number, w: number, pct: number, charging: boolean) {
  const h = w * 0.46, x = cx - w / 2, y = cy - h / 2;
  g.fillStyle = "rgba(255,255,255,0.12)"; rr(g, x, y, w, h, h * 0.24); g.fill();
  g.strokeStyle = "rgba(255,255,255,0.35)"; g.lineWidth = w * 0.02; rr(g, x, y, w, h, h * 0.24); g.stroke();
  g.fillStyle = "rgba(255,255,255,0.35)"; rr(g, x + w + w * 0.015, cy - h * 0.17, w * 0.04, h * 0.34, 4); g.fill();
  const p = clamp(pct / 100), ins = w * 0.035;
  const gr = g.createLinearGradient(0, y, 0, y + h);
  gr.addColorStop(0, "#5fe07c"); gr.addColorStop(1, "#23a845");
  g.fillStyle = gr; rr(g, x + ins, y + ins, (w - 2 * ins) * p, h - 2 * ins, h * 0.18); g.fill();
  if (charging) bolt(g, cx, cy, h * 0.7, "rgba(255,255,255,0.95)");
}

/** USB-C cable leaving the bottom port, going down, its boot and braid */
export function cableUSBC(g: G, cx: number, yPort: number, w: number, k: number) {
  const s = w / 300, off = (1 - k) * 160 * s;
  g.save(); g.translate(0, off);
  const y = yPort + 6 * s;
  // cable
  g.strokeStyle = "#e9e9ea"; g.lineWidth = 26 * s; g.lineCap = "round";
  g.beginPath(); g.moveTo(cx, y + 60 * s); g.bezierCurveTo(cx, y + 220 * s, cx + 120 * s, y + 260 * s, cx + 150 * s, y + 520 * s); g.stroke();
  g.strokeStyle = "rgba(0,0,0,0.12)"; g.lineWidth = 6 * s;
  g.beginPath(); g.moveTo(cx + 7 * s, y + 60 * s); g.bezierCurveTo(cx + 7 * s, y + 220 * s, cx + 127 * s, y + 260 * s, cx + 157 * s, y + 520 * s); g.stroke();
  // boot
  const bw = 56 * s, bh = 92 * s, bx = cx - bw / 2;
  const gb = g.createLinearGradient(bx, 0, bx + bw, 0);
  gb.addColorStop(0, "#c8c8ca"); gb.addColorStop(0.4, "#fbfbfb"); gb.addColorStop(1, "#bdbdc0");
  g.fillStyle = gb; rr(g, bx, y, bw, bh, 14 * s); g.fill();
  g.fillStyle = "#a9abaf"; rr(g, cx - 20 * s, y - 14 * s, 40 * s, 16 * s, 5 * s); g.fill();
  g.restore();
}

/** a canvas over the whole frame, masked to the stage band */
export const MASK = "linear-gradient(to bottom, transparent 488px, #000 548px, #000 1430px, transparent 1500px)";
export const Canvas: React.FC<{ f: number; draw: (g: G) => void; mask?: boolean; style?: React.CSSProperties }> = ({ f, draw, mask = true, style }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const g = ref.current?.getContext("2d");
    if (!g) return;
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = "source-over"; g.filter = "none";
    g.clearRect(0, 0, 1080, 1920);
    draw(g);
  });
  return (
    <div style={{ position: "absolute", inset: 0, ...(mask ? { WebkitMaskImage: MASK, maskImage: MASK } : {}), ...style }}>
      <canvas ref={ref} width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920 }} />
    </div>
  );
};

/** the charge chart: % over time, drawn up to time t (0..1). Axes are a real lab plot's: hairlines, ticks, units. */
export function chargeChart(g: G, x: number, y: number, w: number, h: number, t: number, dark: boolean, o: { hot?: number; flat80?: number; label?: boolean; alpha?: number } = {}) {
  const ink = dark ? "255,255,255" : "20,20,20";
  g.save(); g.globalAlpha = o.alpha ?? 1;
  g.strokeStyle = `rgba(${ink},0.16)`; g.lineWidth = 2;
  for (const p of [0, 20, 40, 60, 80, 100]) {
    const yy = y + h - (p / 100) * h; g.beginPath(); g.moveTo(x, yy); g.lineTo(x + w, yy); g.stroke();
    if (o.label !== false) text(g, `${p} %`, x - 16, yy, 30, `rgba(${ink},0.55)`, 500, "right");
  }
  g.strokeStyle = `rgba(${ink},0.6)`; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + h); g.lineTo(x + w, y + h); g.stroke();
  if (o.label !== false) for (const [mm, k] of [[0, 0], [30, 0.33], [60, 0.66], [90, 1]] as [number, number][]) text(g, `${mm} min`, x + w * k, y + h + 34, 30, `rgba(${ink},0.55)`, 500);
  // the curve, with the area under it
  const N = 140, pts: [number, number][] = [];
  for (let i = 0; i <= N; i++) {
    const u = (i / N) * t; let p = pctAt(u);
    if (o.flat80 !== undefined && u > KNEE) p = lerp(p, 80 + (u > 0.9 ? (u - 0.9) * 0 : 0), o.flat80);
    pts.push([x + u * w, y + h - (p / 100) * h]);
  }
  if (pts.length > 1) {
    const area = g.createLinearGradient(0, y, 0, y + h);
    area.addColorStop(0, `rgba(${GREEN},0.35)`); area.addColorStop(1, `rgba(${GREEN},0.02)`);
    g.fillStyle = area; g.beginPath(); g.moveTo(pts[0][0], y + h);
    for (const p of pts) g.lineTo(p[0], p[1]);
    g.lineTo(pts[pts.length - 1][0], y + h); g.closePath(); g.fill();
    g.strokeStyle = `rgb(${GREEN})`; g.lineWidth = 7; g.lineJoin = "round"; g.lineCap = "round";
    g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.stroke();
    const e = pts[pts.length - 1];
    glow(g, e[0], e[1], 46, GREEN, 0.6);
    g.fillStyle = "#fff"; g.beginPath(); g.arc(e[0], e[1], 9, 0, Math.PI * 2); g.fill();
  }
  g.restore();
}
