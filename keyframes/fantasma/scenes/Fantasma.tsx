// fantasma (Ni Idea): phantom vibration. Real things: the phone in a jeans pocket, the iPhone lock screen with nothing on
// it, skin in section (epidermis, dermis, Pacinian and Meissner receptors, the nerve), the detection threshold of
// signal detection theory, Drouin et al. 2012 (89 % of 290 undergraduates, about once every two weeks), the iOS
// Sounds & Haptics vibration toggle. The made-up vibration has one colour in this reel: amber.
import React from "react";
import { useScene } from "../../../src/engine";
import { Canvas, clamp, commentCard, dust, eout, G, glow, hash, lerp, phone, rr, smooth, text } from "../../carga-80/scenes/CargaKit";
import { brain, People } from "../../sueno/scenes/Sueno";

const AMB = "255,176,32";

/** buzz lines either side of (cx, cy): three arcs each side, a = 0..1 */
function buzz(g: G, cx: number, cy: number, r: number, a: number, f: number) {
  if (a <= 0) return;
  g.save(); g.strokeStyle = `rgba(${AMB},${a})`; g.lineWidth = 7; g.lineCap = "round";
  for (let k = 0; k < 3; k++) {
    const rr2 = r + k * 34 + ((f * 2) % 34);
    for (const s of [-1, 1]) { g.beginPath(); g.arc(cx, cy, rr2, s < 0 ? Math.PI * 0.8 : -Math.PI * 0.2, s < 0 ? Math.PI * 1.2 : Math.PI * 0.2); g.stroke(); }
  }
  g.restore();
}

/** a jeans front pocket with a phone inside; shake = px of jiggle */
function pocket(g: G, cx: number, cy: number, w: number, shake: number, out: number, f: number, dark: boolean) {
  const h = w * 1.1;
  const den = g.createLinearGradient(0, cy - h / 2, 0, cy + h / 2); den.addColorStop(0, "#3c5a85"); den.addColorStop(1, "#253b5c");
  g.fillStyle = den; rr(g, cx - w / 2, cy - h / 2, w, h, 30); g.fill();
  // twill texture
  g.save(); rr(g, cx - w / 2, cy - h / 2, w, h, 30); g.clip(); g.strokeStyle = "rgba(255,255,255,0.05)"; g.lineWidth = 2;
  for (let i = -40; i < 60; i++) { g.beginPath(); g.moveTo(cx - w / 2 + i * 14, cy - h / 2); g.lineTo(cx - w / 2 + i * 14 + h * 0.5, cy + h / 2); g.stroke(); }
  g.restore();
  const j = Math.sin(f * 2.3) * shake;
  // the phone, lifted out by `out`
  phone(g, cx + j, cy - out * h * 0.75, w * 0.42, { pct: 64, clock: "10:17", date: "jueves, 18 de diciembre", cable: 0, dark });
  // the pocket's front panel over the phone's lower part, with orange stitching
  g.fillStyle = den; g.beginPath(); g.moveTo(cx - w / 2, cy - h * 0.05); g.quadraticCurveTo(cx, cy - h * 0.18, cx + w / 2, cy - h * 0.05); g.lineTo(cx + w / 2, cy + h / 2); g.lineTo(cx - w / 2, cy + h / 2); g.closePath(); g.fill();
  g.strokeStyle = "#d9893a"; g.setLineDash([12, 10]); g.lineWidth = 4; g.beginPath(); g.moveTo(cx - w / 2 + 16, cy - h * 0.03); g.quadraticCurveTo(cx, cy - h * 0.15, cx + w / 2 - 16, cy - h * 0.03); g.stroke(); g.setLineDash([]);
  g.fillStyle = "#c9a14a"; g.beginPath(); g.arc(cx + w / 2 - 40, cy - h * 0.06, 9, 0, Math.PI * 2); g.fill();
}

