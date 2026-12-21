// Visor de imágenes con zoom: se abre al tocar una imagen de la ficha. Arrastrar mueve, rueda o botones acercan, Esc cierra.
import { Minus, Plus, RotateCcw, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const ENFOQUE = "outline-none focus-visible:ring-[3px] focus-visible:ring-oro/50";

export function Visor({ src, alt, pie, onCerrar }: { src: string; alt: string; pie: string; onCerrar: () => void }) {
  const dialogo = useRef<HTMLDialogElement>(null);
  const [z, setZ] = useState({ k: 1, x: 0, y: 0 });
  const arrastre = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const d = dialogo.current!;
    if (!d.open) d.showModal();
    return () => d.close();
  }, []);

  const acercar = (f: number) =>
    setZ((a) => {
      const k = Math.max(1, Math.min(8, a.k * f));
      return k === 1 ? { k, x: 0, y: 0 } : { ...a, k };
    });

  return (
    <dialog
      ref={dialogo}
      aria-label={`Imagen ampliada: ${alt}`}
      onClose={onCerrar}
      onClick={(e) => e.target === dialogo.current && onCerrar()}
      onKeyDown={(e) => {
        if (e.key === "+" || e.key === "=") acercar(1.3);
        else if (e.key === "-") acercar(1 / 1.3);
        else if (e.key === "0") setZ({ k: 1, x: 0, y: 0 });
        else if (e.key.startsWith("Arrow") && z.k > 1) {
          const p = 40;
          setZ((a) => ({ ...a, x: a.x + (e.key === "ArrowLeft" ? p : e.key === "ArrowRight" ? -p : 0), y: a.y + (e.key === "ArrowUp" ? p : e.key === "ArrowDown" ? -p : 0) }));
          e.preventDefault();
        }
      }}
      className="m-auto h-[100dvh] max-h-[100dvh] w-screen max-w-none bg-black/95 p-0 text-white backdrop:bg-black"
    >
      <div className="flex h-full flex-col">
        <div className="flex flex-wrap items-center justify-between gap-2 p-2">
          <div role="group" aria-label="Controles de zoom" className="flex gap-2">
            <button aria-label="Alejar" onClick={() => acercar(1 / 1.3)} className={`grid size-12 place-items-center rounded-lg border border-white/30 ${ENFOQUE}`}><Minus aria-hidden /></button>
            <button aria-label="Acercar" onClick={() => acercar(1.3)} className={`grid size-12 place-items-center rounded-lg border border-white/30 ${ENFOQUE}`}><Plus aria-hidden /></button>
            <button aria-label="Tamaño original" onClick={() => setZ({ k: 1, x: 0, y: 0 })} className={`grid size-12 place-items-center rounded-lg border border-white/30 ${ENFOQUE}`}><RotateCcw aria-hidden /></button>
          </div>
          <span className="text-sm tabular-nums text-white/70" aria-live="polite">{Math.round(z.k * 100)} %</span>
          <button aria-label="Cerrar" onClick={onCerrar} className={`grid size-12 place-items-center rounded-lg border border-white/30 ${ENFOQUE}`}><X aria-hidden /></button>
        </div>
        <div
          className={`min-h-0 flex-1 touch-none overflow-hidden ${z.k > 1 ? "cursor-grab active:cursor-grabbing" : ""}`}
          onWheel={(e) => acercar(e.deltaY < 0 ? 1.15 : 1 / 1.15)}
          onPointerDown={(e) => { arrastre.current = { x: e.clientX, y: e.clientY }; e.currentTarget.setPointerCapture(e.pointerId); }}
          onPointerMove={(e) => {
            if (!arrastre.current || z.k === 1) return;
            const dx = e.clientX - arrastre.current.x, dy = e.clientY - arrastre.current.y;
            arrastre.current = { x: e.clientX, y: e.clientY };
            setZ((a) => ({ ...a, x: a.x + dx, y: a.y + dy }));
          }}
          onPointerUp={() => (arrastre.current = null)}
          onDoubleClick={() => setZ((a) => (a.k === 1 ? { k: 2.5, x: 0, y: 0 } : { k: 1, x: 0, y: 0 }))}
        >
          <img src={src} alt={alt} draggable={false} className="size-full select-none object-contain" style={{ transform: `translate(${z.x}px, ${z.y}px) scale(${z.k})` }} />
        </div>
        <p className="p-3 text-xs leading-relaxed text-white/80">{pie}</p>
      </div>
    </dialog>
  );
}
