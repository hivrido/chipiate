/**
 * El celular de «Vos dirigís, ellos ejecutan»: el mismo dibujo y ciclo que
 * el de «Resolvé con tu WhatsApp» (DemoAgentes.tsx), con tres escenas que
 * cuentan el control —la revisión humana, tu OK y el registro en Chipiate con
 * la publicación por el canal oficial—. Los textos salen de oferta.ts.
 *
 * Es una ilustración: horarios y montos son de muestra.
 */
import { BarraEstado, Conector, DemoCaja, Entra, Pasos, v } from "../components/demo/demo-base";
import { INTERNET, T, type Lang } from "../lib/oferta";

const escudo = <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 5 6v5c0 4.4 3 8.3 7 9.5 4-1.2 7-5.1 7-9.5V6l-7-3Zm-3 9 2.2 2.2L15.5 10" /></svg>;
const chat = <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16v10H9l-5 4V6Z" /></svg>;
const lista = <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01" /></svg>;
const enviar = <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12 20 4l-4 16-4-7-8-1Z" /></svg>;
const candado = <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 11h12v9H6v-9Zm2.5 0V8a3.5 3.5 0 0 1 7 0v3" /></svg>;

function Cabecera({ icono, titulo, estado, clase = "" }: { icono: React.ReactNode; titulo: string; estado: string; clase?: string }) {
  return (
    <div className="hh-app-cab">
      <span className={`hh-app-logo ${clase}`}>{icono}</span>
      <b>{titulo}</b>
      <span className="hh-app-online">{estado}</span>
    </div>
  );
}

export default function DemoControl({ lang, href }: { lang: Lang; href: string }) {
  const d = T[lang].control;
  const c = d.cons;
  return (
    <DemoCaja href={href} escenas={[...d.escenas]}>
      <div className="hh-app-tel">
        <div className="hh-app-pant">
          {/* 1 · Revisión: una persona del equipo repasa la pieza antes de pedirte el OK */}
          <div className="hh-app-esc" style={v({ "--e": 0 })}>
            <Cabecera icono={escudo} titulo={d.revisionTitulo} estado={d.revisor} />
            <div className="hh-app-card ofx-c-pieza">
              <span className="ofx-c-mini" aria-hidden="true"><i /></span>
              <div><small>{d.pieza}</small><b className="ofx-d-nombre">{d.piezaNombre}</b></div>
            </div>
            <div className="hh-app-card ofx-c-checks">
              {d.checks.map((x, i) => (
                <Entra key={x} t={0.8 + i * 0.9} className="hh-app-tx"><i /><span>{x}</span><b>✓</b></Entra>
              ))}
            </div>
            <Entra t={4.8} className="hh-app-cita ofx-c-lista">{d.lista}</Entra>
          </div>

          {/* 2 · Tu OK: la pregunta por WhatsApp y la campaña que espera */}
          <div className="hh-app-esc" style={v({ "--e": 1 })}>
            <Cabecera icono={chat} titulo="Chipiate" estado={d.online} clase="is-crm" />
            <div className="hh-app-chat">
              <Entra t={0.5} className="hh-app-msj">{d.pregunta}</Entra>
              <div className="hh-app-escribe ofx-c-escribe" style={v({ "--t": 1.6 })}><i /><i /><i /></div>
              <Entra t={2.4} className="hh-app-msj is-bot">{d.respuesta}</Entra>
            </div>
            <div className="hh-app-card hh-app-lead">
              <div className="hh-app-par">
                <b>{d.campana}</b>
                <Pasos className="hh-app-tag" valores={[...d.estados]} t={0.6} cada={2.6} />
              </div>
              <small>{d.campanaDatos}</small>
              <Entra t={3.6} className="hh-app-cita">{d.aprobado}</Entra>
            </div>
            <div className="hh-app-input"><span>{d.escribir}</span><i>{enviar}</i></div>
          </div>

          {/* 3 · Registro: el historial en Chipiate, el canal oficial y tus datos */}
          <div className="hh-app-esc" style={v({ "--e": 2 })}>
            <Cabecera icono={lista} titulo={d.registroTitulo} estado={d.registroSub} />
            <div className="hh-app-card ofx-c-historial">
              <small>{d.historial}</small>
              {d.eventos.map(([hora, que, quien], i) => (
                <Entra key={hora} t={0.6 + i * 1.1} className="ofx-c-evento">
                  <span>{hora}</span><b>{que}</b><em>{quien}</em>
                </Entra>
              ))}
            </div>
            <Entra t={4} className="hh-app-cita ofx-c-oficial">{d.oficial}</Entra>
            <Entra t={5} className="hh-app-card ofx-c-seguro">
              <span className="ofx-c-candado">{candado}</span>
              <span className="ofx-c-seguro-tx">{d.datos}</span>
            </Entra>
          </div>
          <BarraEstado red={INTERNET.barra[lang]} />
        </div>

        <div className="hh-app-cons" style={v({ "--e": 0 })}>
          <Conector lado="izq" y={20} t={0.3} label={c.equipo} valor={c.revisa} envia />
          <Conector lado="der" y={48} t={3.4} label={c.checklist} valor={c.cuatro} />
        </div>
        <div className="hh-app-cons" style={v({ "--e": 1 })}>
          <Conector lado="der" y={40} t={0.8} label={c.meta} valor={c.espera} />
          <Conector lado="izq" y={26} t={2.6} label={c.vos} valor={c.ok} envia />
        </div>
        <div className="hh-app-cons" style={v({ "--e": 2 })}>
          <Conector lado="izq" y={24} t={0.6} label={c.crm} valor={c.guarda} envia />
          <Conector lado="der" y={52} t={4.2} label={c.api} valor={c.publica} />
          <Conector lado="der" y={66} t={5.2} label={c.datos} valor={c.protegidos} />
        </div>
      </div>
    </DemoCaja>
  );
}
