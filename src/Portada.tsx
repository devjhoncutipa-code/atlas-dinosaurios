// Portada: la Excavación (se baja por las capas del tiempo) y los juegos. La cabecera y el pie son de la misma familia que Atlas Reto y Universo.
import { useId, useState, type ReactNode } from "react";
import { Cabecera } from "./Cabecera";
import { Contenedor } from "./Contenedor";
import { AJUSTES } from "./ajustes";
import { Excavacion, Ficha, irACapa } from "./Excavacion";
import { Pie } from "./Pie";
import { capaDe, POR_ID, type Tarjeta } from "./tarjetas";

function AjustesLinea() {
  const a = AJUSTES.usar();
  return (
    <details className="mb-4 rounded-xl border bg-surface px-4 py-2">
      <summary className="flex min-h-12 cursor-pointer items-center font-medium outline-none focus-visible:ring-[3px] focus-visible:ring-oro/50">Ajustes de la línea del tiempo</summary>
      <div className="grid gap-3 pb-3 sm:grid-cols-2">
        <label className="grid gap-1 text-sm font-medium">
          Orden de los fósiles en cada capa
          <select value={a.orden} onChange={(e) => AJUSTES.poner({ ...a, orden: e.target.value as typeof a.orden })} className="min-h-12 w-full min-w-0 rounded-lg border bg-surface px-3 outline-none focus-visible:ring-[3px] focus-visible:ring-oro/50">
            <option value="azar">Al azar (cambia al rebobinar)</option>
            <option value="alfabetico">De la A a la Z</option>
            <option value="antiguo">Del más antiguo al más reciente</option>
          </select>
        </label>
        <label className="flex min-h-12 items-center gap-3 self-end text-sm font-medium">
          <input type="checkbox" checked={a.soloFicha} onChange={(e) => AJUSTES.poner({ ...a, soloFicha: e.target.checked })} className="size-5 accent-[var(--color-oro)]" />
          Mostrar solo seres con ficha completa
        </label>
      </div>
    </details>
  );
}

function Seccion({ id, titulo, detalle, children }: { id: string; titulo: string; detalle: ReactNode; children: ReactNode }) {
  const rotulo = useId();
  return (
    <section id={id} aria-labelledby={rotulo} className="scroll-mt-4 pt-10 ancho:pt-16">
      <Contenedor>
        <div className="mb-6 flex flex-wrap items-end justify-between gap-x-4 gap-y-1 border-b pb-3">
          <h2 id={rotulo} className="text-2xl font-bold ancho:text-3xl">
            {titulo}
          </h2>
          <div className="text-sm text-text-muted">{detalle}</div>
        </div>
        {children}
      </Contenedor>
    </section>
  );
}

export function Portada() {
  const [abierta, setAbierta] = useState<Tarjeta | null>(null);
  const [semilla, setSemilla] = useState(1);

  // Desde el buscador o el pie: ir a la capa del fósil y abrir su ficha.
  const ver = (id: string) => {
    const t = POR_ID[id];
    if (!t) return;
    irACapa(capaDe(t.periodo));
    setAbierta(t);
  };
  // Rebobinar: sube a hoy y cambia el orden de los fósiles de cada capa.
  const rebobinar = () => {
    setSemilla((n) => n + 1);
    document.getElementById("excavacion")?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };

  return (
    <div className="flex min-h-dvh flex-col">
      <Cabecera elegir={ver} actual="#excavacion" />
      <main className="flex-1 pb-14 ancho:pb-20">
        <section className="border-b bg-[radial-gradient(ellipse_at_30%_70%,color-mix(in_srgb,var(--color-oro)_14%,transparent),transparent_65%)] py-8 ancho:py-10 apaisado:py-3">
          <Contenedor>
            <p className="sobretitulo">Del presente al pasado · 12 periodos</p>
            <h1 className="mt-2 text-4xl font-bold text-balance ancho:text-5xl apaisado:text-2xl">Excavación</h1>
            <p className="mt-2 max-w-3xl text-text-muted apaisado:hidden">Baja por las capas del tiempo, de hoy hasta hace 539 millones de años. Desliza cada capa para ver sus fósiles y toca uno para leer sus datos.</p>
          </Contenedor>
        </section>

        <Seccion id="excavacion" titulo="Excavación" detalle="Del presente al pasado. Cada capa es un periodo.">
          <AjustesLinea />
          <Excavacion abrir={setAbierta} semilla={semilla} rebobinar={rebobinar} />
        </Seccion>

      </main>
      <Pie elegir={irACapa} />
      <Ficha t={abierta} cerrar={() => setAbierta(null)} />
    </div>
  );
}
