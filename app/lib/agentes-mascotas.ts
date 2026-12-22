import type { MascotShape } from "../components/ui/mascot-gloss";

/**
 * Los agentes con figura. Hoy uno solo: PUNY, el cerebro de la colmena (la
 * gota), que saluda en el inicio de «Armá tu colmena» (_oferta/PunyIntro.tsx).
 */

export type AgenteId = "puny";

export interface AgenteMascota {
  id: AgenteId;
  nombre: string;
  shape: MascotShape;
  /** Cuerpo, brillo y acento del material. */
  colors: [string, string, string];
}

export const AGENTES_MASCOTA: Record<AgenteId, AgenteMascota> = {
  puny: { id: "puny", nombre: "puny", shape: "drop", colors: ["#4C1D95", "#8B5CF6", "#E8C97A"] },
};
