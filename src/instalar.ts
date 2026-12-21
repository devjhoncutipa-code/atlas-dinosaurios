// Guarda el aviso de «instalar» del navegador para ofrecer el botón en el pie.
import { useEffect, useState } from "react";

interface AvisoInstalar extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}
let aviso: AvisoInstalar | null = null;
const oyentes = new Set<() => void>();
addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  aviso = e as AvisoInstalar;
  oyentes.forEach((f) => f());
});
addEventListener("appinstalled", () => {
  aviso = null;
  oyentes.forEach((f) => f());
});

/** `puede` es true cuando el navegador permite instalar la app; `instalar` abre su ventana de confirmación. */
export function useInstalar() {
  const [, repintar] = useState(0);
  useEffect(() => {
    const f = () => repintar((n) => n + 1);
    oyentes.add(f);
    return () => void oyentes.delete(f);
  }, []);
  return {
    puede: aviso !== null,
    instalar: async () => {
      const a = aviso;
      if (!a) return;
      await a.prompt();
      await a.userChoice;
      aviso = null;
      oyentes.forEach((f) => f());
    },
  };
}
