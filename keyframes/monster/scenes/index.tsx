// Scene id (caption.txt) -> component.
import type { SceneMap } from "../../../src/engine/Stage";
import { Adenosina, Bajon, Bloqueo, Close, Examen, Hook, Presta, Truco } from "./Monster";

export const scenes: SceneMap = { hook: Hook, presta: Presta, examen: Examen, adenosina: Adenosina, bloqueo: Bloqueo, bajon: Bajon, truco: Truco, close: Close };
