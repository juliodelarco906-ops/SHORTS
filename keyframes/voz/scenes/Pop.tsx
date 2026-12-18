// Pop: the shared kit of the second batch of Ni Idea shorts (voz, monster, gordo, escalofrios, tripas).
// A punchier look than the first batch: the camera kicks on every reveal, stickers bounce in with overshoot, numbers
// count up, a short flash marks a drop. Everything is driven by cue frames, so it lands on the word.
import React from "react";
import { Img, staticFile } from "remotion";
import { clamp, FONT, G, hash, lerp, rr } from "../../carga-80/scenes/CargaKit";

export const ACC = "255,214,10";     // the batch's accent: highlighter yellow
export const HOT = "255,59,92";      // the second accent: pink-red, for the bad news

/** overshoot ease: 0 before a, 1 after b, past 1 in between (a bounce) */
export const back = (a: number, b: number, f: number, s = 2.2) => { const u = clamp((f - a) / (b - a)); const v = u - 1; return 1 + (s + 1) * v * v * v + s * v * v; };

/** the camera: a slow push from frame 0 and a kick (scale + a little turn) on every hit. Call before drawing, then g.restore(). */
export function cam(g: G, f: number, hits: number[], o: { drift?: number; kick?: number; cx?: number; cy?: number } = {}) {
  const cx = o.cx ?? 540, cy = o.cy ?? 990;
  let z = 1 + Math.min(f, 240) * (o.drift ?? 0.0003), r = 0;
  for (const h of hits) if (f >= h) { const k = Math.exp(-(f - h) / 7); z += (o.kick ?? 0.07) * k; r += 0.012 * k * (hash(h, 3) > 0.5 ? 1 : -1); }
  g.save(); g.translate(cx, cy); g.rotate(r); g.scale(z, z); g.translate(-cx, -cy);
}

/** a shake offset in px for a few frames after `at` */
export const shake = (f: number, at: number, amp = 14, len = 14) => (f >= at && f < at + len ? Math.sin(f * 2.9) * amp * (1 - (f - at) / len) : 0);

/** a white (or coloured) flash over everything for ~6 frames from `at` */
export function flash(g: G, f: number, at: number, rgb = "255,255,255", a = 0.55) {
  if (f < at || f > at + 8) return;
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = `rgba(${rgb},${a * (1 - (f - at) / 8)})`; g.fillRect(0, 0, 1080, 1920); g.restore();
}

/** emoji (or any glyph) centred, popping in at `at` with overshoot; wob = idle wobble */
export function emoji(g: G, ch: string, x: number, y: number, size: number, f: number, at: number, o: { wob?: number; rot?: number; out?: number } = {}) {
  const s = Math.max(0, back(at - 2, at + 12, f)) * (o.out !== undefined ? 1 - clamp((f - o.out) / 8) : 1);
  if (s <= 0.01) return;
  g.save(); g.translate(x, y); g.rotate((o.rot ?? 0) + Math.sin(f * 0.12 + x) * (o.wob ?? 0.06)); g.scale(s, s);
  g.font = `${size}px "Noto Color Emoji", "Apple Color Emoji", sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(ch, 0, 0);
  g.restore();
}

/** a sticker: bold text on a tilted pill with a hard shadow, popping in at `at` */
export function sticker(g: G, label: string, x: number, y: number, size: number, f: number, at: number, o: { bg?: string; fg?: string; rot?: number; out?: number } = {}) {
  const s = Math.max(0, back(at - 2, at + 12, f)) * (o.out !== undefined ? 1 - clamp((f - o.out) / 8) : 1);
  if (s <= 0.01) return;
  g.save(); g.translate(x, y); g.rotate((o.rot ?? -0.06) + Math.sin(f * 0.1 + y) * 0.02); g.scale(s, s);
  g.font = `900 ${size}px ${FONT}`; const w = g.measureText(label).width + size * 1.1, h = size * 1.45;
  g.fillStyle = "rgba(0,0,0,0.85)"; rr(g, -w / 2 + 8, -h / 2 + 10, w, h, h / 2.6); g.fill();
  g.fillStyle = o.bg ?? `rgb(${ACC})`; rr(g, -w / 2, -h / 2, w, h, h / 2.6); g.fill();
  g.fillStyle = o.fg ?? "#111"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(label, 0, size * 0.04);
  g.restore();
}

/** a big number that counts from `from` to `to` between a and b, with a pop on arrival */
export function counter(g: G, f: number, a: number, b: number, from: number, to: number, x: number, y: number, size: number, color: string, o: { suffix?: string; prefix?: string; dec?: number } = {}) {
  if (f < a - 4) return;
  const u = clamp((f - a) / Math.max(1, b - a)), e = 1 - Math.pow(1 - u, 3);
  const v = lerp(from, to, e);
  const s = (o.prefix ?? "") + v.toLocaleString("es-ES", { maximumFractionDigits: o.dec ?? 0, minimumFractionDigits: o.dec ?? 0 }) + (o.suffix ?? "");
  const pop = f >= b ? 1 + 0.18 * Math.exp(-(f - b) / 5) : 1;
  g.save(); g.translate(x, y); g.scale(pop, pop);
  g.font = `900 ${size}px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle";
  g.lineWidth = size * 0.12; g.strokeStyle = "rgba(0,0,0,0.9)"; g.lineJoin = "round"; g.strokeText(s, 0, 0);
  g.fillStyle = color; g.fillText(s, 0, 0);
  g.restore();
}

