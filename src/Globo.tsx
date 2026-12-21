// Globo: países coloreados según cuántos seres tienen fósiles hallados allí (por periodo) + panel del país. Ruta «#/globo» y «#/globo/AR».
import { geoCentroid, geoContains, geoGraticule10, geoOrthographic, geoPath } from "d3-geo";
import { Minus, Pause, Play, Plus } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { feature } from "topojson-client";
import type { GeometryCollection, Topology } from "topojson-specification";
import urlMapa from "world-atlas/countries-110m.json?url";
import geo from "./datos/paises-geo.json";
import datos from "./datos/paises.json";
import { Marco } from "./Marco";
import { nombrePais } from "./paises";
import { CAPAS, capaDe } from "./tarjetas";

const ENFOQUE = "outline-none focus-visible:ring-[3px] focus-visible:ring-oro/50";
const PAISES = datos as unknown as Record<string, [string, string, string, number][]>;
const GEO = geo as unknown as Record<string, [string, number, number]>;
const NUM_A_ISO = Object.fromEntries(Object.entries(GEO).map(([iso, [num]]) => [num, iso]));
const COLOR = Object.fromEntries(CAPAS.map((c) => [c.nombre, c.color]));

type Forma = { iso: string | null; geometry: GeoJSON.Geometry };
type Rotacion = [number, number];

/** Verde más intenso cuantos más seres. */
const rampa = (n: number, max: number) => {
  if (n === 0) return "#15191a";
  const t = Math.log(1 + n) / Math.log(1 + max);
  return `hsl(145 ${30 + 40 * t}% ${18 + 42 * t}%)`;
};

