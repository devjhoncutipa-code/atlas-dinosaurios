# Plan: Atlas de Dinosaurios

Actualizado el 15/12/2026. Todo local. Contexto previo: `../CONTEXTO-ATLAS-DINOSAURIOS.md`.

## Decisiones tomadas
| Tema | Decisión |
|---|---|
| Colores | Verde sobre negro. Cabecera, letras y pie, de la misma familia que Atlas Reto y Atlas del Universo |
| Portada | **Excavación**: se baja por capas de roca, una por periodo; la regla lateral marca los millones de años; en cada capa se desliza de lado entre sus fósiles; «rebobinar» sube a hoy y cambia los fósiles al azar |
| Ficha | Hasta **3 imágenes**: fósil, representación de cómo era (rotulada «interpretación») y otra vista. Si hay pocas, 2. Si es difícil, 1. **Nunca cero** |
| Contenido | Solo seres extintos, con evidencia. «Fósiles hallados en», nunca «vivía en» |
| Orden | Por eras, de la más antigua a la más reciente (Paleozoica, Mesozoica, Cenozoica) y por periodo dentro de cada una; globo, juegos y herramientas al final |

## Cifras (Paleobiology Database, 14/12/2026; imágenes revisadas el 15/12/2026)
| Era | Periodo | Géneros | **Entran** (con imagen) | Omitidos (sin imagen) | Fichas completas de dinosaurios | Su mundo |
|---|---|---|---|---|---|---|
| Paleozoica | Cámbrico | — | — | — | — | 9 |
| Paleozoica | Ordovícico | — | — | — | — | 5 |
| Paleozoica | Silúrico | — | — | — | — | 4 |
| Paleozoica | Devónico | — | — | — | — | 16 |
| Paleozoica | Carbonífero | — | — | — | — | 7 |
| Paleozoica | Pérmico | — | — | — | — | 9 |
| Mesozoica | Triásico | 88 | **79** | 9 | 8 | 13 |
| Mesozoica | Jurásico | 289 | **257** | 27 (y 5 aves) | 30 | 15 |
| Mesozoica | Cretácico temprano | 430 | **301** | 29 (y 100 aves) | 45 | 9 |
| Mesozoica | Cretácico tardío | 652 | **539** | 51 (y 62 aves) | 65 | 13 |
| Cenozoica | Paleógeno | — | — | — | — | 13 |
| Cenozoica | Neógeno | — | — | — | — | 16 |
| Cenozoica | Cuaternario | — | — | — | — | 21 |
| **Total** | | **1.459** | **1.195** | **97 sin imagen + 167 aves** | **148** | **150** |

- **Aves fuera (15/12/2026):** 167 géneros de aves verdaderas no entran, salvo las importantes: Archaeopteryx, Hesperornis e Ichthyornis. Se quedan los dinosaurios con plumas (Sinosauropteryx, Caudipteryx…) y los dudosos Aurornis y Dalianraptor. Lista: `auditoria/datos/aves-fuera.json`.
- **Registro corto** (todos): nombre, periodo, edad, países, quién lo describió y cuándo, y sus imágenes. Sale de los datos, sin texto inventado.
- **Ficha completa**: lo anterior más texto propio con fuente y hasta 3 imágenes. Lo dudoso se marca «sin confirmar».
### Imágenes libres encontradas (conteo del 15/12/2026, clasificación automática; **sin comprobar que fueran del animal**: la verificación del 18/12/2026 quitó 188 imágenes y 38 animales más)
| Periodo | Géneros | Con foto de fósil | Solo dibujo | Otra imagen | Sin ninguna | Con fósil y dibujo (hasta 3) |
|---|---|---|---|---|---|---|
| Triásico | 88 | 67 | 11 | 4 | 6 | 47 |
| Jurásico | 289 | 222 | 36 | 5 | 26 | 181 |
| Cretácico temprano | 430 | 275 | 69 | 14 | 72 | 190 |
| Cretácico tardío | 652 | 479 | 94 | 15 | 64 | 398 |
| **Total** | **1.459** | **1.043 (71 %)** | **210** | **38** | **168 (11,5 %)** | **816** |

