// sueno (Ni Idea): every scene of the reel. Real things: a bedside LED alarm clock, the brain in mid-sagittal section with
// the pineal gland at its centre, the melatonin molecule (C13H16N2O2) as ball-and-stick, the melatonin curves of a
// child and a teen (Carskadon), the phone's light reaching the eye, the AAP 2014 policy statement.
// The invisible (melatonin) has one colour in this reel: violet.
import React from "react";
import { Img, staticFile } from "remotion";
import { useScene } from "../../../src/engine";
import { Canvas, clamp, commentCard, dust, eout, G, glow, hash, lerp, phone, rr, smooth, text } from "../../carga-80/scenes/CargaKit";

const MEL = "167,128,255";

/** a bedside LED clock: black case, red seven-segment digits */
function ledClock(g: G, cx: number, cy: number, w: number, hh: number, mm: number, f: number) {
  const h = w * 0.42;
  g.save(); g.globalAlpha *= 0.6; g.filter = "blur(16px)"; g.fillStyle = "#000"; rr(g, cx - w / 2 + 10, cy - h / 2 + 20, w, h, 30); g.fill(); g.restore();
  const b = g.createLinearGradient(0, cy - h / 2, 0, cy + h / 2); b.addColorStop(0, "#2a2a2d"); b.addColorStop(1, "#0d0d0f");
  g.fillStyle = b; rr(g, cx - w / 2, cy - h / 2, w, h, 30); g.fill();
  g.fillStyle = "#120607"; rr(g, cx - w * 0.42, cy - h * 0.34, w * 0.84, h * 0.68, 12); g.fill();
  const s = `${hh.toString().padStart(2, "0")}${f % 60 < 30 ? ":" : " "}${mm.toString().padStart(2, "0")}`;
  glow(g, cx, cy, w * 0.55, "255,40,30", 0.2);
  g.font = `700 ${(h * 0.5).toFixed(0)}px "JetBrains Mono", monospace`; g.fillStyle = "#ff3b2f"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(s, cx, cy + 4);
}

/** an analog clock face */
export function dial(g: G, cx: number, cy: number, r: number, minutes: number, dark: boolean) {
  g.fillStyle = dark ? "#1c1c22" : "#fff"; g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fill();
  g.strokeStyle = dark ? "rgba(255,255,255,0.4)" : "rgba(0,0,0,0.5)"; g.lineWidth = 4; g.stroke();
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; g.beginPath(); g.moveTo(cx + Math.sin(a) * r * 0.82, cy - Math.cos(a) * r * 0.82); g.lineTo(cx + Math.sin(a) * r * 0.94, cy - Math.cos(a) * r * 0.94); g.stroke(); }
  const ha = (minutes / 720) * Math.PI * 2, ma = ((minutes % 60) / 60) * Math.PI * 2;
  g.strokeStyle = dark ? "#fff" : "#111"; g.lineCap = "round";
  g.lineWidth = r * 0.08; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.sin(ha) * r * 0.5, cy - Math.cos(ha) * r * 0.5); g.stroke();
  g.lineWidth = r * 0.05; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.sin(ma) * r * 0.75, cy - Math.cos(ma) * r * 0.75); g.stroke();
  g.fillStyle = "#c33"; g.beginPath(); g.arc(cx, cy, r * 0.06, 0, Math.PI * 2); g.fill();
}

/** the brain in mid-sagittal section: cortex folds, corpus callosum, thalamus, cerebellum, brainstem, and the pineal
 *  gland at the back of the third ventricle. s = scale (1 = 600 px wide) */
