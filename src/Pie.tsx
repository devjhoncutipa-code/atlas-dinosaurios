import { Marca, SECCIONES } from "./Cabecera";
import { Contenedor } from "./Contenedor";
import { useInstalar } from "./instalar";
import { descargarFotos, detener, soportado, useSinConexion } from "./sinconexion";
import { CAPAS } from "./tarjetas";

const FUENTES = [
  ["Paleobiology Database", "https://paleobiodb.org"],
  ["Wikimedia Commons", "https://commons.wikimedia.org"],
] as const;
const TITULO = "mb-2 text-xs font-semibold tracking-[0.18em] text-oro uppercase";
const ENLACE = "flex min-h-12 items-center rounded-md text-left outline-none hover:text-marco-texto focus-visible:ring-2 focus-visible:ring-oro-claro";

export function Pie({ elegir }: { elegir: (capa: string) => void }) {
  const { puede, instalar } = useInstalar();
  const sc = useSinConexion();
  const BTN = "mt-3 inline-flex min-h-12 items-center rounded-xl border border-oro/50 px-4 font-medium text-oro-claro outline-none hover:bg-white/5 focus-visible:ring-2 focus-visible:ring-oro-claro";
  return (
    <footer id="fuentes" className="border-t border-oro/35 bg-marco pb-[env(safe-area-inset-bottom)] text-sm text-marco-suave">
      <Contenedor className="grid grid-cols-2 gap-8 py-10 ancho:grid-cols-[2fr_1fr_2fr_1fr]">
        <div className="col-span-2 ancho:col-span-1">
          <Marca className="mb-2 text-marco-texto" />
          <p className="max-w-xs">Atlas de dinosaurios y otros seres extintos, en español. Sin anuncios ni cuentas.</p>
          {puede && (
            <button type="button" onClick={instalar} className="mt-3 inline-flex min-h-12 items-center rounded-xl border border-oro/50 px-4 font-medium text-oro-claro outline-none hover:bg-white/5 focus-visible:ring-2 focus-visible:ring-oro-claro">
              Instalar la app
            </button>
          )}
          {soportado() && (
            <div className="mt-3" aria-live="polite">
              {sc.fase === "descargando" ? (
                <>
                  <p>Guardando fotos: {sc.hechas} de {sc.total}…</p>
                  <progress max={sc.total} value={sc.hechas} className="mt-1 w-full max-w-xs" aria-label="Fotos guardadas" />
                  <button type="button" onClick={detener} className={BTN}>Detener</button>
                </>
              ) : sc.fase === "listo" ? (
                <p>Listo: las fotos están guardadas para usar sin internet.</p>
              ) : (
                <>
                  <button type="button" onClick={() => void descargarFotos()} className={BTN}>Guardar las fotos para usar sin internet</button>
                  <p className="mt-1 max-w-xs text-xs">Ocupa unos 85 MB. {sc.fase === "error" ? "Faltaron algunas fotos: vuelve a intentarlo." : "Se puede detener y seguir después."}</p>
                </>
              )}
            </div>
          )}
        </div>
        <nav aria-label="Pie de página">
          <p className={TITULO}>Explorar</p>
          <ul>
            {SECCIONES.map(([ruta, nombre]) => (
              <li key={ruta}>
                <a href={ruta} className={ENLACE}>
                  {nombre}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label="Periodos" className="order-last col-span-2 ancho:order-none ancho:col-span-1">
          <p className={TITULO}>Periodos</p>
          <ul className="grid grid-cols-2 gap-x-4">
            {CAPAS.map((c) => (
              <li key={c.nombre}>
                <button type="button" onClick={() => elegir(c.nombre)} className={ENLACE}>
                  {c.nombre}
                </button>
              </li>
            ))}
          </ul>
        </nav>
        <div>
          <p className={TITULO}>Fuentes</p>
          <ul>
            {FUENTES.map(([nombre, url]) => (
              <li key={nombre}>
                <a href={url} target="_blank" rel="noopener noreferrer" className={ENLACE}>
                  {nombre}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </Contenedor>
    </footer>
  );
}
