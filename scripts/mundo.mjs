// «Su mundo»: fichas completas de seres que no son dinosaurios (por periodo). Se hace en pasos que se pueden repetir:
//   node scripts/mundo.mjs candidatos <id,id,...>   -> busca imágenes libres en Commons y arma hojas de contacto para elegir a ojo
//   node scripts/mundo.mjs armar                    -> lee datos-fuente/mundo-seleccion.json, baja las imágenes y escribe src/datos/mundo.json
// Necesita ImageMagick (`magick`). Respeta los límites de Wikimedia (pausas y reintentos).
import { execFileSync } from "node:child_process";
import fs from "node:fs";

const RAIZ = new URL("../", import.meta.url);
const f = (r) => new URL(r, RAIZ);
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
const UA = { "User-Agent": "AtlasDinosaurios/0.1 (proyecto educativo)" };
const API = "https://commons.wikimedia.org/w/api.php";
const LIBRE = /^(cc0|cc[ -]by([ -]sa)?\b|public domain|pd\b)/i;
const NO_SIRVE = /\bmaps?\b|\.svg$|size (comparison|chart)|scale|cladogram|phylogen|stamp|logo|\bsign\b|footprint|trackway|coin|diagram|distribution|timeline|collage|poster|toy|lego/i;
const ARTE = /restoration|reconstruction|\blife\b|illustration|paleoart|drawing|digital|render|statue|sculpture|animatronic|silhouette|painting|mural|model|\bart\b/i;
const FOSIL = /fossil|specimen|skull|skeleton|holotype|\bbones?\b|tooth|teeth|museum|museo|mount|cast\b|burgess|trilobite|ammonite|petrified|impression|cranium|\brom\b|usnm/i;
const leer = (u) => JSON.parse(fs.readFileSync(u, "utf8"));

async function api(params) {
  const q = new URLSearchParams({ format: "json", maxlag: "5", ...params });
  for (let i = 1; i <= 6; i++) {
    try {
      const r = await fetch(`${API}?${q}`, { headers: UA, signal: AbortSignal.timeout(40000) });
      const t = await r.text();
      const j = JSON.parse(t);
      if (!j.error) return j;
    } catch { /* límite o corte: se espera y se repite */ }
    await espera(15000 * i);
  }
  throw new Error("Sin respuesta de Commons");
}
const INFO = { prop: "imageinfo", iiprop: "size|mime|url|extmetadata", iiurlwidth: "300", iiextmetadatafilter: "LicenseShortName|Categories|Artist" };
const archivos = (j) => Object.values(j.query?.pages ?? {}).filter((p) => p.imageinfo);
const deCategoria = async (cat, n = 150) => archivos(await api({ action: "query", generator: "categorymembers", gcmtitle: `Category:${cat}`, gcmtype: "file", gcmlimit: String(n), ...INFO }));
async function subcats(cat) {
  const j = await api({ action: "query", list: "categorymembers", cmtitle: `Category:${cat}`, cmtype: "subcat", cmlimit: "80" });
  return (j.query?.categorymembers ?? []).map((c) => c.title.replace("Category:", ""));
}
const MALAS = /footprint|track|egg|coprolite|popular culture|stamps?|toys?|models?|sculptures?|statues?|murals?|diagrams?|maps?|distribution|in art|collage|logo|museum|exhibit/i;

