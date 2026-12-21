# Atlas de Dinosaurios

Atlas en español de dinosaurios y otros seres extintos. Verde sobre negro. Una página web instalable (PWA) que también funciona sin internet.

- **Inicio**: Máquina del tiempo (539 millones de años) y accesos.
- **Excavación**: las capas de 12 periodos, con fósiles que se deslizan y fichas emergentes.
- **Explorar**: 1.345 seres por periodo, tipo o letra.
- **Globo**: países con fósiles hallados.
- **Juegos**: 4 retos × 5 niveles. **Herramientas**: ser del día, tamaño frente a una persona, bitácora local.
- **303 fichas completas**, cada una con al menos una imagen libre, su autor, su licencia y sus fuentes.

## Reglas del contenido
Solo seres extintos y con evidencia. Fotos reales primero; las ilustraciones se rotulan «Interpretación artística». Nada dibujado por IA. Lo dudoso se marca como «sin confirmar». Se dice «fósiles hallados en», no «vivía en».

## Usar
```bash
npm install
npm run dev        # desarrollo
npm run validar    # revisa los datos (licencias, textos, imágenes)
npm run build      # tsc + vite build + lista de archivos para uso sin internet
npm run preview
```

Para regenerar los datos: `node scripts/registros.mjs` → `node scripts/mundo.mjs armar` → `npm run indice` → `node scripts/paises.mjs` → `npm run validar`. La fuente de verdad de las fichas es `datos-fuente/mundo-seleccion.json`.

## Fuentes y licencias
Datos: [Paleobiology Database](https://paleobiodb.org) y Wikipedia. Imágenes: [Wikimedia Commons](https://commons.wikimedia.org), solo licencias libres (dominio público, CC); el autor y la licencia de cada imagen están en su ficha. Sin anuncios, sin cuentas, sin seguimiento: lo que guardas (bitácora, marcas de juegos) se queda en tu navegador.
