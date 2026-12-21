// Explorar: se elige una forma de ver (por periodo, por tipo de ser o de la A a la Z), se toca una tarjeta y recién entonces aparece la lista.
// Así no se muestran los 1.345 seres de golpe. Solo se puede abrir la ficha de los que ya la tienen.
import { useMemo, useState } from "react";
import { TODOS, type Hallazgo } from "./Cabecera";
import { CLASES, claseDe } from "./juegos/clases";
import { Marco } from "./Marco";
import { CAPAS, capaDe, POR_ID } from "./tarjetas";

const ENFOQUE = "outline-none focus-visible:ring-[3px] focus-visible:ring-oro/50";
const limpio = (t: string) => t.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
const COLOR = Object.fromEntries(CAPAS.map((c) => [c.nombre, c.color]));
const miles = (n: number) => n.toLocaleString("es", { useGrouping: "always" });
const ORDENADOS = [...TODOS].sort((a, b) => a.nombre.localeCompare(b.nombre, "en"));
const tipoDe = (t: Hallazgo) => claseDe(t.grupo, !!t.dino) ?? "Otros";
const TIPOS = [...CLASES, "Otros"] as string[];
const LETRAS = [...new Set(ORDENADOS.map((t) => t.nombre[0]!.toUpperCase()))];
const PASO = 60;

type Vista = "periodo" | "tipo" | "az";
const VISTAS: [Vista, string][] = [["periodo", "Por periodo"], ["tipo", "Por tipo de ser"], ["az", "De la A a la Z"]];

function Chip({ activo, onClick, children }: { activo: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" aria-pressed={activo} onClick={onClick} className={`flex min-h-12 items-center gap-2 rounded-full border px-4 text-sm font-medium ${activo ? "bg-primary text-primary-foreground" : "bg-surface hover:border-oro"} ${ENFOQUE}`}>
      {children}
    </button>
  );
}