/** big outlined headline text, popping in */
export function shout(g: G, s: string, x: number, y: number, size: number, f: number, at: number, color = "#fff", o: { rot?: number; out?: number } = {}) {
  const k = Math.max(0, back(at - 2, at + 10, f)) * (o.out !== undefined ? 1 - clamp((f - o.out) / 8) : 1);
  if (k <= 0.01) return;
  g.save(); g.translate(x + shake(f, at, 10), y); g.rotate(o.rot ?? 0); g.scale(k, k);
  g.font = `900 ${size}px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle";
  g.lineWidth = size * 0.14; g.strokeStyle = "#111"; g.lineJoin = "round"; g.strokeText(s, 0, 0);
  g.fillStyle = color; g.fillText(s, 0, 0);
  g.restore();
}

/** radiating burst lines behind a reveal */
export function burst(g: G, x: number, y: number, r: number, f: number, at: number, rgb = ACC) {
  if (f < at || f > at + 24) return;
  const u = (f - at) / 24;
  g.save(); g.strokeStyle = `rgba(${rgb},${1 - u})`; g.lineWidth = 10 * (1 - u) + 2; g.lineCap = "round";
  for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2 + hash(i, 1) * 0.2; const r0 = r * (0.6 + u * 0.8), r1 = r * (0.9 + u * 1.1); g.beginPath(); g.moveTo(x + Math.cos(a) * r0, y + Math.sin(a) * r0); g.lineTo(x + Math.cos(a) * r1, y + Math.sin(a) * r1); g.stroke(); }
  g.restore();
}

/** a simple person bust in flat colour (head + shoulders), for crowds and friends */
export function bust(g: G, x: number, y: number, s: number, col: string, skin = "#e8b894") {
  g.fillStyle = col; g.beginPath(); g.ellipse(x, y + s * 0.55, s * 0.62, s * 0.5, 0, Math.PI, 0); g.fill();
  g.fillStyle = skin; g.beginPath(); g.arc(x, y - s * 0.12, s * 0.36, 0, Math.PI * 2); g.fill();
}

/** the close: four faces to send it to, the picked one outlined */
export const Faces: React.FC<{ f: number; at: number; pick: number; slug: string; dark?: boolean }> = ({ f, at, pick, slug, dark }) => {
  const row = clamp((f - at + 6) / 14);
  if (row <= 0.01) return null;
  const people = [["sofia", "Sofía"], ["daniel", "Dani"], ["mei", "Mei"], ["lucas", "Lucas"]];
  return (
    <div style={{ position: "absolute", left: 90, top: 980, width: 900, display: "flex", justifyContent: "space-around", opacity: row, transform: `translateY(${(1 - row) * 40}px)`, fontFamily: FONT }}>
      {people.map(([file, name], i) => {
        const on = i === pick && f > at + 30;
        return (
          <div key={file} style={{ textAlign: "center", color: dark ? "#fff" : "#111", fontSize: 32, fontWeight: on ? 800 : 500, transform: `scale(${on ? 1.12 : 1})` }}>
            <Img src={staticFile(`${slug}/close-face-${file}.jpg`)} style={{ width: 150, height: 150, borderRadius: "50%", objectFit: "cover", display: "block", outline: on ? "6px solid #34C759" : "none", outlineOffset: 4 }} />
            <div style={{ marginTop: 12 }}>{name}</div>
          </div>
        );
      })}
    </div>
  );
};
