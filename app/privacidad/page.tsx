import type { Metadata } from "next";
import Link from "next/link";
import Legal, { type Seccion } from "../components/play/Legal";
import { PENDIENTE } from "../lib/etiquetas";
import { meta } from "../lib/meta";

/* Borrador. Describe lo que el sitio y el panel hacen de verdad: si se suma una
   herramienta que reciba datos de la gente, va acá antes de encenderla. */
export const generateMetadata = (): Promise<Metadata> => meta({ titulo: "Privacidad | Chipiate", texto: "Qué datos guarda Chipiate, para qué los usa y cómo verlos o borrarlos.", ruta: "/privacidad/" });

const SECCIONES: Seccion[] = [
  { id: "responsable", titulo: "Quién cuida tus datos", cuerpo: <><p>Hivrido, la empresa detrás de Chipiate.</p><ul><li><b>Razón social y domicilio:</b> {PENDIENTE}</li><li><b>Inscripción de la base de datos:</b> {PENDIENTE}</li></ul></> },
  { id: "que", titulo: "Qué guardamos", cuerpo: <><p>Solo lo que nos das y lo que hace falta para cumplirte:</p><ul><li><b>Si te anotás en «Avisame»:</b> tu nombre, tu email o WhatsApp, los títulos que elegiste y por dónde llegaste.</li><li><b>Si reservás:</b> además, el evento y los nombres de quienes te acompañan. En la puerta queda la hora de ingreso.</li><li><b>Si reservás un plan o un pase, o comprás:</b> qué elegiste, cuánto y cuándo. Los datos de tu tarjeta no pasan por Chipiate ni los guardamos.</li><li><b>Si votás o nos escribís:</b> tu voto o tu mensaje.</li><li><b>Tus permisos:</b> qué aceptaste, con qué texto y en qué fecha.</li></ul></> },
  { id: "para", titulo: "Para qué los usamos", cuerpo: <><p>Para avisarte de lo que pediste, gestionar tus entradas y tu plan, responderte y saber qué historias interesan más. No vendemos tus datos ni los usamos para publicidad de otras empresas.</p><p>Te escribimos novedades solo si lo aceptaste. Lo podés cambiar cuando quieras desde <Link href="/mi-espacio/">tu espacio</Link>.</p></> },
  { id: "medimos", titulo: "Cómo medimos", cuerpo: <><p>Contamos cuántas veces se ve una ficha o un tráiler y desde qué canal llega la gente. Son totales: no guardan quién fue.</p><p>Para no contar dos veces y frenar abusos usamos una huella que no permite saber tu dirección de internet. La borramos a los dos días.</p></> },
  { id: "navegador", titulo: "Qué queda en tu navegador", cuerpo: <><ul><li><b>Una cookie</b>, solo si entrás con tu enlace personal. Recuerda que sos vos durante 180 días o hasta que toques «Salir».</li><li><b>Tu lista, por dónde ibas en cada video y cómo llegaste.</b> Quedan en tu dispositivo. Los borrás limpiando los datos del sitio.</li></ul><p>No usamos cookies de publicidad ni de seguimiento.</p></> },
  { id: "terceros", titulo: "Quiénes más intervienen", cuerpo: <><ul><li><b>Vercel y Supabase</b> alojan el sitio y la base de datos, en servidores de Estados Unidos.</li><li><b>YouTube y Vimeo</b> muestran los tráilers. Al cargar un video reciben datos técnicos, como tu dirección de internet. Usamos sus versiones de privacidad mejorada.</li><li><b>El medio de pago</b> recibe los datos de tu compra cuando se habiliten los cobros.</li></ul><p>También podemos entregar datos si lo ordena un juez.</p></> },
  { id: "cuanto", titulo: "Cuánto tiempo", cuerpo: <p>Mientras sigas en Chipiate. Si pedís que los borremos, eliminamos tu nombre, tu contacto, tus títulos y tus votos. De las compras queda el registro sin tu nombre, por el tiempo que pide la ley.</p> },
  { id: "derechos", titulo: "Tus derechos", cuerpo: <><p>Podés ver, corregir y borrar tus datos sin costo. Desde <Link href="/mi-espacio/">tu espacio</Link> los descargás y los borrás en el momento. Si no tenés tu enlace, pedilo desde <Link href="/contacto/">Contacto</Link> eligiendo «Mis datos personales», y te respondemos dentro de los 10 días corridos.</p><p>La AGENCIA DE ACCESO A LA INFORMACIÓN PÚBLICA, en su carácter de Órgano de Control de la Ley N° 25.326, tiene la atribución de atender las denuncias y reclamos que interpongan quienes resulten afectados en sus derechos por incumplimiento de las normas vigentes en materia de protección de datos personales.</p></> },
  { id: "menores", titulo: "Menores de edad", cuerpo: <p>No pedimos datos a menores a sabiendas. Si participan en una obra, necesitamos la autorización de su responsable y no mostramos sus datos personales. Si creés que tenemos datos de un menor, escribinos y los borramos.</p> },
  { id: "seguridad", titulo: "Cómo los protegemos", cuerpo: <p>Viajan cifrados, cada persona del equipo ve solo lo que necesita para su tarea y queda registrado quién cambió qué. Si algo llegara a comprometer tus datos, te lo avisamos.</p> },
  { id: "cambios", titulo: "Cambios", cuerpo: <p>Si cambia algo de esta página, actualizamos la fecha de arriba. Si el cambio es importante, además te avisamos.</p> },
];
export default function Page() {
  return <Legal titulo="Privacidad" bajada="Qué guardamos, para qué y cómo lo borrás." secciones={SECCIONES} al="27 de diciembre de 2026" />;
}
