// Añade a datos-fuente/mundo/<id>.json archivos concretos de Commons (por nombre) y hace la hoja de contacto <id>-nuevas.jpg.
// Uso: node scripts/extras-archivos.mjs id "Archivo 1.jpg|Archivo 2.png|..."
import { execFileSync } from "node:child_process";
import fs from "node:fs";
const R = new URL("../", import.meta.url), f = (r) => new URL(r, R);
const esp = (ms) => new Promise((r) => setTimeout(r, ms));
const UA = { "User-Agent": "AtlasDinosaurios/0.1 (proyecto educativo)" };
const LIBRE = /^(cc0|cc[ -]by([ -]sa)?\b|public domain|pd\b)/i;
const [id, lista] = process.argv.slice(2);
const ruta = f(`datos-fuente/mundo/${id}.json`);
const cands = JSON.parse(fs.readFileSync(ruta, "utf8"));
const ya = new Set(cands.map((c) => c.archivo));
const nombres = lista.split("|").map((x) => x.trim()).filter((x) => x && !ya.has(x));
const nuevas = [];
for (let i = 0; i < nombres.length; i += 40) {
  const q = new URLSearchParams({ format: "json", action: "query", titles: nombres.slice(i, i + 40).map((n) => "File:" + n).join("|"), prop: "imageinfo", iiprop: "size|mime|extmetadata|url", iiurlwidth: "300", iiextmetadatafilter: "LicenseShortName" });
  let j; for (let k = 1; k <= 5 && !j; k++) { try { const r = await fetch("https://commons.wikimedia.org/w/api.php?" + q, { headers: UA }); const t = JSON.parse(await r.text()); if (!t.error) j = t; } catch {} if (!j) await esp(8000 * k); }
  for (const p of Object.values(j?.query?.pages ?? {})) {
    const ii = p.imageinfo?.[0]; if (!ii) { console.log("no existe:", p.title); continue; }
    const lic = ii.extmetadata?.LicenseShortName?.value ?? "";
    if (!LIBRE.test(lic) || !/^image\/(jpeg|png)/.test(ii.mime)) { console.log("descartada:", p.title, lic, ii.mime); continue; }
    nuevas.push({ archivo: p.title.replace(/^File:/, ""), tipo: "otra", ancho: ii.width, alto: ii.height, licencia: lic, miniatura: ii.thumburl });
  }
  await esp(1500);
}
const base = cands.length;
cands.push(...nuevas);
fs.writeFileSync(ruta, JSON.stringify(cands, null, 1));
const dir = f(`datos-fuente/mundo/${id}-m/`); fs.mkdirSync(dir, { recursive: true });
const os = (u) => decodeURIComponent(u.pathname).replace(/^\/(\w):/, "$1:");
const args = [];
for (const [i, c] of nuevas.entries()) {
  const d = new URL(`${String(base + i).padStart(2, "0")}.jpg`, dir);
  for (let k = 1; k <= 4 && !fs.existsSync(d); k++) { const r = await fetch(c.miniatura, { headers: UA }).catch(() => null); if (r?.ok) fs.writeFileSync(d, Buffer.from(await r.arrayBuffer())); else await esp(4000 * k); }
  if (fs.existsSync(d)) args.push("-label", `${base + i}-${c.archivo.slice(0, 22)}`, os(d));
  await esp(500);
}
if (args.length) execFileSync("magick", ["montage", ...args, "-tile", "5x", "-geometry", "260x200+4+4", "-background", "#111", "-fill", "white", "-pointsize", "14", os(f(`datos-fuente/mundo/${id}-nuevas.jpg`))]);
console.log(id, "añadidas:", nuevas.length, "desde índice", base);
