// Scene id (caption.txt) -> component. Beats in Scroll.tsx.
import type { SceneMap } from "../../../src/engine/Stage";
import { Cama, Close, Hook, Limite, Paginas, Parar, Raskin, Tragaperras } from "./Scroll";

export const scenes: SceneMap = { hook: Hook, parar: Parar, cama: Cama, paginas: Paginas, raskin: Raskin, tragaperras: Tragaperras, limite: Limite, close: Close };
