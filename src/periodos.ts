import datos from "./datos/portada.json";

export type Ejemplo = (typeof datos)[number];
export const EJEMPLOS: Ejemplo[] = datos;
export const ERAS = ["Paleozoica", "Mesozoica", "Cenozoica"] as const;

/** Colores oficiales de la tabla del tiempo geológico (Comisión Internacional de Estratigrafía). */
export const COLOR: Record<string, string> = {
  Cámbrico: "#7FA056", Ordovícico: "#009270", Silúrico: "#B3E1B6", Devónico: "#CB8C37",
  Carbonífero: "#67A599", Pérmico: "#F04028", Triásico: "#9B4BAA", Jurásico: "#34B2C9",
  Cretácico: "#7FC64E", Paleógeno: "#FD9A52", Neógeno: "#FFE619", Cuaternario: "#F9F97F",
};

const numero = (n: number) => n.toLocaleString("es");
export const rango = (e: Ejemplo) => `${numero(e.desde)} a ${e.hasta ? numero(e.hasta) : "hoy"}`;

/** «145 a 66», «2,6 a hoy». */
export const rangoMa = (x: { desde: number; hasta: number }) => `${numero(x.desde)} a ${x.hasta ? numero(x.hasta) : "hoy"}`;
