// Ajustes de la línea del tiempo (Excavación), guardados solo en este navegador.
import { crearAlmacen } from "./almacen";

export interface Ajustes {
  /** Orden de los fósiles dentro de cada capa. */
  orden: "azar" | "alfabetico" | "antiguo";
  /** Mostrar solo los seres con ficha completa. */
  soloFicha: boolean;
}
export const AJUSTES = crearAlmacen<Ajustes>("atlas-dinos:ajustes", { orden: "azar", soloFicha: false });
