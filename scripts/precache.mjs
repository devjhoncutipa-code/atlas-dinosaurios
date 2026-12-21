// Después de «vite build»: escribe dist/precache.json con los archivos de la app (para guardarlos al instalar)
// y la lista de imágenes (para el botón «Guardar las fotos para usar sin internet»).
import fs from "node:fs";
import path from "node:path";
const dist = new URL("../dist/", import.meta.url);
const ruta = (u) => decodeURIComponent(u.pathname).replace(/^\/(\w):/, "$1:");
const lista = (dir, base) =>
  fs.existsSync(dir) ? fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) => (d.isDirectory() ? lista(path.join(dir, d.name), `${base}${d.name}/`) : [{ url: `${base}${d.name}`, bytes: fs.statSync(path.join(dir, d.name)).size }])) : [];
const assets = lista(ruta(new URL("assets/", dist)), "/assets/");
const imagenes = lista(ruta(new URL("img/", dist)), "/img/");
const salida = { version: Date.now(), assets: assets.map((a) => a.url), imagenes: imagenes.map((a) => a.url), bytesImagenes: imagenes.reduce((s, a) => s + a.bytes, 0), bytesApp: assets.reduce((s, a) => s + a.bytes, 0) };
fs.writeFileSync(new URL("precache.json", dist), JSON.stringify(salida));
console.log(`precache.json: ${salida.assets.length} archivos de la app (${(salida.bytesApp / 1e6).toFixed(1)} MB), ${salida.imagenes.length} imágenes (${(salida.bytesImagenes / 1e6).toFixed(1)} MB)`);
