import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import data from "./data.json";
import { FONT, GOLD, words } from "./kit";

const blocks = data.blocks as number[][];
const SIZE = 74;
const LH = 84;
const TOP = 300;
const WRAP = 820;

// rough Figtree bold width per char, enough to balance two lines
const width = (s: string) => s.length * SIZE * 0.53;

function lines(b: number[]): number[][] {
  const total = b.reduce((a, i) => a + width(words[i].w) + 20, 0);
  if (total <= WRAP) return [b];
  let best = 1, bestW = Infinity;
  for (let k = 1; k < b.length; k++) {
    const l = b.slice(0, k).reduce((a, i) => a + width(words[i].w) + 20, 0);
    const r = total - l;
    if (Math.max(l, r) < bestW) { bestW = Math.max(l, r); best = k; }
  }
  return [b.slice(0, best), b.slice(best)];
}

export const Caption: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / fps + 0.04;
  let bi = -1;
  for (let i = 0; i < blocks.length; i++) if (t >= words[blocks[i][0]].s) bi = i;
  if (bi < 0) return null;
  const b = blocks[bi];
  const next = blocks[bi + 1];
  const endT = next ? words[next[0]].s : 1e9;
  const out = interpolate(t, [endT - 0.08, endT], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const shown = b.filter((i) => t >= words[i].s);
  const active = shown[shown.length - 1];
  return (
    <div style={{ position: "absolute", top: TOP, left: 0, width: 1080, opacity: out, fontFamily: FONT, fontSize: SIZE, lineHeight: `${LH}px`, letterSpacing: "-0.01em" }}>
      {lines(b).map((line, li) => (
        <div key={li} style={{ display: "flex", justifyContent: "center", gap: 20, height: LH, whiteSpace: "nowrap" }}>
          {line.filter((i) => shown.includes(i)).map((i) => {
            const w = words[i];
            const p = interpolate(t, [w.s, w.s + 0.13], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
            const strong = i === active || w.key;
            const mk = interpolate(t, [w.s + 0.12, w.s + 0.28], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
            return (
              <span key={i} style={{ position: "relative", display: "inline-block", fontWeight: strong ? 700 : 400, color: strong ? "#fff" : "#6B6B6B", opacity: p, filter: p < 1 ? `blur(${(1 - p) * 10}px)` : undefined, transform: `translateY(${(1 - p) * 12}px)`, textShadow: "0 2px 18px rgba(0,0,0,0.6)" }}>
                {w.key && mk > 0 && (
                  <span style={{ position: "absolute", left: -12, right: -12, top: 2, bottom: -2, border: `3px solid ${GOLD}`, background: `rgba(232,180,76,${0.18 * mk})`, transform: `scaleX(${0.9 + 0.1 * mk})`, opacity: mk }}>
                    <span style={{ position: "absolute", left: -11, top: -11, width: 20, height: 20, borderRadius: 99, background: GOLD, border: "3px solid #fff", boxSizing: "border-box" }} />
                    <span style={{ position: "absolute", right: -11, bottom: -11, width: 20, height: 20, borderRadius: 99, background: GOLD, border: "3px solid #fff", boxSizing: "border-box" }} />
                  </span>
                )}
                <span style={{ position: "relative" }}>{w.w}</span>
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
};
