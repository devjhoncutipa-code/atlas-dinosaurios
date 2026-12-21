// Fuentes, licencias y límites del atlas, dichos sin adornos.
import type { ReactNode } from "react";
import { Marco } from "./Marco";
import { CAPAS, capaDe, TARJETAS } from "./tarjetas";

const ENLACE = "text-gold-text underline underline-offset-2 hover:no-underline";
const Ext = ({ href, children }: { href: string; children: ReactNode }) => (
  <a href={href} target="_blank" rel="noopener noreferrer" className={ENLACE}>
    {children}
  </a>
);
const Bloque = ({ titulo, children }: { titulo: string; children: ReactNode }) => (
  <section className="border-t pt-5 first:border-t-0 first:pt-0">
    <h2 className="mb-2 text-xl font-bold ancho:text-2xl">{titulo}</h2>
    <div className="grid max-w-3xl gap-2 leading-relaxed text-text-muted">{children}</div>
  </section>
);

function Creditos() {
  return (
    <div className="grid gap-2">
      {CAPAS.map((c) => {
        const fichas = TARJETAS.filter((t) => t.ficha && capaDe(t.periodo) === c.nombre);
        if (!fichas.length) return null;
        return (
          <details key={c.nombre} className="rounded-lg border px-3">
            <summary className="flex min-h-12 cursor-pointer items-center font-medium text-text outline-none focus-visible:ring-[3px] focus-visible:ring-oro/50">{c.nombre} ({fichas.length} fichas)</summary>
            <ul className="grid gap-2 pb-3 text-sm">
              {fichas.map((t) => (
                <li key={t.id}>
                  <a href={`#/ficha/${t.id}`} className={`${ENLACE} italic`}>{t.nombre}</a>:{" "}
                  {(t.imagenes ?? []).map((im, k) => (
                    <span key={im.src}>{k > 0 && "; "}<Ext href={im.url ?? "#"}>{im.autor ?? "autor no indicado"}, {im.licencia}</Ext></span>
                  ))}
                </li>
              ))}
            </ul>
          </details>
        );
      })}
    </div>
  );
}

export function Acerca() {
  return (
    <Marco actual="#/acerca" titulo="Fuentes y límites" detalle="De dónde sale cada dato y cada imagen, y lo que todavía no está comprobado.">
      <div className="grid gap-8">
        <Bloque titulo="Los datos">
          <p>
            La lista de seres, sus periodos, edades, países y quién los describió salen de la <Ext href="https://paleobiodb.org">Paleobiology Database</Ext> (licencia CC BY 4.0), consultada el 14 de diciembre de 2026.
          </p>
          <p>No existe una lista oficial de dinosaurios: la cifra cambia según la fuente y el criterio. Esta es una lista cerrada a esa fecha.</p>
          <p>
            Se cuentan 1.459 géneros de dinosaurios no avianos. Entran 1.195. Quedan fuera 167 aves (salvo Archaeopteryx, Hesperornis e Ichthyornis) y 97 que no tienen una imagen libre comprobada.
          </p>
        </Bloque>
        <Bloque titulo="Las imágenes">
          <p>
            Vienen de <Ext href="https://commons.wikimedia.org">Wikimedia Commons</Ext>, con licencia libre (dominio público o Creative Commons). Cada ficha muestra el autor y la licencia de cada imagen, con enlace a su página.
          </p>
          <p>Una reconstrucción artística siempre lleva el rótulo «Interpretación artística». No hay nada dibujado por código ni generado con inteligencia artificial.</p>
          <p>
            Para saber si una imagen es de ese animal se mira en qué categorías de Commons está. Es una comprobación automática y no es perfecta: por eso las imágenes que una persona aún no ha revisado lo dicen en su ficha.
          </p>
        </Bloque>
        <Bloque titulo="Cómo se escribe">
          <p>Se dice «fósiles hallados en», nunca «vivía en»: los continentes se movían, y el país de hoy no es donde vivió el animal.</p>
          <p>Los tamaños se dan como rango y con fuente. El color, los sonidos o la piel solo se afirman si hay evidencia; lo demás va en «Lo que se supone».</p>
        </Bloque>
        <Bloque titulo="Lo que falta">
          <ul className="list-disc pl-5">
            <li>Las fichas de los periodos ya terminados tienen los textos de «Resumen», «Lo que se sabe» y «Lo que se supone». Las demás entradas del índice solo muestran los datos básicos hasta que les llegue su ficha.</li>
            <li>Todas las imágenes que se muestran tienen autor, licencia libre y enlace. La licencia la lee un programa de Commons al bajar la imagen; no la ha revisado una persona una por una.</li>
            <li>Las fotos de las entradas sin ficha completa se clasificaron por el nombre del archivo: pueden estar mal rotuladas.</li>
            <li>Los periodos de algunos seres (por ejemplo el límite entre Cretácico temprano y tardío) se tomaron de una base de datos que agrupa varias especies: pueden diferir de lo que dice cada artículo.</li>
          </ul>
        </Bloque>
        <Bloque titulo="Créditos de las imágenes de las fichas">
          <p>Autor y licencia de cada imagen de una ficha completa, por periodo. Cada una enlaza a su página en Commons.</p>
          <Creditos />
        </Bloque>
        <Bloque titulo="Privacidad">
          <p>Sin cuentas, sin anuncios y sin rastreo. Lo único que se guarda en tu dispositivo es el tema de color, tus marcas de los juegos, tu bitácora, tus ajustes de la línea del tiempo y, si instalas la app, una copia para abrirla sin internet. Nada sale de tu dispositivo.</p>
        </Bloque>
      </div>
    </Marco>
  );
}
