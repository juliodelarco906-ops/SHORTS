// `modo`, light, 45.4 to 56.3 s: "Así que el cargador cambia de modo. Deja la tensión fija, y va bajando la corriente
// poco a poco, para que los últimos iones encuentren sitio sin forzar. Por eso el último tramo va tan lento."
// The charge as a lab plot (Battery University BU-409, fig. 1): tension and current over time, the car below.
// "modo.": the plot is drawn to the switch, a vertical line drops there. "fija,": the tension line runs on flat at
// 4,2 V. "bajando": the current line falls away, its needle on the ammeter follows. "últimos": the last free places
// in the car take their ions one by one, slowly. "tramo": the last part of the charge, green, lights under the plot.
import React from "react";
import { useScene } from "../../../src/engine";
import { Canvas, clamp, dust, eout, G, GREEN, glow, KNEE, lerp, pctAt, smooth, text } from "./CargaKit";
import { car, carSlots, fill } from "./MetroShared";

const X = 170, Y = 600, W = 820, H = 420;
const volt = (t: number) => (t < KNEE ? 3.7 + 0.5 * Math.pow(t / KNEE, 0.7) : 4.2);
const amp = (t: number) => (t < KNEE ? 3 : 3 * Math.exp(-3.4 * (t - KNEE) / (1 - KNEE)) + 0.08);

function plot(g: G, f: number, tV: number, tI: number, knee: number, tramo: number, focusV: number, focusI: number) {
  // axes, hairline grid
  g.strokeStyle = "rgba(0,0,0,0.08)"; g.lineWidth = 2;
  for (let i = 0; i <= 4; i++) { const y = Y + (H * i) / 4; g.beginPath(); g.moveTo(X, y); g.lineTo(X + W, y); g.stroke(); }
  g.strokeStyle = "rgba(0,0,0,0.7)"; g.lineWidth = 3; g.beginPath(); g.moveTo(X, Y); g.lineTo(X, Y + H); g.lineTo(X + W, Y + H); g.stroke();
  text(g, "tiempo", X + W - 50, Y + H + 34, 30, "rgba(0,0,0,0.55)", 600);
  // the % curve as a filled area, faint; the last stretch lit on "tramo"
  g.save();
  const N = 120;
  g.beginPath(); g.moveTo(X, Y + H);
  for (let i = 0; i <= N; i++) { const t = i / N; g.lineTo(X + t * W, Y + H - (pctAt(t) / 100) * H); }
  g.lineTo(X + W, Y + H); g.closePath(); g.fillStyle = "rgba(0,0,0,0.04)"; g.fill();
  if (tramo > 0) {
    g.beginPath(); g.moveTo(X + KNEE * W, Y + H);
    for (let i = 0; i <= N; i++) { const t = KNEE + (i / N) * (1 - KNEE) * tramo; g.lineTo(X + t * W, Y + H - (pctAt(t) / 100) * H); }
    g.lineTo(X + (KNEE + (1 - KNEE) * tramo) * W, Y + H); g.closePath(); g.fillStyle = `rgba(${GREEN},0.28)`; g.fill();
    g.globalAlpha = tramo; text(g, "del 80 al 100 %", X + W * 0.73, Y + H * 0.42, 34, "#1a7a36", 700); g.globalAlpha = 1;
  }
  g.restore();
  // the switch
  if (knee > 0) {
    const x = X + KNEE * W;
    g.strokeStyle = `rgba(0,0,0,${0.6 * knee})`; g.lineWidth = 3; g.beginPath(); g.moveTo(x, Y + H); g.lineTo(x, Y + H - H * knee); g.stroke();
    g.globalAlpha = knee;
    text(g, "corriente constante", X + KNEE * W * 0.5, Y - 26, 30, "#111", 700);
    text(g, "tensión constante", X + KNEE * W + (1 - KNEE) * W * 0.5, Y - 26, 30, "#111", 700);
    g.globalAlpha = 1;
  }
  const line = (fn: (t: number) => number, upto: number, color: string, w: number) => {
    g.strokeStyle = color; g.lineWidth = w; g.lineJoin = "round"; g.lineCap = "round"; g.beginPath();
    for (let i = 0; i <= 160; i++) { const t = (i / 160) * upto, y = fn(t); i ? g.lineTo(X + t * W, y) : g.moveTo(X + t * W, y); }
    g.stroke();
    const t = upto, y = fn(t); glow(g, X + t * W, y, 36, color === "#111" ? "0,0,0" : GREEN, 0.4); g.fillStyle = color; g.beginPath(); g.arc(X + t * W, y, 9, 0, Math.PI * 2); g.fill();
  };
  // tension (V): 3,5 at the floor to 4,4 at the top
  const yV = (t: number) => Y + H - ((volt(t) - 3.5) / 0.9) * H;
  const yI = (t: number) => Y + H - (amp(t) / 3.4) * H;
  line(yV, tV, "#111", 6 + 3 * focusV);
  line(yI, tI, `rgb(${GREEN})`, 6 + 3 * focusI);
  text(g, "tensión", X + Math.max(0.12, tV - 0.12) * W, yV(Math.max(0.12, tV - 0.12)) - 34, 32, "#111", 700);
  text(g, "corriente", X + Math.max(0.12, tI - 0.1) * W, yI(Math.max(0.12, tI - 0.1)) + (tI > KNEE + 0.12 ? -34 : 36), 32, "#1a7a36", 700);
  text(g, "4,2 V", X - 16, yV(1), 30, "#111", 700, "right");
  void f;
}

export const ModoCurva: React.FC = () => {
  const { f, cue, scene } = useScene();
  const modo = cue("modo."), fija = cue("fija,"), bajando = cue("bajando"), poco = cue("poco,"), ult = cue("últimos"), sitio = cue("sitio"), tramo = cue("tramo"), lento = cue("lento.");
  const slots = carSlots(860);
  const draw = (g: G) => {
    // both lines are drawn to the switch by "modo.", then each goes on on its own word
    const toKnee = KNEE * eout(scene.from - 6, modo, f);
    const tV = f < fija - 10 ? toKnee : lerp(KNEE, 1, eout(fija - 10, fija + 30, f));
    const tI = f < bajando - 6 ? toKnee : lerp(KNEE, 1, eout(bajando - 6, poco + 20, f));
    plot(g, f, tV, tI, eout(modo - 4, modo + 12, f), eout(tramo - 6, lento + 10, f), smooth(fija - 10, fija, f) * (1 - smooth(bajando - 10, bajando, f)), smooth(bajando - 10, bajando, f));
    // the car below, small: its last four places filling one by one
    g.save(); g.translate(540, 1310); g.scale(0.5, 0.5); g.translate(-540, -1280);
    car(g, f, 860, { doors: 1, dark: false });
    let placed = 40;
    const lastAt = [ult, ult + 34, sitio + 4, sitio + 40];
    for (const a of lastAt) placed += clamp((f - a) / 34);
    fill(g, f, 860, slots, Math.min(44, placed), { speed: 0.3 });
    g.restore();
    void lento;
    dust(g, f, false, 18);
  };
  return <Canvas f={f} draw={draw} />;
};
