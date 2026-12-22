"use client";

import { useEffect } from "react";
import { instalarLumen } from "../immersive/lumen";

/** La luz de los botones al presionarlos (immersive/lumen.ts), en todas las rutas. */
export default function Lumen() {
  useEffect(() => instalarLumen(), []);
  return null;
}
