// Banco de preguntas: se arma con las fichas completas (que tienen imágenes). Nada se inventa: todo sale de los datos de cada ficha.
import { codigoDe, nombrePais } from "../paises";
import { CAPAS, capaDe, TARJETAS, type Tarjeta } from "../tarjetas";
import { CLASES, claseDe, type Clase } from "./clases";

export const RETOS = ["foto", "periodo", "grupo", "pais"] as const;
export type Reto = (typeof RETOS)[number];
export const NIVELES = [1, 2, 3, 4, 5] as const;
export type Nivel = (typeof NIVELES)[number];
export const INFO_RETOS: Record<Reto, { nombre: string; pregunta: string }> = {
  foto: { nombre: "Foto", pregunta: "¿Qué ser es?" },
  periodo: { nombre: "Periodo", pregunta: "¿De qué periodo son sus fósiles?" },
  grupo: { nombre: "Grupo", pregunta: "¿Qué tipo de animal (o planta) es?" },
  pais: { nombre: "País", pregunta: "¿En qué país se hallaron sus fósiles?" },
};
export const INFO_NIVELES: Record<Nivel, string> = { 1: "Fácil", 2: "Intermedio", 3: "Difícil", 4: "Experto", 5: "Pesadilla" };
export const PREGUNTAS_POR_RONDA = 10;

// Dificultad según lo conocido que es el ser. Criterio propio (a mano), no un dato científico.
const NIVEL_1 = new Set("tyrannosaurus triceratops velociraptor stegosaurus diplodocus brachiosaurus ankylosaurus spinosaurus allosaurus pteranodon mammuthus smilodon megatherium phacops archaeopteryx iguanodon parasaurolophus apatosaurus dimetrodon otodus titanoboa dunkleosteus anomalocaris mosasaurus plesiosaurus elasmosaurus quetzalcoatlus carnotaurus coelodonta glyptodon".split(" "));
const NIVEL_2 = new Set("pachycephalosaurus therizinosaurus oviraptor gallimimus deinonychus utahraptor baryonyx dilophosaurus compsognathus coelophysis plateosaurus giganotosaurus carcharodontosaurus argentavis dreadnoughtus patagotitan ichthyosaurus liopleurodon archelon deinosuchus basilosaurus paraceratherium aepyornis dinornis opabinia hallucigenia eurypterus tiktaalik arthropleura meganeura helicoprion lepidodendron hesperornis edmontosaurus centrosaurus styracosaurus protoceratops albertosaurus kentrosaurus microraptor sinosauropteryx livyatan phorusrhacos gastornis elasmotherium megaloceros doedicurus aenocyon mammut".split(" "));

export interface Elemento {
  t: Tarjeta;
  nivel: Nivel;
  clase: Clase | null;
  /** códigos de país con nombre conocido */
  paises: string[];
}

export const ELEMENTOS: Elemento[] = TARJETAS.filter((t) => t.ficha && (t.imagenes?.length ?? 0) > 0).map((t) => ({
  t,
  nivel: NIVEL_1.has(t.id) ? 1 : NIVEL_2.has(t.id) ? 2 : t.dino ? 3 : t.era !== "Paleozoica" && t.imagenes!.some((i) => i.tipo === "fosil") ? 4 : 5,
  clase: claseDe(t.grupo, t.dino),
  paises: t.paises.map((n) => codigoDe(n)).filter((c): c is string => !!c),
}));

export interface Pregunta {
  reto: Reto;
  id: string;
  nombre: string;
  /** imagen que se muestra (siempre se muestra, también en periodo, grupo y país) */
  imagen: { src: string; tipo: "fosil" | "interpretacion" | "otra" };
  opciones: string[];
  correcta: string;
  /** texto que explica la respuesta */
  explicacion: string;
}

const mezclar = <T,>(a: T[], azar: () => number): T[] => {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(azar() * (i + 1));
    [b[i], b[j]] = [b[j]!, b[i]!];
  }
  return b;
};

/** Elementos que pueden preguntarse en ese reto. */
const sirve = (e: Elemento, reto: Reto) => (reto === "grupo" ? e.clase !== null : reto === "pais" ? e.paises.length > 0 : true);