export function brain(g: G, cx: number, cy: number, s: number, f: number, pineal: number, dim = 0) {
  g.save(); g.translate(cx, cy); g.scale(s, s);
  // outer shape
  const shape = () => { g.beginPath(); g.moveTo(-300, 20); g.bezierCurveTo(-310, -170, -150, -250, 10, -240); g.bezierCurveTo(200, -235, 310, -120, 300, 20); g.bezierCurveTo(296, 90, 250, 130, 190, 140); g.lineTo(-240, 130); g.bezierCurveTo(-290, 110, -300, 70, -300, 20); g.closePath(); };
  const gr = g.createRadialGradient(-40, -80, 20, 0, 0, 340); gr.addColorStop(0, "#f2c9c4"); gr.addColorStop(1, "#c88d8a");
  g.fillStyle = gr; shape(); g.fill();
  // gyri: folded lines inside the outline
  g.save(); shape(); g.clip();
  g.strokeStyle = "rgba(120,60,60,0.35)"; g.lineWidth = 6; g.lineCap = "round";
  for (let i = 0; i < 26; i++) {
    const a = -Math.PI + (i / 26) * Math.PI, r0 = 200 + hash(i, 1) * 40;
    g.beginPath(); g.moveTo(Math.cos(a) * r0 * 1.2, Math.sin(a) * r0 + 10);
    g.quadraticCurveTo(Math.cos(a) * (r0 - 70) * 1.2, Math.sin(a) * (r0 - 70) + 10 + (hash(i, 2) - 0.5) * 40, Math.cos(a + 0.05) * (r0 - 110) * 1.2, Math.sin(a + 0.05) * (r0 - 110) + 10);
    g.stroke();
  }
  g.restore();
  // corpus callosum: the white arch
  g.strokeStyle = "#f8ece6"; g.lineWidth = 26; g.beginPath(); g.moveTo(-150, 0); g.bezierCurveTo(-120, -90, 110, -100, 150, -10); g.stroke();
  // thalamus
  g.fillStyle = "#d9a49e"; g.beginPath(); g.ellipse(0, 40, 70, 46, 0, 0, Math.PI * 2); g.fill();
  // cerebellum, with its leaves
  g.fillStyle = "#c27f7a"; g.beginPath(); g.ellipse(200, 150, 100, 66, 0.2, 0, Math.PI * 2); g.fill();
  g.strokeStyle = "rgba(90,40,40,0.4)"; g.lineWidth = 3; for (let i = 0; i < 6; i++) { g.beginPath(); g.ellipse(200, 150, 90 - i * 14, 56 - i * 9, 0.2, Math.PI * 0.9, Math.PI * 2.1); g.stroke(); }
  // brainstem
  g.fillStyle = "#c98e88"; rr(g, 40, 100, 70, 210, 30); g.fill();
  // pineal gland, behind the thalamus
  const px = 95, py = 30;
  if (pineal > 0) glow(g, px, py, 120, MEL, 0.6 * pineal);
  g.fillStyle = pineal > 0 ? `rgb(${Math.round(lerp(200, 190, pineal))},${Math.round(lerp(140, 150, pineal))},${Math.round(lerp(130, 255, pineal))})` : "#b8746e";
  g.beginPath(); g.ellipse(px, py, 16, 11, 0.5, 0, Math.PI * 2); g.fill();
  if (dim > 0) { g.fillStyle = `rgba(10,10,20,${dim})`; shape(); g.fill(); }
  g.restore();
  void f;
  return { px: cx + px * s, py: cy + py * s };
}

/** melatonin, ball-and-stick: an indole (a benzene ring fused to a five-membered ring with its N-H), a methoxy group,
 *  and the ethyl-acetamide chain. Carbon grey, nitrogen violet-blue, oxygen red, hydrogens left out. */
function melatonin(g: G, cx: number, cy: number, s: number, rot: number, a = 1) {
  const at: [number, number, string][] = [];
  const hex = (x: number, y: number, r: number) => { for (let i = 0; i < 6; i++) { const t = Math.PI / 6 + (i * Math.PI) / 3; at.push([x + Math.cos(t) * r, y + Math.sin(t) * r, "C"]); } };
  hex(-60, 0, 50);
  const p5 = [[-17, -25], [27, -40], [52, 0], [27, 40]] as [number, number][];
  at.push([p5[1][0], p5[1][1], "C"], [p5[2][0], p5[2][1], "C"], [p5[3][0] + 6, p5[3][1] + 4, "N"]);
  at.push([-150, -26, "O"], [-200, 4, "C"]);
  at.push([30, -100, "C"], [90, -130, "C"], [150, -100, "N"], [210, -130, "C"], [210, -190, "O"], [270, -100, "C"]);
  const bonds: [number, number][] = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [0, 6], [6, 7], [7, 8], [8, 5], [3, 9], [9, 10], [6, 11], [11, 12], [12, 13], [13, 14], [14, 15], [14, 16]];
  g.save(); g.globalAlpha *= a; g.translate(cx, cy); g.rotate(rot); g.scale(s, s);
  g.strokeStyle = "#9a9aa2"; g.lineWidth = 12; g.lineCap = "round";
  for (const [i, j] of bonds) { g.beginPath(); g.moveTo(at[i][0], at[i][1]); g.lineTo(at[j][0], at[j][1]); g.stroke(); }
  for (const [x, y, e] of at) {
    const col = e === "C" ? ["#6c6c74", "#2c2c32"] : e === "N" ? ["#b39bff", "#5a3fc8"] : ["#ff7a6b", "#b3261e"];
    const gg = g.createRadialGradient(x - 8, y - 8, 2, x, y, 24); gg.addColorStop(0, col[0]); gg.addColorStop(1, col[1]);
    g.fillStyle = gg; g.beginPath(); g.arc(x, y, e === "C" ? 20 : 24, 0, Math.PI * 2); g.fill();
  }
  g.restore();
}

