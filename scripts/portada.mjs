// Arma los 12 ejemplos de la portada: baja la foto elegida de Wikimedia Commons (con autor y licencia)
// y la junta con los datos de la Paleobiology Database. Necesita ImageMagick (`magick`).
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, unlinkSync, writeFileSync } from "node:fs";

const leer = (f) => JSON.parse(readFileSync(new URL(f, import.meta.url), "utf8"));
const candidatas = leer("./candidatas.json");
const pbdb = leer("./pbdb.json");
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
const UA = { "User-Agent": "AtlasDinosaurios/0.1" };

async function pedir(url) {
  for (let i = 1; i < 8; i++) {
    const r = await fetch(url, { headers: UA });
    if (r.ok) return r;
    await espera((Number(r.headers.get("retry-after")) || 15 * i) * 1000);
  }
  throw new Error("Sin respuesta: " + url);
}

// periodo, era, desde, hasta, nombre, foto elegida, qué se ve, grupo, ¿dinosaurio?, texto propio (por revisar)
const EJEMPLOS = [
  ["Cámbrico", "Paleozoica", 539, 485, "Anomalocaris", 0, "Fósil", "Artrópodo primitivo", false, "Uno de los grandes cazadores de los primeros mares, con dos apéndices delante de la boca para atrapar presas."],
  ["Ordovícico", "Paleozoica", 485, 444, "Phacops", 1, "Fósil", "Trilobite", false, "Trilobite de ojos compuestos muy visibles. Podía enrollarse para protegerse."],
  ["Silúrico", "Paleozoica", 444, 419, "Eurypterus", 2, "Fósil", "Escorpión marino", false, "Pariente lejano de arañas y escorpiones que nadaba con dos patas en forma de remo."],
  ["Devónico", "Paleozoica", 419, 359, "Walliserops", 2, "Fósil", "Trilobite", false, "Trilobite con una especie de tridente en la cabeza, cuya función todavía se discute."],
  ["Carbonífero", "Paleozoica", 359, 299, "Diplocaulus", 1, "Esqueleto", "Anfibio primitivo", false, "Animal de agua dulce con una cabeza ancha en forma de bumerán."],
  ["Pérmico", "Paleozoica", 299, 252, "Helicoprion", 1, "Fósil", "Pez cartilaginoso", false, "Se conoce sobre todo por su espiral de dientes, que iba en la mandíbula inferior."],
  ["Triásico", "Mesozoica", 252, 201, "Herrerasaurus", 2, "Esqueleto montado", "Dinosaurio carnívoro", true, "Uno de los dinosaurios más antiguos que se conocen. Caminaba sobre dos patas."],
  ["Jurásico", "Mesozoica", 201, 145, "Allosaurus", 0, "Réplica de museo", "Dinosaurio carnívoro", true, "Gran depredador con brazos fuertes de tres dedos y una pequeña cresta sobre cada ojo."],
  ["Cretácico", "Mesozoica", 145, 66, "Tyrannosaurus", 4, "Réplica de museo", "Dinosaurio carnívoro", true, "Entre los mayores carnívoros terrestres, con una mordida capaz de romper hueso."],
  ["Paleógeno", "Cenozoica", 66, 23, "Titanoboa", 3, "Vértebra fósil", "Serpiente gigante", false, "Serpiente enorme que se conoce por vértebras y otros restos hallados en una mina."],
  ["Neógeno", "Cenozoica", 23, 2.6, "Phorusrhacos", 4, "Cráneo", "Ave carnívora no voladora", false, "Ave corredora de gran cabeza y pico en gancho, de las llamadas «aves del terror»."],
  ["Cuaternario", "Cenozoica", 2.6, 0, "Mammuthus", 5, "Esqueleto montado", "Mamífero (mamut)", false, "Pariente de los elefantes con largos colmillos curvos. El más famoso es el mamut lanudo."],
];

const salida = [];
for (const [periodo, era, desde, hasta, nombre, k, muestra, grupo, dino, texto] of EJEMPLOS) {
  const c = candidatas[nombre][k];
  const id = nombre.toLowerCase();
  const grande = `public/img/${id}.webp`, chica = `public/img/${id}-s.webp`;
  if (!existsSync(grande)) {
    const p = new URLSearchParams({ action: "query", format: "json", titles: c.titulo, prop: "imageinfo", iiprop: "url", iiurlwidth: "1280" });
    const j = await (await pedir(`https://commons.wikimedia.org/w/api.php?${p}`)).json();
    const url = Object.values(j.query.pages)[0].imageinfo[0].thumburl;
    writeFileSync("original.tmp", Buffer.from(await (await pedir(url)).arrayBuffer()));
    execFileSync("magick", ["original.tmp", "-auto-orient", "-resize", "1200x1200>", "-strip", "-quality", "82", grande]);
    execFileSync("magick", [grande, "-resize", "480x480>", "-quality", "78", chica]);
    unlinkSync("original.tmp");
    await espera(1500);
  }
  const d = pbdb[nombre];
  salida.push({
    id, nombre, periodo, era, desde, hasta, grupo, dino, texto, muestra,
    autor: d.autor ?? "Whiteaves 1892",
    paises: d.paises,
    fuente: `https://paleobiodb.org/classic/basicTaxonInfo?taxon_no=${d.oid}`,
    foto: { autor: c.autor || "Sin autor indicado", licencia: c.licencia, url: c.pagina },
  });
  console.log("ok", nombre, c.licencia);
}
writeFileSync("src/datos/portada.json", JSON.stringify(salida, null, 1));
