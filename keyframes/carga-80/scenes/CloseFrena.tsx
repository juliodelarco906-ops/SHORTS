// `close`, dark, 75.9 to 87.1 s: "Así que tu móvil no se cansa al llegar al 80. Frena para cuidar tu batería. Comenta a
// qué porcentaje lo desenchufas tú, y mándaselo a quien deja el móvil enchufado toda la noche."
// The hook's shot, resolved: the same phone and curve. "cansa": the curve reaches the knee. "80.": it bends. "Frena":
// the stream on the cable slows to drops and the knee lights. "Comenta": the chart goes, the phone comes to the
// centre on the Shorts comments; "desenchufas / tú,": a comment types itself. "mándaselo": the share sheet rises,
// a contact is picked. "noche.": sent; the screen goes back to the lock screen, at night, holding at 80 %.
import React from "react";
import { Img, staticFile } from "remotion";
import { useScene } from "../../../src/engine";
import { Canvas, chargeChart, clamp, dust, eout, G, GREEN, glow, KNEE, lerp, phone, rr, smooth, text } from "./CargaKit";
import { cableStream } from "./HookX1";

const COMMENT = "Yo lo desenchufo al 80 🔋";
const PEOPLE = [["sofia", "Sofía"], ["daniel", "Dani"], ["mei", "Mei"], ["lucas", "Lucas"]];

