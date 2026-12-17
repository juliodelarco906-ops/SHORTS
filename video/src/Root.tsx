import React from "react";
import { Composition } from "remotion";
import { Reel, FPS, DURATION } from "./Reel";
export const Root: React.FC = () => (
  <Composition id="onoda" component={Reel} durationInFrames={DURATION} fps={FPS} width={1080} height={1920} />
);
