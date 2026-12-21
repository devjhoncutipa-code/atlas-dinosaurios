// Dos pantallas, elegidas por la parte del enlace después de «#»: la portada (Excavación) y la ficha completa «#/ficha/<id>».
import { lazy, Suspense, useEffect, useState } from "react";
import { Explorar } from "./Explorar";
import { Inicio } from "./Inicio";
import { Portada } from "./Portada";
import { cargarCompleto, POR_ID } from "./tarjetas";

const Acerca = lazy(() => cargarCompleto().then(() => import("./Acerca")).then((m) => ({ default: m.Acerca })));
const FichaPagina = lazy(() => cargarCompleto().then(() => import("./FichaPagina")).then((m) => ({ default: m.FichaPagina })));
const Juegos = lazy(() => cargarCompleto().then(() => import("./Juegos")).then((m) => ({ default: m.Juegos })));
const Herramientas = lazy(() => cargarCompleto().then(() => import("./Herramientas")).then((m) => ({ default: m.Herramientas })));
const Globo = lazy(() => import("./Globo").then((m) => ({ default: m.Globo })));

const TITULO = document.title;

export function App() {
  const [hash, setHash] = useState(location.hash);
  useEffect(() => {
    const f = () => setHash(location.hash);
    addEventListener("hashchange", f);
    return () => removeEventListener("hashchange", f);
  }, []);
  const id = /^#\/ficha\/([\w-]+)/.exec(hash)?.[1];
  const t = id ? POR_ID[id] : undefined;
  const globo = /^#\/globo(?:\/([A-Z]{2}))?$/.exec(hash);
  const juegos = /^#\/juegos(?:\/([a-z]+))?(?:\/(\d))?$/.exec(hash);
  const herr = hash === "#/herramientas";
  const pagina = herr ? "Herramientas" : juegos ? "Juegos" : globo ? "Globo" : hash === "#/explorar" ? "Explorar" : hash === "#/acerca" ? "Fuentes y límites" : undefined;

  useEffect(() => {
    if (id || pagina) {
      document.title = `${id ? (t?.nombre ?? "Ficha no encontrada") : pagina} · ${TITULO}`;
      if (!globo) window.scrollTo(0, 0);
      return;
    }
    document.title = /^#(excavacion|capa-)/.test(hash) ? `Excavación · ${TITULO}` : TITULO;
    // Al volver de una ficha, ir al lugar que pide el enlace (#excavacion, #capa-Triásico…).
    let destino: HTMLElement | null = null;
    try {
      destino = hash.length > 1 && hash !== "#excavacion" ? document.getElementById(decodeURIComponent(hash.slice(1))) : null;
    } catch {
      /* enlace mal escrito (por ejemplo «#%E0%A4%A»): se queda arriba */
    }
    if (destino) destino.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [hash, id, t, pagina, globo]);

  const cargando = <p role="status" className="p-8 text-center text-text-muted">Cargando…</p>;
  if (id) return <Suspense fallback={cargando}><FichaPagina key={id} t={t} /></Suspense>;
  if (herr) return <Suspense fallback={<p role="status" className="p-8 text-center text-text-muted">Cargando…</p>}><Herramientas /></Suspense>;
  if (juegos) return <Suspense fallback={<p role="status" className="p-8 text-center text-text-muted">Cargando…</p>}><Juegos reto={juegos[1]} nivel={juegos[2] ? Number(juegos[2]) : undefined} /></Suspense>;
  if (globo) return <Suspense fallback={<p role="status" className="p-8 text-center text-text-muted">Cargando el globo…</p>}><Globo pais={globo[1]} /></Suspense>;
  if (hash === "#/explorar") return <Explorar />;
  if (hash === "#/acerca") return <Suspense fallback={cargando}><Acerca /></Suspense>;
  if (/^#(excavacion|capa-)/.test(hash)) return <Portada />;
  return <Inicio />;
}
