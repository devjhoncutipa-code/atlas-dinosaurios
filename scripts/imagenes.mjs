// Imágenes de los registros: lee autor y licencia en Wikimedia Commons y descarga las fotos.
//   node scripts/imagenes.mjs meta                 -> autor, licencia y enlace de TODAS las imágenes (rápido)
//   node scripts/imagenes.mjs bajar <filtro>       -> descarga y convierte las de ese periodo, o los id separados por coma
//   node scripts/imagenes.mjs relevancia           -> quita imágenes que no son del animal (ni el archivo ni sus categorías lo nombran)
//   node scripts/imagenes.mjs verificar            -> deja solo imágenes cuya categoría de Commons es del animal y cuelga de dinosaurios/paleontología
//   node scripts/imagenes.mjs resumen              -> cuántas hay bajadas y cuánto pesan
// Se puede cortar y repetir: salta lo que ya está. Necesita ImageMagick (`magick`).
import { execFileSync } from "node:child_process";
import fs from "node:fs";

const RAIZ = new URL("../", import.meta.url);
const DATOS = new URL("src/datos/dinosaurios.json", RAIZ);
const META = new URL("datos-fuente/meta-imagenes.json", RAIZ);
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
const UA = { "User-Agent": "AtlasDinosaurios/0.1 (proyecto educativo)" };
const API = "https://commons.wikimedia.org/w/api.php";

async function pedir(url) {
  for (let i = 1; i <= 5; i++) {
    try {
      const r = await fetch(url, { headers: UA, signal: AbortSignal.timeout(40000) });
      if (r.ok) return r;
      await espera(Math.min(Number(r.headers.get("retry-after")) || 10 * i, 60) * 1000);
    } catch { await espera(5000); }
  }
  throw new Error("Sin respuesta: " + url);
}
const limpiar = (h = "") => h.replace(/<[^>]*>/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/\s+/g, " ").trim();
const leer = (u) => JSON.parse(fs.readFileSync(u, "utf8"));
const guardar = (u, d) => fs.writeFileSync(u, JSON.stringify(d));

const registros = leer(DATOS);
const modo = process.argv[2];

