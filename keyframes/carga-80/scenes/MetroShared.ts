// The metro car of `metro`, `tension` and `modo`: the graphite of the anode as a carriage, the lithium ions as the
// people getting in. Side-on cutaway of a Madrid Metro car (white body, red band, longitudinal benches, grab poles,
// two pairs of sliding doors), drawn once and filled seat by seat.
import { clamp, G, GREEN, glow, hash, HEAT, rr, text } from "./CargaKit";

export type Slot = { x: number; y: number; order: number; seat: boolean };
export const CAR = { x: 70, y: 0, w: 940, h: 420 };

/** 44 places: 16 seats on the bench, two rows of standing room; filled nearest the doors first */
export function carSlots(y0: number): Slot[] {
  const out: Slot[] = [], doors = [CAR.x + CAR.w * 0.3, CAR.x + CAR.w * 0.7];
  const floor = y0 + CAR.h - 52;
  for (let i = 0; i < 16; i++) out.push({ x: CAR.x + 80 + i * ((CAR.w - 160) / 15), y: floor - 58, order: 0, seat: true });
  for (let r = 0; r < 2; r++) for (let i = 0; i < 14; i++) out.push({ x: CAR.x + 110 + i * ((CAR.w - 220) / 13) + (r ? 26 : 0), y: floor - 150 - r * 92, order: 0, seat: false });
  for (const s of out) s.order = Math.min(...doors.map((d) => Math.abs(s.x - d))) + (s.seat ? 0 : 140) + hash(s.x, s.y) * 90;
  return out.sort((a, b) => a.order - b.order);
}

/** one passenger: a lithium ion, green, as a head and shoulders */
export function ion(g: G, x: number, y: number, s: number, a = 1, hot = 0) {
  g.save(); g.globalAlpha = a;
  const c = hot > 0 ? `rgb(${Math.round(52 + 200 * hot)},${Math.round(199 - 90 * hot)},${Math.round(89 - 50 * hot)})` : `rgb(${GREEN})`;
  glow(g, x, y, 34 * s, hot > 0.3 ? HEAT : GREEN, 0.25);
  g.fillStyle = c; rr(g, x - 17 * s, y + 4 * s, 34 * s, 40 * s, 14 * s); g.fill();
  const hg = g.createRadialGradient(x - 5 * s, y - 16 * s, 2, x, y - 12 * s, 16 * s);
  hg.addColorStop(0, "#c9ffd6"); hg.addColorStop(1, c);
  g.fillStyle = hg; g.beginPath(); g.arc(x, y - 12 * s, 14 * s, 0, Math.PI * 2); g.fill();
  g.restore();
}