if (process.argv[2] === "candidatos") {
  // Cada elemento es «id» o «id=Categoría de Commons» (para homónimos, p. ej. saturnalia=Saturnalia tupiniquim).
  const pares = process.argv[3].split(",").map((x) => x.split("="));
  const ids = pares.map(([id]) => id);
  const CAT = Object.fromEntries(pares.filter((p) => p[1]));
  const base = new URL("datos-fuente/mundo/", RAIZ);
  fs.mkdirSync(base, { recursive: true });
  for (const id of ids) {
    const genero = CAT[id] ?? id.charAt(0).toUpperCase() + id.slice(1);
    const vistos = new Map();
    const raiz = [genero], hechas = new Set();
    // Hasta 2 niveles de subcategorías cuyo nombre empieza por el género.
    for (let nivel = 0; nivel < 3 && raiz.length; nivel++) {
      const actual = raiz.splice(0);
      for (const c of actual) {
        if (hechas.has(c)) continue;
        hechas.add(c);
        for (const p of await deCategoria(c, 150)) vistos.set(p.title, p);
        await espera(600);
        if (nivel < 2) raiz.push(...(await subcats(c)).filter((s) => s.startsWith(genero) && !MALAS.test(s)).slice(0, 10));
        await espera(600);
      }
    }
    const cands = [];
    for (const p of vistos.values()) {
      const ii = p.imageinfo[0], m = ii.extmetadata ?? {};
      const lic = m.LicenseShortName?.value ?? "";
      const texto = `${p.title} | ${m.Categories?.value ?? ""}`;
      if (!/^image\/(jpeg|png)/.test(ii.mime) || !LIBRE.test(lic) || NO_SIRVE.test(p.title) || ii.width < 700) continue;
      const tipo = ARTE.test(p.title) ? "interpretacion" : FOSIL.test(texto) ? "fosil" : ARTE.test(texto) ? "interpretacion" : "otra";
      cands.push({ archivo: p.title.replace(/^File:/, ""), tipo, ancho: ii.width, alto: ii.height, licencia: lic, miniatura: ii.thumburl });
    }
    // Hasta 8 de fósil, 5 de ilustración y 3 de otra, las de mayor tamaño.
    const tomar = (t, n) => cands.filter((c) => c.tipo === t).sort((a, b) => b.ancho - a.ancho).slice(0, n);
    const lista = [...tomar("fosil", 8), ...tomar("interpretacion", 5), ...tomar("otra", 3)];
    fs.writeFileSync(new URL(`${id}.json`, base), JSON.stringify(lista, null, 1));
    const carpeta = new URL(`${id}-m/`, base);
    fs.mkdirSync(carpeta, { recursive: true });
    for (const [i, c] of lista.entries()) {
      const destino = new URL(`${String(i).padStart(2, "0")}.jpg`, carpeta);
      if (fs.existsSync(destino)) continue;
      for (let k = 1; k <= 4; k++) {
        const r = await fetch(c.miniatura, { headers: UA, signal: AbortSignal.timeout(40000) }).catch(() => null);
        if (r?.ok) { fs.writeFileSync(destino, Buffer.from(await r.arrayBuffer())); break; }
        await espera(8000 * k);
      }
      await espera(400);
    }
    const rotulos = lista.map((c, i) => `${i}-${c.tipo[0]}-${c.ancho}`);
    const archivosJpg = lista.map((_, i) => new URL(`${String(i).padStart(2, "0")}.jpg`, carpeta).pathname.replace(/^\/(\w):/, "$1:"));
    const existen = archivosJpg.map((a, i) => [a, rotulos[i]]).filter(([a]) => fs.existsSync(a));
    if (existen.length) {
      const args = existen.flatMap(([a, r]) => ["-label", r, a]);
      execFileSync("magick", ["montage", ...args, "-tile", "5x", "-geometry", "260x200+4+4", "-background", "#111", "-fill", "white", "-pointsize", "16", decodeURIComponent(new URL(`${id}-hoja.jpg`, base).pathname.replace(/^\/(\w):/, "$1:"))]);
    }
    console.log(id, "candidatas:", lista.length, `(fósil ${tomar("fosil", 99).length}, ilustración ${tomar("interpretacion", 99).length}, otra ${tomar("otra", 99).length})`);
  }
}

