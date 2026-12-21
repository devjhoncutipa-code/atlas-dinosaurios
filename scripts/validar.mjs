// Validador de datos. Uso: node scripts/validar.mjs   (sale con error si algo obligatorio falla)
import fs from "node:fs";
const base = new URL("../", import.meta.url);
const PERIODOS = { Paleozoica: ["Cámbrico", "Ordovícico", "Silúrico", "Devónico", "Carbonífero", "Pérmico"], Mesozoica: ["Triásico", "Jurásico", "Cretácico temprano", "Cretácico tardío"], Cenozoica: ["Paleógeno", "Neógeno", "Cuaternario"] };
const TIPOS = ["fosil", "interpretacion", "otra"];
const GALERIAS = ["spinosaurus", "iguanodon"]; // fichas cuya historia de reconstrucciones justifica más de 3 imágenes
const LIBRES = /^(CC0|CC BY(-SA)? \d\.\d( [a-z]{2})?|Public domain)$/i;
const DUDOSAS = ["sin verificar", "No restrictions", "Attribution"]; // se aceptan solo hasta la 0.3, donde se leen de nuevo en Commons
const errores = [], avisos = [];
const err = (id, m) => errores.push(`${id}: ${m}`), avi = (id, m) => avisos.push(`${id}: ${m}`);
const https = (u) => typeof u === "string" && /^https:\/\/\S+$/.test(u);

const dir = new URL("src/datos/", base);
const ids = new Set();
let total = 0, completas = 0, sinDescargar = 0;
for (const nombre of fs.readdirSync(dir).filter((f) => f.endsWith(".json") && !["excavacion.json", "portada.json", "mundo-ligero.json"].includes(f))) {
  const lista = JSON.parse(fs.readFileSync(new URL(nombre, dir), "utf8"));
  if (!Array.isArray(lista) || !lista.every((x) => "imagenes" in x)) continue; // portada.json aún tiene otro formato
  for (const r of lista) {
    total++;
    const id = r.id ?? "(sin id)";
    if (!r.id || !/^[a-z0-9-]+$/.test(r.id)) err(id, "id vacío o con caracteres no válidos");
    else if (ids.has(r.id)) err(id, "id repetido");
    ids.add(r.id);
    if (!r.nombre) err(id, "falta el nombre");
    if (!PERIODOS[r.era]) err(id, `era no válida: ${r.era}`);
    else if (!PERIODOS[r.era].includes(r.periodo)) err(id, `el periodo ${r.periodo} no es de la era ${r.era}`);
    if (!(r.desde > r.hasta)) err(id, "desde debe ser mayor que hasta (millones de años)");
    if (!Array.isArray(r.paises) || r.paises.some((p) => !/^[A-Z]{2}$/.test(p))) err(id, "países: códigos ISO de 2 letras");
    if (!["dinosaurio", "mundo"].includes(r.coleccion)) err(id, "colección no válida");
    // imágenes: nunca cero, máximo 3, licencia libre
    if (!Array.isArray(r.imagenes) || r.imagenes.length < 1) err(id, "sin imágenes (regla: nunca cero)");
    else if (r.imagenes.length > (GALERIAS.includes(id) ? 12 : 3)) err(id, "demasiadas imágenes (máximo 3; las galerías llevan hasta 12)");
    for (const im of r.imagenes ?? []) {
      if (!TIPOS.includes(im.tipo)) err(id, `tipo de imagen no válido: ${im.tipo}`);
      if (!im.archivo) err(id, "imagen sin archivo");
      if (!im.licencia) err(id, `imagen sin licencia: ${im.archivo}`);
      else if (DUDOSAS.includes(im.licencia)) avi(id, `licencia por confirmar (${im.licencia}): ${im.archivo}`);
      else if (!LIBRES.test(im.licencia)) err(id, `licencia no libre o no reconocida (${im.licencia}): ${im.archivo}`);
      if (im.ruta) {
        if (!im.autor) err(id, `imagen descargada sin autor: ${im.archivo}`);
        if (!https(im.url)) err(id, `imagen descargada sin enlace https: ${im.archivo}`);
        if (!fs.existsSync(new URL("public" + im.ruta, base))) err(id, `no existe el archivo ${im.ruta}`);
        if (im.tipo === "interpretacion" && !im.pie?.toLowerCase().includes("interpretación")) err(id, "la ilustración debe rotularse «interpretación»");
      } else sinDescargar++;
    }
    // ficha completa: texto con fuente
    if ("resumen" in r) {
      completas++;
      if (!r.resumen || !Array.isArray(r.sabido) || r.sabido.length < 1) err(id, "ficha sin resumen o sin «lo que se sabe»");
      if (!Array.isArray(r.fuentes) || r.fuentes.length < 1 || r.fuentes.some((f) => !f.titulo || !https(f.url))) err(id, "ficha sin fuentes https");
      if (r.tamano) {
        const t = r.tamano;
        if (!(t.min <= t.max)) err(id, "el tamaño: min no puede ser mayor que max");
        if (!t.fuente || !https(t.fuente.url)) err(id, "el tamaño necesita fuente https");
      }
      const texto = JSON.stringify([r.resumen, r.sabido, r.supuesto]);
      if (/\bvivía en\b|\bhabitaba en\b/i.test(texto)) err(id, "usar «fósiles hallados en», no «vivía/habitaba en»");
    }
  }
}
console.log(`Registros: ${total} | fichas completas: ${completas} | imágenes aún sin descargar: ${sinDescargar}`);
const dud = {};
for (const a of avisos) { const k = a.replace(/^[^:]+: /, "").replace(/:.*/, ""); dud[k] = (dud[k] ?? 0) + 1; }
console.log("Avisos:", avisos.length, JSON.stringify(dud));
if (errores.length) { console.log(`\nERRORES (${errores.length}):`); errores.slice(0, 40).forEach((e) => console.log(" -", e)); process.exit(1); }
console.log("Sin errores.");