export function Globo({ pais }: { pais?: string }) {
  const [capa, setCapa] = useState<string | null>(null);
  const [formas, setFormas] = useState<Forma[] | null>(null);
  const [error, setError] = useState(false);
  const [intento, setIntento] = useState(0);
  const [girando, setGirando] = useState(false);
  const [mas, setMas] = useState(false);
  const lienzo = useRef<HTMLCanvasElement>(null);
  const vista = useRef({ rot: [-60, -15] as Rotacion, k: 1, lado: 480, forma: null as Forma[] | null, sel: pais, capa: null as string | null });
  const pedir = useRef<() => void>(() => {});
  const movido = useRef(false);
  const sinMovimiento = useMemo(() => matchMedia("(prefers-reduced-motion: reduce)").matches, []);

  // Cuántos seres por país en el periodo elegido.
  const cuenta = useMemo(() => {
    const c: Record<string, number> = {};
    for (const [iso, l] of Object.entries(PAISES)) c[iso] = capa ? l.filter((x) => capaDe(x[2]) === capa).length : l.length;
    return c;
  }, [capa]);
  const maximo = useMemo(() => Math.max(1, ...Object.values(cuenta)), [cuenta]);
  const conHallazgos = Object.values(cuenta).filter((n) => n > 0).length;

  useEffect(() => {
    let vigente = true;
    setError(false);
    fetch(urlMapa)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((topo: Topology) => {
        const fs = feature(topo, topo.objects.countries as GeometryCollection).features as unknown as { id?: string; geometry: GeoJSON.Geometry }[];
        if (vigente) setFormas(fs.map((f) => ({ iso: NUM_A_ISO[String(f.id).padStart(3, "0")] ?? null, geometry: f.geometry })));
      })
      .catch(() => vigente && setError(true));
    return () => {
      vigente = false;
    };
  }, [intento]);

  vista.current.forma = formas;
  vista.current.sel = pais;
  vista.current.capa = capa;

  // Dibujo.
  useEffect(() => {
    const cv = lienzo.current;
    if (!cv) return;
    let marco = 0;
    const dibujar = () => {
      marco = 0;
      const v = vista.current, ctx = cv.getContext("2d");
      if (!ctx) return;
      const dpr = devicePixelRatio || 1, L = v.lado;
      if (cv.width !== Math.round(L * dpr)) { cv.width = Math.round(L * dpr); cv.height = Math.round(L * dpr); }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, L, L);
      const proy = geoOrthographic().translate([L / 2, L / 2]).scale((L / 2 - 6) * v.k).rotate([v.rot[0], v.rot[1]]).clipAngle(90);
      const ruta = geoPath(proy, ctx);
      const r = proy.scale();
      const mar = ctx.createRadialGradient(L * 0.38, L * 0.35, r * 0.1, L / 2, L / 2, r);
      mar.addColorStop(0, "#10201a"); mar.addColorStop(1, "#050807");
      ctx.beginPath(); ruta({ type: "Sphere" }); ctx.fillStyle = mar; ctx.fill();
      ctx.beginPath(); ruta(geoGraticule10()); ctx.strokeStyle = "rgba(90,200,130,0.12)"; ctx.lineWidth = 0.6; ctx.stroke();
      for (const f of v.forma ?? []) {
        const n = f.iso ? (PAISES[f.iso] ? (v.capa ? PAISES[f.iso]!.filter((x) => capaDe(x[2]) === v.capa).length : PAISES[f.iso]!.length) : 0) : 0;
        ctx.beginPath(); ruta(f.geometry);
        ctx.fillStyle = rampa(n, maximo); ctx.fill();
        ctx.strokeStyle = f.iso && f.iso === v.sel ? "#e8fff0" : "rgba(0,0,0,0.55)";
        ctx.lineWidth = f.iso && f.iso === v.sel ? 2 : 0.6; ctx.stroke();
      }
      // Puntos para países con hallazgos que el mapa no dibuja (islas, territorios).
      const dibujados = new Set((v.forma ?? []).map((f) => f.iso));
      for (const [iso, [, lat, lon]] of Object.entries(GEO)) {
        if (dibujados.has(iso) && v.forma) continue;
        const n = PAISES[iso] ? (v.capa ? PAISES[iso]!.filter((x) => capaDe(x[2]) === v.capa).length : PAISES[iso]!.length) : 0;
        if (!n) continue;
        const p = proy([lon, lat]);
        if (!p || geoDistancia(v.rot, [lon, lat]) > Math.PI / 2) continue;
        ctx.beginPath(); ctx.arc(p[0], p[1], iso === v.sel ? 7 : 4.5, 0, 7);
        ctx.fillStyle = rampa(n, maximo); ctx.fill(); ctx.strokeStyle = iso === v.sel ? "#e8fff0" : "#9be9b7"; ctx.lineWidth = 1.2; ctx.stroke();
      }
      ctx.beginPath(); ruta({ type: "Sphere" }); ctx.strokeStyle = "rgba(120,230,160,0.55)"; ctx.lineWidth = 1.2; ctx.stroke();
    };
    pedir.current = () => { if (!marco) marco = requestAnimationFrame(dibujar); };
    pedir.current();
    return () => cancelAnimationFrame(marco);
  }, [formas, capa, pais, maximo]);

  // Tamaño según el ancho disponible.
  useEffect(() => {
    const cv = lienzo.current!;
    const medir = () => { vista.current.lado = Math.max(240, Math.min(640, cv.parentElement!.clientWidth, Math.round(innerHeight * 0.78))); cv.style.width = cv.style.height = `${vista.current.lado}px`; pedir.current(); };
    medir();
    const o = new ResizeObserver(medir); o.observe(cv.parentElement!); addEventListener("resize", medir);
    return () => { o.disconnect(); removeEventListener("resize", medir); };
  }, []);

  // Giro automático (no si la persona prefiere menos movimiento).
  useEffect(() => {
    if (!girando) return;
    let id = 0, t0 = performance.now();
    const paso = (t: number) => { vista.current.rot = [vista.current.rot[0] + (t - t0) * 0.012, vista.current.rot[1]]; t0 = t; pedir.current(); id = requestAnimationFrame(paso); };
    id = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(id);
  }, [girando]);

  // Ir al país elegido.
  useEffect(() => {
    if (!pais || !GEO[pais]) return;
    const f = formas?.find((x) => x.iso === pais);
    const c = f ? (geoCentroid(f.geometry as never) as [number, number]) : ([GEO[pais]![2], GEO[pais]![1]] as [number, number]);
    setGirando(false);
    const meta: Rotacion = [-c[0], -c[1]];
    const ini = vista.current.rot;
    if (sinMovimiento) { vista.current.rot = meta; pedir.current(); return; }
    let t0 = 0, id = 0;
    let d = ((meta[0] - ini[0] + 540) % 360) - 180;
    const paso = (t: number) => {
      t0 ||= t;
      const u = Math.min(1, (t - t0) / 700), e = 1 - (1 - u) ** 3;
      vista.current.rot = [ini[0] + d * e, ini[1] + (meta[1] - ini[1]) * e];
      pedir.current();
      if (u < 1) id = requestAnimationFrame(paso);
    };
    id = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(id);
  }, [pais, formas === null, sinMovimiento]);

  // Arrastrar, rueda, teclas y toque.
  useEffect(() => {
    const cv = lienzo.current!;
    let ult: [number, number] | null = null, inicio: [number, number] = [0, 0];
    const bajar = (e: PointerEvent) => { ult = [e.clientX, e.clientY]; inicio = ult; movido.current = false; cv.setPointerCapture(e.pointerId); };
    const mover = (e: PointerEvent) => {
      if (!ult) return;
      const dx = e.clientX - ult[0], dy = e.clientY - ult[1];
      if (Math.hypot(e.clientX - inicio[0], e.clientY - inicio[1]) > 5) movido.current = true;
      ult = [e.clientX, e.clientY];
      const v = vista.current, f = 0.35 / v.k;
      v.rot = [v.rot[0] + dx * f, Math.max(-85, Math.min(85, v.rot[1] - dy * f))];
      setGirando(false); pedir.current();
    };
    const soltar = (e: PointerEvent) => {
      ult = null;
      if (movido.current) return;
      const pais = paisEn(vista.current, e.clientX - cv.getBoundingClientRect().left, e.clientY - cv.getBoundingClientRect().top);
      if (pais) location.hash = `#/globo/${pais}`;
    };
    const rueda = (e: WheelEvent) => { e.preventDefault(); zoom(e.deltaY < 0 ? 1.15 : 1 / 1.15); };
    const tecla = (e: KeyboardEvent) => {
      const v = vista.current, paso = 10 / v.k;
      if (e.key === "ArrowLeft") v.rot = [v.rot[0] + paso, v.rot[1]];
      else if (e.key === "ArrowRight") v.rot = [v.rot[0] - paso, v.rot[1]];
      else if (e.key === "ArrowUp") v.rot = [v.rot[0], Math.min(85, v.rot[1] + paso)];
      else if (e.key === "ArrowDown") v.rot = [v.rot[0], Math.max(-85, v.rot[1] - paso)];
      else if (e.key === "+" || e.key === "=") zoom(1.25);
      else if (e.key === "-") zoom(1 / 1.25);
      else return;
      e.preventDefault(); setGirando(false); pedir.current();
    };
    cv.addEventListener("pointerdown", bajar); cv.addEventListener("pointermove", mover); cv.addEventListener("pointerup", soltar);
    cv.addEventListener("wheel", rueda, { passive: false }); cv.addEventListener("keydown", tecla);
    return () => { cv.removeEventListener("pointerdown", bajar); cv.removeEventListener("pointermove", mover); cv.removeEventListener("pointerup", soltar); cv.removeEventListener("wheel", rueda); cv.removeEventListener("keydown", tecla); };
  }, []);

  const zoom = (f: number) => { vista.current.k = Math.max(0.8, Math.min(6, vista.current.k * f)); pedir.current(); };
  const lista = pais ? (PAISES[pais] ?? []) : [];
  const delPeriodo = capa ? lista.filter((x) => capaDe(x[2]) === capa) : lista;
  const porCapa = CAPAS.map((c) => [c.nombre, lista.filter((x) => capaDe(x[2]) === c.nombre).length] as const).filter(([, n]) => n > 0);
  const maxCapa = Math.max(1, ...porCapa.map(([, n]) => n));
  const orden = useMemo(() => Object.keys(PAISES).sort((a, b) => nombrePais(a).localeCompare(nombrePais(b), "es")), []);
  useEffect(() => setMas(false), [pais, capa]);
  const visibles = mas ? delPeriodo : delPeriodo.slice(0, 40);

  return (
    <Marco actual="#/globo" titulo="Globo" detalle={`${conHallazgos} países con fósiles hallados${capa ? ` en el ${capa}` : ""}. Toca un país o elígelo en la lista.`}>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,640px)_minmax(0,1fr)]">
        <div className="grid content-start justify-items-center gap-3 lg:sticky lg:top-4 lg:self-start">
          <div className="relative w-full max-w-[640px]">
            <canvas ref={lienzo} tabIndex={0} role="application" aria-label="Globo terráqueo. Flechas para girar, más y menos para acercar. También puedes elegir un país en la lista." className={`mx-auto block touch-none cursor-grab rounded-full ${ENFOQUE}`} />
            {!formas && (
              <p role="status" className="absolute inset-0 grid place-content-center justify-items-center gap-3 text-center text-text-muted">
                {error ? "No se pudo cargar el mapa." : "Cargando el globo…"}
                {error && <button onClick={() => setIntento((n) => n + 1)} className={`min-h-12 rounded-lg border px-4 ${ENFOQUE}`}>Reintentar</button>}
              </p>
            )}
          </div>
          <div role="group" aria-label="Controles del globo" className="flex flex-wrap justify-center gap-2">
            <button aria-label="Alejar" onClick={() => zoom(1 / 1.3)} className={`grid size-12 place-items-center rounded-lg border ${ENFOQUE}`}><Minus aria-hidden /></button>
            <button aria-label="Acercar" onClick={() => zoom(1.3)} className={`grid size-12 place-items-center rounded-lg border ${ENFOQUE}`}><Plus aria-hidden /></button>
            {!sinMovimiento && (
              <button onClick={() => setGirando((g) => !g)} className={`flex min-h-12 items-center gap-2 rounded-lg border px-4 ${ENFOQUE}`}>
                {girando ? <Pause aria-hidden className="size-4" /> : <Play aria-hidden className="size-4" />}
                {girando ? "Pausar" : "Girar"}
              </button>
            )}
          </div>
          <p className="flex items-center gap-2 text-xs text-text-muted" aria-hidden>
            Pocos <span className="h-2 w-24 rounded-full" style={{ background: `linear-gradient(90deg, ${rampa(1, maximo)}, ${rampa(maximo, maximo)})` }} /> Muchos ({maximo})
          </p>
        </div>

        <div className="grid content-start gap-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="grid gap-1 text-sm font-medium">
              País
              <select value={pais ?? ""} onChange={(e) => (location.hash = e.target.value ? `#/globo/${e.target.value}` : "#/globo")} className={`min-h-12 w-full min-w-0 rounded-lg border bg-surface px-3 ${ENFOQUE}`}>
                <option value="">Todos los países</option>
                {orden.map((iso) => <option key={iso} value={iso}>{nombrePais(iso)} ({PAISES[iso]!.length})</option>)}
              </select>
            </label>
            <label className="grid gap-1 text-sm font-medium">
              Periodo
              <select value={capa ?? ""} onChange={(e) => setCapa(e.target.value || null)} className={`min-h-12 w-full min-w-0 rounded-lg border bg-surface px-3 ${ENFOQUE}`}>
                <option value="">Todos los periodos</option>
                {CAPAS.map((c) => <option key={c.nombre} value={c.nombre}>{c.nombre}</option>)}
              </select>
            </label>
          </div>

          {pais && PAISES[pais] ? (
            <section aria-labelledby="panel-pais" className="rounded-2xl border bg-surface p-4">
              <h2 id="panel-pais" className="font-display text-2xl font-bold">{nombrePais(pais)}</h2>
              <p className="text-sm text-text-muted">{lista.length} {lista.length === 1 ? "ser con fósiles hallados" : "seres con fósiles hallados"} aquí (datos de la Paleobiology Database).</p>
              <ul aria-label="Seres por periodo" className="mt-3 grid gap-1.5">
                {porCapa.map(([n, c]) => (
                  <li key={n}>
                    <button onClick={() => setCapa(capa === n ? null : n)} aria-pressed={capa === n} className={`grid min-h-11 w-full grid-cols-[7.5rem_1fr_2.5rem] items-center gap-2 rounded-md text-left text-sm ${ENFOQUE}`}>
                      <span>{n}</span>
                      <span className="h-2.5 rounded-full" style={{ width: `${(100 * c) / maxCapa}%`, minWidth: 6, background: COLOR[n] }} />
                      <span className="text-right tabular-nums">{c}</span>
                    </button>
                  </li>
                ))}
              </ul>
              <h3 className="mt-4 text-sm font-semibold">{capa ? `Seres del ${capa}` : "Seres"} ({delPeriodo.length})</h3>
              <ul className="mt-2 grid gap-1 sm:grid-cols-2">
                {visibles.map(([id, nombre, per, ficha]) => (
                  <li key={id}>
                    {ficha ? (
                      <a href={`#/ficha/${id}`} className={`flex min-h-11 flex-wrap items-center justify-between gap-x-2 rounded-md px-2 hover:bg-surface-2 ${ENFOQUE}`}>
                        <span className="font-medium italic">{nombre}</span><span className="text-xs text-text-muted">{per}</span>
                      </a>
                    ) : (
                      <span className="flex min-h-11 flex-wrap items-center justify-between gap-x-2 px-2 text-text-muted"><span className="italic">{nombre}</span><span className="text-xs">{per} · sin ficha aún</span></span>
                    )}
                  </li>
                ))}
              </ul>
              {delPeriodo.length > 40 && !mas && <button onClick={() => setMas(true)} className={`mt-3 min-h-12 rounded-lg border px-4 ${ENFOQUE}`}>Ver los {delPeriodo.length - 40} restantes</button>}
              {delPeriodo.length === 0 && <p className="mt-2 text-sm text-text-muted">Sin hallazgos registrados en este periodo.</p>}
            </section>
          ) : (
            <p className="rounded-2xl border bg-surface p-4 text-text-muted">{pais ? `No hay hallazgos registrados para ${nombrePais(pais)}.` : "Elige un país para ver los seres con fósiles hallados allí. Los más verdes tienen más."}</p>
          )}
        </div>
      </div>
    </Marco>
  );
}

