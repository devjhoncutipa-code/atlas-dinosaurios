// Arma src/datos/excavacion.json: los fósiles extra de la Excavación (con foto ya descargada) sacados de dinosaurios.json.
// Uso: node scripts/excavacion.mjs   (antes: node scripts/imagenes.mjs bajar <ids>)
import fs from "node:fs";
const leer = (f) => JSON.parse(fs.readFileSync(new URL(f, import.meta.url), "utf8"));
const registros = leer("../src/datos/dinosaurios.json");
const por = Object.fromEntries(registros.map((r) => [r.id, r]));
const ELEGIDOS = [
  "stegosaurus", "diplodocus", "brachiosaurus", "apatosaurus", "ceratosaurus", "compsognathus", "archaeopteryx", "camarasaurus",
  "deinonychus", "utahraptor", "spinosaurus", "psittacosaurus", "carcharodontosaurus", "baryonyx",
  "triceratops", "velociraptor", "ankylosaurus", "parasaurolophus", "pachycephalosaurus", "edmontosaurus",
];
// Triásico: ya está todo bajado; se toman los 8 con foto de fósil y más imágenes (sin repetir el ejemplo de la portada).
const triasico = registros
  .filter((r) => r.periodo === "Triásico" && r.id !== "herrerasaurus" && r.imagenes.some((i) => i.tipo === "fosil" && i.ruta))
  .sort((a, b) => b.imagenes.length - a.imagenes.length || a.id.localeCompare(b.id))
  .slice(0, 8).map((r) => r.id);
const nombres = new Intl.DisplayNames(["es"], { type: "region" });
// La clasificación foto / dibujo sale del nombre del archivo y puede fallar: hasta que se revise a mano se dice así.
const MUESTRA = "Imagen por revisar: puede ser foto, esquema o ilustración";
const ORDEN = ["fosil", "interpretacion", "otra"];
const salida = [];
for (const id of [...triasico, ...ELEGIDOS]) {
  const r = por[id];
  const im = r?.imagenes.find((i) => i.tipo === "fosil" && i.ruta) ?? r?.imagenes.find((i) => i.ruta);
  if (!r || !im) { console.log("sin imagen bajada:", id); continue; }
  salida.push({
    id: r.id, nombre: r.nombre, periodo: r.periodo, era: r.era, desde: r.desde, hasta: r.hasta, dino: true,
    muestra: MUESTRA, autor: r.autor ?? "Sin dato",
    paises: r.paises.map((c) => nombres.of(c) ?? c),
    imagenes: r.imagenes.filter((i) => i.ruta).sort((a, b) => ORDEN.indexOf(a.tipo) - ORDEN.indexOf(b.tipo)).map((i) => ({ tipo: i.tipo, src: i.ruta, mini: i.ruta.replace(".webp", "-s.webp"), autor: i.autor, licencia: i.licencia, url: i.url })),
    foto: { src: im.ruta, mini: im.ruta.replace(".webp", "-s.webp"), autor: im.autor, licencia: im.licencia, url: im.url },
  });
}
fs.writeFileSync(new URL("../src/datos/excavacion.json", import.meta.url), JSON.stringify(salida, null, 1));
console.log("fósiles extra:", salida.length);
