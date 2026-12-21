// Nuevo intento de imagen para los géneros de PENDIENTES-SIN-IMAGEN.md (20/12/2026).
//   node scripts/rescate3.mjs               -> busca imágenes en Wikipedia (10 idiomas), Commons (categoría y búsqueda); escribe datos-fuente/rescate3/<Nombre>.json y hojas de contacto
// Solo se acepta una página de Wikipedia si su introducción habla de dinosaurios (los nombres que son también palabras dan páginas de otra cosa).
// Respeta los límites de Wikimedia: una consulta a la vez, con pausas y reintentos.
import { execFileSync } from "node:child_process";
import fs from "node:fs";

const RAIZ = new URL("../", import.meta.url);
const f = (r) => new URL(r, RAIZ);
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
const UA = { "User-Agent": "AtlasDinosaurios/0.1 (proyecto educativo)" };
const LANGS = ["en", "es", "de", "fr", "pt", "ru", "zh", "ja", "it", "pl"];
const PAUSA = 1600;
const DINO = /dinosa|dinozau|динозавр|恐龙|恐龍|恐竜|공룡|theropod|théropode|sauropod|ornithopod|ceratops|ankylosaur|stegosaur|saurischia|ornithischia|pterosaur|archosaur|raptor|saurio|saurus|dinosaurier|terópodo|saurópodo|ящер|龙|竜/i;
const LIBRE = /^(cc0|cc[ -]by([ -]sa)?\b|public domain|pd\b|attribution|no restrictions)/i;
const NO_SIRVE = /\bmaps?\b|\.svg$|size (comparison|chart)|scale|cladogram|phylogen|stamp|logo|\bsign\b|footprint|trackway|coin|diagram|distribution|timeline|collage|poster|toy|lego|icon|flag|commons-logo|symbol|ambox|nuvola|padlock|edit-|oojs|crystal|question|wikispecies|wiktionary|portrait|stub/i;
const ARTE = /restoration|reconstruction|\blife\b|illustration|paleoart|drawing|digital|render|statue|sculpture|animatronic|silhouette|painting|mural|model|\bart\b/i;
const FOSIL = /fossil|specimen|skull|skeleton|holotype|\bbones?\b|tooth|teeth|museum|museo|mount|cast\b|vertebra|femur|humerus|claw|cranium|quarry|bonebed/i;
const leer = (u) => JSON.parse(fs.readFileSync(u, "utf8"));

async function json(url) {
  for (let i = 1; i <= 8; i++) {
    try {
      const r = await fetch(url, { headers: UA, signal: AbortSignal.timeout(40000) });
      if (r.status === 429 || r.status === 503) { console.log("límite del servidor: espero", Math.max(Number(r.headers.get("retry-after")) || 0, 60), "s"); await espera(Math.max(Number(r.headers.get("retry-after")) || 0, 60) * 1000); i--; continue; }
      const j = await r.json();
      if (!j.error) return j;
      await espera(10000 * i);
    } catch { await espera(8000 * i); }
  }
  return null;
}
const Q = (o) => new URLSearchParams({ format: "json", maxlag: "5", ...o }).toString();

const nombres = leer(f("auditoria/datos/pendientes.json"));
const SAL = f("datos-fuente/rescate3/");
fs.mkdirSync(SAL, { recursive: true });
const rutaOs = (u) => decodeURIComponent(u.pathname).replace(/^\/(\w):/, "$1:");

