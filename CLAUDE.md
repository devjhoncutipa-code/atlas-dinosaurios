# Atlas de Dinosaurios: contexto del proyecto

> El plan y las fases están en `PLAN.md`. Contexto de la idea: `../CONTEXTO-ATLAS-DINOSAURIOS.md`.

Atlas en español de dinosaurios y otros seres extintos. Verde sobre negro. Cabecera, letras, tarjetas y pie de la misma familia que Atlas Reto y Atlas del Universo; pero **el centro de la portada no se copia**: es la «Excavación» (capas por periodo, regla de años, deslizar entre fósiles, rebobinar). Ver `PLAN.md`. Stack: React 19, Vite, TypeScript, Tailwind 4, lucide-react (sin librerías nuevas sin preguntar).

## Reglas
- Avanzar **una fase por vez** y detenerse para que el usuario la vea.
- Solo extintos y con evidencia. Cada ficha con al menos una imagen libre, con autor y licencia.
- Ficha: hasta 3 imágenes (excepto las de `GALERIAS` en `scripts/validar.mjs`: Spinosaurus e Iguanodon) (fósil, representación de cómo era rotulada «interpretación», otra vista); si hay pocas, 2; si es difícil, 1; nunca cero.
- «Fósiles hallados en», nunca «vivía en».
- Todo local. No subir nada hasta que el usuario lo pida. No borrar sin confirmar.

## Estado
Hechas: 0.1 conteo, 0.2 formato y validador (`npm run validar`), 0.3 imágenes (`scripts/imagenes.mjs`: `meta`, `verificar`, `bajar <periodo|ids>`, `resumen`), 0.4 **Excavación** (`src/Excavacion.tsx`, `src/tarjetas.ts`, `scripts/excavacion.mjs` → `src/datos/excavacion.json`).
La portada tiene 12 capas (periodos), regla del tiempo fija, filas que se deslizan, ficha emergente y «Rebobinar». Muestra los 12 ejemplos (`portada.json`, revisados) y 28 fósiles extra del Triásico, Jurásico y Cretácico, cuyas imágenes están **por revisar** (se dice así en pantalla).
Textos cortos de los 12 ejemplos escritos de memoria: falta revisarlos con fuentes. Probar: `npm run dev`.

Orden del plan: por eras (Paleozoica → Mesozoica → Cenozoica) y por periodo. 0.5 **ficha completa** hecha (`src/FichaPagina.tsx`, `src/App.tsx`: enlaces `#/ficha/<id>`; 7 partes numeradas, 1 a 3 imágenes, anterior/siguiente; lo no escrito se dice «Aún sin escribir»). 0.6 hecha: menú con páginas `#/explorar` (índice A-Z con filtros) y `#/acerca` (fuentes y límites), buscador de los 1.345 registros (`src/datos/indice.json`, `npm run indice`), app instalable (`public/manifest.webmanifest`, `public/sw.js` escrito a mano, sin librerías; iconos recortados de la foto del T. rex) y botón «Instalar la app» en el pie. Descargar todas las fotos sin internet queda para la subfase 7.1. **Cimientos (fase 0) terminados.** **1.1 Cámbrico hecha**: 9 fichas completas en `src/datos/mundo.json` (flujo: `npm run mundo -- candidatos <ids>` → elegir a ojo en las hojas de `datos-fuente/mundo/` → escribir `datos-fuente/mundo-seleccion.json` → `npm run mundo -- armar`; imágenes en `public/img/m/`). Las 150 de «Su mundo» ya tienen imágenes revisadas (`SU-MUNDO-IMAGENES.md`). **1.2 Ordovícico y Silúrico hecha** (9 fichas más, 18 en total). **1.3 Devónico hecha** (16 fichas más, 34 en total). **1.4 Carbonífero y Pérmico hecha** (16 fichas más, 50 en total). **1.5 revisión hecha** (Lepidodendron y Sigillaria pasaron al Carbonífero; créditos con enlaces limpiados). **Paleozoica terminada: 50 fichas.** **2.1 Triásico hecha** (21 fichas más, 71 en total; 8 son dinosaurios con `dino: true` y salen de `dinosaurios.json`; Massospondylus pasó a Jurásico). **2.2 Jurásico hecha** (45 fichas más: 30 dinosaurios con `dino: true` y 15 de «Su mundo»; 116 en total; las 3 licencias dudosas quedaron resueltas; `scripts/fuentes.mjs` baja textos de Wikipedia y datos de PBDB). **2.3 Cretácico temprano hecha** (54 fichas más: 45 dinosaurios y 9 de «Su mundo»; 170 en total). **2.4 Cretácico tardío hecha** (78 fichas más: 65 dinosaurios y 13 de «Su mundo»; 248 en total). **2.5 revisión de la Mesozoica hecha** (198 fichas; ver PENDIENTES-REVISAR.md). **Fase 3 Cenozoica hecha (3.1 Paleógeno 13, 3.2 Neógeno 16, 3.3 Cuaternario 21, 3.4 revisión; 303 fichas en total tras sumar 5 de los extras, 50 de la Cenozoica).** **Fases 4 a 7 hechas (20/12/2026):** Globo (`#/globo`, `#/globo/AR`; d3-geo, topojson-client y world-atlas, las mismas librerías de Atlas Reto), Juegos (`#/juegos`, 4 retos × 5 niveles, progreso local), Herramientas (`#/herramientas`: ser del día, tamaño frente a una persona, Mi bitácora), visor con zoom en las imágenes de la ficha, ajustes de la línea del tiempo, uso sin internet (`npm run build` crea `dist/precache.json`; botón «Guardar las fotos» en el pie), créditos en Fuentes. **Solo falta 7.4 (GitHub y Vercel), que se hace cuando el usuario lo pida.** `datos-fuente/tamanos.json` guarda los tamaños (se aplican en `mundo.mjs armar`).

**Rutas:** Inicio `#/` (`src/Inicio.tsx`, Máquina del tiempo), Excavación `#excavacion` y `#capa-<Periodo>` (`src/Portada.tsx`), Explorar `#/explorar` (periodo / tipo / A-Z), Globo, Juegos, Herramientas, Fuentes. Logo: `src/LogoCraneo.tsx`.

**Datos:** `datos-fuente/mundo-seleccion.json` es la fuente de verdad de las fichas (se edita a mano; `node scripts/mundo.mjs armar` genera `mundo.json` y `mundo-ligero.json`). Las pantallas que usan el texto completo esperan `cargarCompleto()`.

## Recordatorios
- Los 97 géneros de `PENDIENTES-SIN-IMAGEN.md` quedan fuera del atlas (ya se buscaron en 3 rondas); solo reintentar si el usuario lo pide. Aves: 167 fuera del atlas salvo Archaeopteryx, Hesperornis e Ichthyornis (`auditoria/datos/aves-fuera.json`).

Orden al regenerar datos: `node scripts/registros.mjs` → `node scripts/mundo.mjs armar` → `npm run indice` → `node scripts/paises.mjs` → `npm run validar` → `npm run build`.
