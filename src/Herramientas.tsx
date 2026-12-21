// Herramientas: ser del día, tamaño frente a una persona y «Mi bitácora». Ruta «#/herramientas».
import { BookmarkX } from "lucide-react";
import { useState } from "react";
import { BITACORA, quitar } from "./bitacora";
import { Marco } from "./Marco";
import { CAPAS, capaDe, TARJETAS, type Tarjeta } from "./tarjetas";

const ENFOQUE = "outline-none focus-visible:ring-[3px] focus-visible:ring-oro/50";
const num = (n: number) => n.toLocaleString("es", { maximumFractionDigits: 2 });
const COLOR = Object.fromEntries(CAPAS.map((c) => [c.nombre, c.color]));
const CON_FICHA = TARJETAS.filter((t) => t.ficha && t.imagenes?.length);
/** Solo seres con una medida en metros y con fuente (regla del proyecto). */
const CON_TAMANO = CON_FICHA.filter((t) => t.ficha!.tamano && t.ficha!.tamano.unidad === "m" && t.ficha!.tamano.fuente?.url).sort((a, b) => a.nombre.localeCompare(b.nombre, "en"));
const PERSONA = 1.7;

/** El mismo ser durante todo el día (hora local). */
export function serDelDia(fecha = new Date()): Tarjeta {
  const dia = Math.floor((Date.UTC(fecha.getFullYear(), fecha.getMonth(), fecha.getDate())) / 86400000);
  return CON_FICHA[(dia * 7919) % CON_FICHA.length]!;
}

function Dia() {
  const t = serDelDia();
  const im = t.imagenes![0]!;
  return (
    <section aria-labelledby="dia" className="rounded-2xl border bg-surface p-4">
      <h2 id="dia" className="font-display text-xl font-bold">Ser del día</h2>
      <p className="text-sm text-text-muted">Cambia cada día, a medianoche de tu hora.</p>
      <a href={`#/ficha/${t.id}`} className={`mt-3 grid gap-3 rounded-xl sm:grid-cols-[14rem_1fr] ${ENFOQUE}`}>
        <img src={im.src} alt={`${im.tipo === "interpretacion" ? "Interpretación artística" : "Imagen"}: ${t.nombre}`} className="h-44 w-full rounded-lg bg-black object-contain" />
        <span className="grid content-center gap-1">
          <span className="text-2xl font-bold italic">{t.nombre}</span>
          <span className="text-sm text-text-muted">{t.periodo} · {t.grupo}</span>
          <span className="text-sm">{t.ficha!.resumen}</span>
          <span className="text-sm font-medium text-gold-text underline">Leer la ficha</span>
        </span>
      </a>
    </section>
  );
}

