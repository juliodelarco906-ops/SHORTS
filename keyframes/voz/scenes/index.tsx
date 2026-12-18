// Scene id (caption.txt) -> component.
import type { SceneMap } from "../../../src/engine/Stage";
import { Aire, Bus, Close, Grabacion, Hook, Hueso, Truco, Verdad } from "./Voz";

export const scenes: SceneMap = { hook: Hook, verdad: Verdad, bus: Bus, aire: Aire, hueso: Hueso, grabacion: Grabacion, truco: Truco, close: Close };