export function Explorar() {
  const [vista, setVista] = useState<Vista>("periodo");
  const [sel, setSel] = useState<string | null>(null);
  const [sub, setSub] = useState<string | null>(null);
  const [texto, setTexto] = useState("");
  const [soloFicha, setSoloFicha] = useState(false);
  const [limite, setLimite] = useState(PASO);
  const q = limpio(texto.trim());
  const conFicha = TODOS.filter((t) => POR_ID[t.id]?.ficha).length;
  const cambiar = (f: () => void) => { f(); setLimite(PASO); };

  const base = useMemo(() => ORDENADOS.filter((t) => (!soloFicha || POR_ID[t.id]) && (!q || limpio(`${t.nombre} ${t.grupo ?? ""}`).includes(q))), [soloFicha, q]);
  const clave1 = (t: Hallazgo) => (vista === "periodo" ? capaDe(t.periodo) : vista === "tipo" ? tipoDe(t) : t.nombre[0]!.toUpperCase());
  const clave2 = (t: Hallazgo) => (vista === "periodo" ? tipoDe(t) : capaDe(t.periodo));

  // Tarjetas del primer nivel, con su cantidad (respetan la búsqueda y «solo con ficha»).
  const nivel1 = useMemo(() => {
    const n = new Map<string, number>();
    for (const t of base) n.set(clave1(t), (n.get(clave1(t)) ?? 0) + 1);
    const orden = vista === "periodo" ? CAPAS.map((c) => c.nombre) : vista === "tipo" ? TIPOS : LETRAS;
    return orden.filter((k) => n.get(k)).map((k) => [k, n.get(k)!] as const);
  }, [base, vista]);
  const dentro = useMemo(() => (sel ? base.filter((t) => clave1(t) === sel) : []), [base, sel, vista]);
  const nivel2 = useMemo(() => {
    const n = new Map<string, number>();
    for (const t of dentro) n.set(clave2(t), (n.get(clave2(t)) ?? 0) + 1);
    const orden = vista === "periodo" ? TIPOS : CAPAS.map((c) => c.nombre);
    return orden.filter((k) => n.get(k)).map((k) => [k, n.get(k)!] as const);
  }, [dentro, vista]);
  // Con texto escrito y sin tarjeta elegida se buscan todos a la vez.
  const lista = (sel ? dentro.filter((t) => !sub || clave2(t) === sub) : q ? base : []);
  const visibles = lista.slice(0, limite);

  return (
    <Marco actual="#/explorar" titulo="Explorar" detalle={`${miles(TODOS.length)} seres. ${conFicha} ya tienen ficha completa; las demás llegan con la fase de su periodo. Elige cómo mirarlos y toca una tarjeta.`}>
      <div className="grid gap-5">
        <div className="grid gap-4 ancho:grid-cols-[minmax(0,1fr)_auto] ancho:items-end">
          <label className="grid gap-1 text-sm font-medium">
            Buscar por nombre o grupo
            <input type="search" value={texto} onChange={(e) => cambiar(() => setTexto(e.target.value))} autoComplete="off" placeholder="Por ejemplo: tiranosaurio, Tyrannosauridae…" className={`h-12 w-full rounded-xl border bg-surface px-3 text-base font-normal ${ENFOQUE}`} />
          </label>
          <label className="flex min-h-12 items-center gap-3 text-sm font-medium">
            <input type="checkbox" checked={soloFicha} onChange={(e) => cambiar(() => setSoloFicha(e.target.checked))} className="size-5 accent-[var(--color-oro)]" />
            Solo los que ya tienen ficha
          </label>
        </div>

        <div role="group" aria-label="Forma de ver" className="flex flex-wrap gap-2 border-b pb-4">
          {VISTAS.map(([v, nombre]) => (
            <Chip key={v} activo={vista === v} onClick={() => cambiar(() => { setVista(v); setSel(null); setSub(null); })}>{nombre}</Chip>
          ))}
        </div>

        {(
          <section aria-label={VISTAS.find(([v]) => v === vista)![1]}>
            <ul className={`grid gap-2.5 ${vista === "az" ? "grid-cols-5 ancho:grid-cols-9" : "grid-cols-2 ancho:grid-cols-3 lg:grid-cols-4"}`}>
              {nivel1.map(([k, n]) => (
                <li key={k} className="grid min-w-0">
                  <button type="button" aria-pressed={sel === k} onClick={() => cambiar(() => { setSel(sel === k ? null : k); setSub(null); })} className={`flex min-h-14 w-full min-w-0 items-center gap-2 rounded-xl border px-3 py-2 text-left ${sel === k ? "border-primary bg-primary text-primary-foreground" : "bg-surface hover:border-oro"} ${ENFOQUE}`}>
                    {vista === "periodo" && <span aria-hidden className="size-3 shrink-0 rounded-full" style={{ background: COLOR[k] }} />}
                    <span className={`min-w-0 flex-1 font-semibold ${vista === "az" ? "text-center font-display text-xl" : "leading-tight"}`}>{k}</span>
                    {vista !== "az" && <span className="text-sm tabular-nums opacity-70">{n}</span>}
                  </button>
                </li>
              ))}
            </ul>
            {!nivel1.length && <p className="rounded-lg border border-dashed p-4 text-text-muted">No hay nada con ese filtro. Quita alguno para ver más.</p>}
          </section>
        )}

        {sel && vista !== "az" && nivel2.length > 1 && (
          <div role="group" aria-label={vista === "periodo" ? "Tipo de ser" : "Periodo"} className="flex flex-wrap gap-2">
            <Chip activo={sub === null} onClick={() => cambiar(() => setSub(null))}>Todos ({dentro.length})</Chip>
            {nivel2.map(([k, n]) => (
              <Chip key={k} activo={sub === k} onClick={() => cambiar(() => setSub(sub === k ? null : k))}>
                {vista === "tipo" && <span aria-hidden className="size-2.5 rounded-full" style={{ background: COLOR[k] }} />}
                {k} <span className="tabular-nums opacity-70">{n}</span>
              </Chip>
            ))}
          </div>
        )}

        {(sel || q) ? (
          <div>
            <p role="status" className="mb-2 text-sm text-text-muted">{miles(lista.length)} {lista.length === 1 ? "resultado" : "resultados"}{sel ? ` en «${sel}»${sub ? ` · ${sub}` : ""}` : ""}</p>
            <ul className="grid grid-cols-1 gap-x-4 ancho:grid-cols-2 lg:grid-cols-3">
              {visibles.map((t) => {
                const ficha = POR_ID[t.id];
                const contenido = (
                  <>
                    {ficha ? <img src={ficha.foto.mini} alt="" loading="lazy" className="size-10 shrink-0 rounded-full bg-black object-cover" /> : <span aria-hidden className="size-10 shrink-0 rounded-full border border-dashed" />}
                    <span className="min-w-0 leading-tight">
                      <span className="block truncate font-semibold italic">{t.nombre}</span>
                      <span className="flex items-center gap-1.5 text-xs text-text-muted">
                        <span aria-hidden className="size-2 shrink-0 rounded-full" style={{ background: COLOR[capaDe(t.periodo)] }} />
                        <span className="truncate">{t.periodo}{ficha ? "" : " · ficha en preparación"}</span>
                      </span>
                    </span>
                  </>
                );
                return (
                  <li key={t.id} className="min-w-0">
                    {ficha ? <a href={`#/ficha/${t.id}`} className={`flex min-h-14 items-center gap-3 rounded-lg px-1 hover:bg-surface-2 ${ENFOQUE}`}>{contenido}</a> : <div className="flex min-h-14 items-center gap-3 px-1 text-text-muted">{contenido}</div>}
                  </li>
                );
              })}
            </ul>
            {lista.length > visibles.length && (
              <button type="button" onClick={() => setLimite((n) => n + PASO)} className={`mt-4 min-h-12 rounded-xl border px-5 font-medium hover:border-oro ${ENFOQUE}`}>
                Mostrar {Math.min(PASO, lista.length - visibles.length)} más (faltan {miles(lista.length - visibles.length)})
              </button>
            )}
            {!lista.length && <p className="rounded-lg border border-dashed p-4 text-text-muted">No hay nada con ese filtro. Quita alguno para ver más.</p>}
          </div>
        ) : (
          <p className="text-sm text-text-muted">Toca una tarjeta para ver los seres, o escribe arriba para buscar entre todos.</p>
        )}
      </div>
    </Marco>
  );
}