/** the car, y0 = its roof. doors 0..1 open, bulge 0..1 swollen sides, heat 0..1 */
export function car(g: G, f: number, y0: number, o: { doors: number; heat?: number; bulge?: number; dark: boolean; label?: number }) {
  const { x, w, h } = CAR, heat = o.heat ?? 0, bulge = o.bulge ?? 0;
  // body outline, swelling outwards when bulge > 0
  const body = (inset: number) => {
    const b = 46 * bulge;
    g.beginPath();
    g.moveTo(x + inset + 30, y0 + inset);
    g.quadraticCurveTo(x + w / 2, y0 + inset - b, x + w - inset - 30, y0 + inset);
    g.quadraticCurveTo(x + w - inset, y0 + inset, x + w - inset, y0 + inset + 30);
    g.quadraticCurveTo(x + w - inset + b * 0.6, y0 + h / 2, x + w - inset, y0 + h - inset - 20);
    g.lineTo(x + w - inset - 20, y0 + h - inset);
    g.quadraticCurveTo(x + w / 2, y0 + h - inset + b, x + inset + 20, y0 + h - inset);
    g.lineTo(x + inset, y0 + h - inset - 20);
    g.quadraticCurveTo(x + inset - b * 0.6, y0 + h / 2, x + inset, y0 + inset + 30);
    g.quadraticCurveTo(x + inset, y0 + inset, x + inset + 30, y0 + inset);
    g.closePath();
  };
  // shadow + rails
  g.save(); g.globalAlpha = o.dark ? 0.7 : 0.25; g.filter = "blur(16px)"; g.fillStyle = "#000"; g.fillRect(x + 20, y0 + h, w - 40, 30); g.restore();
  g.fillStyle = o.dark ? "#3a3a3c" : "#8d8d92"; g.fillRect(0, y0 + h + 34, 1080, 10);
  for (let i = 0; i < 14; i++) { g.fillStyle = o.dark ? "#2a2522" : "#a08b74"; g.fillRect(((i * 90 - f * 0) % 1170) - 40, y0 + h + 44, 50, 14); }
  // bogies
  for (const bx of [x + 140, x + w - 140]) { g.fillStyle = "#1c1c1e"; rr(g, bx - 90, y0 + h - 4, 180, 40, 10); g.fill(); for (const d of [-50, 50]) { g.fillStyle = "#3b3b3e"; g.beginPath(); g.arc(bx + d, y0 + h + 30, 18, 0, Math.PI * 2); g.fill(); } }
  // the shell
  const sg = g.createLinearGradient(0, y0, 0, y0 + h);
  sg.addColorStop(0, "#f7f7f5"); sg.addColorStop(1, "#d8d8d4");
  g.fillStyle = sg; body(0); g.fill();
  // interior, cut away
  g.save(); body(20); g.clip();
  const ig = g.createLinearGradient(0, y0, 0, y0 + h);
  ig.addColorStop(0, "#e9e6df"); ig.addColorStop(1, "#c9c4ba");
  g.fillStyle = ig; g.fillRect(x, y0 - 60, w, h + 120);
  // windows on the far wall, a tunnel streaking past
  for (let i = 0; i < 7; i++) {
    const wx = x + 60 + i * ((w - 120) / 7);
    if (Math.abs(wx + 50 - (x + w * 0.3)) < 70 || Math.abs(wx + 50 - (x + w * 0.7)) < 70) continue;
    g.fillStyle = "#1d1f22"; rr(g, wx, y0 + 60, 100, 120, 14); g.fill();
    for (let k = 0; k < 3; k++) { const lx = wx + ((f * 9 + k * 40 + i * 17) % 100); g.fillStyle = "rgba(255,230,170,0.5)"; g.fillRect(lx, y0 + 60 + 30 + k * 30, 22, 3); }
  }
  // grab rail and poles
  g.strokeStyle = "#b7bcc2"; g.lineWidth = 6; g.beginPath(); g.moveTo(x + 40, y0 + 46); g.lineTo(x + w - 40, y0 + 46); g.stroke();
  for (let i = 0; i < 6; i++) { const px = x + 120 + i * ((w - 240) / 5); g.lineWidth = 7; g.beginPath(); g.moveTo(px, y0 + 46); g.lineTo(px, y0 + h - 40); g.stroke(); }
  // bench along the wall (Madrid's longitudinal seating), red upholstery
  g.fillStyle = "#b3262d"; rr(g, x + 40, y0 + h - 130, w - 80, 34, 10); g.fill();
  g.fillStyle = "#8c1d23"; rr(g, x + 40, y0 + h - 98, w - 80, 46, 8); g.fill();
  // floor
  g.fillStyle = "#6e6a64"; g.fillRect(x, y0 + h - 52, w, 40);
  // heat inside
  if (heat > 0) { g.save(); g.globalCompositeOperation = o.dark ? "lighter" : "multiply"; g.fillStyle = `rgba(${HEAT},${(0.35 * heat).toFixed(3)})`; g.fillRect(x, y0 - 60, w, h + 120); g.restore(); }
  g.restore();
  // red band and the doors on the shell (doors drawn as open gaps when sliding)
  g.save(); body(0); g.clip();
  g.fillStyle = "#c8102e"; g.fillRect(x, y0 + h - 22, w, 22);
  g.fillStyle = "#c8102e"; g.fillRect(x, y0, w, 14);
  g.restore();
  for (const dx of [x + w * 0.3, x + w * 0.7]) {
    const op = clamp(o.doors) * 52;
    for (const s of [-1, 1]) {
      const lx = dx + s * (op + 26) - 26;
      g.fillStyle = "rgba(215,215,210,0.9)"; rr(g, lx, y0 + 34, 52, h - 70, 6); g.fill();
      g.strokeStyle = "rgba(0,0,0,0.25)"; g.lineWidth = 3; rr(g, lx, y0 + 34, 52, h - 70, 6); g.stroke();
      g.fillStyle = "rgba(30,32,35,0.85)"; rr(g, lx + 10, y0 + 70, 32, 120, 6); g.fill();
    }
  }
  // the outline
  g.strokeStyle = o.dark ? "rgba(255,255,255,0.4)" : "rgba(0,0,0,0.28)"; g.lineWidth = 4; body(0); g.stroke();
  if ((o.label ?? 0) > 0) {
    g.save(); g.globalAlpha = o.label ?? 0;
    g.strokeStyle = o.dark ? "rgba(255,255,255,0.6)" : "rgba(0,0,0,0.6)"; g.lineWidth = 2;
    g.beginPath(); g.moveTo(x + w - 60, y0 - 4); g.lineTo(x + w - 60, y0 - 40); g.stroke();
    text(g, "grafito, el lado negativo", x + w - 60, y0 - 62, 32, o.dark ? "#fff" : "#111", 600, "right");
    g.restore();
  }
}

/** the people in the car at frame f: n placed, plus those on their way in */
export function fill(g: G, f: number, y0: number, slots: Slot[], placed: number, opts: { speed: number; hot?: number; hunting?: number; seed?: number }) {
  const doors = [CAR.x + CAR.w * 0.3, CAR.x + CAR.w * 0.7];
  const n = Math.floor(placed), frac = placed - n;
  for (let i = 0; i < Math.min(n, slots.length); i++) {
    const s = slots[i], bob = Math.sin(f * 0.15 + i) * 1.5;
    ion(g, s.x, s.y + bob - (s.seat ? 0 : 10), 0.9, 1, opts.hot);
  }
  // the next one, walking in from the nearest door
  if (n < slots.length && frac > 0) {
    const s = slots[n], d = doors.reduce((a, b) => (Math.abs(b - s.x) < Math.abs(a - s.x) ? b : a));
    const u = frac, sx = d, sy = y0 + CAR.h + 60;
    const hunt = opts.hunting ? Math.sin(u * Math.PI * 4) * 40 * opts.hunting : 0;
    const x = sx + (s.x - sx) * u + hunt, y = sy + (s.y - sy) * Math.min(1, u * 1.6);
    ion(g, x, y, 0.9, 1, opts.hot);
  }
}