// Fase A: Wikipedia por idiomas, de 20 en 20 nombres (pocas consultas).
const wiki = Object.fromEntries(nombres.map((n) => [n, { paginas: [], archivos: new Map() }]));
for (const l of LANGS) {
  for (let i = 0; i < nombres.length; i += 20) {
    const lote = nombres.slice(i, i + 20);
    const j = await json(`https://${l}.wikipedia.org/w/api.php?` + Q({ action: "query", titles: lote.join("|"), redirects: "1", prop: "extracts|pageimages", exintro: "1", explaintext: "1", exchars: "500", exlimit: "max", piprop: "name" }));
    await espera(PAUSA);
    if (!j?.query) continue;
    const alias = {}; // título final -> nombre pedido
    for (const n of [...(j.query.normalized ?? []), ...(j.query.redirects ?? [])]) alias[n.to] = alias[n.from] ?? n.from;
    for (const p of Object.values(j.query.pages ?? {})) {
      if (p.missing !== undefined) continue;
      const pedido = alias[p.title] ?? p.title;
      const nombre = lote.find((x) => x === pedido || x.toLowerCase() === pedido.toLowerCase());
      if (!nombre || !DINO.test(p.extract ?? "")) continue;
      wiki[nombre].paginas.push(`${l}:${p.title}`);
      if (p.pageimage) wiki[nombre].archivos.set(p.pageimage, `portada ${l}`);
    }
  }
  console.log("Wikipedia", l, "hecha");
}
// Fase B: Commons por nombre.
for (const nombre of nombres) {
  const destino = new URL(`${nombre}.json`, SAL);
  if (fs.existsSync(destino)) continue;
  const archivos = wiki[nombre].archivos;
  for (const cat of [nombre, `${nombre} (dinosaur)`]) {
    const j = await json("https://commons.wikimedia.org/w/api.php?" + Q({ action: "query", list: "categorymembers", cmtitle: `Category:${cat}`, cmtype: "file", cmlimit: "60" }));
    await espera(PAUSA);
    for (const m of j?.query?.categorymembers ?? []) archivos.set(m.title.replace(/^File:/, ""), `categoría ${cat}`);
  }
  const bus = await json("https://commons.wikimedia.org/w/api.php?" + Q({ action: "query", list: "search", srsearch: `"${nombre}" dinosaur`, srnamespace: "6", srlimit: "30" }));
  await espera(PAUSA);
  for (const m of bus?.query?.search ?? []) { const t = m.title.replace(/^File:/, ""); if (t.toLowerCase().includes(nombre.slice(0, 5).toLowerCase())) archivos.set(t, "búsqueda"); }
  const lista = [...archivos.keys()];
  const cands = [];
  for (let i = 0; i < lista.length; i += 40) {
    const lote = lista.slice(i, i + 40);
    const j = await json("https://commons.wikimedia.org/w/api.php?" + Q({ action: "query", titles: lote.map((a) => "File:" + a).join("|"), prop: "imageinfo", iiprop: "url|size|mime|extmetadata", iiurlwidth: "300", iiextmetadatafilter: "LicenseShortName|Categories" }));
    await espera(PAUSA);
    for (const pg of Object.values(j?.query?.pages ?? {})) {
      const ii = pg.imageinfo?.[0];
      if (!ii) continue;
      const m = ii.extmetadata ?? {}, lic = m.LicenseShortName?.value ?? "", titulo = pg.title.replace(/^File:/, "");
      if (!/^image\/(jpeg|png)/.test(ii.mime) || !LIBRE.test(lic) || NO_SIRVE.test(titulo) || ii.width < 450) continue;
      const texto = `${titulo} | ${m.Categories?.value ?? ""}`;
      const tipo = ARTE.test(titulo) ? "interpretacion" : FOSIL.test(texto) ? "fosil" : ARTE.test(texto) ? "interpretacion" : "otra";
      cands.push({ archivo: titulo, tipo, ancho: ii.width, alto: ii.height, licencia: lic, miniatura: ii.thumburl, motivo: archivos.get(titulo) ?? archivos.get(titulo.replace(/ /g, "_")) ?? "" });
    }
  }
  const top = cands.sort((a, b) => b.ancho - a.ancho).slice(0, 10);
  fs.writeFileSync(destino, JSON.stringify({ nombre, paginas: wiki[nombre].paginas, candidatas: top }, null, 1));
  console.log(nombre.padEnd(22), "páginas:", wiki[nombre].paginas.join(",") || "-", "| archivos:", lista.length, "| válidas:", cands.length);
  if (top.length) {
    const carpeta = new URL(`${nombre}-m/`, SAL);
    fs.mkdirSync(carpeta, { recursive: true });
    for (const [i, c] of top.entries()) {
      const dst = new URL(`${String(i).padStart(2, "0")}.jpg`, carpeta);
      if (fs.existsSync(dst)) continue;
      for (let k = 1; k <= 4; k++) {
        const r = await fetch(c.miniatura, { headers: UA, signal: AbortSignal.timeout(40000) }).catch(() => null);
        if (r?.ok) { fs.writeFileSync(dst, Buffer.from(await r.arrayBuffer())); break; }
        await espera(15000 * k);
      }
      await espera(800);
    }
    const ex = top.map((c, i) => [rutaOs(new URL(`${String(i).padStart(2, "0")}.jpg`, carpeta)), `${i}-${c.tipo[0]}-${c.ancho}`]).filter(([a]) => fs.existsSync(a));
    if (ex.length) execFileSync("magick", ["montage", ...ex.flatMap(([a, r]) => ["-label", r, a]), "-tile", "5x", "-geometry", "260x200+4+4", "-background", "#111", "-fill", "white", "-pointsize", "16", rutaOs(new URL(`${nombre}-hoja.jpg`, SAL))], { stdio: "ignore" });
  }
}
console.log("FIN");
