import React from "react";
import { AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame } from "remotion";
import "@fontsource/figtree/400.css";
import "@fontsource/figtree/700.css";
import { Caption } from "./Caption";
import { at, words } from "./kit";
import { SceneHook, SceneDate, SceneOnoda, SceneLeaflets, SceneComrades, SceneSuzuki, SceneCommander, SceneEnd } from "./Scenes";
import { Jungle } from "./Jungle";

export const FPS = 30;
const END = words[words.length - 1].e + 1.6;
export const DURATION = Math.ceil(END * FPS);

const scenes: [number, React.FC][] = [
  [0, SceneHook],
  [at("fecha") - 0.5, SceneDate],
  [at("llama") - 0.25, SceneOnoda],
  [at("45") - 0.35, SceneLeaflets],
  [at("compañeros") - 0.3, SceneComrades],
  [at("1974") - 0.3, SceneSuzuki],
  [at("Japón") - 0.35, SceneCommander],
  [at("después", 2) - 0.35, SceneEnd],
];
const XF = 0.3;

export const Reel: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const loop = interpolate(t, [END - 0.7, END - 0.2], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ background: "#101010" }}>
      {scenes.map(([s, C], i) => {
        const e = i + 1 < scenes.length ? scenes[i + 1][0] : 1e9;
        if (t < s - 0.01 || t > e + XF) return null;
        const op = i === 0 ? 1 : interpolate(t, [s, s + XF], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        return <AbsoluteFill key={i} style={{ opacity: op }}><C /></AbsoluteFill>;
      })}
      {loop > 0 && <AbsoluteFill style={{ opacity: loop }}><Jungle fire={0} soldierX={690} /></AbsoluteFill>}
      <Caption />
      <AbsoluteFill style={{ pointerEvents: "none", background: "radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)" }} />
      <Audio src={staticFile("voice.mp3")} />
    </AbsoluteFill>
  );
};
