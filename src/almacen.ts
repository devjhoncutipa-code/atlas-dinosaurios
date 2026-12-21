// Pequeño almacén local (localStorage) con aviso a los componentes. Si el navegador no deja guardar, todo sigue funcionando sin guardar.
import { useSyncExternalStore } from "react";

const oyentes = new Set<() => void>();
const avisar = () => oyentes.forEach((f) => f());
addEventListener("storage", avisar);

export function crearAlmacen<T>(clave: string, inicial: T) {
  let cache: { texto: string | null; valor: T } | null = null;
  const leer = (): T => {
    let texto: string | null = null;
    try {
      texto = localStorage.getItem(clave);
    } catch { /* sin almacenamiento */ }
    if (cache && cache.texto === texto) return cache.valor;
    let valor = inicial;
    try {
      if (texto) valor = { ...(inicial as object), ...(JSON.parse(texto) as object) } as T;
    } catch { /* datos dañados: se ignoran */ }
    cache = { texto, valor };
    return valor;
  };
  const poner = (v: T) => {
    try {
      localStorage.setItem(clave, JSON.stringify(v));
    } catch { /* sin espacio */ }
    cache = null;
    avisar();
  };
  const usar = () => useSyncExternalStore((f) => (oyentes.add(f), () => oyentes.delete(f)), leer, () => inicial);
  return { leer, poner, usar };
}
