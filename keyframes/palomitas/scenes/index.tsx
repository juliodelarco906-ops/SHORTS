// Scene id (caption.txt) -> component. Beats: ../plan.md.
import type { SceneMap } from "../../../src/engine/Stage";
import { Adonde, Close, Cubo, Estreno, Fuera, Gastos, Hook, Reparto } from "./Palomitas";

export const scenes: SceneMap = { hook: Hook, adonde: Adonde, estreno: Estreno, reparto: Reparto, gastos: Gastos, cubo: Cubo, fuera: Fuera, close: Close };
