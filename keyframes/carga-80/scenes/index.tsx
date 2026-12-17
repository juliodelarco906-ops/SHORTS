// Scene id (caption.txt) -> component. Beats: ../plan.md.
import type { SceneMap } from "../../../src/engine/Stage";
import { HookX1 } from "./HookX1";
import { PorqueVaso } from "./PorqueVaso";
import { CasaRecibidor } from "./CasaRecibidor";
import { MetroVagon } from "./MetroVagon";
import { TensionLlena } from "./TensionLlena";
import { ModoCurva } from "./ModoCurva";
import { NocheMesilla } from "./NocheMesilla";
import { AjustesLimite } from "./AjustesLimite";
import { CloseFrena } from "./CloseFrena";

export const scenes: SceneMap = {
  hook: HookX1,
  porque: PorqueVaso,
  casa: CasaRecibidor,
  metro: MetroVagon,
  tension: TensionLlena,
  modo: ModoCurva,
  noche: NocheMesilla,
  ajustes: AjustesLimite,
  close: CloseFrena,
};
