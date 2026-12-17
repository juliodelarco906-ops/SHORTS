// scroll (Ni Idea): every scene of the reel. Real things: the TikTok "Para ti" feed redrawn (right rail with counts,
// handle, caption, sound line), a 2005 web page with its pagination, a three-reel slot machine with its lever, the iOS
// Screen Time "Límite de tiempo" screen.
import React from "react";
import { Img, staticFile } from "remotion";
import { useScene } from "../../../src/engine";
import { Canvas, clamp, commentCard, dust, eout, G, GREEN, glow, hash, lerp, phone, rr, smooth, text } from "../../carga-80/scenes/CargaKit";

// ---------------------------------------------------------------- the feed
const VIDS = [
  { a: "#ff9a5a", b: "#6a2c8a", e: "🛹", u: "@skate.vlc", c: "intentando el kickflip día 34" },
  { a: "#3ec6a8", b: "#123a5a", e: "🐶", u: "@lunathepug", c: "cuando oyes la bolsa de chuches" },
  { a: "#f2d16b", b: "#b8452f", e: "🍜", u: "@comemosya", c: "ramen en 5 minutos" },
  { a: "#9ad0ff", b: "#2a2f6b", e: "⚽", u: "@golazos", c: "el gol de la jornada" },
  { a: "#ffb3c7", b: "#5b2a6b", e: "💄", u: "@makeupbyari", c: "look de 1 minuto" },
  { a: "#b6f08a", b: "#24633a", e: "🎮", u: "@pixelpro", c: "esto no debería funcionar" },
  { a: "#ffd0a0", b: "#5a3a2a", e: "😂", u: "@risasdiarias", c: "mi madre con el wifi" },
];
/** one TikTok video page at (x, y) of size w x h, video index i */
function tiktokPage(g: G, x: number, y: number, w: number, h: number, i: number, f: number) {
  const v = VIDS[((i % VIDS.length) + VIDS.length) % VIDS.length], s = w / 400;
  const gr = g.createLinearGradient(x, y, x + w, y + h); gr.addColorStop(0, v.a); gr.addColorStop(1, v.b);
  g.fillStyle = gr; g.fillRect(x, y, w, h);
  glow(g, x + w * (0.3 + 0.2 * Math.sin(f * 0.03 + i)), y + h * 0.4, w * 0.6, "255,255,255", 0.18);
  g.font = `${(140 * s).toFixed(0)}px sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(v.e, x + w / 2, y + h * 0.44 + Math.sin(f * 0.08 + i) * 8 * s);
  // the bottom shade and its texts
  const sh = g.createLinearGradient(0, y + h * 0.6, 0, y + h); sh.addColorStop(0, "rgba(0,0,0,0)"); sh.addColorStop(1, "rgba(0,0,0,0.55)");
  g.fillStyle = sh; g.fillRect(x, y + h * 0.6, w, h * 0.4);
  text(g, v.u, x + 20 * s, y + h * 0.83, 22 * s, "#fff", 700, "left");
  text(g, v.c, x + 20 * s, y + h * 0.87, 19 * s, "#fff", 500, "left");
  text(g, "♫ sonido original", x + 20 * s, y + h * 0.915, 17 * s, "#fff", 500, "left");
  // the right rail: avatar, like, comments, saves, share
  const rx = x + w - 38 * s;
  g.fillStyle = "#ddd"; g.beginPath(); g.arc(rx, y + h * 0.45, 22 * s, 0, Math.PI * 2); g.fill();
  g.fillStyle = "#fe2c55"; g.beginPath(); g.arc(rx, y + h * 0.45 + 22 * s, 8 * s, 0, Math.PI * 2); g.fill();
  const icons = [["♥", `${(12 + (i * 37) % 80) / 10} mil`], ["💬", `${100 + (i * 53) % 900}`], ["🔖", `${(i * 29) % 400 + 20}`], ["➦", "Compartir"]];
  icons.forEach(([ic, n], k) => { const yy = y + h * (0.55 + k * 0.085); text(g, ic, rx, yy, 30 * s, "#fff", 700); text(g, n, rx, yy + 26 * s, 14 * s, "#fff", 600); });
}
/** the feed inside the phone screen, scrolled by `pos` pages */
function feed(g: G, sx: number, sy: number, sw: number, sh: number, pos: number, f: number) {
  g.save(); g.beginPath(); g.rect(sx, sy, sw, sh); g.clip();
  const i0 = Math.floor(pos), frac = pos - i0;
  for (let k = -1; k <= 1; k++) tiktokPage(g, sx, sy + (k - frac) * sh, sw, sh, i0 + k, f);
  text(g, "Siguiendo   Para ti", sx + sw / 2, sy + sh * 0.07, sw * 0.045, "#fff", 700);
  g.fillStyle = "#fff"; g.fillRect(sx + sw * 0.56, sy + sh * 0.09, sw * 0.08, 3);
  g.restore();
}
/** scroll position over time: a flick every `every` frames from `start` */
const flicks = (f: number, start: number, every: number) => { if (f < start) return 0; const n = (f - start) / every, i = Math.floor(n), u = n - i; return i + eout(0, 0.35, u); };

function phoneFeed(g: G, cx: number, cy: number, w: number, pos: number, f: number, clock: string, overlay?: (sx: number, sy: number, sw: number, sh: number) => void) {
  const h = w * 147.6 / 71.6;
  phone(g, cx, cy, w, { pct: 34, clock, big: 0, cable: 0, dark: true, extraFn: () => {
    const sx = cx - w / 2 + w * 0.048, sy = cy - h / 2 + w * 0.048, sw = w - 2 * w * 0.048, sh = h - 2 * w * 0.048;
    feed(g, sx, sy, sw, sh, pos, f);
    text(g, clock, sx + sw * 0.17, sy + sh * 0.035, sw * 0.046, "#fff", 600);
    overlay?.(sx, sy, sw, sh);
  } });
}
const hm = (m: number) => `${Math.floor(m / 60) % 24}:${Math.floor(m % 60).toString().padStart(2, "0")}`;

// ---------------------------------------------------------------- the scenes
/** hook, dark: "Abres TikTok un minuto, y se te va una hora. No es falta de voluntad, está diseñado así." The phone
 *  already on the feed, flicking every 0.4 s from frame 0. "minuto,": its clock reads 23:01. "hora.": the clock runs
 *  to 0:03 while the videos blur past. "diseñado": the lens pulls back: the feed is one endless column of pages. */
export const Hook: React.FC = () => {
  const { f, cue, scene } = useScene();
  const minuto = cue("minuto,"), hora = cue("hora."), dis = cue("diseñado");
  const draw = (g: G) => {
    const run = eout(hora - 30, hora + 10, f);
    const m = 23 * 60 + (f > minuto ? 1 : 0) + 62 * run;
    const pos = flicks(f, 0, 26) + 8 * run;
    const back = eout(dis - 10, scene.to, f);
    const w = lerp(420, 260, back);
    // the endless column behind, coming in as the lens pulls back
    if (back > 0) {
      g.save(); g.globalAlpha = back;
      const sw = w * 0.904, sh = sw * 2.06;
      for (let k = -4; k <= 4; k++) { if (k === 0) continue; tiktokPage(g, 540 - sw / 2, 990 - sh / 2 + k * (sh + 30) - ((f * 3) % (sh + 30)), sw, sh, k + 3, f); }
      g.restore();
    }
    phoneFeed(g, 540, 990, w, pos, f, hm(m));
    dust(g, f, true, 20);
  };
  return <Canvas f={f} draw={draw} />;
};

/** parar, light: "¿Cómo se diseña algo para que no puedas parar? Quitándote el momento de parar." The endless column,
 *  small, flowing upward without end. "parar?": a finger would stop it, but the column has no bottom: a bottom edge
 *  is drawn under one page... "Quitándote": the edge is wiped away, and the column keeps coming. */
export const Parar: React.FC = () => {
  const { f, cue } = useScene();
  const parar = cue("parar?"), quit = cue("Quitándote"), parar2 = cue("parar.");
  const draw = (g: G) => {
    const sw = 230, sh = sw * 2.06, gap = 26, speed = 2 + 4 * smooth(quit, parar2, f);
    for (let col = 0; col < 3; col++) for (let k = -2; k <= 3; k++) {
      const x = 540 - 1.5 * sw - gap + col * (sw + gap), y = 560 + k * (sh + gap) - ((f * speed + col * 160) % (sh + gap));
      tiktokPage(g, x, y, sw, sh, k * 3 + col, f);
    }
    // the "end" a page used to have: a bar with a stop, wiped on "Quitándote"
    const endA = smooth(parar - 6, parar + 6, f) * (1 - smooth(quit, quit + 18, f));
    if (endA > 0) {
      g.save(); g.globalAlpha = endA;
      g.fillStyle = "#111"; rr(g, 140, 1180, 800, 110, 20); g.fill();
      text(g, "FIN", 540, 1235, 56, "#fff", 800);
      g.restore();
    }
  };
  return <Canvas f={f} draw={draw} />;
};

/** cama, dark: "Imagina que estás en la cama. Un vídeo más, y a dormir." The room dark, the duvet and pillow lit only by
 *  the phone held above them. "más,": one more flick. "dormir.": the clock on it reads 0:47. */
export const Cama: React.FC = () => {
  const { f, cue } = useScene();
  const cama = cue("cama."), mas = cue("más,"), dormir = cue("dormir.");
  const draw = (g: G) => {
    // pillow and duvet in the phone's light
    glow(g, 540, 1150, 620, "150,170,255", 0.12);
    g.fillStyle = "#2c2f3a"; rr(g, 60, 1170, 960, 420, 80); g.fill();
    for (let i = 0; i < 6; i++) { g.strokeStyle = "rgba(255,255,255,0.05)"; g.lineWidth = 8; g.beginPath(); g.moveTo(80, 1220 + i * 40); g.quadraticCurveTo(540, 1180 + i * 46, 1000, 1230 + i * 38); g.stroke(); }
    g.fillStyle = "#e7e6ee"; rr(g, 140, 1080, 360, 160, 70); g.fill();
    g.fillStyle = "rgba(0,0,0,0.25)"; rr(g, 140, 1180, 360, 60, 30); g.fill();
    const pos = flicks(f, cama - 30, 40) + (f > mas ? eout(mas, mas + 12, f) : 0);
    const m = 24 * 60 + 47 - Math.round(12 * (1 - smooth(cama, dormir, f)));
    phoneFeed(g, 620, 900, 330, pos, f, hm(m));
    glow(g, 620, 900, 400, "255,255,255", 0.05);
    void dormir;
    dust(g, f, true, 20);
  };
  return <Canvas f={f} draw={draw} />;
};

/** a 2005 web page: blue-less, serif headline, grey links, the pagination bar at its foot */
function oldPage(g: G, x: number, y: number, w: number, scroll: number, hl: number, pausa: number, f: number) {
  g.save(); g.beginPath(); g.rect(x, y, w, 820); g.clip();
  g.fillStyle = "#ffffff"; g.fillRect(x, y, w, 820);
  g.translate(0, -scroll);
  g.fillStyle = "#e8e4dc"; g.fillRect(x, y, w, 90);
  g.font = `700 44px Georgia, serif`; g.fillStyle = "#3a2a1a"; g.textAlign = "left"; g.textBaseline = "middle"; g.fillText("El Foro de las Curiosidades", x + 30, y + 46);
  for (let p = 0; p < 6; p++) {
    const py = y + 130 + p * 170;
    g.fillStyle = "#ddd"; g.fillRect(x + 30, py, 120, 120);
    g.font = `700 30px Georgia, serif`; g.fillStyle = "#222"; g.fillText(["¿Por qué bostezamos?", "Trucos para el Messenger", "Mi primer blog", "Las mejores webs de 2005", "¿Cuánto pesa una nube?", "Fondos de pantalla gratis"][p], x + 170, py + 24);
    for (let l = 0; l < 3; l++) { g.fillStyle = "#cfcfcf"; g.fillRect(x + 170, py + 58 + l * 22, w - 230 - l * 60, 10); }
  }
  // the pagination: « Anterior  1 2 3  Siguiente »
  const by = y + 130 + 6 * 170 + 20;
  g.fillStyle = "#f2efe8"; g.fillRect(x, by - 20, w, 120);
  g.font = `600 30px Georgia, serif`; g.fillStyle = "#555"; g.textAlign = "center";
  g.fillText("« Anterior   1   2   3   …", x + w * 0.38, by + 40);
  const bx = x + w * 0.78, bw = 220;
  g.fillStyle = hl > 0 ? `rgba(255,230,160,${hl})` : "#fff"; rr(g, bx - bw / 2, by + 10, bw, 60, 8); g.fill();
  g.strokeStyle = "#888"; g.lineWidth = 2; rr(g, bx - bw / 2, by + 10, bw, 60, 8); g.stroke();
  g.fillStyle = "#222"; g.fillText("Siguiente »", bx, by + 40);
  // the cursor resting on it during the pause
  if (pausa > 0) {
    const cx = bx + 20, cy = by + 50;
    g.globalAlpha = pausa;
    g.fillStyle = "#fff"; g.strokeStyle = "#000"; g.lineWidth = 2;
    g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx, cy + 40); g.lineTo(cx + 11, cy + 30); g.lineTo(cx + 20, cy + 46); g.lineTo(cx + 26, cy + 43); g.lineTo(cx + 17, cy + 27); g.lineTo(cx + 30, cy + 27); g.closePath(); g.fill(); g.stroke();
    g.globalAlpha = 1;
  }
  g.restore();
  void f;
  return by;
}

/** paginas, light: "Antes, las páginas se acababan. Llegabas abajo, había un botón de página siguiente, y ese botón era
 *  una pausa para decidir si seguías." A 2005 forum page in a browser window. "abajo,": it scrolls to its foot.
 *  "siguiente,": the button lights. "pausa": the cursor stops on it, a breath. "decidir": a tick of hesitation. */
export const Paginas: React.FC = () => {
  const { f, cue } = useScene();
  const acababan = cue("acababan."), abajo = cue("abajo,"), sig = cue("siguiente,"), pausa = cue("pausa"), decidir = cue("decidir");
  const draw = (g: G) => {
    // the browser window
    g.save(); g.globalAlpha = 0.25; g.filter = "blur(20px)"; g.fillStyle = "#000"; rr(g, 70, 580, 940, 880, 18); g.fill(); g.restore();
    g.fillStyle = "#d9d6cf"; rr(g, 60, 560, 960, 900, 16); g.fill();
    for (const [i, c] of [["#e0443e", 0], ["#dea123", 1], ["#1aab29", 2]] as [string, number][]) { g.fillStyle = i; g.beginPath(); g.arc(100 + c * 34, 596, 11, 0, Math.PI * 2); g.fill(); }
    g.fillStyle = "#fff"; rr(g, 220, 580, 760, 34, 8); g.fill(); text(g, "www.forocuriosidades.com/pagina-1", 240, 597, 22, "#555", 500, "left");
    const scroll = eout(abajo - 30, abajo + 6, f) * 470;
    oldPage(g, 60, 630, 960, scroll, smooth(sig - 6, sig + 4, f), smooth(pausa - 10, pausa, f), f);
    // the end of the page: its own last line, "se acababan."
    if (f > acababan && f < abajo) glow(g, 540, 1420, 300, "255,214,140", 0.15);
    void decidir;
  };
  return <Canvas f={f} draw={draw} />;
};

/** raskin, dark: "En 2006, un diseñador, Aza Raskin, inventó el scroll infinito. Al llegar abajo, aparece más contenido
 *  solo. Sin final, no hay momento de decidir." The year rolls to 2006 in the window's title; "infinito.": the page's
 *  foot turns into a spinner and more posts arrive by themselves, over and over; "final,": the Siguiente bar is gone. */
export const Raskin: React.FC = () => {
  const { f, cue } = useScene();
  const y2006 = cue("2006,"), raskin = cue("Raskin,"), inf = cue("infinito."), abajo = cue("abajo,"), solo = cue("solo."), final = cue("final,");
  const draw = (g: G) => {
    const yr = Math.round(lerp(2001, 2006, eout(y2006 - 20, y2006 + 6, f)));
    text(g, `${yr}`, 540, 660, 120, "#fff", 800);
    const nameA = smooth(raskin - 6, raskin + 6, f);
    if (nameA > 0) { g.save(); g.globalAlpha = nameA; text(g, "Aza Raskin, diseñador", 540, 760, 40, "rgba(255,255,255,0.75)", 600); g.restore(); }
    // a page that grows by itself: posts slide up, the spinner at the foot keeps loading
    const go = smooth(inf - 10, inf + 6, f);
    g.save(); g.beginPath(); g.rect(140, 820, 800, 600); g.clip();
    g.fillStyle = "#fafafa"; g.fillRect(140, 820, 800, 600);
    const speed = go * (f > abajo ? 3.4 : 1.6), off = (f - inf) * speed;
    for (let k = 0; k < 14; k++) {
      const y = 850 + k * 130 - (off % 130) - Math.floor(off / 130) * 0;
      g.fillStyle = "#e3e3e3"; g.fillRect(170, y, 90, 90);
      g.fillStyle = "#cfcfcf"; g.fillRect(280, y + 10, 520 - (k * 37) % 200, 16); g.fillRect(280, y + 44, 600 - (k * 53) % 240, 10); g.fillRect(280, y + 64, 400, 10);
    }
    // the spinner where the button used to be
    if (go > 0) {
      const sy = 1370; for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2 + f * 0.25; g.fillStyle = `rgba(80,80,80,${(i / 12).toFixed(2)})`; g.beginPath(); g.arc(540 + Math.cos(a) * 26, sy + Math.sin(a) * 26, 5, 0, Math.PI * 2); g.fill(); }
    }
    // the old button, fading out for good on "final,"
    const btn = 1 - smooth(final - 6, final + 10, f);
    if (btn > 0 && go < 1) { g.globalAlpha = btn * (1 - go); g.fillStyle = "#fff"; rr(g, 430, 1340, 220, 60, 8); g.fill(); text(g, "Siguiente »", 540, 1370, 30, "#222", 600); g.globalAlpha = 1; }
    g.restore();
    void solo;
    dust(g, f, true, 20);
  };
  return <Canvas f={f} draw={draw} />;
};

/** a slot machine with three reels; each reel shows video symbols */
const SYM = ["😐", "😴", "🥱", "🔥", "😂", "🤯"];
function slot(g: G, f: number, cx: number, cy: number, spin: number, stop: number[], lever: number, win: number) {
  // cabinet
  const cab = g.createLinearGradient(cx - 300, 0, cx + 300, 0); cab.addColorStop(0, "#7a0f1c"); cab.addColorStop(0.5, "#d0263a"); cab.addColorStop(1, "#7a0f1c");
  g.fillStyle = cab; rr(g, cx - 300, cy - 360, 600, 720, 50); g.fill();
  g.fillStyle = "#f3c24a"; rr(g, cx - 260, cy - 330, 520, 90, 30); g.fill();
  text(g, win > 0.5 ? "¡PREMIO!" : "★ 777 ★", cx, cy - 285, 54, "#7a0f1c", 900);
  if (win > 0) glow(g, cx, cy - 285, 300, "255,214,100", 0.6 * win);
  // window with three reels
  g.fillStyle = "#1a1a1a"; rr(g, cx - 250, cy - 200, 500, 260, 20); g.fill();
  for (let r = 0; r < 3; r++) {
    const rx = cx - 165 + r * 165;
    g.save(); g.beginPath(); rr(g, rx - 72, cy - 185, 144, 230, 12); g.clip();
    g.fillStyle = "#fffdf6"; g.fillRect(rx - 72, cy - 185, 144, 230);
    const pos = spin > 0 ? (f * (0.5 + r * 0.1)) : stop[r];
    for (let k = -1; k <= 1; k++) {
      const idx = Math.floor(pos) + k, y = cy - 70 + (k - (pos - Math.floor(pos))) * 110;
      g.font = "84px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(SYM[((idx % SYM.length) + SYM.length) % SYM.length], rx, y);
    }
    const sh = g.createLinearGradient(0, cy - 185, 0, cy + 45); sh.addColorStop(0, "rgba(0,0,0,0.35)"); sh.addColorStop(0.3, "rgba(0,0,0,0)"); sh.addColorStop(0.7, "rgba(0,0,0,0)"); sh.addColorStop(1, "rgba(0,0,0,0.35)");
    g.fillStyle = sh; g.fillRect(rx - 72, cy - 185, 144, 230);
    g.restore();
  }
  // payout tray
  g.fillStyle = "#2a2a2a"; rr(g, cx - 200, cy + 200, 400, 90, 20); g.fill();
  // the lever on the right, pulled down by `lever`
  const ang = -0.9 + 1.6 * lever, lx = cx + 300, ly = cy - 40;
  g.fillStyle = "#9aa0a8"; rr(g, lx, ly - 30, 40, 60, 10); g.fill();
  g.strokeStyle = "#c9ced4"; g.lineWidth = 16; g.lineCap = "round"; g.beginPath(); g.moveTo(lx + 30, ly); g.lineTo(lx + 30 + Math.sin(ang + 1.57) * 0 + 180 * Math.cos(ang), ly + 180 * Math.sin(ang)); g.stroke();
  g.fillStyle = "#e0263a"; g.beginPath(); g.arc(lx + 30 + 180 * Math.cos(ang), ly + 180 * Math.sin(ang), 30, 0, Math.PI * 2); g.fill();
}

/** tragaperras, light: "Y encima no sabes si el siguiente vídeo será aburrido, o el mejor de hoy. Esa duda es lo que
 *  engancha de una tragaperras, un premio que llega a veces, sin saber cuándo." The phone, a flick lands on a dull
 *  video ("aburrido,"), the next on a great one ("mejor"). "tragaperras,": the slot machine, its reels the videos, its
 *  lever pulled down like a thumb's swipe; "premio": a win; "veces,": two pulls with nothing; "cuándo.": spin again. */
export const Tragaperras: React.FC = () => {
  const { f, cue } = useScene();
  const sig = cue("siguiente"), abur = cue("aburrido,"), mejor = cue("mejor"), duda = cue("duda"), trag = cue("tragaperras,"), premio = cue("premio"), veces = cue("veces,"), cuando = cue("cuándo.");
  const draw = (g: G) => {
    const toSlot = eout(duda - 10, trag, f);
    if (toSlot < 1) {
      g.save(); g.globalAlpha = 1 - toSlot;
      const pos = (f > sig ? eout(sig, sig + 14, f) : 0) + (f > mejor - 10 ? eout(mejor - 10, mejor + 4, f) : 0);
      phoneFeed(g, 540, 990, 380, pos + 6, f, "1:12", (sx, sy, sw, sh) => {
        const a = smooth(abur - 4, abur + 6, f) * (1 - smooth(mejor - 10, mejor, f));
        if (a > 0) { g.fillStyle = `rgba(0,0,0,${0.45 * a})`; g.fillRect(sx, sy, sw, sh); text(g, "😐", sx + sw / 2, sy + sh * 0.44, sw * 0.3, "#fff", 700); }
        const b = smooth(mejor - 2, mejor + 8, f);
        if (b > 0) { glow(g, sx + sw / 2, sy + sh * 0.44, sw * 0.6, "255,214,100", 0.5 * b); text(g, "🔥", sx + sw / 2, sy + sh * 0.3, sw * 0.24, "#fff", 700); }
      });
      g.restore();
    }
    if (toSlot > 0) {
      g.save(); g.globalAlpha = toSlot; g.translate(540, 1000); g.scale(0.75 + 0.25 * toSlot, 0.75 + 0.25 * toSlot); g.translate(-540, -1000);
      // pulls: on "tragaperras," (lose), "premio" (win), "veces," (lose), "cuándo." (spinning)
      const pulls = [trag, premio - 20, veces, cuando];
      let last = -1; pulls.forEach((p, i) => { if (f >= p) last = i; });
      const t0 = last >= 0 ? pulls[last] : -999, el = f - t0;
      const lever = last >= 0 ? Math.max(0, 1 - Math.abs(el - 8) / 8) : 0;
      const spinning = last >= 0 && el < 26;
      const stops = [[0, 1, 2], [3, 3, 3], [1, 0, 2], [2, 4, 0]][Math.max(0, last)];
      const win = last === 1 && el >= 26 ? smooth(t0 + 26, t0 + 34, f) : 0;
      slot(g, f, 500, 1000, spinning ? 1 : 0, stops, lever, win);
      g.restore();
    }
  };
  return <Canvas f={f} draw={draw} />;
};

/** limite, dark: "Hoy, Raskin dice que se arrepiente de lo que creó. Por eso funciona ponerte un límite de tiempo en
 *  la app, vuelve a aparecer el final." The endless column slows ("arrepiente"); the phone comes forward; "límite": the
 *  iOS Screen Time sheet rises on TikTok, "Límite de tiempo", hourglass; "final.": the feed stops under it. */
export const Limite: React.FC = () => {
  const { f, cue } = useScene();
  const arr = cue("arrepiente"), limite = cue("límite"), app = cue("app,"), final = cue("final.");
  const draw = (g: G) => {
    const slow = 1 - smooth(arr, limite, f);
    const sw = 200, sh = sw * 2.06;
    for (let col = 0; col < 4; col++) for (let k = -2; k <= 3; k++) {
      const x = 540 - 2 * sw - 45 + col * (sw + 30), y = 560 + k * (sh + 30) - ((f * 3 * slow + col * 140 + arr * 3) % (sh + 30));
      g.save(); g.globalAlpha = 0.35; tiktokPage(g, x, y, sw, sh, k * 4 + col, f); g.restore();
    }
    const front = eout(limite - 20, limite, f);
    if (front > 0) {
      g.save(); g.globalAlpha = front;
      const sheetA = smooth(limite, app, f);
      phoneFeed(g, 540, 1000, 400, 12 + 3 * (1 - sheetA) * 0, f, "0:30", (sx, sy, sw2, sh2) => {
        if (sheetA <= 0) return;
        g.fillStyle = `rgba(20,20,22,${0.94 * sheetA})`; g.fillRect(sx, sy, sw2, sh2);
        g.globalAlpha = front * sheetA;
        text(g, "⌛", sx + sw2 / 2, sy + sh2 * 0.33, sw2 * 0.2, "#fff", 700);
        text(g, "Límite de tiempo", sx + sw2 / 2, sy + sh2 * 0.46, sw2 * 0.075, "#fff", 700);
        text(g, "Has alcanzado tu límite", sx + sw2 / 2, sy + sh2 * 0.53, sw2 * 0.05, "rgba(255,255,255,0.75)", 500);
        text(g, "de tiempo en TikTok.", sx + sw2 / 2, sy + sh2 * 0.57, sw2 * 0.05, "rgba(255,255,255,0.75)", 500);
        g.fillStyle = "#fff"; rr(g, sx + sw2 * 0.15, sy + sh2 * 0.7, sw2 * 0.7, sh2 * 0.065, sh2 * 0.032); g.fill();
        text(g, "OK", sx + sw2 / 2, sy + sh2 * 0.7 + sh2 * 0.032, sw2 * 0.055, "#000", 700);
        text(g, "Ignorar límite", sx + sw2 / 2, sy + sh2 * 0.8, sw2 * 0.05, "rgba(255,255,255,0.55)", 500);
      });
      if (f > final) glow(g, 540, 1000, 360, GREEN, 0.15 * smooth(final, final + 10, f));
      g.restore();
    }
    dust(g, f, true, 18);
  };
  return <Canvas f={f} draw={draw} />;
};

/** close, light: "Así que no te falta fuerza de voluntad. Te quitaron el final." The column, and at its foot, back: a
 *  bar with FIN that holds it ("final."). "Comenta": the comment types; "mándaselo": four friends, one picked. */
export const Close: React.FC = () => {
  const { f, cue } = useScene();
  const vol = cue("voluntad."), quit = cue("quitaron"), final = cue("final."), comenta = cue("Comenta"), manda = cue("mándaselo"), duermo = cue("duermo.");
  const typed = Array.from("6 h 42 min hoy 💀 no digo más");
  const draw = (g: G) => {
    const out = smooth(comenta - 10, comenta + 6, f);
    if (out < 1) {
      g.save(); g.globalAlpha = 1 - out;
      const stopAt = eout(quit, final + 10, f), sw = 230, sh = sw * 2.06, gap = 26;
      for (let col = 0; col < 3; col++) for (let k = -1; k <= 1; k++) {
        const x = 540 - 1.5 * sw - gap + col * (sw + gap), y = 560 + k * (sh + gap) - ((Math.min(f, quit) * 3 + col * 160) % (sh + gap));
        tiktokPage(g, x, y, sw, sh, k * 3 + col, f);
      }
      if (stopAt > 0) { g.globalAlpha = (1 - out) * stopAt; g.fillStyle = "#111"; rr(g, 140, 1250, 800, 110, 20); g.fill(); text(g, "FIN", 540, 1305, 56, "#fff", 800); }
      g.restore();
    }
    if (out > 0) {
      g.save(); g.globalAlpha = out;
      const n = Math.floor(typed.length * eout(comenta, manda - 10, f));
      commentCard(g, 540, 820, 920, typed.slice(0, n).join(""), smooth(manda - 10, manda, f), false);
      g.restore();
    }
    void vol; void duermo; void clamp; void hash;
  };
  const row = smooth(manda - 6, manda + 10, f);
  const people = [["sofia", "Sofía"], ["daniel", "Dani"], ["mei", "Mei"], ["lucas", "Lucas"]];
  return (
    <>
      <Canvas f={f} draw={draw} />
      {row > 0.01 ? (
        <div style={{ position: "absolute", left: 90, top: 980, width: 900, display: "flex", justifyContent: "space-around", opacity: row, transform: `translateY(${(1 - row) * 40}px)`, fontFamily: "Inter, Figtree, sans-serif" }}>
          {people.map(([file, name], i) => {
            const picked = i === 3 && f > duermo - 20;
            return (
              <div key={file} style={{ textAlign: "center", color: "#111", fontSize: 32, fontWeight: picked ? 700 : 500 }}>
                <Img src={staticFile(`scroll/close-face-${file}.jpg`)} style={{ width: 150, height: 150, borderRadius: "50%", objectFit: "cover", display: "block", outline: picked ? "6px solid #34C759" : "none", outlineOffset: 4 }} />
                <div style={{ marginTop: 12 }}>{name}</div>
              </div>
            );
          })}
        </div>
      ) : null}
    </>
  );
};