/** a little person, head + shoulders; tone 0 grey, 1 lit */
function person(g: G, x: number, y: number, s: number, lit: number, dark: boolean) {
  const base = dark ? [80, 80, 88] : [200, 200, 206];
  const c = `rgb(${Math.round(lerp(base[0], 255, lit))},${Math.round(lerp(base[1], 176, lit))},${Math.round(lerp(base[2], 32, lit))})`;
  g.fillStyle = c; g.beginPath(); g.arc(x, y - s * 0.55, s * 0.32, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.ellipse(x, y + s * 0.25, s * 0.55, s * 0.45, 0, Math.PI, 0); g.fill();
}

/** iOS switch */
function toggle(g: G, cx: number, cy: number, w: number, on: number) {
  const h = w * 0.6;
  g.fillStyle = `rgb(${Math.round(lerp(120, 52, on))},${Math.round(lerp(120, 199, on))},${Math.round(lerp(128, 89, on))})`; rr(g, cx - w / 2, cy - h / 2, w, h, h / 2); g.fill();
  g.fillStyle = "#fff"; g.beginPath(); g.arc(cx - w / 2 + h / 2 + on * (w - h), cy, h / 2 - 4, 0, Math.PI * 2); g.fill();
}

// ---------------------------------------------------------------- the scenes
/** hook, dark: the pocket on a thigh; "vibrado": it buzzes; "nada?": the phone comes out, an empty lock screen;
 *  "loco,": ; "todo": a crowd of little people, almost all with a buzz. */
export const Hook: React.FC = () => {
  const { f, cue } = useScene();
  const vib = cue("vibrado"), nada = cue("nada?"), loco = cue("loco,"), todo = cue("todo");
  const draw = (g: G) => {
    const crowd = smooth(loco - 8, loco + 8, f);
    const z = 1 + f * 0.0006; g.save(); g.translate(540, 1000); g.scale(z, z); g.translate(-540, -1000);
    if (crowd < 1) {
      g.save(); g.globalAlpha = 1 - crowd;
      const bz = f > vib - 4 && f < nada - 10 ? 1 : 0;
      const out = eout(nada - 16, nada + 6, f) + (f > nada ? Math.sin((f - nada) * 0.08) * 0.03 : 0);
      pocket(g, 540, 1080, 560, bz * 6, out, f, true);
      buzz(g, 540, 1000 - out * 300, 230, bz * (0.6 + 0.4 * Math.sin(f * 0.6)), f);
      if (out > 0.5) { const a = smooth(nada, nada + 10, f); g.globalAlpha = (1 - crowd) * a; rr(g, 360, 1420, 360, 80, 40); g.fillStyle = "rgba(255,255,255,0.1)"; g.fill(); text(g, "0 notificaciones", 540, 1460, 34, "#fff", 700); }
      g.restore();
    }
    if (crowd > 0) {
      g.save(); g.globalAlpha = crowd;
      for (let i = 0; i < 40; i++) {
        const x = 170 + (i % 8) * 106, y = 760 + Math.floor(i / 8) * 150;
        const lit = i === 37 ? 0 : smooth(todo - 10 + hash(i, 1) * 30, todo + hash(i, 1) * 30, f);
        person(g, x, y, 70, lit, true);
        if (lit > 0.5) buzz(g, x, y - 30, 48, 0.4 * lit, f + i * 5);
      }
      g.restore();
    }
    g.restore();
    dust(g, f, true, 20);
  };
  return <Canvas f={f} draw={draw} />;
};

/** inventado, light: "notado?": a big question mark on the empty screen; "Nada.": hold on the empty screen;
 *  "cerebro.": the brain beside it, the buzz coming out of the brain, not the phone. */
export const Inventado: React.FC = () => {
  const { f, cue } = useScene();
  const not = cue("notado?"), nada = cue("Nada."), cer = cue("cerebro.");
  const draw = (g: G) => {
    const side = eout(cer - 12, cer + 10, f);
    phone(g, lerp(540, 760, side), 1000, lerp(330, 240, side), { pct: 64, clock: "10:17", date: "jueves, 18 de diciembre", cable: 0 });
    const q = smooth(not - 8, not + 4, f) * (1 - smooth(nada - 6, nada, f));
    if (q > 0) { g.save(); g.globalAlpha = q; text(g, "?", 540, 1000, 260, `rgb(${AMB})`, 900); g.restore(); }
    if (side > 0) {
      g.save(); g.globalAlpha = side;
      brain(g, 300, 980, 0.6, f, 0);
      buzz(g, 300, 940, 200, side * (0.6 + 0.4 * Math.sin(f * 0.5)), f);
      g.restore();
    }
  };
  return <Canvas f={f} draw={draw} />;
};

/** clase, dark: a classroom desk seen from the pupil's seat, a notebook, the teacher's board; "mensaje,": the typing
 *  bubble of a chat, waiting; the pocket at the thigh in the corner. */
export const Clase: React.FC = () => {
  const { f, cue } = useScene();
  const cl = cue("clase"), msj = cue("mensaje,");
  const draw = (g: G) => {
    // board
    g.fillStyle = "#1f3b2c"; rr(g, 120, 600, 840, 360, 14); g.fill(); g.strokeStyle = "#6b4a2b"; g.lineWidth = 18; rr(g, 120, 600, 840, 360, 14); g.stroke();
    g.strokeStyle = "rgba(255,255,255,0.75)"; g.lineWidth = 5;
    const wr = eout(cl - 10, cl + 60, f);
    g.save(); g.beginPath(); g.rect(150, 620, 780 * wr, 320); g.clip(); text(g, "Tema 7 · Funciones", 540, 690, 52, "rgba(255,255,255,0.85)", 600); text(g, "f(x) = 2x + 3", 540, 800, 60, "rgba(255,255,255,0.85)", 500); g.restore();
    // desk
    g.fillStyle = "#b58b5b"; g.beginPath(); g.moveTo(0, 1130); g.lineTo(1080, 1130); g.lineTo(1080, 1500); g.lineTo(0, 1500); g.fill();
    g.fillStyle = "#f6f3ea"; g.save(); g.translate(360, 1260); g.rotate(-0.05); g.fillRect(-170, -90, 340, 200); g.restore();
    // the waiting bubble
    const b = smooth(msj - 10, msj + 4, f);
    if (b > 0) {
      g.save(); g.globalAlpha = b;
      g.fillStyle = "#3a3a3c"; rr(g, 640, 1010, 220, 100, 50); g.fill();
      for (let i = 0; i < 3; i++) { const a = 0.4 + 0.6 * Math.max(0, Math.sin(f * 0.15 - i * 0.8)); g.fillStyle = `rgba(255,255,255,${a})`; g.beginPath(); g.arc(700 + i * 50, 1060, 14, 0, Math.PI * 2); g.fill(); }
      g.restore();
    }
    pocket(g, 820, 1350, 300, 0, 0, f, true);
    dust(g, f, true, 18);
  };
  return <Canvas f={f} draw={draw} />;
};

/** piel, light: skin in section. Signals (dots) run up the nerve to the brain: "tela": fabric rubbing on top;
 *  "músculo": fibres contracting beneath; "temblor.": a tremor wave; "ignora.": every dot fades grey at a gate. */
export const Piel: React.FC = () => {
  const { f, cue } = useScene();
  const piel = cue("piel"), tela = cue("tela"), mus = cue("músculo"), tem = cue("temblor."), ign = cue("ignora.");
  const draw = (g: G) => {
    const top = 860;
    // epidermis, dermis, fat
    g.fillStyle = "#f3c9a8"; g.fillRect(0, top, 1080, 70);
    g.fillStyle = "#eab08f"; g.fillRect(0, top + 70, 1080, 230);
    g.fillStyle = "#f7e3a6"; g.fillRect(0, top + 300, 1080, 130);
    for (let i = 0; i < 9; i++) { g.fillStyle = "rgba(255,240,180,0.9)"; g.beginPath(); g.ellipse(60 + i * 120, top + 360, 50, 34, 0, 0, Math.PI * 2); g.fill(); }
    // muscle fibres below
    const con = f > mus ? 1 + 0.08 * Math.sin((f - mus) * 0.4) * (1 - smooth(mus + 60, mus + 90, f)) : 1;
    for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? "#c2524b" : "#b3463f"; rr(g, 40 * con, top + 440 + i * 28, 1000 / con, 24, 12); g.fill(); }
    // receptors: Pacinian corpuscle (onion) deep, Meissner near the top
    for (let k = 0; k < 4; k++) { g.strokeStyle = "rgba(150,90,70,0.6)"; g.lineWidth = 3; g.beginPath(); g.ellipse(300, top + 230, 40 - k * 9, 26 - k * 6, 0, 0, Math.PI * 2); g.stroke(); }
    g.fillStyle = "#d58f74"; g.beginPath(); g.ellipse(700, top + 100, 16, 28, 0, 0, Math.PI * 2); g.fill();
    // the nerve, up the left to a gate
    g.strokeStyle = "#e6c86e"; g.lineWidth = 10; g.beginPath(); g.moveTo(300, top + 250); g.bezierCurveTo(200, top + 100, 160, 700, 160, 620); g.stroke();
    g.beginPath(); g.moveTo(700, top + 130); g.bezierCurveTo(600, top + 300, 200, top + 200, 200, top + 160); g.stroke();
    // fabric on top: a woven band sliding
    const t = smooth(tela - 8, tela + 4, f);
    if (t > 0) { g.save(); g.globalAlpha = t; const off = (f * 3) % 40; g.fillStyle = "#3c5a85"; g.fillRect(0, top - 70, 1080, 70); g.strokeStyle = "rgba(255,255,255,0.12)"; g.lineWidth = 3; for (let x = -40; x < 1120; x += 20) { g.beginPath(); g.moveTo(x + off, top - 70); g.lineTo(x + off + 30, top); g.stroke(); } g.restore(); }
    // tremor
    const tr = smooth(tem - 6, tem + 4, f) * (1 - smooth(ign, ign + 10, f));
    if (tr > 0) { g.strokeStyle = `rgba(80,80,90,${tr})`; g.lineWidth = 4; g.beginPath(); for (let x = 0; x <= 1080; x += 8) { const y = top + 600 + Math.sin(x * 0.05 + f * 0.5) * 18; x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }
    // signals running up the nerve, greyed at the gate after "ignora."
    const grey = smooth(ign - 6, ign + 8, f);
    const n = Math.round(4 + 14 * smooth(piel, tem, f));
    for (let i = 0; i < n; i++) {
      const u = ((f * 0.012 + hash(i, 1)) % 1);
      const y = lerp(top + 230, 620, u), x = 160 + Math.sin(u * 3) * 40 * (1 - u);
      const c = grey > 0 && u > 0.8 ? `rgba(150,150,150,${1 - (u - 0.8) * 5})` : "rgba(90,70,220,0.9)";
      g.fillStyle = c; g.beginPath(); g.arc(x, y, 10, 0, Math.PI * 2); g.fill();
    }
    if (grey > 0) { g.save(); g.globalAlpha = grey; g.fillStyle = "#111"; rr(g, 100, 600, 120, 22, 11); g.fill(); text(g, "ignorado", 300, 610, 36, "#555", 700, "left"); g.restore(); }
  };
  return <Canvas f={f} draw={draw} />;
};

/** liston, dark: a signal meter. Bars come in (each a touch on the skin); the threshold line, "listón", is high and
 *  they stay grey. "listón.": the line drops; "duda,": a bar near the line flickers; "roce": a small bar now crosses
 *  the line and turns amber: "vibración". */
export const Liston: React.FC = () => {
  const { f, cue, scene } = useScene();
  const vib = cue("vibración,"), lis = cue("listón."), duda = cue("duda,"), roce = cue("roce"), vib2 = cue("vibración.");
  const draw = (g: G) => {
    const x0 = 100, base = 1350, w = 880;
    const line = lerp(760, 1080, eout(lis - 14, lis + 10, f));
    g.strokeStyle = "rgba(255,255,255,0.3)"; g.lineWidth = 3; g.beginPath(); g.moveTo(x0, base); g.lineTo(x0 + w, base); g.stroke();
    // bars scrolling right to left
    const speed = 3;
    for (let i = 0; i < 40; i++) {
      const bx = x0 + w - ((f - scene.from) * speed - i * 90);
      if (bx < x0 || bx > x0 + w) continue;
      const hgt = 80 + hash(i, 7) * 260;
      const top = base - hgt;
      const over = top < line;
      g.fillStyle = over ? `rgb(${AMB})` : "rgba(255,255,255,0.35)"; rr(g, bx - 22, top, 44, hgt, 10); g.fill();
      if (over) glow(g, bx, top, 70, AMB, 0.35);
    }
    // the threshold
    g.strokeStyle = "#fff"; g.lineWidth = 6; g.setLineDash([24, 14]); g.beginPath(); g.moveTo(x0, line); g.lineTo(x0 + w, line); g.stroke(); g.setLineDash([]);
    text(g, "listón", x0 + w, line - 34, 36, "#fff", 800, "right");
    // the label on "roce"
    const lab = smooth(roce - 6, roce + 6, f);
    if (lab > 0) { g.save(); g.globalAlpha = lab; rr(g, 330, 640, 420, 90, 45); g.fillStyle = `rgba(${AMB},0.2)`; g.fill(); text(g, "roce = vibración", 540, 685, 40, `rgb(${AMB})`, 800); g.restore(); }
    void vib; void duda; void vib2;
    dust(g, f, true, 18);
  };
  return <Canvas f={f} draw={draw} />;
};

/** estudio, light: Drouin 2012. "universitarios,": 10 students; "9": nine light up; "10": the tenth stays grey;
 *  "semanas.": a two-week calendar strip, one day marked. */
export const Estudio: React.FC = () => {
  const { f, cue, scene } = useScene();
  const uni0 = cue("universitarios,"), uni = Math.min(uni0, scene.from + 8), nueve = cue("9"), sem = cue("semanas.");
  const draw = (g: G) => {
    const cal = smooth(sem - 30, sem - 10, f);
    g.save(); g.globalAlpha = 1 - 0.7 * cal;
    for (let i = 0; i < 10; i++) {
      const x = 180 + (i % 5) * 180, y = 820 + Math.floor(i / 5) * 230;
      const app = smooth(uni - 10 + i * 2, uni + i * 2, f);
      g.save(); g.globalAlpha *= app; person(g, x, y, 110, i < 9 ? smooth(nueve - 6 + i * 3, nueve + i * 3, f) : 0, false); g.restore();
    }
    g.restore();
    if (cal > 0) {
      g.save(); g.globalAlpha = cal;
      for (let d = 0; d < 14; d++) {
        const x = 130 + (d % 7) * 120, y = 1240 + Math.floor(d / 7) * 120;
        g.fillStyle = "#fff"; rr(g, x, y, 100, 100, 14); g.fill(); g.strokeStyle = "rgba(0,0,0,0.12)"; g.lineWidth = 2; rr(g, x, y, 100, 100, 14); g.stroke();
        text(g, `${d + 1}`, x + 50, y + 50, 34, "#333", 600);
        if (d === 9) { g.fillStyle = `rgba(${AMB},${smooth(sem - 6, sem + 6, f)})`; rr(g, x, y, 100, 100, 14); g.fill(); text(g, `${d + 1}`, x + 50, y + 50, 34, "#111", 800); }
      }
      g.restore();
    }
    text(g, "Drouin et al., 2012", 540, 1520, 28, "rgba(0,0,0,0.4)", 500);
  };
  return <Canvas f={f} draw={draw} />;
};

/** bolsillo, dark: "pendiente": the phone checked again and again (a counter); "pasa.": buzz; "bolsillo,": the phone
 *  hops to the back pocket; "vibración,": Settings, the Vibration switch turns off; "excusa.": the brain, quiet. */
export const Bolsillo: React.FC = () => {
  const { f, cue } = useScene();
  const pen = cue("pendiente"), pasa = cue("pasa."), bol = cue("bolsillo,"), vib = cue("vibración,"), exc = cue("excusa.");
  const draw = (g: G) => {
    const set = smooth(vib - 14, vib - 4, f), end = smooth(exc - 20, exc - 6, f);
    if (set < 1) {
      g.save(); g.globalAlpha = 1 - set;
      const hop = eout(bol - 10, bol + 10, f);
      const checks = Math.floor(clamp((f - pen) / 70) * 40 + clamp((f - pen) / 10) * 8);
      pocket(g, lerp(540, 760, hop), 1080, lerp(520, 380, hop), f > pasa && f < bol - 8 ? 5 : 0, 0, f, true);
      if (f > pen) text(g, `${checks} veces hoy`, 540, 720, 56, "#fff", 800);
      if (f > pasa && f < bol - 8) buzz(g, 540, 1000, 220, 0.8, f);
      g.restore();
    }
    if (set > 0 && end < 1) {
      g.save(); g.globalAlpha = set * (1 - end);
      g.fillStyle = "#1c1c1e"; rr(g, 140, 800, 800, 340, 30); g.fill();
      text(g, "Sonidos y vibraciones", 540, 860, 36, "rgba(255,255,255,0.6)", 600);
      text(g, "Vibración", 200, 990, 46, "#fff", 600, "left");
      toggle(g, 800, 990, 130, 1 - eout(vib, vib + 12, f));
      g.restore();
    }
    if (end > 0) { g.save(); g.globalAlpha = end; brain(g, 540, 1000, 0.9, f, 0); g.restore(); }
    dust(g, f, true, 18);
  };
  return <Canvas f={f} draw={draw} />;
};

/** close, light: "vibrado.": the empty screen; "ganas": the brain buzzing on its own; "imaginado.": a thought bubble with
 *  the buzz inside. Then the comment and share. */
export const Close: React.FC = () => {
  const { f, cue } = useScene();
  const ganas = cue("ganas"), ima = cue("imaginado."), comenta = cue("Comenta"), manda = cue("mándaselo");
  const typed = Array.from("Hoy 3 veces y era el muslo 💀");
  const draw = (g: G) => {
    const out = smooth(comenta - 10, comenta + 6, f);
    if (out < 1) {
      g.save(); g.globalAlpha = 1 - out;
      phone(g, 780, 1020, 230, { pct: 64, clock: "10:17", date: "jueves, 18 de diciembre", cable: 0 });
      brain(g, 330, 1000, 0.6, f, 0);
      buzz(g, 330, 960, 190, smooth(ganas - 6, ganas + 6, f) * (0.6 + 0.4 * Math.sin(f * 0.5)), f);
      const b = smooth(ima - 8, ima + 4, f);
      if (b > 0) { g.globalAlpha = (1 - out) * b; g.fillStyle = "#fff"; g.strokeStyle = "rgba(0,0,0,0.15)"; g.lineWidth = 3; g.beginPath(); g.ellipse(360, 700, 210, 100, 0, 0, Math.PI * 2); g.fill(); g.stroke(); text(g, "bzz bzz", 360, 700, 52, `rgb(${AMB})`, 900); }
      g.restore();
    }
    if (out > 0) { g.save(); g.globalAlpha = out; commentCard(g, 540, 820, 920, typed.slice(0, Math.floor(typed.length * eout(comenta, manda - 10, f))).join(""), smooth(manda - 10, manda, f), false); g.restore(); }
  };
  return (<><Canvas f={f} draw={draw} /><People f={f} at={manda} pick={2} slug="fantasma" /></>);
};