- Rescate (15/12/2026): la imagen del artículo de Wikipedia salvó 24 y la categoría propia en Commons, 4 más. Un «sinónimo» dio un falso positivo (Enaliornis) y se descartó.
- Regla «nunca cero»: de los **97 géneros** (no aves) quedan en `PENDIENTES-SIN-IMAGEN.md`, con recordatorio para volver a intentarlo antes de la Fase 7 y cada 3 meses.
- La clasificación es por el nombre del archivo y sus categorías: puede equivocarse. Cada ficha completa se revisa a mano.

- Listas: `auditoria/datos/` (`generos.json`, `su-mundo-por-periodo.json`, `imagenes.json`).

## Fases
**Orden: por eras, de la más antigua a la más reciente**, y dentro de cada era, por periodo. Cada periodo lleva sus fichas de «Su mundo» y, en el Mesozoico, también los dinosaurios. Así la Paleozoica (50 fichas) prueba el formato de ficha antes de los 1.176 de dinosaurios.
Cada sesión equivale a 1 o 2 horas de trabajo mío. Los tiempos son estimaciones (más o menos un cuarto). Al terminar cada subfase me detengo para que la veas y la apruebes.

### Fase 0 · Cimientos (8 sesiones)
| Subfase | Entrega | Sesiones |
|---|---|---|
| 0.1 | Conteo de imágenes y rescate de las que faltaban; lista de pendientes | 0,5 (**hecha**) |
| 0.2 | Datos: formato de ficha (1 a 3 imágenes con su tipo), registro corto automático y validador (licencia, fuente, mínimo una imagen) | 1 (**hecha**) |
| 0.3 | Imágenes: lee autor y licencia de todas, comprueba que sean del animal (homónimos como Thanos o Jian) y baja y convierte las de cada periodo según se necesiten | 1,5 (**hecha**; se baja por era) |
| 0.4 | **Excavación**: capas, regla, deslizar, fondo por capa y rebobinar, con los 12 ejemplos y 28 fósiles más | 2 (**hecha**) |
| 0.5 | Ficha: plantilla con 1 a 3 imágenes, partes numeradas y anterior/siguiente | 2 (**hecha**) |
| 0.6 | Menú con páginas reales, buscador de todo, tema y app instalable | 1 (**hecha**) |

### Fase 1 · Era Paleozoica: antes de los dinosaurios (6,5 sesiones, 50 fichas)
| Subfase | Entrega | Sesiones |
|---|---|---|
| 1.1 | Cámbrico: 9 fichas (Anomalocaris, Opabinia, Hallucigenia, trilobites…). **Aquí se prueba el formato de ficha** | 1,5 (**hecha**) |
| 1.2 | Ordovícico y Silúrico: 9 fichas | 1 (**hecha**) |
| 1.3 | Devónico: 16 fichas (Dunkleosteus, Tiktaalik…) | 2 (**hecha**, las 16 en una sola sesión) |
| 1.4 | Carbonífero y Pérmico: 16 fichas (Meganeura, Dimetrodon, Lepidodendron…) | 1,5 (**hecha**) |
| 1.5 | Revisión de la era | 0,5 (**hecha**) |

### Fase 2 · Era Mesozoica: los dinosaurios (22 sesiones, 1.176 registros, 148 fichas completas y 50 de Su mundo)
| Subfase | Entrega | Sesiones |
|---|---|---|
| 2.1 | Triásico: 79 registros (9 sin imagen), 8 fichas completas y 13 de Su mundo | 3 | ✅ hecha (21 fichas) |
| 2.2 | Jurásico: 257 registros (27 sin imagen), 30 completas y 15 de Su mundo | 5 | ✅ hecha (45 fichas) |
| 2.3 | Cretácico temprano: 301 registros (29 sin imagen), 45 completas y 9 de Su mundo | 6 | ✅ hecha (54 fichas) |
| 2.4 | Cretácico tardío: 539 registros (51 sin imagen), 65 completas y 13 de Su mundo | 7 | ✅ hecha (78 fichas) |
| 2.5 | Revisión de la era: muestra de imágenes y textos a mano | 1 | ✅ hecha