export const CloseFrena: React.FC = () => {
  const { f, cue, scene } = useScene();
  const cansa = cue("cansa"), c80 = cue("80."), frena = cue("Frena"), comenta = cue("Comenta"), desen = cue("desenchufas"), tu = cue("tú,"),
    manda = cue("mándaselo"), quien = cue("quien"), noche = cue("noche.");
  const center = eout(comenta - 10, comenta + 14, f);
  const cx = lerp(290, 540, center), cy = lerp(950, 1010, center), w = lerp(370, 600, center), h = w * 147.6 / 71.6;
  const sx = cx - w / 2 + w * 0.048, sy = cy - h / 2 + w * 0.048, sw = w - 2 * w * 0.048, sh = h - 2 * w * 0.048;
  const sheet = eout(manda - 8, manda + 12, f) * (1 - eout(noche - 20, noche - 4, f));
  const draw = (g: G) => {
    // the desk of the hook
    const desk = g.createLinearGradient(0, 1150, 0, 1500); desk.addColorStop(0, "#1b1a19"); desk.addColorStop(1, "#0b0b0b");
    g.fillStyle = desk; g.fillRect(-100, 1150, 1300, 400);
    glow(g, 300 + (f % 600), 1250, 420, "255,214,160", 0.05);
    // the curve: from the knee it stays at 80, as the phone holds it
    const chartA = 1 - smooth(comenta - 12, comenta + 6, f);
    const t = lerp(0.3, 0.95, eout(scene.from - 6, frena + 30, f));
    if (chartA > 0) chargeChart(g, 600, 640, 430, 600, t, true, { flat80: 1, alpha: chartA });
    if (chartA > 0 && f > frena - 4) glow(g, 600 + 430 * KNEE, 640 + 600 * 0.2, 140, GREEN, 0.5 * chartA * Math.exp(-(f - frena) / 40));
    const rate = Math.max(0.06, 1 - smooth(cansa, frena + 10, f));
    cableStream(g, f, cx, cy + h / 2, w, rate);
    const youtube = smooth(comenta - 6, comenta + 4, f) * (1 - smooth(noche - 16, noche - 2, f));
    phone(g, cx, cy, w, {
      pct: 80, charging: true, big: 1, cable: 1, dark: true, hold: f > frena,
      clock: f > noche - 10 ? "23:58" : "21:30", screen: 1,
      extraFn: (gg) => {
        if (youtube <= 0) return;
        gg.save(); gg.globalAlpha = youtube;
        gg.fillStyle = "#0f0f0f"; gg.fillRect(sx, sy, sw, sh);
        // the Shorts comments panel, dark theme
        text(gg, "Comentarios", sx + 30, sy + sh * 0.16, sw * 0.065, "#fff", 700, "left");
        text(gg, "1,2 mil", sx + 30 + sw * 0.5, sy + sh * 0.16, sw * 0.05, "#aaa", 500, "left");
        gg.fillStyle = "#3f3f3f"; gg.fillRect(sx, sy + sh * 0.195, sw, 2);
        const others = [["@lucia_09", "al 100 siempre jajaja"], ["@pablo.mp4", "yo lo dejo toda la noche 💀"], ["@nerea", "al 85 y a correr"]];
        others.forEach(([u, c], i) => {
          const yy = sy + sh * (0.3 + i * 0.12);
          gg.fillStyle = ["#7a5cff", "#ff7a59", "#2bb673"][i]; gg.beginPath(); gg.arc(sx + 46, yy + 12, 24, 0, Math.PI * 2); gg.fill();
          text(gg, u, sx + 90, yy, sw * 0.05, "#aaa", 500, "left");
          text(gg, c, sx + 90, yy + sh * 0.04, sw * 0.06, "#fff", 500, "left");
        });
        // the field, typing
        const by = sy + sh * 0.7;
        gg.fillStyle = "#272727"; rr(gg, sx + 20, by, sw - 40, sh * 0.07, sh * 0.035); gg.fill();
        const n = Math.floor(COMMENT.length * eout(desen - 4, tu + 10, f));
        const typed = Array.from(COMMENT).slice(0, n).join("");
        text(gg, typed || "Añade un comentario...", sx + 50, by + sh * 0.035, sw * 0.058, typed ? "#fff" : "#aaa", 500, "left");
        if (f > tu + 10 && f < manda) { gg.fillStyle = "#fff"; gg.beginPath(); gg.arc(sx + sw - 60, by + sh * 0.035, 22, 0, Math.PI * 2); gg.fill(); }
        // posted: it sits at the top of the list
        const posted = smooth(tu + 14, tu + 24, f);
        if (posted > 0) {
          gg.globalAlpha = youtube * posted;
          gg.fillStyle = "#1f1f1f"; gg.fillRect(sx, sy + sh * 0.205, sw, sh * 0.075);
          text(gg, "@tú", sx + 30, sy + sh * 0.225, sw * 0.05, "#aaa", 600, "left");
          text(gg, COMMENT, sx + 30, sy + sh * 0.26, sw * 0.06, "#fff", 600, "left");
        }
        gg.restore();
      },
    });
    glow(g, cx, cy, 300, GREEN, 0.06);
    dust(g, f, true, 26);
    void quien; void c80; void clamp;
  };
  const av = 96;
  return (
    <>
      <Canvas f={f} draw={draw} />
      {sheet > 0.01 ? (
        <div style={{ position: "absolute", left: sx, top: sy + sh * (0.85 - 0.42 * sheet), width: sw, height: sh * 0.42, background: "#1f1f1f", borderRadius: "34px 34px 0 0", opacity: Math.min(1, sheet * 2), fontFamily: "Inter, Figtree, sans-serif", overflow: "hidden" }}>
          <div style={{ width: 70, height: 8, borderRadius: 4, background: "#555", margin: "16px auto" }} />
          <div style={{ color: "#fff", fontSize: 30, fontWeight: 700, textAlign: "center", marginBottom: 20 }}>Compartir</div>
          <div style={{ display: "flex", justifyContent: "space-around", padding: "0 14px" }}>
            {PEOPLE.map(([file, name], i) => {
              const picked = i === 1 && f > quien;
              return (
                <div key={file} style={{ textAlign: "center", color: "#fff", fontSize: 24 }}>
                  <Img src={staticFile(`carga-80/close-face-${file}.jpg`)} style={{ width: av, height: av, borderRadius: "50%", objectFit: "cover", display: "block", outline: picked ? "5px solid #34C759" : "none", outlineOffset: 3, transform: `scale(${picked ? 1.08 : 1})` }} />
                  <div style={{ marginTop: 10, fontWeight: picked ? 700 : 500 }}>{name}</div>
                </div>
              );
            })}
          </div>
          <div style={{ margin: "26px 24px 0", height: 66, borderRadius: 33, background: f > quien + 20 ? "#34C759" : "#3a3a3a", color: "#fff", fontSize: 28, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center" }}>
            {f > quien + 40 ? "Enviado ✓" : "Enviar"}
          </div>
        </div>
      ) : null}
    </>
  );
};