/** the melatonin curve over one night, onset at `onset` hours after 18:00 */
function melCurve(g: G, x: number, y: number, w: number, h: number, onset: number, upto: number, color: string, lw = 7) {
  g.strokeStyle = color; g.lineWidth = lw; g.lineCap = "round"; g.lineJoin = "round"; g.beginPath();
  for (let i = 0; i <= 150; i++) {
    const t = (i / 150) * 16 * upto, v = Math.max(0, Math.sin(clamp((t - onset) / 9) * Math.PI)) ** 1.5;
    const px = x + (t / 16) * w, py = y + h - v * h * 0.9;
    i ? g.lineTo(px, py) : g.moveTo(px, py);
  }
  g.stroke();
}

const People: React.FC<{ f: number; at: number; pick: number; slug: string; dark?: boolean }> = ({ f, at, pick, slug, dark }) => {
  const row = smooth(at - 6, at + 10, f);
  if (row <= 0.01) return null;
  const people = [["sofia", "Sofía"], ["daniel", "Dani"], ["mei", "Mei"], ["lucas", "Lucas"]];
  return (
    <div style={{ position: "absolute", left: 90, top: 980, width: 900, display: "flex", justifyContent: "space-around", opacity: row, transform: `translateY(${(1 - row) * 40}px)`, fontFamily: "Inter, Figtree, sans-serif" }}>
      {people.map(([file, name], i) => (
        <div key={file} style={{ textAlign: "center", color: dark ? "#fff" : "#111", fontSize: 32, fontWeight: i === pick && f > at + 30 ? 700 : 500 }}>
          <Img src={staticFile(`${slug}/close-face-${file}.jpg`)} style={{ width: 150, height: 150, borderRadius: "50%", objectFit: "cover", display: "block", outline: i === pick && f > at + 30 ? "6px solid #34C759" : "none", outlineOffset: 4 }} />
          <div style={{ marginTop: 12 }}>{name}</div>
        </div>
      ))}
    </div>
  );
};
export { People };

// ---------------------------------------------------------------- the scenes
/** hook, dark: "Si no puedes dormirte antes de la una, no es que seas vago. Tu cerebro adolescente va con el reloj
 *  atrasado." The LED clock on the nightstand ticking past midnight from frame 0; "una,": 01:00. "vago.": the duvet
 *  turns over again. "cerebro": the brain beside it, its own clock inside; "atrasado.": that clock is two hours behind
 *  and its hands sweep back to 23:00. */
