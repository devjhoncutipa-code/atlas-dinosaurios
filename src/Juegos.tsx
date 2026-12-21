// Juegos: cuatro retos (Foto, Periodo, Grupo, País) y cinco niveles. Rutas: «#/juegos» y «#/juegos/<reto>/<nivel>».
import { Camera, CalendarRange, Check, MapPin, RotateCcw, Shapes, X, type LucideIcon } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { armarRonda, INFO_NIVELES, INFO_RETOS, NIVELES, poolDe, PREGUNTAS_POR_RONDA, RETOS, type Nivel, type Reto } from "./juegos/banco";
import { guardarResultado, leerProgreso, llave, reiniciarProgreso } from "./juegos/progreso";
import { Marco } from "./Marco";

const ENFOQUE = "outline-none focus-visible:ring-[3px] focus-visible:ring-oro/50";
const ICONOS: Record<Reto, LucideIcon> = { foto: Camera, periodo: CalendarRange, grupo: Shapes, pais: MapPin };
const ETIQUETA = { fosil: "Fósil", interpretacion: "Interpretación artística", otra: "Otra vista" } as const;

export const esReto = (x: string | undefined): x is Reto => RETOS.includes(x as Reto);
export const esNivel = (x: number): x is Nivel => NIVELES.includes(x as Nivel);

export function Juegos({ reto, nivel }: { reto?: string; nivel?: number }) {
  if (esReto(reto) && nivel !== undefined && esNivel(nivel)) return <Partida key={`${reto}-${nivel}`} reto={reto} nivel={nivel} />;
  return <Menu reto={esReto(reto) ? reto : undefined} />;
}

const COLOR_NIVEL: Record<number, string> = { 1: "#4ade80", 2: "#a3e635", 3: "#facc15", 4: "#fb923c", 5: "#f87171" };

