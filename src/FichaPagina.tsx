// Ficha completa de un ser: de 1 a 3 imágenes (fósil, interpretación, otra vista) y el texto debajo, en 7 partes numeradas.
// Lo que todavía no está escrito se dice sin disimular. Anterior y siguiente recorren el mismo periodo.
import { Bookmark, BookmarkCheck, ChevronLeft, ChevronRight } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Visor } from "./Visor";
import { BITACORA, guardar, quitar } from "./bitacora";
import { codigoDe } from "./paises";
import { Cabecera } from "./Cabecera";
import { Contenedor } from "./Contenedor";
import { Pie } from "./Pie";
import { rangoMa } from "./periodos";
import { CAPAS, capaDe, EN_CAPA, type ImagenFicha, type Tarjeta } from "./tarjetas";

const ENFOQUE = "outline-none focus-visible:ring-[3px] focus-visible:ring-oro/50";
const ENLACE = "text-gold-text underline underline-offset-2 hover:no-underline";
const ETIQUETA: Record<ImagenFicha["tipo"], string> = {
  fosil: "Fósil o montaje de museo",
  interpretacion: "Cómo era, según la ciencia",
  otra: "Otra vista",
};

const PARTES = [
  ["imagenes", "Imágenes"],
  ["vistazo", "De un vistazo"],
  ["resumen", "Resumen"],
  ["sabido", "Lo que se sabe"],
  ["supuesto", "Lo que se supone"],
  ["hallazgos", "Dónde se halló"],
  ["fuentes", "Fuentes y créditos"],
] as const;

export const imagenesDe = (t: Tarjeta): ImagenFicha[] =>
  t.imagenes?.length ? t.imagenes.slice(0, 12) : [{ tipo: "fosil", src: t.foto.src, autor: t.foto.autor, licencia: t.foto.licencia, url: t.foto.url }];

function Parte({ n, id, children }: { n: number; id: string; children: ReactNode }) {
  const [, titulo] = PARTES[n - 1]!;
  return (
    <section id={id} aria-labelledby={`${id}-t`} className="scroll-mt-4 border-t pt-5 first:border-t-0 first:pt-0">
      <h2 id={`${id}-t`} className="mb-3 flex items-baseline gap-3 text-xl font-bold ancho:text-2xl">
        <span aria-hidden className="font-display text-base text-gold-text tabular-nums">
          {String(n).padStart(2, "0")}
        </span>
        {titulo}
      </h2>
      {children}
    </section>
  );
}

const Lista = ({ items }: { items: string[] }) => (
  <ul className="grid max-w-prose list-disc gap-2 pl-5 leading-relaxed marker:text-gold-text">
    {items.map((x) => (
      <li key={x}>{x}</li>
    ))}
  </ul>
);

const Pendiente = ({ periodo }: { periodo: string }) => (
  <p className="rounded-lg border border-dashed p-3 text-sm text-text-muted">Aún sin escribir. Se redacta, con fuentes, en la fase del periodo {periodo}.</p>
);

function Figura({ im, nombre, grande }: { im: ImagenFicha; nombre: string; grande: boolean }) {
  const [abierta, setAbierta] = useState(false);
  const alt = `${ETIQUETA[im.tipo]}: ${nombre}`;
  return (
    <figure className="min-w-0">
      <div className="relative overflow-hidden rounded-xl border bg-black">
        <button type="button" onClick={() => setAbierta(true)} aria-label={`Ampliar imagen: ${alt}`} className={`block w-full cursor-zoom-in ${ENFOQUE}`}>
          <img src={im.src} alt={alt} className={`w-full object-contain ${grande ? "max-h-[62dvh] min-h-48" : "h-52 ancho:h-64"}`} />
        </button>
        {im.tipo === "interpretacion" && <span className="pointer-events-none absolute bottom-2 left-2 rounded-md bg-black/80 px-2 py-1 text-xs font-semibold text-white">Interpretación artística</span>}
      </div>
      {abierta && <Visor src={im.src} alt={alt} pie={`${ETIQUETA[im.tipo]}. ${im.pie ? `${im.pie} ` : ""}Imagen: ${im.autor ?? "autor no indicado"}, ${im.licencia ?? "licencia"}.`} onCerrar={() => setAbierta(false)} />}
      <figcaption className="mt-1.5 text-xs leading-relaxed text-text-muted">
        <strong className="font-semibold text-text">{ETIQUETA[im.tipo]}.</strong> {im.pie ? `${im.pie} ` : ""}Imagen: {im.autor ?? "autor no indicado"},{" "}
        <a href={im.url} target="_blank" rel="noopener noreferrer" className={ENLACE}>
          {im.licencia ?? "licencia"}
        </a>
      </figcaption>
    </figure>
  );
}

