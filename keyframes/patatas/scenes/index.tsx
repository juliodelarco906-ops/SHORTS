// Scene id (caption.txt) -> component.
import type { SceneMap } from "../../../src/engine/Stage";
import { Bolsa, Camino, Close, Domicilio, Hook, Partes, Truco, Vapor } from "./Patatas";

export const scenes: SceneMap = { hook: Hook, camino: Camino, domicilio: Domicilio, partes: Partes, vapor: Vapor, bolsa: Bolsa, truco: Truco, close: Close };
