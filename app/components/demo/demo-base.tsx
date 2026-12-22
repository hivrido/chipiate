/**
 * Las piezas comunes de las animaciones explicativas: los celulares que
 * cuentan cómo funciona el servicio (DemoAgentes, DemoControl). El
 * movimiento vive en app-demo.css.
 *
 * El ciclo dura 21 s, 7 por escena. Cada escena lleva su número en `--e` y
 * cada pieza el segundo en que entra dentro de ella en `--t`; el retardo de
 * la animación sale de los dos. cliente.ts pausa el ciclo mientras la caja
 * (`data-app`) no se ve.
 */
import type { CSSProperties, ReactNode } from "react";

export type Vars = CSSProperties & Record<`--${string}`, string | number>;
export const v = (o: Record<string, string | number>) => o as Vars;

/** Entra en el segundo `t` de su escena y queda hasta que la escena se va. */
export function Entra({ t, as: Tag = "div", className = "", children }: { t: number; as?: "div" | "span"; className?: string; children?: ReactNode }) {
  return <Tag className={`hh-app-in ${className}`} style={v({ "--t": t })}>{children}</Tag>;
}

/** Valores que se reemplazan uno a otro: el último queda. */
export function Pasos({ valores, t, cada = 1.5, className = "" }: { valores: string[]; t: number; cada?: number; className?: string }) {
  return (
    <span className={`hh-app-pasos ${className}`}>
      {valores.map((val, i) => (
        <span
          key={val}
          className={i === valores.length - 1 ? "hh-app-in" : `hh-app-paso${cada > 2 ? " is-largo" : ""}`}
          style={v({ "--t": t + i * cada })}
        >
          {val}
        </span>
      ))}
    </span>
  );
}

/** Nodo externo unido a la pieza central. `envia`: el brazo crece hacia ella. */
export function Conector({ lado, y, t, label, valor, envia = false }: { lado: "izq" | "der"; y: number; t: number; label: string; valor: string; envia?: boolean }) {
  return (
    <div className={`hh-app-con is-${lado}${envia ? " is-envia" : ""}`} style={v({ "--y": y, "--t": t })}>
      <span className="hh-app-chip">{label}</span>
      <span className="hh-app-brazo" />
      {/* Fuera del brazo: su animación de escala lo volvería el contenedor */}
      <span className="hh-app-monto">{valor}</span>
    </div>
  );
}

/**
 * La caja: pestañas arriba, fuera del marco, y el marco con el lienzo que
 * escala (1em = 1 % del alto). `children` es la pieza central.
 */
export function DemoCaja({ href, escenas, className = "", children }: { href: string; escenas: string[]; className?: string; children: ReactNode }) {
  return (
    <div className={`hh-app-caja ${className}`} data-app>
      {/* Las pestañas van fuera del marco: arriba, sueltas, y no tapan la escena */}
      <ul className="hh-app-tabs" aria-hidden="true">
        {escenas.map((e, i) => <li key={e} style={v({ "--e": i })}>{e}</li>)}
      </ul>
      <a href={href} className="hh-cap-media hh-app" tabIndex={-1} aria-hidden="true">
        <div className="hh-app-lienzo">
          <span className="hh-app-aros"><i /><i /><i /></span>
          {children}
        </div>
      </a>
    </div>
  );
}
