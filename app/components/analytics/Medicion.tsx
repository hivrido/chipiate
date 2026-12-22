import GoogleTag from "./GoogleTag";
import WhatsAppConversion from "./WhatsAppConversion";
import ScrollDepth from "./ScrollDepth";

/* La medición de Chipiate, igual en todas las páginas: la etiqueta de Google,
   las conversiones de WhatsApp y la profundidad de scroll. Es de servidor:
   la etiqueta sale con el HTML y solo los dos oyentes viajan al navegador. */
export default function Medicion({ id }: { id: string }) {
  return (
    <>
      <GoogleTag id={id} ga4={process.env.NEXT_PUBLIC_GA4_ID} />
      <WhatsAppConversion />
      <ScrollDepth />
    </>
  );
}
