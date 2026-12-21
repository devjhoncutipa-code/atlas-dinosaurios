// Nombres de países en español y su código (para enlazar fichas con el globo).
import geo from "./datos/paises-geo.json";

const nombres = new Intl.DisplayNames(["es"], { type: "region" });
export const nombrePais = (iso: string) => {
  try {
    return nombres.of(iso) ?? iso;
  } catch {
    return iso;
  }
};
const CODIGOS = Object.keys(geo);
/** «Argentina» → «AR». Los nombres que no están en el globo devuelven undefined. */
const POR_NOMBRE = new Map(CODIGOS.map((c) => [nombrePais(c), c]));
export const codigoDe = (nombre: string) => POR_NOMBRE.get(nombre);
