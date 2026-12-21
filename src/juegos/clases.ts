// Clasificación gruesa para el reto «Grupo». Es un criterio propio, basado en el texto del campo «grupo» de cada ficha.
export const CLASES = ["Dinosaurio", "Pterosaurio", "Ave", "Reptil marino", "Reptil", "Mamífero", "Pariente de los mamíferos", "Pez", "Anfibio o tetrápodo primitivo", "Artrópodo", "Invertebrado marino", "Planta"] as const;
export type Clase = (typeof CLASES)[number];

const REGLAS: [Clase, RegExp][] = [
  ["Pterosaurio", /pterosaurio/],
  ["Ave", /^ave\b|^moa\b/],
  ["Reptil marino", /ictiosaurio|plesiosaurio|pliosaurio|mosasaurio|notosaurio|placodonto|reptil marino|cocodrilomorfo marino|tortuga marina/],
  ["Pez", /\bpez\b|tiburón|cordado/],
  ["Anfibio o tetrápodo primitivo", /anfibio|tetrápodo/],
  ["Reptil", /cocodril|tortuga|serpiente|reptil|arcosaur|cuello larguísimo/],
  ["Planta", /planta|árbol|helecho|madera|licófita/],
  ["Artrópodo", /trilobite|artrópodo|euriptérido|radiodonto|insecto|milpiés|lobopodio/],
  ["Invertebrado marino", /amonite|cefalópodo|bivalvo|ostra|belemnite|rudista|crinoideo|gusano|animal blando/],
  ["Pariente de los mamíferos", /sinápsido|cinodonte|terápsido|dicinodonte|mamaliaforme|gorgonópsido/],
  ["Mamífero", /mamífero|proboscídeo|ballena|marsupial|felino|\boso\b|perezoso|armadillo|gliptodonte|ungulado|rinocer|ciervo|simio|canguro|roedor|jiráfido|cánido|primate|murciélago|cachalote|perisodáctilo|elefántido|entelodóntido|brontotérido|carnívoro «oso/],
];

export function claseDe(grupo: string | undefined, dino: boolean): Clase | null {
  if (dino || /^dinosaurio/i.test(grupo ?? "")) return "Dinosaurio";
  const g = (grupo ?? "").toLowerCase();
  for (const [c, r] of REGLAS) if (r.test(g)) return c;
  return null;
}
