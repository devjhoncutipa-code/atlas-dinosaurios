// Genera src/datos/dinosaurios.json (registro corto) desde auditoria/datos/finales.json.
// Uso: node scripts/registros.mjs
import fs from "node:fs";
const dir = new URL("../auditoria/datos/", import.meta.url);
const leer = (n) => JSON.parse(fs.readFileSync(new URL(n, dir), "utf8"));
const finales = leer("finales.json"), im = leer("imagenes.json"), r1 = leer("rescate.json");
const r2 = Object.fromEntries(Object.entries(leer("rescate2.json")).filter(([, v]) => v && v.via === "categoría"));
const slug = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
// PBDB usa «UK» en vez del ISO «GB» y códigos de océano (O2…) que no son países: se quitan.
const pais = (c) => (c === "UK" ? "GB" : c);
const LIBRE_DESCONOCIDA = "sin verificar"; // los rescates traen solo el archivo: la licencia se lee al descargar (0.3)

// conserva lo ya descargado (ruta, autor, enlace, pie) si la imagen no cambió
const previo = fs.existsSync(new URL("../src/datos/dinosaurios.json", import.meta.url)) ? Object.fromEntries(JSON.parse(fs.readFileSync(new URL("../src/datos/dinosaurios.json", import.meta.url), "utf8")).map((r) => [r.id, r])) : {};
// géneros sin ninguna imagen libre fiable (auditoria/datos/pendientes.json): no entran al atlas
const sinImagen = new Set(leer("pendientes.json"));
const salida = finales.filter((x) => !sinImagen.has(x.nombre)).map((x) => {
  const v = im[x.nombre], imagenes = [];
  for (const [archivo, licencia] of v.fosil.slice(0, 1)) imagenes.push({ tipo: "fosil", archivo, licencia });
  for (const [archivo, licencia] of v.arte.slice(0, 1)) imagenes.push({ tipo: "interpretacion", archivo, licencia });
  for (const [archivo, licencia] of v.otra.slice(0, 1)) if (imagenes.length < 3) imagenes.push({ tipo: "otra", archivo, licencia });
  if (!imagenes.length && r1[x.nombre]) imagenes.push({ tipo: "fosil", archivo: r1[x.nombre].archivo, licencia: LIBRE_DESCONOCIDA });
  if (!imagenes.length && r2[x.nombre]) for (const [archivo, licencia] of r2[x.nombre].archivos.slice(0, 1)) imagenes.push({ tipo: "otra", archivo, licencia });
  const antes = previo[slug(x.nombre)]?.imagenes ?? [];
  for (const im of imagenes) { const a = antes.find((y) => y.archivo === im.archivo); if (a) Object.assign(im, a); }
  return {
    id: slug(x.nombre), nombre: x.nombre, era: "Mesozoica", periodo: x.periodo,
    desde: x.desde, hasta: x.hasta, ...(x.edad ? { edad: x.edad } : {}), paises: [...new Set((x.paises ?? []).map(pais).filter((c) => /^[A-Z]{2}$/.test(c) && c !== "O2"))],
    ...(x.autor ? { autor: x.autor } : {}),
    ...(x.familia && x.familia !== "NO_FAMILY_SPECIFIED" ? { familia: x.familia } : {}),
    coleccion: "dinosaurio", imagenes,
  };
});
fs.writeFileSync(new URL("../src/datos/dinosaurios.json", import.meta.url), JSON.stringify(salida));
console.log("registros escritos:", salida.length);
