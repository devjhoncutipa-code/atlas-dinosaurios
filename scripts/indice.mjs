// Arma src/datos/indice.json: la lista corta de todos los registros (id, nombre, periodo, grupo) para el buscador y el índice A-Z.
// Uso: node scripts/indice.mjs   (después de node scripts/registros.mjs)
import fs from "node:fs";
const r = JSON.parse(fs.readFileSync(new URL("../src/datos/dinosaurios.json", import.meta.url), "utf8"));
const salida = r.map((x) => [x.id, x.nombre, x.periodo, x.familia ?? ""]).sort((a, b) => a[1].localeCompare(b[1], "en"));
fs.writeFileSync(new URL("../src/datos/indice.json", import.meta.url), JSON.stringify(salida));
console.log("índice:", salida.length, "registros,", Math.round(JSON.stringify(salida).length / 1024), "KB");