export const Hook: React.FC = () => {
  const { f, cue } = useScene();
  const una = cue("una,"), vago = cue("vago."), cer = cue("cerebro"), atr = cue("atrasado.");
  const draw = (g: G) => {
    const mins = Math.round(lerp(0 * 60 + 52, 60, eout(0, una, f))) + Math.floor(Math.max(0, f - una) / 60);
    const z = 1 + f * 0.0006; g.save(); g.translate(540, 1000); g.scale(z, z); g.translate(-540, -1000);
    // nightstand, bed edge, a toss of the duvet on "vago."
    const toss = Math.sin(clamp((f - vago + 10) / 100) * Math.PI * 2) * 60 + Math.sin(f * 0.07) * 14;
    g.fillStyle = "#2c2f3a"; rr(g, -100, 1180 - Math.abs(toss) * 0.8, 760, 400, 80); g.fill();
    for (let i = 0; i < 5; i++) { g.strokeStyle = "rgba(255,255,255,0.14)"; g.lineWidth = 8; g.beginPath(); g.moveTo(-60, 1230 + i * 44 - toss * 0.5); g.quadraticCurveTo(300, 1190 + i * 50 - toss, 640, 1240 + i * 40); g.stroke(); }
    g.fillStyle = "#3d2b1f"; g.fillRect(660, 1180, 420, 300); g.fillStyle = "#4f3828"; g.fillRect(650, 1160, 440, 26);
    ledClock(g, 860, 1090, 340, Math.floor(mins / 60) % 24, mins % 60, f);
    const b = smooth(cer - 10, cer + 8, f);
    if (b > 0) {
      g.save(); g.globalAlpha = b;
      brain(g, 380, 820, 0.85, f, 0);
      const back = eout(atr - 10, atr + 20, f);
      dial(g, 360, 760, 95, lerp(60 + 24 * 60, 23 * 60, back), true);
      g.restore();
    }
    glow(g, 860, 1090, 400, "255,40,30", 0.06 + 0.03 * Math.sin(f * 0.08));
    g.restore();
    dust(g, f, true, 22);
  };
  return <Canvas f={f} draw={draw} />;
};

/** hormona, light: "¿Cómo va a llevar tu cuerpo otro horario? Porque el sueño no lo decides tú. Lo decide una hormona,
 *  la melatonina." A 24 h dial ("horario?"); "tú.": a switch marked "dormir" that does nothing; "hormona,": the
 *  molecule builds itself; "melatonina.": it turns, violet glow. */
export const Hormona: React.FC = () => {
  const { f, cue } = useScene();
  const hor = cue("horario?"), tu = cue("tú."), horm = cue("hormona,"), mel = cue("melatonina.");
  const draw = (g: G) => {
    const out = smooth(horm - 12, horm + 4, f);
    if (out < 1) {
      g.save(); g.globalAlpha = 1 - out;
      // the 24 h dial, night in its lower half
      const cx = 540, cy = 980, r = 300;
      g.fillStyle = "#fff"; g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fill();
      g.fillStyle = "rgba(30,30,60,0.12)"; g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, r, Math.PI * 0.25, Math.PI * 0.75 + Math.PI * 0.5); g.closePath(); g.fill();
      g.strokeStyle = "#111"; g.lineWidth = 4; g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.stroke();
      for (let hh = 0; hh < 24; hh += 3) { const a = (hh / 24) * Math.PI * 2 - Math.PI / 2; text(g, `${hh}h`, cx + Math.cos(a) * r * 0.82, cy + Math.sin(a) * r * 0.82, 34, "#333", 600); }
      const a = -Math.PI / 2 + ((f * 0.01) % (Math.PI * 2)) * (1 + 6 * smooth(hor - 6, hor + 10, f));
      g.strokeStyle = "#111"; g.lineWidth = 8; g.lineCap = "round"; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * r * 0.6, cy + Math.sin(a) * r * 0.6); g.stroke();
      if (f > tu - 10) { const k = smooth(tu - 10, tu, f); g.globalAlpha = (1 - out) * k; text(g, "tú no lo decides", cx, cy + r + 70, 40, "#111", 700); }
      g.restore();
    }
    if (out > 0) {
      const build = eout(horm - 6, mel, f);
      melatonin(g, 540, 1020, 1.5 * (0.6 + 0.4 * build), Math.sin(f * 0.02) * 0.2, out);
      glow(g, 540, 1000, 420, MEL, 0.25 * smooth(mel - 6, mel + 10, f));
      if (f > mel) { g.save(); g.globalAlpha = smooth(mel, mel + 10, f); text(g, "melatonina", 540, 1330, 44, "#5a3fc8", 800); g.restore(); }
    }
  };
  return <Canvas f={f} draw={draw} />;
};

/** examen, dark: "Imagina que son las once, mañana tienes examen, apagas la luz, y nada." The desk lamp on the notes,
 *  the calendar with tomorrow circled; "once,": 23:00 on the clock; "examen,": the circle draws; "luz,": the lamp clicks
 *  off; "nada.": in the dark only the clock moves on, 23:00 to 23:40. */
