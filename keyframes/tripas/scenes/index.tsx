// Scene id (caption.txt) -> component.
import type { SceneMap } from "../../../src/engine/Stage";
import { Burbujas, Clase, Close, Hook, Limpieza, Ola, Truco, Vacio } from "./Tripas";

export const scenes: SceneMap = { hook: Hook, limpieza: Limpieza, clase: Clase, ola: Ola, burbujas: Burbujas, vacio: Vacio, truco: Truco, close: Close };
