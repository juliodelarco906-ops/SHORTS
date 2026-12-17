// `hook`, dark, 0 to 6.1 s: "Tu móvil carga del 0 al 80 % volando, y del 80 al 100 va lentísimo."
// Decode: móvil = the iPhone 15 on its back-lit lock screen; carga = the USB-C cable already seated at frame 0, the
// charge (green) streaming up it; 0 al 80 = the lock-screen figure and the curve beside it shoot up together;
// volando = the stream is a flood, the curve is steep; 80 al 100 = the stream thins to single drops, the curve bends;
// lentísimo = the figure ticks once in a long while, the minutes axis keeps running.
import React from "react";
import { useScene } from "../../../src/engine";
import { Canvas, chargeChart, clamp, dust, G, GREEN, glow, hash, KNEE, pctAt, phone, smooth, text } from "./CargaKit";

/** the curve's time 0..1 at frame f: constant speed while the current is full, slower once the voltage is held */
export function hookTime(f: number, volando: number) {
  if (f < volando) { const u = clamp(f / volando); return KNEE * (0.04 + 0.96 * u); }
  return KNEE + ((f - volando) / volando) * KNEE * 0.55;
}

/** charge streaming up the cable: dense and fast at full current, sparse and slow after the knee */
export function cableStream(g: G, f: number, cx: number, yPort: number, w: number, rate: number, seed = 0) {
  const s = w / 300, y = yPort + 6 * s;
  const P = (u: number) => {
    // same bezier as cableUSBC, from the boot (u=1) to the bottom (u=0)
    const t = 1 - u, p0 = [cx, y + 60 * s], p1 = [cx, y + 220 * s], p2 = [cx + 120 * s, y + 260 * s], p3 = [cx + 150 * s, y + 520 * s];
    const a = (1 - t) ** 3, b = 3 * (1 - t) ** 2 * t, c = 3 * (1 - t) * t * t, d = t ** 3;
    return [a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1]];
  };
  g.save(); g.globalCompositeOperation = "lighter";
  const n = Math.round(4 + 26 * rate);
  for (let i = 0; i < n; i++) {
    const sp = 0.012 + 0.03 * rate;
    const u = (hash(i, 9 + seed) + f * sp) % 1;
    const [px, py] = P(u);
    glow(g, px, py, 16 * s + 10 * rate * s, GREEN, 0.25 + 0.5 * rate);
    g.fillStyle = "rgba(220,255,225,0.9)"; g.beginPath(); g.arc(px, py, 3.5 * s, 0, Math.PI * 2); g.fill();
  }
  g.restore();
}

export const HookX1: React.FC = () => {
  const { f, cue, scene } = useScene();
  const volando = cue("volando,"), y2 = cue("y"), cien = cue("100"), lent = cue("lentísimo.");
  const draw = (g: G) => {
    const t = hookTime(f, volando), pct = pctAt(t);
    const rate = f < volando ? 1 : Math.max(0.08, 1 - smooth(volando, cien, f) * 0.92);
    // a slow push in, the whole scene long
    const k = 1 + 0.05 * smooth(0, scene.to, f);
    g.save(); g.translate(540, 990); g.scale(k, k); g.translate(-540, -990);
    // the desk: a dark slab with a warm light sweeping across it
    const desk = g.createLinearGradient(0, 1150, 0, 1500);
    desk.addColorStop(0, "#1b1a19"); desk.addColorStop(1, "#0b0b0b");
    g.fillStyle = desk; g.fillRect(-100, 1150, 1300, 400);
    glow(g, 200 + (f % 600) * 1.3, 1250, 420, "255,214,160", 0.06);
    // phone (thread object 1). Frame 0: the cable is already seated and the iOS card has just popped
    const pop = 0.85 + 0.15 * smooth(0, 10, f);
    const cx = 290, cy = 950, w = 370 * pop, h = w * 147.6 / 71.6;
    cableStream(g, f, cx, cy + h / 2, w, rate);
    phone(g, cx, cy, w, { pct, charging: true, big: 1, cable: 1, dark: true });
    // a glow that breathes with the current, around the phone
    glow(g, cx, cy + h * 0.1, 300, GREEN, 0.10 * rate + 0.03);
    // the chart (thread object 2), beside it
    chargeChart(g, 600, 640, 430, 600, t, true);
    // on "volando": the steep part flashes as it is drawn; on "lentísimo" the end dot is slow to blink
    if (f >= volando - 8 && f < volando + 20) glow(g, 600 + 430 * KNEE, 640 + 600 * 0.2, 160, GREEN, 0.4 * (1 - clamp((f - volando) / 20)));
    // the minutes the curve has run, a readout under the axis that keeps rolling
    const mins = Math.round(t * 90);
    text(g, `${mins} min`, 600 + 430 * t, 640 + 600 + 80, 34, "rgba(255,255,255,0.9)", 700);
    if (f > lent) {
      const a = 0.5 + 0.5 * Math.sin((f - lent) * 0.08);
      glow(g, 600 + 430 * t, 640 + 600 - (pct / 100) * 600, 70, "255,255,255", 0.15 * a);
    }
    void y2;
    g.restore();
    dust(g, f, true, 30);
  };
  return <Canvas f={f} draw={draw} />;
};
