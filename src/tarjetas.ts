// Todo lo que se muestra en la Excavación, con una sola forma: los 12 ejemplos de la portada y los fósiles extra.
import portada from "./datos/portada.json";
import extra from "./datos/excavacion.json";
import mundo from "./datos/mundo-ligero.json";
import { COLOR } from "./periodos";

export interface Tarjeta {
  id: string;
  nombre: string;
  periodo: string;
  era: string;
  desde: number;
  hasta: number;
  grupo?: string;
  dino: boolean;
  texto?: string;
  muestra: string;
  interpretacion?: boolean;
  autor?: string;
  paises: string[];
  fuente?: string;
  foto: { src: string; mini: string; autor?: string; licencia?: string; url?: string };
  /** Hasta 3 imágenes (fósil, interpretación, otra vista). Si falta, la ficha usa solo `foto`. */
  imagenes?: ImagenFicha[];
  /** Texto completo de la ficha (solo las que ya se escribieron). */
  ficha?: FichaTexto;
  /** true si una persona ya revisó que las imágenes son lo que dicen ser. */
  revisada?: boolean;
}

export interface FichaTexto {
  resumen: string;
  sabido: string[];
  supuesto?: string[];
  tamano?: { min: number; max: number; unidad: "m" | "kg"; medida?: string; fuente: { titulo: string; url: string } };
  fuentes: { titulo: string; url: string }[];
  sinConfirmar?: string[];
}

export interface ImagenFicha {
  tipo: "fosil" | "interpretacion" | "otra";
  src: string;
  autor?: string;
  licencia?: string;
  url?: string;
  pie?: string;
}

export const CAPAS = [
  { nombre: "Cuaternario", era: "Cenozoica", desde: 2.6, hasta: 0 },
  { nombre: "Neógeno", era: "Cenozoica", desde: 23, hasta: 2.6 },
  { nombre: "Paleógeno", era: "Cenozoica", desde: 66, hasta: 23 },
  { nombre: "Cretácico", era: "Mesozoica", desde: 145, hasta: 66 },
  { nombre: "Jurásico", era: "Mesozoica", desde: 201, hasta: 145 },
  { nombre: "Triásico", era: "Mesozoica", desde: 252, hasta: 201 },
  { nombre: "Pérmico", era: "Paleozoica", desde: 299, hasta: 252 },
  { nombre: "Carbonífero", era: "Paleozoica", desde: 359, hasta: 299 },
  { nombre: "Devónico", era: "Paleozoica", desde: 419, hasta: 359 },
  { nombre: "Silúrico", era: "Paleozoica", desde: 444, hasta: 419 },
  { nombre: "Ordovícico", era: "Paleozoica", desde: 485, hasta: 444 },
  { nombre: "Cámbrico", era: "Paleozoica", desde: 539, hasta: 485 },
].map((c) => ({ ...c, color: COLOR[c.nombre]! }));

/** Las capas son los 12 periodos de la tabla del tiempo; el Cretácico junta el temprano y el tardío. */
export const capaDe = (periodo: string) => (periodo.startsWith("Cretácico") ? "Cretácico" : periodo);

const paisEs = new Intl.DisplayNames(["es"], { type: "region" });
const idsMundo = new Set(mundo.map((m) => m.id));

/** Las fichas completas de «Su mundo» (datos/mundo.json) pasan a ser tarjetas de la Excavación. */
const COMPLETAS: Tarjeta[] = mundo.map((m) => {
  const ims = m.imagenes as unknown as (ImagenFicha & { ruta: string })[];
  return {
    id: m.id, nombre: m.nombre, periodo: m.periodo, era: m.era, desde: m.desde, hasta: m.hasta, grupo: m.grupo, dino: "dino" in m && m.dino === true,
    muestra: ims[0]!.tipo === "fosil" ? "Fósil" : ims[0]!.tipo === "interpretacion" ? "Interpretación artística" : "Otra vista", interpretacion: ims[0]!.tipo === "interpretacion", autor: m.autor, paises: m.paises.map((c) => paisEs.of(c) ?? c), fuente: m.fuente,
    foto: { src: ims[0]!.ruta, mini: ims[0]!.ruta.replace(".webp", "-s.webp"), autor: ims[0]!.autor, licencia: ims[0]!.licencia, url: ims[0]!.url },
    imagenes: ims.map((i) => ({ tipo: i.tipo, src: i.ruta, autor: i.autor, licencia: i.licencia, url: i.url, pie: i.pie })),
    // Versión ligera: el texto largo llega con cargarCompleto().
    ficha: { resumen: m.resumen, sabido: [], tamano: (m as { tamano?: unknown }).tamano as FichaTexto["tamano"], fuentes: [] },
    revisada: true,
  };
});

export const TARJETAS: Tarjeta[] = [
  ...portada.filter((p) => !idsMundo.has(p.id)).map((p): Tarjeta => ({
    id: p.id, nombre: p.nombre, periodo: p.periodo, era: p.era, desde: p.desde, hasta: p.hasta, grupo: p.grupo, dino: p.dino,
    texto: p.texto, muestra: p.muestra, revisada: true, autor: p.autor, paises: p.paises, fuente: p.fuente,
    foto: { src: `/img/${p.id}.webp`, mini: `/img/${p.id}-s.webp`, autor: p.foto.autor, licencia: p.foto.licencia, url: p.foto.url },
  })),
  ...COMPLETAS,
  ...(extra as Tarjeta[]).filter((t) => !idsMundo.has(t.id)).map((t) => ({ ...t, revisada: false })),
];

export const POR_ID = Object.fromEntries(TARJETAS.map((t) => [t.id, t]));
export const EN_CAPA = (capa: string) => TARJETAS.filter((t) => capaDe(t.periodo) === capa);

let completo: Promise<void> | undefined;
/** Baja el texto largo, las fuentes y todas las imágenes de las fichas (archivo aparte) y las pone en las tarjetas. Las pantallas que los usan esperan esto antes de abrirse. */
export const cargarCompleto = (): Promise<void> =>
  (completo ??= import("./datos/mundo.json").then(({ default: todo }) => {
    for (const m of todo) {
      const t = POR_ID[m.id];
      if (!t) continue;
      const ims = m.imagenes as unknown as (ImagenFicha & { ruta: string })[];
      t.imagenes = ims.map((i) => ({ tipo: i.tipo, src: i.ruta, autor: i.autor, licencia: i.licencia, url: i.url, pie: i.pie }));
      t.ficha = { resumen: m.resumen, sabido: m.sabido, supuesto: m.supuesto, tamano: m.tamano as FichaTexto["tamano"], fuentes: m.fuentes, sinConfirmar: m.sinConfirmar };
    }
  }));
