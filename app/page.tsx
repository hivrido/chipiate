import type { Viewport } from "next";
import PlayPortada, { playMetadata } from "./components/play/PlayPortada";

export const viewport: Viewport = { themeColor: "#0a0a0b" };
export const metadata = playMetadata;

export default function Page() {
  return <PlayPortada />;
}
