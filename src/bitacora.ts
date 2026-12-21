// «Mi bitácora»: seres que la persona guardó. Solo en este navegador.
import { crearAlmacen } from "./almacen";

export interface Bitacora {
  /** id → fecha (ISO) en que se guardó */
  guardados: Record<string, string>;
}
export const BITACORA = crearAlmacen<Bitacora>("atlas-dinos:bitacora", { guardados: {} });
export const guardar = (id: string) => {
  const b = BITACORA.leer();
  if (!b.guardados[id]) BITACORA.poner({ guardados: { ...b.guardados, [id]: new Date().toISOString() } });
};
export const quitar = (id: string) => {
  const { [id]: _fuera, ...resto } = BITACORA.leer().guardados;
  BITACORA.poner({ guardados: resto });
};