function Tamano() {
  const [ids, setIds] = useState<string[]>(() => ["tyrannosaurus", "stegosaurus"].filter((i) => CON_TAMANO.some((t) => t.id === i)));
  const elegidos = ids.map((i) => CON_TAMANO.find((t) => t.id === i)!).filter(Boolean);
  const max = Math.max(PERSONA * 1.2, ...elegidos.map((t) => t.ficha!.tamano!.max));
  const paso = max > 20 ? 5 : max > 8 ? 2 : 1;
  const marcas = Array.from({ length: Math.floor(max / paso) + 1 }, (_, i) => i * paso);
  const pct = (v: number) => `${(100 * v) / max}%`;
  const filas: { clave: string; nombre: string; min: number; max: number; medida: string; color: string; fuente?: { titulo: string; url: string } }[] = [
    { clave: "persona", nombre: "Persona adulta (referencia)", min: PERSONA, max: PERSONA, medida: "alto", color: "#9ca3af" },
    ...elegidos.map((t) => ({ clave: t.id, nombre: t.nombre, min: t.ficha!.tamano!.min, max: t.ficha!.tamano!.max, medida: t.ficha!.tamano!.medida ?? "largo", color: COLOR[capaDe(t.periodo)]!, fuente: t.ficha!.tamano!.fuente })),
  ];
  return (
    <section aria-labelledby="tam" className="rounded-2xl border bg-surface p-4">
      <h2 id="tam" className="font-display text-xl font-bold">Tamaño frente a una persona</h2>
      <p className="text-sm text-text-muted">Solo seres con una medida en metros y con fuente (son {CON_TAMANO.length}). Las barras no son dibujos: solo miden. «Largo», «alto» y «envergadura» no son la misma medida, por eso se rotulan.</p>
      <div className="mt-3 grid gap-2 sm:grid-cols-3">
        {[0, 1, 2].map((k) => (
          <label key={k} className="grid gap-1 text-sm font-medium">
            {k === 0 ? "Ser 1" : k === 1 ? "Ser 2" : "Ser 3 (opcional)"}
            <select value={ids[k] ?? ""} onChange={(e) => setIds((a) => { const b = [...a]; if (e.target.value) b[k] = e.target.value; else b.splice(k, 1); return b.filter(Boolean); })} className={`min-h-12 w-full min-w-0 rounded-lg border bg-surface px-3 ${ENFOQUE}`}>
              <option value="">{k === 0 ? "Elige…" : "Ninguno"}</option>
              {CON_TAMANO.map((t) => <option key={t.id} value={t.id}>{t.nombre}</option>)}
            </select>
          </label>
        ))}
      </div>
      <ul className="mt-4 grid gap-3" aria-label="Comparación de tamaños">
        {filas.map((f) => (
          <li key={f.clave}>
            <p className="flex flex-wrap justify-between gap-2 text-sm">
              <span className="font-medium italic">{f.nombre}</span>
              <span>{f.min === f.max ? `${num(f.min)} m` : `${num(f.min)} a ${num(f.max)} m`} de {f.medida}{f.min !== f.max && f.max > PERSONA ? ` (${num(f.max / PERSONA)} veces una persona, como máximo)` : f.max > PERSONA ? ` (${num(f.max / PERSONA)} veces una persona)` : ""}</span>
            </p>
            <div className="relative mt-1 h-4 rounded-full bg-surface-2" role="img" aria-label={`${f.nombre}: ${num(f.max)} metros como máximo`}>
              <div className="absolute inset-y-0 left-0 rounded-full opacity-40" style={{ width: pct(f.max), background: f.color }} />
              <div className="absolute inset-y-0 left-0 rounded-full" style={{ width: pct(f.min), background: f.color }} />
            </div>
            {f.fuente && <a href={f.fuente.url} target="_blank" rel="noopener noreferrer" className="text-xs text-text-muted underline">Fuente: {f.fuente.titulo}</a>}
          </li>
        ))}
      </ul>
      <div className="relative mt-3 h-5 text-[0.7rem] text-text-muted" aria-hidden>
        {marcas.map((m) => <span key={m} className="absolute -translate-x-1/2" style={{ left: pct(m) }}>{m} m</span>)}
      </div>
      <p className="mt-1 text-xs text-text-muted">La parte clara es el rango entre la medida mínima y la máxima de las fuentes.</p>
    </section>
  );
}

function MiBitacora() {
  const b = BITACORA.usar();
  const lista = Object.entries(b.guardados).map(([id, f]) => ({ t: TARJETAS.find((x) => x.id === id), id, f })).sort((a, b) => b.f.localeCompare(a.f));
  const porCapa = CAPAS.map((c) => [c.nombre, lista.filter((x) => x.t && capaDe(x.t.periodo) === c.nombre).length] as const).filter(([, n]) => n > 0);
  return (
    <section aria-labelledby="bit" className="rounded-2xl border bg-surface p-4">
      <h2 id="bit" className="font-display text-xl font-bold">Mi bitácora</h2>
      <p className="text-sm text-text-muted">Los seres que guardaste desde su ficha (botón «Guardar en mi bitácora»). Se queda solo en este navegador.</p>
      {lista.length === 0 ? (
        <p className="mt-3 text-sm">Aún no guardaste ninguno. Abre una <a href="#/explorar" className="underline">ficha</a> y guárdala.</p>
      ) : (
        <>
          <p className="mt-3 text-sm">{lista.length} {lista.length === 1 ? "guardado" : "guardados"}{porCapa.length ? ": " + porCapa.map(([n, c]) => `${n} ${c}`).join(", ") : ""}.</p>
          <ul className="mt-2 grid gap-1 sm:grid-cols-2">
            {lista.map(({ t, id, f }) => (
              <li key={id} className="flex items-center justify-between gap-2 rounded-lg border px-2">
                {t ? <a href={`#/ficha/${id}`} className={`flex min-h-12 flex-1 items-center gap-2 rounded-md ${ENFOQUE}`}><img src={t.foto.mini} alt="" className="size-9 rounded bg-black object-cover" /><span><span className="font-medium italic">{t.nombre}</span><span className="block text-xs text-text-muted">{t.periodo} · guardado el {new Date(f).toLocaleDateString("es")}</span></span></a> : <span className="text-text-muted">{id} (ya no está en el atlas)</span>}
                <button onClick={() => quitar(id)} aria-label={`Quitar ${t?.nombre ?? id} de mi bitácora`} className={`grid size-12 place-items-center rounded-lg border ${ENFOQUE}`}><BookmarkX aria-hidden className="size-4" /></button>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}

export function Herramientas() {
  return (
    <Marco actual="#/herramientas" titulo="Herramientas" detalle="Un ser cada día, una regla para medir contra una persona y tu propia bitácora.">
      <div className="grid gap-6">
        <Dia />
        <Tamano />
        <MiBitacora />
      </div>
    </Marco>
  );
}

