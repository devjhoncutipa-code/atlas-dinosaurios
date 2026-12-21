// Progreso guardado solo en este navegador (localStorage). Si no hay almacenamiento, el juego sigue sin guardar.
import type { Nivel, Reto } from "./banco";

const CLAVE = "atlas-dinos:juegos";
export interface Progreso {
  mejor: Record<string, number>;
  jugadas: Record<string, number>;
}
const VACIO = (): Progreso => ({ mejor: {}, jugadas: {} });

export function leerProgreso(): Progreso {
  try {
    const j = JSON.parse(localStorage.getItem(CLAVE) ?? "null") as Progreso | null;
    if (j && typeof j.mejor === "object" && typeof j.jugadas === "object") return j;
  } catch {
    /* sin almacenamiento o datos dañados */
  }
  return VACIO();
}
export const llave = (r: Reto, n: Nivel) => `${r}-${n}`;
export function guardarResultado(r: Reto, n: Nivel, puntos: number): { record: boolean; anterior: number } {
  const p = leerProgreso(), k = llave(r, n), anterior = p.mejor[k] ?? -1;
  p.jugadas[k] = (p.jugadas[k] ?? 0) + 1;
  const record = puntos > anterior;
  if (record) p.mejor[k] = puntos;
  try {
    localStorage.setItem(CLAVE, JSON.stringify(p));
  } catch {
    /* sin espacio */
  }
  return { record, anterior };
}
export function reiniciarProgreso() {
  try {
    localStorage.removeItem(CLAVE);
  } catch {
    /* nada */
  }
}
