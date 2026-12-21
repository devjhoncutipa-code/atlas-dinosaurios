import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // Los JSON grandes (fichas, países) se guardan como texto y se leen con JSON.parse: pesan menos y cargan más rápido que un objeto en JS.
  json: { stringify: true },
});