function BotonBitacora({ id }: { id: string }) {
  const esta = !!BITACORA.usar().guardados[id];
  return (
    <button type="button" aria-pressed={esta} onClick={() => (esta ? quitar(id) : guardar(id))} className={`mt-3 inline-flex min-h-12 items-center gap-2 rounded-xl border px-4 text-sm font-medium hover:bg-surface-2 ${ENFOQUE}`}>
      {esta ? <BookmarkCheck aria-hidden className="size-4 text-gold-text" /> : <Bookmark aria-hidden className="size-4" />}
      {esta ? "Guardado en mi bitácora" : "Guardar en mi bitácora"}
    </button>
  );
}

function Galeria({ t }: { t: Tarjeta }) {
  const ims = imagenesDe(t);
  const [primera, ...resto] = ims as [ImagenFicha, ...ImagenFicha[]];
  return (
    <div className="grid gap-4">
      <Figura im={primera} nombre={t.nombre} grande />
      {resto.length > 0 && (
        <div className={`grid gap-4 ${resto.length > 1 ? "ancho:grid-cols-2" : "ancho:max-w-[50%]"}`}>
          {resto.map((im) => (
            <Figura key={im.src} im={im} nombre={t.nombre} grande={false} />
          ))}
        </div>
      )}
      {!t.revisada && (
        <p className="rounded-lg border border-dashed p-3 text-sm text-text-muted">
          Estas imágenes se clasificaron con un programa por el nombre del archivo. Una persona todavía no ha revisado que sean un fósil, una reconstrucción o una foto real, así que pueden estar mal rotuladas.
        </p>
      )}
    </div>
  );
}

