// Inicio: la entrada al atlas. Su propia interacción es la «Máquina del tiempo»: se mueve una barra por los 539 millones de años y aparecen seres con fósiles de esa época.
import { Compass, Dices, Globe2, Gamepad2, Pickaxe, Wrench } from "lucide-react";
import { useMemo, useState } from "react";
import { Cabecera, TODOS } from "./Cabecera";
import { Contenedor } from "./Contenedor";
import { LogoCraneo } from "./LogoCraneo";
import { Pie } from "./Pie";
import { CAPAS, capaDe, TARJETAS } from "./tarjetas";

const ENFOQUE = "outline-none focus-visible:ring-[3px] focus-visible:ring-oro/50";
const MAX = 539;
const miles = (n: number) => n.toLocaleString("es", { useGrouping: "always" });
const FICHAS = TARJETAS.filter((t) => t.ficha).length;
const PAISES = new Set(TARJETAS.flatMap((t) => t.paises)).size;

const SECCIONES = [
  ["#excavacion", "Excavación", "Baja por las capas del tiempo y desliza cada una.", Pickaxe],
  ["#/explorar", "Explorar", "Busca entre todos los seres por periodo, tipo o letra.", Compass],
  ["#/globo", "Globo", "Mira en qué países se hallaron los fósiles.", Globe2],
  ["#/juegos", "Juegos", "Cuatro retos y cinco niveles para poner a prueba lo que sabes.", Gamepad2],
  ["#/herramientas", "Herramientas", "Ser del día, tu tamaño frente a un dinosaurio y tu bitácora.", Wrench],
] as const;

