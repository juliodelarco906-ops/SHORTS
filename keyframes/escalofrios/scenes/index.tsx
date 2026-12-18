// Scene id (caption.txt) -> component.
import type { SceneMap } from "../../../src/engine/Stage";
import { Cancion, Close, Drop, Droga, Estudio, Hook, Predice, Sorpresa } from "./Escalofrios";

export const scenes: SceneMap = { hook: Hook, droga: Droga, cancion: Cancion, predice: Predice, drop: Drop, estudio: Estudio, sorpresa: Sorpresa, close: Close };
