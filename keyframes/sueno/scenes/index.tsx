// Scene id (caption.txt) -> component.
import type { SceneMap } from "../../../src/engine/Stage";
import { Close, Examen, Glandula, Hook, Hormona, Instituto, Movil, Pubertad } from "./Sueno";

export const scenes: SceneMap = { hook: Hook, hormona: Hormona, examen: Examen, glandula: Glandula, pubertad: Pubertad, movil: Movil, instituto: Instituto, close: Close };
