import { Menu, Monitor, Moon, Search, Sun, X, type LucideIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { Contenedor } from "./Contenedor";
import { LogoCraneo } from "./LogoCraneo";
import indice from "./datos/indice.json";
import { POR_ID, TARJETAS } from "./tarjetas";

const ENFOQUE = "outline-none focus-visible:ring-2 focus-visible:ring-oro-claro";
export const SECCIONES = [
  ["#/", "Inicio"],
  ["#excavacion", "Excavación"],
  ["#/explorar", "Explorar"],
  ["#/globo", "Globo"],
  ["#/juegos", "Juegos"],
  ["#/herramientas", "Herramientas"],
  ["#/acerca", "Fuentes"],
] as const;

export function Marca({ className = "" }: { className?: string }) {
  return (
    <span className={`flex items-center gap-2.5 font-display text-2xl font-bold whitespace-nowrap max-[24rem]:gap-2 max-[24rem]:text-xl ${className}`}>
      <LogoCraneo className="h-8 w-11 shrink-0" />
      Atlas de Dinosaurios
    </span>
  );
}

type Tema = "claro" | "oscuro" | "sistema";
const TEMAS: [Tema, string, LucideIcon][] = [
  ["claro", "Claro", Sun],
  ["oscuro", "Oscuro", Moon],
  ["sistema", "Sistema", Monitor],
];
const CLAVE = "atlas-dinos:tema";

function leerTema(): Tema {
  try {
    const t = localStorage.getItem(CLAVE);
    return t === "claro" || t === "sistema" ? t : "oscuro";
  } catch {
    return "oscuro";
  }
}

function useTema() {
  const [tema, setTema] = useState(leerTema);
  useEffect(() => {
    const sistema = matchMedia("(prefers-color-scheme: dark)");
    const aplicar = () =>
      document.documentElement.classList.toggle("dark", tema === "oscuro" || (tema === "sistema" && sistema.matches));
    aplicar();
    try {
      localStorage.setItem(CLAVE, tema);
    } catch {
      /* sin almacenamiento: se usa solo en esta visita */
    }
    sistema.addEventListener("change", aplicar);
    return () => sistema.removeEventListener("change", aplicar);
  }, [tema]);
  return [tema, setTema] as const;
}

function BotonesTema({ tema, cambiar, compacto }: { tema: Tema; cambiar: (t: Tema) => void; compacto?: boolean }) {
  return (
    <div role="group" aria-label="Tema de color" className={`flex rounded-xl border border-oro/40 p-0.5 ${compacto ? "" : "w-full"}`}>
      {TEMAS.map(([id, nombre, Icono]) => (
        <button
          key={id}
          type="button"
          aria-pressed={id === tema}
          aria-label={compacto ? `Tema ${nombre.toLowerCase()}` : undefined}
          title={compacto ? nombre : undefined}
          onClick={() => cambiar(id)}
          className={`flex min-h-12 min-w-12 items-center justify-center gap-2 rounded-md text-sm font-medium ${ENFOQUE} ${compacto ? "" : "flex-1"} ${id === tema ? "bg-oro text-marco" : "text-marco-suave"}`}
        >
          <Icono aria-hidden className="size-5" />
          {!compacto && nombre}
        </button>
      ))}
    </div>
  );
}

// Otros nombres con los que se suele buscar.
const ALIAS: Record<string, string> = { stegosaurus: "estegosaurio", triceratops: "tricerátops", velociraptor: "velociraptor", diplodocus: "diplodoco", spinosaurus: "espinosaurio",  tyrannosaurus: "t. rex tiranosaurio", mammuthus: "mamut", allosaurus: "alosaurio", phacops: "trilobite", titanoboa: "serpiente" };

const limpio = (t: string) => t.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

/** Todo lo que se puede buscar: primero los que ya tienen ficha, después el resto del registro. */
export interface Hallazgo { id: string; nombre: string; periodo: string; grupo?: string; dino?: boolean }
export const TODOS: Hallazgo[] = [
  ...TARJETAS.map((t) => ({ id: t.id, nombre: t.nombre, periodo: t.periodo, grupo: t.grupo, dino: t.dino })),
  ...(indice as [string, string, string, string][]).filter(([id]) => !POR_ID[id]).map(([id, nombre, periodo, grupo]) => ({ id, nombre, periodo, grupo, dino: true })),
];

function Buscador({ elegir, className }: { elegir: (id: string) => void; className: string }) {
  const [texto, setTexto] = useState("");
  const q = limpio(texto.trim());
  const todos = q ? TODOS.filter((e) => [e.nombre, e.grupo ?? "", e.periodo, ALIAS[e.id] ?? ""].some((t) => limpio(t).includes(q))) : [];
  const resultados = todos.slice(0, 12);
  const ir = (id: string) => {
    setTexto("");
    elegir(id);
  };
  return (
    <form
      role="search"
      className={`relative ${className}`}
      onSubmit={(ev) => {
        ev.preventDefault();
        const primero = resultados.find((r) => POR_ID[r.id]);
        if (primero) ir(primero.id);
      }}
    >
      <Search aria-hidden className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-marco-suave" />
      <input
        type="search"
        aria-label="Buscar un fósil"
        placeholder="Buscar un fósil…"
        autoComplete="off"
        value={texto}
        onChange={(ev) => setTexto(ev.target.value)}
        onKeyDown={(ev) => ev.key === "Escape" && setTexto("")}
        className={`h-12 w-full rounded-xl border border-oro/40 bg-white/5 pr-3 pl-9 text-base text-marco-texto placeholder:text-marco-suave ${ENFOQUE}`}
      />
      {q && (
        <ul className="absolute top-full right-0 z-40 mt-1 w-full min-w-[min(20rem,92vw)] max-h-[60dvh] overflow-y-auto rounded-xl border bg-surface py-1 text-text shadow-xl">
          {resultados.map((e) => {
            const t = POR_ID[e.id];
            return (
              <li key={e.id}>
                {t ? (
                  <button type="button" onClick={() => ir(e.id)} className={`flex min-h-12 w-full items-center gap-3 px-3 text-left hover:bg-surface-2 ${ENFOQUE}`}>
                    <img src={t.foto.mini} alt="" className="size-8 shrink-0 rounded-full bg-black object-cover" />
                    <span className="leading-tight">
                      <span className="block font-semibold italic">{e.nombre}</span>
                      <span className="block text-xs text-text-muted">{e.grupo ?? e.periodo}</span>
                    </span>
                  </button>
                ) : (
                  <div className="flex min-h-12 items-center gap-3 px-3 text-text-muted">
                    <span aria-hidden className="size-8 shrink-0 rounded-full border border-dashed" />
                    <span className="leading-tight">
                      <span className="block font-semibold italic">{e.nombre}</span>
                      <span className="block text-xs">Ficha en preparación · {e.periodo}</span>
                    </span>
                  </div>
                )}
              </li>
            );
          })}
          {todos.length > resultados.length && (
            <li className="border-t px-3 py-2 text-xs text-text-muted">
              Hay {todos.length - resultados.length} más.{" "}
              <a href="#/explorar" onClick={() => setTexto("")} className="text-gold-text underline">
                Verlos en Explorar
              </a>
            </li>
          )}
          {!resultados.length && <li className="px-3 py-3 text-sm text-text-muted">No encontré ese nombre. Prueba con otro.</li>}
        </ul>
      )}
    </form>
  );
}

export function Cabecera({ elegir, actual = "#/" }: { elegir: (id: string) => void; actual?: string }) {
  const [tema, cambiar] = useTema();
  const [abierto, setAbierto] = useState(false);
  const enlaces = (clase: (activo: boolean) => string) =>
    SECCIONES.map(([ruta, nombre]) => (
      <a key={ruta} href={ruta} onClick={() => setAbierto(false)} className={`${ENFOQUE} ${clase(ruta === actual)}`}>
        {nombre}
      </a>
    ));
  const saltar = () => {
    const m = document.querySelector("main");
    m?.setAttribute("tabindex", "-1");
    m?.focus();
    m?.scrollIntoView();
  };
  return (
    <>
    <button type="button" onClick={saltar} className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-4 focus:py-3 focus:font-medium focus:text-primary-foreground">
      Saltar al contenido
    </button>
    <header className="border-b border-oro/35 bg-marco pt-[env(safe-area-inset-top)] text-marco-texto">
      <Contenedor className="flex flex-wrap items-center gap-x-3 gap-y-2 py-2.5 min-[90rem]:flex-nowrap min-[90rem]:gap-x-4">
        <a href="#/" className={`mr-auto rounded-md ancho:mr-0 ${ENFOQUE}`}>
          <Marca className="min-h-12" />
        </a>
        <nav aria-label="Secciones" className="hidden gap-1 ancho:order-last ancho:flex ancho:w-full ancho:justify-center min-[90rem]:order-none min-[90rem]:mr-auto min-[90rem]:w-auto min-[90rem]:justify-start">
          {enlaces((activo) =>
            `flex min-h-12 items-center border-b px-2 text-sm font-medium lg:px-3 ${activo ? "border-oro text-oro-claro" : "border-transparent text-marco-suave hover:text-marco-texto"}`,
          )}
        </nav>
        <Buscador elegir={elegir} className="order-last w-full ancho:order-none ancho:w-auto ancho:flex-1 min-[90rem]:w-56 min-[90rem]:flex-none" />
        <div className="hidden ancho:block">
          <BotonesTema tema={tema} cambiar={cambiar} compacto />
        </div>
        <button
          type="button"
          onClick={() => setAbierto(!abierto)}
          aria-expanded={abierto}
          aria-label={abierto ? "Cerrar el menú" : "Abrir el menú"}
          className={`grid size-12 place-items-center rounded-xl border border-oro/40 text-oro ancho:hidden ${ENFOQUE}`}
        >
          {abierto ? <X aria-hidden /> : <Menu aria-hidden />}
        </button>
      </Contenedor>
      {abierto && (
        <div className="border-t border-oro/20 pb-4 ancho:hidden">
          <Contenedor className="grid gap-3 pt-2">
            <nav aria-label="Secciones" className="grid">
              {enlaces(() => "flex min-h-12 items-center border-b border-oro/15 text-base font-medium")}
            </nav>
            <BotonesTema tema={tema} cambiar={cambiar} />
          </Contenedor>
        </div>
      )}
    </header>
    </>
  );
}
