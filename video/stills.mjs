import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "path";
const frames = process.argv.slice(2).map(Number);
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts"), publicDir: path.resolve("public") });
const opts = { serveUrl, browserExecutable: "/opt/pw-browsers/chromium", chromiumOptions: { gl: "swangle" } };
const composition = await selectComposition({ ...opts, id: "onoda" });
for (const f of frames) {
  await renderStill({ ...opts, composition, frame: f, output: `/tmp/claude-0/s/995177584612/scratchpad/stills/f${String(f).padStart(4, "0")}.jpg`, imageFormat: "jpeg", scale: 0.5 });
  console.log("ok", f);
}