### Fase 3 · Era Cenozoica: después de los dinosaurios (6,5 sesiones, 50 fichas)
| Subfase | Entrega | Sesiones |
|---|---|---|
| 3.1 | Paleógeno: 13 fichas (Titanoboa, Basilosaurus, Paraceratherium…) | 1,5 | ✅ hecha (13 fichas) |
| 3.2 | Neógeno: 16 fichas (megalodón, Phorusrhacos…) | 2 | ✅ hecha (16 fichas) |
| 3.3 | Cuaternario: 21 fichas (mamut, tigre dientes de sable, megaterio…) | 2,5 | ✅ hecha (21 fichas) |
| 3.4 | Revisión de la era | 0,5 | ✅ hecha |

### Fase 4 · Globo (5,5 sesiones)
| Subfase | Entrega | Sesiones |
|---|---|---|
| 4.1 | Países ordenados y contados por periodo (`scripts/paises.mjs` → `src/datos/paises.json`) | 1 | ✅ hecha |
| 4.2 | Globo (`src/Globo.tsx`, d3-geo + world-atlas, como Atlas Reto; coloreado según hallazgos y filtro por periodo) | 3 | ✅ hecha |
| 4.3 | Panel de cada país y enlaces entre ficha y país (`#/globo/AR`) | 1,5 | ✅ hecha |

### Fase 5 · Juegos (6 sesiones)
| Subfase | Entrega | Sesiones |
|---|---|---|
| 5.1 | Preguntas y niveles: Foto, Periodo, Grupo y País (`src/juegos/banco.ts`) | 2 | ✅ hecha |
| 5.2 | Pantallas y partida (`src/Juegos.tsx`, `#/juegos`) | 2 | ✅ hecha |
| 5.3 | Progreso, récords y reiniciar (`src/juegos/progreso.ts`) | 1 | ✅ hecha |
| 5.4 | Pruebas (20 partidas automáticas, imágenes y opciones) | 1 | ✅ hecha |

### Fase 6 · Herramientas (7 sesiones)
| Subfase | Entrega | Sesiones |
|---|---|---|
| 6.1 | Tamaño frente a una persona (solo con medidas que tengan fuente; barras, no dibujos) | 3 | ✅ hecha |
| 6.2 | Inspección de imágenes con zoom (`src/Visor.tsx`) | 1,5 | ✅ hecha |
| 6.3 | Ser del día y Mi bitácora (`src/Herramientas.tsx`) | 2 | ✅ hecha |
| 6.4 | Ajustes de la línea del tiempo (orden y solo fichas completas) | 0,5 | ✅ hecha |

### Fase 7 · Cierre (5,5 sesiones)
| Subfase | Entrega | Sesiones |
|---|---|---|
| 7.1 | Usar sin internet y descarga automática de las fotos al instalar (`scripts/precache.mjs`, `src/sinconexion.ts`) | 1 | ✅ hecha |
| 7.2 | Créditos y revisión de licencias (sección en «Fuentes») | 1,5 | ✅ hecha |
| 7.3 | Pruebas en celular, accesibilidad y velocidad (axe, 360 px, 4G lento) | 2 | ✅ hecha (falta probar en un celular real) |
| 7.4 | GitHub y Vercel | 1 | ⏳ pendiente: se sube solo cuando el usuario lo pida |

## Total
| | Sesiones | Horas aproximadas |
|---|---|---|
| Fases 0 a 3 (todo el contenido) | 43 | 65 a 85 |
| Fases 4 a 7 | 24,5 | 35 a 50 |
| **Todo** | **≈ 67** | **≈ 100 a 135** |

Lo que más puede alargarlo: las imágenes (Wikimedia limita las descargas y hay que mirar muchas a mano) y revisar los textos con sus fuentes.

## Sin decidir
Nombre del proyecto y si las aves actuales entran como una nota. Las 3 aves importantes que se quedan (Archaeopteryx, Hesperornis, Ichthyornis) se pueden cambiar.

Revisar: Cycadeoidea (planta) figura en el Cretácico temprano; la base de datos la fecha raro (239 millones de años).