function Menu({ reto }: { reto?: Reto }) {
  const [p, setP] = useState(leerProgreso);
  const [seguro, setSeguro] = useState(false);
  const activo: Reto = reto ?? "foto";
  const total = Object.values(p.jugadas).reduce((a, b) => a + b, 0);
  return (
    <Marco actual="#/juegos" centrado sobretitulo="Pon a prueba lo que sabes" titulo="Juegos" detalle="Elige un reto y un nivel. Cada partida tiene 10 preguntas. Los niveles se asignaron a mano según lo conocido que es cada ser: es un criterio propio.">
      <div className="grid gap-8">
        <section aria-labelledby="titulo-reto">
          <h2 id="titulo-reto" className="mb-4 border-b pb-2 text-xl font-bold">Reto</h2>
          <ul className="grid grid-cols-2 gap-3 ancho:grid-cols-4">
            {RETOS.map((r) => {
              const Icono = ICONOS[r], elegido = r === activo;
              return (
                <li key={r} className="grid">
                  <a href={`#/juegos/${r}`} aria-current={elegido ? "true" : undefined} className={`flex min-h-28 w-full flex-col items-start gap-1 rounded-2xl border p-4 text-left ${ENFOQUE} ${elegido ? "border-primary bg-primary text-primary-foreground" : "bg-surface hover:border-oro"}`}>
                    <Icono aria-hidden className={`size-7 ${elegido ? "" : "text-gold-text"}`} />
                    <span className="font-display text-lg font-bold">{INFO_RETOS[r].nombre}</span>
                    <span className={`text-sm ${elegido ? "" : "text-text-muted"}`}>{INFO_RETOS[r].pregunta}</span>
                  </a>
                </li>
              );
            })}
          </ul>
        </section>

        <section aria-labelledby="titulo-nivel">
          <div className="mb-4 border-b pb-2">
            <h2 id="titulo-nivel" className="text-xl font-bold">Nivel · {INFO_RETOS[activo].nombre}</h2>
            <p className="text-sm text-text-muted">Toca un nivel para jugar {PREGUNTAS_POR_RONDA} preguntas. Verás tu mejor marca.</p>
          </div>
          <ul className="grid gap-2.5" aria-label={`Niveles del reto ${INFO_RETOS[activo].nombre}`}>
            {NIVELES.map((n) => {
              const mejor = p.mejor[llave(activo, n)];
              const pct = mejor !== undefined ? Math.round((100 * mejor) / PREGUNTAS_POR_RONDA) : 0;
              return (
                <li key={n}>
                  <a href={`#/juegos/${activo}/${n}`} aria-label={`Nivel ${n}, ${INFO_NIVELES[n]}${mejor !== undefined ? `, mejor marca ${mejor} de ${PREGUNTAS_POR_RONDA}` : ", sin jugar"}`} className={`flex min-h-16 items-center gap-4 rounded-2xl border bg-surface px-4 py-3 hover:border-oro ${ENFOQUE}`}>
                    <span className="grid size-9 shrink-0 place-items-center rounded-full font-bold text-black" style={{ background: COLOR_NIVEL[n] }}>{n}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold">{INFO_NIVELES[n]}</span>
                      <span className="block text-sm text-text-muted tabular-nums">{mejor !== undefined ? `Mejor marca: ${mejor} de ${PREGUNTAS_POR_RONDA}` : "Sin jugar todavía"}</span>
                      <span aria-hidden className="mt-1 block h-1.5 overflow-hidden rounded-full bg-surface-2"><span className="block h-full rounded-full" style={{ width: `${pct}%`, background: COLOR_NIVEL[n] }} /></span>
                    </span>
                  </a>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="rounded-2xl border p-4" aria-labelledby="progreso">
          <h2 id="progreso" className="font-display text-lg font-bold">Tu progreso</h2>
          <p className="text-sm text-text-muted">Partidas jugadas: {total}. Se guarda solo en este navegador.</p>
          {seguro ? (
            <p className="mt-3 flex flex-wrap items-center gap-3 text-sm">
              ¿Borrar todas tus marcas?
              <button onClick={() => { reiniciarProgreso(); setP(leerProgreso()); setSeguro(false); }} className={`min-h-12 rounded-lg border border-red-400/60 px-4 ${ENFOQUE}`}>Sí, borrar</button>
              <button onClick={() => setSeguro(false)} className={`min-h-12 rounded-lg border px-4 ${ENFOQUE}`}>No</button>
            </p>
          ) : (
            <button disabled={total === 0} onClick={() => setSeguro(true)} className={`mt-3 inline-flex min-h-12 items-center gap-2 rounded-lg border px-4 disabled:opacity-40 ${ENFOQUE}`}>
              <RotateCcw aria-hidden className="size-4" /> Reiniciar progreso
            </button>
          )}
        </section>
      </div>
    </Marco>
  );
}

function Partida({ reto, nivel }: { reto: Reto; nivel: Nivel }) {
  const [semilla, setSemilla] = useState(0);
  const preguntas = useMemo(() => armarRonda(reto, nivel), [reto, nivel, semilla]);
  const [i, setI] = useState(0);
  const [elegida, setElegida] = useState<string | null>(null);
  const [puntos, setPuntos] = useState(0);
  const [fin, setFin] = useState<{ record: boolean; anterior: number } | null>(null);
  const siguiente = useRef<HTMLButtonElement>(null);
  const q = preguntas[i];

  useEffect(() => { if (elegida) siguiente.current?.focus(); }, [elegida]);

  if (!q) return <Marco actual="#/juegos" centrado titulo="Juegos" detalle="No hay preguntas para este reto y nivel."><a href="#/juegos" className={`underline ${ENFOQUE}`}>Volver a los juegos</a></Marco>;

  const responder = (op: string) => {
    if (elegida) return;
    setElegida(op);
    if (op === q.correcta) setPuntos((p) => p + 1);
  };
  const avanzar = () => {
    if (i + 1 < preguntas.length) { setI(i + 1); setElegida(null); return; }
    setFin(guardarResultado(reto, nivel, puntos));
  };
  const otra = () => { setSemilla((s) => s + 1); setI(0); setElegida(null); setPuntos(0); setFin(null); };
  const titulo = `${INFO_RETOS[reto].nombre} · nivel ${nivel} (${INFO_NIVELES[nivel]})`;

  if (fin)
    return (
      <Marco actual="#/juegos" centrado sobretitulo="Resultado" titulo={titulo}>
        <section aria-live="polite" className="mx-auto grid max-w-xl gap-4 rounded-2xl border bg-surface p-6 text-center">
          <p className="text-5xl font-bold text-gold-text">{puntos} / {preguntas.length}</p>
          <p>{puntos === preguntas.length ? "¡Perfecto!" : puntos >= preguntas.length * 0.7 ? "¡Muy bien!" : puntos >= preguntas.length * 0.4 ? "Vas aprendiendo." : "Sigue excavando: cada ficha ayuda."}</p>
          {fin.record && <p className="font-medium text-gold-text">¡Nueva mejor marca!{fin.anterior >= 0 ? ` (antes ${fin.anterior})` : ""}</p>}
          <div className="flex flex-wrap justify-center gap-3">
            <button onClick={otra} className={`min-h-12 rounded-xl bg-primary px-6 font-medium text-primary-foreground ${ENFOQUE}`}>Jugar otra vez</button>
            <a href={`#/juegos/${reto}`} className={`grid min-h-12 place-items-center rounded-xl border px-6 ${ENFOQUE}`}>Otro nivel</a>
            <a href="#/juegos" className={`grid min-h-12 place-items-center rounded-xl border px-6 ${ENFOQUE}`}>Otros retos</a>
          </div>
        </section>
      </Marco>
    );

  return (
    <Marco actual="#/juegos" centrado sobretitulo="Juegos" titulo={titulo}>
      <div className="mx-auto grid max-w-2xl gap-4">
        <p className="flex justify-between text-sm text-text-muted" aria-live="polite">
          <span>Pregunta {i + 1} de {preguntas.length}</span>
          <span>Aciertos: {puntos}</span>
        </p>
        <figure className="overflow-hidden rounded-2xl border bg-black">
          <img src={q.imagen.src} alt={reto === "foto" ? "Imagen del ser que hay que reconocer" : `${ETIQUETA[q.imagen.tipo]}: ${q.nombre}`} className="mx-auto max-h-[46dvh] w-full object-contain" />
          <figcaption className="px-3 py-1.5 text-xs text-white/80">{ETIQUETA[q.imagen.tipo]}</figcaption>
        </figure>
        <h2 className="text-xl font-bold">{reto === "foto" ? INFO_RETOS.foto.pregunta : <><em>{q.nombre}</em>: {INFO_RETOS[reto].pregunta.toLowerCase()}</>}</h2>
        <ul className="grid gap-2 sm:grid-cols-2" aria-label="Opciones">
          {q.opciones.map((op) => {
            const correcta = elegida && op === q.correcta, mala = elegida === op && op !== q.correcta;
            return (
              <li key={op}>
                <button
                  onClick={() => responder(op)}
                  disabled={!!elegida}
                  aria-pressed={elegida === op}
                  className={`flex min-h-14 w-full items-center justify-between gap-2 rounded-xl border px-4 text-left font-medium ${ENFOQUE} ${correcta ? "border-emerald-400 bg-emerald-500/20" : mala ? "border-red-400 bg-red-500/20" : "bg-surface hover:border-oro"} ${elegida && !correcta && !mala ? "opacity-60" : ""}`}
                >
                  <span className={reto === "foto" ? "italic" : ""}>{op}</span>
                  {correcta && <Check aria-label="Correcta" className="size-5 shrink-0" />}
                  {mala && <X aria-label="Incorrecta" className="size-5 shrink-0" />}
                </button>
              </li>
            );
          })}
        </ul>
        {elegida && (
          <div role="status" className="grid gap-3 rounded-xl border bg-surface p-4">
            <p><strong>{elegida === q.correcta ? "¡Correcto!" : "No era esa."}</strong> {q.explicacion}</p>
            <div className="flex flex-wrap gap-3">
              <button ref={siguiente} onClick={avanzar} className={`min-h-12 rounded-xl bg-primary px-6 font-medium text-primary-foreground ${ENFOQUE}`}>{i + 1 < preguntas.length ? "Siguiente" : "Ver resultado"}</button>
              <a href={`#/ficha/${q.id}`} target="_blank" rel="noreferrer" className={`grid min-h-12 place-items-center rounded-xl border px-5 ${ENFOQUE}`}>Ver la ficha (se abre aparte)</a>
            </div>
          </div>
        )}
        <a href="#/juegos" className={`inline-flex min-h-12 w-fit items-center text-sm text-text-muted underline ${ENFOQUE}`}>Salir del juego</a>
      </div>
    </Marco>
  );
}

/** Para pruebas: cuántas preguntas distintas hay por reto y nivel. */
export const tamanosDePool = () => Object.fromEntries(RETOS.map((r) => [r, NIVELES.map((n) => poolDe(r, n).length)]));