function geoDistancia(rot: Rotacion, p: [number, number]) {
  const [l0, f0] = [(-rot[0] * Math.PI) / 180, (-rot[1] * Math.PI) / 180], [l, f] = [(p[0] * Math.PI) / 180, (p[1] * Math.PI) / 180];
  return Math.acos(Math.max(-1, Math.min(1, Math.sin(f0) * Math.sin(f) + Math.cos(f0) * Math.cos(f) * Math.cos(l - l0))));
}

/** País bajo el punto tocado (o el punto-isla más cercano). */
function paisEn(v: { rot: Rotacion; k: number; lado: number; forma: Forma[] | null }, x: number, y: number): string | null {
  const L = v.lado;
  const proy = geoOrthographic().translate([L / 2, L / 2]).scale((L / 2 - 6) * v.k).rotate([v.rot[0], v.rot[1]]).clipAngle(90);
  let mejor: [string, number] | null = null;
  for (const [iso, [, lat, lon]] of Object.entries(GEO)) {
    if (!PAISES[iso] || geoDistancia(v.rot, [lon, lat]) > Math.PI / 2) continue;
    const p = proy([lon, lat]);
    if (!p) continue;
    const d = Math.hypot(p[0] - x, p[1] - y);
    const dibujado = v.forma?.some((f) => f.iso === iso);
    if (!dibujado && d < 16 && (!mejor || d < mejor[1])) mejor = [iso, d];
  }
  if (mejor) return mejor[0];
  const ll = proy.invert?.([x, y]);
  if (!ll || Number.isNaN(ll[0])) return null;
  if (geoDistancia(v.rot, ll as [number, number]) > Math.PI / 2) return null;
  const f = v.forma?.find((f) => f.iso && geoContains(f.geometry as never, ll as [number, number]));
  return f?.iso ?? null;
}
