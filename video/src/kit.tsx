import React from "react";
import { Easing, interpolate, useCurrentFrame, useVideoConfig, staticFile, Img } from "remotion";
import data from "./data.json";

export const GOLD = "#E8B44C";
export const GOLD_SOFT = "rgba(232,180,76,0.35)";
export const BG = "#101010";
export const INK = "#FFFFFF";
export const DIM = "#8C8C8C";
export const FONT = "Figtree, sans-serif";

export type Word = { w: string; s: number; e: number; key?: boolean };
export const words = data.words as Word[];

/** time (s) of the n-th occurrence of a spoken word (punctuation ignored) */
export function at(word: string, n = 1): number {
  const clean = (x: string) => x.toLowerCase().replace(/[.,:;?¡!]/g, "");
  let k = 0;
  for (const w of words) if (clean(w.w) === clean(word) && ++k === n) return w.s;
  throw new Error(`word not found: ${word}#${n}`);
}

export const ease = {
  out: Easing.bezier(0.16, 1, 0.3, 1),
  inOut: Easing.bezier(0.65, 0, 0.35, 1),
  back: Easing.bezier(0.34, 1.56, 0.64, 1),
};

/** 0..1 progress from time t0 (s) over dur (s) */
export function useP(t0: number, dur = 0.5, e = ease.out): number {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return interpolate(f / fps, [t0, t0 + dur], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });
}

export function useT(): number {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return f / fps;
}

export const Photo: React.FC<{ src: string; style?: React.CSSProperties; zoom?: [number, number]; t0: number; t1: number; origin?: string; grade?: string }> = ({ src, style, zoom = [1.04, 1.14], t0, t1, origin = "50% 40%", grade }) => {
  const t = useT();
  const z = interpolate(t, [t0, t1], zoom, { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{ overflow: "hidden", position: "absolute", ...style }}>
      <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${z})`, transformOrigin: origin, filter: grade ?? "grayscale(1) contrast(1.12) brightness(0.95)" }} />
    </div>
  );
};

/** small label with a hairline, the kit's way to say what a thing is */
export const Label: React.FC<{ x: number; y: number; text: string; p: number; align?: "left" | "right" | "center"; color?: string; size?: number }> = ({ x, y, text, p, align = "left", color = INK, size = 34 }) => (
  <div
    style={{
      position: "absolute", left: x, top: y, transform: `translate(${align === "right" ? "-100%" : align === "center" ? "-50%" : "0"}, ${(1 - p) * 14}px)`,
      opacity: p, fontFamily: FONT, fontWeight: 700, fontSize: size, letterSpacing: "0.08em", color, textTransform: "uppercase", whiteSpace: "nowrap",
    }}
  >
    {text}
  </div>
);

/** deterministic pseudo-random */
export function rnd(i: number): number {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}
