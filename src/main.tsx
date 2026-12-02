import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { repositorio } from "./dados/instancia";
import App from "./ui/App";
import { ProvedorRepositorio } from "./ui/Provedor";
import "./ui/estilos.css";
import "@fontsource/instrument-sans/400.css";
import "@fontsource/instrument-sans/600.css";
import "@fontsource/instrument-serif/400.css";

const raiz = document.getElementById("root");
if (!raiz) throw new Error("elemento #root não encontrado");

const basePublica = import.meta.env.BASE_URL.replace(/\/$/, "");

if (import.meta.env.PROD && "serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    void navigator.serviceWorker.register("/sw.js").catch(() => undefined);
  });
}

createRoot(raiz).render(
  <StrictMode>
    <ProvedorRepositorio repo={repositorio}>
      <BrowserRouter basename={basePublica || undefined}>
        <App />
      </BrowserRouter>
    </ProvedorRepositorio>
  </StrictMode>,
);