export function poolDe(reto: Reto, nivel: Nivel): Elemento[] {
  const todos = ELEMENTOS.filter((e) => sirve(e, reto));
  const exacto = todos.filter((e) => e.nivel === nivel);
  // Si hay pocos de ese nivel, se completa con los del nivel anterior (nunca con los más difíciles).
  const minimo = PREGUNTAS_POR_RONDA + 4;
  if (exacto.length >= minimo) return exacto;
  return [...exacto, ...todos.filter((e) => e.nivel < nivel).sort((a, b) => b.nivel - a.nivel)].slice(0, Math.max(minimo, exacto.length));
}

function imagenDe(e: Elemento, nivel: Nivel, azar: () => number) {
  const ims = e.t.imagenes!;
  // En los niveles bajos se prefiere la interpretación (se ve cómo era); en los altos, el fósil.
  const orden = nivel <= 2 ? ["interpretacion", "fosil", "otra"] : ["fosil", "otra", "interpretacion"];
  const im = orden.map((tp) => ims.find((i) => i.tipo === tp)).find(Boolean) ?? ims[Math.floor(azar() * ims.length)]!;
  return { src: im.src, tipo: im.tipo };
}

export function armarRonda(reto: Reto, nivel: Nivel, azar: () => number = Math.random): Pregunta[] {
  const pool = poolDe(reto, nivel);
  const elegidos = mezclar(pool, azar).slice(0, PREGUNTAS_POR_RONDA);
  return elegidos.map((e) => {
    const base = { reto, id: e.t.id, nombre: e.t.nombre, imagen: imagenDe(e, nivel, azar) };
    if (reto === "foto") {
      const mismos = ELEMENTOS.filter((x) => x.t.id !== e.t.id && x.clase === e.clase && x.t.nombre !== e.t.nombre);
      const otros = ELEMENTOS.filter((x) => x.t.id !== e.t.id);
      const fuente = nivel >= 3 && mismos.length >= 3 ? mismos : otros;
      const op = mezclar(fuente, azar).slice(0, 3).map((x) => x.t.nombre);
      return { ...base, opciones: mezclar([e.t.nombre, ...op], azar), correcta: e.t.nombre, explicacion: `Es ${e.t.nombre}.` };
    }
    if (reto === "periodo") {
      const real = capaDe(e.t.periodo);
      const i = CAPAS.findIndex((c) => c.nombre === real);
      const lejos = CAPAS.filter((_, k) => k !== i);
      const cerca = [...lejos].sort((a, b) => Math.abs(CAPAS.indexOf(a) - i) - Math.abs(CAPAS.indexOf(b) - i));
      const op = (nivel >= 4 ? cerca.slice(0, 5) : mezclar(lejos, azar)).slice(0, 3).map((c) => c.nombre);
      const sel = nivel >= 4 ? mezclar(op, azar) : op;
      return { ...base, opciones: mezclar([real, ...sel], azar), correcta: real, explicacion: `Sus fósiles son del ${e.t.periodo} (hace ${e.t.desde.toLocaleString("es")} a ${e.t.hasta ? e.t.hasta.toLocaleString("es") : "0"} millones de años, según la base de datos).` };
    }
    if (reto === "grupo") {
      const real = e.clase!;
      const op = mezclar(CLASES.filter((c) => c !== real), azar).slice(0, 3);
      return { ...base, opciones: mezclar([real, ...op], azar), correcta: real, explicacion: `${e.t.nombre}: ${e.t.grupo ?? real}.` };
    }
    const real = nombrePais(mezclar(e.paises, azar)[0]!);
    const propios = new Set(e.paises);
    const posibles = [...new Set(ELEMENTOS.flatMap((x) => x.paises))].filter((c) => !propios.has(c));
    const op = mezclar(posibles, azar).slice(0, 3).map(nombrePais);
    return { ...base, opciones: mezclar([real, ...op], azar), correcta: real, explicacion: `Sus fósiles se hallaron en: ${e.paises.map(nombrePais).join(", ")}.` };
  });
}
