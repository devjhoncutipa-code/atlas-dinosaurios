// La portada interactiva: se baja por capas de roca, una por periodo (la más reciente arriba).
// Una regla fija marca dónde estás; en cada capa se desliza de lado entre sus fósiles; tocar uno abre su ficha.
import { ChevronLeft, ChevronRight, RotateCcw, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { AJUSTES } from "./ajustes";
import { rangoMa } from "./periodos";
import { CAPAS, EN_CAPA, type Tarjeta } from "./tarjetas";

const ordenar = (l: Tarjeta[], orden: string, semilla: number) =>
  orden === "alfabetico" ? [...l].sort((a, b) => a.nombre.localeCompare(b.nombre, "en")) : orden === "antiguo" ? [...l].sort((a, b) => b.desde - a.desde) : mezclar(l, semilla);

const ENFOQUE = "outline-none focus-visible:ring-[3px] focus-visible:ring-oro/50";
const sinAnimacion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Mezcla repetible: la misma semilla da el mismo orden. «Rebobinar» cambia la semilla. */
function mezclar<T>(lista: T[], semilla: number): T[] {
  let s = (semilla + 0x6d2b79f5) >>> 0;
  const azar = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const a = [...lista];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(azar() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

export const irACapa = (nombre: string) =>
  document.getElementById(`capa-${nombre}`)?.scrollIntoView({ behavior: sinAnimacion() ? "auto" : "smooth", block: "start" });

function Regla({ activa, rebobinar }: { activa: string; rebobinar: () => void }) {
  const capa = CAPAS.find((c) => c.nombre === activa)!;
  return (
    <nav
      aria-label="Regla del tiempo"
      className="sticky top-0 z-30 -mx-4 border-b bg-background/95 px-4 py-1.5 backdrop-blur ancho:top-4 ancho:mx-0 ancho:flex ancho:h-[calc(100dvh-2rem)] ancho:flex-col ancho:self-start ancho:border-b-0 ancho:bg-transparent ancho:p-0 ancho:backdrop-blur-none"
    >
      <div className="mb-1 flex items-center justify-between gap-2 ancho:hidden">
        <p aria-live="polite" className="min-w-0 truncate text-sm">
          <strong className="font-semibold">{capa.nombre}</strong> <span className="text-text-muted">· {rangoMa(capa)} millones de años</span>
        </p>
        <button type="button" onClick={rebobinar} className={`inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-xl border bg-surface px-3 text-sm font-medium hover:bg-surface-2 ${ENFOQUE}`}>
          <RotateCcw aria-hidden className="size-4" />
          Rebobinar
        </button>
      </div>
      <ol className="flex ancho:min-h-0 ancho:flex-1 ancho:flex-col">
        {CAPAS.map((c) => (
          <li key={c.nombre} className="flex min-w-0 flex-1">
            <button
              type="button"
              onClick={() => irACapa(c.nombre)}
              aria-current={c.nombre === activa ? "true" : undefined}
              aria-label={`${c.nombre}, ${rangoMa(c)} millones de años`}
              className={`group flex min-h-11 flex-1 items-center gap-2 px-px ancho:min-h-0 ancho:px-0 ancho:py-px ${ENFOQUE}`}
            >
              <span className={`block h-2.5 w-full rounded-sm transition-all ancho:h-full ancho:w-2.5 ancho:shrink-0 ${c.nombre === activa ? "ancho:w-4" : "opacity-60 group-hover:opacity-100"}`} style={{ background: c.color }} />
              <span className={`hidden text-[0.7rem] leading-none ancho:block ${c.nombre === activa ? "font-bold text-text" : "text-text-muted"}`}>{c.nombre}</span>
            </button>
          </li>
        ))}
      </ol>
      <p aria-hidden className="hidden pt-2 text-[0.7rem] leading-tight text-text-muted ancho:block">
        {rangoMa(capa)} <br />M. de años
      </p>
      <button type="button" onClick={rebobinar} aria-label="Rebobinar: volver a hoy y cambiar los fósiles" title="Rebobinar" className={`mt-2 hidden size-12 shrink-0 items-center justify-center rounded-xl border bg-surface hover:bg-surface-2 ancho:inline-flex ${ENFOQUE}`}>
        <RotateCcw aria-hidden className="size-4" />
      </button>
    </nav>
  );
}

function Fila({ items, abrir, color }: { items: Tarjeta[]; abrir: (t: Tarjeta) => void; color: string }) {
  const fila = useRef<HTMLUListElement>(null);
  const mover = (d: number) => fila.current?.scrollBy({ left: d * fila.current.clientWidth * 0.8, behavior: sinAnimacion() ? "auto" : "smooth" });
  const flecha = `absolute top-1/2 z-10 hidden size-12 -translate-y-1/2 items-center justify-center rounded-full border bg-background/90 shadow hover:bg-surface-2 ancho:flex ${ENFOQUE}`;
  return (
    <div className="relative">
      <ul ref={fila} tabIndex={-1} className="-mx-1 flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-1 px-1 pb-3">
        {items.map((t) => (
          <li key={t.id} className="w-[min(15rem,72%)] shrink-0 snap-start">
            <button type="button" onClick={() => abrir(t)} className={`flex h-full w-full flex-col rounded-xl border bg-surface p-3 text-left hover:border-oro ${ENFOQUE}`} style={{ borderTopColor: color, borderTopWidth: 3 }}>
              <img src={t.foto.mini} alt="" loading="lazy" className="aspect-[3/2] w-full rounded-md bg-black object-contain" />
              <span className="mt-2.5 leading-tight font-bold break-words italic">{t.nombre}</span>
              <span className="mt-0.5 text-xs leading-tight text-text-muted">{t.muestra.startsWith("Imagen por revisar") ? "Imagen por revisar" : t.interpretacion ? "Interpretación" : t.muestra}</span>
            </button>
          </li>
        ))}
      </ul>
      {items.length < 2 && <p className="pb-3 text-sm text-text-muted">Más fósiles de este periodo llegan con las fases del plan.</p>}
      {items.length > 2 && (
        <>
          <button type="button" aria-label="Fósiles anteriores" onClick={() => mover(-1)} className={`${flecha} left-1`}>
            <ChevronLeft aria-hidden className="size-5" />
          </button>
          <button type="button" aria-label="Fósiles siguientes" onClick={() => mover(1)} className={`${flecha} right-1`}>
            <ChevronRight aria-hidden className="size-5" />
          </button>
        </>
      )}
    </div>
  );
}

export function Excavacion({ abrir, semilla, rebobinar }: { abrir: (t: Tarjeta) => void; semilla: number; rebobinar: () => void }) {
  const [activa, setActiva] = useState(CAPAS[0]!.nombre);
  const aj = AJUSTES.usar();
  const capas = useMemo(() => CAPAS.map((c) => ({ ...c, items: ordenar(EN_CAPA(c.nombre).filter((t) => !aj.soloFicha || t.ficha), aj.orden, semilla + c.desde) })), [semilla, aj.orden, aj.soloFicha]);

  // La capa activa es la que cruza una línea cerca de la parte de arriba de la pantalla.
  useEffect(() => {
    let pendiente = 0;
    const calcular = () => {
      pendiente = 0;
      const linea = Math.min(innerHeight * 0.25, 200);
      let actual = CAPAS[0]!.nombre;
      for (const n of document.querySelectorAll("[data-capa]")) if (n.getBoundingClientRect().top <= linea) actual = n.getAttribute("data-capa")!;
      setActiva(actual);
    };
    const alMover = () => { if (!pendiente) pendiente = requestAnimationFrame(calcular); };
    calcular();
    addEventListener("scroll", alMover, { passive: true });
    addEventListener("resize", alMover);
    return () => { removeEventListener("scroll", alMover); removeEventListener("resize", alMover); cancelAnimationFrame(pendiente); };
  }, []);

  return (
    <div className="ancho:grid ancho:grid-cols-[6.5rem_minmax(0,1fr)] ancho:gap-6">
      <Regla activa={activa} rebobinar={rebobinar} />
      <div className="min-w-0">
        <p className="flex items-center gap-3 py-3 text-xs font-semibold tracking-[0.2em] text-text-muted uppercase">
          <span aria-hidden className="h-px flex-1 bg-border" />
          Hoy · empiezas aquí
          <span aria-hidden className="h-px flex-1 bg-border" />
        </p>
        {capas.map((c) => (
          <section
            key={c.nombre}
            id={`capa-${c.nombre}`}
            data-capa={c.nombre}
            aria-labelledby={`t-${c.nombre}`}
            className="scroll-mt-24 border-t-4 px-1 py-6 ancho:scroll-mt-4 ancho:px-4"
            style={{ borderTopColor: c.color, background: `linear-gradient(to bottom, color-mix(in srgb, ${c.color} 14%, var(--background)), var(--background) 85%)` }}
          >
            <div className="mb-3 flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <h3 id={`t-${c.nombre}`} className="text-2xl font-bold ancho:text-3xl">
                {c.nombre}
              </h3>
              <p className="text-sm text-text-muted">
                Era {c.era} · {rangoMa(c)} millones de años
              </p>
            </div>
            <Fila items={c.items} abrir={abrir} color={c.color} />
          </section>
        ))}
      </div>
    </div>
  );
}

const ENLACE = "underline underline-offset-2 hover:text-text";

export function Ficha({ t, cerrar }: { t: Tarjeta | null; cerrar: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (t && !d.open) d.showModal();
    if (!t && d.open) d.close();
  }, [t]);
  const capa = t ? CAPAS.find((c) => c.nombre === (t.periodo.startsWith("Cretácico") ? "Cretácico" : t.periodo)) : undefined;
  const paises = t ? t.paises.slice(0, 4).join(", ") + (t.paises.length > 4 ? ` y ${t.paises.length - 4} más` : "") : "";
  return (
    <dialog
      ref={ref}
      aria-labelledby="ficha-titulo"
      onClose={cerrar}
      onClick={(e) => e.target === ref.current && cerrar()}
      className="m-auto max-h-[92dvh] w-[min(46rem,94vw)] overflow-y-auto rounded-2xl border bg-surface p-0 text-text backdrop:bg-black/75"
    >
      {t && (
        <div className="p-4 ancho:p-6">
          <div className="mb-3 flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h2 id="ficha-titulo" className="text-3xl font-bold break-words italic">
                {t.nombre}
              </h2>
              <p className="text-sm text-text-muted">{t.grupo ? (t.dino ? t.grupo : `${t.grupo} · no es un dinosaurio`) : "Dinosaurio"}</p>
            </div>
            <button type="button" aria-label="Cerrar" onClick={cerrar} className={`inline-flex size-12 shrink-0 items-center justify-center rounded-xl border hover:bg-surface-2 ${ENFOQUE}`}>
              <X aria-hidden className="size-5" />
            </button>
          </div>
          <div className="relative">
            <img src={t.foto.src} alt={`${t.muestra} de ${t.nombre}`} className="max-h-[48dvh] w-full rounded-md bg-black object-contain" />
            {t.interpretacion && <span className="absolute bottom-2 left-2 rounded-md bg-black/80 px-2 py-1 text-xs font-semibold text-white">Interpretación artística</span>}
          </div>
          <p className="mt-3 flex items-center gap-2 self-start text-sm">
            <span aria-hidden className="size-2.5 rounded-full" style={{ background: capa?.color }} />
            {t.periodo} · {t.era}
          </p>
          <p className="mt-2 leading-relaxed text-text-muted">{t.ficha?.resumen ?? t.texto ?? "Registro corto con datos de la base científica. La ficha completa, con texto y fuentes, llega en la fase de este periodo."}</p>
          <dl className="mt-3 grid grid-cols-2 gap-x-4">
            {[
              ["Millones de años", rangoMa(t)],
              ["Descrito por", t.autor ?? "Sin dato"],
              ["Fósiles hallados en", paises || "Sin dato"],
              ["La imagen muestra", t.muestra],
            ].map(([n, v]) => (
              <div key={n} className="min-w-0 border-t py-2.5">
                <dt className="text-[0.7rem] tracking-wider text-text-muted uppercase">{n}</dt>
                <dd className="leading-snug font-semibold tabular-nums">{v}</dd>
              </div>
            ))}
          </dl>
          <a href={`#/ficha/${t.id}`} className={`mt-4 inline-flex min-h-12 items-center justify-center rounded-xl bg-primary px-6 font-medium text-primary-foreground hover:bg-primary/90 ${ENFOQUE}`}>
            Ver ficha completa
          </a>
          <p className="mt-3 text-[0.7rem] leading-relaxed text-text-muted">
            Datos:{" "}
            <a href={t.fuente ?? "https://paleobiodb.org"} target="_blank" rel="noopener noreferrer" className={ENLACE}>
              Paleobiology Database (CC BY 4.0)
            </a>
            {" · "}Imagen: {t.foto.autor ?? "autor no indicado"},{" "}
            <a href={t.foto.url} target="_blank" rel="noopener noreferrer" className={ENLACE}>
              {t.foto.licencia}
            </a>
          </p>
        </div>
      )}
    </dialog>
  );
}
