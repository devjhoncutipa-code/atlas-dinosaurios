# Informe de revisión final (20/12/2026)

## Resultado
Sin errores en todo lo probado. Lo único pendiente es 7.4: subir a GitHub y Vercel (cuando el usuario lo pida).

## Qué se probó (en un navegador Chrome automatizado, con la app compilada)
| Prueba | Resultado |
|---|---|
| Validación de datos (`npm run validar`): 1.345 registros, 303 fichas, licencias, autor, enlaces https, «fósiles hallados en» | Sin errores |
| TypeScript (`tsc`) y `npm run build` | Sin errores |
| 15 rutas × 7 anchos (320, 360, 414, 768, 1024, 1280, 1920) × 2 temas: desborde horizontal, un solo título, imágenes rotas, imágenes sin texto alternativo, páginas vacías, botones pequeños, errores de consola y de red | 210 combinaciones, 0 problemas |
| 303 fichas × 360 y 1100 px | 606 de 606 |
| Accesibilidad (axe) en 9 rutas × 2 temas × 2 anchos | Sin violaciones |
| Inicio (barra del tiempo, Sorpréndeme, Empezar a excavar), Explorar (periodo, tipo, letra, «mostrar más»), Juegos (20 partidas automáticas, progreso), Globo (clic en país, filtro por periodo), Herramientas (visor, bitácora), buscador, anterior/siguiente | Funcionan |
| Sin conexión (Service Worker activo, 2.146 fotos guardadas, 5 rutas sin internet) | 0 imágenes rotas |
| PWA: instalable según Chrome (sin errores de instalación ni de manifest), iconos 192/512/maskable/180/32 existen, 2.209 archivos de la lista de uso sin internet existen | Sin errores |
| Dependencias (`npm audit`) | 0 vulnerabilidades |
| Datos personales y claves en los archivos que se subirían | No hay |
| Enlaces a Wikipedia de las 5 fichas nuevas | Responden 200 |

## Arreglado en esta revisión
- Cabecera más ancha que el contenido (a 1280 px toda la web se desbordaba): ahora el menú en una sola línea empieza desde 1440 px.
- Globo: lista de seres que se salía a 1024 px; filas de 20 px de alto (ahora 44 px).
- «Salir del juego» era un enlace muy pequeño.
- Añadido enlace «Saltar al contenido» para teclado.
- Imágenes repetidas en 8 fichas (error mío de antes).
- `.gitignore`: se excluye el material de trabajo pesado (250 MB de miniaturas) para que el repositorio pese ~90 MB; añadidos `vercel.json` y `README.md`.

## No probado
- Teléfono real (táctil, notch, instalación y su icono), Safari/iPhone, otros navegadores, lector de pantalla.
- Velocidad real de Vercel (solo se simuló una conexión lenta en este equipo).
- Que cada licencia de Wikimedia siga vigente el día de hoy (se revisó al descargar cada imagen).

## Decisiones que quedan (opcionales)
- 97 géneros sin imagen libre: fuera del atlas; reintentar si el usuario lo pide.
- ~50 fichas sin tamaño; imágenes del Paleozoico se dejan con 3.
- 5 periodos con aviso visible (Cenomaniense).
