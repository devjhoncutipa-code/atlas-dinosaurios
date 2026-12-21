import "@fontsource-variable/inter";
import "@fontsource-variable/playfair-display";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import { App } from "./App";
import { descargaAutomatica } from "./sinconexion";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

// Instalable y con la app guardada para abrirla sin internet (solo en la versión publicada).
if ("serviceWorker" in navigator && import.meta.env.PROD) {
  addEventListener("load", () => navigator.serviceWorker.register("/sw.js").catch(() => {}));
}

descargaAutomatica();
