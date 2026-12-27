"use client";

/** Las piezas de los formularios del sitio: campo, permiso, trampa para programas y botón que espera. */

import { useId } from "react";

export function Campo({ rotulo, ayuda, area, opciones, ...input }: { rotulo: string; ayuda?: string; area?: boolean; opciones?: React.ReactNode } & React.InputHTMLAttributes<HTMLInputElement>) {
  const id = useId(), comun = { id, className: "fo-input", "aria-describedby": ayuda ? `${id}-a` : undefined };
  return (
    <div className="fo-campo">
      <label htmlFor={id}>{rotulo}</label>
      {opciones ? <select {...comun} {...(input as React.SelectHTMLAttributes<HTMLSelectElement>)}>{opciones}</select> : area ? <textarea rows={4} {...comun} {...(input as React.TextareaHTMLAttributes<HTMLTextAreaElement>)} /> : <input {...comun} {...input} />}
      {ayuda && <p id={`${id}-a`} className="fo-ayuda">{ayuda}</p>}
    </div>
  );
}
/** Nombre y contacto: lo único que se pide para todo. */
export function Persona({ nombre, contacto }: { nombre?: string; contacto?: string }) {
  return (
    <>
      <Campo rotulo="Nombre" name="nombre" autoComplete="name" required minLength={2} maxLength={120} defaultValue={nombre} />
      <Campo rotulo="Email o WhatsApp" name="contacto" autoComplete="email" required minLength={6} maxLength={160} defaultValue={contacto} placeholder="vos@mail.com o 11 5555 5555" />
    </>
  );
}
export function Tilde({ name, children, ...input }: { name: string; children: React.ReactNode } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="fo-tilde">
      <input type="checkbox" name={name} value="true" {...input} />
      <span aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.4"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg></span>
      <span>{children}</span>
    </label>
  );
}
/** Dos o tres opciones a la vista. El fondo del elegido se desliza de una a otra. */
export function Segmentos<T extends string>({ nombre, rotulo, valor, alCambiar, opciones }: { nombre: string; rotulo: string; valor: T; alCambiar: (v: T) => void; opciones: [T, React.ReactNode][] }) {
  return (
    <fieldset className="fo-seg">
      <legend className="hp-sr">{rotulo}</legend>
      {opciones.map(([v, t]) => <label key={v}><input type="radio" name={nombre} value={v} checked={valor === v} onChange={() => alCambiar(v)} /><span>{t}</span></label>)}
    </fieldset>
  );
}
/** Nadie la ve ni la alcanza con el teclado. Quien la llena es un programa. */
export const Trampa = () => <div className="fo-trampa" aria-hidden="true"><label>No completar<input name="web" tabIndex={-1} autoComplete="off" /></label></div>;
export const Falla = ({ children }: { children: string }) => (children ? <p className="fo-falla" role="alert">{children}</p> : null);
export function Mandar({ va, children, clase = "is-primary" }: { va: boolean; children: React.ReactNode; clase?: string }) {
  return <button type="submit" className={`hp-btn ${clase} fo-mandar`} aria-busy={va} disabled={va}>{va ? <><span className="fo-gira" aria-hidden="true" />Un segundo…</> : children}</button>;
}
/** El círculo con la tilde que se dibuja cuando algo salió bien. */
export const Bien = () => <svg className="fo-bien" viewBox="0 0 48 48" fill="none" aria-hidden="true"><circle cx="24" cy="24" r="21" pathLength={1} /><path d="M15 24.5l6.5 6.5L33.5 18" pathLength={1} /></svg>;
/** Va como `ref` de lo que reemplaza a un formulario enviado: es más corto que él y, si no, la respuesta queda arriba de la pantalla. */
export const aLaVista = (n: HTMLElement | null) => {
  const c = n?.getBoundingClientRect();
  if (c && (c.top < 100 || c.bottom > innerHeight - 80)) n!.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
};
/** Los datos de un formulario, sin los campos vacíos. */
export const deForm = (f: HTMLFormElement) => Object.fromEntries([...new FormData(f)].filter(([, v]) => v !== ""));