function MaquinaDelTiempo() {
  const [ma, setMa] = useState(66); // millones de años atrás
  const [otros, setOtros] = useState(0);
  const capa = CAPAS.find((c) => ma <= c.desde && ma >= c.hasta) ?? CAPAS[0]!;
  const seres = useMemo(() => {
    // Los que tienen ficha primero y, entre ellos, los de rango más corto (más seguros para esa fecha).
    const lista = TARJETAS.filter((t) => t.desde >= ma && t.hasta <= ma).sort((a, b) => (b.ficha ? 1 : 0) - (a.ficha ? 1 : 0) || a.desde - a.hasta - (b.desde - b.hasta) || a.nombre.localeCompare(b.nombre));
    return lista;
  }, [ma]);
  const ver = Array.from({ length: Math.min(4, seres.length) }, (_, i) => seres[(otros * 4 + i) % seres.length]!);
  const aleatorio = () => { setMa(Math.round(Math.random() * MAX)); setOtros(0); };
  const hoy = ma === 0;
  return (
    <section aria-labelledby="maquina" className="rounded-3xl border bg-surface p-5 ancho:p-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="sobretitulo">Máquina del tiempo</p>
          <h2 id="maquina" className="text-2xl font-bold ancho:text-3xl">Viaja por 539 millones de años</h2>
        </div>
        <button type="button" onClick={aleatorio} className={`flex min-h-12 items-center gap-2 rounded-xl border px-4 font-medium hover:border-oro ${ENFOQUE}`}>
          <Dices aria-hidden className="size-5" /> Un momento al azar
        </button>
      </div>

      <div className="mt-6">
        <label htmlFor="ma" className="sr-only">Hace cuántos millones de años</label>
        <input
          id="ma" type="range" min={0} max={MAX} step={1} value={MAX - ma} onChange={(e) => { setMa(MAX - Number(e.target.value)); setOtros(0); }}
          aria-valuetext={hoy ? "hoy" : `hace ${ma} millones de años, ${capa.nombre}`}
          className="h-12 w-full cursor-pointer accent-[var(--color-oro)]"
        />
        <div aria-hidden className="mt-1 flex h-2 overflow-hidden rounded-full">
          {[...CAPAS].reverse().map((c) => <span key={c.nombre} style={{ width: `${((c.desde - c.hasta) / MAX) * 100}%`, background: c.color, opacity: c.nombre === capa.nombre ? 1 : 0.35 }} />)}
        </div>
        <div aria-hidden className="mt-1 flex justify-between text-xs text-text-muted"><span>hace 539 millones</span><span>hoy</span></div>
      </div>

      <p role="status" className="mt-5 flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="font-display text-4xl font-bold tabular-nums ancho:text-5xl">{hoy ? "Hoy" : `Hace ${ma} millones de años`}</span>
        <span className="flex items-center gap-2 text-lg"><span aria-hidden className="size-3 rounded-full" style={{ background: capa.color }} />{capa.nombre} · {capa.era}</span>
      </p>

      {ver.length ? (
        <>
          <ul className="mt-4 grid grid-cols-2 gap-3 ancho:grid-cols-4">
            {ver.map((t) => (
              <li key={t.id} className="grid">
                <a href={`#/ficha/${t.id}`} className={`group flex flex-col overflow-hidden rounded-2xl border bg-background hover:border-oro ${ENFOQUE}`}>
                  <img src={t.foto.mini} alt="" loading="lazy" className="aspect-[4/3] w-full bg-black object-cover" />
                  <span className="p-3 leading-tight">
                    <span className="block font-semibold italic">{t.nombre}</span>
                    <span className="block text-xs text-text-muted">{t.grupo ?? t.periodo}</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            {seres.length > 4 && <button type="button" onClick={() => setOtros((n) => n + 1)} className={`min-h-12 rounded-xl border px-4 font-medium hover:border-oro ${ENFOQUE}`}>Ver otros ({miles(seres.length)} con fósiles de esa época)</button>}
            <a href={`#capa-${capaDe(capa.nombre)}`} className={`min-h-12 content-center rounded-md underline ${ENFOQUE}`}>Excavar en el {capa.nombre}</a>
          </div>
        </>
      ) : (
        <p className="mt-4 rounded-lg border border-dashed p-4 text-text-muted">Todavía no hay fichas con fósiles de esta fecha exacta. Mueve la barra un poco o prueba con «Un momento al azar».</p>
      )}
    </section>
  );
}

export function Inicio() {
  const sorprender = () => {
    const f = TARJETAS.filter((t) => t.ficha);
    location.hash = `#/ficha/${f[Math.floor(Math.random() * f.length)]!.id}`;
  };
  return (
    <div className="flex min-h-dvh flex-col">
      <Cabecera elegir={(id) => (location.hash = `#/ficha/${id}`)} />
      <main className="flex-1 pb-14 ancho:pb-20">
        <section className="border-b bg-[radial-gradient(ellipse_at_50%_0%,color-mix(in_srgb,var(--color-oro)_20%,transparent),transparent_65%)] py-10 ancho:py-16">
          <Contenedor className="grid items-center gap-8 text-center ancho:grid-cols-[1fr_auto] ancho:text-left">
            <div>
              <p className="sobretitulo">Atlas en español · fósiles reales</p>
              <h1 className="mt-3 text-4xl leading-tight font-bold text-balance ancho:text-6xl">
                Dinosaurios y otros seres que <em className="font-medium text-gold-text">ya no están</em>
              </h1>
              <p className="mx-auto mt-4 max-w-2xl text-lg text-balance text-text-muted ancho:mx-0">
                Fotos de fósiles, fuentes abiertas y lo que se sabe (y lo que no) de cada uno. Sin anuncios ni cuentas.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3 ancho:justify-start">
                <a href="#excavacion" className={`inline-flex min-h-14 items-center rounded-xl bg-primary px-7 font-medium text-primary-foreground hover:bg-primary/90 ${ENFOQUE}`}>Empezar a excavar</a>
                <button type="button" onClick={sorprender} className={`inline-flex min-h-14 items-center gap-2 rounded-xl border px-6 font-medium hover:border-oro ${ENFOQUE}`}>
                  <Dices aria-hidden className="size-5" /> Sorpréndeme
                </button>
              </div>
            </div>
            <LogoCraneo className="mx-auto h-40 w-auto drop-shadow-[0_0_40px_color-mix(in_srgb,var(--color-oro)_35%,transparent)] ancho:h-64" />
          </Contenedor>
        </section>

        <Contenedor className="grid gap-12 pt-10 ancho:gap-16 ancho:pt-14">
          <MaquinaDelTiempo />

          <section aria-labelledby="que-hay">
            <h2 id="que-hay" className="mb-6 border-b pb-3 text-2xl font-bold ancho:text-3xl">Qué hay en el atlas</h2>
            <ul className="grid grid-cols-1 gap-3 ancho:grid-cols-2 lg:grid-cols-3">
              {SECCIONES.map(([href, nombre, texto, Icono]) => (
                <li key={nombre} className="grid">
                  <a href={href} className={`flex gap-4 rounded-2xl border bg-surface p-4 hover:border-oro ${ENFOQUE}`}>
                    <Icono aria-hidden className="mt-0.5 size-7 shrink-0 text-gold-text" strokeWidth={1.6} />
                    <span><span className="block font-display text-lg font-bold">{nombre}</span><span className="text-sm text-text-muted">{texto}</span></span>
                  </a>
                </li>
              ))}
            </ul>
            <dl className="mt-8 grid grid-cols-2 gap-4 text-center ancho:grid-cols-4">
              {[[FICHAS, "fichas completas"], [TODOS.length, "seres registrados"], [PAISES, "países con fichas"], [12, "periodos"]].map(([n, t]) => (
                <div key={t as string} className="rounded-2xl border p-4">
                  <dt className="order-2 text-sm text-text-muted">{t}</dt>
                  <dd className="font-display text-3xl font-bold text-gold-text tabular-nums">{miles(n as number)}</dd>
                </div>
              ))}
            </dl>
          </section>
        </Contenedor>
      </main>
      <Pie elegir={(c) => (location.hash = `#capa-${c}`)} />
    </div>
  );
}