export const Examen: React.FC = () => {
  const { f, cue } = useScene();
  const once = cue("once,"), exa = cue("examen,"), luz = cue("luz,"), nada = cue("nada.");
  const draw = (g: G) => {
    const off = smooth(luz, luz + 3, f);
    // desk and notes
    g.fillStyle = "#3a2a1e"; g.fillRect(0, 1200, 1080, 300);
    if (off < 1) glow(g, 380, 1150, 500, "255,214,150", 0.5 * (1 - off));
    g.save(); g.globalAlpha = 1 - 0.8 * off;
    g.fillStyle = "#f4f1e8"; g.save(); g.translate(400, 1240); g.rotate(-0.08); g.fillRect(-180, -60, 360, 120); for (let i = 0; i < 6; i++) { g.fillStyle = "#9aa"; g.fillRect(-160, -45 + i * 16, 300 - (i * 30) % 90, 4); } g.restore();
    // lamp
    g.strokeStyle = "#555"; g.lineWidth = 14; g.beginPath(); g.moveTo(180, 1200); g.lineTo(220, 960); g.lineTo(360, 900); g.stroke();
    g.fillStyle = "#666"; g.beginPath(); g.moveTo(330, 870); g.lineTo(460, 930); g.lineTo(420, 990); g.lineTo(300, 940); g.closePath(); g.fill();
    g.fillStyle = off < 0.5 ? "#fff3c8" : "#333"; g.beginPath(); g.ellipse(400, 965, 40, 14, 0.45, 0, Math.PI * 2); g.fill();
    // calendar on the wall: Friday circled
    g.fillStyle = "#fafafa"; rr(g, 600, 620, 360, 330, 14); g.fill();
    g.fillStyle = "#c8102e"; g.fillRect(600, 620, 360, 60); text(g, "DICIEMBRE", 780, 650, 32, "#fff", 800);
    for (let d = 0; d < 21; d++) text(g, `${d + 8}`, 640 + (d % 7) * 47, 720 + Math.floor(d / 7) * 70, 26, "#333", 600);
    const circ = eout(exa - 6, exa + 14, f);
    if (circ > 0) { g.strokeStyle = "#c8102e"; g.lineWidth = 5; g.beginPath(); g.arc(640 + 3 * 47, 790, 28, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * circ); g.stroke(); text(g, "EXAMEN", 781, 900, 30, "#c8102e", 800); }
    g.restore();
    const mins = 23 * 60 + Math.round(40 * eout(nada - 10, nada + 40, f));
    ledClock(g, 780, 1100, 280, Math.floor(mins / 60), mins % 60, f);
    void once;
    dust(g, f, true, 20);
  };
  return <Canvas f={f} draw={draw} />;
};

/** glandula, dark: "Cuando oscurece, una glándula del tamaño de un grano de arroz, en el centro de tu cerebro, empieza a
 *  soltar melatonina. Cuando hay suficiente, te entra el sueño." The brain in section; "glándula": the pineal lights;
 *  "arroz,": a grain of rice beside it for scale; "centro": the lens pushes in; "melatonina.": violet specks pour out
 *  into the blood; "suficiente,": they fill the brain; "sueño.": it dims, heavy. */