if (process.argv[2] === "armar") {
  const sel = leer(f("datos-fuente/mundo-seleccion.json"));
  const TAM = fs.existsSync(f("datos-fuente/tamanos.json")) ? leer(f("datos-fuente/tamanos.json")) : {};
  const tamanoDe = (s) => {
    const t = TAM[s.id];
    if (!t) return s.tamano;
    return { min: t[0], max: t[1], unidad: t[2], medida: t[3], fuente: { titulo: `Wikipedia: ${s.wikiTitulo ?? s.nombre}`, url: `https://en.wikipedia.org/wiki/${s.wiki}` } };
  };
  const sinConf = (s) => {
    if (!s.sinConfirmar) return s.sinConfirmar;
    const l = TAM[s.id] ? s.sinConfirmar.filter((x) => !/^No se anotó una medida/i.test(x)) : s.sinConfirmar;
    return l.length ? l : undefined;
  };
  const limpiar = (h = "") => h.replace(/<[^>]*>/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/\s+/g, " ").trim();
  // Quita avisos de subida y partes repetidas del autor que trae Commons.
  const limpioAutor = (a0) => { const a = a0.replace(/\s*\(\s*https?:[^)]*\)/g, "").replace(/https?:\/\/\S+/g, "").replace(/\s*;\s*$/, "").trim(); return limpioAutor2(a); };
  const limpioAutor2 = (a0) => { const a = a0.replace(/\(?\s*[\w.+-]+@[\w-]+\.[\w.]+(,\s*[\w.-]+\.[a-z]{2,})?\s*\)?/gi, "").replace(/\(\s*,?\s*\)/g, "").replace(/\.\.(?!\.)/g, ".").replace(/\s+,/g, ",").replace(/\s{2,}/g, " ").replace(/^[\s,;]+|[\s,;]+$/g, "").replace(/^([^(]*)\)\s*$/, "$1").replace(/[\s,;]+$/g, "").trim(); return limpioAutor3(a); };
  const limpioAutor3 = (a) => /^This image is uploaded/.test(a) ? "Amgueddfa Cymru – Museum Wales" : [...new Set(a.replace(/\s+This file was uploaded by.*$/i, "").split(/;\s*/))].join("; ").trim();
  const rutaOs = (u) => decodeURIComponent(u.pathname).replace(/^\/(\w):/, "$1:");
  const era = (p) => ({ Cámbrico: "Paleozoica", Ordovícico: "Paleozoica", Silúrico: "Paleozoica", Devónico: "Paleozoica", Carbonífero: "Paleozoica", Pérmico: "Paleozoica", Triásico: "Mesozoica", Jurásico: "Mesozoica", Paleógeno: "Cenozoica", Neógeno: "Cenozoica", Cuaternario: "Cenozoica" })[p] ?? "Mesozoica";
  fs.mkdirSync(f("public/img/m/"), { recursive: true });
  const salidaUrl = f("src/datos/mundo.json");
  const previo = fs.existsSync(salidaUrl) ? Object.fromEntries(leer(salidaUrl).map((x) => [x.id, x])) : {};
  const salida = [];
  for (const s of sel) {
    const cands = leer(f(`datos-fuente/mundo/${s.id}.json`));
    const imagenes = [];
    // Un archivo de imagen compartido por dos entradas previas está pisado: se vuelve a bajar. Los nombres nuevos nunca repiten uno en uso.
    const prev = previo[s.id]?.imagenes ?? [];
    const veces = (r) => prev.filter((i) => i.ruta === r).length;
    const buenas = prev.filter((i) => i.ruta && veces(i.ruta) === 1 && fs.existsSync(f("public" + i.ruta)) && s.imagenes.some(([k]) => cands[k].archivo === i.archivo));
    const usados = new Set(buenas.map((i) => i.ruta));
    for (const [n, [idx, tipo, pie]] of s.imagenes.entries()) {
      const archivo = cands[idx].archivo;
      const ya = buenas.find((i) => i.archivo === archivo);
      if (ya) { imagenes.push({ ...ya, tipo, pie, autor: limpioAutor(ya.autor) }); continue; }
      const j = await api({ action: "query", titles: `File:${archivo}`, prop: "imageinfo", iiprop: "url|extmetadata|size", iiurlwidth: "1000", iiextmetadatafilter: "Artist|Credit|LicenseShortName" });
      const ii = Object.values(j.query.pages)[0].imageinfo[0], m = ii.extmetadata ?? {};
      let k = n + 1; while (usados.has(`/img/m/${s.id}-${k}.webp`)) k++;
      const base = `${s.id}-${k}`; usados.add(`/img/m/${base}.webp`);
      const tmp = f(`datos-fuente/mundo/${base}.tmp`);
      for (let k = 1; k <= 5; k++) {
        const r = await fetch(ii.thumburl, { headers: UA, signal: AbortSignal.timeout(40000) }).catch(() => null);
        if (r?.ok) { fs.writeFileSync(tmp, Buffer.from(await r.arrayBuffer())); break; }
        await espera(10000 * k);
      }
      if (!fs.existsSync(tmp)) throw new Error("No se pudo bajar " + archivo);
      execFileSync("magick", [rutaOs(tmp), "-resize", "960x960>", "-quality", "72", "-strip", rutaOs(f(`public/img/m/${base}.webp`))]);
      execFileSync("magick", [rutaOs(tmp), "-resize", "400x400>", "-quality", "70", "-strip", rutaOs(f(`public/img/m/${base}-s.webp`))]);
      fs.unlinkSync(tmp);
      imagenes.push({
        tipo, archivo, licencia: m.LicenseShortName?.value ?? "", autor: limpioAutor(limpiar(m.Artist?.value) || limpiar(m.Credit?.value) || "Autor no indicado"),
        url: ii.descriptionurl, ruta: `/img/m/${base}.webp`, pie,
      });
      console.log("bajada:", base, "←", archivo);
      await espera(1500);
    }
    salida.push({
      id: s.id, nombre: s.nombre, era: era(s.periodo), periodo: s.periodo, desde: s.desde, hasta: s.hasta, paises: s.paises, autor: s.autor,
      coleccion: s.dino ? "dinosaurio" : "mundo", ...(s.dino ? { dino: true } : {}), imagenes, grupo: s.grupo, resumen: s.resumen, sabido: s.sabido, ...(s.supuesto ? { supuesto: s.supuesto } : {}),
      ...(tamanoDe(s) ? { tamano: tamanoDe(s) } : {}),
      fuentes: [
        { titulo: "Paleobiology Database (datos, edades y países)", url: `https://paleobiodb.org/classic/basicTaxonInfo?taxon_no=${s.pbdb}` },
        { titulo: `Wikipedia: ${s.wikiTitulo ?? s.nombre}`, url: `https://en.wikipedia.org/wiki/${s.wiki}` },
      ],
      ...(sinConf(s) ? { sinConfirmar: sinConf(s) } : {}),
    });
  }
  fs.writeFileSync(salidaUrl, JSON.stringify(salida, null, 1));
  // Versión ligera para la portada (solo lo que ven las tarjetas); el resto de cada ficha se baja aparte al abrirla.
  const ligero = salida.map((x) => ({
    id: x.id, nombre: x.nombre, era: x.era, periodo: x.periodo, desde: x.desde, hasta: x.hasta, paises: x.paises, autor: x.autor, grupo: x.grupo,
    ...(x.dino ? { dino: true } : {}), imagenes: x.imagenes.slice(0, 1), resumen: x.resumen, ...(x.tamano ? { tamano: x.tamano } : {}), fuente: x.fuentes[0]?.url,
  }));
  fs.writeFileSync(f("src/datos/mundo-ligero.json"), JSON.stringify(ligero));
  // Un dinosaurio con ficha completa deja de ser un registro corto: se quita de dinosaurios.json (el validador no admite ids repetidos).
  const idsDino = new Set(salida.filter((x) => x.dino).map((x) => x.id));
  if (idsDino.size) {
    const dUrl = f("src/datos/dinosaurios.json"), reg = leer(dUrl), resto = reg.filter((r) => !idsDino.has(r.id));
    if (resto.length !== reg.length) { fs.writeFileSync(dUrl, JSON.stringify(resto)); console.log("quitados de dinosaurios.json:", reg.length - resto.length); }
  }
  console.log("fichas escritas:", salida.length);
}
