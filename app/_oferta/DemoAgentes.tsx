/**
 * El celular de «Cómo funciona»: el mismo dibujo y el mismo ciclo que el de
 * GROW DIGITAL (src/home/demo-base.tsx y app-demo.css), con tres escenas
 * propias —el pedido por WhatsApp, la aprobación y el reporte— y conectores
 * que muestran por dónde pasa cada tarea. Los textos salen de oferta.ts.
 *
 * Es una ilustración: los números de tarea y los horarios son de muestra.
 */
import { BarraEstado, Conector, DemoCaja, Entra, Pasos, v } from "../components/demo/demo-base";
import { INTERNET, T, type Lang } from "../lib/oferta";

const chat = <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16v10H9l-5 4V6Z" /></svg>;
const enviar = <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12 20 4l-4 16-4-7-8-1Z" /></svg>;

function Cabecera({ titulo, online }: { titulo: string; online: string }) {
  return (
    <div className="hh-app-cab">
      <span className="hh-app-logo is-crm">{chat}</span>
      <b>{titulo}</b>
      <span className="hh-app-online">{online}</span>
    </div>
  );
}

export default function DemoAgentes({ lang, href }: { lang: Lang; href: string }) {
  const d = T[lang].demo;
  const c = d.cons;
  return (
    <DemoCaja href={href} escenas={[...d.escenas]}>
      <div className="hh-app-tel">
        <div className="hh-app-pant">
          {/* 1 · Pedido: el chat, la tarea que crea Chipiate y a quién se asigna */}
          <div className="hh-app-esc" style={v({ "--e": 0 })}>
            <Cabecera titulo="Chipiate" online={d.online} />
            <div className="hh-app-chat">
              <Entra t={0.6} className="hh-app-msj">{d.pedido}</Entra>
              <div className="hh-app-escribe" style={v({ "--t": 1.5 })}><i /><i /><i /></div>
              <Entra t={2.4} className="hh-app-msj is-bot">{d.respuesta}</Entra>
            </div>
            <div className="hh-app-card hh-app-lead">
              <div className="hh-app-par">
                <b>{d.tarea}</b>
                <Pasos className="hh-app-tag" valores={[...d.tareaEstados]} t={0.6} cada={3.6} />
              </div>
              <small>{d.tareaQue}</small>
              <Entra t={4.6} className="hh-app-cita">{d.asignada}</Entra>
            </div>
            <div className="hh-app-kpis">
              <div className="hh-app-card"><small>{d.tareasHoy}</small><Pasos valores={["4", "5"]} t={0.6} cada={3.6} /></div>
              <div className="hh-app-card"><small>{d.entrega}</small><b>{d.hoy}</b></div>
            </div>
            <div className="hh-app-input"><span>{d.escribir}</span><i>{enviar}</i></div>
          </div>

          {/* 2 · Aprobación: la pieza lista, la pregunta y tu OK */}
          <div className="hh-app-esc" style={v({ "--e": 1 })}>
            <Cabecera titulo="Chipiate" online={d.online} />
            <div className="hh-app-card ofx-d-pieza">
              <div className="hh-app-par"><small>{d.aprobacion}</small><Pasos className="hh-app-tag" valores={[...d.aprobEstados]} t={0.6} cada={3.8} /></div>
              <div className="ofx-d-vista" aria-hidden="true"><i /><span /><span /></div>
              <b className="ofx-d-nombre">{d.pieza}</b>
            </div>
            <Entra t={1.4} className="hh-app-msj is-bot ofx-d-preg">{d.pregunta}</Entra>
            <Entra t={2.6} className="ofx-d-botones">
              <span className="is-si">{d.aprobar}</span>
              <span>{d.cambios}</span>
            </Entra>
            <Entra t={4.6} className="hh-app-cita ofx-d-prog">{d.programado}</Entra>
          </div>

          {/* 3 · Reporte: lo hecho en la semana y lo que sigue */}
          <div className="hh-app-esc" style={v({ "--e": 2 })}>
            <Cabecera titulo={d.reporte} online={d.online} />
            <div className="hh-app-card ofx-d-semana">
              <small>{d.semana}</small>
              {d.hechos.map((h, i) => (
                <Entra key={h} t={0.6 + i * 0.9} className="hh-app-tx"><i /><span>{h}</span><b>✓</b></Entra>
              ))}
            </div>
            <Entra t={4.4} className="hh-app-card ofx-d-prox">
              <small>{d.proximo}</small>
              <span>{d.proximoQue}</span>
            </Entra>
            <Entra t={5.4} className="hh-app-cita ofx-d-enviado">{d.enviado}</Entra>
          </div>
          <BarraEstado red={INTERNET.barra[lang]} />
        </div>

        <div className="hh-app-cons" style={v({ "--e": 0 })}>
          <Conector lado="izq" y={14.6} t={0.3} label={c.vos} valor={c.pedidoV} envia />
          <Conector lado="der" y={38} t={2.2} label={c.crm} valor={c.tareaV} />
          <Conector lado="der" y={46} t={4.4} label={c.agentes} valor={c.agentesV} />
        </div>
        <div className="hh-app-cons" style={v({ "--e": 1 })}>
          <Conector lado="izq" y={20} t={0.4} label={c.equipo} valor={c.revision} envia />
          <Conector lado="der" y={52} t={3.2} label={c.vos} valor={c.ok} />
          <Conector lado="der" y={64} t={4.8} label={c.calendario} valor={c.sab} />
        </div>
        <div className="hh-app-cons" style={v({ "--e": 2 })}>
          <Conector lado="der" y={18} t={1.2} label="Instagram" valor={c.publicado} />
          <Conector lado="der" y={26} t={2.4} label="Facebook" valor={c.publicado} />
          <Conector lado="izq" y={74} t={5.4} label="WhatsApp" valor={c.reporteV} envia />
        </div>
      </div>
    </DemoCaja>
  );
}
