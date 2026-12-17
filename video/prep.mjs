import fs from "fs";
import { feature } from "topojson-client";
import { geoMercator, geoPath } from "d3-geo";
const stt = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
const words = stt.words.filter((w) => w.type === "word").map((w) => ({ w: w.text.replace("Hirō", "Hiroo").replace(/["“”]/g, ""), s: w.start, e: w.end }));
const FN = new Set(["de","el","la","a","en","un","una","y","su","del","con","que","al","los","las","le","lo","se","unos"]);
const KEYS = ["1972.", "arroz", "selva.", "fecha.", "27", "Onoda.", "jamás.", "octavillas:", "truco", "familia.", "falsas.", "cayendo.", "último.", "solo.", "1974,", "panda", "nieves.", "encuentra", "rinde.", "superior.", "comandante,", "libros,", "selva.", "orden:", "terminado.", "29", "fusil."];
let ki = 0;
const blocks = []; let cur = [];
words.forEach((w, i) => {
  cur.push(i);
  const end = /[.,:?;]$/.test(w.w);
  const next = words[i + 1];
  const gap = next ? next.s - w.e : 9;
  const fn = FN.has(w.w.toLowerCase());
  if (!next || /[.:?]$/.test(w.w) || (end && cur.length >= 2) || (!fn && (cur.length >= 4 || gap > 0.45)) || cur.length >= 7) { blocks.push(cur); cur = []; }
});
for (let i = blocks.length - 1; i > 0; i--) { const b = blocks[i]; if (b.length === 1 && blocks[i-1].length <= 5 && !["1972","familia"].includes(words[b[0]].w.replace(/[.,:]/g,""))) { blocks[i-1].push(...b); blocks.splice(i,1); } }
for (const b of blocks) {
  // key word: first word in block that matches the next expected key
  for (const i of b) { const cl = (s) => s.toLowerCase().replace(/[.,:;?"]/g, ""); if (ki < KEYS.length && cl(words[i].w) === cl(KEYS[ki])) { words[i].key = true; ki++; break; } }
}
console.log("keys matched", ki, "/", KEYS.length, "blocks", blocks.length);
const topo = JSON.parse(fs.readFileSync("node_modules/world-atlas/countries-50m.json", "utf8"));
const countries = feature(topo, topo.objects.countries);
const ph = countries.features.find((f) => f.properties.name === "Philippines");
const proj = geoMercator().fitExtent([[90, 60], [990, 1060]], ph);
const path = geoPath(proj);
const lubang = proj([120.12, 13.80]);
const manila = proj([120.98, 14.6]);
fs.writeFileSync("src/data.json", JSON.stringify({ words, blocks, map: { ph: path(ph), lubang, manila, w: 1080, h: 1120 } }));
