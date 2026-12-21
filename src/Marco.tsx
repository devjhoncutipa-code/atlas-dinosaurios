// Cabecera, contenido y pie para las páginas sencillas (Explorar, Fuentes).
import type { ReactNode } from "react";
import { Cabecera } from "./Cabecera";
import { Contenedor } from "./Contenedor";
import { Pie } from "./Pie";

export function Marco({ actual, titulo, detalle, sobretitulo, centrado, children }: { actual: string; titulo: string; detalle?: ReactNode; sobretitulo?: string; centrado?: boolean; children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <Cabecera elegir={(id) => (location.hash = `#/ficha/${id}`)} actual={actual} />
      <main className="flex-1 pb-14 ancho:pb-20">
        <Contenedor className={`pt-8 ancho:pt-12 ${centrado ? "max-w-4xl" : ""}`}>
          <header className={`mb-6 border-b pb-4 ${centrado ? "text-center" : ""}`}>
            {sobretitulo && <p className="sobretitulo">{sobretitulo}</p>}
            <h1 className="text-4xl font-bold ancho:text-5xl">{titulo}</h1>
            {detalle && <p className={`mt-2 max-w-3xl text-text-muted ${centrado ? "mx-auto" : ""}`}>{detalle}</p>}
          </header>
          {children}
        </Contenedor>
      </main>
      <Pie elegir={(c) => (location.hash = `#capa-${c}`)} />
    </div>
  );
}
