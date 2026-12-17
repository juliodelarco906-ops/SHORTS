// `tension`, dark, 32.3 to 45.4 s: "Pero cuanto más se llena, más cuesta colocar cada ion nuevo, y la tensión de la
// batería sube. Cuando llega a su límite, unos 4,2 voltios, si el cargador siguiera empujando igual, la batería se
// calentaría, y se estropearía."
// The same car, at night under the platform lights. "llena,": it keeps filling. "colocar": one ion walks in and
// hunts along the car for a free place. "tensión": the voltmeter beside the ammeter wakes, 3,70 V. "sube.": it climbs.
// "límite,": the needle reaches the red sector. "4,2": the figure lands on 4,20 V. "empujando": more are shoved at
// the doors. "calentaría,": the car glows red-orange. "estropearía.": the shell swells like a puffed battery.
import React from "react";
import { useScene } from "../../../src/engine";
import { Canvas, clamp, dust, eout, G, glow, HEAT, lerp, rr, smooth, text } from "./CargaKit";
import { car, carSlots, fill, ion } from "./MetroShared";
import { ammeter } from "./MetroVagon";

/** the voltmeter: digital, a seven-segment-style readout and an arc with the red sector from 4,2 V */
function voltmeter(g: G, cx: number, cy: number, v: number, hot: number) {
  g.save();
  g.fillStyle = "#1c1c1e"; rr(g, cx - 160, cy - 115, 320, 170, 18); g.fill();
  g.strokeStyle = "rgba(255,255,255,0.2)"; g.lineWidth = 3; rr(g, cx - 160, cy - 115, 320, 170, 18); g.stroke();
  const a0 = Math.PI * 1.1, a1 = Math.PI * 1.9, vv = (x: number) => lerp(a0, a1, clamp((x - 3.5) / 0.9));
  g.lineWidth = 12; g.lineCap = "butt";
  g.strokeStyle = "rgba(255,255,255,0.15)"; g.beginPath(); g.arc(cx, cy + 20, 110, a0, a1); g.stroke();
  g.strokeStyle = "#d7253a"; g.beginPath(); g.arc(cx, cy + 20, 110, vv(4.2), a1); g.stroke();
  g.strokeStyle = v >= 4.19 ? "#ffb08a" : "#e8e8e8"; g.beginPath(); g.arc(cx, cy + 20, 110, a0, vv(v)); g.stroke();
  text(g, `${v.toFixed(2).replace(".", ",")} V`, cx, cy + 6, 54, v >= 4.19 ? "#ffb08a" : "#fff", 700);
  text(g, "tensión", cx, cy - 46, 26, "rgba(255,255,255,0.65)", 600);
  if (hot > 0) glow(g, cx, cy, 200, HEAT, 0.3 * hot);
  g.restore();
}

export const TensionLlena: React.FC = () => {
  const { f, cue, scene } = useScene();
  const llena = cue("llena,"), colocar = cue("colocar"), tension = cue("tensión"), sube = cue("sube."), limite = cue("límite,"),
    v42 = cue("4,2"), emp = cue("empujando"), cal = cue("calentaría,"), estr = cue("estropearía.");
  const slots = carSlots(860);
  const draw = (g: G) => {
    // platform lights passing over the car
    for (let i = 0; i < 4; i++) glow(g, ((f * 3 + i * 300) % 1400) - 160, 760, 260, "255,236,200", 0.06);
    const heat = smooth(cal - 10, cal + 24, f), bulge = eout(estr - 6, estr + 24, f);
    const shake = heat > 0.5 ? Math.sin(f * 1.7) * 2 * heat : 0;
    g.save(); g.translate(shake, 0);
    car(g, f, 860, { doors: 1 - 0.0 * f, dark: true, heat, bulge });
    // places taken: 26 at the start, 40 at the limit; one hunts on "colocar"
    let placed = lerp(26, 40, smooth(scene.from, limite, f));
    if (f > colocar && f < colocar + 60) placed = Math.floor(placed) + clamp((f - colocar) / 60) * 0.99;
    fill(g, f, 860, slots, placed, { speed: 1, hot: heat, hunting: f > colocar && f < colocar + 60 ? 1 : 0 });
    // pushed in at the doors on "empujando": squeezed, too many
    if (f > emp) for (let i = 0; i < 8; i++) {
      const d = i % 2 ? 70 + 940 * 0.7 : 70 + 940 * 0.3, x = d + (i - 4) * 9 + Math.sin(f * 0.5 + i) * 6, y = 1180 - eout(emp + i * 3, emp + i * 3 + 20, f) * 60;
      ion(g, x, y, 0.85, 1, heat);
    }
    if (heat > 0) {
      // heat haze rising off the roof
      for (let i = 0; i < 14; i++) { const x = 120 + i * 62, y = 840 - ((f * 2 + i * 37) % 160); glow(g, x, y, 50, HEAT, 0.18 * heat); }
    }
    if (bulge > 0.3) { // a crack line across the swollen shell
      g.strokeStyle = `rgba(255,190,120,${bulge})`; g.lineWidth = 3; g.beginPath(); g.moveTo(420, 864); g.lineTo(450, 900); g.lineTo(440, 930); g.lineTo(470, 960); g.stroke();
    }
    g.restore();
    // the meters, top: ammeter at full, voltmeter waking on "tensión"
    ammeter(g, f, 220, 690, 110, 2.95, true);
    const vOn = smooth(tension - 8, tension + 6, f);
    if (vOn > 0) {
      g.save(); g.globalAlpha = vOn;
      const v = f < v42 ? lerp(3.7, 4.18, eout(tension, limite + 10, f)) : lerp(4.18, 4.2, eout(v42 - 4, v42 + 8, f));
      voltmeter(g, 820, 700, v, heat);
      if (f > limite && f < limite + 30) glow(g, 820, 690, 220, "215,37,58", 0.35 * (1 - (f - limite) / 30));
      g.restore();
    }
    void sube; void llena;
    dust(g, f, true, 30);
  };
  return <Canvas f={f} draw={draw} />;
};