export const Glandula: React.FC = () => {
  const { f, cue, scene } = useScene();
  const osc = cue("oscurece,"), gl = cue("glándula"), arroz = cue("arroz,"), centro = cue("centro"), solt = cue("soltar"), suf = cue("suficiente,"), sueno = cue("sueño.");
  const draw = (g: G) => {
    const push = eout(centro - 10, centro + 20, f);
    const s = lerp(1.2, 1.42, push), cx = lerp(520, 470, push), cy = lerp(990, 1000, push);
    const p = brain(g, cx, cy, s, f, smooth(gl - 6, gl + 6, f), 0.5 * smooth(sueno - 6, scene.to, f));
    // the dark coming down
    g.fillStyle = `rgba(0,0,10,${0.25 * smooth(osc - 10, osc + 20, f)})`; g.fillRect(0, 0, 1080, 1920);
    // the grain of rice, for scale, with a hairline
    const r = smooth(arroz - 10, arroz + 4, f) * (1 - push);
    if (r > 0) {
      g.save(); g.globalAlpha = r;
      g.fillStyle = "#f6f1e4"; g.beginPath(); g.ellipse(p.px + 160, p.py - 120, 26, 11, 0.3, 0, Math.PI * 2); g.fill();
      g.strokeStyle = "rgba(255,255,255,0.7)"; g.lineWidth = 2; g.beginPath(); g.moveTo(p.px + 20, p.py - 12); g.lineTo(p.px + 130, p.py - 110); g.stroke();
      text(g, "glándula pineal", p.px + 160, p.py - 170, 34, "#fff", 700);
      g.restore();
    }
    // melatonin leaving it and spreading
    const go = smooth(solt - 6, solt + 10, f), fillUp = eout(solt, suf + 20, f);
    if (go > 0) {
      g.save(); g.globalCompositeOperation = "lighter";
      const n = Math.round(30 + 260 * fillUp);
      for (let i = 0; i < n; i++) {
        const age = ((f - solt) * (0.6 + hash(i, 1)) + hash(i, 2) * 300) % 300, d = age * 1.4 * s, a = hash(i, 3) * Math.PI * 2;
        const x = p.px + Math.cos(a) * d, y = p.py + Math.sin(a) * d * 0.6;
        glow(g, x, y, 14, MEL, 0.5 * go); g.fillStyle = `rgba(220,205,255,${0.8 * go})`; g.fillRect(x - 2, y - 2, 4, 4);
      }
      g.restore();
    }
    // a level of melatonin in the blood, a vertical gauge at the right, its line "suficiente"
    const lv = smooth(solt, suf, f);
    if (go > 0) {
      g.save(); g.globalAlpha = go;
      g.strokeStyle = "rgba(255,255,255,0.5)"; g.lineWidth = 3; rr(g, 940, 700, 60, 560, 30); g.stroke();
      g.fillStyle = `rgba(${MEL},0.85)`; rr(g, 946, 706 + 548 * (1 - lv * 0.9), 48, 548 * lv * 0.9, 24); g.fill();
      g.strokeStyle = "#fff"; g.beginPath(); g.moveTo(925, 760); g.lineTo(1015, 760); g.stroke();
      g.restore();
    }
    dust(g, f, true, 20);
  };
  return <Canvas f={f} draw={draw} />;
};

/** pubertad, light: "En un niño, eso pasa pronto. Pero con la pubertad, el reloj se retrasa, la melatonina sale más
 *  tarde, y el sueño llega más tarde." The night as a time axis 18:00 to 10:00. "niño,": the child's melatonin curve,
 *  rising around 20:30. "pubertad,": a second curve, the same shape, slides right by about two hours. "tarde,": its
 *  onset tick; "tarde.": the "sleep" mark moves from 21:30 to past midnight. */
export const Pubertad: React.FC = () => {
  const { f, cue } = useScene();
  const nino = cue("niño,"), pronto = cue("pronto."), pub = cue("pubertad,"), ret = cue("retrasa,"), tarde1 = cue("tarde,"), tarde2 = cue("tarde.");
  const draw = (g: G) => {
    const x = 140, y = 640, w = 820, h = 560;
    g.strokeStyle = "rgba(0,0,0,0.6)"; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y + h); g.lineTo(x + w, y + h); g.stroke();
    for (let k = 0; k <= 16; k += 2) { const hh = (18 + k) % 24; g.fillStyle = "rgba(0,0,0,0.1)"; g.fillRect(x + (k / 16) * w, y, 2, h); text(g, `${hh}h`, x + (k / 16) * w, y + h + 34, 28, "rgba(0,0,0,0.6)", 600); }
    // night shading from 21 to 7
    g.fillStyle = "rgba(40,40,90,0.06)"; g.fillRect(x + (3 / 16) * w, y, (10 / 16) * w, h);
    melCurve(g, x, y, w, h, 2.5, eout(nino - 6, pronto + 10, f), "rgba(120,120,130,0.9)", 6);
    if (f > nino) { g.save(); g.globalAlpha = smooth(nino, nino + 10, f); text(g, "niño", x + (5.5 / 16) * w, y + 40, 36, "#555", 700); g.restore(); }
    const shift = eout(ret - 6, tarde2, f);
    const teen = smooth(pub - 6, pub + 8, f);
    if (teen > 0) {
      g.save(); g.globalAlpha = teen;
      melCurve(g, x, y, w, h, 2.5 + 2 * shift, 1, `rgb(${MEL})`, 9);
      text(g, "adolescente", x + ((7.5 + 2 * shift) / 16) * w, y - 20, 36, "#5a3fc8", 800);
      g.restore();
    }
    // the moment sleep comes: a moon on the axis, carried later
    const sl = x + ((3.5 + 2.5 * shift) / 16) * w;
    g.fillStyle = "#f3d57a"; g.beginPath(); g.arc(sl, y + h - 40, 22, 0, Math.PI * 2); g.fill(); g.fillStyle = "#fafafa"; g.beginPath(); g.arc(sl + 10, y + h - 46, 20, 0, Math.PI * 2); g.fill();
    void tarde1;
  };
  return <Canvas f={f} draw={draw} />;
};

