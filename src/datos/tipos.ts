// Formato de datos del Atlas de Dinosaurios. Lo valida scripts/validar.mjs.

export type Era = "Paleozoica" | "Mesozoica" | "Cenozoica";

export type Periodo =
  | "Cámbrico" | "Ordovícico" | "Silúrico" | "Devónico" | "Carbonífero" | "Pérmico"
  | "Triásico" | "Jurásico" | "Cretácico temprano" | "Cretácico tardío"
  | "Paleógeno" | "Neógeno" | "Cuaternario";

/** fosil: foto del fósil o del montaje en museo. interpretacion: ilustración de cómo era (se rotula así). otra: esquema, detalle, comparación. */
export type TipoImagen = "fosil" | "interpretacion" | "otra";

export interface Imagen {
  tipo: TipoImagen;
  /** Nombre del archivo en Wikimedia Commons, sin «File:». */
  archivo: string;
  /** Licencia libre tal como la da Commons (CC BY 4.0, CC0, Public domain…). */
  licencia: string;
  /** Se llenan al descargar (subfase 0.3). */
  autor?: string;
  /** Enlace a la página del archivo en Commons. */
  url?: string;
  /** Ruta local, por ejemplo /img/dino/tyrannosaurus-1.webp. */
  ruta?: string;
  /** Pie de foto en español. */
  pie?: string;
}

export interface Fuente {
  titulo: string;
  /** Solo https. */
  url: string;
}

/** Registro corto: lo hay para todos y sale de los datos, sin texto inventado. */
export interface Registro {
  id: string;
  nombre: string;
  era: Era;
  periodo: Periodo;
  /** Edad en millones de años: de la más antigua a la más reciente. */
  desde: number;
  hasta: number;
  edad?: string;
  /** Códigos de país ISO 3166-1 alfa-2 donde se han hallado fósiles. */
  paises: string[];
  /** Quién lo describió y cuándo. */
  autor?: string;
  familia?: string;
  /** dinosaurio = entra por la lista de dinosaurios; mundo = parte de «Su mundo». */
  coleccion: "dinosaurio" | "mundo";
  /** De 1 a 3. Nunca cero. */
  imagenes: Imagen[];
}

/** Ficha completa: registro más texto propio con fuente. */
export interface Ficha extends Registro {
  grupo?: string;
  resumen: string;
  /** Lo que se sabe, con evidencia. */
  sabido: string[];
  /** Lo que se supone: color, sonidos, conducta… siempre rotulado como hipótesis. */
  supuesto?: string[];
  /** Rango con fuente, nunca una cifra única. */
  tamano?: { min: number; max: number; unidad: "m" | "kg"; fuente: Fuente };
  fuentes: Fuente[];
  /** Lo dudoso se marca aquí. */
  sinConfirmar?: string[];
}
