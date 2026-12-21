// Busca más imágenes para fichas que les falta fósil o interpretación y las AÑADE al final de datos-fuente/mundo/<id>.json
// (los índices ya elegidos no cambian). Uso: node scripts/extras.mjs id=Término,id=Término ...
// Fuente: imágenes del artículo de Wikipedia + búsqueda en Commons. Hoja de contacto: datos-fuente/mundo/<id>-nuevas.jpg
import { execFileSync } from "node:child_process";
import fs from "node:fs";
const R = new URL("../", import.meta.url), f = (r) => new URL(r, R);
const esp = (ms) => new Promise((r) => setTimeout(r, ms));
const UA = { "User-Agent": "AtlasDinosaurios/0.1 (proyecto educativo)" };
const LIBRE = /^(cc0|cc[ -]by([ -]sa)?\b|public domain|pd\b)/i;
const NO = /\bmaps?\b|\.svg$|size (comparison|chart)|scale|cladogram|phylogen|stamp|logo|\bsign\b|footprint|trackway|coin|diagram|distribution|timeline|collage|poster|toy|lego|\bicon\b|flag/i;
const ARTE = /restoration|reconstruction|\blife\b|illustration|paleoart|drawing|digital|render|painting|\bart\b|\bNT\b|\bTD\b|\bBW\b/i;
const FOSIL = /fossil|specimen|skull|skeleton|holotype|\bbones?\b|tooth|teeth|museum|mount|cast\b|petrified|impression|cranium/i;
async function api(base, p, intentos = 6) {
  const q = new URLSearchParams({ format: "json", maxlag: "5", ...p });
  for (let i = 1; i <= intentos; i++) {
    try { const r = await fetch(`${base}?${q}`, { headers: UA, signal: AbortSignal.timeout(40000) }); const j = JSON.parse(await r.text()); if (!j.error) return j; } catch {}
    await esp(Math.min(20000 * i, 60000));
  }
  return { query: { pages: {} } };
}
const C = "https://commons.wikimedia.org/w/api.php", W = "https://en.wikipedia.org/w/api.php";
for (const par of process.argv.slice(2)) {
  const [id, term] = par.split("=");
  const ruta = f(`datos-fuente/mundo/${id}.json`);
  // Quita lo añadido por una versión anterior de este script que no traía miniatura.
  const cands = JSON.parse(fs.readFileSync(ruta, "utf8")).filter((c, i, a) => c.miniatura || i < a.findIndex((x) => !x.miniatura) || a.findIndex((x) => !x.miniatura) === -1);
  const ya = new Set(cands.map((c) => c.archivo));
  const nombres = new Set();
  // Imágenes de los artículos en varios idiomas (el buscador de Commons suele estar saturado).
  for (const lang of ["en", "de", "es", "fr", "ru", "zh", "pt", "it", "ja", "pl", "cs", "nl"]) {
    const base = `https://${lang}.wikipedia.org/w/api.php`;
    const tit = lang === "en" ? term : (await (async () => {
      const j = await api(W, { action: "query", titles: term, prop: "langlinks", lllang: lang, lllimit: "1", redirects: "1" }, 2);
      return Object.values(j.query?.pages ?? {})[0]?.langlinks?.[0]?.["*"];
    })());
    await esp(1200);
    if (!tit) continue;
    const jw = await api(base, { action: "query", titles: tit, prop: "images", imlimit: "80", redirects: "1" }, 2);
    for (const p of Object.values(jw.query?.pages ?? {})) for (const im of p.images ?? []) nombres.add(im.title.replace(/^[^:]+:/, "File:"));
    await esp(1200);
  }
  const lista = [...nombres].filter((n) => /\.(jpe?g|png)$/i.test(n) && !ya.has(n.replace(/^File:/, "")) && !NO.test(n));
  const nuevas = [];
  for (let i = 0; i < lista.length; i += 40) {
    const j = await api(C, { action: "query", titles: lista.slice(i, i + 40).join("|"), prop: "imageinfo", iiprop: "size|mime|extmetadata|url", iiurlwidth: "300", iiextmetadatafilter: "LicenseShortName|Categories" });
    for (const p of Object.values(j.query?.pages ?? {})) {
      const ii = p.imageinfo?.[0]; if (!ii) continue;
      const m = ii.extmetadata ?? {}, lic = m.LicenseShortName?.value ?? "";
      if (!LIBRE.test(lic) || ii.width < 700 || !/^image\/(jpeg|png)/.test(ii.mime)) continue;
      const texto = `${p.title} | ${m.Categories?.value ?? ""}`;
      const tipo = ARTE.test(p.title) ? "interpretacion" : FOSIL.test(texto) ? "fosil" : ARTE.test(texto) ? "interpretacion" : "otra";
      nuevas.push({ archivo: p.title.replace(/^File:/, ""), tipo, ancho: ii.width, alto: ii.height, licencia: lic, miniatura: ii.thumburl });
    }
    await esp(1500);
  }
  nuevas.sort((a, b) => b.ancho - a.ancho);
  const tomadas = nuevas.slice(0, 8), base = cands.length;
  cands.push(...tomadas);
  fs.writeFileSync(ruta, JSON.stringify(cands, null, 1));
  const dir = f(`datos-fuente/mundo/${id}-m/`); fs.mkdirSync(dir, { recursive: true });
  const pathOs = (u) => decodeURIComponent(u.pathname).replace(/^\/(\w):/, "$1:");
  const jpgs = [];
  for (const [i, c] of tomadas.entries()) {
    const d = new URL(`${String(base + i).padStart(2, "0")}.jpg`, dir);
    for (let k = 1; k <= 4 && !fs.existsSync(d); k++) {
      const r = await fetch(c.miniatura, { headers: UA, signal: AbortSignal.timeout(40000) }).catch(() => null);
      if (r?.ok) fs.writeFileSync(d, Buffer.from(await r.arrayBuffer())); else await esp(4000 * k);
    }
    if (fs.existsSync(d)) jpgs.push(["-label", `${base + i}-${c.tipo[0]}-${c.ancho}`, pathOs(d)]);
    await esp(400);
  }
  if (jpgs.length) execFileSync("magick", ["montage", ...jpgs.flat(), "-tile", "5x", "-geometry", "260x200+4+4", "-background", "#111", "-fill", "white", "-pointsize", "16", pathOs(f(`datos-fuente/mundo/${id}-nuevas.jpg`))]);
  console.log(id, "nuevas:", tomadas.length, "desde índice", base);
}
