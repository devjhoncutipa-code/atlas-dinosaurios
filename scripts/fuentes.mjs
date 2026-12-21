// Baja los textos de Wikipedia (EN) y los datos de PBDB de una lista de géneros.
//   node scripts/fuentes.mjs <salidaPbdb.json> id[=TítuloWiki[|NombrePBDB]],id,...
// Escribe datos-fuente/mundo/wiki/<id>.txt y la salida de PBDB. Con pausas, sin saltarse los límites.
import fs from "node:fs";
const RAIZ = new URL("../", import.meta.url);
const f = (r) => new URL(r, RAIZ);
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
const UA = { "User-Agent": "AtlasDinosaurios/0.1 (proyecto educativo)" };
async function json(url) {
  for (let i = 1; i <= 6; i++) {
    try {
      const r = await fetch(url, { headers: UA, signal: AbortSignal.timeout(40000) });
      const t = await r.text();
      return JSON.parse(t);
    } catch { /* límite o corte */ }
    await espera(15000 * i);
  }
  return null;
}
const [salida, lista] = process.argv.slice(2);
const pbdb = fs.existsSync(f(salida)) ? JSON.parse(fs.readFileSync(f(salida), "utf8")) : {};
for (const item of lista.split(",")) {
  const [id, resto] = item.split("=");
  const [wiki, nPbdb] = (resto ?? "").split("|");
  const titulo = wiki || id[0].toUpperCase() + id.slice(1);
  const dest = f(`datos-fuente/mundo/wiki/${id}.txt`);
  if (!fs.existsSync(dest) || fs.statSync(dest).size < 200) {
    const j = await json(`https://en.wikipedia.org/w/api.php?action=query&prop=extracts&explaintext=1&redirects=1&format=json&titles=${encodeURIComponent(titulo)}`);
    const p = Object.values(j?.query?.pages ?? {})[0];
    fs.writeFileSync(dest, p?.extract ?? "(sin texto)");
    console.log("wiki", id, (p?.extract ?? "").length);
    await espera(1500);
  }
  if (!pbdb[id]) {
    const nom = nPbdb || titulo.split("_")[0].replace(/^./, (c) => c.toUpperCase());
    const t = await json(`https://paleobiodb.org/data1.2/taxa/single.json?name=${encodeURIComponent(nom)}&show=attr,app`);
    const r = t?.records?.[0];
    if (r) {
      const o = await json(`https://paleobiodb.org/data1.2/occs/list.json?base_name=${encodeURIComponent(nom)}&show=loc`);
      const paises = [...new Set((o?.records ?? []).map((x) => x.cc2).filter((c) => /^[A-Z]{2}$/.test(c ?? "")))];
      pbdb[id] = { pbdb: Number(String(r.oid).replace(/\D/g, "")), autor: r.att ?? "", desde: r.fea ?? r.eag ?? null, hasta: r.lla ?? r.lag ?? null, rango: `${r.tei ?? ""} → ${r.tli ?? ""}`, rank: r.rnk, ocurrencias: o?.records?.length ?? 0, paises };
    } else console.log("PBDB sin datos:", id);
    fs.writeFileSync(f(salida), JSON.stringify(pbdb, null, 1));
    await espera(1500);
  }
}
console.log("listo");
