// Arma src/datos/paises.json: para cada país (código ISO de 2 letras), los seres con fósiles hallados allí.
// Formato: { "AR": [[id, nombre, periodo, tieneFicha(0|1)], ...] }. Uso: node scripts/paises.mjs (después de registros y mundo armar)
import fs from "node:fs";
const L = (r) => JSON.parse(fs.readFileSync(new URL(`../src/datos/${r}`, import.meta.url), "utf8"));
const mundo = L("mundo.json"), dinos = L("dinosaurios.json");
const vistos = new Set(), salida = {};
for (const [lista, ficha] of [[mundo, 1], [dinos, 0]]) {
  for (const x of lista) {
    if (vistos.has(x.id)) continue;
    vistos.add(x.id);
    for (const c of new Set(x.paises ?? [])) if (/^[A-Z]{2}$/.test(c)) (salida[c] ??= []).push([x.id, x.nombre, x.periodo, ficha]);
  }
}
for (const c of Object.keys(salida)) salida[c].sort((a, b) => b[3] - a[3] || a[1].localeCompare(b[1], "en"));
fs.writeFileSync(new URL("../src/datos/paises.json", import.meta.url), JSON.stringify(Object.fromEntries(Object.entries(salida).sort())));
const n = Object.keys(salida).length;
console.log("países:", n, "| asociaciones:", Object.values(salida).reduce((s, a) => s + a.length, 0), "| ids únicos:", vistos.size);