if (modo === "meta") {
  const meta = fs.existsSync(META) ? leer(META) : {};
  const faltan = [...new Set(registros.flatMap((r) => r.imagenes.map((i) => i.archivo)))].filter((a) => !meta[a]);
  console.log("imágenes por consultar:", faltan.length);
  for (let i = 0; i < faltan.length; i += 40) {
    const lote = faltan.slice(i, i + 40);
    const p = new URLSearchParams({ action: "query", format: "json", titles: lote.map((a) => "File:" + a).join("|"), prop: "imageinfo", iiprop: "url|extmetadata|size", iiurlwidth: "1000", iiextmetadatafilter: "Artist|Credit|LicenseShortName|Restrictions|NonFree" });
    const j = await (await pedir(`${API}?${p}`)).json();
    const alias = {};
    for (const n of [...(j.query.normalized ?? []), ...(j.query.redirects ?? [])]) alias[n.to] = n.from;
    for (const pg of Object.values(j.query.pages)) {
      const titulo = pg.title.replace(/^File:/, "");
      const origen = lote.find((a) => a === titulo || a.replace(/_/g, " ") === titulo) ?? alias[pg.title]?.replace(/^File:/, "") ?? titulo;
      const ii = pg.imageinfo?.[0];
      if (!ii) { meta[origen] = { error: "no encontrada" }; continue; }
      const m = ii.extmetadata ?? {};
      meta[origen] = {
        autor: limpiar(m.Artist?.value) || limpiar(m.Credit?.value) || "Autor no indicado",
        licencia: m.LicenseShortName?.value ?? "",
        url: ii.descriptionurl, miniatura: ii.thumburl, ancho: ii.width, alto: ii.height,
        restringida: Boolean(m.NonFree?.value === "true" || m.Restrictions?.value),
      };
    }
    for (const a of lote) if (!meta[a]) meta[a] = { error: "sin respuesta" };
    fs.mkdirSync(new URL("datos-fuente/", RAIZ), { recursive: true });
    guardar(META, meta);
    process.stdout.write(`\r${Math.min(i + 40, faltan.length)}/${faltan.length}`);
    await espera(600);
  }
  // pasa autor, licencia real y enlace a los registros
  let ok = 0, mal = [];
  for (const r of registros) for (const im of r.imagenes) {
    const m = meta[im.archivo];
    if (!m || m.error) { mal.push(`${r.id}: ${im.archivo} (${m?.error ?? "sin datos"})`); continue; }
    im.autor = m.autor; im.url = m.url; if (m.licencia) im.licencia = m.licencia; ok++;
  }
  guardar(DATOS, registros);
  console.log(`\ncon datos: ${ok} | sin datos: ${mal.length}`);
  mal.slice(0, 15).forEach((x) => console.log(" -", x));
} else if (modo === "bajar") {
  const filtro = process.argv[3];
  if (!filtro) { console.log("Falta el filtro: un periodo (Triásico) o id separados por coma."); process.exit(1); }
  const meta = leer(META);
  const lista = registros.filter((r) => r.periodo === filtro || filtro.split(",").includes(r.id));
  fs.mkdirSync(new URL("public/img/d/", RAIZ), { recursive: true });
  let nuevas = 0, total = 0;
  for (const r of lista) {
    for (const [k, im] of r.imagenes.entries()) {
      const m = meta[im.archivo];
      if (!m || m.error || m.restringida) { console.log("omitida:", r.id, im.archivo, m?.error ?? "restringida"); continue; }
      const ruta = `/img/d/${r.id}-${k + 1}.webp`, chica = `/img/d/${r.id}-${k + 1}-s.webp`;
      total++;
      if (!fs.existsSync(new URL("public" + ruta, RAIZ))) {
        const tmp = new URL("original.tmp", RAIZ);
        try { fs.writeFileSync(tmp, Buffer.from(await (await pedir(m.miniatura || `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(im.archivo.replace(/ /g, "_"))}?width=1000`)).arrayBuffer())); } catch { console.log("falló:", r.id, im.archivo); continue; }
        const entrada = new URL("original.tmp", RAIZ).pathname.replace(/^\/(\w:)/, "$1");
        const salida = (x) => new URL("public" + x, RAIZ).pathname.replace(/^\/(\w:)/, "$1");
        execFileSync("magick", [decodeURIComponent(entrada) + "[0]", "-auto-orient", "-resize", "960x960>", "-strip", "-quality", "72", decodeURIComponent(salida(ruta))]);
        execFileSync("magick", [decodeURIComponent(salida(ruta)), "-resize", "400x400>", "-quality", "70", decodeURIComponent(salida(chica))]);
        fs.unlinkSync(tmp);
        nuevas++;
        await espera(1200);
      }
      im.ruta = ruta;
      im.pie = im.tipo === "interpretacion" ? `Interpretación artística de ${r.nombre}` : im.tipo === "fosil" ? `${r.nombre}: fósil o montaje en museo` : `${r.nombre}: otra vista`;
    }
    guardar(DATOS, registros);
  }
  console.log(`listo: ${lista.length} registros, ${total} imágenes (${nuevas} nuevas)`);
} else if (modo === "relevancia") {
  // Una imagen vale si el nombre del animal está en el archivo o en una de sus categorías de Commons.
  const quitar = [];
  const dudosas = [];
  for (const r of registros) for (const im of r.imagenes) if (!im.archivo.toLowerCase().includes(r.nombre.toLowerCase())) dudosas.push([r, im]);
  console.log("imágenes por revisar:", dudosas.length);
  const cats = {};
  const archivos = [...new Set(dudosas.map(([, im]) => im.archivo))];
  for (let i = 0; i < archivos.length; i += 40) {
    const lote = archivos.slice(i, i + 40);
    const p = new URLSearchParams({ action: "query", format: "json", titles: lote.map((a) => "File:" + a).join("|"), prop: "categories", cllimit: "max" });
    const j = await (await pedir(`${API}?${p}`)).json();
    for (const pg of Object.values(j.query.pages)) cats[pg.title.replace(/^File:/, "").replace(/_/g, " ")] = (pg.categories ?? []).map((c) => c.title.toLowerCase());
    await espera(600);
  }
  for (const [r, im] of dudosas) {
    const c = cats[im.archivo.replace(/_/g, " ")] ?? [];
    // la categoría debe nombrar al animal y hablar de paleontología (hay géneros que son también nombres de pueblos: Fostoria, Kuru, Almas…)
    const PALEO = /dinosaur|fossil|saur|cretaceous|jurassic|triassic|paleo|palaeo|skeleton|skull|reconstruct|extinct|theropod|ornithisch|genus|museum|mount|cast|bone|holotype/;
    if (!c.some((x) => x.includes(r.nombre.toLowerCase()) && PALEO.test(x))) quitar.push([r.id, im.archivo]);
  }
  const porId = {};
  for (const [id, a] of quitar) (porId[id] ??= []).push(a);
  let sinImagen = [];
  for (const r of registros) {
    if (!porId[r.id]) continue;
    r.imagenes = r.imagenes.filter((im) => !porId[r.id].includes(im.archivo));
    if (!r.imagenes.length) sinImagen.push(r.id);
  }
  fs.writeFileSync(new URL("datos-fuente/imagenes-quitadas.json", RAIZ), JSON.stringify({ quitadas: quitar, registrosSinImagen: sinImagen }, null, 1));
  guardar(DATOS, registros.filter((r) => r.imagenes.length));
  console.log(`quitadas: ${quitar.length} | registros que se quedan sin imagen y salen: ${sinImagen.length}`);
  console.log("ejemplos:", quitar.slice(0, 8).map(([i, a]) => `${i} <- ${a}`).join("\n"));
} else if (modo === "verificar") {
  // Hay géneros que son también palabras o nombres (Thanos, Niebla, Jian, Anzu, Talos…). Una imagen vale si:
  //  1) está en una categoría de Commons que empieza por el nombre del animal, y
  //  2) esa categoría del género cuelga de algo paleontológico (dinosaurios, Cretácico, fósiles…).
  const PALEO = /dinosaur|theropod|sauropod|ornithopod|ornithischia|saurischia|ceratops|ankylosaur|stegosaur|pachycephal|hadrosaur|tyrannosaur|genera|cretaceous|jurassic|triassic|extinct|prehistoric|fossil|paleo|palaeo|paleontolog|palaeontolog|reptiles of|megafauna|saur|titan|macronaria|lithostrotia|colossosauria|turiasauria|rebbachisauridae|diplodocidae|brachiosauridae|dromaeo|raptor|oviraptor|ornithomim|therizino|iguanodon|ceratosaur|coelurosaur|maniraptor|archosaur|ornithodira/;
  const CACHE = new URL("datos-fuente/cache-categorias.json", RAIZ);
  const cache = fs.existsSync(CACHE) ? leer(CACHE) : {};
  const cats = async (titulos) => {
    const out = {};
    const nuevos = titulos.filter((t) => !(t in cache));
    for (const t of titulos) if (t in cache) out[t] = cache[t];
    for (let i = 0; i < nuevos.length; i += 40) {
      const lote = nuevos.slice(i, i + 40);
      const p = new URLSearchParams({ action: "query", format: "json", titles: lote.join("|"), prop: "categories", cllimit: "max" });
      const j = await (await pedir(`${API}?${p}`)).json();
      const norm = Object.fromEntries((j.query.normalized ?? []).map((n) => [n.to, n.from]));
      for (const pg of Object.values(j.query.pages)) { const k = norm[pg.title] ?? pg.title; out[k] = cache[k] = pg.missing !== undefined ? null : (pg.categories ?? []).map((c) => c.title.replace(/^Category:/, "")); }
      guardar(CACHE, cache);
      await espera(400);
    }
    return out;
  };
  const nombres = [...new Set(registros.map((r) => r.nombre))];
  const probar = nombres.flatMap((n) => [`Category:${n}`, `Category:${n} (dinosaur)`, `Category:${n} (genus)`]);
  console.log("categorías de género por mirar:", probar.length);
  const generoCat = await cats(probar);
  const dino = {};
  for (const n of nombres) for (const c of [n, `${n} (dinosaur)`, `${n} (genus)`]) {
    const padres = generoCat[`Category:${c}`];
    if (padres && padres.some((x) => PALEO.test(x.toLowerCase()))) dino[n] = c;
  }
  const archivos = [...new Set(registros.flatMap((r) => r.imagenes.map((i) => i.archivo)))];
  console.log("archivos por mirar:", archivos.length);
  const catsArch = await cats(archivos.map((a) => "File:" + a.replace(/_/g, " ")));
  const quitar = [], salen = [];
  // categorías de especie («Género especie»): hay que ver que ellas también cuelgan de algo paleontológico
  const especies = new Set();
  for (const r of registros) for (const im of r.imagenes) for (const x of catsArch["File:" + im.archivo.replace(/_/g, " ")] ?? []) if (new RegExp("^" + r.nombre + " [a-z]").test(x)) especies.add("Category:" + x);
  const catsEsp = await cats([...especies]);
  const espDino = (x, g) => (catsEsp["Category:" + x] ?? []).some((p) => PALEO.test(p.toLowerCase()) || p.toLowerCase() === g.toLowerCase());
  for (const r of registros) {
    const n = r.nombre.toLowerCase();
    r.imagenes = r.imagenes.filter((im) => {
      const c = catsArch["File:" + im.archivo.replace(/_/g, " ")] ?? [];
      const enSuCategoria = c.some((x) => (dino[r.nombre] && x.toLowerCase() === dino[r.nombre].toLowerCase()) || (!!dino[r.nombre] && new RegExp("^" + r.nombre + " [a-z]").test(x) && espDino(x, r.nombre)));
      const respaldo = !dino[r.nombre] && im.archivo.toLowerCase().includes(n) && c.some((x) => PALEO.test(x.toLowerCase()));
      const ok = enSuCategoria || respaldo;
      if (!ok) quitar.push([r.id, im.archivo]);
      return ok;
    });
    if (!r.imagenes.length) salen.push(r.id);
  }
  fs.writeFileSync(new URL("datos-fuente/imagenes-quitadas.json", RAIZ), JSON.stringify({ quitadas: quitar, registrosSinImagen: salen }, null, 1));
  const EXCL = leer(new URL("datos-fuente/excluidos.json", RAIZ)); // homónimos que se escapan del filtro, revisados a mano
  guardar(DATOS, registros.filter((r) => r.imagenes.length && !EXCL[r.id]));
  // borra del disco las imágenes que ya no se usan
  const usadas = new Set(registros.flatMap((r) => r.imagenes.map((i) => i.ruta).filter(Boolean)).flatMap((x) => [x, x.replace(".webp", "-s.webp")]));
  const dirD = new URL("public/img/d/", RAIZ);
  let huerfanas = 0;
  if (fs.existsSync(dirD)) for (const f of fs.readdirSync(dirD)) if (!usadas.has("/img/d/" + f)) { fs.unlinkSync(new URL(f, dirD)); huerfanas++; }
  console.log(`géneros verificados como dinosaurio en Commons: ${Object.keys(dino).length} de ${nombres.length}`);
  console.log(`imágenes quitadas: ${quitar.length} | registros sin imagen que salen: ${salen.length} | archivos borrados del disco: ${huerfanas}`);
} else if (modo === "resumen") {
  const dir = new URL("public/img/d/", RAIZ);
  const arch = fs.existsSync(dir) ? fs.readdirSync(dir) : [];
  const peso = arch.reduce((a, f) => a + fs.statSync(new URL(f, dir)).size, 0);
  const con = registros.flatMap((r) => r.imagenes).filter((i) => i.ruta).length;
  console.log(`imágenes con ruta: ${con} | archivos: ${arch.length} | peso: ${(peso / 1048576).toFixed(1)} MB`);
} else console.log("Uso: node scripts/imagenes.mjs meta | bajar <filtro> | resumen");