/** movil, dark: "Y la luz del móvil lo empeora, le dice a tu cerebro que todavía es de día, y la retrasa aún más."
 *  The phone in the dark, its light reaching an eye in section; "cerebro": a signal from the retina to the brain;
 *  "día,": the brain's little sun; "más.": the violet curve slides later again. */
export const Movil: React.FC = () => {
  const { f, cue } = useScene();
  const luz = cue("luz"), emp = cue("empeora,"), cer = cue("cerebro"), dia = cue("día,"), mas = cue("más.");
  const draw = (g: G) => {
    phone(g, 250, 1000, 260, { pct: 41, clock: "0:24", big: 0, cable: 0, dark: true });
    // its light, a cone to the eye
    const beam = smooth(luz - 6, luz + 6, f);
    g.save(); g.globalCompositeOperation = "lighter"; g.fillStyle = `rgba(200,220,255,${0.1 * beam})`;
    g.beginPath(); g.moveTo(380, 820); g.lineTo(700, 940); g.lineTo(700, 1060); g.lineTo(380, 1180); g.closePath(); g.fill(); g.restore();
    // the eye in section: sclera, cornea bulge, lens, retina at the back
    const ex = 780, ey = 1000;
    g.fillStyle = "#f4f0ea"; g.beginPath(); g.arc(ex, ey, 120, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#e9d7c8"; g.beginPath(); g.arc(ex - 120, ey, 44, Math.PI * 0.5, Math.PI * 1.5); g.fill();
    g.fillStyle = "#4b3a2e"; g.fillRect(ex - 120, ey - 50, 14, 100);
    g.fillStyle = "rgba(220,230,240,0.9)"; g.beginPath(); g.ellipse(ex - 88, ey, 22, 40, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = `rgba(${MEL},0.0)`;
    g.strokeStyle = "#c0504d"; g.lineWidth = 8; g.beginPath(); g.arc(ex, ey, 112, -Math.PI * 0.45, Math.PI * 0.45); g.stroke();
    if (beam > 0) glow(g, ex + 108, ey, 60, "220,235,255", 0.6 * beam);
    // the signal to the brain, and the brain's idea of the hour
    const sig = eout(cer - 10, cer + 12, f);
    if (sig > 0) { g.strokeStyle = "rgba(255,255,255,0.7)"; g.lineWidth = 5; g.beginPath(); g.moveTo(ex + 120, ey); g.quadraticCurveTo(ex + 200, ey - 120, lerp(ex + 120, ex + 120, sig), lerp(ey, 700, sig)); g.stroke(); }
    const sun = smooth(dia - 6, dia + 6, f);
    if (sun > 0) { glow(g, ex + 120, 680, 120, "255,214,100", 0.6 * sun); g.fillStyle = `rgba(255,214,100,${sun})`; g.beginPath(); g.arc(ex + 120, 680, 40, 0, Math.PI * 2); g.fill(); }
    // the curve, small, pushed later again
    const sh = eout(mas - 10, mas + 14, f);
    g.save(); g.globalAlpha = smooth(emp - 6, emp + 6, f);
    g.strokeStyle = "rgba(255,255,255,0.3)"; g.lineWidth = 2; g.beginPath(); g.moveTo(520, 1380); g.lineTo(1020, 1380); g.stroke();
    melCurve(g, 520, 1240, 500, 140, 4.5 + 1.5 * sh, 1, `rgb(${MEL})`, 6);
    g.restore();
    dust(g, f, true, 20);
  };
  return <Canvas f={f} draw={draw} />;
};

/** instituto, light: "Pero el instituto empieza igual de pronto. Así que te levantas cuando tu cuerpo todavía cree que es
 *  de noche. Por eso los pediatras de Estados Unidos piden que las clases no empiecen antes de las 8:30." Two clocks:
 *  the school bell's 8:00 and the body's, two hours behind. "levantas": the alarm rings; "noche.": the body clock's
 *  face is night. "pediatras": the AAP 2014 policy statement; "8:30.": the school clock moves to 8:30. */
export const Instituto: React.FC = () => {
  const { f, cue } = useScene();
  const inst = cue("instituto"), lev = cue("levantas"), noche = cue("noche."), ped = cue("pediatras"), h830 = cue("8:30.");
  const draw = (g: G) => {
    const doc = smooth(ped - 10, ped + 6, f);
    g.save(); g.globalAlpha = 1 - doc;
    const ring = f > lev && f < lev + 50 ? Math.sin(f * 2) * 6 : 0;
    dial(g, 320 + ring, 940, 190, 7 * 60 + 30, false); text(g, "despertador · 7:30", 320, 1180, 34, "#111", 700);
    dial(g, 760, 940, 190, 5 * 60 + 30, false); text(g, "tu cuerpo · 5:30", 760, 1180, 34, "#5a3fc8", 800);
    const nt = smooth(noche - 6, noche + 6, f);
    if (nt > 0) { g.fillStyle = `rgba(30,30,80,${0.25 * nt})`; g.beginPath(); g.arc(760, 940, 190, 0, Math.PI * 2); g.fill(); g.fillStyle = `rgba(243,213,122,${nt})`; g.beginPath(); g.arc(760, 860, 30, 0, Math.PI * 2); g.fill(); }
    void inst;
    g.restore();
    if (doc > 0) {
      g.save(); g.globalAlpha = doc;
      g.fillStyle = "#fff"; rr(g, 200, 600, 680, 620, 10); g.fill(); g.strokeStyle = "rgba(0,0,0,0.12)"; g.lineWidth = 2; rr(g, 200, 600, 680, 620, 10); g.stroke();
      text(g, "AMERICAN ACADEMY OF PEDIATRICS", 540, 650, 26, "#333", 800);
      text(g, "School Start Times for Adolescents", 540, 710, 30, "#111", 700);
      text(g, "Policy Statement · 2014", 540, 750, 24, "#666", 500);
      for (let i = 0; i < 9; i++) { g.fillStyle = "#ddd"; g.fillRect(240, 800 + i * 34, 600 - (i * 41) % 120, 10); }
      g.fillStyle = "rgba(255,230,120,0.7)"; g.fillRect(236, 1112, 610, 44);
      text(g, "no antes de las 8:30", 540, 1134, 34, "#111", 800);
      const m = 8 * 60 + 30 * eout(h830 - 16, h830 + 4, f);
      dial(g, 540, 1340, 70, m, false);
      g.restore();
    }
  };
  return <Canvas f={f} draw={draw} />;
};

/** close, dark: "Así que no eres vago. Tu reloj va atrasado, y el del instituto no." The hook's clock and brain again;
 *  "atrasado,": the brain's clock two hours behind; "no.": the school's 8:00 beside it, fixed. Then the comment and share. */
export const Close: React.FC = () => {
  const { f, cue } = useScene();
  const vago = cue("vago."), atr = cue("atrasado,"), no = cue("no."), comenta = cue("Comenta"), manda = cue("mándaselo");
  const typed = Array.from("Ayer a las 3 y hoy examen 😭");
  const draw = (g: G) => {
    const out = smooth(comenta - 10, comenta + 6, f);
    if (out < 1) {
      g.save(); g.globalAlpha = 1 - out;
      brain(g, 380, 900, 0.8, f, 0.6);
      dial(g, 360, 840, 90, lerp(24 * 60, 22 * 60, eout(atr - 10, atr + 10, f)), true);
      ledClock(g, 820, 1240, 300, 1, 0, f);
      if (f > no - 10) { const a = smooth(no - 10, no, f); g.globalAlpha = (1 - out) * a; dial(g, 820, 860, 120, 8 * 60, true); text(g, "instituto", 820, 1020, 34, "#fff", 700); }
      g.restore();
    }
    if (out > 0) { g.save(); g.globalAlpha = out; commentCard(g, 540, 820, 920, typed.slice(0, Math.floor(typed.length * eout(comenta, manda - 10, f))).join(""), smooth(manda - 10, manda, f), true); g.restore(); }
    void vago;
    dust(g, f, true, 18);
  };
  return (<><Canvas f={f} draw={draw} /><People f={f} at={manda} pick={0} slug="sueno" dark /></>);
};