export function FichaPagina({ t }: { t: Tarjeta | undefined }) {
  const ir = (id: string) => (location.hash = `#/ficha/${id}`);
  const irCapa = (c: string) => (location.hash = `#capa-${c}`);
  if (!t) {
    return (
      <div className="flex min-h-dvh flex-col">
        <Cabecera elegir={ir} actual="" />
        <main className="flex-1">
          <Contenedor className="py-16 text-center">
            <h1 className="text-3xl font-bold">No encontré esa ficha</h1>
            <p className="mt-2 text-text-muted">Puede que todavía no esté en el atlas.</p>
            <a href="#excavacion" className={`mt-6 inline-flex min-h-12 items-center rounded-xl bg-primary px-6 font-medium text-primary-foreground ${ENFOQUE}`}>
              Volver a la Excavación
            </a>
          </Contenedor>
        </main>
        <Pie elegir={irCapa} />
      </div>
    );
  }
  const nombreCapa = capaDe(t.periodo);
  const capa = CAPAS.find((c) => c.nombre === nombreCapa);
  const vecinos = EN_CAPA(nombreCapa);
  const i = vecinos.findIndex((v) => v.id === t.id);
  const antes = i > 0 ? vecinos[i - 1] : undefined;
  const despues = i >= 0 && i < vecinos.length - 1 ? vecinos[i + 1] : undefined;
  const tam = t.ficha?.tamano;
  const textoTamano = tam
    ? (() => {
        const cm = (n: number) => n.toLocaleString("es", { maximumFractionDigits: 2 });
        const peque = tam.unidad === "m" && tam.max < 1;
        const f = (n: number) => cm(peque ? n * 100 : n);
        const u = peque ? "cm" : tam.unidad;
        const num = tam.min === tam.max ? `${f(tam.min)} ${u}` : `${f(tam.min)} a ${f(tam.max)} ${u}`;
        return tam.medida ? `${num} de ${tam.medida}` : num;
      })()
    : undefined;
  const datos: [string, string][] = [
    ["Periodo", `${t.periodo} · ${t.era}`],
    ["Millones de años", rangoMa(t)],
    ["Grupo", t.grupo ? (t.dino ? t.grupo : `${t.grupo} · no es un dinosaurio`) : "Dinosaurio"],
    ["Descrito por", t.autor ?? "Sin dato"],
    ["Países con fósiles", String(t.paises.length || "Sin dato")],
    ...(textoTamano ? ([["Tamaño", textoTamano]] as [string, string][]) : []),
  ];
  return (
    <div className="flex min-h-dvh flex-col">
      <Cabecera elegir={ir} actual="" />
      <main className="flex-1 pb-14 ancho:pb-20">
        <Contenedor className="pt-5">
          <nav aria-label="Dónde estás" className="flex flex-wrap items-center gap-x-2 text-sm text-text-muted">
            <a href="#excavacion" className={`flex min-h-12 items-center rounded-md hover:text-text ${ENFOQUE}`}>
              Excavación
            </a>
            <span aria-hidden>›</span>
            <a href={`#capa-${nombreCapa}`} className={`flex min-h-12 items-center rounded-md hover:text-text ${ENFOQUE}`}>
              {nombreCapa}
            </a>
            <span aria-hidden>›</span>
            <span aria-current="page" className="font-semibold text-text italic">
              {t.nombre}
            </span>
          </nav>
          <header className="mt-1 mb-6 border-b pb-4" style={{ borderBottomColor: capa?.color }}>
            <p className="flex items-center gap-2 text-sm font-medium text-text-muted">
              <span aria-hidden className="size-3 rounded-full" style={{ background: capa?.color }} />
              {t.periodo} · {t.era}
            </p>
            {t.ficha?.sinConfirmar?.some((x) => x.startsWith("Aviso sobre el periodo")) && (
              <p role="note" className="mt-2 max-w-prose rounded-lg border border-dashed p-2 text-sm text-text-muted">
                <strong className="font-semibold text-text">Aviso:</strong> el periodo de esta ficha es el que da Wikipedia y puede variar según la fuente. Mira «Sin confirmar» al final.
              </p>
            )}
            <h1 className="mt-1 text-4xl font-bold break-words italic ancho:text-5xl">{t.nombre}</h1>
            <BotonBitacora id={t.id} />
            <p className="mt-1 text-text-muted">{t.grupo ? (t.dino ? t.grupo : `${t.grupo} · no es un dinosaurio`) : "Dinosaurio"}</p>
          </header>

          <div className="grid gap-8 ancho:grid-cols-[13rem_minmax(0,1fr)] ancho:gap-10">
            <nav aria-label="Partes de la ficha" className="hidden ancho:block">
              <ol className="sticky top-4 grid gap-0.5 border-l text-sm">
                {PARTES.map(([id, nombre], k) => (
                  <li key={id}>
                    <button type="button" onClick={() => document.getElementById(id)?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" })} className={`-ml-px flex min-h-10 w-full items-center gap-2 border-l-2 border-transparent pl-3 text-left text-text-muted hover:border-oro hover:text-text ${ENFOQUE}`}>
                      <span className="font-display text-xs text-gold-text tabular-nums">{String(k + 1).padStart(2, "0")}</span>
                      {nombre}
                    </button>
                  </li>
                ))}
              </ol>
            </nav>

            <div className="grid min-w-0 gap-8">
              <Parte n={1} id="imagenes">
                <Galeria t={t} />
              </Parte>
              <Parte n={2} id="vistazo">
                <dl className="grid grid-cols-2 gap-x-4 ancho:grid-cols-3">
                  {datos.map(([n, v]) => (
                    <div key={n} className="min-w-0 border-t py-2.5">
                      <dt className="text-[0.7rem] tracking-wider text-text-muted uppercase">{n}</dt>
                      <dd className="leading-snug font-semibold tabular-nums">{v}</dd>
                    </div>
                  ))}
                </dl>
              </Parte>
              <Parte n={3} id="resumen">
                {t.ficha?.resumen ?? t.texto ? <p className="max-w-prose leading-relaxed">{t.ficha?.resumen ?? t.texto}</p> : <Pendiente periodo={t.periodo} />}
              </Parte>
              <Parte n={4} id="sabido">
                {t.ficha ? <Lista items={t.ficha.sabido} /> : <Pendiente periodo={t.periodo} />}
              </Parte>
              <Parte n={5} id="supuesto">
                {t.ficha ? (
                  t.ficha.supuesto?.length ? (
                    <>
                      <p className="mb-2 text-sm text-text-muted">Son hipótesis, no evidencia directa.</p>
                      <Lista items={t.ficha.supuesto} />
                    </>
                  ) : (
                    <p className="text-sm text-text-muted">Sin hipótesis destacadas por ahora.</p>
                  )
                ) : (
                  <Pendiente periodo={t.periodo} />
                )}
              </Parte>
              <Parte n={6} id="hallazgos">
                <p className="max-w-prose leading-relaxed">
                  Fósiles hallados en:{" "}
                  {t.paises.length
                    ? t.paises.map((n, k) => {
                        const c = codigoDe(n);
                        return (
                          <span key={n}>
                            {k > 0 && ", "}
                            {c ? <a href={`#/globo/${c}`} className={`font-bold underline decoration-oro/60 underline-offset-2 hover:text-gold-text ${ENFOQUE}`}>{n}</a> : <strong>{n}</strong>}
                          </span>
                        );
                      })
                    : <strong>Sin dato</strong>}
                  .
                </p>
                <p className="mt-2 max-w-prose text-sm text-text-muted">Son los países de hoy. Los continentes se movían, así que no se dice que el animal «viviera» allí.</p>
              </Parte>
              <Parte n={7} id="fuentes">
                <ul className="grid gap-1.5 text-sm text-text-muted">
                  {t.ficha ? (
                    t.ficha.fuentes.map((fu) => (
                      <li key={fu.url}>
                        <a href={fu.url} target="_blank" rel="noopener noreferrer" className={ENLACE}>
                          {fu.titulo}
                        </a>
                      </li>
                    ))
                  ) : (
                    <li>
                      Datos: {" "}
                      <a href={t.fuente ?? "https://paleobiodb.org"} target="_blank" rel="noopener noreferrer" className={ENLACE}>
                        Paleobiology Database (CC BY 4.0)
                      </a>
                    </li>
                  )}
                  {tam && (
                    <li>
                      Tamaño:{" "}
                      <a href={tam.fuente.url} target="_blank" rel="noopener noreferrer" className={ENLACE}>
                        {tam.fuente.titulo}
                      </a>
                    </li>
                  )}
                  {imagenesDe(t).map((im) => (
                    <li key={im.src}>
                      Imagen ({ETIQUETA[im.tipo].toLowerCase()}): {im.autor ?? "autor no indicado"},{" "}
                      <a href={im.url} target="_blank" rel="noopener noreferrer" className={ENLACE}>
                        {im.licencia}
                      </a>
                    </li>
                  ))}
                  {t.texto && !t.ficha && <li>El resumen está escrito de memoria y falta compararlo con sus fuentes.</li>}
                </ul>
                {t.ficha?.sinConfirmar?.length ? (
                  <div className="mt-4 rounded-lg border border-dashed p-3 text-sm">
                    <p className="font-semibold">Sin confirmar</p>
                    <ul className="mt-1 grid gap-1 text-text-muted">
                      {t.ficha.sinConfirmar.map((x) => (
                        <li key={x}>{x}</li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </Parte>

              <nav aria-label="Otros fósiles del periodo" className="grid grid-cols-2 gap-3 border-t pt-6">
                {antes ? (
                  <a href={`#/ficha/${antes.id}`} className={`flex min-h-14 items-center gap-2 rounded-xl border p-2 hover:bg-surface-2 ${ENFOQUE}`}>
                    <ChevronLeft aria-hidden className="size-5 shrink-0" />
                    <img src={antes.foto.mini} alt="" className="size-10 shrink-0 rounded-md bg-black object-cover" />
                    <span className="min-w-0 leading-tight">
                      <span className="block text-xs text-text-muted">Anterior</span>
                      <span className="block truncate font-semibold italic">{antes.nombre}</span>
                    </span>
                  </a>
                ) : (
                  <span />
                )}
                {despues ? (
                  <a href={`#/ficha/${despues.id}`} className={`flex min-h-14 items-center justify-end gap-2 rounded-xl border p-2 text-right hover:bg-surface-2 ${ENFOQUE}`}>
                    <span className="min-w-0 leading-tight">
                      <span className="block text-xs text-text-muted">Siguiente</span>
                      <span className="block truncate font-semibold italic">{despues.nombre}</span>
                    </span>
                    <img src={despues.foto.mini} alt="" className="size-10 shrink-0 rounded-md bg-black object-cover" />
                    <ChevronRight aria-hidden className="size-5 shrink-0" />
                  </a>
                ) : (
                  <span />
                )}
                <p className="col-span-2 text-center text-xs text-text-muted">
                  {i >= 0 ? `${i + 1} de ${vecinos.length} en el ${nombreCapa}` : ""}
                </p>
              </nav>
            </div>
          </div>
        </Contenedor>
      </main>
      <Pie elegir={irCapa} />
    </div>
  );
}
