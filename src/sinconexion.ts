// Guardar todas las fotos en el aparato para usar la app sin internet. Se puede iniciar con un botón o solo, al instalar la app.
import { useSyncExternalStore } from "react";

const CACHE = "atlas-dinos-imagenes";
export interface Estado {
  fase: "no-disponible" | "libre" | "descargando" | "listo" | "error";
  hechas: number;
  total: number;
  mb: number;
}
let estado: Estado = { fase: "libre", hechas: 0, total: 0, mb: 0 };
const oyentes = new Set<() => void>();
const poner = (e: Partial<Estado>) => {
  estado = { ...estado, ...e };
  oyentes.forEach((f) => f());
};
let cancelar = false;

export const useSinConexion = () => useSyncExternalStore((f) => (oyentes.add(f), () => oyentes.delete(f)), () => estado, () => estado);

export const soportado = () => "caches" in globalThis && "serviceWorker" in navigator && import.meta.env.PROD;

export function detener() {
  cancelar = true;
}

export async function descargarFotos() {
  if (!soportado() || estado.fase === "descargando") return;
  cancelar = false;
  try {
    const lista = (await (await fetch("/precache.json", { cache: "no-cache" })).json()) as { imagenes: string[]; bytesImagenes: number };
    const cache = await caches.open(CACHE);
    const faltan: string[] = [];
    for (const u of lista.imagenes) if (!(await cache.match(u))) faltan.push(u);
    poner({ fase: "descargando", hechas: lista.imagenes.length - faltan.length, total: lista.imagenes.length, mb: Math.round(lista.bytesImagenes / 1e6) });
    let i = 0;
    const trabajador = async () => {
      while (!cancelar && i < faltan.length) {
        const u = faltan[i++]!;
        try {
          const r = await fetch(u);
          if (r.ok) await cache.put(u, r);
        } catch {
          /* se reintenta la próxima vez que se pulse el botón */
        }
        poner({ hechas: estado.hechas + 1 });
      }
    };
    await Promise.all(Array.from({ length: 4 }, trabajador));
    const quedan = (await Promise.all(lista.imagenes.map((u) => cache.match(u)))).filter((x) => !x).length;
    poner({ fase: cancelar ? "libre" : quedan === 0 ? "listo" : "error", hechas: lista.imagenes.length - quedan });
  } catch {
    poner({ fase: "error" });
  }
}

/** Al instalar la app (y la primera vez que se abre ya instalada) se guardan las fotos solas, salvo con ahorro de datos. */
export function descargaAutomatica() {
  const conexion = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  if (!soportado() || conexion?.saveData) return;
  const abrir = () => void descargarFotos();
  addEventListener("appinstalled", abrir);
  try {
    if (matchMedia("(display-mode: standalone)").matches && !localStorage.getItem("atlas-dinos:fotos-auto")) {
      localStorage.setItem("atlas-dinos:fotos-auto", "1");
      abrir();
    }
  } catch {
    /* sin almacenamiento */
  }
}
